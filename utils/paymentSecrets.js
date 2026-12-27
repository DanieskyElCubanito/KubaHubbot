import { createHash, createHmac, pbkdf2Sync } from 'crypto';
import { keyPairFromSeed, mnemonicToPrivateKey, mnemonicValidate, mnemonicWordList } from '@ton/crypto';
import { supabase } from './supabase.js';
import { encryptText, decryptText } from './security.js';

// Las palabras se guardan cifradas. Ninguna función las devuelve al navegador
export async function getTonMnemonic() {
  const { data, error } = await supabase.from('payment_secrets').select('value').eq('name', 'ton_wallet').maybeSingle();
  if (error) throw new Error('No se pudo leer la billetera guardada.');
  if (!data) return process.env.MASTER_WALLET_MNEMONIC || null;
  const words = decryptText(data.value);
  if (!words) throw new Error('No se pudo descifrar la billetera. Revisa ENCRYPTION_KEY.');
  return words;
}

export async function saveTonMnemonic(words) {
  const value = encryptText(words);
  if (!value) throw new Error('No se pudo cifrar la billetera.');
  const { error } = await supabase.from('payment_secrets')
    .upsert({ name: 'ton_wallet', value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

// Frase de 12 o 24 palabras estándar (BIP39), como la de las billeteras multimoneda
function isBip39(list) {
  if (![12, 24].includes(list.length)) return false;
  const bits = list.map((w) => mnemonicWordList.indexOf(w));
  if (bits.includes(-1)) return false;
  const binary = bits.map((i) => i.toString(2).padStart(11, '0')).join('');
  const size = (binary.length * 32) / 33;
  const entropy = Buffer.from(binary.slice(0, size).match(/.{8}/g).map((b) => parseInt(b, 2)));
  const hash = createHash('sha256').update(entropy).digest()[0].toString(2).padStart(8, '0');
  return hash.startsWith(binary.slice(size));
}

const clean = (words) => String(words || '').trim().toLowerCase().split(/\s+/);

export async function isValidTonPhrase(words) {
  const list = clean(words);
  return isBip39(list) || (list.length === 24 && await mnemonicValidate(list));
}

export async function tonKeyPair(words) {
  const list = clean(words);
  // El formato propio de TON tiene prioridad
  if (await mnemonicValidate(list) || !isBip39(list)) return mnemonicToPrivateKey(list);

  // BIP39 + derivación SLIP-10, ruta m/44'/607'/0'
  const seed = pbkdf2Sync(list.join(' '), 'mnemonic', 2048, 64, 'sha512');
  let node = createHmac('sha512', 'ed25519 seed').update(seed).digest();
  for (const index of [44, 607, 0]) {
    const data = Buffer.alloc(37);
    node.copy(data, 1, 0, 32);
    data.writeUInt32BE(0x80000000 + index, 33);
    node = createHmac('sha512', node.subarray(32)).update(data).digest();
  }
  return keyPairFromSeed(node.subarray(0, 32));
}

// Clave de la billetera BSC que paga el gas (BNB)
export async function getBscGasKey() {
  const { data, error } = await supabase.from('payment_secrets').select('value').eq('name', 'bsc_gas').maybeSingle();
  if (error) throw new Error('No se pudo leer la billetera de gas.');
  if (!data) return process.env.BSC_PRIVATE_KEY || null;
  const key = decryptText(data.value);
  if (!key) throw new Error('No se pudo descifrar la billetera de gas. Revisa ENCRYPTION_KEY.');
  return key;
}

export async function saveBscGasKey(key) {
  const value = encryptText(key);
  if (!value) throw new Error('No se pudo cifrar la clave.');
  const { error } = await supabase.from('payment_secrets')
    .upsert({ name: 'bsc_gas', value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
