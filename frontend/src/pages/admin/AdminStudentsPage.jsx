import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Search, 
  Filter, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  RefreshCw, 
  Check, 
  X, 
  AlertCircle, 
  CreditCard, 
  Phone, 
  Mail, 
  MessageCircle, 
  UserCheck, 
  UserPlus, 
  Layers,
  Calendar,
  DollarSign,
  Tag
} from 'lucide-react';
import api from '../../services/api';

const OFFICIAL_SPECIALTIES = [
  'ممرض(ة) متعدد(ة) التخصصات',
  'ممرضة توليد (القابلة)',
  'ممرض(ة) توليد / قابلة',
  'أخصائي(ة) الترويض الطبي',
  'أخصائي(ة) الترويض الطبي والعلاج الطبيعي',
  'ممرض(ة) مساعد',
  'ممرض(ة) مساعد(ة)',
  'مساعدة(ة) في التمريض'
];

export default function AdminStudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [formationFilter, setFormationFilter] = useState('Tous');
  const [originFilter, setOriginFilter] = useState('Tous');
  const [paymentFilter, setPaymentFilter] = useState('Tous');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalStudent, setEditModalStudent] = useState(null);
  const [detailsModalStudent, setDetailsModalStudent] = useState(null);

  // Loading/feedback states
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ type: '', text: '' });

  // Form state for creation & edit
  const initialForm = {
    fullName: '',
    email: '',
    phone: '',
    formation: 'ممرض(ة) متعدد(ة) التخصصات',
    level: 'تقني متخصص',
    paymentStatus: 'Non payé',
    notes: ''
  };
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    fetchStudents();
  }, [formationFilter, originFilter, paymentFilter]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/students', {
        params: {
          search: searchTerm.trim() || undefined,
          formation: formationFilter !== 'Tous' ? formationFilter : undefined,
          origin: originFilter !== 'Tous' ? originFilter : undefined,
          paymentStatus: paymentFilter !== 'Tous' ? paymentFilter : undefined
        }
      });
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStudents();
  };

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 4000);
  };

  // Toggle or change Payment Status
  const handlePaymentChange = async (studentId, newStatus) => {
    try {
      const res = await api.put(`/students/${studentId}/payment`, { paymentStatus: newStatus });
      if (res.data.success) {
        setStudents(prev => prev.map(s => s._id === studentId ? { ...s, paymentStatus: newStatus } : s));
        if (detailsModalStudent && detailsModalStudent._id === studentId) {
          setDetailsModalStudent(prev => ({ ...prev, paymentStatus: newStatus }));
        }
        showToast('success', `تم تحديث حالة الأداء إلى: ${newStatus}`);
      }
    } catch (err) {
      console.error('Error updating payment:', err);
      showToast('error', 'تعذر تحديث حالة الأداء');
    }
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormData(initialForm);
    setCreateModalOpen(true);
  };

  // Submit Create Student (Manual creation)
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.formation) {
      alert('يرجى ملء الاسم الكامل والتخصص التكويني');
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.post('/students', formData);
      if (res.data.success) {
        showToast('success', 'تمت إضافة الطالب بنجاح');
        setCreateModalOpen(false);
        fetchStudents();
      }
    } catch (err) {
      console.error('Error creating student:', err);
      showToast('error', err.response?.data?.message || 'تعذر إضافة الطالب');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (student) => {
    setEditModalStudent(student);
    setFormData({
      fullName: student.fullName || '',
      email: student.email || '',
      phone: student.phone || '',
      formation: student.formation || 'ممرض(ة) متعدد(ة) التخصصات',
      level: student.level || 'تقني متخصص',
      paymentStatus: student.paymentStatus || 'Non payé',
      notes: student.notes || ''
    });
  };

  // Submit Edit Student
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editModalStudent) return;

    setActionLoading(true);
    try {
      const res = await api.put(`/students/${editModalStudent._id}`, formData);
      if (res.data.success) {
        setStudents(prev => prev.map(s => s._id === editModalStudent._id ? res.data.data : s));
        showToast('success', 'تم تحديث بيانات الطالب بنجاح');
        setEditModalStudent(null);
      }
    } catch (err) {
      console.error('Error updating student:', err);
      showToast('error', err.response?.data?.message || 'تعذر تحديث بيانات الطالب');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Student
  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في حذف هذا الطالب؟')) return;
    try {
      const res = await api.delete(`/students/${studentId}`);
      if (res.data.success) {
        setStudents(prev => prev.filter(s => s._id !== studentId));
        if (detailsModalStudent && detailsModalStudent._id === studentId) {
          setDetailsModalStudent(null);
        }
        showToast('success', 'تم حذف الطالب بنجاح');
      }
    } catch (err) {
      console.error('Error deleting student:', err);
      showToast('error', 'تعذر حذف الطالب');
    }
  };

  const formatWhatsAppNumber = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('0')) return `212${cleaned.substring(1)}`;
    if (cleaned.startsWith('212')) return cleaned;
    return `212${cleaned}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (e) {
      return dateString;
    }
  };

  // KPIs
  const totalStudents = students.length;
  const paidCount = students.filter(s => s.paymentStatus === 'Payé').length;
  const unpaidCount = students.filter(s => s.paymentStatus === 'Non payé').length;
  const fromAppCount = students.filter(s => s.origin === 'Inscrit via application').length;
  const manualCount = students.filter(s => s.origin === 'Ajouté par Admin').length;

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-7 h-7 text-primary-blue" />
            <span>Gestion des Étudiants (إدارة شؤون الطلبة)</span>
            <span className="text-xs font-bold text-slate-600 bg-slate-200 px-3 py-1 rounded-full">
              {totalStudents} طالب
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            إدارة كافة الطلبة بالمعهد (المسجلين عبر الموقع أو المضافين يدوياً) وتتبع حالة الأداء المالي (Payé / Non payé).
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={fetchStudents}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-primary-blue' : ''}`} />
            <span>تحديث</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-blue hover:bg-dark-blue text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un étudiant (إضافة طالب)</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast.text && (
        <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
          toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {toast.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Students */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">إجمالي الطلبة</span>
            <span className="text-2xl sm:text-3xl font-black text-dark-blue">
              {totalStudents}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold block">
              Total étudiants enregistrés
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-dark-blue flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        {/* Étudiants Payé */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">الطلبة المؤدون (Payé)</span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">
              {paidCount}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold block">
              رسوم التسجيل مسددة
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Étudiants Non Payé */}
        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">في الانتظار (Non payé)</span>
            <span className="text-2xl sm:text-3xl font-black text-rose-600">
              {unpaidCount}
            </span>
            <span className="text-[10px] text-rose-500 font-semibold block">
              رسوم التسجيل غير مسددة
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Origin Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">مصدر الطلبة (Origine)</span>
            <div className="text-xs font-bold text-slate-700 space-y-0.5">
              <div>الموقع: <span className="text-primary-blue font-black">{fromAppCount}</span></div>
              <div>يدوياً: <span className="text-purple-600 font-black">{manualCount}</span></div>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold block">
              Application vs Manuel
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          
          {/* Search */}
          <form onSubmit={handleSearch} className="lg:col-span-5 flex items-center relative">
            <input
              type="text"
              placeholder="بحث بالاسم، البريد، أو رقم الهاتف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white"
            />
            <button type="submit" className="absolute left-3 text-slate-400 hover:text-primary-blue" aria-label="بحث">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Specialty / Formation Filter */}
          <div className="lg:col-span-4">
            <select
              value={formationFilter}
              onChange={(e) => setFormationFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-blue"
            >
              <option value="Tous">جميع التخصصات والشعب</option>
              {OFFICIAL_SPECIALTIES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Origin Filter */}
          <div className="lg:col-span-3">
            <select
              value={originFilter}
              onChange={(e) => setOriginFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-blue"
            >
              <option value="Tous">المصدر: الكل (Origine: Tous)</option>
              <option value="Inscrit via application">Inscrit via application (الموقع)</option>
              <option value="Ajouté par Admin">Ajouté par Admin (إضافة يدوية)</option>
            </select>
          </div>

        </div>

        {/* Payment Status Quick Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-bold text-slate-500 ml-1">حالة الأداء (Paiement):</span>
          {[
            { label: 'Tous (الكل)', value: 'Tous' },
            { label: 'Payé (مؤدى)', value: 'Payé' },
            { label: 'Non payé (غير مؤدى)', value: 'Non payé' }
          ].map((pst) => (
            <button
              key={pst.value}
              type="button"
              onClick={() => setPaymentFilter(pst.value)}
              className={`px-3 py-1 rounded-lg font-bold transition-all text-xs ${
                paymentFilter === pst.value
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {pst.label}
            </button>
          ))}
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-4 font-bold">الطالب</th>
                <th className="p-4 font-bold">البريد الإلكتروني</th>
                <th className="p-4 font-bold">التكوين / الشعبة</th>
                <th className="p-4 font-bold">المصدر (Origine)</th>
                <th className="p-4 font-bold">حالة الأداء (Paiement)</th>
                <th className="p-4 font-bold text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-primary-blue" />
                      <span>Chargement des étudiants... (جاري التحميل)</span>
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-slate-500 space-y-2">
                    <GraduationCap className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-bold text-sm text-slate-700">Aucune donnée disponible pour le moment.</p>
                    <p className="text-xs text-slate-400">لا يوجد أي طالب مسجل يطابق معايير البحث حالياً.</p>
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const isPaid = student.paymentStatus === 'Payé';
                  const isAppOrigin = student.origin === 'Inscrit via application';

                  return (
                    <tr key={student._id} className="hover:bg-slate-50/80 transition-colors">
                      
                      {/* Name & Phone */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs uppercase shadow-xs ${
                            isAppOrigin ? 'bg-gradient-to-br from-dark-blue to-primary-blue text-white' : 'bg-gradient-to-br from-purple-600 to-indigo-700 text-white'
                          }`}>
                            {student.fullName ? student.fullName[0] : 'S'}
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-900 text-sm block">
                              {student.fullName}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-slate-500 font-mono" dir="ltr">
                                {student.phone || 'بدون هاتف'}
                              </span>
                              {student.phone && (
                                <a
                                  href={`https://wa.me/${formatWhatsAppNumber(student.phone)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-emerald-600 hover:text-emerald-700"
                                  title="مراسلة عبر واتساب"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="p-4 text-slate-600" dir="ltr">
                        {student.email ? (
                          <a href={`mailto:${student.email}`} className="text-primary-blue hover:underline font-mono text-[11px]">
                            {student.email}
                          </a>
                        ) : (
                          <span className="text-slate-300 italic">-</span>
                        )}
                      </td>

                      {/* Formation */}
                      <td className="p-4">
                        <span className="font-bold text-slate-800 block text-xs">
                          {student.formation}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {student.level || 'تقني متخصص'}
                        </span>
                      </td>

                      {/* Origin */}
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          isAppOrigin
                            ? 'bg-blue-50 text-dark-blue border-blue-200'
                            : 'bg-purple-50 text-purple-700 border-purple-200'
                        }`}>
                          <Tag className="w-3 h-3" />
                          <span>{student.origin}</span>
                        </span>
                      </td>

                      {/* Payment Status Toggle */}
                      <td className="p-4">
                        <select
                          value={student.paymentStatus || 'Non payé'}
                          onChange={(e) => handlePaymentChange(student._id, e.target.value)}
                          className={`text-xs font-black rounded-xl px-2.5 py-1 border cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary-blue ${
                            isPaid
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-rose-50 text-rose-800 border-rose-300'
                          }`}
                          title="تغيير حالة الأداء"
                        >
                          <option value="Non payé">❌ Non payé</option>
                          <option value="Payé">✅ Payé</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailsModalStudent(student)}
                            className="p-1.5 text-slate-600 hover:text-primary-blue hover:bg-sky-50 rounded-lg transition-colors"
                            title="عرض تفاصيل الطالب"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(student)}
                            className="p-1.5 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="تعديل بيانات الطالب"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(student._id)}
                            className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="حذف الطالب"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE STUDENT MODAL (Ajouter un étudiant) */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="bg-primary-blue text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-6 h-6" />
                <h3 className="font-extrabold text-lg text-white">Ajouter un étudiant (إضافة طالب جديد)</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 text-xs">
              
              <div>
                <label className="block font-bold text-slate-700 mb-1">الاسم الكامل للطالب *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: أحمد المنصوري"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1" dir="ltr">Email (البريد)</label>
                  <input
                    type="email"
                    placeholder="ahmed@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue font-mono"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1" dir="ltr">Téléphone (الهاتف)</label>
                  <input
                    type="tel"
                    placeholder="0612345678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التكوين / الشعبة *</label>
                  <select
                    value={formData.formation}
                    onChange={(e) => setFormData({ ...formData, formation: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue font-semibold"
                  >
                    {OFFICIAL_SPECIALTIES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">السلك التكويني</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  >
                    <option value="تقني متخصص">تقني متخصص</option>
                    <option value="تقني">تقني</option>
                    <option value="التأهيل">التأهيل</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">حالة الأداء المالي (Statut de paiement) *</label>
                <select
                  value={formData.paymentStatus}
                  onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue font-bold"
                >
                  <option value="Non payé">❌ Non payé (غير مسدد)</option>
                  <option value="Payé">✅ Payé (مسدد)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات إدارية (Notes)</label>
                <textarea
                  rows="2"
                  placeholder="ملاحظات حول الملف أو المنحة أو التسجيل..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-primary-blue hover:bg-dark-blue text-white font-bold rounded-xl shadow-md disabled:opacity-50"
                >
                  {actionLoading ? 'جاري الإضافة...' : 'حفظ الطالب'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* EDIT STUDENT MODAL */}
      {editModalStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="bg-dark-blue text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Edit3 className="w-5 h-5" />
                <h3 className="font-extrabold text-lg text-white">تعديل بيانات الطالب: {editModalStudent.fullName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditModalStudent(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 text-xs">
              
              <div>
                <label className="block font-bold text-slate-700 mb-1">الاسم الكامل للطالب *</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1" dir="ltr">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue font-mono"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1" dir="ltr">Téléphone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">التكوين / الشعبة *</label>
                  <select
                    value={formData.formation}
                    onChange={(e) => setFormData({ ...formData, formation: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue font-semibold"
                  >
                    {OFFICIAL_SPECIALTIES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">السلك التكويني</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue"
                  >
                    <option value="تقني متخصص">تقني متخصص</option>
                    <option value="تقني">تقني</option>
                    <option value="التأهيل">التأهيل</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">حالة الأداء المالي (Statut de paiement)</label>
                <select
                  value={formData.paymentStatus}
                  onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue font-bold"
                >
                  <option value="Non payé">❌ Non payé (غير مسدد)</option>
                  <option value="Payé">✅ Payé (مسدد)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ملاحظات إدارية</label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-blue"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditModalStudent(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md disabled:opacity-50"
                >
                  {actionLoading ? 'جاري الحفظ...' : 'تحديث البيانات'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* VIEW STUDENT DETAILS MODAL */}
      {detailsModalStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-lg font-black uppercase text-white">
                  {detailsModalStudent.fullName ? detailsModalStudent.fullName[0] : 'S'}
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-white">{detailsModalStudent.fullName}</h3>
                  <span className="text-xs text-sky-300 block">{detailsModalStudent.origin}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsModalStudent(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 block">رقم الهاتف</span>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="font-bold text-slate-800 font-mono" dir="ltr">{detailsModalStudent.phone || '-'}</span>
                    {detailsModalStudent.phone && (
                      <a
                        href={`https://wa.me/${formatWhatsAppNumber(detailsModalStudent.phone)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-600 font-bold"
                      >
                        واتساب
                      </a>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">البريد الإلكتروني</span>
                  <span className="font-bold text-primary-blue font-mono block mt-0.5 truncate" dir="ltr">
                    {detailsModalStudent.email || '-'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                <div>
                  <span className="text-[10px] text-slate-500 block">التخصص / الشعبة</span>
                  <strong className="text-dark-blue text-xs font-black block mt-0.5">{detailsModalStudent.formation}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">السلك التكويني</span>
                  <strong className="text-slate-700 text-xs font-bold block mt-0.5">{detailsModalStudent.level || 'تقني متخصص'}</strong>
                </div>
              </div>

              {/* Payment Section */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block">حالة الأداء (Paiement)</span>
                  <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-black border ${
                    detailsModalStudent.paymentStatus === 'Payé'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border-rose-300'
                  }`}>
                    {detailsModalStudent.paymentStatus || 'Non payé'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePaymentChange(detailsModalStudent._id, detailsModalStudent.paymentStatus === 'Payé' ? 'Non payé' : 'Payé')}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors"
                  >
                    تبديل إلى {detailsModalStudent.paymentStatus === 'Payé' ? 'Non payé' : 'Payé'}
                  </button>
                </div>
              </div>

              {detailsModalStudent.notes && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block mb-1">ملاحظات إضافية:</span>
                  <p className="text-slate-700 leading-relaxed font-medium">{detailsModalStudent.notes}</p>
                </div>
              )}

              <div className="text-[10px] text-slate-400 text-left pt-2" dir="ltr">
                Date d'enregistrement: {formatDate(detailsModalStudent.createdAt)}
              </div>

            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailsModalStudent(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs"
              >
                إغلاق
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
