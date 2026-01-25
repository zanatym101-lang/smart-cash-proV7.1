import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Search, ArrowUpRight, ArrowDownLeft, CheckCircle2, Clock, Trash2, Edit3, MessageCircle, Filter, AlertCircle, X, Wallet, Hash, TrendingUp, TrendingDown, Save } from 'lucide-react';
import { Transaction, TransactionStatus, TransactionType } from '../types';

type FilterTab = 'all' | 'transfer' | 'reception' | 'pending';

const History: React.FC = () => {
  const { transactions, completeTransaction, deleteTransaction, wallets, updateTransaction } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [showDeleteConfirmId, setShowDeleteConfirmId] = useState<string | null>(null);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch = 
      tx.recipientNumber.includes(searchTerm) || 
      tx.type.includes(searchTerm) || 
      (tx.notes && tx.notes.includes(searchTerm));
    
    let matchesTab = true;
    if (activeFilter === 'transfer') {
      matchesTab = tx.type === TransactionType.TRANSFER;
    } else if (activeFilter === 'reception') {
      matchesTab = tx.type === TransactionType.RECEPTION;
    } else if (activeFilter === 'pending') {
      matchesTab = tx.status === TransactionStatus.PENDING;
    }

    return matchesSearch && matchesTab;
  });

  const confirmDelete = () => {
    if (showDeleteConfirmId) {
      deleteTransaction(showDeleteConfirmId);
      setShowDeleteConfirmId(null);
    }
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTx(tx);
  };
  
  const handleSaveEdit = (e: React.FormEvent, updatedTx: Transaction) => {
    e.preventDefault();
    if (!editingTx) return;
    
    const { id, timestamp, ...txData } = updatedTx;
    updateTransaction(editingTx.id, txData);

    setEditingTx(null);
  };


  const tabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'الكل' },
    { id: 'transfer', label: 'المحول' },
    { id: 'reception', label: 'الاستلام' },
    { id: 'pending', label: 'المعلقة' },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ابحث برقم، نوع، أو ملاحظة..."
          className="w-full p-4 pr-12 rounded-2xl bg-white border border-slate-100 shadow-sm text-sm outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
        />
        <Search className="absolute right-4 top-4 text-slate-300" size={20} />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
              activeFilter === tab.id
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-100'
                : 'bg-white text-slate-500 border-slate-100 hover:border-emerald-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <div className="space-y-4">
        {filteredTransactions.map(tx => (
          <div key={tx.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden transition-all hover:shadow-md animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  tx.type === TransactionType.RECEPTION ? 'bg-green-50 text-green-600' : 
                  tx.type === TransactionType.TRANSFER ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                }`}>
                  {tx.type === TransactionType.RECEPTION ? <ArrowDownLeft size={24} /> : <ArrowUpRight size={24} />}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-base">{tx.recipientNumber}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{tx.type}</p>
                </div>
              </div>
              <div className="text-left">
                <p className={`font-bold text-lg ${tx.type === TransactionType.RECEPTION ? 'text-green-600' : 'text-red-600'}`}>
                   {tx.amount.toLocaleString()} <span className="text-[10px]">ج.م</span>
                </p>
                <div className={`flex items-center gap-1 justify-end mt-1 ${
                  tx.status === TransactionStatus.COMPLETED ? 'text-emerald-500' : 'text-amber-500'
                }`}>
                  <span className="text-[10px] font-bold uppercase">{tx.status}</span>
                  {tx.status === TransactionStatus.COMPLETED ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                </div>
              </div>
            </div>

            {tx.notes && (
              <div className="mb-4 p-3 bg-slate-50 rounded-xl flex gap-2 items-start">
                <MessageCircle size={14} className="text-slate-300 mt-0.5" />
                <p className="text-[11px] text-slate-600 leading-relaxed italic">{tx.notes}</p>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-slate-50">
              <span className="text-[10px] text-slate-400 font-medium">{new Date(tx.timestamp).toLocaleString('ar-EG')}</span>
              <div className="flex gap-2">
                {tx.status === TransactionStatus.PENDING && (
                  <button 
                    onClick={() => completeTransaction(tx.id)}
                    className="text-[10px] font-bold bg-emerald-100 text-emerald-600 px-4 py-2 rounded-xl transition-transform active:scale-95 shadow-sm"
                  >
                    تأكيد
                  </button>
                )}
                <button onClick={() => handleOpenEditModal(tx)} className="p-2 text-slate-200 hover:text-blue-500 transition-colors">
                  <Edit3 size={18} />
                </button>
                <button onClick={() => setShowDeleteConfirmId(tx.id)} className="p-2 text-slate-200 hover:text-red-500 transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredTransactions.length === 0 && (
          <div className="text-center py-24 text-slate-300 space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
              <Filter size={32} className="opacity-20" />
            </div>
            <p className="text-sm font-medium">لا توجد سجلات في هذا التبويب</p>
          </div>
        )}
      </div>

      {editingTx && <EditTransactionModal tx={editingTx} onClose={() => setEditingTx(null)} onSave={handleSaveEdit} />}

      {showDeleteConfirmId && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-xs text-center space-y-6 shadow-2xl scale-in-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-800">حذف العملية؟</h3>
              <p className="text-[10px] text-slate-400 font-bold">سيتم حذف السجل وعكس التأثير المالي على الخزنة والمحفظة.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={confirmDelete} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-[11px] shadow-lg shadow-red-100 active:scale-95 transition-all">نعم، حذف</button>
              <button onClick={() => setShowDeleteConfirmId(null)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-[11px] active:scale-95 transition-all">تراجع</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


// Edit Modal Component
interface EditTransactionModalProps {
  tx: Transaction;
  onClose: () => void;
  onSave: (e: React.FormEvent, updatedTx: Transaction) => void;
}

const EditTransactionModal: React.FC<EditTransactionModalProps> = ({ tx, onClose, onSave }) => {
  const { wallets } = useApp();
  const [form, setForm] = useState(tx);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: name === 'amount' || name === 'fee' || name === 'profit' ? parseFloat(value) || 0 : value
    }));
  };

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <form onSubmit={(e) => onSave(e, form)} className="bg-white rounded-[3rem] p-8 w-full max-w-sm space-y-4 shadow-2xl scale-in-center max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center mb-4 sticky top-0 bg-white z-10 pb-2 border-b border-slate-50">
          <h3 className="text-xl font-black text-slate-800">تعديل العملية</h3>
          <button type="button" onClick={onClose} className="text-slate-300 hover:text-slate-800"><X size={28}/></button>
        </div>
        
        <div className="space-y-4">
          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase">المحفظة</label><select name="walletId" value={form.walletId} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold">{wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase">نوع العملية</label><select name="type" value={form.type} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold">{Object.values(TransactionType).map(t => <option key={t} value={t}>{t}</option>)}</select></div>
          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase">رقم الهاتف</label><input name="recipientNumber" type="text" value={form.recipientNumber} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" /></div>
          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase">المبلغ</label><input name="amount" type="number" value={form.amount} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" /></div>
          <div className="grid grid-cols-2 gap-3">
             <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase">الرسوم</label><input name="fee" type="number" value={form.fee} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-red-600" /></div>
             <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase">الربح</label><input name="profit" type="number" value={form.profit} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold text-emerald-600" /></div>
          </div>
          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase">الحالة</label><select name="status" value={form.status} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold">{Object.values(TransactionStatus).map(s => <option key={s} value={s}>{s}</option>)}</select></div>
          <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 px-2 uppercase">ملاحظات</label><textarea name="notes" value={form.notes} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" rows={2}></textarea></div>
        </div>
        
        <div className="pt-6"><button type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-emerald-100 active:scale-95 transition-all flex items-center justify-center gap-2"><Save size={18}/> حفظ التعديلات</button></div>
      </form>
    </div>
  );
}


export default History;