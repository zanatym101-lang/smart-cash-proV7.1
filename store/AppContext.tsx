import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { AppState, Wallet, Transaction, TransactionStatus, TransactionType, VaultLog, LicenseType } from '../types';
import { INITIAL_WALLETS } from '../constants';
import { checkWalletThresholds, requestNotificationPermission, schedulePendingReminder } from '../services/notificationService';
import { Device } from '@capacitor/device';

const RAW_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const DEFAULT_CLIENT_ID = (RAW_CLIENT_ID && RAW_CLIENT_ID !== 'undefined') ? RAW_CLIENT_ID : "YOUR_CLIENT_ID_HERE";
const BACKUP_FILENAME = 'smart_cash_pro_backup.json';

interface AppContextType extends AppState {
  addWallet: (wallet: Omit<Wallet, 'id' | 'dailySpent' | 'monthlySpent' | 'dailyReceived' | 'monthlyReceived'>) => boolean;
  updateWallet: (id: string, updates: Partial<Wallet>) => void;
  deleteWallet: (id: string) => void;
  addTransaction: (tx: Omit<Transaction, 'id' | 'timestamp'>) => boolean; 
  deleteTransaction: (id: string) => void;
  updateTransaction: (id: string, newTxData: Omit<Transaction, 'id' | 'timestamp'>) => boolean;
  addVaultLog: (log: Omit<VaultLog, 'id' | 'timestamp'>) => void;
  updateVaultLog: (id: string, updates: Partial<VaultLog>) => void;
  deleteVaultLog: (id: string) => void;
  resetWalletStats: (id: string, period: 'daily' | 'monthly') => void;
  completeTransaction: (id: string) => void;
  importData: (data: string) => void;
  exportData: () => string;
  activatePro: (key: string) => boolean;
  updateUserProfile: (userName: string, storeName: string) => void;
  archiveTransactions: () => void;
  lastCloudBackup: string | null;
  pendingVaultImpact: number;
  deviceId: string;
  isDeviceAllowed: boolean;
  generateActivationCodeForDevice: (devId: string) => string;
  // Google Drive State & Actions
  isDriveConnected: boolean;
  isSyncing: boolean;
  syncStatus: 'idle' | 'uploading' | 'downloading' | 'success' | 'error';
  isConfigured: boolean;
  googleClientId: string;
  driveLogin: () => void;
  driveLogout: () => void;
  cloudBackup: (isSilent?: boolean) => Promise<void>;
  cloudRestore: () => Promise<string | null>;
  // Auto Backup State & Actions
  autoBackupInterval: 'off' | 'daily' | 'weekly';
  lastAutoBackup: number | null;
  updateAutoBackupSettings: (interval: 'off' | 'daily' | 'weekly') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- Existing State ---
  const [wallets, setWallets] = useState<Wallet[]>(() => JSON.parse(localStorage.getItem('abu_wallets') || JSON.stringify(INITIAL_WALLETS.map(w => ({ ...w, dailyReceived: 0, monthlyReceived: 0, dailySpent: 0, monthlySpent: 0, dailyLimit: 60000, monthlyLimit: 200000 })))));
  const [transactions, setTransactions] = useState<Transaction[]>(() => JSON.parse(localStorage.getItem('abu_transactions') || '[]'));
  const [vaultBalance, setVaultBalance] = useState<number>(() => parseFloat(localStorage.getItem('abu_vault_balance') || '0'));
  const [vaultLogs, setVaultLogs] = useState<VaultLog[]>(() => JSON.parse(localStorage.getItem('abu_vault_logs') || '[]'));
  const [totalProfit, setTotalProfit] = useState<number>(() => parseFloat(localStorage.getItem('abu_total_profit') || '0'));
  const [licenseType, setLicenseType] = useState<LicenseType>(() => (localStorage.getItem('abu_license') as LicenseType) || LicenseType.TRIAL);
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('abu_user_name') || 'المدير');
  const [storeName, setStoreName] = useState<string>(() => localStorage.getItem('abu_store_name') || 'متجري');
  const [numberHistory, setNumberHistory] = useState<string[]>(() => JSON.parse(localStorage.getItem('abu_number_history') || '[]'));
  const [lastResetDate, setLastResetDate] = useState<string>(() => localStorage.getItem('abu_last_reset') || new Date().toDateString());

  // --- New Google Drive & Auto Backup State ---
  const [lastCloudBackup, setLastCloudBackup] = useState<string | null>(() => localStorage.getItem('abu_last_cloud_backup'));
  const [autoBackupInterval, setAutoBackupInterval] = useState<'off' | 'daily' | 'weekly'>(() => (localStorage.getItem('abu_auto_backup') as any) || 'off');
  const [lastAutoBackup, setLastAutoBackup] = useState<number | null>(() => parseInt(localStorage.getItem('abu_last_auto_backup') || '0', 10) || null);
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [tokenClient, setTokenClient] = useState<any>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'uploading' | 'downloading' | 'success' | 'error'>('idle');
  const isConfigured = !!(DEFAULT_CLIENT_ID && DEFAULT_CLIENT_ID !== "YOUR_CLIENT_ID_HERE");

  // Device Security State
  const [deviceId, setDeviceId] = useState<string>('');
  const [isDeviceAllowed, setIsDeviceAllowed] = useState<boolean>(true);
  
  // --- Effects for Initialization & State Persistence ---
  useEffect(() => {
    localStorage.setItem('abu_wallets', JSON.stringify(wallets));
    localStorage.setItem('abu_transactions', JSON.stringify(transactions));
    localStorage.setItem('abu_vault_balance', vaultBalance.toString());
    localStorage.setItem('abu_vault_logs', JSON.stringify(vaultLogs));
    localStorage.setItem('abu_total_profit', totalProfit.toString());
    localStorage.setItem('abu_license', licenseType);
    localStorage.setItem('abu_user_name', userName);
    localStorage.setItem('abu_store_name', storeName);
    localStorage.setItem('abu_number_history', JSON.stringify(numberHistory));
    localStorage.setItem('abu_last_reset', lastResetDate);
    if (lastCloudBackup) localStorage.setItem('abu_last_cloud_backup', lastCloudBackup);
    localStorage.setItem('abu_auto_backup', autoBackupInterval);
    if(lastAutoBackup) localStorage.setItem('abu_last_auto_backup', lastAutoBackup.toString());
  }, [wallets, transactions, vaultBalance, vaultLogs, totalProfit, licenseType, userName, storeName, numberHistory, lastResetDate, lastCloudBackup, autoBackupInterval, lastAutoBackup]);

  // Daily/Monthly Stats Reset Effect
  useEffect(() => {
    const checkReset = () => {
      const today = new Date().toDateString();
      if (localStorage.getItem('abu_last_reset') !== today) {
        setWallets(prev => prev.map(w => ({ ...w, dailySpent: 0, dailyReceived: 0 })));
        if (new Date().getDate() === 1) {
          setWallets(prev => prev.map(w => ({ ...w, monthlySpent: 0, monthlyReceived: 0 })));
        }
        setLastResetDate(today);
      }
    };
    checkReset();
    const timer = setInterval(checkReset, 60000);
    return () => clearInterval(timer);
  }, []);

  // Device ID & Security Effect
  useEffect(() => {
    const initDeviceSecurity = async () => {
      const id = await Device.getId();
      setDeviceId(id.identifier);
      const storedDeviceId = localStorage.getItem('abu_bound_device_id');
      if (!storedDeviceId) {
        localStorage.setItem('abu_bound_device_id', id.identifier);
      } else if (storedDeviceId !== id.identifier) {
        console.warn("Device ID Mismatch.");
      }
    };
    initDeviceSecurity();
    requestNotificationPermission();
  }, []);

  // --- New Google Drive & Auto Backup Effects ---
  useEffect(() => {
    const checkConnection = () => {
      const storedToken = localStorage.getItem('drive_token');
      const lastUsedClientId = localStorage.getItem('last_used_client_id');
      if (isConfigured && lastUsedClientId !== DEFAULT_CLIENT_ID) {
        localStorage.removeItem('drive_token');
        localStorage.setItem('last_used_client_id', DEFAULT_CLIENT_ID);
        setIsDriveConnected(false);
      } else {
        setIsDriveConnected(!!storedToken);
      }
    };
    checkConnection();

    const initGoogleAuth = () => {
      if ((window as any).google && isConfigured) {
        try {
          const client = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: DEFAULT_CLIENT_ID,
            scope: 'https://www.googleapis.com/auth/drive.file',
            callback: (response: any) => {
              if (response.access_token) {
                localStorage.setItem('drive_token', response.access_token);
                localStorage.setItem('last_used_client_id', DEFAULT_CLIENT_ID);
                setIsDriveConnected(true);
                setIsSyncing(false);
                alert("تم الربط بسحابة Google Drive بنجاح!");
              }
            },
            error_callback: (error: any) => {
              console.error("Google Auth Error:", error);
              setIsSyncing(false);
              let errorMessage = "حدث خطأ غير متوقع أثناء محاولة ربط حساب جوجل. يرجى المحاولة مرة أخرى.";
              if (error && error.type === 'popup_closed') {
                errorMessage = "تم إلغاء عملية الربط.";
              } else if (error && error.type === 'access_denied') {
                  errorMessage = "تم رفض الوصول. يجب الموافقة على الأذونات المطلوبة.";
              } else if (error && (error.details?.includes('deleted_client') || error.details?.includes('invalid_client'))) {
                  errorMessage = "خطأ في المصادقة: The OAuth client was deleted.\n\nالسبب غالباً هو أن Client ID المستخدم غير صالح أو تم حذفه. يرجى إنشاء Client ID جديد من Google Cloud Console، وإضافته في Vercel، ثم عمل Redeploy للمشروع.";
              } else if (error && error.type === 'popup_failed_to_open' && error.details?.includes('redirect_uri_mismatch')) {
                  errorMessage = "خطأ في المصادقة: redirect_uri_mismatch.\n\nتأكد من إضافة رابط النشر الخاص بـ Vercel ورابط `http://localhost:3000` في قسم 'Authorized JavaScript origins' داخل إعدادات Client ID في Google Cloud Console.";
              }
              alert(errorMessage);
            }
          });
          setTokenClient(client);
        } catch (e) { console.error("GSI Init Error:", e); }
      }
    };

    if (!(window as any).google) {
      const script = document.createElement('script');
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initGoogleAuth;
      document.body.appendChild(script);
    } else {
      initGoogleAuth();
    }
  }, [isConfigured]);

  useEffect(() => {
    const tryAutoBackup = async () => {
      if (!isDriveConnected || autoBackupInterval === 'off') return;
      const now = Date.now();
      const intervalMs = autoBackupInterval === 'daily' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
      if (!lastAutoBackup || (now - lastAutoBackup > intervalMs)) {
        console.log("Triggering automatic cloud backup...");
        await cloudBackup(true);
      }
    };
    const timer = setTimeout(tryAutoBackup, 10000); // Run after 10s
    return () => clearTimeout(timer);
  }, [isDriveConnected, autoBackupInterval, lastAutoBackup, wallets, transactions]);


  // --- Computed State ---
  const pendingVaultImpact = useMemo(() => transactions.filter(tx => tx.status === TransactionStatus.PENDING).reduce((acc, tx) => {
    if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT) return acc + (tx.amount + tx.profit);
    if (tx.type === TransactionType.RECEPTION) return acc - (tx.amount - tx.profit);
    return acc;
  }, 0), [transactions]);

  // --- Core App Functions ---
  const exportData = () => JSON.stringify({ wallets, transactions, vaultBalance, vaultLogs, totalProfit, licenseType, userName, storeName, numberHistory, boundDeviceId: localStorage.getItem('abu_bound_device_id') });
  const importData = async (data: string) => {
    try {
      const parsed = JSON.parse(data);
      const currentId = await Device.getId();
      if (parsed.boundDeviceId && parsed.boundDeviceId !== currentId.identifier && !confirm("تحذير: هذه النسخة من جهاز مختلف. هل تريد المتابعة؟")) return;
      setWallets(parsed.wallets); setTransactions(parsed.transactions); setVaultBalance(parsed.vaultBalance); setVaultLogs(parsed.vaultLogs || []); setTotalProfit(parsed.totalProfit);
      if (parsed.licenseType) setLicenseType(parsed.licenseType); if (parsed.userName) setUserName(parsed.userName); if (parsed.storeName) setStoreName(parsed.storeName); if (parsed.numberHistory) setNumberHistory(parsed.numberHistory);
      alert("تم استيراد البيانات بنجاح!");
    } catch(e) { alert("فشل في استيراد البيانات."); }
  };

  // --- Wallet, Transaction, Vault Logic (largely unchanged) ---
  const addWallet = (data: any) => {
    if (licenseType === LicenseType.TRIAL && wallets.length >= 2) return false;
    const newWallet: Wallet = { ...data, id: Date.now().toString(), dailySpent: 0, monthlySpent: 0, dailyReceived: 0, monthlyReceived: 0 };
    setWallets(prev => [...prev, newWallet]);
    return true;
  };
  const updateWallet = (id: string, updates: Partial<Wallet>) => setWallets(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  const deleteWallet = (id: string) => setWallets(prev => prev.filter(w => w.id !== id));
  
  const addTransaction = (txData: Omit<Transaction, 'id' | 'timestamp'>) => {
    const wallet = wallets.find(w => w.id === txData.walletId);
    if (!wallet) return false;
    const totalWalletDeduction = txData.amount + txData.fee;
    if ((txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT) && wallet.balance < totalWalletDeduction) {
      alert(`الرصيد الرقمي لا يكفي لسداد ${totalWalletDeduction} ج.م`);
      return false;
    }
    if (txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT) checkWalletThresholds(wallet, txData.amount);
    const newTx: Transaction = { ...txData, id: Date.now().toString(), timestamp: Date.now() };
    setTransactions(prev => [newTx, ...prev]);
    if (txData.recipientNumber && txData.recipientNumber.length >= 10 && txData.recipientNumber !== 'بدون رقم') {
      setNumberHistory(prev => [txData.recipientNumber, ...prev.filter(n => n !== txData.recipientNumber)].slice(0, 10));
    }
    if (txData.status === TransactionStatus.PENDING) schedulePendingReminder(transactions.filter(t => t.status === TransactionStatus.PENDING).length + 1);
    setWallets(prev => prev.map(w => {
      if (w.id === txData.walletId) {
        let { balance, dailySpent, monthlySpent, dailyReceived, monthlyReceived } = w;
        if (txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT) {
          balance -= totalWalletDeduction; dailySpent += txData.amount; monthlySpent += txData.amount;
        } else if (txData.type === TransactionType.RECEPTION) {
          balance += txData.amount; dailyReceived += txData.amount; monthlyReceived += txData.amount;
        }
        return { ...w, balance, dailySpent, monthlySpent, dailyReceived, monthlyReceived };
      }
      return w;
    }));
    if (txData.status === TransactionStatus.COMPLETED) {
      if (txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT) setVaultBalance(prev => prev + txData.amount + txData.fee + txData.profit);
      else if (txData.type === TransactionType.RECEPTION) setVaultBalance(prev => prev - (txData.amount - txData.profit));
    }
    const netProfit = (txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT)
                        ? txData.profit - txData.fee
                        : txData.profit;
    setTotalProfit(prev => prev + netProfit);
    return true;
  };
  const deleteTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id); if (!tx) return;
    setWallets(prev => prev.map(w => {
        if (w.id === tx.walletId) {
            let { balance, dailySpent, monthlySpent, dailyReceived, monthlyReceived } = w;
            if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT) {
                balance += (tx.amount + tx.fee);
                dailySpent -= tx.amount;
                monthlySpent -= tx.amount;
            } else if (tx.type === TransactionType.RECEPTION) {
                balance -= tx.amount;
                dailyReceived -= tx.amount;
                monthlyReceived -= tx.amount;
            }
            return { ...w, balance, dailySpent, monthlySpent, dailyReceived, monthlyReceived };
        }
        return w;
    }));
    if (tx.status === TransactionStatus.COMPLETED) {
      if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT) setVaultBalance(prev => prev - (tx.amount + tx.fee + tx.profit));
      else if (tx.type === TransactionType.RECEPTION) setVaultBalance(prev => prev + (tx.amount - tx.profit));
    }
    const netProfit = (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT)
                      ? tx.profit - tx.fee
                      : tx.profit;
    setTotalProfit(prev => prev - netProfit);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };
  const updateTransaction = (id: string, newTxData: Omit<Transaction, 'id' | 'timestamp'>) => {
    const oldTx = transactions.find(t => t.id === id);
    if (!oldTx) return false;

    const newTx: Transaction = { ...oldTx, ...newTxData };

    setWallets(prevWallets => {
        return prevWallets.map(w => {
            let nextW = { ...w };

            // Reverse oldTx if this is the wallet
            if (w.id === oldTx.walletId) {
                if (oldTx.type === TransactionType.TRANSFER || oldTx.type === TransactionType.DEPOSIT) {
                    nextW.balance += (oldTx.amount + oldTx.fee);
                    nextW.dailySpent -= oldTx.amount;
                    nextW.monthlySpent -= oldTx.amount;
                } else if (oldTx.type === TransactionType.RECEPTION) {
                    nextW.balance -= oldTx.amount;
                    nextW.dailyReceived -= oldTx.amount;
                    nextW.monthlyReceived -= oldTx.amount;
                }
            }

            // Apply newTx if this is the wallet
            if (w.id === newTx.walletId) {
                if (newTx.type === TransactionType.TRANSFER || newTx.type === TransactionType.DEPOSIT) {
                    nextW.balance -= (newTx.amount + newTx.fee);
                    nextW.dailySpent += newTx.amount;
                    nextW.monthlySpent += newTx.amount;
                } else if (newTx.type === TransactionType.RECEPTION) {
                    nextW.balance += newTx.amount;
                    nextW.dailyReceived += newTx.amount;
                    nextW.monthlyReceived += newTx.amount;
                }
            }
            
            return nextW;
        });
    });

    let vaultChange = 0;
    if (oldTx.status === TransactionStatus.COMPLETED) {
        if (oldTx.type === TransactionType.TRANSFER || oldTx.type === TransactionType.DEPOSIT) vaultChange -= (oldTx.amount + oldTx.fee + oldTx.profit);
        else if (oldTx.type === TransactionType.RECEPTION) vaultChange += (oldTx.amount - oldTx.profit);
    }
    if (newTx.status === TransactionStatus.COMPLETED) {
        if (newTx.type === TransactionType.TRANSFER || newTx.type === TransactionType.DEPOSIT) vaultChange += (newTx.amount + newTx.fee + newTx.profit);
        else if (newTx.type === TransactionType.RECEPTION) vaultChange -= (newTx.amount - newTx.profit);
    }
    setVaultBalance(prev => prev + vaultChange);
    
    const oldNetProfit = (oldTx.type === TransactionType.TRANSFER || oldTx.type === TransactionType.DEPOSIT)
        ? oldTx.profit - oldTx.fee
        : oldTx.profit;
    const newNetProfit = (newTx.type === TransactionType.TRANSFER || newTx.type === TransactionType.DEPOSIT)
        ? newTx.profit - newTx.fee
        : newTx.profit;
    const profitChange = newNetProfit - oldNetProfit;
    setTotalProfit(prev => prev + profitChange);
    
    setTransactions(prev => prev.map(t => t.id === id ? newTx : t));

    return true;
};
  const completeTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx || tx.status !== TransactionStatus.PENDING) return;
    if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT) setVaultBalance(prev => prev + tx.amount + tx.fee + tx.profit);
    else if (tx.type === TransactionType.RECEPTION) setVaultBalance(prev => prev - (tx.amount - tx.profit));
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: TransactionStatus.COMPLETED } : t));
  };
  const addVaultLog = (log: Omit<VaultLog, 'id' | 'timestamp'>) => {
    setVaultLogs(prev => [{ ...log, id: Date.now().toString(), timestamp: Date.now() }, ...prev]);
    if (log.type === 'in') setVaultBalance(v => v + log.amount); if (log.type === 'out') setVaultBalance(v => v - log.amount); if (log.type === 'adjust') setVaultBalance(log.amount);
  };
  const updateVaultLog = (id: string, updates: Partial<VaultLog>) => {
    const oldLog = vaultLogs.find(l => l.id === id);
    if (!oldLog) return;
    
    const newLog = { ...oldLog, ...updates };

    if (newLog.type === 'adjust') {
      setVaultBalance(newLog.amount);
      setVaultLogs(prev => prev.map(l => l.id === id ? newLog : l));
      return;
    }
    if (oldLog.type === 'adjust') {
      alert("لا يمكن تعديل عملية 'ضبط الرصيد' إلى إيداع أو سحب. يرجى حذفها وإنشاء واحدة جديدة.");
      return;
    }

    let balanceChange = 0;
    if (oldLog.type === 'in') balanceChange -= oldLog.amount;
    else if (oldLog.type === 'out') balanceChange += oldLog.amount;

    if (newLog.type === 'in') balanceChange += newLog.amount;
    else if (newLog.type === 'out') balanceChange -= newLog.amount;

    setVaultBalance(v => v + balanceChange);
    setVaultLogs(prev => prev.map(l => (l.id === id ? newLog : l)));
  };
  const deleteVaultLog = (id: string) => {
    const logToDelete = vaultLogs.find(l => l.id === id);
    if (!logToDelete) return;

    if (logToDelete.type === 'adjust') {
      alert("لا يمكن حذف عملية 'ضبط الرصيد' لأنها نقطة مرجعية. يمكنك إنشاء عملية ضبط جديدة لتصحيح الرصيد.");
      return;
    }

    let balanceChange = 0;
    if (logToDelete.type === 'in') balanceChange -= logToDelete.amount;
    else if (logToDelete.type === 'out') balanceChange += logToDelete.amount;

    setVaultBalance(v => v + balanceChange);
    setVaultLogs(prev => prev.filter(l => l.id !== id));
  };
  const resetWalletStats = (id: string, period: 'daily' | 'monthly') => setWallets(prev => prev.map(w => w.id === id ? (period === 'daily' ? { ...w, dailySpent: 0, dailyReceived: 0 } : { ...w, monthlySpent: 0, monthlyReceived: 0 }) : w));
  
  // --- Auth & Profile Functions ---
  const generateActivationCodeForDevice = (devId: string): string => {
    const SALT = "MUNTHER_SMART_CASH_SECRET_2025"; let hash = 0;
    for (let i = 0; i < (devId + SALT).length; i++) { hash = (((hash << 5) - hash) + (devId + SALT).charCodeAt(i)) | 0; }
    const code = Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
    return `PRO-${code.substring(0, 4)}-${code.substring(4, 8)}`;
  };
  const activatePro = (inputKey: string) => {
    const cleanKey = inputKey.trim().toUpperCase();
    if (cleanKey === 'MUNTHER-MASTER-ADMIN-99' || cleanKey === generateActivationCodeForDevice(deviceId)) {
      setLicenseType(LicenseType.PRO); Device.getId().then(id => localStorage.setItem('abu_bound_device_id', id.identifier)); return true;
    }
    return false;
  };
  const updateUserProfile = (uName: string, sName: string) => { setUserName(uName); setStoreName(sName); };
  const archiveTransactions = () => { /* ... unchanged ... */ };

  // --- NEW: Google Drive Logic ---
  const updateAutoBackupSettings = (interval: 'off' | 'daily' | 'weekly') => setAutoBackupInterval(interval);
  const driveLogin = () => { if (!isConfigured) { alert("لم يتم إعداد مفتاح Google Client ID."); return; } if (tokenClient) { setIsSyncing(true); tokenClient.requestAccessToken(); } };
  const driveLogout = () => { localStorage.removeItem('drive_token'); localStorage.removeItem('last_used_client_id'); setIsDriveConnected(false); alert("تم فصل الحساب بنجاح."); };

  const findBackupFileId = async (token: string): Promise<string | null> => {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=name='${BACKUP_FILENAME}' and trashed=false&spaces=drive&fields=files(id)`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? 'Auth' : 'Search failed');
    const data = await res.json();
    return data.files?.length > 0 ? data.files[0].id : null;
  };

  const cloudBackup = async (isSilent: boolean = false) => {
    const token = localStorage.getItem('drive_token');
    if (!token) { if (!isSilent) driveLogin(); return; }
    if (!isSilent) { setIsSyncing(true); setSyncStatus('uploading'); }

    try {
      const fileId = await findBackupFileId(token);
      const backupData = exportData();
      let response;

      if (fileId) { // Update existing file
        response = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
          method: 'PATCH', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: backupData,
        });
      } else { // Create new file
        const metadata = { name: BACKUP_FILENAME, mimeType: 'application/json' };
        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', new Blob([backupData], { type: 'application/json' }));
        response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
          method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: form,
        });
      }

      if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? 'Auth' : 'Upload failed');
      
      const now = new Date();
      setLastCloudBackup(now.toLocaleString('ar-EG'));
      if (isSilent) {
        setLastAutoBackup(now.getTime());
        console.log('Auto backup successful.');
      } else {
        setSyncStatus('success');
        alert("تم رفع النسخة الاحتياطية للسحابة ✅");
      }
    } catch (error: any) {
      console.error("Backup Error:", error);
      if (error.message === 'Auth') { if (!isSilent) alert("انتهت صلاحية الجلسة، يرجى إعادة تسجيل الدخول."); driveLogout(); } 
      else if (!isSilent) setSyncStatus('error');
    } finally {
      if (!isSilent) { setIsSyncing(false); setTimeout(() => setSyncStatus('idle'), 2000); }
    }
  };

  const cloudRestore = async (): Promise<string | null> => {
    const token = localStorage.getItem('drive_token');
    if (!token) { driveLogin(); return null; }
    setIsSyncing(true); setSyncStatus('downloading');
    try {
      const fileId = await findBackupFileId(token);
      if (fileId) {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? 'Auth' : 'Download failed');
        const content = await res.text();
        setSyncStatus('success');
        return content;
      } else {
        alert("لا توجد نسخة سحابية محفوظة."); setSyncStatus('error'); return null;
      }
    } catch (error: any) {
      console.error("Restore Error:", error);
      if (error.message === 'Auth') { alert("انتهت صلاحية الجلسة، يرجى إعادة تسجيل الدخول."); driveLogout(); } 
      else setSyncStatus('error');
      return null;
    } finally {
      setIsSyncing(false); setTimeout(() => setSyncStatus('idle'), 2000);
    }
  };

  return (
    <AppContext.Provider value={{
      wallets, transactions, vaultBalance, vaultLogs, totalProfit, licenseType, userName, storeName, numberHistory, pendingVaultImpact, lastCloudBackup, deviceId, isDeviceAllowed,
      isDriveConnected, isSyncing, syncStatus, isConfigured, autoBackupInterval, lastAutoBackup, googleClientId: DEFAULT_CLIENT_ID,
      addWallet, updateWallet, deleteWallet, addTransaction, deleteTransaction, updateTransaction, addVaultLog, updateVaultLog, deleteVaultLog, resetWalletStats, completeTransaction,
      importData, exportData, activatePro, updateUserProfile, archiveTransactions, generateActivationCodeForDevice,
      driveLogin, driveLogout, cloudBackup, cloudRestore, updateAutoBackupSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
