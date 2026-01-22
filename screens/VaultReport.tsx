
import React, { useState, useMemo } from 'react';
import { useApp } from '../store/AppContext';
import { 
  ArrowDownLeft, ArrowUpRight, History, Landmark, TrendingDown, TrendingUp, 
  ChevronRight, Calendar, Edit2, Trash2, X, Sliders, FileText, Download, 
  Clock, AlertCircle, RefreshCw, BarChart3, ArrowRightLeft, PieChart, Zap
} from 'lucide-react';
import { VaultLog, TransactionStatus, TransactionType } from '../types';

interface VaultReportProps {
  onBack: () => void;
}

const VaultReport: React.FC<VaultReportProps> = ({ onBack }) => {
  const { 
    vaultLogs, vaultBalance, updateVaultLog, deleteVaultLog, 
    transactions, wallets, totalProfit, pendingVaultImpact 
  } = useApp();
  
  const [editingLog, setEditingLog] = useState<VaultLog | null>(null);
  const [editForm, setEditForm] = useState({
    amount: '',
    reason: '',
    type: 'in' as 'in' | 'out' | 'adjust'
  });

  // حسابات الوردية اليومية
  const dailyStats = useMemo(() => {
    const today = new Date().toDateString();
    const todayTxs = transactions.filter(tx => new Date(tx.timestamp).toDateString() === today && tx.status !== TransactionStatus.CANCELLED);
    
    const profit = todayTxs.reduce((acc, tx) => acc + tx.profit, 0);
    const transferred = todayTxs.filter(tx => tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT).reduce((acc, tx) => acc + tx.amount, 0);
    const received = todayTxs.filter(tx => tx.type === TransactionType.RECEPTION).reduce((acc, tx) => acc + tx.amount, 0);
    const volume = transferred + received;
    
    const transferCount = todayTxs.filter(tx => tx.type === TransactionType.TRANSFER || tx.type === TransactionType.DEPOSIT).length;
    const receptionCount = todayTxs.filter(tx => tx.type === TransactionType.RECEPTION).length;

    return { profit, transferred, received, volume, transferCount, receptionCount };
  }, [transactions]);

  const unifiedHistory = useMemo(() => {
    const logs = vaultLogs.map(l => ({ ...l, isTransaction: false }));
    const txs = transactions.map(t => ({
      id: t.id,
      timestamp: t.timestamp,
      amount: t.type === TransactionType.RECEPTION ? (t.amount - t.profit) : (t.amount + t.fee + t.profit),
      reason: `${t.type}: ${t.recipientNumber}`,
      type: t.type === TransactionType.RECEPTION ? 'out' : 'in',
      isTransaction: true,
      status: t.status,
      notes: t.notes
    }));

    return [...logs, ...txs].sort((a, b) => b.timestamp - a.timestamp);
  }, [vaultLogs, transactions]);

  const groupedHistory = unifiedHistory.reduce((acc: { [key: string]: typeof unifiedHistory }, item) => {
    const date = new Date(item.timestamp).toLocaleDateString('ar-EG');
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});

  const handleOpenEdit = (log: any) => {
    if (log.isTransaction) {
      alert("هذا السجل ناتج عن عملية محفظة، يرجى تعديله من شاشة السجل العام.");
      return;
    }
    setEditingLog(log as VaultLog);
    setEditForm({
      amount: log.amount.toString(),
      reason: log.reason,
      type: log.type as 'in' | 'out' | 'adjust'
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLog) return;
    updateVaultLog(editingLog.id, {
      amount: parseFloat(editForm.amount),
      reason: editForm.reason,
      type: editForm.type
    });
    setEditingLog(null);
  };

  const generateFullReport = () => {
    const today = new Date().toLocaleString('ar-EG');
    let report = `تقرير الوردية - سمارت كاش برو\nتاريخ: ${today}\n-----------------------\n`;
    report += `أرباح الوردية: ${dailyStats.profit} ج.م\n`;
    report += `حجم التداول: ${dailyStats.volume} ج.م\n`;
    report += `إجمالي المحول: ${dailyStats.transferred} ج.م\n`;
    report += `إجمالي المستلم: ${dailyStats.received} ج.م\n`;
    report += `عدد العمليات: تحويل (${dailyStats.transferCount}) | استلام (${dailyStats.receptionCount})\n`;
    
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `shift_report_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-20">
        <button onClick={onBack} className="p-2 -mr-2 text-slate-400 hover:text-emerald-600">
          <ChevronRight size={24} />
        </button>
        <h2 className="text-lg font-bold text-slate-800">الوردية الحالية</h2>
        <button onClick={generateFullReport} className="p-2 text-slate-400 hover:text-emerald-600">
          <FileText size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
        
        {/* كرت الوردية الرئيسي */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-800 rounded-[2.5rem] p-7 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
          
          <div className="relative z-10 flex flex-col items-center">
             <div className="flex items-center gap-2 mb-2 bg-white/10 px-4 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
                <Calendar size={12} className="text-emerald-200" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-100">وردية: {new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}</span>
             </div>
             
             <p className="text-[11px] font-bold opacity-60 uppercase mt-2">صافي أرباح الوردية</p>
             <div className="flex items-baseline gap-2 mt-1 mb-6">
                <h3 className="text-5xl font-black tracking-tight">{dailyStats.profit.toLocaleString()}</h3>
                <span className="text-sm font-bold opacity-40 uppercase">ج.م</span>
             </div>

             {/* إحصائيات اليمين واليسار */}
             <div className="grid grid-cols-2 w-full gap-4 pt-6 border-t border-white/10">
                {/* الجانب الأيمن - حجم التداول */}
                <div className="space-y-1 pr-2">
                   <p className="text-[9px] font-black text-emerald-200/50 uppercase tracking-wider flex items-center gap-1">
                      <BarChart3 size={10} /> حجم التداول
                   </p>
                   <p className="text-lg font-black text-white">{dailyStats.volume.toLocaleString()}</p>
                   <p className="text-[8px] opacity-40 font-bold">إجمالي مبالغ المحافظ</p>
                </div>
                
                {/* الجانب الأيسر - صادر ووارد */}
                <div className="space-y-1 pl-2 border-r border-white/10">
                   <p className="text-[9px] font-black text-emerald-200/50 uppercase tracking-wider flex items-center gap-1">
                      <ArrowRightLeft size={10} /> حركة الأموال
                   </p>
                   <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-red-300">صادر: {dailyStats.transferred.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-emerald-300">وارد: {dailyStats.received.toLocaleString()}</span>
                   </div>
                </div>
             </div>

             {/* عداد التحويل والاستلام في الأسفل */}
             <div className="flex gap-4 mt-6 w-full">
                <div className="flex-1 bg-white/5 rounded-2xl py-3 px-4 border border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-400"></div>
                      <span className="text-[9px] font-black">تحويل</span>
                   </div>
                   <span className="text-sm font-black">{dailyStats.transferCount}</span>
                </div>
                <div className="flex-1 bg-white/5 rounded-2xl py-3 px-4 border border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                      <span className="text-[9px] font-black">استلام</span>
                   </div>
                   <span className="text-sm font-black">{dailyStats.receptionCount}</span>
                </div>
             </div>
          </div>
        </div>

        {/* الكاش المتوفر حالياً (الخزنة) */}
        <div className="grid grid-cols-2 gap-4">
           <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-start">
                 <div className="w-10 h-10 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg"><Landmark size={20}/></div>
                 <div className="text-right">
                    <p className="text-[9px] font-black text-slate-400 uppercase">كاش الخزنة</p>
                    <p className="text-xl font-black text-slate-800">{vaultBalance.toLocaleString()}</p>
                 </div>
              </div>
           </div>
           
           <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-start">
                 <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center"><PieChart size={20}/></div>
                 <div className="text-right">
                    <p className="text-[9px] font-black text-slate-400 uppercase">أرباح عامة</p>
                    <p className="text-xl font-black text-slate-800">{totalProfit.toLocaleString()}</p>
                 </div>
              </div>
           </div>
        </div>

        {/* السجل */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-2">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <History size={14} /> سجل تحركات الوردية
            </h4>
          </div>
          
          <div className="space-y-3">
            {Object.entries(groupedHistory).slice(0, 1).map(([date, items]) => (
              <div key={date} className="space-y-3">
                {items.map((item: any) => (
                  <div key={item.id} className={`bg-white p-4 rounded-3xl border shadow-sm flex items-center justify-between transition-all ${
                    item.status === TransactionStatus.PENDING ? 'border-amber-200 bg-amber-50/30' : 'border-slate-100'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        item.type === 'in' ? 'bg-emerald-50 text-emerald-600' : 
                        item.type === 'out' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                      }`}>
                        {item.type === 'in' ? <ArrowDownLeft size={18} /> : 
                         item.type === 'out' ? <ArrowUpRight size={18} /> : <Sliders size={18} />}
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-800">{item.reason}</p>
                        <p className="text-[9px] text-slate-400 font-bold">{new Date(item.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-left">
                        <p className={`text-sm font-black ${
                          item.status === TransactionStatus.PENDING ? 'text-amber-500' :
                          item.type === 'in' ? 'text-emerald-600' : 
                          item.type === 'out' ? 'text-red-600' : 'text-blue-600'
                        }`}>
                          {item.type === 'in' ? '+' : item.type === 'out' ? '-' : ''}{item.amount.toLocaleString()}
                        </p>
                      </div>
                      {!item.isTransaction && (
                        <button onClick={() => handleOpenEdit(item)} className="p-2 text-slate-300 hover:text-emerald-600 transition-colors">
                          <Edit2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* مودال التعديل */}
      {editingLog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm space-y-4 shadow-2xl scale-in-center">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-black text-slate-800">تعديل سجل الخزنة</h3>
              <button type="button" onClick={() => setEditingLog(null)} className="p-2 text-slate-300 hover:text-slate-500 transition-colors"><X size={28}/></button>
            </div>
            <div className="space-y-4">
              <input required type="number" value={editForm.amount} onChange={e => setEditForm({...editForm, amount: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-center text-2xl text-slate-700" placeholder="0"/>
              <input required type="text" value={editForm.reason} onChange={e => setEditForm({...editForm, reason: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-700" placeholder="السبب..."/>
            </div>
            <button type="submit" className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all mt-4">حفظ التعديلات</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default VaultReport;
