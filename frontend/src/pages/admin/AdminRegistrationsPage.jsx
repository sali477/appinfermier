import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Trash2, 
  Eye, 
  Phone, 
  Mail, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  User, 
  GraduationCap, 
  Sparkles,
  ExternalLink,
  MessageCircle,
  Filter,
  RefreshCw
} from 'lucide-react';
import api from '../../services/api';

const OFFICIAL_SPECIALTIES = [
  'جميع التخصصات',
  'ممرض(ة) متعدد(ة) التخصصات',
  'ممرضة توليد (القابلة)',
  'أخصائي(ة) الترويض الطبي',
  'الترويض الطبي العلاجي',
  'ممرض(ة) مساعد',
  'مساعدة(ة) في التمريض'
];

export default function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('Tous');
  const [specialtyFilter, setSpecialtyFilter] = useState('جميع التخصصات');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [selectedReg, setSelectedReg] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const levels = [
    { label: 'Tous (الكل)', value: 'Tous' },
    { label: 'تقني متخصص', value: 'تقني متخصص' },
    { label: 'تقني', value: 'تقني' },
    { label: 'التأهيل', value: 'التأهيل' }
  ];

  const statuses = [
    { label: 'Tous (الكل)', value: 'Tous' },
    { label: 'جديد', value: 'جديد' },
    { label: 'قيد المعالجة', value: 'قيد المعالجة' },
    { label: 'مقبول', value: 'مقبول' },
    { label: 'مرفوض', value: 'مرفوض' }
  ];

  useEffect(() => {
    fetchRegistrations();
  }, [levelFilter, specialtyFilter, statusFilter]);

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/registrations', {
        params: {
          trainingLevel: levelFilter !== 'Tous' ? levelFilter : undefined,
          specialty: specialtyFilter !== 'جميع التخصصات' ? specialtyFilter : undefined,
          status: statusFilter !== 'Tous' ? statusFilter : undefined,
          search: searchTerm.trim() || undefined
        }
      });
      if (res.data.success) {
        setRegistrations(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching registrations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRegistrations();
  };

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const res = await api.put(`/registrations/${id}/status`, { status: newStatus });
      if (res.data.success) {
        setRegistrations(prev => prev.map(r => r._id === id ? { ...r, status: newStatus } : r));
        if (selectedReg && selectedReg._id === id) {
          setSelectedReg(prev => ({ ...prev, status: newStatus }));
        }
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('تعذر تحديث الحالة. يرجى المحاولة مرة أخرى.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا المترشح نهائياً من النظام؟')) return;
    try {
      const res = await api.delete(`/registrations/${id}`);
      if (res.data.success) {
        setRegistrations(prev => prev.filter(r => r._id !== id));
        if (selectedReg && selectedReg._id === id) setSelectedReg(null);
      }
    } catch (err) {
      console.error('Error deleting registration:', err);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'جديد':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'قيد المعالجة':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'مقبول':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'مرفوض':
        return 'bg-slate-200 text-slate-800 border-slate-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getLevelBadge = (level) => {
    switch (level) {
      case 'تقني متخصص':
        return 'bg-red-50 text-accent-red border-red-200';
      case 'تقني':
        return 'bg-blue-50 text-primary-blue border-blue-200';
      case 'التأهيل':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatWhatsAppNumber = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('0')) {
      return `212${cleaned.substring(1)}`;
    }
    if (cleaned.startsWith('212')) {
      return cleaned;
    }
    return `212${cleaned}`;
  };

  return (
    <div className="space-y-6">
      
      {/* Header: "المسجلون" / Inscrits */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <span>المسجلون (Inscrits)</span>
            <span className="text-xs font-bold text-slate-600 bg-slate-200 px-3 py-1 rounded-full">
              {registrations.length} مترشح
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            إدارة طلبات التسجيل الأولي بالمعهد، التواصل عبر البريد والهاتف والواتساب، ومتابعة حالات الملفات.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchRegistrations}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-primary-blue' : ''}`} />
          <span>تحديث القائمة</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        
        {/* Row 1: Search and Level Filter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          
          {/* Search Form: Nom, Prénom, Email, Téléphone */}
          <form onSubmit={handleSearch} className="lg:col-span-5 flex items-center relative">
            <input
              type="text"
              placeholder="بحث بالاسم، البريد الإلكتروني، أو رقم الهاتف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white"
            />
            <button type="submit" className="absolute left-3 text-slate-400 hover:text-primary-blue" aria-label="بحث">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Level Filter: Tous, تقني متخصص, تقني, التأهيل */}
          <div className="lg:col-span-4 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 ml-1">السلك:</span>
            {levels.map((lvl) => (
              <button
                key={lvl.value}
                type="button"
                onClick={() => setLevelFilter(lvl.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  levelFilter === lvl.value
                    ? 'bg-dark-blue text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lvl.value === 'Tous' ? 'Tous' : lvl.value}
              </button>
            ))}
          </div>

          {/* Specialty Dropdown Filter: جميع التخصصات + 6 الشعب الرسمية */}
          <div className="lg:col-span-3">
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-blue"
            >
              {OFFICIAL_SPECIALTIES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Row 2: Status Filter: Tous, جديد, قيد المعالجة, مقبول, مرفوض */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-500 ml-1">الحالة (Statut):</span>
          {statuses.map((st) => (
            <button
              key={st.value}
              type="button"
              onClick={() => setStatusFilter(st.value)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === st.value
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

      </div>

      {/* DESKTOP TABLE VIEW (Screens >= md) */}
      <div className="hidden md:block bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-4 font-bold">المترشح (Nom & Prénom)</th>
                <th className="p-4 font-bold">البريد الإلكتروني (Email)</th>
                <th className="p-4 font-bold">الهاتف (Téléphone)</th>
                <th className="p-4 font-bold">مستوى التكوين (Niveau)</th>
                <th className="p-4 font-bold">التخصص (Spécialité)</th>
                <th className="p-4 font-bold">التاريخ (Date)</th>
                <th className="p-4 font-bold">الحالة (Statut)</th>
                <th className="p-4 font-bold">الأداء (Paiement)</th>
                <th className="p-4 font-bold text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">
                    جاري تحميل بيانات المسجلين من قاعدة البيانات...
                  </td>
                </tr>
              ) : registrations.length > 0 ? (
                registrations.map((reg) => (
                  <tr key={reg._id} className="hover:bg-slate-50/90 transition-colors">
                    
                    {/* Nom & Prénom */}
                    <td className="p-4">
                      <div className="font-bold text-slate-900 text-xs sm:text-sm">
                        {reg.fullName}
                      </div>
                      <div className="text-[10px] text-slate-400 font-normal">
                        {reg.educationLevel || 'غير محدد'}
                      </div>
                    </td>

                    {/* Email (mailto:) */}
                    <td className="p-4" dir="ltr">
                      {reg.email ? (
                        <a 
                          href={`mailto:${reg.email}`} 
                          className="font-semibold text-primary-blue hover:underline truncate block max-w-[170px]"
                          title={`مراسلة بالبريد: ${reg.email}`}
                        >
                          {reg.email}
                        </a>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>

                    {/* Téléphone (tel: & WhatsApp) */}
                    <td className="p-4" dir="ltr">
                      <div className="flex items-center gap-2 justify-end">
                        <a 
                          href={`tel:${reg.phone}`} 
                          className="font-bold text-slate-800 hover:text-primary-blue hover:underline text-xs"
                          title="اتصال هاتفي مباشر"
                        >
                          {reg.phone}
                        </a>
                        <a
                          href={`https://wa.me/${formatWhatsAppNumber(reg.phone)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded font-bold hover:bg-emerald-200 transition-colors"
                          title="واتساب"
                        >
                          واتساب
                        </a>
                      </div>
                    </td>

                    {/* Niveau de formation */}
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${getLevelBadge(reg.trainingLevel || 'تقني متخصص')}`}>
                        {reg.trainingLevel || 'تقني متخصص'}
                      </span>
                    </td>

                    {/* Spécialité */}
                    <td className="p-4 font-bold text-dark-blue">
                      {reg.specialty || reg.training}
                    </td>

                    {/* Date d'inscription */}
                    <td className="p-4 text-slate-400 text-[11px]" dir="ltr">
                      {new Date(reg.createdAt).toLocaleDateString('fr-FR')}
                    </td>

                    {/* Statut Selector (Saves to DB) */}
                    <td className="p-4">
                      <select
                        value={reg.status || 'جديد'}
                        disabled={updatingId === reg._id}
                        onChange={(e) => handleStatusChange(reg._id, e.target.value)}
                        className={`text-[11px] font-bold py-1 px-2.5 rounded-lg border cursor-pointer ${getStatusBadge(reg.status)}`}
                      >
                        <option value="جديد">جديد</option>
                        <option value="قيد المعالجة">قيد المعالجة</option>
                        <option value="مقبول">مقبول</option>
                        <option value="مرفوض">مرفوض</option>
                      </select>
                    </td>

                    {/* Payment Status */}
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        reg.paymentStatus === 'Payé'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : reg.paymentStatus === 'En attente'
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}>
                        {reg.paymentStatus || 'Non payé'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedReg(reg)}
                          className="p-1.5 text-slate-600 hover:text-primary-blue hover:bg-blue-50 rounded-lg transition-colors"
                          title="عرض تفاصيل المترشح"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(reg._id)}
                          className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="حذف من النظام"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-400">
                    لا يوجد مسجلون يطابقون خيارات البحث أو التصفية.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MOBILE LIST / CARDS VIEW (Screens < md) */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
            جاري تحميل بيانات المسجلين...
          </div>
        ) : registrations.length > 0 ? (
          registrations.map((reg) => (
            <div key={reg._id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
              
              {/* Top: Name and Status */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{reg.fullName}</h4>
                  <span className="text-[10px] text-slate-400">{reg.educationLevel || 'غير محدد'}</span>
                </div>
                <select
                  value={reg.status || 'جديد'}
                  disabled={updatingId === reg._id}
                  onChange={(e) => handleStatusChange(reg._id, e.target.value)}
                  className={`text-[10px] font-bold py-1 px-2 rounded-lg border cursor-pointer ${getStatusBadge(reg.status)}`}
                >
                  <option value="جديد">جديد</option>
                  <option value="قيد المعالجة">قيد المعالجة</option>
                  <option value="مقبول">مقبول</option>
                  <option value="مرفوض">مرفوض</option>
                </select>
              </div>

              {/* Training Level & Specialty */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[10px]">مستوى التكوين:</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getLevelBadge(reg.trainingLevel || 'تقني متخصص')}`}>
                    {reg.trainingLevel || 'تقني متخصص'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[10px]">التخصص:</span>
                  <span className="font-bold text-dark-blue text-xs truncate max-w-[200px]">
                    {reg.specialty || reg.training}
                  </span>
                </div>
              </div>

              {/* Contact Information & Action Buttons */}
              <div className="space-y-1.5 pt-1">
                {reg.email && (
                  <div className="flex items-center justify-between text-xs" dir="ltr">
                    <span className="text-slate-400 text-[10px]">Email:</span>
                    <a href={`mailto:${reg.email}`} className="text-primary-blue font-semibold hover:underline truncate max-w-[200px]">
                      {reg.email}
                    </a>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs" dir="ltr">
                  <span className="text-slate-400 text-[10px]">Tel:</span>
                  <span className="font-bold text-slate-800">{reg.phone}</span>
                </div>
              </div>

              {/* Action Buttons: Email, Call, WhatsApp, View Details */}
              <div className="pt-2 border-t border-slate-100 grid grid-cols-4 gap-1.5 text-center">
                {reg.email ? (
                  <a
                    href={`mailto:${reg.email}`}
                    className="py-1.5 bg-blue-50 hover:bg-blue-100 text-primary-blue rounded-lg font-bold text-[11px] flex items-center justify-center gap-1"
                    title="إرسال إيميل"
                  >
                    <Mail className="w-3 h-3" />
                    <span>إيميل</span>
                  </a>
                ) : (
                  <div className="py-1.5 bg-slate-50 text-slate-300 rounded-lg text-[10px] flex items-center justify-center">
                    -
                  </div>
                )}

                <a
                  href={`tel:${reg.phone}`}
                  className="py-1.5 bg-blue-50 hover:bg-blue-100 text-dark-blue rounded-lg font-bold text-[11px] flex items-center justify-center gap-1"
                  title="اتصال هاتفي"
                >
                  <Phone className="w-3 h-3" />
                  <span>اتصال</span>
                </a>

                <a
                  href={`https://wa.me/${formatWhatsAppNumber(reg.phone)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1"
                  title="واتساب"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>واتساب</span>
                </a>

                <button
                  type="button"
                  onClick={() => setSelectedReg(reg)}
                  className="py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1"
                >
                  <Eye className="w-3 h-3" />
                  <span>تفاصيل</span>
                </button>
              </div>

            </div>
          ))
        ) : (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
            لا يوجد مسجلون يطابقون خيارات البحث أو التصفية.
          </div>
        )}
      </div>

      {/* Complete Registration Details Modal */}
      {selectedReg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-100 text-right">
            
            {/* Modal Top Header */}
            <div className="bg-dark-blue text-white p-6 flex items-center justify-between">
              <div>
                <span className="text-xs text-blue-200">بطاقة المترشح المسجل بالمعهد</span>
                <h3 className="font-bold text-lg">{selectedReg.fullName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReg(null)}
                className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs">
              
              {/* Contact Information Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[10px] mb-0.5">رقم الهاتف (Téléphone):</span>
                  <a href={`tel:${selectedReg.phone}`} className="font-bold text-primary-blue text-sm block" dir="ltr">
                    {selectedReg.phone}
                  </a>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] mb-0.5">البريد الإلكتروني (Email):</span>
                  {selectedReg.email ? (
                    <a href={`mailto:${selectedReg.email}`} className="font-bold text-slate-800 text-xs block hover:underline" dir="ltr">
                      {selectedReg.email}
                    </a>
                  ) : (
                    <span className="text-slate-400 font-medium">غير متوفر</span>
                  )}
                </div>
              </div>

              {/* Training Level & Specialty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-light-blue/50 rounded-2xl border border-blue-100">
                <div>
                  <span className="text-slate-500 block text-[10px] mb-0.5">مستوى التكوين (Niveau):</span>
                  <strong className="text-dark-blue text-sm block font-black">
                    {selectedReg.trainingLevel || 'تقني متخصص'}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] mb-0.5">التخصص / الشعبة (Spécialité):</span>
                  <strong className="text-accent-red text-sm block font-black">
                    {selectedReg.specialty || selectedReg.training}
                  </strong>
                </div>
              </div>

              {/* Education Level & Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block text-[10px] mb-0.5">المستوى الدراسي:</span>
                  <span className="font-bold text-slate-800">{selectedReg.educationLevel || 'غير محدد'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] mb-0.5">تاريخ وتوقيت التسجيل:</span>
                  <span className="font-bold text-slate-700" dir="ltr">
                    {new Date(selectedReg.createdAt).toLocaleString('fr-FR')}
                  </span>
                </div>
              </div>

              {/* Payment Info Box */}
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-800 font-bold block mb-0.5">واجب التسجيل (Frais d'inscription):</span>
                  <span className="text-sm font-black text-emerald-950">{selectedReg.paymentAmount || 1500} درهم</span>
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-emerald-800 font-bold block mb-1">حالة الأداء:</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                    selectedReg.paymentStatus === 'Payé'
                      ? 'bg-emerald-200 text-emerald-900'
                      : selectedReg.paymentStatus === 'En attente'
                      ? 'bg-amber-200 text-amber-900'
                      : 'bg-rose-200 text-rose-900'
                  }`}>
                    {selectedReg.paymentStatus || 'Non payé'}
                  </span>
                </div>
              </div>

              {/* Message if any */}
              {selectedReg.message && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] mb-1">رسالة / استفسار المترشح:</span>
                  <p className="text-slate-700 leading-relaxed font-medium">{selectedReg.message}</p>
                </div>
              )}

              {/* Status Update & Direct Actions */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div>
                  <span className="text-slate-400 block text-[10px] mb-1">تحديث الحالة (Statut):</span>
                  <select
                    value={selectedReg.status || 'جديد'}
                    onChange={(e) => handleStatusChange(selectedReg._id, e.target.value)}
                    className="p-2 border border-slate-300 rounded-xl font-bold text-xs w-full sm:w-auto"
                  >
                    <option value="جديد">جديد</option>
                    <option value="قيد المعالجة">قيد المعالجة</option>
                    <option value="مقبول">مقبول</option>
                    <option value="مرفوض">مرفوض</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 justify-end">
                  {selectedReg.email && (
                    <a
                      href={`mailto:${selectedReg.email}`}
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>إيميل</span>
                    </a>
                  )}
                  <a
                    href={`https://wa.me/${formatWhatsAppNumber(selectedReg.phone)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>واتساب</span>
                  </a>
                  <a
                    href={`tel:${selectedReg.phone}`}
                    className="px-3.5 py-2 bg-primary-blue hover:bg-dark-blue text-white font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>اتصال</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedReg(null)}
                    className="px-3 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200"
                  >
                    إغلاق
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
