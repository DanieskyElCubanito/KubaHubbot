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
