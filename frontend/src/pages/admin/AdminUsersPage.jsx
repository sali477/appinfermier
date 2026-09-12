import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Filter, 
  RefreshCw, 
  Eye, 
  Phone, 
  Mail, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  GraduationCap, 
  MessageCircle, 
  User, 
  UserPlus, 
  Check, 
  ArrowRight,
  ExternalLink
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [studentsList, setStudentsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('Tous');
  const [specialtyFilter, setSpecialtyFilter] = useState('جميع التخصصات');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [selectedUser, setSelectedUser] = useState(null);
  const [convertingId, setConvertingId] = useState(null);
  const [toast, setToast] = useState({ type: '', text: '' });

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
    fetchUsersAndStudents();
  }, [levelFilter, specialtyFilter, statusFilter]);

  const fetchUsersAndStudents = async () => {
    setLoading(true);
    try {
      const [usersRes, studentsRes] = await Promise.all([
        api.get('/registrations', {
          params: {
            trainingLevel: levelFilter !== 'Tous' ? levelFilter : undefined,
            specialty: specialtyFilter !== 'جميع التخصصات' ? specialtyFilter : undefined,
            status: statusFilter !== 'Tous' ? statusFilter : undefined,
            search: searchTerm.trim() || undefined
          }
        }),
        api.get('/students')
      ]);

      if (usersRes.data.success) {
        setUsers(usersRes.data.data);
      }
      if (studentsRes.data.success) {
        setStudentsList(studentsRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching users and students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsersAndStudents();
  };

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 4000);
  };

  // Convert / Associate a registered user as a student
  const handleConvertToStudent = async (user) => {
    setConvertingId(user._id);
    try {
      const res = await api.post('/students', {
        userId: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        formation: user.specialty || user.training,
        specialty: user.specialty || user.training,
        level: user.trainingLevel || 'تقني متخصص',
        paymentStatus: 'Non payé'
      });

      if (res.data.success) {
        setStudentsList(prev => [res.data.data, ...prev]);
        showToast('success', `تم تسجيل المترشح "${user.fullName}" كطالب بنجاح دون تكرار الحساب`);
      }
    } catch (err) {
      console.error('Error adding user as student:', err);
      showToast('error', err.response?.data?.message || 'تعذر تسجيل المستخدم كطالب');
    } finally {
      setConvertingId(null);
    }
  };

  const isUserAStudent = (userId) => {
    return studentsList.some(s => s.userId === userId || (s.userId && s.userId._id === userId));
  };

  const getStudentByUserId = (userId) => {
    return studentsList.find(s => s.userId === userId || (s.userId && s.userId._id === userId));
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

  const getStatusBadge = (status) => {
    switch (status) {
      case 'جديد':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'قيد المعالجة':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'مقبول':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'مرفوض':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Users className="w-7 h-7 text-primary-blue" />
            <span>Utilisateurs (المستخدمون المسجلون بالموقع)</span>
            <span className="text-xs font-bold text-slate-600 bg-slate-200 px-3 py-1 rounded-full">
              {users.length} مستخدم
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            الأشخاص الذين قاموا بالتسجيل الأولي بأنفسهم عبر استمارة الموقع. يمكن ربط أي مستخدم مسجل كطالب دون تكرار حسابه.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsersAndStudents}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-primary-blue' : ''}`} />
          <span>تحديث القائمة</span>
        </button>
      </div>

      {/* Toast */}
      {toast.text && (
        <div className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
          toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {toast.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          
          {/* Search */}
          <form onSubmit={handleSearch} className="lg:col-span-5 flex items-center relative">
            <input
              type="text"
              placeholder="بحث بالمستخدم، البريد، أو رقم الهاتف..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue focus:bg-white"
            />
            <button type="submit" className="absolute left-3 text-slate-400 hover:text-primary-blue" aria-label="بحث">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Level Filter */}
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
                {lvl.value}
              </button>
            ))}
          </div>

          {/* Specialty Filter */}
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

        {/* Status Filter */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-bold text-slate-500 ml-1">حالة دراسة الملف:</span>
          {statuses.map((st) => (
            <button
              key={st.value}
              type="button"
              onClick={() => setStatusFilter(st.value)}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                statusFilter === st.value
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-4 font-bold">المستخدم المسجل</th>
                <th className="p-4 font-bold">البريد الإلكتروني</th>
                <th className="p-4 font-bold">الشعبة المسجلة</th>
                <th className="p-4 font-bold">تاريخ التسجيل</th>
                <th className="p-4 font-bold">صفة الطالب (Statut Étudiant)</th>
                <th className="p-4 font-bold text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-primary-blue" />
                      <span>Chargement des utilisateurs... (جاري التحميل)</span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center text-slate-500 space-y-2">
                    <Users className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-bold text-sm text-slate-700">Aucune donnée disponible pour le moment.</p>
                    <p className="text-xs text-slate-400">لا يوجد أي مستخدم مسجل يطابق معايير البحث حالياً.</p>
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const resolvedSpecialty = u.specialty || u.training || 'غير محدد';
                  const alreadyStudent = isUserAStudent(u._id);
                  const linkedStudent = alreadyStudent ? getStudentByUserId(u._id) : null;

                  return (
                    <tr key={u._id} className="hover:bg-slate-50/80 transition-colors">
                      
                      {/* Name & Phone */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-dark-blue to-primary-blue text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                            {u.fullName ? u.fullName[0] : 'U'}
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-900 text-sm block">
                              {u.fullName}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-slate-500 font-mono" dir="ltr">
                                {u.phone}
                              </span>
                              {u.phone && (
                                <a
                                  href={`https://wa.me/${formatWhatsAppNumber(u.phone)}`}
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
                        {u.email ? (
                          <a href={`mailto:${u.email}`} className="text-primary-blue hover:underline font-mono text-[11px]">
                            {u.email}
                          </a>
                        ) : (
                          <span className="text-slate-300 italic">-</span>
                        )}
                      </td>

                      {/* Specialty */}
                      <td className="p-4">
                        <span className="font-bold text-slate-800 block text-xs">
                          {resolvedSpecialty}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {u.trainingLevel || 'تقني متخصص'}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="p-4 text-slate-500 font-mono text-xs" dir="ltr">
                        {formatDate(u.createdAt)}
                      </td>

                      {/* Student Status Badge */}
                      <td className="p-4">
                        {alreadyStudent ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>مسجل كطالب (Étudiant)</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={convertingId === u._id}
                            onClick={() => handleConvertToStudent(u)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-primary-blue border border-blue-200 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                            title="ربط هذا المستخدم كطالب في النظام"
                          >
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>{convertingId === u._id ? 'جاري التسجيل...' : '+ Ajouter comme étudiant'}</span>
                          </button>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            className="p-1.5 text-slate-600 hover:text-primary-blue hover:bg-sky-50 rounded-lg transition-colors"
                            title="عرض تفاصيل المترشح"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {alreadyStudent && (
                            <Link
                              to="/admin/students"
                              className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="الانتقال إلى صفحة الطلبة"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                          )}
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

      {/* USER DETAILS MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="bg-gradient-to-r from-dark-blue to-primary-blue p-6 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-lg font-black uppercase text-white">
                  {selectedUser.fullName ? selectedUser.fullName[0] : 'U'}
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-white">{selectedUser.fullName}</h3>
                  <span className="text-xs text-sky-200 block">تاريخ التسجيل: {formatDate(selectedUser.createdAt)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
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
                    <span className="font-bold text-slate-800 font-mono" dir="ltr">{selectedUser.phone || '-'}</span>
                    {selectedUser.phone && (
                      <a
                        href={`https://wa.me/${formatWhatsAppNumber(selectedUser.phone)}`}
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
                    {selectedUser.email || 'غير متوفر'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                <div>
                  <span className="text-[10px] text-slate-500 block">التخصص المختار</span>
                  <strong className="text-dark-blue text-xs font-black block mt-0.5">
                    {selectedUser.specialty || selectedUser.training}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">سلك التكوين</span>
                  <strong className="text-slate-700 text-xs font-bold block mt-0.5">
                    {selectedUser.trainingLevel || 'تقني متخصص'}
                  </strong>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block mb-0.5">المستوى الدراسي المصرح به:</span>
                <span className="font-bold text-slate-800">{selectedUser.educationLevel || 'غير محدد'}</span>
              </div>

              {selectedUser.message && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 block mb-1">استفسار أو رسالة المترشح:</span>
                  <p className="text-slate-700 leading-relaxed font-medium">{selectedUser.message}</p>
                </div>
              )}

              {/* Student status in Modal */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">وضعية المترشح في شؤون الطلبة:</span>
                  <span className="font-bold text-slate-800 block mt-0.5">
                    {isUserAStudent(selectedUser._id) ? '✅ مسجل كطالب في المعهد' : '⏳ لم يُسجل كطالب بعد'}
                  </span>
                </div>

                {!isUserAStudent(selectedUser._id) ? (
                  <button
                    type="button"
                    disabled={convertingId === selectedUser._id}
                    onClick={() => handleConvertToStudent(selectedUser)}
                    className="px-3 py-1.5 bg-primary-blue hover:bg-dark-blue text-white font-bold rounded-xl text-xs shadow-xs"
                  >
                    {convertingId === selectedUser._id ? 'جاري التسجيل...' : 'تسجيل كطالب'}
                  </button>
                ) : (
                  <Link
                    to="/admin/students"
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1"
                  >
                    <span>ملف الطالب</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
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
