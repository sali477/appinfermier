import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Clock, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Briefcase, 
  GraduationCap, 
  HeartHandshake, 
  Building2, 
  BookOpen, 
  HelpCircle, 
  ChevronLeft, 
  ShieldCheck, 
  Sparkles, 
  Send 
} from 'lucide-react';
import Logo from '../components/Logo';
import api from '../services/api';

export default function TrainingDetailPage({ onOpenInfoModal }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [training, setTraining] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await api.get(`/trainings/${slug}`);
        if (res.data.success) {
          setTraining(res.data.data);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching training details:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-medical-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 font-bold text-sm">جاري تحميل تفاصيل التخصص...</p>
        </div>
      </div>
    );
  }

  if (error || !training) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="text-center max-w-md bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">عذراً، لم نتمكن من إيجاد هذا التخصص</h2>
          <p className="text-slate-500 text-sm">
            ربما تم نقل الصفحة أو تعديل اسم الرابط. يمكنك تصفح دليل التخصصات المتاحة بالمعهد.
          </p>
          <Link
            to="/formations"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-medical-700 hover:bg-medical-800 text-white rounded-xl font-bold text-xs shadow-md transition-colors"
          >
            <span>العودة إلى دليل التخصصات</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 lg:space-y-16 pb-20">
      
      {/* ========================================================
          TOP INSTITUTION HERO (DARK PURPLE BACKGROUND)
          ======================================================== */}
      <section className="bg-gradient-to-b from-institute-purple via-institute-purple-dark to-slate-950 text-white pt-12 pb-24 relative overflow-hidden border-b-4 border-accent-red">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-medical-500/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          
          {/* Institute Logo & Top Branding */}
          <div className="flex justify-center pb-2">
            <Logo light={true} size="large" />
          </div>

          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold text-sky-200 border border-white/15">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>التكوين الأساسي بالمعهد</span>
            <span>•</span>
            <span className="text-rose-300 font-bold">{training.category}</span>
          </div>

          {/* Specialty Main Title */}
          <div className="space-y-2 max-w-4xl mx-auto">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white drop-shadow-md">
              {training.title}
            </h1>
            {training.frenchTitle && (
              <p className="text-sm sm:text-base text-slate-300 font-medium" dir="ltr">
                {training.frenchTitle}
              </p>
            )}
          </div>

          {/* Short Description */}
          <p className="text-slate-200 text-sm sm:text-base max-w-3xl mx-auto leading-relaxed">
            {training.shortDescription}
          </p>

          {/* Quick Stats Pill Strip */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/15 flex items-center gap-2 text-slate-200">
              <Clock className="w-4 h-4 text-sky-300" />
              <span>مدة التكوين: <strong className="text-white">{training.duration}</strong></span>
            </div>

            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/15 flex items-center gap-2 text-slate-200">
              <GraduationCap className="w-4 h-4 text-purple-300" />
              <span>المستوى: <strong className="text-white">{training.level}</strong></span>
            </div>

            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/15 flex items-center gap-2 text-slate-200">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>دبلوم معتمد: <strong className="text-emerald-300 font-bold">مؤهل للدولة</strong></span>
            </div>
          </div>

          {/* Prominent Red CTA */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={`/inscription?training=${encodeURIComponent(training.title)}`}
              className="px-8 py-3.5 bg-accent-red hover:bg-rose-700 text-white font-bold rounded-2xl shadow-xl hover:shadow-rose-600/30 transition-all text-sm flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              <GraduationCap className="w-5 h-5" />
              <span>سجل في هذا التخصص الآن</span>
            </Link>

            <button
              onClick={onOpenInfoModal}
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold rounded-2xl transition-all text-sm flex items-center gap-2"
            >
              <HelpCircle className="w-4 h-4" />
              <span>طلب المزيد من المعلومات</span>
            </button>
          </div>

        </div>
      </section>


      {/* ========================================================
          TWO PROMINENT INFORMATION CARDS:
          "شروط القبول" AND "أهداف التكوين"
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* شروط القبول */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-4 hover:border-medical-400 transition-all">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-medical-50 text-medical-700 flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">شروط القبول والتسجيل</h3>
                <p className="text-xs text-slate-500">الشروط والمعايير الأكاديمية والبدنية</p>
              </div>
            </div>

            <ul className="space-y-3 text-slate-700 text-sm">
              {training.requirements && training.requirements.length > 0 ? (
                training.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-medical-600 mt-2 flex-shrink-0" />
                    <span className="leading-relaxed">{req}</span>
                  </li>
                ))
              ) : (
                <li className="text-slate-500 text-xs">حاصل على شهادة أو مستوى البكالوريا، واجتياز المقابلة الشفوية بنجاح.</li>
              )}
            </ul>
          </div>

          {/* أهداف التكوين */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-4 hover:border-institute-purple transition-all">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-institute-purple flex items-center justify-center shadow-inner">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">أهداف التكوين والكفايات</h3>
                <p className="text-xs text-slate-500">المهارات السريرية والتقنية المكتسبة</p>
              </div>
            </div>

            <ul className="space-y-3 text-slate-700 text-sm">
              {training.objectives && training.objectives.length > 0 ? (
                training.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-institute-purple mt-2 flex-shrink-0" />
                    <span className="leading-relaxed">{obj}</span>
                  </li>
                ))
              ) : (
                <li className="text-slate-500 text-xs">إتقان الرعاية التمريضية والسريرية وفق البروتوكولات الطبية الدولية.</li>
              )}
            </ul>
          </div>

        </div>
      </section>


      {/* ========================================================
          DETAILED SECTIONS (WHITE CONTENT AREAS & PROFESSIONAL CARDS)
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* الوصف الكامل والصورة التوضيحية */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-medical-700 bg-medical-50 px-3 py-1 rounded-full text-xs font-bold inline-block">
              عن هذا التخصص
            </span>
            <h3 className="text-2xl font-bold text-slate-900">
              وصف برنامج {training.title}
            </h3>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {training.description}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              <span>{training.certification || 'دبلوم معتمد من الدولة يؤهل للعمل بالقطاع العام والخاص'}</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200">
              <img
                src={training.image || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80'}
                alt={training.title}
                className="w-full h-72 object-cover"
              />
            </div>
          </div>
        </div>

        {/* التكوين النظري والتطبيقي والتداريب الميدانية */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-medical-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 text-base">التكوين النظري</h4>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              {training.theoreticalTraining || 'دروس تفاعلية ومحاضرات مكثفة في العلوم الطبية، علم التشريح، الأدوية والمصطلحات التمريضية.'}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-institute-purple flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 text-base">التكوين التطبيقي</h4>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              {training.practicalTraining || 'تطبيقات عملية يومية بمختبرات المحاكاة الطبية بالمعهد باستخدام الدمى الذكية والمعدات السريرية الحديثة.'}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-accent-red flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 text-base">التداريب الميدانية</h4>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              {training.internships || 'تداريب سريرية إلزامية بالمستشفيات العمومية والمصحات الجراحية الشريكة بسيدي سليمان وجهة الرباط-سلا-القنيطرة.'}
            </p>
          </div>

        </div>

        {/* الفرص المهنية والوثائق المطلوبة والأسعار */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* الفرص المهنية */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-medical-50 text-medical-700 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-lg text-slate-900">الفرص والآفاق المهنية</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {training.careerOpportunities && training.careerOpportunities.length > 0 ? (
                training.careerOpportunities.map((opp, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-medical-600 flex-shrink-0" />
                    <span>{opp}</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-xs">المستشفيات، المصحات الخاصة، والعيادات ومراكز الرعاية الصحية.</p>
              )}
            </div>

            {/* الوثائق المطلوبة */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h5 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-accent-red" />
                <span>الوثائق المطلوبة للتسجيل</span>
              </h5>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                {training.requiredDocuments && training.requiredDocuments.length > 0 ? (
                  training.requiredDocuments.map((doc, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                      <span>{doc}</span>
                    </li>
                  ))
                ) : (
                  <>
                    <li>• 4 نسخ من بطاقة التعريف الوطنية</li>
                    <li>• 4 نسخ من شهادة البكالوريا أو المدرسية</li>
                    <li>• 4 عقود ازدياد</li>
                    <li>• 6 صور شمسية</li>
                    <li>• شهادة طبية للأهلية البدنية</li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* كارت التسجيل المباشر والمعلومات */}
          <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="bg-medical-500/20 text-medical-300 text-xs font-bold px-3 py-1 rounded-full inline-block border border-medical-500/30">
                التسجيل والتأطير
              </span>

              <h4 className="text-xl font-bold">معلومات التسجيل والانخراط</h4>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center py-2.5 border-b border-white/10 text-xs sm:text-sm">
                  <span className="text-slate-400">سلك التكوين:</span>
                  <span className="font-bold text-sky-300 text-sm">
                    {training.category}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2.5 border-b border-white/10 text-xs sm:text-sm">
                  <span className="text-slate-400">المستوى المطلوب:</span>
                  <span className="font-bold text-white">
                    {training.level}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2.5 border-b border-white/10 text-xs sm:text-sm">
                  <span className="text-slate-400">مدة البرنامج:</span>
                  <span className="font-bold text-white">{training.duration}</span>
                </div>

                <div className="flex justify-between items-center py-2.5 text-xs sm:text-sm">
                  <span className="text-slate-400">مقر التكوين:</span>
                  <span className="font-bold text-emerald-300">سيدي سليمان (المجمع الطبي)</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <Link
                to={`/inscription?training=${encodeURIComponent(training.title)}`}
                className="w-full py-3.5 bg-accent-red hover:bg-rose-700 text-white font-bold text-center rounded-xl shadow-lg transition-all text-sm block"
              >
                سجل في هذا التخصص الآن
              </Link>
              
              <button
                onClick={onOpenInfoModal}
                className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-center rounded-xl transition-all text-xs block"
              >
                طلب استفسار عن هذا البرنامج
              </button>
            </div>
          </div>

        </div>

      </section>

    </div>
  );
}

