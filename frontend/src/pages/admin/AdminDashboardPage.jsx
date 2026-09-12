import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  GraduationCap, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare, 
  ChevronLeft, 
  Clock, 
  ExternalLink,
  UserCheck,
  UserX,
  Layers,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import api from '../../services/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/stats/dashboard');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse" dir="rtl">
        <div className="h-28 bg-white rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 bg-white rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const counts = stats?.counts || {};
  const recentRegistrations = stats?.recentRegistrations || [];
  const recentStudents = stats?.recentStudents || [];
  const recentMessages = stats?.recentMessages || [];

  const totalUsers = counts.totalUsers || 0;
  const totalStudents = counts.totalStudents || 0;
  const paidStudents = counts.paidStudentsCount || 0;
  const unpaidStudents = counts.unpaidStudentsCount || 0;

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

  return (
    <div className="space-y-8" dir="rtl">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-dark-blue via-primary-blue to-dark-blue rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <span className="bg-white/15 text-sky-200 text-xs font-bold px-3 py-1 rounded-full inline-block">
            Tableau de bord administratif (لوحة التحكم المركزية)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            المعهد الإفريقي للتكوين الشبه طبي الخاص
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
            متابعة فورية للمستخدمين المسجلين عبر الموقع، إدارة ملفات الطلبة، وتتبع حالات الأداء المالي (Payé / Non payé) في الوقت الفعلي.
          </p>
        </div>
      </div>

      {/* 4 MAIN STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Nombre total d'utilisateurs inscrits */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-blue-300 transition-colors">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">إجمالي المستخدمين المسجلين</span>
            <span className="text-2xl sm:text-3xl font-black text-dark-blue">
              {totalUsers}
            </span>
            <Link to="/admin/users" className="text-[10px] text-primary-blue font-bold hover:underline block pt-0.5">
              Utilisateurs inscrits via application ←
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-dark-blue flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* 2. Nombre total d'étudiants */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-indigo-300 transition-colors">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">إجمالي الطلبة بالمعهد</span>
            <span className="text-2xl sm:text-3xl font-black text-indigo-900">
              {totalStudents}
            </span>
            <Link to="/admin/students" className="text-[10px] text-indigo-600 font-bold hover:underline block pt-0.5">
              Total étudiants enregistrés ←
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        {/* 3. Nombre d'étudiants Payé */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm flex items-center justify-between hover:border-emerald-300 transition-colors">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">الطلبة المؤدون (Payé)</span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">
              {paidStudents}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold block pt-0.5">
              Frais d'inscription réglés
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* 4. Nombre d'étudiants Non payé */}
        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-sm flex items-center justify-between hover:border-rose-300 transition-colors">
          <div className="space-y-1">
            <span className="text-xs text-slate-500 font-bold block">في الانتظار (Non payé)</span>
            <span className="text-2xl sm:text-3xl font-black text-rose-600">
              {unpaidStudents}
            </span>
            <span className="text-[10px] text-rose-500 font-semibold block pt-0.5">
              Frais d'inscription en attente
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* TABLES ROW: RECENT REGISTRATIONS & RECENT STUDENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* RECENT REGISTRATIONS (Col 6) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-primary-blue" />
                <span>أحدث المستخدمين المسجلين (Utilisateurs)</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">المسجلون حديثاً عبر الموقع</p>
            </div>
            <Link to="/admin/users" className="text-xs font-bold text-primary-blue hover:underline">
              عرض الكل ({totalUsers})
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100">
                  <th className="pb-3 font-semibold">المستخدم</th>
                  <th className="pb-3 font-semibold">التخصص</th>
                  <th className="pb-3 font-semibold">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentRegistrations.length > 0 ? (
                  recentRegistrations.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="py-3">
                        <span className="font-bold text-slate-900 block">{u.fullName}</span>
                        <span className="text-[10px] text-slate-400 font-mono" dir="ltr">{u.phone}</span>
                      </td>
                      <td className="py-3 text-slate-600 truncate max-w-[140px]">
                        {u.specialty || u.training}
                      </td>
                      <td className="py-3 text-slate-400 font-mono text-[10px]" dir="ltr">
                        {formatDate(u.createdAt)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-slate-400">
                      Aucune donnée disponible pour le moment. (لا توجد تسجيلات جديدة)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RECENT STUDENTS (Col 6) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                <span>أحدث الطلبة المعتمدين (Étudiants)</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">الطلبة المسجلون مع حالة الأداء</p>
            </div>
            <Link to="/admin/students" className="text-xs font-bold text-primary-blue hover:underline">
              عرض الكل ({totalStudents})
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="text-slate-400 border-b border-slate-100">
                  <th className="pb-3 font-semibold">الطالب</th>
                  <th className="pb-3 font-semibold">المصدر</th>
                  <th className="pb-3 font-semibold">الأداء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentStudents.length > 0 ? (
                  recentStudents.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50">
                      <td className="py-3">
                        <span className="font-bold text-slate-900 block">{s.fullName}</span>
                        <span className="text-[10px] text-slate-400 block">{s.formation}</span>
                      </td>
                      <td className="py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                          s.origin === 'Inscrit via application'
                            ? 'bg-blue-50 text-dark-blue border-blue-200'
                            : 'bg-purple-50 text-purple-700 border-purple-200'
                        }`}>
                          {s.origin === 'Inscrit via application' ? 'الموقع' : 'يدوي'}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                          s.paymentStatus === 'Payé'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-rose-100 text-rose-800 border-rose-300'
                        }`}>
                          {s.paymentStatus === 'Payé' ? 'Payé' : 'Non payé'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-slate-400">
                      Aucune donnée disponible pour le moment. (لا يوجد طلبة مسجلون حالياً)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* RECENT CONTACT MESSAGES */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            <span>أحدث رسائل الزوار (Messages de contact)</span>
          </h3>
          <Link to="/admin/messages" className="text-xs font-bold text-primary-blue hover:underline">
            صندوق الرسائل ({counts.contacts || 0})
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {recentMessages.length > 0 ? (
            recentMessages.map((msg) => (
              <div key={msg._id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">{msg.name}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    msg.isRead ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {msg.isRead ? 'مقروءة' : 'جديدة'}
                  </span>
                </div>
                <p className="text-slate-600 line-clamp-2 leading-relaxed">{msg.message}</p>
                <span className="text-[10px] text-slate-400 font-mono block" dir="ltr">{msg.phone}</span>
              </div>
            ))
          ) : (
            <p className="col-span-3 py-6 text-center text-slate-400 text-xs">
              Aucune donnée disponible pour le moment. (لا توجد رسائل جديدة)
            </p>
          )}
        </div>
      </div>

    </div>
  );
}
