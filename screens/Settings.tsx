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

// قراءة مفتاح جوجل من متغيرات البيئة، مع مفتاح احتياطي للاختبار المحلي
const RAW_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const DEFAULT_CLIENT_ID = (RAW_CLIENT_ID && RAW_CLIENT_ID !== 'undefined') ? RAW_CLIENT_ID : "YOUR_CLIENT_ID_HERE";
const MASTER_DEV_PIN = "1985"; 
const BACKUP_FOLDER = "Mozerforsoftware";

const Settings: React.FC = () => {
  const { exportData, importData, activatePro, licenseType, userName, storeName, updateUserProfile, lastCloudBackup, setLastCloudBackup, deviceId, generateActivationCodeForDevice } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showImportConfirm, setShowImportConfirm] = useState<string | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [showFeaturesModal, setShowFeaturesModal] = useState(false);
  const [proKey, setProKey] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'uploading' | 'downloading' | 'success' | 'error'>('idle');
  const [isDriveConnected, setIsDriveConnected] = useState(false); // Default to false initially
  const [tokenClient, setTokenClient] = useState<any>(null);

  const [tempUserName, setTempUserName] = useState(userName);
  const [tempStoreName, setTempStoreName] = useState(storeName);

  const [devMode, setDevMode] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [showPinPrompt, setShowPinPrompt] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  // Admin Generator State
  const [adminInputId, setAdminInputId] = useState('');
  const [generatedAdminCode, setGeneratedAdminCode] = useState('');

  // التحقق من صحة الإعدادات
  const isConfigured = DEFAULT_CLIENT_ID && DEFAULT_CLIENT_ID !== "YOUR_CLIENT_ID_HERE";

  // Check connection status and Client ID mismatch on mount
  // هذا الكود هو الحل السحري لمشكلتك: يكتشف تغيير الحساب ويحذف القديم
  useEffect(() => {
    const checkConnection = () => {
      const storedToken = localStorage.getItem('drive_token');
      const lastUsedClientId = localStorage.getItem('last_used_client_id');

      // إذا تغير الـ Client ID في Vercel، يجب حذف التوكن القديم فوراً
      if (DEFAULT_CLIENT_ID && lastUsedClientId !== DEFAULT_CLIENT_ID) {
        console.log("Client ID Changed. Purging old session...");
        localStorage.removeItem('drive_token'); // حذف التوكن القديم
        localStorage.setItem('last_used_client_id', DEFAULT_CLIENT_ID); // حفظ الجديد
        setIsDriveConnected(false); // إجبار التطبيق على طلب تسجيل دخول جديد
      } else {
        setIsDriveConnected(!!storedToken);
      }
    };
    checkConnection();
  }, []);

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    try {
      if (window.hasOwnProperty('Capacitor')) {
        await Haptics.impact({ style });
      }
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

  // Google Drive Setup
  useEffect(() => {
    const initGoogleAuth = () => {
      if ((window as any).google) {
        try {
          if (!isConfigured) {
             console.warn("Google Client ID is missing.");
             return;
          }

          const client = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: DEFAULT_CLIENT_ID,
            scope: 'https://www.googleapis.com/auth/drive.file',
            callback: (response: any) => {
              if (response.access_token) {
                // Save token and the current Client ID
                localStorage.setItem('drive_token', response.access_token);
                localStorage.setItem('last_used_client_id', DEFAULT_CLIENT_ID);
                setIsDriveConnected(true);
                setIsSyncing(false);
                alert("تم الربط بسحابة Google Drive بنجاح!");
              }
            },
          });
          setTokenClient(client);
        } catch (e) {
          console.error("GSI Init Error:", e);
        }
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
          await Filesystem.writeFile({
            path: `${BACKUP_FOLDER}/${fileName}`,
            data: data,
            directory: Directory.Documents,
            encoding: Encoding.UTF8,
            recursive: true
          });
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

  const handleAutoImport = async () => {
    triggerHaptic();
    if (!Capacitor.isNativePlatform()) {
      alert("هذه الميزة متاحة فقط على تطبيق الموبايل.");
      return;
    }

    try {
      const result = await Filesystem.readdir({
        path: BACKUP_FOLDER,
        directory: Directory.Documents,
      });

      const files = result.files.filter(f => f.name.endsWith('.json')).sort((a, b) => b.name.localeCompare(a.name));

      if (files.length === 0) {
        alert("لم يتم العثور على نسخ احتياطية في مجلد البرنامج.");
        return;
      }

      const latestFile = files[0];
      const content = await Filesystem.readFile({
        path: `${BACKUP_FOLDER}/${latestFile.name}`,
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });

      if (typeof content.data === 'string') {
        setShowImportConfirm(content.data);
      }
    } catch (e) {
      console.error(e);
      alert("❌ لم يتم العثور على مجلد Mozerforsoftware أو حدث خطأ في القراءة.");
    }
  };

  const onFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setShowImportConfirm(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportConfirm = () => {
    if (showImportConfirm) {
      importData(showImportConfirm);
      setShowImportConfirm(null);
    }
  };

  const handleSaveProfile = () => {
    triggerHaptic(ImpactStyle.Medium);
    updateUserProfile(tempUserName, tempStoreName);
    alert("تم تحديث البروفايل ✅");
  };

  const handleDriveLogin = () => {
    triggerHaptic();
    if (!isConfigured) {
       alert("لم يتم إعداد مفتاح Google Client ID.\nيرجى إضافته في Vercel وعمل Redeploy.");
       return;
    }
    if (!tokenClient) {
       // Retry init if client is missing but configured (rare case)
       window.location.reload(); 
       return;
    }
    if (tokenClient) {
      setIsSyncing(true);
      tokenClient.requestAccessToken();
    }
  };

  const handleDriveLogout = () => {
    if (confirm("هل تريد فصل حساب جوجل درايف؟")) {
      localStorage.removeItem('drive_token');
      localStorage.removeItem('last_used_client_id'); // Clear Client ID tracking too
      setIsDriveConnected(false);
      alert("تم فصل الحساب بنجاح.");
    }
  };

  const handleCloudBackup = async () => {
     triggerHaptic(ImpactStyle.Medium);
    const token = localStorage.getItem('drive_token');
    if (!token) { handleDriveLogin(); return; }
    setIsSyncing(true);
    setSyncStatus('uploading');
    try {
      const data = exportData();
      const metadata = { name: `smart_cash_pro_backup_${new Date().toLocaleDateString()}.json`, mimeType: 'application/json' };
      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', new Blob([data], { type: 'application/json' }));
      const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: form,
      });
      if (response.ok) {
        setSyncStatus('success');
        const now = new Date().toLocaleString('ar-EG');
        setLastCloudBackup(now);
        alert("تم رفع النسخة الاحتياطية للسحابة ✅");
      } else {
        const err = await response.json();
        console.error("Backup Error", err);
        if (response.status === 401 || response.status === 403) {
            alert("انتهت صلاحية الجلسة، يرجى إعادة تسجيل الدخول.");
            handleDriveLogout();
        } else {
            setSyncStatus('error');
        }
      }
    } catch (error) {
      setSyncStatus('error');
    } finally {
      setIsSyncing(false);
      setTimeout(() => setSyncStatus('idle'), 2000);
    }
  };

  const handleCloudRestore = async () => {
    triggerHaptic(ImpactStyle.Medium);
    const token = localStorage.getItem('drive_token');
    if (!token) { handleDriveLogin(); return; }
    setIsSyncing(true);
    setSyncStatus('downloading');
    try {
      const response = await fetch('https://www.googleapis.com/drive/v3/files?q=name contains "smart_cash_pro_backup"&orderBy=createdTime desc&pageSize=1', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) {
         if (response.status === 401 || response.status === 403) {
             alert("انتهت صلاحية الجلسة، يرجى إعادة تسجيل الدخول.");
             handleDriveLogout();
             return;
         }
         throw new Error("API Error");
      }

      const data = await response.json();
      if (data.files?.length > 0) {
        const fileRes = await fetch(`https://www.googleapis.com/drive/v3/files/${data.files[0].id}?alt=media`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const content = await fileRes.text();
        setShowImportConfirm(content);
        setSyncStatus('success');
      } else {
        alert("لا توجد نسخ سحابية محفوظة.");
        setSyncStatus('error');
      }
    } catch (error) {
      setSyncStatus('error');
    } finally {
      setIsSyncing(false);
      setTimeout(() => setSyncStatus('idle'), 2000);
    }
  };

  const copyDeviceId = () => {
    navigator.clipboard.writeText(deviceId);
    setCopiedId(true);
    triggerHaptic(ImpactStyle.Medium);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleFactoryReset = () => {
    triggerHaptic(ImpactStyle.Heavy);
    if (confirm("تحذير هام: سيتم حذف جميع المحافظ، العمليات، والسجلات، وإعادة التطبيق لحالته الأصلية. هل أنت متأكد؟")) {
      if (confirm("تأكيد نهائي: هل أنت متأكد تماماً؟ لا يمكن التراجع.")) {
         localStorage.clear();
         window.location.reload();
      }
    }
  };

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

      {/* قسم مميزات النسخة البرو */}
      <section className="space-y-3">
        <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2 uppercase tracking-widest px-1">
          <Zap size={14} className="text-amber-500" /> الباقة والمميزات
        </h3>
        <div className={`p-6 rounded-[2.5rem] relative overflow-hidden shadow-xl transition-all ${licenseType === LicenseType.PRO ? 'bg-slate-900 text-white border border-white/10' : 'bg-white border border-slate-100'}`}>
          {licenseType === LicenseType.PRO && (
             <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
          )}
          <div className="flex justify-between items-center relative z-10">
            <div>
               <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${licenseType === LicenseType.PRO ? 'text-amber-400/60' : 'text-slate-400'}`}>الترخيص الحالي</p>
               <h4 className="text-2xl font-black tracking-tight">{licenseType}</h4>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { triggerHaptic(); setShowFeaturesModal(true); }} className={`p-3 rounded-2xl transition-all shadow-sm ${licenseType === LicenseType.PRO ? 'bg-white/10 text-white border border-white/5' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}>
                <Info size={20} />
              </button>
              {licenseType === LicenseType.TRIAL && (
                <button onClick={() => { triggerHaptic(); setShowProModal(true); }} className="bg-emerald-600 text-white px-5 py-3 rounded-2xl font-black text-[10px] shadow-lg flex items-center gap-2 active:scale-95 transition-all">تفعيل <Lock size={14} /></button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* مودال التفعيل */}
      {showProModal && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[3rem] p-8 w-full max-w-sm text-center space-y-6 shadow-2xl scale-in-center border border-slate-100">
             <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-100"><Key size={40} /></div>
             
             <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-800">تفعيل النسخة الاحترافية</h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">للحصول على كود التفعيل، أرسل "معرف التثبيت" التالي إلى الدعم الفني.</p>
             </div>

             <div onClick={copyDeviceId} className="bg-slate-100 p-4 rounded-2xl border border-slate-200 flex items-center justify-between cursor-pointer active:scale-95 transition-all">
                <div className="flex items-center gap-3">
                   <Smartphone size={20} className="text-slate-400" />
                   <div className="text-right">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">معرف التثبيت (ID)</p>
                      <p className="text-sm font-black text-slate-800 font-mono tracking-widest">{deviceId}</p>
                   </div>
                </div>
                {copiedId ? <CheckCircle2 size={20} className="text-emerald-500"/> : <Copy size={20} className="text-slate-400"/>}
             </div>

             <form onSubmit={(e) => {
               e.preventDefault();
               if (activatePro(proKey)) { 
                 triggerHaptic(ImpactStyle.Heavy);
                 alert("تم التفعيل ✅ مبروك! تم ربط الترخيص بهذا الجهاز."); 
                 setShowProModal(false); 
               }
               else {
                 triggerHaptic(ImpactStyle.Heavy);
                 alert("كود التفعيل غير صحيح لهذا الجهاز. تأكد من إرسال المعرف الصحيح.");
               }
             }} className="space-y-4 text-right">
                <div className="space-y-1">
                   <label className="text-[9px] font-black text-slate-400 uppercase pr-2">أدخل كود التفعيل المستلم</label>
                   <input required type="text" value={proKey} onChange={e => setProKey(e.target.value)} placeholder="PRO-XXXX-XXXX" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-center text-lg text-emerald-800 focus:border-emerald-500 transition-all uppercase tracking-widest" />
                </div>
                <button type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-sm shadow-xl active:scale-95 shadow-emerald-100">تفعيل الآن</button>
                <button type="button" onClick={() => setShowProModal(false)} className="w-full text-xs font-bold text-slate-400 mt-2 text-center">إلغاء</button>
             </form>
          </div>
        </div>
      )}

      {/* باقي الأزرار ... */}
      <section className="space-y-3">
        <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2 uppercase tracking-widest px-1">
          <Database size={14} className="text-purple-500" /> النسخ الاحتياطي الذكي
        </h3>
        <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm grid grid-cols-2 gap-3">
           <button onClick={handleManualExport} className="flex flex-col items-center justify-center p-5 bg-slate-50 border border-slate-100 rounded-3xl gap-2 active:scale-95 transition-all group">
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors">
                 <FileDown size={20} />
              </div>
              <span className="text-[10px] font-black uppercase text-slate-600 text-center">حفظ في مجلد<br/>Mozerforsoftware</span>
           </button>
           
           <div className="flex flex-col gap-2">
             <button onClick={handleAutoImport} className="flex-1 flex flex-col items-center justify-center p-2 bg-slate-900 text-white border border-slate-900 rounded-3xl gap-1 active:scale-95 transition-all group">
                <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
                   <FolderSymlink size={16} className="text-emerald-400" />
                </div>
                <span className="text-[9px] font-black uppercase text-center">استعادة تلقائية</span>
             </button>
             <button onClick={() => { triggerHaptic(); fileInputRef.current?.click(); }} className="flex-1 flex flex-col items-center justify-center p-2 bg-slate-50 border border-slate-100 rounded-3xl gap-1 active:scale-95 transition-all group">
                <span className="text-[9px] font-black uppercase text-slate-400">اختيار ملف يدوي</span>
             </button>
           </div>
           <input type="file" ref={fileInputRef} onChange={onFileSelected} accept=".json" className="hidden" />
        </div>
      </section>

      {/* المزامنة السحابية */}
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
               
               {/* تحذير في حال لم يتم إعداد المفتاح بشكل صحيح */}
               {!isConfigured && (
                  <div className="bg-red-50 p-3 rounded-2xl border border-red-100 text-center animate-pulse">
                      <p className="text-[10px] font-black text-red-600">⚠️ تنبيه: لم يتم التعرف على مفتاح الربط</p>
                      <p className="text-[8px] font-bold text-red-400 mt-1">تأكد من إضافة GOOGLE_CLIENT_ID في Vercel ثم قم بعمل Redeploy</p>
                  </div>
               )}

               <button onClick={handleDriveLogin} disabled={isSyncing} className="w-full flex items-center justify-center gap-3 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-slate-600 font-black text-sm active:scale-95 transition-transform">
                 {isSyncing ? <RefreshCw className="animate-spin" size={18} /> : <LogIn size={18} />} ربط حساب Google Drive
               </button>
             </div>
           ) : (
             <div className="space-y-5">
               <div className={`flex items-center justify-between p-4 rounded-3xl border transition-all ${
                 syncStatus === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 
                 syncStatus === 'error' ? 'bg-red-50 border-red-100 text-red-700' : 'bg-slate-50 border-slate-100 text-slate-700'
               }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">
                      {isSyncing ? <RefreshCw className="animate-spin text-blue-500" size={20} /> : <CheckCircle2 className="text-emerald-500" size={20} />}
                    </div>
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-widest leading-none mb-1">
                        {syncStatus === 'uploading' ? 'جاري الرفع...' :
                         syncStatus === 'downloading' ? 'جاري الاستعادة...' :
                         syncStatus === 'success' ? 'تمت العملية' :
                         syncStatus === 'error' ? 'خطأ في الاتصال' : 'متصل بالسحابة'}
                      </p>
                      {lastCloudBackup && (
                        <p className="text-[8px] font-bold opacity-50">آخر مزامنة: {lastCloudBackup}</p>
                      )}
                    </div>
                  </div>
                  <button onClick={handleDriveLogout} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                    <LogOut size={18} />
                  </button>
               </div>
               <div className="grid grid-cols-2 gap-3">
                  <button onClick={handleCloudBackup} disabled={isSyncing} className="flex flex-col items-center justify-center p-5 bg-emerald-600 text-white rounded-3xl gap-2 active:scale-95 shadow-xl shadow-emerald-100 transition-all">
                    <Upload size={18} />
                    <span className="text-[10px] font-black uppercase tracking-widest">رفع نسخة</span>
                  </button>
                  <button onClick={handleCloudRestore} disabled={isSyncing} className="flex flex-col items-center justify-center p-5 bg-slate-100 text-slate-600 rounded-3xl gap-2 active:scale-95 border border-slate-200 transition-all">
                    <Download size={18} />
                    <span className="text-[10px] font-black uppercase tracking-widest">تحميل نسخة</span>
                  </button>
               </div>
             </div>
           )}
        </div>
      </section>

      {/* لوحة تحكم المطور */}
      {devMode && (
        <section className="bg-slate-800 rounded-[2rem] p-6 text-white space-y-4 shadow-xl border border-slate-700 mt-6 animate-in slide-in-from-bottom-10">
          <div className="flex items-center gap-2 text-emerald-400 mb-2">
            <Terminal size={20} />
            <h3 className="font-black text-sm uppercase tracking-widest">مولد الأكواد (Admin)</h3>
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase">معرف جهاز العميل (Client ID)</label>
            <input 
              type="text" 
              value={adminInputId}
              onChange={(e) => setAdminInputId(e.target.value)}
              placeholder="الصق المعرف هنا..."
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:border-emerald-500 outline-none"
            />
          </div>

          <button 
            onClick={handleGenerateCode}
            className="w-full py-3 bg-emerald-600 rounded-xl font-bold text-xs hover:bg-emerald-500 transition-colors"
          >
            توليد كود التفعيل
          </button>

          {generatedAdminCode && (
            <div className="bg-black/30 p-4 rounded-xl border border-white/10 text-center space-y-2 animate-in fade-in duration-300">
              <p className="text-[9px] text-slate-400 uppercase">كود التفعيل لهذا الجهاز</p>
              <p className="text-xl font-mono font-black text-amber-400 tracking-widest select-all">{generatedAdminCode}</p>
              <button 
                onClick={() => { navigator.clipboard.writeText(generatedAdminCode); triggerHaptic(); }}
                className="text-[10px] text-emerald-400 font-bold flex items-center justify-center gap-1 hover:text-white"
              >
                <Copy size={12} /> نسخ الكود
              </button>
            </div>
          )}
        </section>
      )}

      {/* Danger Zone: Factory Reset */}
      <section className="space-y-3 pt-6 border-t border-slate-200 mt-8">
         <h3 className="font-bold text-red-600 text-xs flex items-center gap-2 uppercase tracking-widest px-1">
           <ShieldAlert size={14} /> منطقة الخطر
         </h3>
         <button onClick={handleFactoryReset} className="w-full py-4 bg-red-50 text-red-600 border border-red-100 rounded-2xl font-black text-xs flex items-center justify-center gap-2 active:scale-95 transition-all">
            <Trash2 size={16} /> ضبط المصنع (حذف كل البيانات)
         </button>
      </section>

      {/* مودال مميزات النسخة البرو */}
      {showFeaturesModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[3rem] p-8 w-full max-w-sm space-y-6 shadow-2xl scale-in-center overflow-y-auto max-h-[85vh] custom-scrollbar">
             <div className="flex justify-between items-center sticky top-0 bg-white pb-2 border-b border-slate-50 z-10">
               <h3 className="text-xl font-black text-slate-800 tracking-tight">النسخة الاحترافية 👑</h3>
               <button onClick={() => setShowFeaturesModal(false)} className="p-2 text-slate-300 hover:text-slate-800 transition-colors"><X size={28}/></button>
             </div>
             <div className="space-y-5 text-right">
                <div className="flex items-start gap-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                   <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 flex-shrink-0 shadow-sm border border-emerald-100"><Infinity size={20} /></div>
                   <div><h4 className="text-sm font-black text-emerald-900 mb-1">محافظ غير محدودة</h4><p className="text-[10px] text-emerald-700 leading-relaxed font-bold">إضافة عدد لا نهائي من محافظ فودافون، اتصالات، وأورانج بدون أي قيود تجريبية.</p></div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                   <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0 shadow-sm border border-blue-100"><Server size={20} /></div>
                   <div><h4 className="text-sm font-black text-blue-900 mb-1">المزامنة السحابية</h4><p className="text-[10px] text-blue-700 leading-relaxed font-bold">حفظ بياناتك تلقائياً على Google Drive واسترجاعها في أي وقت ومن أي جهاز أندرويد.</p></div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-purple-50 rounded-2xl border border-purple-100">
                   <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-purple-600 flex-shrink-0 shadow-sm border border-purple-100"><BarChart4 size={20} /></div>
                   <div><h4 className="text-sm font-black text-purple-900 mb-1">تقارير وتحليلات متقدمة</h4><p className="text-[10px] text-purple-700 leading-relaxed font-bold">تقارير وردية مفصلة للأرباح، وحجم التداول السنوي، وتحليل استهلاك الحدود الذكي.</p></div>
                </div>
                <div className="flex items-start gap-4 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                   <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-600 flex-shrink-0 shadow-sm border border-amber-100"><Headphones size={20} /></div>
                   <div><h4 className="text-sm font-black text-amber-900 mb-1">دعم فني وتحديثات</h4><p className="text-[10px] text-amber-700 leading-relaxed font-bold">أولوية في الحصول على التحديثات الأمنية الجديدة والمساعدة الفنية عبر واتساب.</p></div>
                </div>
             </div>
             <button onClick={() => { triggerHaptic(); setShowFeaturesModal(false); }} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-xl active:scale-95 transition-transform">فهمت، شكراً لك</button>
          </div>
        </div>
      )}

      {/* مودال PIN المطور */}
      {showPinPrompt && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-slate-900 rounded-[3rem] p-8 w-full max-w-sm text-center space-y-6 shadow-2xl border border-white/5 scale-in-center">
             <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto border border-red-500/20"><ShieldAlert size={40} /></div>
             <form onSubmit={verifyDevPin} className="space-y-4">
                <input autoFocus type="password" value={enteredPin} onChange={e => setEnteredPin(e.target.value)} placeholder="••••" className="w-full p-6 bg-black border border-white/10 rounded-2xl outline-none font-black text-center text-4xl text-emerald-500 tracking-[0.5em]" />
                <button type="submit" className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs active:scale-95 shadow-lg shadow-emerald-900/20">دخول</button>
             </form>
             <button onClick={() => setShowPinPrompt(false)} className="text-[10px] font-bold text-slate-500">إغلاق</button>
          </div>
        </div>
      )}

      {/* مودال تأكيد الاستيراد */}
      {showImportConfirm && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[3rem] p-8 w-full max-w-sm text-center space-y-6 shadow-2xl scale-in-center">
            <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto border border-amber-100"><AlertCircle size={40} /></div>
            <h3 className="text-xl font-black text-slate-800">استبدال البيانات؟</h3>
            <p className="text-sm text-slate-400 font-bold leading-relaxed">سيتم مسح كافة البيانات الحالية واستبدالها بالنسخة الاحتياطية المختارة. هل أنت متأكد؟</p>
            <div className="flex gap-3">
              <button onClick={() => { triggerHaptic(ImpactStyle.Medium); handleImportConfirm(); }} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs shadow-lg shadow-emerald-50">تأكيد الاستبدال</button>
              <button onClick={() => setShowImportConfirm(null)} className="flex-1 py-4 bg-slate-100 text-slate-400 rounded-2xl font-black text-xs">تراجع</button>
            </div>
          </div>
        </div>
      )}

      <div className="pt-12 pb-4 flex flex-col items-center justify-center">
         <div onClick={handleDevTap} className="bg-white px-6 py-4 rounded-[2rem] flex flex-col items-center gap-1 shadow-sm border border-slate-100 active:scale-95 transition-all cursor-pointer">
            <div className="flex items-center gap-2 text-emerald-600">
               <Award size={16} className="text-amber-500 fill-amber-500" />
               <span className="text-xs font-black tracking-widest uppercase tracking-tighter">Munther Software</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.1em]">Copyright 2025</p>
         </div>
      </div>
    </div>
  );
};

export default Settings;