import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, Check, X, Save, Star, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    studentName: '',
    specialty: '',
    year: 'خريج دفعة 2024',
    content: '',
    rating: 5,
    avatar: '',
    active: true
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const res = await api.get('/testimonials?activeOnly=false');
      if (res.data.success) {
        setTestimonials(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching testimonials:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      studentName: '',
      specialty: 'ممرض(ة) متعدد(ة) التخصصات',
      year: 'خريج دفعة 2025',
      content: '',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1594824813593-36cb3a79d499?auto=format&fit=crop&w=200&q=80',
      active: true
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      studentName: item.studentName || '',
      specialty: item.specialty || '',
      year: item.year || '',
      content: item.content || '',
      rating: item.rating || 5,
      avatar: item.avatar || '',
      active: item.active !== undefined ? item.active : true
    });
    setModalOpen(true);
  };

  const handleToggleActive = async (item) => {
    try {
      await api.put(`/testimonials/${item._id}`, { active: !item.active });
      fetchTestimonials();
    } catch (err) {
      console.error('Error toggling active status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الرأي؟')) return;
    try {
      const res = await api.delete(`/testimonials/${id}`);
      if (res.data.success) {
        setMsg({ type: 'success', text: 'تم حذف الرأي بنجاح.' });
        fetchTestimonials();
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'تعذر حذف الرأي.' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    try {
      if (editingId) {
        const res = await api.put(`/testimonials/${editingId}`, formData);
        if (res.data.success) {
          setMsg({ type: 'success', text: 'تم تعديل الرأي بنجاح.' });
          setModalOpen(false);
          fetchTestimonials();
        }
      } else {
        const res = await api.post('/testimonials', formData);
        if (res.data.success) {
          setMsg({ type: 'success', text: 'تمت إضافة رأي الطالب بنجاح.' });
          setModalOpen(false);
          fetchTestimonials();
        }
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'تعذر حفظ الرأي.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">إدارة آراء وتجارب الخريجين</h2>
          <p className="text-xs text-slate-500">إضافة وتعديل شهادات وقصص نجاح خريجي المعهد</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-medical-700 hover:bg-medical-800 text-white rounded-xl text-xs font-bold shadow transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة رأي جديد</span>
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

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="col-span-3 text-center py-10 text-slate-400 text-xs">جاري تحميل الآراء...</p>
        ) : testimonials.length > 0 ? (
          testimonials.map((t) => (
            <div key={t._id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(t.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <button
                    onClick={() => handleToggleActive(t)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      t.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {t.active ? 'نشط' : 'معطل'}
                  </button>
                </div>

                <p className="text-slate-600 leading-relaxed italic">
                  "{t.content}"
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src={t.avatar || 'https://images.unsplash.com/photo-1594824813593-36cb3a79d499?auto=format&fit=crop&w=150&q=80'}
                    alt={t.studentName}
                    className="w-9 h-9 rounded-full object-cover border"
                  />
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs">{t.studentName}</h5>
                    <span className="text-[10px] text-medical-700 block font-medium">{t.specialty}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(t)}
                    className="p-1.5 text-slate-600 hover:text-medical-600 rounded-lg"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(t._id)}
                    className="p-1.5 text-slate-600 hover:text-rose-600 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-3 text-center py-10 text-slate-400 text-xs">لا توجد آراء مسجلة حالياً.</p>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100 text-right">
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <h3 className="font-bold text-base">{editingId ? 'تعديل رأي الطالب' : 'إضافة رأي طالب جديد'}</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">اسم الطالب(ة) *</label>
                <input
                  type="text"
                  required
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  placeholder="مثال: يوسف العلمي"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التخصص *</label>
                  <input
                    type="text"
                    required
                    value={formData.specialty}
                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الدفعة</label>
                  <input
                    type="text"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                    placeholder="دفعة 2024"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">نص الرأي أو التجربة *</label>
                <textarea
                  rows="3"
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">رابط صورة الطالب (Avatar URL)</label>
                <input
                  type="text"
                  value={formData.avatar}
                  onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-left"
                  dir="ltr"
                />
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
                  <span>{saving ? 'جاري الحفظ...' : 'حفظ الرأي'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

