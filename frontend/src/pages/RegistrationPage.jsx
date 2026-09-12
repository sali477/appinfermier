import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  GraduationCap, 
  User, 
  Phone, 
  Mail, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  MapPin,
  Sparkles,
  BookOpen
} from 'lucide-react';
import api from '../services/api';

// The 3 official training levels and their exact specialties
export const LEVEL_SPECIALTIES_MAP = {
  'تقني متخصص': [
    'ممرض(ة) متعدد(ة) التخصصات',
    'ممرضة توليد (القابلة)',
    'أخصائي(ة) الترويض الطبي',
    'الترويض الطبي العلاجي'
  ],
  'تقني': [
    'ممرض(ة) مساعد'
  ],
  'التأهيل': [
    'مساعدة(ة) في التمريض'
  ]
};

export default function RegistrationPage() {
  const [searchParams] = useSearchParams();
  const prefilledLevel = searchParams.get('level') || '';
  const prefilledSpecialty = searchParams.get('specialty') || searchParams.get('training') || '';

  // Determine initial level
  const initialLevel = prefilledLevel && LEVEL_SPECIALTIES_MAP[prefilledLevel] 
    ? prefilledLevel 
    : Object.keys(LEVEL_SPECIALTIES_MAP).find(lvl => 
        LEVEL_SPECIALTIES_MAP[lvl].some(spec => spec === prefilledSpecialty || spec.includes(prefilledSpecialty))
      ) || 'تقني متخصص';

  // Determine initial specialty
  const availableInitialSpecs = LEVEL_SPECIALTIES_MAP[initialLevel];
  const initialSpecialty = availableInitialSpecs.find(s => s === prefilledSpecialty || s.includes(prefilledSpecialty)) 
    || availableInitialSpecs[0];

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    trainingLevel: initialLevel,
    specialty: initialSpecialty,
    educationLevel: 'حاصل على شهادة البكالوريا',
    message: '',
    preferredContactMethod: 'الهاتف'
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Handle Level Change
  const handleLevelChange = (newLevel) => {
    const specs = LEVEL_SPECIALTIES_MAP[newLevel] || [];
    setFormData(prev => ({
      ...prev,
      trainingLevel: newLevel,
      specialty: specs[0] || ''
    }));
  };

  // If search params change after mount
  useEffect(() => {
    if (prefilledLevel && LEVEL_SPECIALTIES_MAP[prefilledLevel]) {
      const specs = LEVEL_SPECIALTIES_MAP[prefilledLevel];
      const match = specs.find(s => s === prefilledSpecialty) || specs[0];
      setFormData(prev => ({
        ...prev,
        trainingLevel: prefilledLevel,
        specialty: match
      }));
    } else if (prefilledSpecialty) {
      const foundLevel = Object.keys(LEVEL_SPECIALTIES_MAP).find(lvl => 
        LEVEL_SPECIALTIES_MAP[lvl].some(spec => spec === prefilledSpecialty || spec.includes(prefilledSpecialty))
      );
      if (foundLevel) {
        setFormData(prev => ({
          ...prev,
          trainingLevel: foundLevel,
          specialty: prefilledSpecialty
        }));
      }
    }
  }, [prefilledLevel, prefilledSpecialty]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      setError('يرجى إدخال الاسم الكامل.');
      return;
    }
    if (!formData.email.trim()) {
      setError('يرجى إدخال البريد الإلكتروني للمترشح.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError('يرجى إدخال بريد إلكتروني صحيح (مثال: exemple@domaine.com).');
      return;
    }
    if (!formData.phone.trim()) {
      setError('يرجى إدخال رقم الهاتف.');
      return;
    }
    if (!formData.specialty) {
      setError('يرجى اختيار التخصص المطلوب.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/registrations', {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email ? formData.email.trim() : '',
        trainingLevel: formData.trainingLevel,
        specialty: formData.specialty,
        training: formData.specialty,
        educationLevel: formData.educationLevel,
        message: formData.message ? formData.message.trim() : '',
        preferredContactMethod: formData.preferredContactMethod,
        type: 'registration'
      });

      if (res.data.success) {
        setSuccess(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر إرسال طلب التسجيل. يرجى المحاولة لاحقاً أو الاتصال بالمعهد.');
    } finally {
      setLoading(false);
    }
  };

  const currentSpecialties = LEVEL_SPECIALTIES_MAP[formData.trainingLevel] || [];

  return (
    <div className="space-y-12 py-8 bg-slate-50 min-h-screen text-dark-text">
      
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-dark-blue via-primary-blue to-dark-blue text-white py-14 sm:py-16 relative overflow-hidden border-b-4 border-accent-red">
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2.5 bg-white/10 px-4 py-1.5 rounded-full text-xs font-bold text-blue-100 border border-white/20 shadow-sm">
            <img 
              src="/logo-official.png" 
              alt="شعار المعهد" 
              className="w-7 h-7 object-contain rounded-full bg-white p-0.5 shadow-xs" 
            />
            <span>المعهد الإفريقي للتكوين الشبه طبي الخاص - سيدي سليمان</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            استمارة الترشيح والتسجيل الأولي
          </h1>
          <p className="text-blue-100 max-w-xl mx-auto text-xs sm:text-sm">
            املأ الاستمارة أدناه لحجز مقعدك وتحديد موعد المقابلة التوجيهية مع الإدارة البيداغوجية للمعهد.
          </p>
        </div>
      </section>

      {/* Main Registration Layout */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Form Container (Col 8) */}
          <div className="lg:col-span-8 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
            {success ? (
              <div className="py-12 text-center space-y-5">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900">
                  تم إرسال طلبك بنجاح. سنتواصل معك في أقرب وقت.
                </h3>
                <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
                  شكراً لثقتكم في المعهد الإفريقي للتكوين الشبه طبي الخاص. سيقوم مسؤول التوجيه بالاتصال بكم عبر {formData.preferredContactMethod} لتأكيد رغبتكم وتحديد موعد المقابلة التوجيهية.
                </p>
                <div className="pt-4 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSuccess(false);
                      setFormData({
                        fullName: '',
                        email: '',
                        phone: '',
                        trainingLevel: 'تقني متخصص',
                        specialty: LEVEL_SPECIALTIES_MAP['تقني متخصص'][0],
                        educationLevel: 'حاصل على شهادة البكالوريا',
                        message: '',
                        preferredContactMethod: 'الهاتف'
                      });
                    }}
                    className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
                  >
                    تسجيل طلب آخر
                  </button>
                  <Link
                    to="/"
                    className="px-6 py-2.5 bg-primary-blue hover:bg-dark-blue text-white rounded-xl text-xs font-bold shadow"
                  >
                    العودة للرئيسية
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-dark-blue">بيانات الترشيح والتسجيل الأولي</h3>
                  <p className="text-xs text-slate-500 mt-1">يرجى التأكد من صحة رقم الهاتف لتسهيل التواصل معكم</p>
                </div>

                {error && (
                  <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* 1. اختيار مستوى التكوين والتخصص */}
                <div className="bg-light-blue/50 p-4 sm:p-5 rounded-2xl border border-blue-100 space-y-4">
                  <div className="flex items-center gap-2 text-dark-blue font-bold text-xs sm:text-sm">
                    <Sparkles className="w-4 h-4 text-accent-red" />
                    <span>سلك التكوين والشعبة المطلوبة بالمعهد</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* مستوى التكوين (Niveau de formation) */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">مستوى التكوين (السلك) *</label>
                      <select
                        value={formData.trainingLevel}
                        onChange={(e) => handleLevelChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-dark-blue focus:outline-none focus:ring-2 focus:ring-primary-blue"
                      >
                        <option value="تقني متخصص">1. تقني متخصص (Technicien Spécialisé)</option>
                        <option value="تقني">2. تقني (Technicien)</option>
                        <option value="التأهيل">3. التأهيل (Qualification)</option>
                      </select>
                    </div>

                    {/* الشعبة / التخصص (Spécialité) */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">الشعبة / التخصص المطلوب *</label>
                      <select
                        value={formData.specialty}
                        onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-dark-text focus:outline-none focus:ring-2 focus:ring-primary-blue"
                      >
                        {currentSpecialties.map((spec) => (
                          <option key={spec} value={spec}>
                            {spec}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. الاسم الكامل ورقم الهاتف */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">الاسم الكامل (العائلي والشخصي) *</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="الاسم الشخصي والعائلي"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">رقم الهاتف (واتساب) *</label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        placeholder="06XXXXXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white text-left"
                        dir="ltr"
                      />
                      <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
                    </div>
                  </div>
                </div>

                {/* 3. البريد الإلكتروني والمستوى الدراسي */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">البريد الإلكتروني *</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        placeholder="exemple@email.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white text-left"
                        dir="ltr"
                      />
                      <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">المستوى الدراسي الفعلي للمترشح *</label>
                    <select
                      value={formData.educationLevel}
                      onChange={(e) => setFormData({ ...formData, educationLevel: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white"
                    >
                      <option value="حاصل على شهادة البكالوريا (شعبة علمية)">حاصل على شهادة البكالوريا (شعبة علمية)</option>
                      <option value="حاصل على شهادة البكالوريا (شعبة أدبية)">حاصل على شهادة البكالوريا (شعبة أدبية)</option>
                      <option value="مستوى الثانية بكالوريا (غير حاصل عليها)">مستوى الثانية بكالوريا (غير حاصل عليها)</option>
                      <option value="مستوى الثالثة إعدادي كاملة فما فوق">مستوى الثالثة إعدادي كاملة فما فوق</option>
                      <option value="حاصل على دبلوم مساعد التمريض">حاصل على دبلوم مساعد التمريض</option>
                      <option value="حاصل على الإجازة أو دبلوم جامعي">حاصل على الإجازة أو دبلوم جامعي</option>
                    </select>
                  </div>
                </div>

                {/* 4. طريقة التواصل المفضلة */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">طريقة التواصل المفضلة *</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['الهاتف', 'الواتساب', 'البريد الإلكتروني'].map((method) => (
                      <label
                        key={method}
                        className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                          formData.preferredContactMethod === method
                            ? 'bg-light-blue border-primary-blue text-dark-blue shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="radio"
                          name="preferredContactMethod"
                          value={method}
                          checked={formData.preferredContactMethod === method}
                          onChange={(e) => setFormData({ ...formData, preferredContactMethod: e.target.value })}
                          className="hidden"
                        />
                        <span>{method}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 5. الرسالة / ملاحظات إضافية */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">ملاحظات أو استفسارات إضافية</label>
                  <textarea
                    rows="3"
                    placeholder="أي سؤال بخصوص التداريب الميدانية، مواعيد انطلاق الدراسة، السكن..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white resize-none"
                  ></textarea>
                </div>

                {/* زر الإرسال */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-accent-red hover:bg-red-700 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>جاري تسجيل الطلب في النظام...</span>
                  ) : (
                    <>
                      <span>تأكيد وإرسال طلب التسجيل</span>
                      <Send className="w-4 h-4 rotate-180" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right Sidebar: Instructions (Col 4) */}
          <div className="lg:col-span-4 space-y-6">
            
            <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl space-y-4">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 inline-block">
                خطوات بعد التسجيل الأولي
              </span>
              <h4 className="text-lg font-bold">ماذا يحدث بعد إرسال الطلب؟</h4>

              <div className="space-y-3.5 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-white/10 text-white flex items-center justify-center flex-shrink-0 font-bold">1</div>
                  <p>يتصل بكم مسؤول التوجيه بالمعهد هاتفياً أو عبر الواتساب لتأكيد الرغبة.</p>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-white/10 text-white flex items-center justify-center flex-shrink-0 font-bold">2</div>
                  <p>تحديد موعد لإجراء المقابلة الشفوية التوجيهية بمقر المعهد بسيدي سليمان.</p>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-white/10 text-white flex items-center justify-center flex-shrink-0 font-bold">3</div>
                  <p>إيداع ملف التسجيل واستلام الوصل الرسمي وبدء الموسم التكويني.</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 text-xs text-slate-400">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-accent-red flex-shrink-0" />
                  <span>المجمع الطبي الدولي، تجزئة أكدال، القطاع 4، سيدي سليمان</span>
                </p>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl text-emerald-800 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>حماية وسرية البيانات</span>
              </div>
              <p className="leading-relaxed text-[11px] text-emerald-700">
                تُعامل جميع البيانات المودعة بالسرية التامة وتُستخدم حصرياً لمعالجة ملفكم لدى إدارة المعهد الإفريقي للتكوين الشبه طبي الخاص.
              </p>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
