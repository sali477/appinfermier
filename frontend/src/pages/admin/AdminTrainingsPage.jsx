import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Eye, 
  AlertCircle, 
  DollarSign, 
  Sparkles, 
  Save, 
  Layers,
  Users 
} from 'lucide-react';
import api from '../../services/api';

export default function AdminTrainingsPage() {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const initialForm = {
    title: '',
    frenchTitle: '',
    slug: '',
    category: 'تقني متخصص',
    duration: '3 سنوات (36 شهراً)',
    level: 'حاصل على شهادة البكالوريا',
    price: 1100,
    priceUnit: 'درهم / شهرياً',
    registrationFee: 1500,
    totalPrice: 0,
    shortDescription: '',
    description: '',
    requirements: '',
    objectives: '',
    theoreticalTraining: '',
    practicalTraining: '',
    internships: '',
    careerOpportunities: '',
    certification: 'دبلوم معتمد من طرف الدولة',
    requiredDocuments: '',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80',
    featured: false,
    active: true
  };

  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    fetchTrainings();
  }, []);

  const fetchTrainings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/trainings?activeOnly=false');
      if (res.data.success) {
        setTrainings(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching trainings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setModalOpen(true);
  };

  const handleOpenEdit = (t) => {
    setEditingId(t._id);
    setFormData({
      title: t.title || '',
      frenchTitle: t.frenchTitle || '',
      slug: t.slug || '',
      category: t.category || 'تقني متخصص',
      duration: t.duration || '',
      level: t.level || '',
      price: t.price || 1000,
      priceUnit: t.priceUnit || 'درهم / شهرياً',
      registrationFee: t.registrationFee || 1500,
      totalPrice: t.totalPrice || 0,
      shortDescription: t.shortDescription || '',
      description: t.description || '',
      requirements: Array.isArray(t.requirements) ? t.requirements.join('\n') : (t.requirements || ''),
      objectives: Array.isArray(t.objectives) ? t.objectives.join('\n') : (t.objectives || ''),
      theoreticalTraining: t.theoreticalTraining || '',
      practicalTraining: t.practicalTraining || '',
      internships: t.internships || '',
      careerOpportunities: Array.isArray(t.careerOpportunities) ? t.careerOpportunities.join('\n') : (t.careerOpportunities || ''),
      certification: t.certification || '',
      requiredDocuments: Array.isArray(t.requiredDocuments) ? t.requiredDocuments.join('\n') : (t.requiredDocuments || ''),
      image: t.image || '',
      featured: Boolean(t.featured),
      active: t.active !== undefined ? Boolean(t.active) : true
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في حذف هذا التخصص نهائياً؟')) return;

    try {
      const res = await api.delete(`/trainings/${id}`);
      if (res.data.success) {
        setMsg({ type: 'success', text: 'تم حذف التخصص بنجاح.' });
        fetchTrainings();
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'تعذر حذف التخصص.' });
    }
  };

  const handleToggleActive = async (t) => {
    try {
      await api.put(`/trainings/${t._id}`, { active: !t.active });
      fetchTrainings();
    } catch (err) {
      console.error('Error toggling active status');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    try {
      if (editingId) {
        // Edit
        const res = await api.put(`/trainings/${editingId}`, formData);
        if (res.data.success) {
          setMsg({ type: 'success', text: 'تم تحديث التخصص والأسعار بنجاح في قاعدة البيانات.' });
          setModalOpen(false);
          fetchTrainings();
        }
      } else {
        // Create
        const res = await api.post('/trainings', formData);
        if (res.data.success) {
          setMsg({ type: 'success', text: 'تم إضافة التخصص الجديد بنجاح.' });
          setModalOpen(false);
          fetchTrainings();
        }
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'حدث خطأ أثناء الحفظ.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">إدارة التخصصات والأسعار</h2>
          <p className="text-xs text-slate-500">إضافة وتعديل بيانات الشعب، تكاليف الدراسة، وشروط القبول</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-medical-700 hover:bg-medical-800 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تخصص جديد</span>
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

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-4 font-bold">التخصص</th>
                <th className="p-4 font-bold">السلك</th>
                <th className="p-4 font-bold">الواجب الشهري</th>
                <th className="p-4 font-bold">رسوم التسجيل</th>
                <th className="p-4 font-bold">المدة</th>
                <th className="p-4 font-bold text-center">المسجلون (Inscrits)</th>
                <th className="p-4 font-bold">الحالة</th>
                <th className="p-4 font-bold text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trainings.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={t.image || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=100&q=80'}
                        alt={t.title}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                      />
                      <div>
                        <span className="font-bold text-slate-800 text-sm block">{t.title}</span>
                        <span className="text-[11px] text-slate-400 block" dir="ltr">{t.frenchTitle || t.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-bold rounded-lg text-[11px]">
                      {t.category}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-extrabold text-medical-700 text-sm">{t.price} {t.priceUnit || 'درهم/شهر'}</span>
                  </td>
                  <td className="p-4">
                    <span className="font-bold text-slate-700">{t.registrationFee} درهم</span>
                  </td>
                  <td className="p-4 text-slate-600 font-medium">
                    {t.duration}
                  </td>
                  <td className="p-4 text-center">
                    <Link
                      to={`/admin/users?specialty=${encodeURIComponent(t.title)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-50 hover:bg-sky-100 text-primary-blue rounded-full text-xs font-bold transition-colors"
                      title="عرض الطلبة المسجلين بهذا التخصص"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>{t.registeredCount || 0} مسجل</span>
                    </Link>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => handleToggleActive(t)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold transition-colors ${
                        t.active 
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' 
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }`}
                    >
                      {t.active ? 'مفعل (ظاهر)' : 'معطل (مخفي)'}
                    </button>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleOpenEdit(t)}
                        className="p-2 text-slate-600 hover:text-medical-600 hover:bg-medical-50 rounded-lg transition-colors"
                        title="تعديل"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(t._id)}
                        className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Edit / Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 max-h-[90vh] flex flex-col text-right">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                {editingId ? 'تعديل بيانات التخصص والأسعار' : 'إضافة تخصص جديد'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">اسم التخصص بالعربية *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الاسم بالفرنسية</label>
                  <input
                    type="text"
                    value={formData.frenchTitle}
                    onChange={(e) => setFormData({ ...formData, frenchTitle: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">السلك التكويني *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  >
                    <option value="تقني متخصص">تقني متخصص</option>
                    <option value="تقني">تقني</option>
                    <option value="التأهيل">التأهيل</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الواجب الشهري (درهم) *</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-left font-bold text-medical-700"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">رسوم التسجيل (درهم) *</label>
                  <input
                    type="number"
                    required
                    value={formData.registrationFee}
                    onChange={(e) => setFormData({ ...formData, registrationFee: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">مدة التكوين</label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="مثال: 3 سنوات (36 شهراً)"
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">المستوى الدراسي المطلوب</label>
                  <input
                    type="text"
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    placeholder="حاصل على شهادة البكالوريا"
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الوصف القصير (المعروض في البطاقة) *</label>
                <textarea
                  rows="2"
                  required
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">الوصف الكامل والمفصل *</label>
                <textarea
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">شروط القبول (سطر لكل شرط)</label>
                  <textarea
                    rows="3"
                    value={formData.requirements}
                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">أهداف التكوين (سطر لكل هدف)</label>
                  <textarea
                    rows="3"
                    value={formData.objectives}
                    onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التكوين النظري</label>
                  <textarea
                    rows="2"
                    value={formData.theoreticalTraining}
                    onChange={(e) => setFormData({ ...formData, theoreticalTraining: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التكوين التطبيقي</label>
                  <textarea
                    rows="2"
                    value={formData.practicalTraining}
                    onChange={(e) => setFormData({ ...formData, practicalTraining: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التداريب الميدانية</label>
                  <textarea
                    rows="2"
                    value={formData.internships}
                    onChange={(e) => setFormData({ ...formData, internships: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">الفرص المهنية (سطر لكل فرصة)</label>
                  <textarea
                    rows="3"
                    value={formData.careerOpportunities}
                    onChange={(e) => setFormData({ ...formData, careerOpportunities: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl resize-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">الشهادة المسلمة</label>
                  <input
                    type="text"
                    value={formData.certification}
                    onChange={(e) => setFormData({ ...formData, certification: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                  />
                  <label className="block font-bold text-slate-700 mt-2 mb-1">رابط صورة التخصص (URL)</label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border rounded-xl text-left"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-4 h-4 text-medical-600 rounded"
                  />
                  <span className="font-bold text-slate-700">تمييز التخصص في الصفحة الرئيسية</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="w-4 h-4 text-medical-600 rounded"
                  />
                  <span className="font-bold text-slate-700">تفعيل التخصص (إظهاره للزوار)</span>
                </label>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-medical-700 hover:bg-medical-800 text-white font-bold rounded-xl flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'جاري الحفظ في MongoDB...' : 'حفظ التخصص'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

