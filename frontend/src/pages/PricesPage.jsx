import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Banknote, 
  CheckCircle2, 
  ShieldCheck, 
  HelpCircle, 
  CreditCard, 
  Calendar, 
  FileCheck, 
  Sparkles, 
  ArrowLeft 
} from 'lucide-react';
import api from '../services/api';

export default function PricesPage({ onOpenInfoModal }) {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await api.get('/trainings');
        if (res.data.success) {
          setTrainings(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching prices from database:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
  }, []);

  return (
    <div className="space-y-12 lg:space-y-16 py-8">
      
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-medical-950 via-institute-purple to-slate-950 text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-xs font-semibold text-sky-200 border border-white/10">
            <Banknote className="w-4 h-4" />
            <span>شفافية تامة وتسهيلات أداء ميسرة</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold">
            الأسعار وواجبات التكوين
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            استثمارك في تكوين تمريضي عالي المستوى يضمن لك مهنة إنسانية نبيلة ومستقبلاً واعداً. نقدم أسعاراً مدروسة مع إمكانية السداد الشهري المرن.
          </p>
        </div>
      </section>

      {/* Main Pricing Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 bg-slate-100 animate-pulse rounded-3xl border border-slate-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
            {trainings.map((t) => {
              const isSpecialist = t.category === 'تقني متخصص';
              return (
                <div
                  key={t._id}
                  className={`bg-white rounded-3xl overflow-hidden border transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-xl ${
                    t.featured
                      ? 'border-2 border-medical-500 ring-4 ring-medical-500/10'
                      : 'border-slate-200/80 hover:border-medical-300'
                  }`}
                >
                  {/* Card Header */}
                  <div className={`p-6 sm:p-8 ${
                    t.featured 
                      ? 'bg-gradient-to-b from-medical-50 to-white' 
                      : 'bg-slate-50/60'
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-200 text-slate-800">
                        {t.category}
                      </span>
                      {t.featured && (
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-accent-red text-white flex items-center gap-1 shadow-sm">
                          <Sparkles className="w-3 h-3" />
                          الأكثر طلباً
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 leading-snug">
                      {t.title}
                    </h3>
                    {t.frenchTitle && (
                      <p className="text-xs text-slate-500 mt-1" dir="ltr">
                        {t.frenchTitle}
                      </p>
                    )}

                    {/* Price Tag (DYNAMIC FROM MONGODB) */}
                    <div className="mt-6 pb-6 border-b border-slate-200/80">
                      <span className="text-xs text-slate-500 block mb-1">واجبات التكوين الشهرية</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold text-medical-700">
                          {t.price}
                        </span>
                        <span className="text-sm font-semibold text-slate-600">
                          {t.priceUnit || 'درهم / شهرياً'}
                        </span>
                      </div>
                    </div>

                    {/* Registration fee and duration */}
                    <div className="pt-4 space-y-2 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>رسوم التسجيل السنوية:</span>
                        <span className="font-bold text-slate-900">{t.registrationFee} درهم</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>مدة التكوين:</span>
                        <span className="font-bold text-slate-900">{t.duration}</span>
                      </div>
                      {t.totalPrice > 0 && (
                        <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-100">
                          <span>التقدير الإجمالي للدراسة:</span>
                          <span className="font-bold text-medical-800">{t.totalPrice} درهم</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* What is Included */}
                  <div className="p-6 sm:p-8 pt-4 flex-1 flex flex-col justify-between space-y-6">
                    <div>
                      <h5 className="font-bold text-xs text-slate-900 mb-3 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>ماذا يشمل هذا التكوين؟</span>
                      </h5>
                      <ul className="space-y-2 text-xs text-slate-600">
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                          <span>كافة الدروس النظرية والملخصات البيداغوجية</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                          <span>استعمال قاعات المحاكاة الطبية والدمى الذكية</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                          <span>تأطير التداريب الميدانية بالمستشفيات الشريكة</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                          <span>التأمين المدرسي طيلة فترة الدراسة والتداريب</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                          <span>دبلوم التخرج المعتمد من طرف الدولة</span>
                        </li>
                      </ul>
                    </div>

                    {/* Action Button */}
                    <div className="pt-4 border-t border-slate-100 space-y-2">
                      <Link
                        to={`/inscription?training=${encodeURIComponent(t.title)}`}
                        className="w-full py-3 bg-medical-700 hover:bg-medical-800 text-white font-bold text-center rounded-xl text-xs shadow-md transition-colors block"
                      >
                        سجل الآن في هذا التخصص
                      </Link>

                      <Link
                        to={`/formations/${t.slug}`}
                        className="w-full py-2.5 text-center text-xs font-bold text-slate-600 hover:text-medical-700 block transition-colors"
                      >
                        تفاصيل البرنامج والمقرر
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Payment Information & Facilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-medical-600/30 text-sky-400 flex items-center justify-center border border-medical-500/30">
                <CreditCard className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold">طرق الأداء المتاحة</h4>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                يمكن سداد الواجبات نقداً بمقر المعهد، أو عبر تحويل بنكي مباشر، أو عبر الشيكات البنكية الميسرة على دفعات شهرية.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600/30 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Calendar className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold">جدولة دفع مريحة</h4>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                يتم أداء الواجب الشهري بين 1 و10 من كل شهر دراسي، دون أي فوائد أو رسوم إضافية، مراعاة للظروف الأسرية لطلابنا.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-600/30 text-rose-400 flex items-center justify-center border border-rose-500/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold">شفافية بدون مصاريف خفية</h4>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                رسوم التكوين والتسجيل تشمل التداريب والتأمين وكافة المستلزمات البيداغوجية، ولا توجد أي مصاريف مفاجئة خلال السنة.
              </p>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}

