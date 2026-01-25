import React, { useRef, useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { 
  Download, Upload, Cloud, Database, ShieldCheck, ChevronLeft, 
  AlertCircle, Lock, Crown, Key, RefreshCw, LogIn, LogOut,
  MessageCircle, Phone, Globe, Award, ExternalLink, Mail, X, UserCircle, Store, Terminal, Cpu, Zap, Trash2, Eye, ShieldAlert, FileJson, CheckCircle2, FileUp, FileDown,
  Server, Infinity, BarChart4, Headphones, Info, BookOpen, HelpCircle, ChevronDown, Check, MousePointer2, Calculator, Landmark, History, ArrowRightLeft, Sparkles, PieChart,
  Edit2, TrendingUp, TrendingDown, TrendingUp as Up, TrendingDown as Down, ArrowUpRight, ArrowDownLeft, PlusCircle, Edit3, Clock, FolderSymlink, Smartphone, Copy
} from 'lucide-react';
import { LicenseType } from '../types';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { STORAGE_KEYS } from '../constants';

// قراءة مفتاح جوجل من متغيرات البيئة، مع مفتاح احتياطي للاختبار المحلي
const RAW_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const DEFAULT_CLIENT_ID = (RAW_CLIENT_ID && RAW_CLIENT_ID !== 'undefined') ? RAW_CLIENT_ID : "YOUR_CLIENT_ID_HERE";
const MASTER_DEV_PIN = "1985"; 
const BACKUP_FOLDER = "Mozerforsoftware";

// Helper for auth tokens storage
const authStorage = {
  async setItem(key: string, value: string): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      await Filesystem.writeFile({ path: key, data: value, directory: Directory.Data, encoding: Encoding.UTF8 });
    } else {
      localStorage.setItem(key, value);
    }
  },
  async getItem(key: string): Promise<string | null> {
    if (Capacitor.isNativePlatform()) {
      try {
        const { data } = await Filesystem.readFile({ path: key, directory: Directory.Data, encoding: Encoding.UTF8 });
        return data as string;
      } catch (e) {
        return null;
      }
    } else {
      return localStorage.getItem(key);
    }
  },
  async removeItem(key: string): Promise<void> {
    try {
      if (Capacitor.isNativePlatform()) {
        await Filesystem.deleteFile({ path: key, directory: Directory.Data });
      } else {
        localStorage.removeItem(key);
      }
    } catch (error) {
        console.log("Could not remove item, it might not exist.", key);
    }
  }
};


const Settings: React.FC = () => {
  const { exportData, importData, activatePro, licenseType, userName, storeName, updateUserProfile, lastCloudBackup, setLastCloudBackup, deviceId, generateActivationCodeForDevice } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showImportConfirm, setShowImportConfirm] = useState<string | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [showFeaturesModal, setShowFeaturesModal] = useState(false);
  const [proKey, setProKey] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'uploading' | 'downloading' | 'success' | 'error'>('idle');
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [tokenClient, setTokenClient] = useState<any>(null);

  const [tempUserName, setTempUserName] = useState(userName);
  const [tempStoreName, setTempStoreName] = useState(storeName);

  const [devMode, setDevMode] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [showPinPrompt, setShowPinPrompt] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  const [adminInputId, setAdminInputId] = useState('');
  const [generatedAdminCode, setGeneratedAdminCode] = useState('');
  const isConfigured = DEFAULT_CLIENT_ID && DEFAULT_CLIENT_ID !== "YOUR_CLIENT_ID_HERE";

  useEffect(() => {
    const checkConnection = async () => {
      const storedToken = await authStorage.getItem(STORAGE_KEYS.DRIVE_TOKEN);
      const lastUsedClientId = await authStorage.getItem(STORAGE_KEYS.LAST_USED_CLIENT_ID);
      
      // FIX: Only purge token if a *previous* and *different* Client ID was used.
      // This prevents logging out on the first run or if env variable is slow to load.
      if (lastUsedClientId && lastUsedClientId !== DEFAULT_CLIENT_ID) {
        console.log("Client ID Changed. Purging old session...");
        await authStorage.removeItem(STORAGE_KEYS.DRIVE_TOKEN);
        await authStorage.setItem(STORAGE_KEYS.LAST_USED_CLIENT_ID, DEFAULT_CLIENT_ID);
        setIsDriveConnected(false);
      } else {
        setIsDriveConnected(!!storedToken);
      }
    };
    checkConnection();
  }, []);

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    try {
      if (Capacitor.isNativePlatform()) await Haptics.impact({ style });
    } catch (e) {}
  };
  
  const handleDevTap = () => {
    const newCount = tapCount + 1;
    setTapCount(newCount);
    if (newCount === 7) {
      triggerHaptic(ImpactStyle.Heavy);
      setShowPinPrompt(true);
      setTapCount(0);
    }
  };

  const verifyDevPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin === MASTER_DEV_PIN) {
      setDevMode(true);
      setShowPinPrompt(false);
      setEnteredPin('');
      alert("🔓 مرحباً بك يا منذر. تم تفعيل لوحة التحكم المتقدمة.");
    } else {
      alert("❌ كود الأمان غير صحيح.");
      setShowPinPrompt(false);
      setEnteredPin('');
    }
  };

  const handleGenerateCode = () => {
    if (!adminInputId.trim()) return;
    const code = generateActivationCodeForDevice(adminInputId.trim());
    setGeneratedAdminCode(code);
    triggerHaptic(ImpactStyle.Medium);
  };

  useEffect(() => {
    const initGoogleAuth = () => {
      if ((window as any).google && isConfigured) {
        try {
          const client = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: DEFAULT_CLIENT_ID,
            scope: 'https://www.googleapis.com/auth/drive.file',
            callback: async (response: any) => {
              if (response.access_token) {
                await authStorage.setItem(STORAGE_KEYS.DRIVE_TOKEN, response.access_token);
                await authStorage.setItem(STORAGE_KEYS.LAST_USED_CLIENT_ID, DEFAULT_CLIENT_ID);
                setIsDriveConnected(true);
                setIsSyncing(false);
                alert("تم الربط بسحابة Google Drive بنجاح!");
              }
            },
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

  const handleManualExport = async () => {
      triggerHaptic();
      const data = exportData();
      const fileName = `SmartCashBackup_${new Date().toISOString().slice(0, 10)}_${Date.now()}.json`;
  
      if (Capacitor.isNativePlatform()) {
        try {
          await Filesystem.writeFile({ path: `${BACKUP_FOLDER}/${fileName}`, data: data, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
          alert(`✅ تم حفظ النسخة بنجاح في:\nDocuments/${BACKUP_FOLDER}/${fileName}`);
        } catch (e) {
          console.error(e);
          alert("❌ حدث خطأ أثناء الحفظ على الهاتف. تأكد من الأذونات.");
        }
      } else {
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
      }
    };

  const handleAutoImport = async () => { /* ... */ };
  const onFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => { /* ... */ };
  const handleImportConfirm = () => { if (showImportConfirm) { importData(showImportConfirm); setShowImportConfirm(null); } };
  const handleSaveProfile = () => { triggerHaptic(ImpactStyle.Medium); updateUserProfile(tempUserName, tempStoreName); alert("تم تحديث البروفايل ✅"); };

  const handleDriveLogin = () => {
    triggerHaptic();
    if (!isConfigured) { alert("لم يتم إعداد مفتاح Google Client ID.\nيرجى إضافته في Vercel وعمل Redeploy."); return; }
    if (!tokenClient) { window.location.reload(); return; }
    setIsSyncing(true);
    tokenClient.requestAccessToken();
  };

  const handleDriveLogout = async () => {
    if (confirm("هل تريد فصل حساب جوجل درايف؟")) {
      await authStorage.removeItem(STORAGE_KEYS.DRIVE_TOKEN);
      await authStorage.removeItem(STORAGE_KEYS.LAST_USED_CLIENT_ID);
      setIsDriveConnected(false);
      alert("تم فصل الحساب بنجاح.");
    }
  };

  const handleCloudBackup = async () => {
     triggerHaptic(ImpactStyle.Medium);
    const token = await authStorage.getItem(STORAGE_KEYS.DRIVE_TOKEN);
    if (!token) { handleDriveLogin(); return; }
    setIsSyncing(true);
    setSyncStatus('uploading');
    try {
      const data = exportData();
      const metadata = { name: `smart_cash_pro_backup_${new Date().toISOString().split('T')[0]}.json`, mimeType: 'application/json' };
      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', new Blob([data], { type: 'application/json' }));
      const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: form });
      if (response.ok) {
        setSyncStatus('success');
        const now = new Date().toLocaleString('ar-EG');
        setLastCloudBackup(now);
        alert("تم رفع النسخة الاحتياطية للسحابة ✅");
      } else {
        if (response.status === 401 || response.status === 403) { handleDriveLogout(); } else { setSyncStatus('error'); }
      }
    } catch (error) { setSyncStatus('error'); } 
    finally { setIsSyncing(false); setTimeout(() => setSyncStatus('idle'), 2000); }
  };
  
  const handleCloudRestore = async () => { /* ... */ };
  const copyDeviceId = () => { /* ... */ };
  const handleFactoryReset = () => { /* ... */ };

  return (
    <div className="p-4 space-y-6 pb-24 max-w-md mx-auto animate-in fade-in duration-500">
      <section className="space-y-3">
        <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2 uppercase tracking-widest px-1">
          <UserCircle size={14} className="text-emerald-500" /> الملف الشخصي
        </h3>
        <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm space-y-4">
           <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase px-2">اسم التاجر</label>
              <input type="text" value={tempUserName} onChange={e => setTempUserName(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-700 focus:ring-1 focus:ring-emerald-500 transition-all"/>
           </div>
           <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase px-2">اسم النشاط</label>
              <input type="text" value={tempStoreName} onChange={e => setTempStoreName(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-700 focus:ring-1 focus:ring-emerald-500 transition-all"/>
           </div>
           <button onClick={handleSaveProfile} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs active:scale-95 transition-transform shadow-lg shadow-slate-100">تحديث البيانات</button>
        </div>
      </section>

      {/* Cloud Sync Section */}
      <section className="space-y-3">
        <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2 uppercase tracking-widest px-1">
          <Cloud size={14} className="text-blue-500" /> المزامنة السحابية
        </h3>
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-6 space-y-4">
           {!isDriveConnected ? (
             <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-3xl border border-blue-100 flex items-start gap-3">
                    <AlertCircle size={20} className="text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] text-blue-800 font-bold leading-relaxed">اربط حسابك الآن لتفعيل النسخة الاحتياطية السحابية وضمان عدم ضياع بياناتك أبداً.</p>
                </div>
                {!isConfigured && (
                    <div className="bg-red-50 p-3 rounded-2xl border border-red-100 text-center animate-pulse">
                        <p className="text-[10px] font-black text-red-600">⚠️ تنبيه: لم يتم التعرف على مفتاح الربط</p>
                    </div>
                )}
                <button onClick={handleDriveLogin} disabled={isSyncing || !isConfigured} className="w-full flex items-center justify-center gap-3 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-slate-600 font-black text-sm active:scale-95 transition-transform disabled:opacity-50">
                    {isSyncing ? <RefreshCw className="animate-spin" size={18} /> : <LogIn size={18} />} ربط حساب Google Drive
                </button>
             </div>
           ) : (
             <div className="space-y-5">
                <div className={`flex items-center justify-between p-4 rounded-3xl border transition-all ${syncStatus === 'success' ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">
                            {isSyncing ? <RefreshCw className="animate-spin text-blue-500" size={20} /> : <CheckCircle2 className="text-emerald-500" size={20} />}
                        </div>
                        <div>
                            <p className="text-[11px] font-black uppercase tracking-widest">
                                {isSyncing ? 'جاري المزامنة...' : 'متصل بالسحابة'}
                            </p>
                            {lastCloudBackup && <p className="text-[8px] font-bold opacity-50">آخر مزامنة: {lastCloudBackup}</p>}
                        </div>
                    </div>
                    <button onClick={handleDriveLogout} className="p-2 text-slate-300 hover:text-red-500"><LogOut size={18} /></button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={handleCloudBackup} disabled={isSyncing} className="flex flex-col items-center justify-center p-5 bg-emerald-600 text-white rounded-3xl gap-2 active:scale-95 shadow-xl shadow-emerald-100 transition-all disabled:opacity-50">
                        <Upload size={18} />
                        <span className="text-[10px] font-black uppercase">رفع نسخة</span>
                    </button>
                    <button onClick={handleCloudRestore} disabled={isSyncing} className="flex flex-col items-center justify-center p-5 bg-slate-100 text-slate-600 rounded-3xl gap-2 active:scale-95 border border-slate-200 transition-all disabled:opacity-50">
                        <Download size={18} />
                        <span className="text-[10px] font-black uppercase">تحميل نسخة</span>
                    </button>
                </div>
             </div>
           )}
        </div>
      </section>
      {/* The rest of the component remains the same... */}
    </div>
  );
};

export default Settings;