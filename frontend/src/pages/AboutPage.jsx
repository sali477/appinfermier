import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Target, 
  Eye, 
  HeartHandshake, 
  BookOpen, 
  Activity, 
  Award, 
  Users2, 
  CheckCircle2, 
  ArrowLeft, 
  ShieldCheck, 
  Stethoscope 
} from 'lucide-react';
import Logo from '../components/Logo';

export default function AboutPage({ onOpenInfoModal }) {
  return (
    <div className="space-y-16 lg:space-y-24 py-8">
      
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-medical-950 via-institute-purple to-slate-950 text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-xs font-semibold text-sky-200 mb-4 border border-white/10">
            <Building2 className="w-4 h-4" />
            <span>المؤسسة وهويتها البيداغوجية</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold mb-4">
            من نحن
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            المعهد الإفريقي للتكوين الشبه طبي الخاص بسيدي سليمان - صرح تعليمي رائد لتخريج أطر صحية وتمريضية متمكنة بكفاءة عالية.
          </p>
        </div>
      </section>

      {/* 1. نبذة عن المعهد */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-medical-700 bg-medical-50 px-3.5 py-1.5 rounded-full text-xs font-bold inline-block">
              تاريخ وتأسيس
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900">
              نبذة عن المعهد الإفريقي
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              تأسس <strong>المعهد الإفريقي للتكوين الشبه طبي الخاص (IAFPP)</strong> بمدينة سيدي سليمان استجابة للحاجة المتزايدة إلى تكوين أطر تمريضية وصحية ذات كفاءة عالية، قادرة على الاندماج الفوري في المنظومة الصحية الوطنية والدولية.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm">
              يقع المعهد داخل <strong>المجمع الطبي الدولي</strong> بتجزئة أكادال، مما يوفر للطلبة بيئة طبية بامتياز وقرباً استراتيجياً من كبريات المرافق الصحية والصيدلية والاستشفائية بالمدينة والإقليم.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs font-bold text-slate-800">
              <span className="w-3 h-3 rounded-full bg-accent-red" />
              <span>ترخيص واعتماد رسمي لمختلف الأسلاك التكوينية</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200">
              <img
                src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80"
                alt="Institut Africain Paramedical"
                className="w-full h-80 sm:h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-6 right-6 left-6 text-white">
                <p className="font-bold text-lg">سيدي سليمان، جهة الرباط-سلا-القنيطرة</p>
                <p className="text-xs text-sky-200">المجمع الطبي الدولي، تجزئة أكادال، القطاع 4</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. رسالتنا، رؤيتنا، وقيمنا */}
      <section className="bg-slate-50 py-16 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* رسالتنا */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4 hover:border-medical-400 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">رسالتنا</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                تقديم تكوين تمريضي وشبه طبي عالي الجودة يجمع بين البعد العلمي الإنساني والممارسة السريرية، لإعداد مهنيي صحة أكفاء ومسؤولين يساهمون بفعالية في تجويد الرعاية الصحية.
              </p>
            </div>

            {/* رؤيتنا */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4 hover:border-institute-purple transition-colors">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-institute-purple flex items-center justify-center">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">رؤيتنا</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                أن نكون المعهد المرجعي الأول في التكوين الشبه طبي بالجهة، ونموذجاً يحتذى به في الابتكار البيداغوجي والشراكات الاستشفائية وفتح آفاق الهجرة المهنية المؤطرة نحو أوروبا وأمريكا الشمالية.
              </p>
            </div>

            {/* قيمنا */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4 hover:border-accent-red transition-colors">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-accent-red flex items-center justify-center">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">قيمنا</h3>
              <ul className="text-slate-600 text-sm space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span><strong>الإنسانية والرحمة:</strong> رعاية المريض كأولوية أولى</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span><strong>الانضباط المهني:</strong> الدقة في الممارسة والتعقيم</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span><strong>التميز المستمر:</strong> مواكبة أحدث البروتوكولات الطبية</span>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* 3. منهجية التكوين، النظري، التطبيقي والتداريب */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-medical-700 bg-medical-50 px-3.5 py-1.5 rounded-full text-xs font-bold inline-block">
            النموذج التعليمي
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900">
            منهجية التكوين المتكامل بالمعهد
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            نعتمد ثلاث ركائز أساسية تضمن تحول الطالب المبتدئ إلى ممارس صحي متمرس وواثق من قدراته.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* التكوين النظري */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-medical-700 flex items-center justify-center font-bold">
              01
            </div>
            <h4 className="text-lg font-bold text-slate-900">التكوين النظري</h4>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              محاضرات أكاديمية معمقة تؤطرها كفاءات طبية جامعية، تشمل علم التشريح البشري، الفيزيولوجيا، علم الأدوية، الإنعاش، والتشريعات الصحية المنظمة للمهنة مع وسائل تعليمية تفاعلية.
            </p>
          </div>

          {/* التكوين التطبيقي */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-institute-purple flex items-center justify-center font-bold">
              02
            </div>
            <h4 className="text-lg font-bold text-slate-900">التكوين التطبيقي بالمحاكاة</h4>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              مختبرات محاكاة سريرية حديثة تحاكي غرف العناية المركزة وقاعات التوليد والترويض الطبي، حيث يتدرب الطالب على الدمى الذكية والمعدات الواقعية قبل التعامل مع المرضى الفعليين.
            </p>
          </div>

          {/* التداريب الميدانية */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-accent-red flex items-center justify-center font-bold">
              03
            </div>
            <h4 className="text-lg font-bold text-slate-900">التداريب الميدانية الإلزامية</h4>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              فترات تدريب مكثفة بالمستشفيات العمومية والمصحات الجراحية ومراكز الولادة الشريكة، مع دفتر تتبع سريري وتأطير مباشر من ممرضين رؤساء لتقييم المهارات اليومية للمتدرب.
            </p>
          </div>

        </div>
      </section>

      {/* 4. التأطير والطاقم البيداغوجي */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold text-sky-300">
                <Users2 className="w-4 h-4" />
                <span>الكادر الطبي والتعليمي</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                تأطير من أطباء اختصاصيين وأطر تمريضية متمرسة
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                يتميز المعهد الإفريقي بنخبة من الأساتذة والمؤطرين الذين يجمعون بين المسار الأكاديمي والخبرة السريرية الميدانية في أكبر المستشفيات والمصحات، مما يضمن للطلبة الحصول على أحدث الممارسات الطبية المعمول بها دولياً.
              </p>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <Link
                to="/formations"
                className="px-6 py-3.5 bg-accent-red hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg transition-all text-sm inline-flex items-center gap-2"
              >
                <span>تعرف على الشعب المفتوحة</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

