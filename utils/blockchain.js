import { getTonMnemonic, tonKeyPair } from './paymentSecrets.js';
import { TonClient, WalletContractV4, internal } from '@ton/ton'; 
import { mnemonicNew, mnemonicToPrivateKey } from '@ton/crypto';
import { ethers } from 'ethers';

export const FALLBACK_MASTER_WALLET_GRAM = "UQBW9toUVg75NhhayTPW2RzMhHJxF1_BOKULqSYDZIvZBoIk";
export const FALLBACK_MASTER_WALLET_USDT = "0x3062f1AbE78Cef11190c8A654Ef7F9e101E4eAce";

export const tonClient = new TonClient({ 
  endpoint: 'https://toncenter.com/api/v2/jsonRPC',
  apiKey: process.env.TONCENTER_API_KEY || ''
});

export const BSC_RPC = "https://bsc-dataseed.binance.org/";
export const USDT_BEP20_ADDRESS = "0x55d398326f99059fF775485246999027B3197955";

// Exportamos las utilidades criptográficas para poder usarlas en el enrutador
export { WalletContractV4, internal, mnemonicNew, mnemonicToPrivateKey, ethers };

// Precio real de GRAM (antes Toncoin). Si una fuente falla se usa la siguiente; nunca se inventa
const PRICE_SOURCES = [
  ['https://api.coingecko.com/api/v3/simple/price?ids=the-open-network&vs_currencies=usd', d => d['the-open-network']?.usd],
  ['https://www.okx.com/api/v5/market/ticker?instId=GRAM-USDT', d => d.data?.[0]?.last],
  ['https://data-api.binance.vision/api/v3/ticker/price?symbol=GRAMUSDT', d => d.price]
];

export async function getTonPrice() {
  for (const [url, read] of PRICE_SOURCES) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      const price = res.ok ? Number(read(await res.json())) : 0;
      if (price > 0) return price;
      console.error('Sin cotización en', new URL(url).host, res.status);
    } catch (e) {
      console.error('Sin cotización en', new URL(url).host, e.message);
    }
  }
  throw new Error('No se pudo obtener la cotización de GRAM. Inténtalo en unos minutos.');
}

export function getDerivedUsdtWallet(userId) {
  const masterKey = process.env.BSC_PRIVATE_KEY; 
  if (!masterKey) throw new Error("Falta la variable BSC_PRIVATE_KEY en Vercel.");
  
  // Generación determinística segura para el usuario (Inmutable)
  const userPrivKey = ethers.keccak256(ethers.toUtf8Bytes(masterKey + "_clicknetwork_" + userId));
  return new ethers.Wallet(userPrivKey);
}

export async function sweepUsdtAutomated(derivedWallet, usdtAmountWei, destinationWallet = FALLBACK_MASTER_WALLET_USDT) {
  try {
    const provider = new ethers.JsonRpcProvider(BSC_RPC);
    const connectedDerived = derivedWallet.connect(provider);
    const masterWallet = new ethers.Wallet(process.env.BSC_PRIVATE_KEY, provider);

    const usdtAbi = ["function transfer(address to, uint256 amount) returns (bool)"];
    const usdtContract = new ethers.Contract(USDT_BEP20_ADDRESS, usdtAbi, connectedDerived);

    const bnbBalance = await provider.getBalance(derivedWallet.address);
    // Margen de seguridad ajustado para evitar fallos por picos de congestión (Gwei) en BSC
    const minBnbGas = ethers.parseEther("0.0005"); 

    // Fondeo automático de gas si la billetera derivada no puede pagar el envío
    if (bnbBalance < minBnbGas) {
      const fundTx = await masterWallet.sendTransaction({
        to: derivedWallet.address,
        value: minBnbGas - bnbBalance
      });
      await fundTx.wait(); 
    }

    // Ejecución del barrido
    const tx = await usdtContract.transfer(destinationWallet, usdtAmountWei);
    await tx.wait();
    
    return { success: true, txHash: tx.hash };
  } catch (error) {
    console.error("Error crítico en barrido automático USDT:", error);
    return { success: false, error: error.message };
  }
}

// Función auxiliar de espera para sincronización de bloques
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function sendTonAutomated(destinationAddress, usdtAmount) {
  const mnemonic = await getTonMnemonic();
  if (!mnemonic) throw new Error("Configura la billetera de retiros en el panel.");

  const tonPrice = await getTonPrice();
  const tonAmount = Number(usdtAmount) / Number(tonPrice); 

  const amountInNano = BigInt(Math.floor(tonAmount * 1000000000));

  const keyPair = await tonKeyPair(mnemonic);
  const wallet = WalletContractV4.create({ workchain: 0, publicKey: keyPair.publicKey });
  const contract = tonClient.open(wallet);
  const seqno = await contract.getSeqno();

  await contract.sendTransfer({
      seqno: seqno || 0,
      secretKey: keyPair.secretKey,
      messages: [internal({ to: destinationAddress, value: amountInNano, bounce: false, body: "Retiro Plataforma" })],
      sendMode: 3 
  });

  // Espera táctica de 10 segundos para garantizar que el nodo haya indexado el bloque
  console.log("Pago enviado. Esperando 10 segundos para confirmación del nodo...");
  await sleep(10000); 

  try {
    const res = await fetch(`https://toncenter.com/api/v2/getTransactions?address=${destinationAddress}&limit=1`);
    const data = await res.json();

    if (data.ok && data.result && data.result.length > 0) {
      const base64Hash = data.result[0].transaction_id.hash;
      return Buffer.from(base64Hash, 'base64').toString('hex'); 
    }
  } catch (error) {
    console.error("Fallo al buscar el TXID en el explorador:", error);
  }

  return "Transaccion_En_Proceso"; 
}
