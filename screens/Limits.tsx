
import React from 'react';
import { useApp } from '../store/AppContext';
import { ShieldAlert, RefreshCw, Calendar, TrendingDown, TrendingUp } from 'lucide-react';

const Limits: React.FC = () => {
  const { wallets, resetWalletStats } = useApp();

  const handleManualReset = (id: string, period: 'daily' | 'monthly') => {
    const text = period === 'daily' ? 'اليومي' : 'الشهري';
    if (confirm(`هل تريد تصفير الاستهلاك ${text} لهذه المحفظة؟`)) {
      resetWalletStats(id, period);
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 p-4 rounded-3xl flex gap-3 text-amber-800 shadow-sm">
        <ShieldAlert className="flex-shrink-0" size={24} />
        <div>
          <h3 className="text-sm font-bold">نظام الرقابة الذكي</h3>
          <p className="text-[11px] opacity-80 mt-1 leading-relaxed">يتم تصفير الاستهلاك تلقائياً في المواعيد المحددة (يومياً 12 ص، وشهرياً بداية كل شهر).</p>
        </div>
      </div>

      <div className="space-y-4 pb-20">
        {wallets.map(wallet => {
          const dailyPercent = Math.min((wallet.dailySpent / wallet.dailyLimit) * 100, 100);
          const monthlyPercent = Math.min((wallet.monthlySpent / wallet.monthlyLimit) * 100, 100);

          return (
            <div key={wallet.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-800 text-base">{wallet.name}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{wallet.provider} • {wallet.phoneNumber}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                  dailyPercent > 90 || monthlyPercent > 90 ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'
                }`}>
                  {dailyPercent > 90 || monthlyPercent > 90 ? 'اقتربت من الحد' : 'استهلاك آمن'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-2xl">
                  <p className="text-[9px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><TrendingUp size={10}/> وارد اليوم</p>
                  <p className="text-sm font-bold text-emerald-600">{wallet.dailyReceived.toLocaleString()} ج.م</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl">
                  <p className="text-[9px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><TrendingDown size={10}/> صادر اليوم</p>
                  <p className="text-sm font-bold text-red-600">{wallet.dailySpent.toLocaleString()} ج.م</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500">
                    <span className="flex items-center gap-1 uppercase"><Calendar size={12} /> استهلاك اليوم</span>
                    <span className="text-slate-800">{wallet.dailySpent.toLocaleString()} / {wallet.dailyLimit.toLocaleString()} ج.م</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${dailyPercent > 90 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${dailyPercent}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-slate-300 font-bold uppercase">المتبقي: {(wallet.dailyLimit - wallet.dailySpent).toLocaleString()} ج.م</span>
                    <button onClick={() => handleManualReset(wallet.id, 'daily')} className="text-[9px] font-bold text-emerald-600 hover:text-emerald-700 transition-colors flex items-center gap-1">
                      <RefreshCw size={10} /> تصفير يدوي
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500">
                    <span className="flex items-center gap-1 uppercase"><Calendar size={12} /> استهلاك الشهر</span>
                    <span className="text-slate-800">{wallet.monthlySpent.toLocaleString()} / {wallet.monthlyLimit.toLocaleString()} ج.م</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${monthlyPercent > 90 ? 'bg-orange-500' : 'bg-blue-500'}`} 
                      style={{ width: `${monthlyPercent}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-slate-300 font-bold uppercase">المتبقي: {(wallet.monthlyLimit - wallet.monthlySpent).toLocaleString()} ج.م</span>
                    <button onClick={() => handleManualReset(wallet.id, 'monthly')} className="text-[9px] font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1">
                      <RefreshCw size={10} /> تصفير يدوي
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {wallets.length === 0 && (
          <div className="text-center py-20 text-slate-300">
            <ShieldAlert size={48} className="mx-auto opacity-10 mb-2" />
            <p className="text-sm">لا توجد محافظ لمراقبة حدودها</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Limits;
