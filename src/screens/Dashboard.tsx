import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../store/AppContext';
import { PROVIDER_COLORS } from '../constants';
import { 
  Plus, Wallet as WalletIcon, TrendingUp, Landmark, ShieldCheck, ChevronLeft, 
  ArrowLeftRight, ArrowDownLeft, ArrowUpRight, History as HistoryIcon, RefreshCw, 
  MoreVertical, Edit2, Trash2, X, BarChart2, Calendar, Settings2, Sliders, 
  AlertCircle, Info, PieChart, MessageSquare, Calculator, Clock, HelpCircle, 
  User, ShieldAlert, Crown, Lock, Zap, ListFilter, PlusCircle 
} from 'lucide-react';
import { Provider, Wallet, TransactionStatus, TransactionType, VaultLog } from '../types';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

interface DashboardProps {
  onOpenVaultReport: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onOpenVaultReport }) => {
  const { 
    wallets, vaultBalance, vaultLogs, totalProfit, transactions, 
    pendingVaultImpact, addVaultLog, updateVaultLog, deleteVaultLog, 
    addWallet, updateWallet, deleteWallet, userName, storeName 
  } = useApp();
  
  const [showVaultModal, setShowVaultModal] = useState(false);
  const [vaultModalTab, setVaultModalTab] = useState<'new' | 'history'>('new');
  const [vaultAmount, setVaultAmount] = useState('');
  const [vaultReason, setVaultReason] = useState('');
  const [editingVaultLog, setEditingVaultLog] = useState<VaultLog | null>(null);
  
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showTrialLimitModal, setShowTrialLimitModal] = useState(false); 
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showDeleteConfirmId, setShowDeleteConfirmId] = useState<string | null>(null);
  const [activeVaultTab, setActiveVaultTab] = useState<'balance' | 'pending'>('balance');
  const [walletStatsPeriod, setWalletStatsPeriod] = useState<Record<string, 'daily' | 'monthly'>>({});
  const [showAnalysis, setShowAnalysis] = useState(false);

  const initialWalletForm = {
    name: '',
    provider: Provider.VODAFONE,
    phoneNumber: '',
    balance: '',
    dailyLimit: '60000',
    monthlyLimit: '200000'
  };

  const [walletForm, setWalletForm] = useState(initialWalletForm);

  // Helper for consistent Haptics
  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    try {
      if (window.hasOwnProperty('Capacitor')) {
         await Haptics.impact({ style });
      }
    } catch (e) {}
  };

  const totalWalletsBalance = wallets.reduce((acc, curr) => acc + curr.balance, 0);
  const pendingTransactions = transactions.filter(t => t.status === TransactionStatus.PENDING);

  const dailyProfit = useMemo(() => {
    const today = new Date().toDateString();
    return transactions
      .filter(tx => new Date(tx.timestamp).toDateString() === today)
      .reduce((acc, tx) => acc + tx.profit, 0);
  }, [transactions]);

  const financialAnalysis = useMemo(() => {
    const totalLiquidity = totalWalletsBalance + vaultBalance;
    const netPosition = totalLiquidity - pendingVaultImpact;
    return {
      totalLiquidity,
      pendingVaultImpact,
      netPosition
    };
  }, [totalWalletsBalance, vaultBalance, pendingVaultImpact]);

  const manualVaultLogs = useMemo(() => {
    return [...vaultLogs].sort((a, b) => b.timestamp - a.timestamp).slice(0, 15);
  }, [vaultLogs]);

  const handleVaultAction = (type: 'in' | 'out' | 'adjust') => {
    triggerHaptic(ImpactStyle.Medium);
    const amt = parseFloat(vaultAmount);
    if (isNaN(amt)) return;
    
    let finalReason = vaultReason.trim();
    if (!finalReason) {
      finalReason = type === 'adjust' ? 'تعديل رصيد كلي' : (type === 'in' ? 'إيداع يدوي' : 'سحب يدوي');
    }

    if (editingVaultLog) {
      updateVaultLog(editingVaultLog.id, { amount: amt, reason: finalReason, type });
      setEditingVaultLog(null);
    } else {
      addVaultLog({ type, amount: amt, reason: finalReason });
    }
    
    setVaultAmount('');
    setVaultReason('');
    setShowVaultModal(false);
    setVaultModalTab('new');
  };

  const startEditVaultLog = (log: VaultLog) => {
    triggerHaptic();
    setEditingVaultLog(log);
    setVaultAmount(log.amount.toString());
    setVaultReason(log.reason);
    setVaultModalTab('new');
  };

  const handleDeleteVaultLog = (log: VaultLog) => {
    triggerHaptic(ImpactStyle.Heavy);
    
    if (log.type === 'adjust') {
      alert("لا يمكن حذف سجل 'ضبط الرصيد الكلي' مباشرة.\n\nلماذا؟ لأن هذا الإجراء يصحح الرصيد لقيمة ثابتة، وحذفه لن يعيد الرصيد إلى ما كان عليه قبل التصحيح.\n\n✅ الحل: لتصحيح الخطأ، اضغط على زر التعديل (القلم) وأدخل الرصيد الصحيح الجديد.");
      return;
    }

    if(confirm("هل أنت متأكد من حذف هذا السجل؟ سيتم تحديث رصيد الخزنة فوراً بناءً على نوع العملية.")) {
      deleteVaultLog(log.id);
    }
  };

  const openAddWallet = () => {
    triggerHaptic();
    setEditingWallet(null);
    setWalletForm(initialWalletForm);
    setShowWalletModal(true);
  };
  
  const openEditWallet = (wallet: Wallet) => {
      triggerHaptic();
      setEditingWallet(wallet);
      setWalletForm({
        name: wallet.name,
        provider: wallet.provider,
        phoneNumber: wallet.phoneNumber,
        balance: wallet.balance.toString(),
        dailyLimit: wallet.dailyLimit.toString(),
        monthlyLimit: wallet.monthlyLimit.toString()
      });
      setShowWalletModal(true);
  };

  const handleSaveWallet = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(ImpactStyle.Medium);
    const data = {
      name: walletForm.name,
      provider: walletForm.provider,
      phoneNumber: walletForm.phoneNumber,
      balance: parseFloat(walletForm.balance) || 0,
      dailyLimit: parseFloat(walletForm.dailyLimit) || 60000,
      monthlyLimit: parseFloat(walletForm.monthlyLimit) || 200000,
    };
    
    if (editingWallet) {
      updateWallet(editingWallet.id, data);
      setShowWalletModal(false);
      setEditingWallet(null);
    } else {
      const success = addWallet(data);
      if (success) {
        setShowWalletModal(false);
        setEditingWallet(null);
      } else {
        setShowTrialLimitModal(true);
      }
    }
  };

  const toggleWalletPeriod = (walletId: string) => {
    triggerHaptic();
    setWalletStatsPeriod(prev => ({
      ...prev,
      [walletId]: prev[walletId] === 'monthly' ? 'daily' : 'monthly'
    }));
  };

  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="flex items-center justify-between px-2 animate-in fade-in slide-in-from-top-4 duration-500">
        <div>
          <h2 className="text-xl font-black text-slate-800">أهلاً، {userName} 👋</h2>
          <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">{storeName}</p>
        </div>
        <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 text-slate-400">
           <User size={20} />
        </div>
      </div>

      <div className="bg-slate-900 rounded-[2.5rem] p-7 text-white shadow-2xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-32 -mt-32 blur-[80px]"></div>
        <div className="relative z-10 space-y-6">
          <div className="flex justify-between items-center">
             <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5">
                <button 
                  onClick={() => { setActiveVaultTab('balance'); triggerHaptic(); }}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all ${activeVaultTab === 'balance' ? 'bg-white text-slate-900 shadow-lg' : 'text-white/40'}`}
                >الخزنة</button>
                <button 
                  onClick={() => { setActiveVaultTab('pending'); triggerHaptic(); }}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black transition-all flex items-center gap-1.5 ${activeVaultTab === 'pending' ? 'bg-amber-400 text-slate-900 shadow-lg' : 'text-white/40'}`}
                >المعلق {pendingTransactions.length > 0 && <span className="bg-black/20 w-4 h-4 rounded-full flex items-center justify-center text-[8px]">{pendingTransactions.length}</span>}</button>
             </div>
             <div className="flex items-center gap-2">
                <button onClick={() => { setShowHelp(true); triggerHaptic(); }} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white/40">
                  <HelpCircle size={18}/>
                </button>
                <button onClick={() => { setShowAnalysis(!showAnalysis); triggerHaptic(); }} className={`p-2 rounded-xl transition-all ${showAnalysis ? 'bg-emerald-50 text-white' : 'bg-white/5 text-emerald-400'}`}>
                  <Calculator size={18}/>
                </button>
                <button onClick={() => { triggerHaptic(); setEditingVaultLog(null); setVaultAmount(''); setVaultReason(''); setVaultModalTab('new'); setShowVaultModal(true); }} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white/40">
                  <Edit2 size={18}/>
                </button>
                <button onClick={() => { triggerHaptic(); onOpenVaultReport(); }} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors text-white/60">
                  <BarChart2 size={18}/>
                </button>
             </div>
          </div>

          {activeVaultTab === 'balance' ? (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="flex justify-between items-end">
                <div>
                  <span className="text-white/30 text-[9px] font-black uppercase tracking-[0.2em]">إجمالي السيولة المتاحة حالياً</span>
                  <h2 className="text-4xl font-black mt-1 leading-none tracking-tight">{financialAnalysis.totalLiquidity.toLocaleString()} <span className="text-xs opacity-30 font-bold uppercase">ج.م</span></h2>
                </div>
                <div className="text-right">
                   <p className="text-[9px] text-emerald-400/60 font-black uppercase">الخزنة (كاش)</p>
                   <p className="text-xl font-black text-emerald-400">{vaultBalance.toLocaleString()}</p>
                </div>
              </div>

              {showAnalysis && (
                <div className="grid grid-cols-2 gap-3 p-4 bg-white/5 rounded-3xl border border-white/5 animate-in zoom-in-95 duration-200">
                   <div className="space-y-1">
                      <p className="text-[8px] font-black text-white/40 uppercase">التزامات معلقة</p>
                      <p className="text-sm font-black text-amber-400">-{financialAnalysis.pendingVaultImpact.toLocaleString()}</p>
                   </div>
                   <div className="space-y-1 text-left border-r border-white/10 pr-3">
                      <p className="text-[8px] font-black text-emerald-400/60 uppercase">الصافي الفعلي</p>
                      <p className="text-sm font-black text-emerald-400">{financialAnalysis.netPosition.toLocaleString()}</p>
                   </div>
                </div>
              )}
              
              <div className="flex gap-2 pt-2 border-t border-white/5">
                 <button onClick={() => { triggerHaptic(); onOpenVaultReport(); }} className="flex-1 bg-white/5 hover:bg-white/10 py-3 rounded-2xl text-[10px] font-black text-white/60 flex items-center justify-center gap-2 transition-all">
                    عرض الوردية والتقارير <ChevronLeft size={14}/>
                 </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-in slide-in-from-left-2 duration-300">
               <div className="flex justify-between items-center">
                  <div>
                    <span className="text-amber-400/40 text-[9px] font-black uppercase tracking-widest">تأثير العمليات المعلقة على الكاش</span>
                    <h2 className="text-3xl font-black mt-1 text-amber-400">{pendingVaultImpact.toLocaleString()} <span className="text-xs opacity-40 uppercase">ج.م</span></h2>
                  </div>
                  <div className="p-3 bg-amber-400/10 rounded-2xl border border-amber-400/20">
                    <Clock size={24} className="text-amber-400" />
                  </div>
               </div>
               <div className="max-h-28 overflow-y-auto pr-2 custom-scrollbar space-y-2">
                {pendingTransactions.length > 0 ? (
                  pendingTransactions.map(tx => (
                    <div key={tx.id} className="flex justify-between items-center p-3 bg-white/5 rounded-2xl border border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black">{tx.recipientNumber}</span>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[7px] font-black px-1.5 py-0.5 rounded-md ${tx.type === TransactionType.RECEPTION ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            {tx.type}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-black text-amber-400">
                        {tx.amount.toLocaleString()} ج.م
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 opacity-20">لا توجد عمليات معلقة</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <section>
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            المحافظ الرقمية <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-lg text-[9px] font-black">{wallets.length}</span>
          </h3>
          <button onClick={openAddWallet} className="text-[10px] font-black text-emerald-600 bg-white border border-slate-100 px-4 py-2 rounded-2xl shadow-sm active:scale-95 transition-all">إضافة محفظة +</button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
          {wallets.map(wallet => {
             const period = walletStatsPeriod[wallet.id] || 'daily';
             const displaySpent = period === 'daily' ? wallet.dailySpent : wallet.monthlySpent;
             const displayReceived = period === 'daily' ? wallet.dailyReceived : wallet.monthlyReceived;
             const displayLimit = period === 'daily' ? wallet.dailyLimit : wallet.monthlyLimit;

             return (
              <div key={wallet.id} className={`flex-shrink-0 w-[300px] snap-center bg-gradient-to-br ${PROVIDER_COLORS[wallet.provider]} rounded-[2.5rem] p-6 text-white shadow-xl relative group`}>
                <div className="absolute top-5 left-5 flex gap-2">
                   <button onClick={() => openEditWallet(wallet)} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl backdrop-blur-md transition-all active:scale-90"><Edit2 size={16}/></button>
                   <button onClick={() => { triggerHaptic(ImpactStyle.Heavy); setShowDeleteConfirmId(wallet.id); }} className="p-2 bg-white/10 hover:bg-red-500/50 rounded-xl backdrop-blur-md transition-all active:scale-90"><Trash2 size={16}/></button>
                </div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-60">{wallet.provider}</p>
                <h4 className="text-xl font-black mt-1">{wallet.name}</h4>
                <div className="my-5">
                   <p className="text-[10px] font-bold opacity-60 uppercase mb-1">الرصيد الرقمي</p>
                   <p className="text-3xl font-black tracking-tight">{wallet.balance.toLocaleString()} <span className="text-xs opacity-50 font-normal">ج.م</span></p>
                </div>
                <div className="bg-black/10 rounded-3xl p-4 space-y-4 backdrop-blur-sm border border-white/5">
                   <div className="flex justify-between items-center">
                      <div className="flex bg-white/10 p-1 rounded-xl">
                        <button onClick={() => toggleWalletPeriod(wallet.id)} className={`px-3 py-1 rounded-lg text-[8px] font-black transition-all ${period === 'daily' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/60'}`}>يومي</button>
                        <button onClick={() => toggleWalletPeriod(wallet.id)} className={`px-3 py-1 rounded-lg text-[8px] font-black transition-all ${period === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/60'}`}>شهري</button>
                      </div>
                      <span className="text-[8px] font-black opacity-50 uppercase tracking-widest">{wallet.phoneNumber}</span>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-0.5"><p className="text-[8px] font-black text-white/40 uppercase">وارد الفترة</p><p className="text-sm font-black text-emerald-300">+{displayReceived.toLocaleString()}</p></div>
                      <div className="space-y-0.5 text-left"><p className="text-[8px] font-black text-white/40 uppercase">صادر الفترة</p><p className="text-sm font-black text-red-300">-{displaySpent.toLocaleString()}</p></div>
                   </div>
                   <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-[8px] font-black uppercase opacity-60"><span>استهلاك الحد</span><span>{displaySpent.toLocaleString()} / {displayLimit.toLocaleString()}</span></div>
                      <div className="h-1.5 bg-black/20 rounded-full overflow-hidden"><div className="h-full bg-white shadow-[0_0_8px_white] transition-all duration-1000" style={{ width: `${Math.min((displaySpent/displayLimit)*100, 100)}%` }}></div></div>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-2">
           <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center relative"><TrendingUp size={20}/></div>
           <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">أرباح اليوم</p><p className="text-2xl font-black text-slate-800 mt-0.5">{dailyProfit.toLocaleString()} <span className="text-[10px] text-slate-300 font-bold uppercase">ج.م</span></p></div>
        </div>
        <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-2">
           <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center relative"><PieChart size={20}/></div>
           <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">إجمالي الأرباح</p><p className="text-2xl font-black text-slate-800 mt-0.5">{totalProfit.toLocaleString()} <span className="text-[10px] text-slate-300 font-bold uppercase">ج.م</span></p></div>
        </div>
      </section>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] p-6 w-full max-w-sm shadow-2xl scale-in-center">
            <div className="flex justify-between items-center mb-4">
               <h3 className="text-lg font-black text-slate-800">شرح الكارت الأسود</h3>
               <button onClick={() => setShowHelp(false)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:text-slate-800"><X size={20}/></button>
            </div>
            <div className="space-y-4 text-sm">
               <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="font-black text-emerald-800 mb-1">1. إجمالي السيولة المتاحة</p>
                  <p className="text-slate-600 text-xs leading-relaxed">هو مجموع كل الأموال اللي معاك حالياً (فلوس كاش في الدرج + رصيد رقمي في كل المحافظ). الرقم ده بيعرفك "أنا معايا كام النهاردة".</p>
               </div>
               <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100">
                  <p className="font-black text-amber-800 mb-1">2. الالتزامات المعلقة</p>
                  <p className="text-slate-600 text-xs leading-relaxed">دي الفلوس اللي حولتها لزباين بس لسه "مقبضتش" تمنها كاش منهم. البرنامج بيحسبها عشان يخصمها من سيولتك.</p>
               </div>
               <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100">
                  <p className="font-black text-blue-800 mb-1">3. الصافي الفعلي</p>
                  <p className="text-slate-600 text-xs leading-relaxed">ده أهم رقم! (إجمالي السيولة - المعلق). ده المبلغ الحقيقي اللي "بتاعك" وتقدر تتصرف فيه دلوقتي.</p>
               </div>
            </div>
          </div>
        </div>
      )}

      {showVaultModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[3rem] p-8 w-full max-w-sm space-y-6 shadow-2xl scale-in-center border border-slate-100 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center sticky top-0 bg-white pb-2 z-10 border-b border-slate-50">
              <h3 className="text-xl font-black text-slate-800">{editingVaultLog ? 'تعديل سجل الخزنة' : 'إدارة الكاش'}</h3>
              <button onClick={() => { triggerHaptic(); setShowVaultModal(false); }} className="p-2 text-slate-300 hover:text-slate-600 transition-colors"><X size={28}/></button>
            </div>

            {!editingVaultLog && (
              <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/50">
                 <button onClick={() => { setVaultModalTab('new'); triggerHaptic(); }} className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all flex items-center justify-center gap-2 ${vaultModalTab === 'new' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}>
                    <PlusCircle size={14}/> إجراء جديد
                 </button>
                 <button onClick={() => { setVaultModalTab('history'); triggerHaptic(); }} className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all flex items-center justify-center gap-2 ${vaultModalTab === 'history' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}>
                    <HistoryIcon size={14}/> سجل الحركة
                 </button>
              </div>
            )}
            
            {vaultModalTab === 'new' || editingVaultLog ? (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 px-2 uppercase">المبلغ</label>
                   <input type="number" value={vaultAmount} onChange={e => setVaultAmount(e.target.value)} placeholder="0" className="w-full p-6 bg-slate-50 rounded-[2rem] outline-none text-4xl font-black text-emerald-700 text-center shadow-inner" />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 px-2 uppercase">السبب</label>
                   <input type="text" value={vaultReason} onChange={e => setVaultReason(e.target.value)} placeholder="سبب التعديل..." className="w-full p-4 bg-slate-50 rounded-2xl outline-none font-bold text-slate-700" />
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button onClick={() => handleVaultAction('in')} className="bg-emerald-600 text-white py-5 rounded-[2rem] font-black shadow-lg shadow-emerald-50 active:scale-95 transition-all">{editingVaultLog ? 'حفظ إيداع' : 'إيداع (+)'}</button>
                  <button onClick={() => handleVaultAction('out')} className="bg-red-500 text-white py-5 rounded-[2rem] font-black shadow-lg shadow-red-100 active:scale-95 transition-all">{editingVaultLog ? 'حفظ سحب' : 'سحب (-)'}</button>
                </div>
                {!editingVaultLog && (
                  <button onClick={() => handleVaultAction('adjust')} className="w-full bg-slate-900 text-white py-5 rounded-[2rem] font-black active:scale-95 transition-all">ضبط رصيد كلي</button>
                )}
              </div>
            ) : (
              <div className="space-y-3 animate-in slide-in-from-left-2 duration-300">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2"><HistoryIcon size={14}/> آخر تحركات الخزنة اليدوية</h4>
                {manualVaultLogs.length > 0 ? (
                  <div className="space-y-3">
                    {manualVaultLogs.map(log => (
                      <div key={log.id} className="p-4 bg-slate-50 rounded-3xl flex items-center justify-between group border border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${log.type === 'in' ? 'bg-emerald-100 text-emerald-600' : log.type === 'out' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                            {log.type === 'in' ? <ArrowDownLeft size={16}/> : log.type === 'out' ? <ArrowUpRight size={16}/> : <Sliders size={16}/>}
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-slate-800 line-clamp-1">{log.reason}</p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase">{log.amount.toLocaleString()} ج.م</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => startEditVaultLog(log)} className="p-2 bg-white rounded-lg text-blue-500 hover:bg-blue-50 transition-colors shadow-sm"><Edit2 size={12}/></button>
                          <button onClick={() => handleDeleteVaultLog(log)} className="p-2 bg-white rounded-lg text-red-500 hover:bg-red-50 transition-colors shadow-sm"><Trash2 size={12}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 opacity-20">لا توجد عمليات يدوية مسجلة</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Wallet Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
          <form onSubmit={handleSaveWallet} className="bg-white rounded-[3rem] p-8 w-full max-w-sm space-y-4 shadow-2xl scale-in-center max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-white z-10 pb-2 border-b border-slate-50">
              <h3 className="text-xl font-black text-slate-800">{editingWallet ? 'تعديل المحفظة' : 'محفظة جديدة'}</h3>
              <button type="button" onClick={() => { triggerHaptic(); setShowWalletModal(false); }} className="text-slate-300 hover:text-slate-800"><X size={28}/></button>
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest">اسم المحفظة</label><input required type="text" value={walletForm.name} onChange={e => setWalletForm({...walletForm, name: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-700 focus:border-emerald-500 transition-colors" placeholder="مثال: محفظة المحل"/></div>
              <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest">الرصيد الحالي (اختياري)</label><input type="number" value={walletForm.balance} onChange={e => setWalletForm({...walletForm, balance: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-xl text-emerald-700" placeholder="0"/></div>
              <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest text-emerald-600 flex items-center gap-1"><ShieldAlert size={12}/> الحد اليومي (Limits)</label><input required type="number" value={walletForm.dailyLimit} onChange={e => setWalletForm({...walletForm, dailyLimit: e.target.value})} className="w-full p-4 bg-emerald-50 border border-emerald-100 rounded-2xl outline-none font-black text-slate-800" placeholder="60000"/></div>
              <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest text-blue-600 flex items-center gap-1"><ShieldAlert size={12}/> الحد الشهري</label><input required type="number" value={walletForm.monthlyLimit} onChange={e => setWalletForm({...walletForm, monthlyLimit: e.target.value})} className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl outline-none font-black text-slate-800" placeholder="200000"/></div>
              <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest">الشركة المزودة</label><select value={walletForm.provider} onChange={e => setWalletForm({...walletForm, provider: e.target.value as Provider})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold">{Object.values(Provider).map(p => <option key={p} value={p}>{p}</option>)}</select></div>
              <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest">رقم الهاتف</label><input required type="tel" value={walletForm.phoneNumber} onChange={e => setWalletForm({...walletForm, phoneNumber: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold tracking-widest" placeholder="01xxxxxxxxx"/></div>
            </div>
            <div className="pt-6"><button type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-emerald-100 active:scale-95 transition-all">{editingWallet ? 'حفظ التعديلات' : 'إضافة المحفظة'}</button></div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Dashboard;