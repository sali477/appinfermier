import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Clock, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare, 
  ExternalLink 
} from 'lucide-react';
import api from '../services/api';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.message) {
      setError('يرجى ملء جميع الحقول الإلزامية: الاسم، الهاتف، والرسالة.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/contact', formData);
      if (res.data.success) {
        setSuccess(true);
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر إرسال الرسالة. يرجى المحاولة لاحقاً أو الاتصال المباشر.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 lg:space-y-16 py-8">
      
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-medical-950 via-institute-purple to-slate-950 text-white py-14 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] opacity-20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1 rounded-full text-xs font-semibold text-sky-200 border border-white/10">
            <MessageSquare className="w-4 h-4" />
            <span>نحن في الاستماع دائماً</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            اتصل بنا
          </h1>
          <p className="text-slate-300 max-w-xl mx-auto text-xs sm:text-sm">
            فريق إدارة المعهد الإفريقي يرحب بكم في أي وقت للإجابة عن أسئلتكم ومساعدتكم في اختيار المسار الأنسب لطموحاتكم.
          </p>
        </div>
      </section>

      {/* Main Content: Info & Form */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Contact Details (Col 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
              <h3 className="text-xl font-bold text-slate-900 pb-3 border-b border-slate-100">
                بيانات التواصل الرسمية
              </h3>

              <div className="space-y-4 text-sm">
                
                {/* Address */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-accent-red flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">العنوان:</span>
                    <strong className="text-slate-800 text-sm font-semibold leading-relaxed">
                      المجمع الطبي الدولي، تجزئة أكادال، القطاع 4، سيدي سليمان
                    </strong>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-medical-700 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">الهاتف:</span>
                    <a href="tel:0701015938" className="text-slate-800 text-sm font-bold hover:text-medical-600 block" dir="ltr">
                      07.01.01.59.38 / 39
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">البريد الإلكتروني:</span>
                    <a href="mailto:contact@iafpp.ac.ma" className="text-slate-800 text-sm font-bold hover:text-medical-600 block" dir="ltr">
                      contact@iafpp.ac.ma
                    </a>
                  </div>
                </div>

                {/* Website */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-institute-purple flex items-center justify-center flex-shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">الموقع الإلكتروني:</span>
                    <span className="text-slate-800 text-sm font-bold block" dir="ltr">
                      www.iafpp.ac.ma
                    </span>
                  </div>
                </div>

                {/* Opening Hours */}
                <div className="flex items-start gap-3.5 pt-3 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-medium block">أوقات العمل واستقبال الزوار:</span>
                    <p className="text-xs text-slate-700 font-semibold mt-0.5">
                      الإثنين إلى الجمعة: 08:30 - 18:30
                    </p>
                    <p className="text-xs text-slate-700 font-semibold">
                      السبت: 09:00 - 14:00
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Google Map Mockup / Location Card */}
            <div className="bg-slate-900 text-white p-6 rounded-3xl space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-400">موقع المعهد</span>
                <span className="text-[11px] text-slate-400">سيدي سليمان</span>
              </div>
              <p className="text-xs text-slate-300">
                داخل المجمع الطبي الدولي بأكدال سيدي سليمان، بالقرب من المصحات والمرافق الطبية الرئيسية.
              </p>
              <a
                href="https://maps.google.com/?q=Sidi+Slimane+Morocco"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs font-bold text-sky-300 hover:text-white pt-2"
              >
                <span>فتح على خرائط Google</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>

          {/* Contact Form (Col 7) */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-2">أرسل لنا رسالة مباشرة</h3>
            <p className="text-xs text-slate-500 mb-6">يسعدنا تلقي استفساراتكم واقتراحاتكم وسنقوم بالرد في أقرب وقت</p>

            {success ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h4 className="text-xl font-bold text-slate-900">تم إرسال رسالتك بنجاح!</h4>
                <p className="text-slate-600 text-sm max-w-sm mx-auto">
                  شكراً لتواصلكم معنا. سيقوم طاقمنا الإداري بمراجعة رسالتكم والرد عليها في أقرب وقت.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="mt-4 px-6 py-2.5 bg-medical-700 text-white rounded-xl text-xs font-bold"
                >
                  إرسال رسالة أخرى
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">الاسم الكامل *</label>
                    <input
                      type="text"
                      required
                      placeholder="الاسم الكامل"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">رقم الهاتف *</label>
                    <input
                      type="tel"
                      required
                      placeholder="06XXXXXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-left"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">البريد الإلكتروني (اختياري)</label>
                    <input
                      type="email"
                      placeholder="nom@exemple.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white text-left"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">الموضوع</label>
                    <input
                      type="text"
                      placeholder="استفسار، تسجيل، شراكة..."
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">نص الرسالة *</label>
                  <textarea
                    rows="4"
                    required
                    placeholder="اكتب رسالتك أو استفسارك هنا..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-medical-700 hover:bg-medical-800 text-white font-bold rounded-xl shadow-md transition-all text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>جاري الإرسال...</span>
                  ) : (
                    <>
                      <span>إرسال الرسالة الآن</span>
                      <Send className="w-4 h-4 rotate-180" />
                    </>
                  )}
                </button>
              </form>
            )}

          </div>

        </div>
      </div>

    </div>
  );
}

