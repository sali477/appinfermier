import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  CheckCircle2, 
  ArrowLeft, 
  Sparkles, 
  Stethoscope, 
  Activity, 
  HeartHandshake, 
  Baby, 
  Award, 
  Phone, 
  MapPin, 
  Mail, 
  ShieldCheck, 
  Check, 
  HelpCircle 
} from 'lucide-react';

// =========================================================================
// THE EXACT 3 TRAINING LEVELS & 6 SPECIALTIES ACCORDING TO USER REQUIREMENTS
// =========================================================================
export const HIERARCHY_DATA = [
  {
    level: 'تقني متخصص',
    levelCode: 'technicien-specialise',
    minRequirement: 'حاصل(ة) على شهادة البكالوريا (أو مستوى البكالوريا)',
    duration: '3 سنوات تكوينية',
    description: 'تكوين عالٍ ومتقدم للأطر التقنية المتخصصة لتولي مهام الرعاية السريرية المعقدة.',
    badgeClass: 'bg-accent-red text-white',
    borderClass: 'border-accent-red',
    specialties: [
      {
        id: 'infirmier-polyvalent',
        name: 'ممرض(ة) متعدد(ة) التخصصات',
        icon: Stethoscope,
        image: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=800&q=80',
        objectives: [
          'تقديم العلاجات الأساسية والرعاية اليومية للمرضى',
          'المساهمة في مراقبة الحالة الصحية للمرضى',
          'مساعدة الممرضين والأطر الطبية',
          'تطبيق قواعد النظافة والسلامة الصحية',
          'تطوير مهارات التواصل والعلاقة الإنسانية مع المرضى',
          'المشاركة في تنظيم خدمات الرعاية الصحية'
        ],
        admissionRequirements: [
          'المستوى المطلوب: البكالوريا',
          'دراسة ملف الترشيح',
          'مقابلة تحفيزية (إذا لزم الأمر)'
        ]
      },
      {
        id: 'sage-femme',
        name: 'ممرضة توليد (القابلة)',
        icon: Baby,
        image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
        objectives: [
          'تتبع الحمل والرعاية الوقائية للأم',
          'مواكبة الولادة',
          'الرعاية بعد الوضع',
          'المساهمة في صحة الأم والطفل',
          'تطبيق بروتوكولات السلامة والتوليد'
        ],
        admissionRequirements: [
          'المستوى المطلوب: حاصل(ة) على شهادة البكالوريا (جميع التخصصات)',
          'دراسة ملف الترشيح'
        ]
      },
      {
        id: 'kinesitherapie',
        name: 'أخصائي(ة) الترويض الطبي',
        icon: Award,
        image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
        objectives: [
          'تقييم القدرات الحركية والوظيفية للمرضى',
          'إعداد برامج إعادة التأهيل المناسبة',
          'استعمال تقنيات العلاج الطبيعي والتمارين',
          'الوقاية من الاضطرابات العضلية والمفصلية',
          'المساهمة في استرجاع القدرات البدنية'
        ],
        admissionRequirements: [
          'المستوى المطلوب: حاصل(ة) على شهادة البكالوريا',
          'دراسة ملف الترشيح'
        ]
      },
      {
        id: 'reeducation-medicale',
        name: 'الترويض الطبي العلاجي',
        icon: Activity,
        image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
        objectives: [
          'تنفيذ بروتوكولات إعادة التأهيل الحركي والوظيفي',
          'العلاج بالتدليك الطبي والحركات العلاجية',
          'مواكبة الإصابات الرياضية والكسور واضطرابات العمود الفقري',
          'إعادة التوازن الحركي والتنسيق العضلي العصبي',
          'المتابعة السريرية الدقيقة لحالات ما بعد الجراحة'
        ],
        admissionRequirements: [
          'المستوى المطلوب: حاصل(ة) على شهادة البكالوريا',
          'دراسة ملف الترشيح'
        ]
      }
    ]
  },
  {
    level: 'تقني',
    levelCode: 'technicien',
    minRequirement: 'مستوى البكالوريا',
    duration: 'سنتان (2)',
    description: 'تأهيل تقني تطبيقي للمشاركة الفعالة في تقديم العلاجات والمهام السريرية المساندة.',
    badgeClass: 'bg-primary-blue text-white',
    borderClass: 'border-primary-blue',
    specialties: [
      {
        id: 'infirmier-auxiliaire',
        name: 'ممرض(ة) مساعد',
        icon: Activity,
        image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
        objectives: [
          'تقديم العلاجات الأساسية والرعاية اليومية للمرضى',
          'مراقبة المرضى في الأنشطة اليومية',
          'المساهمة في مراقبة الحالة الصحية للمرضى',
          'مساعدة الممرضين والأطر الطبية',
          'تطبيق قواعد النظافة والسلامة الصحية',
          'تطوير مهارات التواصل والعلاقة الإنسانية مع المرضى',
          'المشاركة في تنظيم خدمات الرعاية الصحية'
        ],
        admissionRequirements: [
          'المستوى المطلوب: البكالوريا (أو مستوى البكالوريا)',
          'دراسة ملف الترشيح',
          'مقابلة تحفيزية (إذا لزم الأمر)'
        ]
      }
    ]
  },
  {
    level: 'التأهيل',
    levelCode: 'qualification',
    minRequirement: 'مستوى الثالثة إعدادي كاملة فما فوق (أو مستوى البكالوريا / دبلوم مساعد)',
    duration: 'سنة تكوينية واحدة',
    description: 'تكوين تطبيقي مباشر للعناية التمريضية والراحة اليومية للمرضى بمختلف المؤسسات الصحية.',
    badgeClass: 'bg-amber-600 text-white',
    borderClass: 'border-amber-600',
    specialties: [
      {
        id: 'aide-soignant',
        name: 'مساعدة(ة) في التمريض',
        icon: HeartHandshake,
        image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=800&q=80',
        objectives: [
          'تقديم الرعاية الأساسية والعناية اليومية للمرضى',
          'مراقبة المرضى في الأنشطة اليومية',
          'المساهمة في مراقبة الحالة الصحية العامة للمرضى',
          'مساعدة الممرضين والأطر الطبية',
          'تطبيق قواعد النظافة والسلامة الصحية',
          'تطوير مهارات التواصل والعلاقة الإنسانية مع المرضى',
          'المشاركة في تنظيم خدمات الرعاية الصحية'
        ],
        admissionRequirements: [
          'المستوى المطلوب: مستوى البكالوريا أو دبلوم مساعد(ة) التمريض (أو الثالثة إعدادي كاملة فما فوق)',
          'دراسة ملف الترشيح',
          'مقابلة تحفيزية (إذا لزم الأمر)'
        ]
      }
    ]
  }
];

export default function SpecialitesPage({ onOpenInfoModal }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Active selected level tab: 'all' or specific level name
  const [selectedLevel, setSelectedLevel] = useState('all');

  useEffect(() => {
    const levelFromUrl = searchParams.get('level');
    if (levelFromUrl && HIERARCHY_DATA.some(h => h.level === levelFromUrl)) {
      setSelectedLevel(levelFromUrl);
    }
  }, [searchParams]);

  const handleLevelSelect = (lvl) => {
    setSelectedLevel(lvl);
  };

  const handleRegister = (level, specialtyName) => {
    navigate(`/inscription?level=${encodeURIComponent(level)}&specialty=${encodeURIComponent(specialtyName)}`);
  };

  const displayedLevels = selectedLevel === 'all' 
    ? HIERARCHY_DATA 
    : HIERARCHY_DATA.filter(h => h.level === selectedLevel);

  return (
    <div className="min-h-screen bg-slate-50 text-dark-text py-10 space-y-12">
      
      {/* ========================================================
          1. HEADER BANNER - OFFICIAL INSTITUTE TRAINING TITLE
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-5">
          
          <div className="inline-flex items-center gap-2 bg-light-blue text-dark-blue px-4 py-1.5 rounded-full text-xs font-bold border border-blue-200 shadow-sm">
            <Sparkles className="w-4 h-4 text-accent-red" />
            <span>المعهد الإفريقي للتكوين الشبه طبي الخاص - سيدي سليمان</span>
          </div>

          <div className="space-y-2 max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-dark-blue tracking-tight">
              التكوين الأساسي بالمعهد
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
              اختر أحد مستويات التكوين الثلاثة المعتمدة بالمعهد، واكتشف الشعب التمريضية والشبه طبية، ثم اضغط على 
              <span className="text-accent-red font-bold"> "سجل الآن" </span> 
              للانتقال التلقائي إلى استمارة الترشيح.
            </p>
          </div>

          {/* Slogan */}
          <div className="inline-block bg-slate-50 px-6 py-2.5 rounded-2xl border border-slate-200">
            <span className="text-xs sm:text-sm font-bold text-dark-blue">
              "تكوين متكامل للاندماج في مهن الصحة... دبلومات معتمدة تفتح آفاق التشغيل بالمغرب وأوروبا"
            </span>
          </div>
        </div>
      </section>


      {/* ========================================================
          2. LEVEL SELECTION TABS (EXACTLY 3 LEVELS)
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          
          <div className="text-center sm:text-right">
            <h2 className="text-xl font-extrabold text-dark-blue flex items-center gap-2 justify-center sm:justify-start">
              <GraduationCap className="w-5 h-5 text-accent-red" />
              <span>مستويات التكوين الثلاثة المعتمدة (3 أسلاك)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              انقر على أي مستوى لعرض الشعب التابعة له حصرياً أو تصفح كافة التخصصات:
            </p>
          </div>

          {/* Level Filter Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => handleLevelSelect('all')}
              className={`p-4 rounded-2xl text-xs sm:text-sm font-bold transition-all border text-center flex flex-col items-center justify-center gap-1 ${
                selectedLevel === 'all'
                  ? 'bg-dark-blue text-white border-dark-blue shadow-md'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>جميع المستويات</span>
              <span className="text-[10px] opacity-80">(6 تخصصات معتمدة)</span>
            </button>

            {HIERARCHY_DATA.map((lvl, index) => (
              <button
                key={lvl.level}
                type="button"
                onClick={() => handleLevelSelect(lvl.level)}
                className={`p-4 rounded-2xl text-xs sm:text-sm font-bold transition-all border text-center flex flex-col items-center justify-center gap-1 ${
                  selectedLevel === lvl.level
                    ? `${lvl.badgeClass} border-transparent shadow-md`
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>{index + 1}. {lvl.level}</span>
                <span className="text-[10px] opacity-80">
                  {lvl.specialties.length} {lvl.specialties.length > 1 ? 'شعب' : 'شعبة'} • {lvl.duration}
                </span>
              </button>
            ))}
          </div>

        </div>
      </section>


      {/* ========================================================
          3. SPECIALTIES PRESENTATION BY LEVEL
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {displayedLevels.map((lvlGroup) => (
          <div key={lvlGroup.level} className="space-y-6">
            
            {/* Level Group Header */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${lvlGroup.badgeClass}`}>
                    سلك {lvlGroup.level}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    مدة التكوين: {lvlGroup.duration}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-dark-blue">
                  الشعب المعتمدة في سلك: {lvlGroup.level}
                </h3>
                <p className="text-xs text-slate-600">
                  {lvlGroup.description}
                </p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-700 font-medium">
                <span className="text-slate-500 block text-[10px]">المستوى المطلوب للولوج:</span>
                <strong className="text-dark-blue">{lvlGroup.minRequirement}</strong>
              </div>
            </div>

            {/* Specialties Cards Grid belonging to this Level */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {lvlGroup.specialties.map((spec) => {
                const IconComp = spec.icon;

                return (
                  <div
                    key={spec.id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Image & Header */}
                      <div className="relative h-56 overflow-hidden">
                        <img
                          src={spec.image}
                          alt={spec.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-dark-blue/90 via-dark-blue/30 to-transparent" />

                        {/* Badges on Image */}
                        <div className="absolute top-4 right-4 flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-md ${lvlGroup.badgeClass}`}>
                            {lvlGroup.level}
                          </span>
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-dark-text shadow-md">
                            {lvlGroup.duration}
                          </span>
                        </div>

                        {/* Title on Image */}
                        <div className="absolute bottom-4 right-4 left-4 text-white">
                          <div className="flex items-center gap-2 mb-1 text-sky-200 text-xs font-semibold">
                            <IconComp className="w-4 h-4 text-accent-red" />
                            <span>المعهد الإفريقي للتكوين الشبه طبي</span>
                          </div>
                          <h4 className="text-xl sm:text-2xl font-black text-white">
                            {spec.name}
                          </h4>
                        </div>
                      </div>

                      {/* Content Body */}
                      <div className="p-6 space-y-6">

                        {/* أهداف التكوين */}
                        <div className="space-y-3">
                          <h5 className="font-extrabold text-dark-blue text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
                            <CheckCircle2 className="w-4 h-4 text-accent-red" />
                            <span>أهداف التكوين</span>
                          </h5>
                          <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                            {spec.objectives.map((obj, i) => (
                              <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-accent-red mt-2 flex-shrink-0" />
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* شروط القبول */}
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                          <h5 className="font-bold text-dark-text text-xs flex items-center gap-2">
                            <GraduationCap className="w-4 h-4 text-primary-blue" />
                            <span className="text-accent-red">شروط القبول</span>
                          </h5>
                          <ul className="space-y-1 text-xs text-slate-700">
                            {spec.admissionRequirements.map((req, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                                <span className={i === 0 ? 'font-bold text-dark-text' : ''}>
                                  {req}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                      </div>
                    </div>

                    {/* Card Footer: Action Buttons (NO PRICES) */}
                    <div className="p-6 pt-0 border-t border-slate-100 mt-2 bg-slate-50/50 flex flex-col sm:flex-row items-center gap-3">
                      {/* Primary Action Button: "سجل الآن" / "التسجيل" */}
                      <button
                        type="button"
                        onClick={() => handleRegister(lvlGroup.level, spec.name)}
                        className="w-full sm:flex-1 py-3 px-5 bg-accent-red hover:bg-red-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all text-center flex items-center justify-center gap-2"
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span>سجل الآن في هذا التخصص</span>
                      </button>

                      {/* Secondary Info Button */}
                      <button
                        type="button"
                        onClick={onOpenInfoModal}
                        className="w-full sm:w-auto py-3 px-4 bg-white hover:bg-light-blue text-primary-blue border border-primary-blue/30 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5"
                      >
                        <HelpCircle className="w-4 h-4" />
                        <span>طلب معلومات</span>
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        ))}
      </section>


      {/* ========================================================
          4. CAMPUS INFO & FAST CONTACT
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-slate-700">
            
            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <MapPin className="w-6 h-6 text-accent-red flex-shrink-0" />
              <div>
                <strong className="block text-dark-blue font-bold mb-0.5">مقر المعهد:</strong>
                <span>المجمع الطبي الدولي، تجزئة أكدال، القطاع 4، سيدي سليمان</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100" dir="ltr">
              <Phone className="w-6 h-6 text-primary-blue flex-shrink-0" />
              <div className="text-left">
                <strong className="block text-dark-blue font-bold mb-0.5">الهاتف وواتساب:</strong>
                <a href="tel:0701015938" className="hover:underline font-semibold">07.01.01.59.38 / 39</a>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100" dir="ltr">
              <Mail className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div className="text-left">
                <strong className="block text-dark-blue font-bold mb-0.5">البريد الإلكتروني:</strong>
                <a href="mailto:contact@iafpp.ac.ma" className="hover:underline">contact@iafpp.ac.ma</a>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
