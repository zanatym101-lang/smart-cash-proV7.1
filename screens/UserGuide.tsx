import React, { useState } from 'react';
import { 
  ChevronRight, ChevronDown, Home, ArrowRightLeft, History, Settings, ShieldAlert, Sparkles, Calculator, Landmark, 
  Wallet, PieChart, TrendingUp, Edit2, BarChart2, HelpCircle, Clock, Plus, Edit, Trash2, 
  ArrowDownLeft, ArrowUpRight, Sliders, CheckCircle2, Users, Search, Filter, 
  RefreshCw, Key, Download, Upload, Cloud, Database, BookOpen, Edit3, FileDown
} from 'lucide-react';

interface UserGuideProps {
  onBack: () => void;
}

const GuideSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; }> = ({ title, icon, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full p-5 flex justify-between items-center text-right">
        <div className="flex items-center gap-3">
          {icon}
          <h3 className="font-bold text-slate-800">{title}</h3>
        </div>
        <ChevronDown size={20} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="px-5 pb-5 space-y-4 border-t border-slate-100 animate-in fade-in duration-300">
          {children}
        </div>
      )}
    </div>
  );
};

const GuideItem: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; }> = ({ icon, title, children }) => (
  <div className="flex items-start gap-4 pt-4">
    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 flex-shrink-0 mt-1">
      {icon}
    </div>
    <div>
      <h4 className="font-bold text-sm text-slate-700">{title}</h4>
      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{children}</p>
    </div>
  </div>
);

const UserGuide: React.FC<UserGuideProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col h-full bg-slate-50 animate-in fade-in duration-300">
      <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-20">
        <button onClick={onBack} className="p-2 -mr-2 text-slate-400 hover:text-emerald-600">
          <ChevronRight size={24} />
        </button>
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2"><BookOpen size={20} className="text-emerald-500"/> دليل المستخدم</h2>
        <div className="w-8"></div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
        
        <GuideSection title="الشاشة الرئيسية" icon={<Home size={20} />}>
          <GuideItem icon={<Landmark size={16} />} title="كارت الخزنة (الكارت الأسود)">
            يحتوي على أهم ملخصاتك المالية. زر "الخزنة" يعرض السيولة المتاحة (كاش + محافظ)، وزر "المعلق" يعرض قيمة العمليات التي لم تستلم مقابلها النقدي بعد.
          </GuideItem>
          <GuideItem icon={<Calculator size={16} />} title="زر التحليل المالي">
            عند الضغط عليه داخل كارت الخزنة، يعرض لك تفاصيل السيولة: (إجمالي السيولة - الالتزامات المعلقة = الصافي الفعلي) وهو المبلغ الحقيقي الذي تملكه.
          </GuideItem>
          <GuideItem icon={<Edit2 size={16} />} title="زر إدارة الكاش">
            لإجراء عمليات يدوية على الخزنة (إيداع، سحب، أو ضبط رصيد كلي).
          </GuideItem>
          <GuideItem icon={<BarChart2 size={16} />} title="زر تقارير الوردية">
            ينقلك إلى شاشة "الوردية الحالية" لعرض تفاصيل أرباح وحركة أموال اليوم.
          </GuideItem>
          <GuideItem icon={<HelpCircle size={16} />} title="زر المساعدة (؟)">
            يقدم شرحاً مبسطاً لمكونات كارت الخزنة لفهم سريع.
          </GuideItem>
          <GuideItem icon={<Wallet size={16} />} title="كروت المحافظ الرقمية">
            كل كارت يعرض رصيد وبيانات محفظة. يمكنك الضغط على زر "يومي" أو "شهري" لتبديل عرض الاستهلاك.
          </GuideItem>
          <GuideItem icon={<Edit size={16} />} title="تعديل المحفظة">
            يظهر على كارت المحفظة لتعديل بياناتها مثل الاسم، الرصيد، أو حدود الاستهلاك.
          </GuideItem>
          <GuideItem icon={<Trash2 size={16} />} title="حذف المحفظة">
            لحذف محفظة لم تعد تستخدمها.
          </GuideItem>
          <GuideItem icon={<TrendingUp size={16} />} title="كارت أرباح اليوم">
            يعرض صافي الربح الذي حققته من عمليات اليوم فقط (الربح - الرسوم).
          </GuideItem>
          <GuideItem icon={<PieChart size={16} />} title="كارت إجمالي الأرباح">
            يعرض إجمالي صافي الربح منذ بداية استخدامك للتطبيق.
          </GuideItem>
        </GuideSection>

        <GuideSection title="شاشة عملية جديدة" icon={<ArrowRightLeft size={20} />}>
           <GuideItem icon={<ArrowRightLeft size={16} />} title="أزرار نوع العملية">
            تختار منها نوع العملية (تحويل، استلام، إيداع). هذا الاختيار يغير الحسابات تلقائياً.
          </GuideItem>
          <GuideItem icon={<RefreshCw size={16} />} title="زر الحساب العكسي (للتحويل)">
            عند تحويل الأموال، يظهر هذا الزر بجانب حقل "المبلغ". يمكنك الضغط عليه لتبديل طريقة الحساب. الوضع الافتراضي هو إدخال المبلغ الصافي الذي سيصل للعميل. الوضع العكسي يتيح لك إدخال المبلغ الإجمالي الذي استلمته من العميل، وسيقوم التطبيق تلقائياً بحساب صافي المبلغ الذي يجب تحويله بعد خصم الرسوم والربح.
          </GuideItem>
          <GuideItem icon={<Users size={16} />} title="زر جهات الاتصال">
            بجانب حقل "رقم الهاتف"، يمكنك الضغط عليه لاختيار رقم من قائمة جهات اتصالك مباشرة.
          </GuideItem>
          <GuideItem icon={<History size={16} />} title="قائمة الأرقام الحديثة">
            عند الضغط على حقل "رقم الهاتف"، تظهر قائمة بآخر أرقام قمت بالتحويل إليها لتسهيل الوصول.
          </GuideItem>
          <GuideItem icon={<Clock size={16} />} title="زر عملية معلقة">
            فعّل هذا الزر إذا قمت بالتحويل للعميل ولكنك لم تستلم منه المبلغ النقدي بعد. ستظهر العملية في قسم "المعلق".
          </GuideItem>
           <GuideItem icon={<CheckCircle2 size={16} />} title="زر تأكيد العملية">
            الزر الأخير لحفظ العملية في السجل وتحديث أرصدة المحفظة والخزنة.
          </GuideItem>
        </GuideSection>

        <GuideSection title="شاشة السجل" icon={<History size={20} />}>
           <GuideItem icon={<Search size={16} />} title="شريط البحث">
            للبحث السريع عن أي عملية باستخدام رقم هاتف العميل، نوع العملية، أو أي كلمة في الملاحظات.
          </GuideItem>
          <GuideItem icon={<Filter size={16} />} title="أزرار الفلترة">
            (الكل، المحول، الاستلام، المعلقة) لتصفية وعرض نوع معين من العمليات فقط.
          </GuideItem>
          <GuideItem icon={<CheckCircle2 size={16} />} title="زر تأكيد (للعمليات المعلقة)">
            يظهر بجانب العمليات المعلقة فقط. اضغط عليه عند استلام المبلغ النقدي من العميل لتحويل العملية إلى "مكتملة".
          </GuideItem>
          <GuideItem icon={<Edit3 size={16} />} title="زر تعديل العملية">
            لفتح شاشة تمكنك من تعديل كل تفاصيل العملية، مثل المبلغ، الرقم، أو حتى المحفظة المستخدمة.
          </GuideItem>
          <GuideItem icon={<Trash2 size={16} />} title="زر حذف العملية">
            لحذف عملية بالكامل من السجل. سيقوم التطبيق بعكس تأثيرها المالي على المحفظة والخزنة لضمان دقة الحسابات.
          </GuideItem>
        </GuideSection>

        <GuideSection title="شاشة الإعدادات" icon={<Settings size={20} />}>
           <GuideItem icon={<Key size={16} />} title="تفعيل النسخة الاحترافية">
            لإدخال كود التفعيل الذي تحصل عليه من الدعم الفني لفتح جميع مميزات التطبيق.
          </GuideItem>
          <GuideItem icon={<FileDown size={16} />} title="حفظ في مجلد (نسخ محلي)">
            لحفظ نسخة احتياطية من بياناتك كملف على ذاكرة هاتفك داخل مجلد `Documents/Mozerforsoftware`.
          </GuideItem>
           <GuideItem icon={<Upload size={16} />} title="استعادة تلقائية/يدوية (استيراد محلي)">
            "استعادة تلقائية" تبحث عن أحدث ملف في مجلد البرنامج. "اختيار ملف" تتيح لك اختيار ملف نسخة احتياطية من أي مكان على هاتفك.
          </GuideItem>
          <GuideItem icon={<Cloud size={16} />} title="ربط حساب Google Drive">
            لربط التطبيق بحسابك السحابي لتفعيل ميزة النسخ الاحتياطي عبر الإنترنت.
          </GuideItem>
           <GuideItem icon={<Upload size={16} />} title="رفع نسخة (سحابي)">
            لرفع نسخة احتياطية من بياناتك الحالية إلى Google Drive.
          </GuideItem>
          <GuideItem icon={<Download size={16} />} title="تحميل نسخة (سحابي)">
            لاسترجاع آخر نسخة احتياطية قمت بحفظها على Google Drive.
          </GuideItem>
          <GuideItem icon={<Trash2 size={16} />} title="ضبط المصنع">
            **(خطر)** لحذف جميع بياناتك بالكامل وإعادة التطبيق إلى حالته الأصلية كما لو كنت ثبته لأول مرة.
          </GuideItem>
        </GuideSection>

      </div>
    </div>
  );
};

export default UserGuide;