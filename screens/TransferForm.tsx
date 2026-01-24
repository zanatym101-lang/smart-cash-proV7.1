import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { TransactionType, TransactionStatus, Provider } from '../types';
import { Check, User, MessageSquare, Clock, AlertTriangle, ArrowRightLeft, Info, Landmark, Users, ChevronDown } from 'lucide-react';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Contacts } from '@capacitor-community/contacts';

const TransferForm: React.FC = () => {
  const { wallets, addTransaction, numberHistory } = useApp();
  const [type, setType] = useState<TransactionType>(TransactionType.TRANSFER);
  const [walletId, setWalletId] = useState(''); // تهيئة آمنة
  const [recipientProvider, setRecipientProvider] = useState<Provider>(Provider.VODAFONE);
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [fee, setFee] = useState('0');
  const [profit, setProfit] = useState('4'); 
  const [notes, setNotes] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const selectedWallet = useMemo(() => wallets.find(w => w.id === walletId), [wallets, walletId]);

  // تأثير ذكي لاختيار المحفظة الافتراضية بأمان ومعالجة الحذف
  useEffect(() => {
    const selectedWalletExists = wallets.some(w => w.id === walletId);
    
    if (wallets.length > 0 && !selectedWalletExists) {
      // إذا كانت هناك محافظ، ولكن لم يتم اختيار واحدة (أو المحفظة المختارة حُذفت)
      // يتم اختيار أول محفظة في القائمة كافتراضي
      setWalletId(wallets[0].id);
    } else if (wallets.length === 0) {
      // إذا تم حذف جميع المحافظ، يتم مسح الاختيار
      setWalletId('');
    }
  }, [wallets, walletId]);

  useEffect(() => {
    const cleanNum = recipient.trim();
    if (cleanNum.startsWith('010')) setRecipientProvider(Provider.VODAFONE);
    else if (cleanNum.startsWith('011')) setRecipientProvider(Provider.ETISALAT);
    else if (cleanNum.startsWith('012')) setRecipientProvider(Provider.ORANGE);
    else if (cleanNum.startsWith('015')) setRecipientProvider(Provider.WE);
  }, [recipient]);

  useEffect(() => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setFee('0');
      if (type === TransactionType.TRANSFER) setProfit('4');
      else setProfit('0');
      return;
    }

    if (type === TransactionType.TRANSFER) {
      if (selectedWallet?.provider === recipientProvider) {
        setFee('1');
      } else {
        const calcFee = Math.max(1, Math.min(10, amt * 0.005));
        setFee(calcFee.toFixed(1).replace(/\.0$/, ''));
      }
      if (!profit || profit === '0') setProfit('4');
    } 
    else if (type === TransactionType.RECEPTION) {
      const calcProfit = (amt / 1000) * 10;
      setProfit(calcProfit.toString());
      setFee('0');
    }
    else {
      setFee('0');
      setProfit('0');
    }
  }, [amount, type, walletId, recipientProvider, selectedWallet, profit]);
  
  const totalToCollect = useMemo(() => {
    const amt = parseFloat(amount) || 0;
    const f = parseFloat(fee) || 0;
    const p = parseFloat(profit) || 0;
    return amt + f + p;
  }, [amount, fee, profit]);

  const totalToGive = useMemo(() => {
    const amt = parseFloat(amount) || 0;
    const p = parseFloat(profit) || 0;
    return amt - p;
  }, [amount, profit]);

  const hasInsufficientBalance = useMemo(() => {
    if (!selectedWallet || !amount) return false;
    const amt = parseFloat(amount);
    const f = parseFloat(fee) || 0;
    if (isNaN(amt)) return false;
    return (type === TransactionType.TRANSFER || type === TransactionType.DEPOSIT) && selectedWallet.balance < (amt + f);
  }, [selectedWallet, amount, fee, type]);

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Medium) => {
    try {
      await Haptics.impact({ style });
    } catch (e) {}
  };

  const triggerSuccessHaptic = async () => {
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch (e) {}
  };

  // Contacts Integration
  const handlePickContact = async () => {
    triggerHaptic();
    try {
      // Check/Request permission
      const perm = await Contacts.requestPermissions();
      if (perm.contacts !== 'granted') {
        alert('يجب منح صلاحية الوصول لجهات الاتصال');
        return;
      }

      const result = await Contacts.pickContact({
        projection: { name: true, phones: true }
      });

      if (result && result.contact && result.contact.phones && result.contact.phones.length > 0) {
        let rawNumber = result.contact.phones[0].number || '';
        // Normalize number: remove spaces, dashes, +20
        let cleanNumber = rawNumber.replace(/\s/g, '').replace(/-/g, '');
        if (cleanNumber.startsWith('+20')) {
          cleanNumber = cleanNumber.replace('+20', '0');
        }
        
        // Basic validation for Egyptian numbers
        if (cleanNumber.length >= 11) {
           setRecipient(cleanNumber);
           if (result.contact.name?.display) {
             setNotes(`عميل: ${result.contact.name.display}`);
           }
        } else {
           setRecipient(cleanNumber);
        }
      }
    } catch (error) {
      console.log('User cancelled or error:', error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletId || !amount) return; 
    if (hasInsufficientBalance) {
      triggerHaptic(ImpactStyle.Heavy);
      return;
    }

    const txSuccess = addTransaction({
      walletId,
      type,
      amount: parseFloat(amount),
      recipientNumber: recipient.trim() || "بدون رقم",
      fee: parseFloat(fee),
      profit: parseFloat(profit),
      status: isPending ? TransactionStatus.PENDING : TransactionStatus.COMPLETED,
      notes: notes.trim() || undefined,
    });

    if (txSuccess) {
      triggerSuccessHaptic();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setAmount('');
        setRecipient('');
        setNotes('');
        setProfit(type === TransactionType.TRANSFER ? '4' : '0');
        setFee('0');
        setIsPending(false);
      }, 2000);
    }
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="flex bg-slate-100 p-1.5 rounded-[2rem] border border-slate-200/50">
        {[TransactionType.TRANSFER, TransactionType.RECEPTION, TransactionType.DEPOSIT].map((t) => (
          <button
            key={t}
            onClick={() => { setType(t); triggerHaptic(ImpactStyle.Light); }}
            className={`flex-1 py-3 text-xs font-black rounded-2xl transition-all duration-300 ${
              type === t ? 'bg-white text-emerald-700 shadow-sm scale-[1.02]' : 'text-slate-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {success ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-in fade-in zoom-in duration-500">
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shadow-lg shadow-emerald-50">
            <Check size={48} />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-black text-slate-800">تم الحفظ بنجاح</h2>
            <p className="text-sm text-slate-400 mt-1">تم تحديث السجل والبيانات</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest">المحفظة المستخدمة</label>
            <select
              value={walletId}
              onChange={(e) => { setWalletId(e.target.value); triggerHaptic(ImpactStyle.Light); }}
              className="w-full p-4 rounded-2xl bg-white border border-slate-100 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm"
            >
              {wallets.length === 0 && <option>لا توجد محافظ</option>}
              {wallets.map(w => (
                <option key={w.id} value={w.id}>{w.provider} - {w.name} ({w.balance.toLocaleString()} ج.م)</option>
              ))}
            </select>
          </div>

          <div className="space-y-2 relative">
            <div className="flex justify-between items-center px-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">رقم الهاتف</label>
              <button 
                type="button" 
                onClick={handlePickContact}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-xl text-[10px] font-black text-emerald-700 hover:bg-emerald-100 transition-colors"
              >
                <Users size={14} /> جهات الاتصال
              </button>
            </div>
            <div className="relative">
              <input
                type="tel"
                value={recipient}
                onFocus={() => setShowHistory(true)}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="01xxxxxxxxx"
                className="w-full p-5 pl-14 rounded-3xl bg-white border border-slate-100 text-lg font-bold focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm placeholder:text-slate-200"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
                 <User size={24} />
              </div>
            </div>

            {showHistory && numberHistory.length > 0 && (
              <div className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">الأرقام الحديثة</span>
                   <button type="button" onClick={() => setShowHistory(false)} className="text-[10px] font-black text-emerald-600">إغلاق</button>
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {numberHistory.map(num => (
                    <button 
                      key={num} 
                      type="button" 
                      onClick={() => { setRecipient(num); setShowHistory(false); triggerHaptic(ImpactStyle.Light); }}
                      className="w-full p-4 flex items-center justify-between hover:bg-emerald-50 transition-colors border-b border-slate-50 last:border-0"
                    >
                      <span className="text-sm font-black text-slate-700">{num}</span>
                      <ArrowRightLeft size={14} className="text-slate-300" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest">المبلغ</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className={`w-full p-6 rounded-[2rem] bg-slate-50 border-2 ${hasInsufficientBalance ? 'border-red-500 text-red-500 bg-red-50' : 'border-slate-100'} text-3xl font-black text-center focus:bg-white focus:border-emerald-500 outline-none transition-all shadow-inner`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest">رسوم الشركة</label>
                <input
                  type="number"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-white border border-slate-100 text-lg font-black text-red-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest">ربح المحل</label>
                <input
                  type="number"
                  value={profit}
                  onChange={(e) => setProfit(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-white border border-slate-100 text-lg font-black text-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* حقل الملاحظات */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 px-2 uppercase tracking-widest flex items-center gap-2">
               <MessageSquare size={12} /> ملاحظات إضافية
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: دفع قسط، اسم العميل..."
              className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 focus:bg-white focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <div className={`p-5 rounded-[2rem] border-2 border-dashed flex flex-col items-center gap-1 ${
            type === TransactionType.TRANSFER ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-blue-50 border-blue-200 text-blue-800'
          }`}>
            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">
              {type === TransactionType.TRANSFER ? 'المبلغ المطلوب من العميل' : 'المبلغ المسلم للعميل'}
            </span>
            <span className="text-3xl font-black">
              {type === TransactionType.TRANSFER ? totalToCollect : totalToGive} <span className="text-xs font-bold">ج.م</span>
            </span>
          </div>

          <div className="flex items-center justify-between p-5 bg-white border border-slate-100 rounded-[1.5rem] shadow-sm cursor-pointer" onClick={() => { setIsPending(!isPending); triggerHaptic(ImpactStyle.Light); }}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-6 rounded-full relative transition-all duration-300 ${isPending ? 'bg-amber-400' : 'bg-slate-200'}`}>
                 <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 ${isPending ? 'left-7' : 'left-1'}`}></div>
              </div>
              <span className="text-xs font-black text-slate-800">عملية معلقة (لم يتم استلام الكاش)</span>
            </div>
            <Clock size={20} className={isPending ? 'text-amber-500' : 'text-slate-200'} />
          </div>

          <button
            type="submit"
            disabled={!amount || hasInsufficientBalance}
            className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-xl shadow-xl shadow-emerald-100 active:scale-95 transition-all"
          >
            تأكيد العملية وحفظ الرقم
          </button>
        </form>
      )}
    </div>
  );
};

export default TransferForm;
