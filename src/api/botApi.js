import WebApp from '@twa-dev/sdk';

const API_URL = '/api';
const DEFAULT_TIMEOUT_MS = 25000;

const getInitData = () => {
  try {
    return WebApp?.initData || window?.Telegram?.WebApp?.initData || '';
  } catch {
    return '';
  }
};

const postAction = async (action, payload = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const headers = {
      'Content-Type': 'application/json'
    };

    const initData = getInitData();
    if (initData) {
      headers['X-Telegram-Init-Data'] = initData;
    }

    const res = await fetch(API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, ...payload }),
      signal: controller.signal
    });

    const rawText = await res.text();
    let data = {};

    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = { message: rawText };
      }
    }

    if (!res.ok || data?.success === false) {
      const serverMsg =
        data?.error ||
        data?.message ||
        `Error HTTP ${res.status}`;
      throw new Error(
        typeof serverMsg === 'object' ? JSON.stringify(serverMsg) : String(serverMsg)
      );
    }

    return data;
  } catch (error) {
    const errorMessage =
      error?.name === 'AbortError'
        ? 'Tiempo de espera agotado al conectar con el servidor.'
        : error?.message || 'Error de conexión';

    console.error(`[API Error - ${action}]:`, errorMessage);
    throw new Error(errorMessage);
  } finally {
    clearTimeout(timer);
  }
};

export const botApi = {
  // El backend extrae el ID de la firma de Telegram (initData)
  verifyUser: (user, startParam) => postAction('verify', { user, start_param: startParam }),
  verifyHuman: (method) => postAction('verify-human', { method }),

  claimBonus: () => postAction('claim-bonus'),
  getReferrals: () => postAction('get-referrals'),
  getHistory: () => postAction('get-history'),

  verifyBotAdmin: (url) => postAction('verify-admin', { url }),
  createTask: (payload) => postAction('create-task', payload),
  getTasks: () => postAction('get-tasks'),
  completeTask: (taskId, validation_code_input) => postAction('complete-task', { taskId, validation_code_input }),

  // Módulos de Bóveda USDT y GRAM
  generateUsdtWallet: (payload) => postAction('generate-usdt-wallet', payload),
  verifyUsdtPayment: (payload) => postAction('verify-usdt-payment', payload),

  generatePaymentWallet: (payload) => postAction('generate-payment-wallet', payload),
  verifyCryptoPayment: (payload) => postAction('verify-crypto-payment', payload),

  // Panel Admin (El backend valida criptográficamente si el firmante es Administrador)
  adminGetConfig: () => postAction('admin-get-config'),
  adminUpdateConfig: (config) => postAction('admin-update-config', { config }),
  adminStats: () => postAction('admin-stats'),
  adminSearchUser: (targetId) => postAction('admin-search-user', { targetId }),
  adminUpdateUser: (targetId, update) => postAction('admin-update-user', { targetId, update }),
  adminGetTasks: () => postAction('admin-get-all-tasks')
};

export default botApi;
