import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Search, 
  Filter, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  DollarSign, 
  User, 
  Calendar, 
  Check, 
  X,
  Phone,
  MessageCircle,
  FileText,
  TrendingUp,
  Wallet
} from 'lucide-react';
import api from '../../services/api';

const OFFICIAL_SPECIALTIES = [
  'جميع التخصصات',
  'ممرض(ة) متعدد(ة) التخصصات',
  'ممرضة توليد (القابلة)',
  'ممرض(ة) توليد / قابلة',
  'أخصائي(ة) الترويض الطبي',
  'أخصائي(ة) الترويض الطبي والعلاج الطبيعي',
  'ممرض(ة) مساعد',
  'ممرض(ة) مساعد(ة)',
  'مساعدة(ة) في التمريض'
];

export default function AdminPaymentsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('Tous');
  const [specialtyFilter, setSpecialtyFilter] = useState('جميع التخصصات');
  const [updatingId, setUpdatingId] = useState(null);
  const [actionMsg, setActionMsg] = useState({ type: '', text: '' });
  const [editPaymentModal, setEditPaymentModal] = useState(null);

  const paymentStatuses = [
    { label: 'Tous (الكل)', value: 'Tous' },
    { label: 'Payé (تم الأداء)', value: 'Payé' },
    { label: 'Non payé (غير مؤدى)', value: 'Non payé' },
    { label: 'En attente (قيد الانتظار)', value: 'En attente' }
  ];

  useEffect(() => {
    fetchPayments();
  }, [paymentFilter, specialtyFilter]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/registrations', {
        params: {
          paymentStatus: paymentFilter !== 'Tous' ? paymentFilter : undefined,
          specialty: specialtyFilter !== 'جميع التخصصات' ? specialtyFilter : undefined,
          search: searchTerm.trim() || undefined
        }
      });
      if (res.data.success) {
        setRegistrations(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPayments();
  };

  const handleUpdatePaymentStatus = async (id, newStatus, method = '', amount = 1500) => {
    setUpdatingId(id);
    try {
      const res = await api.put(`/registrations/${id}/payment`, {
        paymentStatus: newStatus,
        paymentAmount: amount,
        paymentMethod: method
      });

      if (res.data.success) {
        setRegistrations(prev => prev.map(r => r._id === id ? res.data.data : r));
        showToast('success', `تم تحديث حالة الأداء بنجاح إلى: ${newStatus}`);
        setEditPaymentModal(null);
      }
    } catch (err) {
      console.error('Error updating payment status:', err);
      showToast('error', 'تعذر تحديث حالة الأداء. يرجى المحاولة لاحقاً.');
    } finally {
      setUpdatingId(null);
    }
  };

  const showToast = (type, text) => {
    setActionMsg({ type, text });
    setTimeout(() => {
      setActionMsg({ type: '', text: '' });
    }, 4000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (e) {
      return dateString;
    }
  };

  const formatWhatsAppNumber = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('0')) return `212${cleaned.substring(1)}`;
    if (cleaned.startsWith('212')) return cleaned;
    return `212${cleaned}`;
  };

  // Dynamically calculate KPIs based on real fetched data
  const totalCount = registrations.length;
  const paidCount = registrations.filter(r => r.paymentStatus === 'Payé').length;
  const unpaidCount = registrations.filter(r => !r.paymentStatus || r.paymentStatus === 'Non payé').length;
  const pendingCount = registrations.filter(r => r.paymentStatus === 'En attente').length;
  const totalPaidRevenue = registrations
    .filter(r => r.paymentStatus === 'Payé')
    .reduce((sum, r) => sum + (r.paymentAmount || 1500), 0);

  const getPaymentBadge = (status) => {
    switch (status) {
      case 'Payé':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'En attente':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Non payé':
      default:
        return 'bg-rose-100 text-rose-800 border-rose-300';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-emerald-600" />
            <span>Paiements / Frais d'inscription (تتبع رسوم التسجيل)</span>
            <span className="text-xs font-bold text-slate-600 bg-slate-200 px-3 py-1 rounded-full">
              {totalCount} ملف
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            متابعة أداء رسوم التسجيل الأولي (1,500 درهم) للمترشحين، وتحديث وصولات الدفع وحالة التحصيل المالي.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPayments}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
          <span>تحديث القائمة</span>
        </button>
      </div>

      {/* Notification Toast */}
      {actionMsg.text && (
        <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
          actionMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {actionMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{actionMsg.text}</span>
        </div>
      )}

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Total Encaissé / Payé */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">المبالغ المستخلصة (Payé)</span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">
              {totalPaidRevenue.toLocaleString()} <span className="text-xs font-bold">DH</span>
            </span>
            <span className="text-[10px] text-emerald-600 font-bold block">
              {paidCount} ملف مؤدى
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* 2. Inscriptions Non payées */}
        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">في انتظار الأداء (Non payé)</span>
            <span className="text-2xl sm:text-3xl font-black text-rose-600">
              {unpaidCount}
            </span>
            <span className="text-[10px] text-rose-500 font-bold block">
              {(unpaidCount * 1500).toLocaleString()} DH مستحقة
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        {/* 3. En attente de confirmation */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">قيد المعالجة (En attente)</span>
            <span className="text-2xl sm:text-3xl font-black text-amber-600">
              {pendingCount}
            </span>
            <span className="text-[10px] text-amber-500 font-bold block">
              تحت التحقق المالي
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* 4. Total Inscriptions */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">إجمالي الملفات المقيدة</span>
            <span className="text-2xl sm:text-3xl font-black text-dark-blue">
              {totalCount}
            </span>
            <span className="text-[10px] text-slate-400 font-bold block">
              Total dossiers
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-dark-blue flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          
          {/* Search */}
          <form onSubmit={handleSearch} className="lg:col-span-6 flex items-center relative">
            <input
              type="text"
              placeholder="بحث بالمترشح، البريد، أو الهاتف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
            />
            <button type="submit" className="absolute left-3 text-slate-400 hover:text-emerald-600" aria-label="بحث">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Specialty Filter */}
          <div className="lg:col-span-6">
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {OFFICIAL_SPECIALTIES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Payment Status Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-bold text-slate-500 ml-1">تصفية حسب حالة الأداء:</span>
          {paymentStatuses.map((pst) => (
            <button
              key={pst.value}
              type="button"
              onClick={() => setPaymentFilter(pst.value)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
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

      {/* Payments Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-4 font-bold">المترشح / الطالب</th>
                <th className="p-4 font-bold">التخصص المسجل به</th>
                <th className="p-4 font-bold">تاريخ التسجيل</th>
                <th className="p-4 font-bold">واجب التسجيل</th>
                <th className="p-4 font-bold">حالة الأداء (Statut)</th>
                <th className="p-4 font-bold">تاريخ وسيلة الدفع</th>
                <th className="p-4 font-bold text-center">تحديث حالة الأداء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
                      <span>Chargement des paiements... (جاري تحميل سجل الأداءات)</span>
                    </div>
                  </td>
                </tr>
              ) : registrations.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-10 text-center text-slate-500 space-y-2">
                    <CreditCard className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-bold text-sm text-slate-700">Aucune donnée disponible pour le moment.</p>
                    <p className="text-xs text-slate-400">لا توجد أي بيانات أداءات مسجلة حالياً.</p>
                  </td>
                </tr>
              ) : (
                registrations.map((reg) => {
                  const payStatus = reg.paymentStatus || 'Non payé';
                  const feeAmount = reg.paymentAmount || 1500;

                  return (
                    <tr key={reg._id} className="hover:bg-slate-50/80 transition-colors">
                      
                      {/* Candidate */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                            {reg.fullName ? reg.fullName[0] : 'U'}
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-800 text-sm block">
                              {reg.fullName}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-slate-500 font-mono" dir="ltr">
                                {reg.phone}
                              </span>
                              {reg.phone && (
                                <a
                                  href={`https://wa.me/${formatWhatsAppNumber(reg.phone)}`}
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

                      {/* Specialty */}
                      <td className="p-4">
                        <span className="font-bold text-slate-800 block text-xs">
                          {reg.specialty || reg.training || 'غير محدد'}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {reg.trainingLevel || 'تقني متخصص'}
                        </span>
                      </td>

                      {/* Registration Date */}
                      <td className="p-4 text-slate-500 font-mono text-xs" dir="ltr">
                        {formatDate(reg.createdAt)}
                      </td>

                      {/* Amount */}
                      <td className="p-4">
                        <span className="font-black text-slate-900 text-sm">
                          {feeAmount.toLocaleString()} <span className="text-[10px] text-slate-500">DH</span>
                        </span>
                      </td>

                      {/* Payment Status Badge */}
                      <td className="p-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black border ${getPaymentBadge(payStatus)}`}>
                          {payStatus}
                        </span>
                      </td>

                      {/* Payment Date & Method */}
                      <td className="p-4">
                        {payStatus === 'Payé' ? (
                          <div className="space-y-0.5">
                            <span className="font-mono text-xs text-emerald-800 font-bold block" dir="ltr">
                              {formatDate(reg.paymentDate)}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              {reg.paymentMethod || 'أداء مباشر / تحويل'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-300 italic text-[11px]">لم يتم الأداء بعد</span>
                        )}
                      </td>

                      {/* Action Dropdown / Button */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <select
                            value={payStatus}
                            onChange={(e) => handleUpdatePaymentStatus(reg._id, e.target.value)}
                            disabled={updatingId === reg._id}
                            className={`border text-[11px] font-bold rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${
                              payStatus === 'Payé'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : payStatus === 'En attente'
                                ? 'bg-amber-50 border-amber-200 text-amber-800'
                                : 'bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            <option value="Non payé">❌ Non payé (غير مؤدى)</option>
                            <option value="En attente">⏳ En attente (قيد الانتظار)</option>
                            <option value="Payé">✅ Payé (تم الأداء)</option>
                          </select>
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

    </div>
  );
}
