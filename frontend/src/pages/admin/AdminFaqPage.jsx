import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, Check, X, Save, HelpCircle, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export default function AdminFaqPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    category: 'عام',
    order: 0,
    active: true
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/faqs?activeOnly=false');
      if (res.data.success) {
        setFaqs(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching FAQs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      question: '',
      answer: '',
      category: 'عام',
      order: faqs.length + 1,
      active: true
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (faq) => {
    setEditingId(faq._id);
    setFormData({
      question: faq.question || '',
      answer: faq.answer || '',
      category: faq.category || 'عام',
      order: faq.order || 0,
      active: faq.active !== undefined ? faq.active : true
    });
    setModalOpen(true);
  };

  const handleToggleActive = async (faq) => {
    try {
      await api.put(`/faqs/${faq._id}`, { active: !faq.active });
      fetchFaqs();
    } catch (err) {
      console.error('Error toggling active status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;
    try {
      const res = await api.delete(`/faqs/${id}`);
      if (res.data.success) {
        setMsg({ type: 'success', text: 'تم حذف السؤال بنجاح.' });
        fetchFaqs();
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'تعذر حذف السؤال.' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    try {
      if (editingId) {
        const res = await api.put(`/faqs/${editingId}`, formData);
        if (res.data.success) {
          setMsg({ type: 'success', text: 'تم تعديل السؤال بنجاح.' });
          setModalOpen(false);
          fetchFaqs();
        }
      } else {
        const res = await api.post('/faqs', formData);
        if (res.data.success) {
          setMsg({ type: 'success', text: 'تمت إضافة السؤال بنجاح.' });
          setModalOpen(false);
          fetchFaqs();
        }
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'تعذر حفظ السؤال.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">إدارة الأسئلة الشائعة (FAQ)</h2>
          <p className="text-xs text-slate-500">إضافة وتعديل الأسئلة والأجوبة المعروضة للزوار</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-medical-700 hover:bg-medical-800 text-white rounded-xl text-xs font-bold shadow transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة سؤال جديد</span>
        </button>
      </div>

      {msg.text && (
        <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 ${
          msg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {msg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* FAQs List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-4 font-bold">السؤال</th>
                <th className="p-4 font-bold">القسم</th>
                <th className="p-4 font-bold">الحالة</th>
                <th className="p-4 font-bold text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-400">
                    جاري تحميل الأسئلة...
                  </td>
                </tr>
              ) : faqs.length > 0 ? (
                faqs.map((f) => (
                  <tr key={f._id} className="hover:bg-slate-50">
                    <td className="p-4 max-w-md">
                      <span className="font-bold text-slate-800 block text-sm">{f.question}</span>
                      <p className="text-slate-500 line-clamp-2 mt-1 text-xs">{f.answer}</p>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg font-bold">
                        {f.category}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleActive(f)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                          f.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {f.active ? 'ظاهر' : 'مخفي'}
                      </button>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(f)}
                          className="p-1.5 text-slate-600 hover:text-medical-600 hover:bg-medical-50 rounded-lg"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(f._id)}
                          className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-400">
                    لا توجد أسئلة حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-100 text-right">
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <h3 className="font-bold text-base">{editingId ? 'تعديل السؤال' : 'إضافة سؤال جديد'}</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">السؤال *</label>
                <input
                  type="text"
                  required
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  placeholder="مثال: ما هي شروط القبول والتسجيل؟"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الإجابة الكاملة *</label>
                <textarea
                  rows="4"
                  required
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none"
                  placeholder="اكتب الإجابة المفصلة هنا..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التصنيف</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                    placeholder="التخصصات، الأسعار، القبول..."
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                      className="w-4 h-4 text-medical-600 rounded"
                    />
                    <span className="font-bold text-slate-700">تفعيل السؤال</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-bold rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-medical-700 hover:bg-medical-800 text-white font-bold rounded-xl flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'جاري الحفظ...' : 'حفظ السؤال'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

