
import React, { useRef, useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { 
  Download, Upload, Cloud, Database, ShieldCheck, ChevronLeft, 
  AlertCircle, Lock, Crown, Key, Save, RefreshCw, LogIn, LogOut,
  MessageCircle, Phone, Globe, Award, ExternalLink, Mail, X, UserCircle, Store, Terminal, Cpu, Zap, Trash2, Eye, ShieldAlert, FileJson, CheckCircle2, FileUp, FileDown,
  Server, Infinity, BarChart4, Headphones, Info, BookOpen, HelpCircle, ChevronDown, Check, MousePointer2, Calculator, Landmark, History, ArrowRightLeft, Sparkles, PieChart,
  Edit2, TrendingUp, TrendingDown, TrendingUp as Up, TrendingDown as Down, ArrowUpRight, ArrowDownLeft, PlusCircle, Edit3, Clock
} from 'lucide-react';
import { LicenseType } from '../types';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

const DEFAULT_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "760997063718-bmu7la560qigd3e2avfum63dd1sfefpf.apps.googleusercontent.com";
const MASTER_DEV_PIN = "1985"; 

const Settings: React.FC = () => {
  const { exportData, importData, activatePro, licenseType, userName, storeName, updateUserProfile, lastCloudBackup, setLastCloudBackup } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showImportConfirm, setShowImportConfirm] = useState<string | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [showFeaturesModal, setShowFeaturesModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [proKey, setProKey] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'uploading' | 'downloading' | 'success' | 'error'>('idle');
  const [isDriveConnected, setIsDriveConnected] = useState(!!localStorage.getItem('drive_token'));
  const [tokenClient, setTokenClient] = useState<any>(null);

  const [tempUserName, setTempUserName] = useState(userName);
  const [tempStoreName, setTempStoreName] = useState(storeName);

  const [devMode, setDevMode] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [showPinPrompt, setShowPinPrompt] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  
  const [customClientId, setCustomClientId] = useState(localStorage.getItem('custom_google_client_id') || DEFAULT_CLIENT_ID);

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

  const saveCustomSettings = () => {
    localStorage.setItem('custom_google_client_id', customClientId);
    alert("تم حفظ الإعدادات ✅ سيتم تحديث التطبيق الآن.");
    window.location.reload();
  };

  const forceActivatePro = () => {
    activatePro('ADMIN-123');
    alert("تم تفعيل النسخة الاحترافية بنجاح 👑");
  };

  const factoryReset = () => {
    if (confirm("⚠️ تحذير: سيتم مسح كافة البيانات نهائياً. هل أنت متأكد؟")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  useEffect(() => {
    const activeClientId = localStorage.getItem('custom_google_client_id') || DEFAULT_CLIENT_ID;
    const initGoogleAuth = () => {
      if ((window as any).google) {
        try {
          const client = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: activeClientId,
            scope: 'https://www.googleapis.com/auth/drive.file',
            callback: (response: any) => {
              if (response.access_token) {
                setIsDriveConnected(true);
                setIsSyncing(false);
                localStorage.setItem('drive_token', response.access_token);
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
  }, []);

  const handleManualExport = () => {
    triggerHaptic();
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart_cash_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
    if (tokenClient) {
      setIsSyncing(true);
      tokenClient.requestAccessToken();
    } else {
      alert("جاري الاتصال بخوادم جوجل...");
    }
  };

  const handleDriveLogout = () => {
    if (confirm("هل تريد فصل حساب جوجل درايف؟")) {
      localStorage.removeItem('drive_token');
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
        setSyncStatus('error');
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
      const res = await fetch('https://www.googleapis.com/drive/v3/files?q=name contains "smart_cash_pro_backup"&orderBy=createdTime desc&pageSize=1', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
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

      {/* زر دليل المساعدة الشامل */}
      <section className="space-y-3">
        <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2 uppercase tracking-widest px-1">
          <HelpCircle size={14} className="text-blue-500" /> المساعدة والدعم
        </h3>
        <button 
          onClick={() => { triggerHaptic(); setShowGuideModal(true); }}
          className="w-full bg-white rounded-[2.5rem] p-5 border border-slate-100 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <BookOpen size={24} />
            </div>
            <div className="text-right">
              <h4 className="text-sm font-black text-slate-800">دليل المستخدم الشامل</h4>
              <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">تعرف على كيفية استخدام كل ميزات التطبيق</p>
            </div>
          </div>
          <ChevronLeft size={20} className="text-slate-300" />
        </button>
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

      <section className="space-y-3">
        <h3 className="font-bold text-slate-800 text-xs flex items-center gap-2 uppercase tracking-widest px-1">
          <Database size={14} className="text-purple-500" /> النسخ الاحتياطي اليدوي
        </h3>
        <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm grid grid-cols-2 gap-3">
           <button onClick={handleManualExport} className="flex flex-col items-center justify-center p-5 bg-slate-50 border border-slate-100 rounded-3xl gap-2 active:scale-95 transition-all group">
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors">
                 <FileDown size={20} />
              </div>
              <span className="text-[10px] font-black uppercase text-slate-600">تصدير ملف</span>
           </button>
           
           <button onClick={() => { triggerHaptic(); fileInputRef.current?.click(); }} className="flex flex-col items-center justify-center p-5 bg-slate-50 border border-slate-100 rounded-3xl gap-2 active:scale-95 transition-all group">
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
                 <FileUp size={20} />
              </div>
              <span className="text-[10px] font-black uppercase text-slate-600">استيراد ملف</span>
           </button>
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

      {/* مودال دليل المستخدم الشامل */}
      {showGuideModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] w-full max-w-sm h-[85vh] flex flex-col shadow-2xl scale-in-center overflow-hidden">
            {/* Header */}
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center shrink-0">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-2xl flex items-center justify-center">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight">دليل أبو الحاج</h3>
                    <p className="text-[8px] font-bold text-blue-300 uppercase tracking-widest">كل ما تحتاج معرفته عن التطبيق</p>
                  </div>
               </div>
               <button onClick={() => setShowGuideModal(false)} className="p-2 text-white/30 hover:text-white transition-colors">
                  <X size={24}/>
               </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar text-right">
              
              {/* القسم الأول: الأيقونات العلوية */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-900 border-r-4 border-emerald-500 pr-3 uppercase">الأيقونات العلوية (Header)</h4>
                <div className="space-y-3 bg-slate-50 p-4 rounded-3xl border border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-emerald-500 shadow-sm shrink-0"><Sparkles size={16}/></div>
                    <p className="text-[10px] font-bold text-slate-700 leading-relaxed"><span className="text-slate-900">المساعد الذكي:</span> اسأله أي سؤال عن حساباتك (أرباحي اليوم؟ - هل سيولتي كافية؟) وسيجيبك بذكاء.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-slate-400 shadow-sm shrink-0"><Calculator size={16}/></div>
                    <p className="text-[10px] font-bold text-slate-700 leading-relaxed"><span className="text-slate-900">الآلة الحاسبة:</span> لإجراء حسابات سريعة ونسخ النتائج مباشرة للعمليات.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-amber-500 shadow-sm shrink-0"><ShieldAlert size={16}/></div>
                    <p className="text-[10px] font-bold text-slate-700 leading-relaxed"><span className="text-slate-900">نظام الرقابة:</span> يراقب استهلاكك اليومي والشهري لكل محفظة ويحذرك قبل الوصول للحدود (Limits).</p>
                  </div>
                </div>
              </div>

              {/* القسم الثاني: الخزنة والسيولة */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-900 border-r-4 border-blue-500 pr-3 uppercase">إدارة السيولة (Dashboard)</h4>
                <div className="space-y-3">
                  <p className="text-[11px] font-black text-blue-900">زر تعديل (القلم <Edit2 size={12} className="inline"/>) في الخزنة:</p>
                  <p className="text-[10px] font-bold text-slate-700 leading-relaxed bg-blue-50 p-3 rounded-2xl">يسمح لك بإضافة كاش يدوي (إيداع من جيبك) أو سحب يدوي (صروفات المحل) أو "ضبط الرصيد الكلي" إذا كان هناك فرق في الدرج.</p>
                  
                  <p className="text-[11px] font-black text-amber-600">تبويب "المعلق":</p>
                  <p className="text-[10px] font-bold text-slate-700 leading-relaxed bg-amber-50 p-3 rounded-2xl">يعرض المبالغ التي "يجب أن تكون معك" ولكن لم تستلمها كاش بعد. البرنامج يطرحها من سيولتك ليعطيك "الصافي الحقيقي".</p>
                </div>
              </div>

              {/* القسم الثالث: المحافظ (الشرح الأهم) */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-900 border-r-4 border-purple-500 pr-3 uppercase">فهم كرت المحفظة</h4>
                <div className="space-y-4 bg-purple-50 p-5 rounded-[2rem] border border-purple-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-black text-purple-900 text-[11px]"><TrendingUp size={14}/> وارد الفترة:</div>
                    <p className="text-[10px] font-bold text-purple-700 leading-relaxed pr-6">مجموع كل الفلوس اللي "دخلت" المحفظة (رقمياً) من عمليات "استلام كاش" من الزبائن.</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-black text-purple-900 text-[11px]"><TrendingDown size={14}/> صادر الفترة:</div>
                    <p className="text-[10px] font-bold text-purple-700 leading-relaxed pr-6">مجموع كل الفلوس اللي "خرجت" من المحفظة (رقمياً) من عمليات "تحويل" للزبائن.</p>
                  </div>
                  <p className="text-[9px] font-bold text-slate-500 italic mt-2">💡 مثال: لو حولت 1000ج، "صادر الفترة" هيزيد 1000. الرقم ده هو اللي بنراقبه عشان منعديش الـ Limit.</p>
                </div>
              </div>

              {/* القسم الرابع: شاشة عملية جديدة */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-900 border-r-4 border-amber-500 pr-3 uppercase">إضافة عملية جديدة</h4>
                <div className="space-y-3 bg-slate-50 p-4 rounded-3xl">
                  <p className="text-[10px] font-bold text-slate-700 leading-relaxed"><span className="font-black text-emerald-600">التحويل/الإيداع:</span> يخصم من رصيد المحفظة ويزيد الخزنة (كاش مستلم).</p>
                  <p className="text-[10px] font-bold text-slate-700 leading-relaxed"><span className="font-black text-red-600">الاستلام:</span> يزيد رصيد المحفظة ويخصم من الخزنة (كاش مدفوع للزبون).</p>
                  <div className="p-3 bg-amber-100/50 rounded-2xl border border-amber-200">
                    <p className="text-[11px] font-black text-amber-900 mb-1 flex items-center gap-1"><Clock size={12}/> زر "عملية معلقة":</p>
                    <p className="text-[10px] font-bold text-amber-800">فعله لو حولت للزبون بس لسه مخدتش منه الكاش في إيدك. العملية هتسجل في السجل كـ "معلقة" ومش هتدخل الخزنة غير لما تضغط "تأكيد" من السجل.</p>
                  </div>
                </div>
              </div>

              {/* القسم الخامس: شريط التنقل السفلي */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-900 border-r-4 border-slate-900 pr-3 uppercase">شريط التنقل (Navigation)</h4>
                <div className="grid grid-cols-2 gap-3">
                   <div className="p-3 bg-white border border-slate-100 rounded-2xl text-center">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center mx-auto text-slate-600 mb-2"><Landmark size={16}/></div>
                      <p className="text-[9px] font-black">الوردية: تقرير أرباح اليوم وحجم التداول.</p>
                   </div>
                   <div className="p-3 bg-white border border-slate-100 rounded-2xl text-center">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center mx-auto text-slate-600 mb-2"><History size={16}/></div>
                      <p className="text-[9px] font-black">السجل: قائمة بكل العمليات والبحث فيها.</p>
                   </div>
                </div>
              </div>

              {/* القسم السادس: الوردية والتقرير */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-900 border-r-4 border-red-500 pr-3 uppercase">فهم تقرير الوردية</h4>
                <div className="p-4 bg-red-50 rounded-3xl border border-red-100">
                   <p className="text-[10px] font-bold text-red-800 leading-relaxed">
                     <span className="font-black">حجم التداول:</span> هو (مجموع الصادر + مجموع الوارد). بنعرض الصادر بالموجب هنا لأنه بيعبر عن "قيمة النشاط" اللي إنت عملته، مش عملية طرح حسابية. الهدف إنك تعرف المحل "دور" فلوس بقد إيه النهاردة.
                   </p>
                </div>
              </div>

              <div className="pt-8 text-center opacity-30">
                 <p className="text-[9px] font-black uppercase tracking-[0.2em]">Smart Cash Pro v2025</p>
                 <p className="text-[8px] font-bold">Munther Software Solutions</p>
              </div>

            </div>

            {/* Footer */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 shrink-0">
               <button onClick={() => setShowGuideModal(false)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs shadow-xl active:scale-95 transition-all">تم، فهمت كل شيء</button>
            </div>
          </div>
        </div>
      )}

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

      {/* مودال التفعيل */}
      {showProModal && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[3rem] p-8 w-full max-w-sm text-center space-y-6 shadow-2xl scale-in-center border border-slate-100">
             <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-100"><Key size={40} /></div>
             <h3 className="text-xl font-black text-slate-800">تفعيل النسخة الاحترافية</h3>
             <form onSubmit={(e) => {
               e.preventDefault();
               if (activatePro(proKey)) { 
                 triggerHaptic(ImpactStyle.Heavy);
                 alert("تم التفعيل ✅ مبروك! استمتع بكافة المميزات."); 
                 setShowProModal(false); 
               }
               else {
                 triggerHaptic(ImpactStyle.Heavy);
                 alert("الكود غير صحيح، يرجى مراجعة المطور.");
               }
             }} className="space-y-4 text-right">
                <input required type="text" value={proKey} onChange={e => setProKey(e.target.value)} placeholder="ABU-PRO-XXXX" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-center text-lg text-emerald-800 focus:border-emerald-500 transition-all uppercase" />
                <button type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-sm shadow-xl active:scale-95 shadow-emerald-100">تفعيل الآن</button>
                <button type="button" onClick={() => setShowProModal(false)} className="w-full text-xs font-bold text-slate-400 mt-2 text-center">تراجع</button>
             </form>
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
