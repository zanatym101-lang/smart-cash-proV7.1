import React, { useState, useMemo } from 'react';
import { useApp } from '../store/AppContext';
import { 
  ArrowDownLeft, ArrowUpRight, History, Landmark, TrendingDown, TrendingUp, 
  ChevronRight, Calendar, Edit2, Trash2, X, Sliders, FileText, Download, 
  Clock, AlertCircle, RefreshCw, BarChart3, ArrowRightLeft, PieChart, Zap,
  Info, Wallet as WalletIcon, Hash, StickyNote, CheckCircle2, ChevronLeft
} from 'lucide-react';
import { VaultLog, TransactionStatus, TransactionType } from '../types';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

// Monthly Report Component - defined within the same file for simplicity
const MonthlyReport: React.FC = () => {
  const { transactions } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthlyStats = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const monthlyTransactions = transactions.filter(tx => {
      const txDate = new Date(tx.timestamp);
      return txDate.getFullYear() === year && txDate.getMonth() === month;
    });

    const dailyBreakdown: Record<string, { revenue: number, expenses: number, netProfit: number, day: number }> = {};

    for (const tx of monthlyTransactions) {
      const day = new Date(tx.timestamp).getDate();
      const dayKey = day.toString();

      if (!dailyBreakdown[dayKey]) {
        dailyBreakdown[dayKey] = { revenue: 0, expenses: 0, netProfit: 0, day };
      }

      dailyBreakdown[dayKey].revenue += tx.profit;
      dailyBreakdown[dayKey].expenses += tx.fee;
      dailyBreakdown[dayKey].netProfit += (tx.profit - tx.fee);
    }

    const totals = {
      revenue: Object.values(dailyBreakdown).reduce((sum, day) => sum + day.revenue, 0),
      expenses: Object.values(dailyBreakdown).reduce((sum, day) => sum + day.expenses, 0),
      netProfit: Object.values(dailyBreakdown).reduce((sum, day) => sum + day.netProfit, 0),
    };
    
    return {
      totals,
      dailyBreakdown: Object.values(dailyBreakdown).sort((a,b) => a.day - b.day)
    };
  }, [transactions, currentMonth]);

  const maxDailyNetProfit = useMemo(() => {
    const profits = monthlyStats.dailyBreakdown.map(d => d.netProfit);
    return Math.max(1, ...profits); // use 1 as minimum to avoid division by zero
  }, [monthlyStats.dailyBreakdown]);

  const changeMonth = (amount: number) => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + amount);
      return newDate;
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between p-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
        <button onClick={() => changeMonth(1)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200"><ChevronLeft size={20}/></button>
        <h3 className="text-sm font-black text-slate-700">
          {currentMonth.toLocaleString('ar-EG', { month: 'long', year: 'numeric' })}
        </h3>
        <button onClick={() => changeMonth(-1)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200"><ChevronRight size={20}/></button>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl"><p className="text-[9px] font-bold text-emerald-500 uppercase">الإيرادات</p><p className="text-lg font-black text-emerald-800">{monthlyStats.totals.revenue.toLocaleString()}</p></div>
        <div className="bg-red-50 border border-red-100 p-3 rounded-2xl"><p className="text-[9px] font-bold text-red-500 uppercase">المصروفات</p><p className="text-lg font-black text-red-800">{monthlyStats.totals.expenses.toLocaleString()}</p></div>
        <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-lg"><p className="text-[9px] font-bold text-slate-300 uppercase">صافي الربح</p><p className="text-lg font-black">{monthlyStats.totals.netProfit.toLocaleString()}</p></div>
      </div>

      <div>
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-2">مخطط الأرباح اليومية</h4>
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-end justify-around h-40 gap-1">
            {monthlyStats.dailyBreakdown.map(day => (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="relative w-full h-full flex items-end justify-center">
                  <div className="absolute -top-6 bg-slate-800 text-white text-[9px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                    {day.netProfit.toLocaleString()}
                  </div>
                  <div 
                    className={`w-full rounded-t-lg transition-all duration-500 ${day.netProfit > 0 ? 'bg-emerald-400' : 'bg-red-400'}`}
                    style={{ height: `${(day.netProfit / maxDailyNetProfit) * 100}%` }}
                  ></div>
                </div>
                <span className="text-[8px] font-bold text-slate-400">{day.day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-2">كشف الحساب اليومي</h4>
        <div className="bg-white p-3 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          {monthlyStats.dailyBreakdown.map(day => (
            <div key={day.day} className="grid grid-cols-4 items-center gap-2 p-3 rounded-2xl hover:bg-slate-50">
              <div className="font-bold text-slate-700 text-sm">
                {day.day} <span className="text-xs text-slate-400">{currentMonth.toLocaleString('ar-EG', { month: 'short' })}</span>
              </div>
              <div className="text-center"><span className="text-xs font-bold text-emerald-600">+{day.revenue.toLocaleString()}</span></div>
              <div className="text-center"><span className="text-xs font-bold text-red-600">-{day.expenses.toLocaleString()}</span></div>
              <div className="text-left font-black text-slate-800 text-sm">{day.netProfit.toLocaleString()}</div>
            </div>
          ))}
          {monthlyStats.dailyBreakdown.length === 0 && (
            <div className="text-center py-10 text-slate-300">لا توجد بيانات لهذا الشهر</div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ReportsProps {
  onBack: () => void;
}

const Reports: React.FC<ReportsProps> = ({ onBack }) => {
  const { vaultLogs, vaultBalance, updateVaultLog, deleteVaultLog, transactions, wallets, totalProfit } = useApp();
  const [activeView, setActiveView] = useState<'shift' | 'monthly'>('shift');

  const [editingLog, setEditingLog] = useState<VaultLog | null>(null);
  const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ amount: '', reason: '', type: 'in' as 'in' | 'out' | 'adjust' });

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    try {
      if (window.hasOwnProperty('Capacitor')) {
        await Haptics.impact({ style });
      }
    } catch (e) {}
  };

  const dailyStats = useMemo(() => {
    const today = new Date().toDateString();
    const todayTxs = transactions.filter(tx => new Date(tx.timestamp).toDateString() === today && tx.status !== TransactionStatus.CANCELLED);
    const profit = todayTxs.reduce((acc, tx) => acc + (tx.profit - tx.fee), 0);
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
      id: t.id, timestamp: t.timestamp, amount: t.type === TransactionType.RECEPTION ? (t.amount - t.profit) : (t.amount + t.fee + t.profit),
      originalAmount: t.amount, fee: t.fee, profit: t.profit, walletId: t.walletId, walletName: wallets.find(w => w.id === t.walletId)?.name || 'محفظة محذوفة',
      recipientNumber: t.recipientNumber, transactionType: t.type, profitCollectionMethod: t.profitCollectionMethod,
      reason: `${t.type}: ${t.recipientNumber}`, type: t.type === TransactionType.RECEPTION ? 'out' : 'in', isTransaction: true, status: t.status, notes: t.notes
    }));
    return [...logs, ...txs].sort((a, b) => b.timestamp - a.timestamp);
  }, [vaultLogs, transactions, wallets]);

  const groupedHistory = unifiedHistory.reduce<Record<string, any[]>>((acc, item) => {
    const date = new Date(item.timestamp).toLocaleDateString('ar-EG');
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});

  const handleOpenEdit = (e: React.MouseEvent, log: any) => {
    e.stopPropagation();
    if (log.isTransaction) { alert("هذا السجل ناتج عن عملية محفظة، يرجى تعديله من شاشة السجل العام."); return; }
    triggerHaptic(); setEditingLog(log as VaultLog);
    setEditForm({ amount: log.amount.toString(), reason: log.reason, type: log.type as 'in' | 'out' | 'adjust' });
  };
  const handleRequestDelete = (e: React.MouseEvent, id: string) => { e.stopPropagation(); triggerHaptic(ImpactStyle.Heavy); setDeleteConfirmId(id); };
  const executeDelete = () => { if (deleteConfirmId) { deleteVaultLog(deleteConfirmId); setDeleteConfirmId(null); triggerHaptic(ImpactStyle.Medium); }};
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault(); if (!editingLog) return;
    updateVaultLog(editingLog.id, { amount: parseFloat(editForm.amount), reason: editForm.reason, type: editForm.type });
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
    link.href = url; link.download = `shift_report_${new Date().toISOString().split('T')[0]}.txt`; link.click();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 animate-in fade-in duration-300">
      <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-20">
        <button onClick={onBack} className="p-2 -mr-2 text-slate-400 hover:text-emerald-600"><ChevronRight size={24} /></button>
        <h2 className="text-lg font-bold text-slate-800">التقارير المالية</h2>
        <button onClick={generateFullReport} className="p-2 text-slate-400 hover:text-emerald-600"><FileText size={20} /></button>
      </div>

      <div className="p-4">
        <div className="flex bg-slate-100 p-1.5 rounded-[2rem] border border-slate-200/50 mb-6">
          <button onClick={() => setActiveView('shift')} className={`flex-1 py-3 text-xs font-black rounded-2xl transition-all ${activeView === 'shift' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}>تقرير الوردية</button>
          <button onClick={() => setActiveView('monthly')} className={`flex-1 py-3 text-xs font-black rounded-2xl transition-all ${activeView === 'monthly' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}>التقرير الشهري</button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto px-4 space-y-6 pb-24 -mt-6">
        {activeView === 'shift' ? (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Shift Report Content */}
            <div className="bg-gradient-to-br from-emerald-600 to-teal-800 rounded-[2.5rem] p-7 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="flex items-center gap-2 mb-2 bg-white/10 px-4 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
                        <Calendar size={12} className="text-emerald-200" /><span className="text-[10px] font-black uppercase tracking-widest text-emerald-100">وردية: {new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}</span>
                    </div>
                    <p className="text-[11px] font-bold opacity-60 uppercase mt-2">صافي أرباح الوردية</p>
                    <div className="flex items-baseline gap-2 mt-1 mb-6"><h3 className="text-5xl font-black tracking-tight">{dailyStats.profit.toLocaleString()}</h3><span className="text-sm font-bold opacity-40 uppercase">ج.م</span></div>
                    <div className="grid grid-cols-2 w-full gap-4 pt-6 border-t border-white/10">
                        <div className="space-y-1 pr-2">
                            <p className="text-[9px] font-black text-emerald-200/50 uppercase tracking-wider flex items-center gap-1"><BarChart3 size={10} /> حجم التداول</p><p className="text-lg font-black text-white">{dailyStats.volume.toLocaleString()}</p><p className="text-[8px] opacity-40 font-bold">إجمالي مبالغ المحافظ</p>
                        </div>
                        <div className="space-y-1 pl-2 border-r border-white/10">
                            <p className="text-[9px] font-black text-emerald-200/50 uppercase tracking-wider flex items-center gap-1"><ArrowRightLeft size={10} /> حركة الأموال</p>
                            <div className="flex justify-between items-center"><span className="text-[9px] font-bold text-red-300">صادر: {dailyStats.transferred.toLocaleString()}</span></div>
                            <div className="flex justify-between items-center"><span className="text-[9px] font-bold text-emerald-300">وارد: {dailyStats.received.toLocaleString()}</span></div>
                        </div>
                    </div>
                    <div className="flex gap-4 mt-6 w-full">
                        <div className="flex-1 bg-white/5 rounded-2xl py-3 px-4 border border-white/5 flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-400"></div><span className="text-[9px] font-black">تحويل</span></div><span className="text-sm font-black">{dailyStats.transferCount}</span></div>
                        <div className="flex-1 bg-white/5 rounded-2xl py-3 px-4 border border-white/5 flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-400"></div><span className="text-[9px] font-black">استلام</span></div><span className="text-sm font-black">{dailyStats.receptionCount}</span></div>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-2"><div className="flex justify-between items-start"><div className="w-10 h-10 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg"><Landmark size={20}/></div><div className="text-right"><p className="text-[9px] font-black text-slate-400 uppercase">كاش الخزنة</p><p className="text-xl font-black text-slate-800">{vaultBalance.toLocaleString()}</p></div></div></div>
                <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-2"><div className="flex justify-between items-start"><div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center"><PieChart size={20}/></div><div className="text-right"><p className="text-[9px] font-black text-slate-400 uppercase">أرباح عامة</p><p className="text-xl font-black text-slate-800">{totalProfit.toLocaleString()}</p></div></div></div>
            </div>
            <div className="space-y-4">
                <div className="flex justify-between items-center px-2"><h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><History size={14} /> سجل تحركات الوردية</h4></div>
                <div className="space-y-3">
                    {Object.entries(groupedHistory).slice(0, 1).map(([date, items]) => (<div key={date} className="space-y-3">{(items as any[]).map((item: any) => (<div key={item.id} onClick={() => { triggerHaptic(); setSelectedDetailItem(item); }} className={`bg-white p-4 rounded-3xl border shadow-sm flex items-center justify-between transition-all active:scale-95 cursor-pointer ${item.status === TransactionStatus.PENDING ? 'border-amber-200 bg-amber-50/30' : 'border-slate-100'}`}><div className="flex items-center gap-3"><div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.type === 'in' ? 'bg-emerald-50 text-emerald-600' : item.type === 'out' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>{item.type === 'in' ? <ArrowDownLeft size={18} /> : item.type === 'out' ? <ArrowUpRight size={18} /> : <Sliders size={18} />}</div><div><p className="text-xs font-black text-slate-800 line-clamp-1">{item.reason}</p><p className="text-[9px] text-slate-400 font-bold">{new Date(item.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</p>{item.isTransaction && <span className="text-[8px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 font-bold">عملية محفظة</span>}</div></div><div className="flex items-center gap-3"><div className="text-left"><p className={`text-sm font-black ${item.status === TransactionStatus.PENDING ? 'text-amber-500' : item.type === 'in' ? 'text-emerald-600' : item.type === 'out' ? 'text-red-600' : 'text-blue-600'}`}>{item.type === 'in' ? '+' : item.type === 'out' ? '-' : ''}{item.amount.toLocaleString()}</p></div>{!item.isTransaction && (<div className="flex gap-1"><button onClick={(e) => handleOpenEdit(e, item)} className="p-2 bg-slate-50 rounded-lg text-blue-500 hover:bg-blue-100 transition-colors"><Edit2 size={14} /></button><button onClick={(e) => handleRequestDelete(e, item.id)} className="p-2 bg-slate-50 rounded-lg text-red-500 hover:bg-red-100 transition-colors"><Trash2 size={14} /></button></div>)}</div></div>))}</div>))}
                </div>
            </div>
          </div>
        ) : (
          <MonthlyReport />
        )}
      </div>

      {editingLog && <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"><form onSubmit={handleSaveEdit} className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm space-y-4 shadow-2xl scale-in-center"><div className="flex justify-between items-center mb-2"><h3 className="text-xl font-black text-slate-800">تعديل سجل الخزنة</h3><button type="button" onClick={() => setEditingLog(null)} className="p-2 text-slate-300 hover:text-slate-500 transition-colors"><X size={28}/></button></div><div className="space-y-4"><input required type="number" value={editForm.amount} onChange={e => setEditForm({...editForm, amount: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-black text-center text-2xl text-slate-700" placeholder="0"/><input required type="text" value={editForm.reason} onChange={e => setEditForm({...editForm, reason: e.target.value})} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-slate-700" placeholder="السبب..."/></div><button type="submit" className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all mt-4">حفظ التعديلات</button></form></div>}
      {deleteConfirmId && <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"><div className="bg-white rounded-[2.5rem] p-8 w-full max-w-xs text-center space-y-6 shadow-2xl scale-in-center"><div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto"><AlertCircle size={32} /></div><div className="space-y-2"><h3 className="text-lg font-black text-slate-800">حذف السجل؟</h3><p className="text-[10px] text-slate-400 font-bold">سيتم حذف هذا السجل اليدوي وعكس تأثيره المالي على الخزنة فوراً.</p></div><div className="flex gap-3"><button onClick={executeDelete} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-[11px] shadow-lg shadow-red-100 active:scale-95 transition-all">نعم، حذف</button><button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-[11px] active:scale-95 transition-all">تراجع</button></div></div></div>}
      {selectedDetailItem && <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200"><div className="bg-white w-full max-w-sm rounded-[2.5rem] p-6 space-y-6 shadow-2xl animate-in slide-in-from-bottom-10 duration-300"><div className="flex justify-between items-start"><div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">تفاصيل العملية</p><h3 className="text-2xl font-black text-slate-800">{selectedDetailItem.reason}</h3></div><button onClick={() => setSelectedDetailItem(null)} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:text-slate-800"><X size={20}/></button></div><div className="flex items-center gap-3 p-4 bg-slate-50 rounded-3xl border border-slate-100"><div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${selectedDetailItem.type === 'in' ? 'bg-emerald-500' : selectedDetailItem.type === 'out' ? 'bg-red-500' : 'bg-blue-500'}`}>{selectedDetailItem.type === 'in' ? <ArrowDownLeft size={24} /> : selectedDetailItem.type === 'out' ? <ArrowUpRight size={24} /> : <Sliders size={24} />}</div><div><p className="text-[9px] font-bold text-slate-400 uppercase">القيمة الصافية للكاش</p><p className={`text-xl font-black ${selectedDetailItem.type === 'in' ? 'text-emerald-600' : selectedDetailItem.type === 'out' ? 'text-red-600' : 'text-blue-600'}`}>{selectedDetailItem.type === 'in' ? '+' : selectedDetailItem.type === 'out' ? '-' : ''}{selectedDetailItem.amount.toLocaleString()} <span className="text-xs text-slate-400">ج.م</span></p></div></div><div className="space-y-3"><div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-2xl"><div className="flex items-center gap-2 text-slate-400"><Clock size={16}/><span className="text-[10px] font-bold">التوقيت</span></div><span className="text-xs font-black text-slate-800">{new Date(selectedDetailItem.timestamp).toLocaleString('ar-EG')}</span></div>{selectedDetailItem.isTransaction ? (<><div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-2xl"><div className="flex items-center gap-2 text-slate-400"><Hash size={16}/><span className="text-[10px] font-bold">رقم العملية</span></div><span className="text-[10px] font-mono font-bold text-slate-600">{selectedDetailItem.id.slice(-8)}</span></div><div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-2xl"><div className="flex items-center gap-2 text-slate-400"><WalletIcon size={16}/><span className="text-[10px] font-bold">المحفظة</span></div><span className="text-xs font-black text-slate-800">{selectedDetailItem.walletName}</span></div>{selectedDetailItem.transactionType === TransactionType.RECEPTION && (<div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-2xl"><div className="flex items-center gap-2 text-slate-400"><Info size={16}/><span className="text-[10px] font-bold">تحصيل العمولة</span></div><span className="text-xs font-black text-slate-800">{selectedDetailItem.profitCollectionMethod === 'cash' ? 'تم استلامها نقداً' : 'خصم من المبلغ'}</span></div>)}<div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-2xl"><div className="flex items-center gap-2 text-slate-400"><Zap size={16}/><span className="text-[10px] font-bold">مبلغ التحويل الأصلي</span></div><span className="text-xs font-black text-slate-800">{selectedDetailItem.originalAmount.toLocaleString()} ج.م</span></div><div className="grid grid-cols-2 gap-3"><div className="p-3 bg-red-50 border border-red-100 rounded-2xl text-center"><p className="text-[9px] font-bold text-red-400 uppercase">رسوم خصم</p><p className="text-sm font-black text-red-700">{selectedDetailItem.fee} ج.م</p></div><div className="p-3 bg-emerald-50 border border-emerald-100 rounded-2xl text-center"><p className="text-[9px] font-bold text-emerald-400 uppercase">ربح صافي</p><p className="text-sm font-black text-emerald-700">{selectedDetailItem.profit} ج.م</p></div></div>{selectedDetailItem.notes && (<div className="p-3 bg-amber-50 border border-amber-100 rounded-2xl"><p className="text-[9px] font-bold text-amber-400 uppercase mb-1 flex items-center gap-1"><StickyNote size={10}/> ملاحظات</p><p className="text-xs font-bold text-amber-800 leading-relaxed">{selectedDetailItem.notes}</p></div>)}</>) : (<div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-center"><p className="text-[10px] font-bold text-slate-400 mb-1">نوع السجل</p><span className="inline-flex items-center gap-1 bg-slate-200 text-slate-600 px-3 py-1 rounded-full text-[10px] font-black"><CheckCircle2 size={10} /> سجل يدوي (Manual Log)</span></div>)}</div></div></div>}
    </div>
  );
};

export default Reports;
