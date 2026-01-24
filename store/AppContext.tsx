import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { AppState, Wallet, Transaction, TransactionStatus, TransactionType, VaultLog, LicenseType } from '../types';
import { INITIAL_WALLETS } from '../constants';
import { checkWalletThresholds, requestNotificationPermission, schedulePendingReminder } from '../services/notificationService';
import { Device } from '@capacitor/device';

interface AppContextType extends AppState {
  addWallet: (wallet: Omit<Wallet, 'id' | 'dailySpent' | 'monthlySpent' | 'dailyReceived' | 'monthlyReceived'>) => boolean;
  updateWallet: (id: string, updates: Partial<Wallet>) => void;
  deleteWallet: (id: string) => void;
  addTransaction: (tx: Omit<Transaction, 'id' | 'timestamp'>) => boolean; 
  deleteTransaction: (id: string) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  addVaultLog: (log: Omit<VaultLog, 'id' | 'timestamp'>) => void;
  updateVaultLog: (id: string, updates: Partial<VaultLog>) => void;
  deleteVaultLog: (id: string) => void;
  resetWalletStats: (id: string, period: 'daily' | 'monthly') => void;
  resetDailyProfit: () => void;
  completeTransaction: (id: string) => void;
  importData: (data: string) => void;
  exportData: () => string;
  activatePro: (key: string) => boolean;
  updateUserProfile: (userName: string, storeName: string) => void;
  archiveTransactions: () => void;
  lastCloudBackup: string | null;
  setLastCloudBackup: (date: string) => void;
  pendingVaultImpact: number;
  deviceId: string;
  isDeviceAllowed: boolean;
  generateActivationCodeForDevice: (devId: string) => string; // Helper for you to test/know the code
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wallets, setWallets] = useState<Wallet[]>(() => {
    const saved = localStorage.getItem('abu_wallets');
    return saved ? JSON.parse(saved) : INITIAL_WALLETS.map(w => ({
      ...w, dailyReceived: 0, monthlyReceived: 0, dailySpent: 0, monthlySpent: 0,
      dailyLimit: 60000, monthlyLimit: 200000
    }));
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('abu_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [vaultBalance, setVaultBalance] = useState<number>(() => {
    const saved = parseFloat(localStorage.getItem('abu_vault_balance') || '0');
    return isNaN(saved) ? 0 : saved;
  });

  const [vaultLogs, setVaultLogs] = useState<VaultLog[]>(() => {
    const saved = localStorage.getItem('abu_vault_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [totalProfit, setTotalProfit] = useState<number>(() => {
    const saved = parseFloat(localStorage.getItem('abu_total_profit') || '0');
    return isNaN(saved) ? 0 : saved;
  });

  const [licenseType, setLicenseType] = useState<LicenseType>(() => {
    const saved = localStorage.getItem('abu_license') as LicenseType;
    return saved || LicenseType.TRIAL;
  });

  // تحديث: تغيير الأسماء الافتراضية لتكون عامة بدلاً من "أبو الحاج"
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('abu_user_name') || 'المدير');
  const [storeName, setStoreName] = useState<string>(() => localStorage.getItem('abu_store_name') || 'متجري');
  
  const [lastCloudBackup, setLastCloudBackupState] = useState<string | null>(() => localStorage.getItem('abu_last_cloud_backup'));
  const [numberHistory, setNumberHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('abu_number_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [lastResetDate, setLastResetDate] = useState<string>(() => {
    return localStorage.getItem('abu_last_reset') || new Date().toDateString();
  });

  // Device Binding Logic
  const [deviceId, setDeviceId] = useState<string>('');
  const [isDeviceAllowed, setIsDeviceAllowed] = useState<boolean>(true);

  useEffect(() => {
    const initDeviceSecurity = async () => {
      const id = await Device.getId();
      setDeviceId(id.identifier);
      
      const storedDeviceId = localStorage.getItem('abu_bound_device_id');
      
      if (!storedDeviceId) {
        localStorage.setItem('abu_bound_device_id', id.identifier);
      } else if (storedDeviceId !== id.identifier) {
        console.warn("Device ID Mismatch: Data was moved from another device.");
        // setIsDeviceAllowed(false); // Can be enabled to strict mode
      }
    };
    initDeviceSecurity();
  }, []);

  useEffect(() => {
    const checkReset = () => {
      const today = new Date().toDateString();
      const lastReset = localStorage.getItem('abu_last_reset');
      
      if (lastReset && lastReset !== today) {
        setWallets(prev => prev.map(w => ({
          ...w,
          dailySpent: 0,
          dailyReceived: 0
        })));
        
        const isNewMonth = new Date().getDate() === 1;
        if (isNewMonth) {
          setWallets(prev => prev.map(w => ({
            ...w,
            monthlySpent: 0,
            monthlyReceived: 0
          })));
        }

        setLastResetDate(today);
        localStorage.setItem('abu_last_reset', today);
      }
    };

    checkReset();
    const timer = setInterval(checkReset, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    requestNotificationPermission();
  }, []);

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
  }, [wallets, transactions, vaultBalance, vaultLogs, totalProfit, licenseType, userName, storeName, numberHistory, lastResetDate, lastCloudBackup]);

  const pendingVaultImpact = useMemo(() => {
    return transactions
      .filter(tx => tx.status === TransactionStatus.PENDING)
      .reduce((acc, tx) => {
        if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT) {
          return acc + (tx.amount + tx.fee + tx.profit);
        } else if (tx.type === TransactionType.RECEPTION) {
          return acc - (tx.amount - tx.profit);
        }
        return acc;
      }, 0);
  }, [transactions]);

  const addWallet = (data: any) => {
    if (licenseType === LicenseType.TRIAL && wallets.length >= 2) return false;
    const newWallet: Wallet = { 
      ...data, id: Date.now().toString(), 
      dailySpent: 0, monthlySpent: 0, dailyReceived: 0, monthlyReceived: 0 
    };
    setWallets(prev => [...prev, newWallet]);
    return true;
  };

  const updateWallet = (id: string, updates: Partial<Wallet>) => {
    setWallets(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  const deleteWallet = (id: string) => {
    setWallets(prev => prev.filter(w => w.id !== id));
  };

  // -----------------------------------------------------
  // SECURITY & ACTIVATION LOGIC
  // -----------------------------------------------------
  
  // دالة بسيطة لتوليد كود التفعيل بناءً على معرف الجهاز
  // في الواقع، ستقوم أنت باستخدام هذه الخوارزمية في أداة خارجية (أو عقلك) لتوليد الكود للعميل
  const generateActivationCodeForDevice = (devId: string): string => {
    // Secret Salt: كلمة سرية لا يعرفها إلا أنت والكود
    const SALT = "MUNTHER_SMART_CASH_SECRET_2025"; 
    
    // خوارزمية بسيطة للتشفير: دمج المعرف مع السولت، وتحويله لـ Base64، وأخذ جزء منه
    // يمكنك تعقيدها أكثر إذا أردت
    const rawString = devId + SALT;
    
    // محاكاة Hashing بسيط (لأننا لا نريد استدعاء مكتبات تشفير ضخمة هنا)
    let hash = 0;
    for (let i = 0; i < rawString.length; i++) {
      const char = rawString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    
    // تحويل الرقم السالب المحتمل إلى سترينج إيجابي مقروء
    const code = Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
    
    // إضافة بادئة ليكون شكل الكود احترافي: PRO-XXXX-XXXX
    return `PRO-${code.substring(0, 4)}-${code.substring(4, 8)}`;
  };

  const activatePro = (inputKey: string) => {
    const cleanKey = inputKey.trim().toUpperCase();
    
    // 1. الكود الماستر الخاص بك (للطوارئ) - يعمل على أي جهاز
    if (cleanKey === 'MUNTHER-MASTER-ADMIN-99') {
      setLicenseType(LicenseType.PRO);
      return true;
    }

    // 2. الكود المرتبط بالجهاز
    const expectedKey = generateActivationCodeForDevice(deviceId);
    
    if (cleanKey === expectedKey) {
      setLicenseType(LicenseType.PRO);
      // تأكيد ربط الجهاز عند التفعيل
      Device.getId().then(id => localStorage.setItem('abu_bound_device_id', id.identifier));
      return true;
    }
    
    return false;
  };

  const updateUserProfile = (uName: string, sName: string) => {
    setUserName(uName);
    setStoreName(sName);
  };

  const setLastCloudBackup = (date: string) => setLastCloudBackupState(date);

  const archiveTransactions = () => {
    const archiveData = {
      date: new Date().toISOString(),
      transactions: [...transactions],
      wallets: [...wallets],
      totalProfit: totalProfit
    };
    const archives = JSON.parse(localStorage.getItem('abu_archives') || '[]');
    archives.push(archiveData);
    localStorage.setItem('abu_archives', JSON.stringify(archives));
    setTransactions([]);
    setWallets(prev => prev.map(w => ({ ...w, dailySpent: 0, monthlySpent: 0, dailyReceived: 0, monthlyReceived: 0 })));
    setTotalProfit(0);
    alert("تمت أرشفة جميع العمليات وبدء سجل جديد بنجاح ✅");
  };

  const addTransaction = (txData: Omit<Transaction, 'id' | 'timestamp'>) => {
    const wallet = wallets.find(w => w.id === txData.walletId);
    if (!wallet) return false;
    const totalWalletDeduction = txData.amount + txData.fee;
    if ((txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT) && wallet.balance < totalWalletDeduction) {
      alert(`الرصيد الرقمي لا يكفي لسداد ${totalWalletDeduction} ج.م`);
      return false;
    }
    
    if (txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT) {
       checkWalletThresholds(wallet, txData.amount);
    }

    const newTx: Transaction = { ...txData, id: Date.now().toString(), timestamp: Date.now() };
    setTransactions(prev => [newTx, ...prev]);
    
    if (txData.recipientNumber && txData.recipientNumber.length >= 10 && txData.recipientNumber !== 'بدون رقم') {
       setNumberHistory(prev => {
         const newHistory = [txData.recipientNumber, ...prev.filter(n => n !== txData.recipientNumber)].slice(0, 10);
         return newHistory;
       });
    }

    if (txData.status === TransactionStatus.PENDING) {
      schedulePendingReminder(1);
    }

    setWallets(prev => prev.map(w => {
      if (w.id === txData.walletId) {
        let balance = w.balance;
        let ds = w.dailySpent, ms = w.monthlySpent, dr = w.dailyReceived, mr = w.monthlyReceived;
        if (txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT) {
          balance -= totalWalletDeduction;
          ds += txData.amount; ms += txData.amount;
        } else if (txData.type === TransactionType.RECEPTION) {
          balance += txData.amount;
          dr += txData.amount; mr += txData.amount;
        }
        return { ...w, balance, dailySpent: ds, monthlySpent: ms, dailyReceived: dr, monthlyReceived: mr };
      }
      return w;
    }));
    if (txData.status === TransactionStatus.COMPLETED) {
      if (txData.type === TransactionType.TRANSFER || txData.type === TransactionType.DEPOSIT) {
        setVaultBalance(prev => prev + txData.amount + txData.fee + txData.profit);
      } else if (txData.type === TransactionType.RECEPTION) {
        setVaultBalance(prev => prev - (txData.amount - txData.profit));
      }
    }
    setTotalProfit(prev => prev + txData.profit);
    return true;
  };

  const deleteTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;

    setWallets(prev => prev.map(w => {
        if (w.id === tx.walletId) {
            let balance = w.balance;
            let ds = w.dailySpent, ms = w.monthlySpent, dr = w.dailyReceived, mr = w.monthlyReceived;

            if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT) {
                balance += (tx.amount + tx.fee);
                ds -= tx.amount;
                ms -= tx.amount;
            } else if (tx.type === TransactionType.RECEPTION) {
                balance -= tx.amount;
                dr -= tx.amount;
                mr -= tx.amount;
            }
            return { ...w, balance, dailySpent: ds, monthlySpent: ms, dailyReceived: dr, monthlyReceived: mr };
        }
        return w;
    }));

    if (tx.status === TransactionStatus.COMPLETED) {
        if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT) {
            setVaultBalance(prev => prev - (tx.amount + tx.fee + tx.profit));
        } else if (tx.type === TransactionType.RECEPTION) {
            setVaultBalance(prev => prev + (tx.amount - tx.profit));
        }
    }

    setTotalProfit(prev => prev - tx.profit);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const addVaultLog = (log: Omit<VaultLog, 'id' | 'timestamp'>) => {
    const newLog = { ...log, id: Date.now().toString(), timestamp: Date.now() };
    setVaultLogs(prev => [newLog, ...prev]);
    if (log.type === 'in') setVaultBalance(v => v + log.amount);
    if (log.type === 'out') setVaultBalance(v => v - log.amount);
    if (log.type === 'adjust') setVaultBalance(log.amount);
  };

  const updateVaultLog = (id: string, updates: Partial<VaultLog>) => {
    const oldLog = vaultLogs.find(l => l.id === id);
    if (!oldLog) return;

    let tempBalance = vaultBalance;
    if (oldLog.type === 'in') tempBalance -= oldLog.amount;
    else if (oldLog.type === 'out') tempBalance += oldLog.amount;

    const finalType = updates.type || oldLog.type;
    const finalAmount = updates.amount !== undefined ? updates.amount : oldLog.amount;
    
    if (finalType === 'in') tempBalance += finalAmount;
    else if (finalType === 'out') tempBalance -= finalAmount;
    else if (finalType === 'adjust') tempBalance = finalAmount;

    setVaultBalance(tempBalance);
    setVaultLogs(prev => prev.map(log => log.id === id ? { ...log, ...updates } : log));
  };

  const deleteVaultLog = (id: string) => {
    const log = vaultLogs.find(l => l.id === id);
    if (!log) return;
    if (log.type === 'in') setVaultBalance(v => v - log.amount);
    else if (log.type === 'out') setVaultBalance(v => v + log.amount);
    setVaultLogs(prev => prev.filter(log => log.id !== id));
  };

  const resetWalletStats = (id: string, period: 'daily' | 'monthly') => {
    setWallets(prev => prev.map(w => {
      if (w.id === id) {
        return period === 'daily' 
          ? { ...w, dailySpent: 0, dailyReceived: 0 }
          : { ...w, monthlySpent: 0, monthlyReceived: 0 };
      }
      return w;
    }));
  };

  const completeTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx || tx.status !== TransactionStatus.PENDING) return;
    if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT) {
      setVaultBalance(prev => prev + tx.amount + tx.fee + tx.profit);
    } else if (tx.type === TransactionType.RECEPTION) {
      setVaultBalance(prev => prev - (tx.amount - tx.profit));
    }
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: TransactionStatus.COMPLETED } : t));
  };

  const exportData = () => {
    const boundId = localStorage.getItem('abu_bound_device_id');
    return JSON.stringify({ wallets, transactions, vaultBalance, vaultLogs, totalProfit, licenseType, userName, storeName, numberHistory, boundDeviceId: boundId });
  };

  const importData = async (data: string) => {
    try {
      const parsed = JSON.parse(data);
      const currentId = await Device.getId();
      if (parsed.boundDeviceId && parsed.boundDeviceId !== currentId.identifier) {
        if (!confirm("تحذير: هذه النسخة الاحتياطية تم إنشاؤها على جهاز مختلف. هل أنت متأكد من الاستعادة؟ (قد يسبب ذلك مشاكل في المزامنة)")) {
          return;
        }
      }

      setWallets(parsed.wallets);
      setTransactions(parsed.transactions);
      setVaultBalance(parsed.vaultBalance);
      setVaultLogs(parsed.vaultLogs || []);
      setTotalProfit(parsed.totalProfit);
      if (parsed.licenseType) setLicenseType(parsed.licenseType);
      if (parsed.userName) setUserName(parsed.userName);
      if (parsed.storeName) setStoreName(parsed.storeName);
      if (parsed.numberHistory) setNumberHistory(parsed.numberHistory);
      alert("تم استيراد البيانات بنجاح!");
    } catch(e) { alert("فشل في استيراد البيانات."); }
  };

  return (
    <AppContext.Provider value={{
      wallets, transactions, vaultBalance, vaultLogs, totalProfit, licenseType, userName, storeName, numberHistory, pendingVaultImpact,
      lastCloudBackup, setLastCloudBackup, deviceId, isDeviceAllowed,
      addWallet, updateWallet, deleteWallet, addTransaction, deleteTransaction, 
      updateTransaction, addVaultLog, updateVaultLog, deleteVaultLog, resetWalletStats, resetDailyProfit: () => {}, completeTransaction,
      importData, exportData, activatePro, updateUserProfile, archiveTransactions,
      generateActivationCodeForDevice 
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