import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  Stethoscope, 
  Award, 
  Users, 
  Building2, 
  Briefcase, 
  Globe2, 
  CheckCircle2, 
  ArrowLeft, 
  Clock, 
  Sparkles, 
  ShieldCheck, 
  HeartPulse, 
  Activity, 
  HelpCircle, 
  ChevronDown, 
  Star, 
  Plane, 
  FileCheck2, 
  Languages 
} from 'lucide-react';
import TrainingCard from '../components/TrainingCard';
import api from '../services/api';

export default function HomePage({ onOpenInfoModal }) {
  const [featuredTrainings, setFeaturedTrainings] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFaq, setActiveFaq] = useState(0);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [trainingsRes, testimonialsRes, faqsRes] = await Promise.all([
          api.get('/trainings'),
          api.get('/testimonials'),
          api.get('/faqs')
        ]);

        if (trainingsRes.data.success) {
          setFeaturedTrainings(trainingsRes.data.data.slice(0, 3));
        }
        if (testimonialsRes.data.success) {
          setTestimonials(testimonialsRes.data.data);
        }
        if (faqsRes.data.success) {
          setFaqs(faqsRes.data.data.slice(0, 4));
        }
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div className="space-y-16 lg:space-y-24 overflow-hidden bg-white text-dark-text">
      
      {/* ========================================================
          HERO / ACCUEIL SECTION
          Clean White/Light Background, Dark Blue Headings, Blue Buttons
          ======================================================== */}
      <section className="relative min-h-[85vh] flex items-center bg-gradient-to-b from-light-blue/60 via-white to-white text-dark-text pt-8 pb-16 lg:py-20 overflow-hidden border-b border-blue-100/80">
        
        {/* Subtle Moroccan medical/educational geometric patterns & blue accents */}
        <div className="absolute inset-0 bg-[radial-gradient(#0B67B2_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-blue/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-24 w-96 h-96 bg-light-blue rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Content (Right side in RTL) */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-right">
              
              {/* Badge with red accent dot */}
              <div className="inline-flex items-center gap-2 bg-light-blue text-dark-blue px-4 py-1.5 rounded-full border border-blue-200 text-xs sm:text-sm font-bold shadow-sm">
                <span className="w-2 h-2 rounded-full bg-accent-red animate-pulse" />
                <span>المعهد الإفريقي للتكوين الشبه طبي الخاص - سيدي سليمان</span>
              </div>

              {/* Main Title */}
              <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold tracking-tight text-dark-blue leading-[1.2]">
                  المعهد الإفريقي
                  <span className="block text-primary-blue mt-1">
                    للتكوين الشبه طبي الخاص
                  </span>
                </h1>
                <p className="text-xs sm:text-sm uppercase tracking-wider text-slate-500 font-semibold pt-1" dir="ltr">
                  Institut Africain de Formation Paramédicale Privée
                </p>
              </div>

              {/* Tagline / Subtitle */}
              <div className="inline-block bg-white px-4 py-2 rounded-xl border border-blue-100 shadow-sm">
                <p className="text-base sm:text-lg text-dark-blue font-extrabold flex items-center gap-2 justify-center lg:justify-start">
                  <Sparkles className="w-4 h-4 text-accent-red" />
                  <span>تكوين معتمد ... مستقبل مضمون</span>
                </p>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 font-medium">
                نقدم تكويناً شِبه طبي عالي الجودة يجمع بين الدقة الأكاديمية والتداريب السريرية بالمستشفيات والمصحات، مع فتح آفاق دولية واعدة تشمل 
                <span className="text-dark-blue font-bold"> إمكانية الدراسة والعمل في ألمانيا </span> 
                وأوروبا.
              </p>

              {/* Action Buttons: Primary Blue & Secondary White with Blue Border */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                {/* Primary CTA: blue background with white text */}
                <Link
                  to="/specialites"
                  className="px-8 py-3.5 bg-primary-blue hover:bg-dark-blue text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2 transform hover:-translate-y-0.5 text-sm sm:text-base"
                >
                  <Stethoscope className="w-5 h-5" />
                  <span>اكتشف تخصصاتنا</span>
                </Link>

                {/* Secondary CTA: white background with blue border/text */}
                <Link
                  to="/inscription"
                  className="px-8 py-3.5 bg-white hover:bg-light-blue text-primary-blue border-2 border-primary-blue font-bold rounded-xl shadow-sm hover:shadow transition-all duration-300 flex items-center gap-2 transform hover:-translate-y-0.5 text-sm sm:text-base"
                >
                  <GraduationCap className="w-5 h-5 text-primary-blue" />
                  <span>سجل الآن</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200 text-center lg:text-right">
                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                  <span className="block text-xl lg:text-2xl font-extrabold text-dark-blue">100%</span>
                  <span className="text-xs text-slate-600 font-semibold">تداريب ميدانية مؤطرة</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                  <span className="block text-xl lg:text-2xl font-extrabold text-primary-blue">دولي</span>
                  <span className="text-xs text-slate-600 font-semibold">مسار ألمانيا وأوروبا</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                  <span className="block text-xl lg:text-2xl font-extrabold text-accent-red">معتمد</span>
                  <span className="text-xs text-slate-600 font-semibold">دبلومات مؤهلة للدولة</span>
                </div>
              </div>
            </div>

            {/* Right Visual Image Card - Official Institute Building & Paramedical Staff/Students */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                
                {/* Subtle blue decorative frame */}
                <div className="absolute -inset-2.5 rounded-3xl bg-gradient-to-tr from-primary-blue to-dark-blue opacity-20 blur-md transform -rotate-1" />

                {/* Main Card with the Real Uploaded Institute Reference Image */}
                <div className="relative bg-white rounded-3xl overflow-hidden border border-blue-200/80 shadow-2xl p-2 sm:p-3 bg-gradient-to-b from-light-blue/50 via-white to-white">
                  <img
                    src="/hero-institute.png"
                    alt="المعهد الإفريقي للتكوين الشبه طبي الخاص - سيدي سليمان"
                    className="w-full h-auto max-h-[520px] object-contain rounded-2xl mx-auto shadow-sm"
                    loading="eager"
                  />

                  {/* Floating Bottom Badge */}
                  <div className="mt-3 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-blue-200 shadow-md text-right">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-primary-blue flex-shrink-0" />
                        <span className="font-bold text-dark-blue text-xs sm:text-sm">المجمع الطبي الدولي • سيدي سليمان</span>
                      </div>
                      <span className="text-[10px] bg-accent-red text-white font-bold px-2 py-0.5 rounded-full shadow-sm">
                        مؤسسة معتمدة
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Top Badge */}
                <div className="absolute -top-3 -right-3 bg-white text-dark-blue px-3.5 py-2 rounded-2xl shadow-lg border border-blue-100 flex items-center gap-2 text-xs font-bold">
                  <Sparkles className="w-4 h-4 text-accent-red" />
                  <span>تكوين معتمد ... مستقبل مضمون</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* ========================================================
          1. INTRODUCTION SECTION: "من نحن؟"
          Clean White Background, Blue Icons, Dark Blue Headings
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 lg:p-16 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-primary-blue bg-light-blue px-3.5 py-1.5 rounded-full text-xs font-bold border border-blue-100">
                <Building2 className="w-4 h-4 text-primary-blue" />
                <span>المعهد في سطور</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-dark-blue leading-tight">
                من نحن؟
              </h2>

              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                يعتبر <strong className="text-dark-blue">المعهد الإفريقي للتكوين الشبه طبي الخاص (IAFPP)</strong> بمدينة سيدي سليمان مؤسسة تعليمية وتكوينية رائدة مرخصة ومعتمدة، تأسست بهدف إعداد كفاءات تمريضية وصحية رفيعة المستوى وفق شعارنا: 
                <span className="text-dark-blue font-bold"> "تكوين معتمد ... مستقبل مضمون"</span>.
              </p>

              <p className="text-slate-600 leading-relaxed text-sm">
                يقع مقر المعهد في موقع استراتيجي بـ <strong className="text-dark-text">المجمع الطبي سيدي سليمان، تجزئة أكدال، القطاع 4، سيدي سليمان</strong>. ويتميز بفريق تدريسي متمرس مشكل من أطباء اختصاصيين وأطر تمريضية ذات كفاءة عالية، إلى جانب قاعات محاكاة سريرية متطورة.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-light-blue/60 border border-blue-100">
                  <CheckCircle2 className="w-5 h-5 text-primary-blue flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-sm text-dark-blue">تأطير سريري مستمر</h5>
                    <p className="text-xs text-slate-500 mt-0.5">متابعة يومية داخل قاعات الدرس والمستشفيات</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-light-blue/60 border border-blue-100">
                  <CheckCircle2 className="w-5 h-5 text-primary-blue flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-sm text-dark-blue">المقر بالمجمع الطبي</h5>
                    <p className="text-xs text-slate-500 mt-0.5">تجزئة أكدال، القطاع 4، سيدي سليمان</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Link
                  to="/a-propos"
                  className="inline-flex items-center gap-2 text-primary-blue hover:text-dark-blue font-bold text-sm group"
                >
                  <span>اقرأ المزيد عن تاريخ المعهد ورؤيتنا البيداغوجية</span>
                  <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden shadow-lg border-4 border-white bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80"
                  alt="IAFPP Campus"
                  className="w-full h-80 sm:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-blue/85 via-transparent to-transparent" />
                <div className="absolute bottom-6 right-6 left-6 text-white text-right">
                  <span className="bg-accent-red text-white text-[11px] font-bold px-3 py-1 rounded-full inline-block mb-2 shadow-sm">
                    تكوين معتمد
                  </span>
                  <p className="font-bold text-lg leading-snug">
                    بيئة تكوينية بمعايير مهنية حديثة بسيدي سليمان
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>


      {/* ========================================================
          2. MAIN TRAINING SECTION: "التكوين الأساسي بالمعهد"
          White background, dark blue headings, blue cards
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <span className="text-primary-blue bg-light-blue px-4 py-1.5 rounded-full text-xs font-bold inline-block border border-blue-200">
            دليل التخصصات الصحية
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-dark-blue">
            التكوين الأساسي بالمعهد
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            يقدم المعهد الإفريقي شعباً شبه طبية معتمدة ومطلوبة في سوق الشغل، موزعة على ثلاثة أسلاك: التأهيل، التقني، والتقني المتخصص:
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1 text-xs font-semibold text-dark-blue">
            <span className="bg-light-blue px-3 py-1 rounded-lg border border-blue-100">ممرض متعدد التخصصات</span>
            <span className="bg-light-blue px-3 py-1 rounded-lg border border-blue-100">ممرض توليد (قابلة)</span>
            <span className="bg-light-blue px-3 py-1 rounded-lg border border-blue-100">أخصائي التمريض الطبي والعلاج الطبيعي</span>
            <span className="bg-light-blue px-3 py-1 rounded-lg border border-blue-100">ممرض مساعد</span>
            <span className="bg-light-blue px-3 py-1 rounded-lg border border-blue-100">مساعد في التمريض</span>
          </div>
        </div>

        {/* Trainings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 bg-slate-100 animate-pulse rounded-2xl border border-slate-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredTrainings.map((training) => (
              <TrainingCard key={training._id} training={training} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            to="/specialites"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-blue hover:bg-dark-blue text-white font-bold rounded-xl shadow-md transition-all text-sm"
          >
            <span>استكشف جميع الشعب والتخصصات المتاحة</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </section>


      {/* ========================================================
          3. WHY CHOOSE US: "لماذا تختار معهدنا؟"
          Clean Light Background, White Rounded Cards, Soft Shadows, Blue Icons
          ======================================================== */}
      <section className="bg-light-blue/50 py-16 lg:py-20 relative overflow-hidden border-y border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
            <span className="text-primary-blue bg-white px-4 py-1.5 rounded-full text-xs font-bold inline-block border border-blue-200 shadow-sm">
              ميزات تفاضلية
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-dark-blue">
              لماذا تختار المعهد الإفريقي؟
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              نوفر كل المقومات البيداغوجية والسريرية الكفيلة بجعل مسارك التكويني تجربة ناجحة تفتح لك أوسع أبواب التوظيف محلياً ودولياً.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: دبلومات معتمدة */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary-blue transition-all group">
              <div className="w-12 h-12 rounded-xl bg-light-blue text-primary-blue flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-dark-blue">دبلومات معتمدة</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                شهادات معترف بها تمنحك حق اجتياز مباريات التوظيف بالقطاع العام وممارسة المهنة بكافة مصحات القطاع الخاص.
              </p>
            </div>

            {/* Card 2: طاقم طبي متخصص */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary-blue transition-all group">
              <div className="w-12 h-12 rounded-xl bg-light-blue text-primary-blue flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-dark-blue">طاقم طبي متخصص</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                أساتذة أطباء وممرضون رؤساء ذوو خبرة سريرية طويلة يواكبون كل متدرب خطوة بخطوة داخل قاعات الدرس والمختبرات.
              </p>
            </div>

            {/* Card 3: قاعات محاكاة متطورة */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary-blue transition-all group">
              <div className="w-12 h-12 rounded-xl bg-light-blue text-primary-blue flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-dark-blue">قاعات محاكاة متطورة</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                دمى طبية ذكية وتجهيزات سريرية متقدمة تتيح للمتدربين ممارسة المهارات التمريضية والإسعافات في بيئة آمنة.
              </p>
            </div>

            {/* Card 4: إمكانية الدراسة والعمل في ألمانيا (GERMANY HIGHLIGHT) */}
            <div className="bg-white p-6 rounded-2xl border-2 border-primary-blue shadow-md hover:shadow-lg transition-all group relative overflow-hidden">
              <div className="absolute top-0 left-0 bg-accent-red text-white text-[10px] font-bold px-2 py-0.5 rounded-br-lg shadow-sm">
                مسار دولي
              </div>
              <div className="w-12 h-12 rounded-xl bg-light-blue text-dark-blue flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Globe2 className="w-6 h-6 text-primary-blue" />
              </div>
              <div className="flex items-center gap-1.5 mb-2">
                {/* Mini German Flag */}
                <span className="inline-flex flex-col w-4 h-3 rounded-xs overflow-hidden border border-slate-300">
                  <span className="w-full h-1/3 bg-black"></span>
                  <span className="w-full h-1/3 bg-[#DD0000]"></span>
                  <span className="w-full h-1/3 bg-[#FFCE00]"></span>
                </span>
                <h3 className="font-bold text-lg text-dark-blue">مسار العمل بألمانيا</h3>
              </div>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                إمكانية الدراسة والعمل في ألمانيا، تكوين دولي معتمد، وفرص عمل مميزة في أوروبا مع مرافقة في إجراءات الهجرة والتشغيل.
              </p>
            </div>

          </div>
        </div>
      </section>


      {/* ========================================================
          4 & 5. THEORETICAL, PRACTICAL & INTERNSHIP TRAINING
          "التكوين النظري والتطبيقي والتداريب الميدانية"
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Section 4: Practical & Theoretical */}
          <div className="space-y-6">
            <span className="text-primary-blue bg-light-blue px-3.5 py-1.5 rounded-full text-xs font-bold inline-block border border-blue-200">
              المنهجية البيداغوجية
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-dark-blue leading-tight">
              التكوين النظري والتطبيقي
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              يرتكز نموذجنا البيداغوجي على التوازن الذكي بين الجانب النظري الأكاديمي والجانب التطبيقي العملي، حيث يقضي الطالب وقتاً وافراً في قاعات المحاكاة الطبية والورشات السريرية.
            </p>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-light-blue text-primary-blue flex items-center justify-center flex-shrink-0 font-bold text-xs border border-blue-100">
                  01
                </div>
                <div>
                  <h4 className="font-bold text-dark-blue text-sm">التكوين النظري التفاعلي</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    علم التشريح، علم وظائف الأعضاء، علم الأدوية، والأخلاقيات الطبية بوسائط حديثة تؤطرها كفاءات طبية.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-light-blue text-primary-blue flex items-center justify-center flex-shrink-0 font-bold text-xs border border-blue-100">
                  02
                </div>
                <div>
                  <h4 className="font-bold text-dark-blue text-sm">مختبر المحاكاة السريرية</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    التدرب العملي على تقنيات الحقن، قياس العلامات الحيوية، التضميد، والإسعافات الأولية على دمى ذكية قبل التعامل مع المرضى.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Internships (Clean Royal Blue Card) */}
          <div className="bg-gradient-to-br from-dark-blue to-primary-blue text-white p-8 sm:p-10 rounded-3xl relative overflow-hidden shadow-xl border border-blue-300/30">
            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/15 px-3.5 py-1 rounded-full text-xs font-semibold text-white border border-white/20">
                <Building2 className="w-4 h-4 text-blue-200" />
                <span>شراكات استشفائية بسيدي سليمان والجهة</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                التداريب الميدانية بالمستشفيات والمصحات
              </h3>

              <p className="text-blue-100 text-sm leading-relaxed">
                التدريب السريري هو الركيزة الأساسية للتكوين بالمعهد الإفريقي لضمان الجاهزية التامة لسوق الشغل:
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-white">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-200 flex-shrink-0" />
                  <span>المستشفيات الإقليمية والمراكز الصحية بسيدي سليمان والجهة</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-200 flex-shrink-0" />
                  <span>المصحات الجراحية ومصحات التوليد والترويض الطبي الشريكة</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-200 flex-shrink-0" />
                  <span>مراكز تصفية الدم ومصالح الإنعاش والمستعجلات</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-200 flex-shrink-0" />
                  <span>تأطير سريري مباشر من ممرضين رؤساء مع دفاتر تقييم مستمر</span>
                </li>
              </ul>

              <div className="pt-2">
                <button
                  onClick={onOpenInfoModal}
                  className="px-6 py-3 bg-white text-dark-blue hover:bg-light-blue rounded-xl font-bold text-xs shadow-md transition-all"
                >
                  استفسر عن شبكة شركائنا الاستشفائيين
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>


      {/* ========================================================
          6 & 7. CAREER OPPORTUNITIES & GERMANY PATHWAY
          "الآفاق المهنية والآفاق الدولية"
          Highlight: Germany study/work opportunity & support
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-light-blue/40 rounded-3xl p-8 sm:p-12 border border-blue-100">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-accent-red bg-white border border-red-200 px-3.5 py-1 rounded-full text-xs font-bold inline-block shadow-sm">
              مستقبلك بعد التخرج
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-dark-blue">
              الآفاق المهنية والدولية
            </h2>
            <p className="text-slate-600 text-sm">
              يفتح دبلوم المعهد الإفريقي آفاقاً واعدة للعمل السريع في مختلف مجالات الصحة بالمغرب وعبر أوروبا والعالم.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            
            {/* National Opportunities */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-light-blue text-primary-blue flex items-center justify-center">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-dark-blue text-base">الآفاق المهنية بالمغرب</h4>
                    <span className="text-xs text-slate-500">القطاع العام والخاص</span>
                  </div>
                </div>

                <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary-blue mt-0.5 flex-shrink-0" />
                    <span>اجتياز مباريات التوظيف العمومية بوزارة الصحة والحماية الاجتماعية</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary-blue mt-0.5 flex-shrink-0" />
                    <span>التشغيل المباشر بالمصحات الطبية والجراحية ومصحات التوليد والأورام الخاصة</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary-blue mt-0.5 flex-shrink-0" />
                    <span>مراكز تصفية الدم، العيادات الطبية، ومختبرات التحاليل والأشعة</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary-blue mt-0.5 flex-shrink-0" />
                    <span>إمكانية فتح عيادة خاصة (لقابلات ومروضي العلاج الطبيعي وفق القوانين الجارية)</span>
                  </li>
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary-blue" />
                <span>دبلوم معتمد يضمن إدماجاً مهنياً سريعاً</span>
              </div>
            </div>

            {/* International Opportunities: GERMANY HIGHLIGHT CARD */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border-2 border-primary-blue shadow-md space-y-5 flex flex-col justify-between relative overflow-hidden">
              {/* Top Accent Strip */}
              <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-dark-blue via-primary-blue to-accent-red"></div>

              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    {/* German Flag Badge */}
                    <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm flex flex-col flex-shrink-0 border border-slate-200">
                      <div className="w-full h-1/3 bg-black"></div>
                      <div className="w-full h-1/3 bg-[#DD0000]"></div>
                      <div className="w-full h-1/3 bg-[#FFCE00]"></div>
                    </div>
                    <div>
                      <h4 className="font-bold text-dark-blue text-base">إمكانية الدراسة والعمل في ألمانيا</h4>
                      <span className="text-xs text-primary-blue font-semibold">تكوين دولي معتمد ومسار أوروبي</span>
                    </div>
                  </div>

                  <span className="bg-light-blue text-dark-blue text-[11px] font-bold px-2.5 py-1 rounded-full border border-blue-200">
                    ألمانيا / أوروبا
                  </span>
                </div>

                <div className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                  <div className="p-3 bg-light-blue/70 rounded-xl border border-blue-100 space-y-1">
                    <span className="font-bold text-dark-blue block text-xs flex items-center gap-1.5">
                      <Plane className="w-4 h-4 text-primary-blue" />
                      <span>فرص عمل مميزة في أوروبا</span>
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      طلب دولي متزايد على ممرضي وأطر الصحة خريجي المعهد، مع عقود عمل مؤطرة في المستشفيات والمراكز الألمانية والأوروبية.
                    </p>
                  </div>

                  <div className="p-3 bg-light-blue/70 rounded-xl border border-blue-100 space-y-1">
                    <span className="font-bold text-dark-blue block text-xs flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4 text-primary-blue" />
                      <span>مرافقة في إجراءات الهجرة والتشغيل</span>
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      تأطير إداري شامل في معادلة الشواهد (Anerkennung)، تحضير ملفات التأشيرة، ومواكبة تعلم اللغة الألمانية التخصصية.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-dark-blue">
                  تكوين معتمد دولياً
                </span>
                <button
                  onClick={onOpenInfoModal}
                  className="px-4 py-2 bg-primary-blue hover:bg-dark-blue text-white rounded-xl text-xs font-bold transition-colors"
                >
                  استفسر عن مسار ألمانيا
                </button>
              </div>
            </div>

          </div>

          {/* The 4 Official International Highlight Blocks */}
          <div className="mt-10 pt-8 border-t border-blue-200/60">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Block 1 */}
              <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm hover:shadow-md transition-shadow space-y-2">
                <div className="w-10 h-10 rounded-xl bg-light-blue text-primary-blue flex items-center justify-center">
                  <Globe2 className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-dark-blue text-sm">
                  إمكانية الدراسة والعمل في ألمانيا
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed">
                  فتح آفاق واعدة لمتابعة التكوين العالي والاندماج المهني بالمؤسسات الاستشفائية الألمانية.
                </p>
              </div>

              {/* Block 2 */}
              <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm hover:shadow-md transition-shadow space-y-2">
                <div className="w-10 h-10 rounded-xl bg-light-blue text-primary-blue flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-dark-blue text-sm">
                  تكوين معتمد دولياً
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed">
                  برامج وتداريب سريرية مطابقة لأعلى المعايير البيداغوجية والطبية المعترف بها.
                </p>
              </div>

              {/* Block 3 */}
              <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm hover:shadow-md transition-shadow space-y-2">
                <div className="w-10 h-10 rounded-xl bg-light-blue text-primary-blue flex items-center justify-center">
                  <Plane className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-dark-blue text-sm">
                  فرص عمل مميزة في أوروبا
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed">
                  طلب أوروبي متزايد على الكفاءات التمريضية والشبه طبية خريجة المعهد الإفريقي.
                </p>
              </div>

              {/* Block 4 */}
              <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm hover:shadow-md transition-shadow space-y-2">
                <div className="w-10 h-10 rounded-xl bg-light-blue text-primary-blue flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-dark-blue text-sm">
                  مرافقة في إجراءات الهجرة والتشغيل
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed">
                  مواكبة إدارية شاملة في معادلة الشواهد وتسهيل ملفات التأشيرة وعقود العمل المؤطرة.
                </p>
              </div>

            </div>
          </div>

        </div>
      </section>


      {/* ========================================================
          8. TESTIMONIALS: "آراء الطلبة"
          Clean White Cards, Soft Shadows, Amber Stars
          ======================================================== */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-primary-blue bg-light-blue px-3.5 py-1 rounded-full text-xs font-bold inline-block border border-blue-200">
              قصص نجاح خريجينا
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-dark-blue">
              آراء الطلبة والخريجين
            </h2>
            <p className="text-slate-600 text-sm">
              شهادات واقعية من طلاب وخريجين بنوا مسارهم المهني انطلاقاً من المعهد الإفريقي بسيدي سليمان.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t) => (
              <div key={t._id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md hover:border-primary-blue transition-all">
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(t.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed italic">
                    "{t.content}"
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                  <img
                    src={t.avatar || 'https://images.unsplash.com/photo-1594824813593-36cb3a79d499?auto=format&fit=crop&w=150&q=80'}
                    alt={t.studentName}
                    className="w-10 h-10 rounded-full object-cover border border-blue-200"
                  />
                  <div>
                    <h5 className="font-bold text-xs text-dark-blue">{t.studentName}</h5>
                    <p className="text-[11px] text-primary-blue font-semibold">{t.specialty}</p>
                    <span className="text-[10px] text-slate-400">{t.year}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}


      {/* ========================================================
          9. FAQ PREVIEW: "الأسئلة الشائعة"
          Clean Accordion Cards with Light Blue / Blue accents
          ======================================================== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-10">
          <span className="text-primary-blue bg-light-blue px-3.5 py-1 rounded-full text-xs font-bold inline-block border border-blue-200">
            إجابات واضحة
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-dark-blue">
            الأسئلة الأكثر تكراراً
          </h2>
          <p className="text-slate-600 text-sm">
            إليك إجابات عن أهم الاستفسارات حول التسجيل، الأسعار، والدبلومات والتداريب.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = activeFaq === index;
            return (
              <div 
                key={faq._id} 
                className={`bg-white rounded-2xl border transition-all ${
                  isOpen ? 'border-primary-blue shadow-sm' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? -1 : index)}
                  className="w-full p-5 text-right flex items-center justify-between gap-4 font-bold text-dark-blue transition-colors"
                >
                  <span className="text-sm sm:text-base">{faq.question}</span>
                  <ChevronDown className={`w-5 h-5 text-primary-blue flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 pt-3 bg-light-blue/30 rounded-b-2xl">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/faq"
            className="inline-flex items-center gap-1.5 text-primary-blue hover:text-dark-blue font-bold text-xs"
          >
            <span>عرض جميع الأسئلة الشائعة وإرشادات التسجيل</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>


      {/* ========================================================
          10. CONTACT CTA
          Royal Blue Banner with Red Accent Button & White Secondary Button
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="bg-gradient-to-r from-dark-blue to-primary-blue rounded-3xl p-8 sm:p-12 lg:p-16 text-white text-center sm:text-right relative overflow-hidden shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8 space-y-4">
              <span className="bg-white/15 text-white text-xs font-bold px-3 py-1 rounded-full inline-block border border-white/20">
                تكوين معتمد ... مستقبل مضمون
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
                هل أنت مستعد لبدء مسارك المهني في قطاع التمريض والصحة؟
              </h2>
              <p className="text-blue-100 text-sm max-w-2xl leading-relaxed">
                سجل الآن بالموسم التكويني الجديد بسيدي سليمان. اتصل بنا على الرقم <strong>07.01.01.59.38/39</strong> أو احجز مقعدك مباشرة عبر استمارة التسجيل الأولي.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
              <Link
                to="/inscription"
                className="w-full py-3.5 px-6 bg-accent-red hover:bg-[#be1218] text-white font-bold text-center rounded-xl shadow-md transition-all text-sm block"
              >
                سجل الآن في المعهد
              </Link>
              <button
                onClick={onOpenInfoModal}
                className="w-full py-3.5 px-6 bg-white hover:bg-light-blue text-dark-blue font-bold text-center rounded-xl transition-all text-sm block shadow-sm"
              >
                طلب المزيد من المعلومات
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
