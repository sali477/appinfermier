import React, { useState } from 'react';
import { X, Send, CheckCircle2, Phone, Mail, User, BookOpen, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function InfoRequestModal({ isOpen, onClose, preselectedTraining = '' }) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    training: preselectedTraining || 'ممرض(ة) متعدد(ة) التخصصات',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone) {
      setError('يرجى كتابة الاسم ورقم الهاتف.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let trainingLevel = 'تقني متخصص';
      if (formData.training === 'مساعدة(ة) في التمريض') {
        trainingLevel = 'التأهيل';
      } else if (formData.training === 'ممرض(ة) مساعد') {
        trainingLevel = 'تقني';
      }

      await api.post('/registrations', {
        ...formData,
        trainingLevel,
        specialty: formData.training,
        type: 'info_request'
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر إرسال الطلب. يرجى المحاولة لاحقاً.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetAndClose = () => {
    setSuccess(false);
    setError('');
    setFormData({
      fullName: '',
      phone: '',
      email: '',
      training: 'ممرض(ة) متعدد(ة) التخصصات',
      message: ''
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-slate-100 transform transition-all text-right">
        {/* Header */}
        <div className="bg-gradient-to-r from-medical-700 to-institute-purple text-white p-6 relative">
          <button
            onClick={handleResetAndClose}
            className="absolute left-4 top-4 p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold">طلب المزيد من المعلومات</h3>
              <p className="text-sky-200 text-xs mt-0.5">تواصل مع المستشار البيداغوجي للمعهد الإفريقي</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {success ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-bold text-slate-900">تم إرسال طلبك بنجاح!</h4>
              <p className="text-slate-600 text-sm max-w-sm mx-auto leading-relaxed">
                سنتواصل معك في أقرب وقت للإجابة على كافة استفساراتكم ومواكبتكم في خطوات التسجيل.
              </p>
              <button
                onClick={handleResetAndClose}
                className="mt-4 px-6 py-2.5 bg-medical-700 hover:bg-medical-800 text-white rounded-xl text-sm font-bold shadow-md transition-colors"
              >
                إغلاق النافذة
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل *</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="مثال: ياسمين الإدريسي"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white transition-all"
                  />
                  <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف *</label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      placeholder="06XXXXXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white transition-all text-left"
                      dir="ltr"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني (اختياري)</label>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="nom@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pr-10 pl-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white transition-all text-left"
                      dir="ltr"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">التخصص المرغوب</label>
                <select
                  value={formData.training}
                  onChange={(e) => setFormData({ ...formData, training: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white transition-all"
                >
                  <option value="ممرض(ة) متعدد(ة) التخصصات">ممرض(ة) متعدد(ة) التخصصات (تقني متخصص)</option>
                  <option value="ممرضة توليد (القابلة)">ممرضة توليد (القابلة) (تقني متخصص)</option>
                  <option value="أخصائي(ة) الترويض الطبي">أخصائي(ة) الترويض الطبي (تقني متخصص)</option>
                  <option value="الترويض الطبي العلاجي">الترويض الطبي العلاجي (تقني متخصص)</option>
                  <option value="ممرض(ة) مساعد">ممرض(ة) مساعد (تقني)</option>
                  <option value="مساعدة(ة) في التمريض">مساعدة(ة) في التمريض (التأهيل)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">رسالتك أو استفسارك</label>
                <textarea
                  rows="3"
                  placeholder="اكتب أي تساؤل حول شروط القبول، التداريب، أو إمكانية الأداء بالأقساط..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white transition-all resize-none"
                ></textarea>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-medical-600 to-medical-700 hover:from-medical-700 hover:to-medical-800 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <span>جاري الإرسال...</span>
                  ) : (
                    <>
                      <span>إرسال الطلب</span>
                      <Send className="w-3.5 h-3.5 rotate-180" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

