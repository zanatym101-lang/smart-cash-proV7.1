import { Provider } from './types';

export const PROVIDER_COLORS: Record<Provider, string> = {
  [Provider.VODAFONE]: 'from-red-600 to-red-400',
  [Provider.ETISALAT]: 'from-green-600 to-green-400',
  [Provider.ORANGE]: 'from-orange-500 to-orange-300',
  [Provider.WE]: 'from-purple-600 to-purple-400',
  [Provider.OTHER]: 'from-gray-600 to-gray-400',
};

export const TRANSACTION_LIMITS = {
  DAILY_MAX: 100000,
  MONTHLY_MAX: 500000,
};

export const INITIAL_WALLETS = [
  {
    id: '1',
    name: 'المحفظة الأساسية',
    provider: Provider.VODAFONE,
    balance: 0,
    phoneNumber: '010XXXXXXXX',
    dailyLimit: 60000,
    monthlyLimit: 200000,
    dailySpent: 0,
    monthlySpent: 0,
  }
];

export const STORAGE_KEYS = {
  APP_STATE: 'smart_cash_state_v2', // New unified key
  
  // Old keys for migration
  WALLETS: 'abu_wallets',
  TRANSACTIONS: 'abu_transactions',
  VAULT_BALANCE: 'abu_vault_balance',
  VAULT_LOGS: 'abu_vault_logs',
  TOTAL_PROFIT: 'abu_total_profit',
  LICENSE: 'abu_license',
  USER_NAME: 'abu_user_name',
  STORE_NAME: 'abu_store_name',
  LAST_CLOUD_BACKUP: 'abu_last_cloud_backup',
  NUMBER_HISTORY: 'abu_number_history',
  LAST_RESET: 'abu_last_reset',
  BOUND_DEVICE_ID: 'abu_bound_device_id',
  
  // Auth/session keys (kept separate)
  DRIVE_TOKEN: 'drive_token',
  LAST_USED_CLIENT_ID: 'last_used_client_id',
  ARCHIVES: 'abu_archives'
};
