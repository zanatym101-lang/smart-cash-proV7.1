export enum Provider {
  VODAFONE = 'فودافون كاش',
  ETISALAT = 'اتصالات كاش',
  ORANGE = 'أورانج كاش',
  WE = 'وي باي',
  OTHER = 'أخرى'
}

export enum TransactionType {
  TRANSFER = 'تحويل',
  RECEPTION = 'استلام',
  DEPOSIT = 'إيداع'
}

export enum TransactionStatus {
  COMPLETED = 'مكتملة',
  PENDING = 'معلقة',
  CANCELLED = 'ملغاة'
}

export enum LicenseType {
  TRIAL = 'تجريبية',
  PRO = 'احترافية'
}

export interface Wallet {
  id: string;
  name: string;
  provider: Provider;
  balance: number;
  phoneNumber: string;
  dailyLimit: number;
  monthlyLimit: number;
  dailySpent: number;
  monthlySpent: number;
  dailyReceived: number;
  monthlyReceived: number;
}

export interface Transaction {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  recipientNumber: string;
  fee: number;
  profit: number;
  status: TransactionStatus;
  timestamp: number;
  notes?: string;
  profitCollectionMethod?: 'deduct' | 'cash'; // 'deduct' is default, 'cash' is when commission is taken in hand
}

export interface VaultLog {
  id: string;
  type: 'in' | 'out' | 'adjust'; 
  amount: number;
  reason: string;
  timestamp: number;
}

export interface AppState {
  wallets: Wallet[];
  transactions: Transaction[];
  vaultBalance: number;
  vaultLogs: VaultLog[];
  totalProfit: number;
  numberHistory: string[];
  licenseType: LicenseType;
  userName: string;
  storeName: string;
}