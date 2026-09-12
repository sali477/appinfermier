import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Stethoscope, 
  Users, 
  MessageSquare, 
  HelpCircle, 
  Star, 
  LogOut, 
  Globe, 
  Menu, 
  X, 
  ShieldCheck, 
  Bell,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../Logo';

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navItems = [
    { name: 'Accueil / Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Utilisateurs (المستخدمون)', path: '/admin/users', icon: Users },
    { name: 'Étudiants (الطلبة)', path: '/admin/students', icon: GraduationCap },
    { name: 'Spécialités (الشعب والتخصصات)', path: '/admin/trainings', icon: Stethoscope },
    { name: 'Messages (رسائل التواصل)', path: '/admin/messages', icon: MessageSquare },
    { name: 'FAQ (الأسئلة الشائعة)', path: '/admin/faq', icon: HelpCircle },
    { name: 'Avis (آراء الخريجين)', path: '/admin/testimonials', icon: Star },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row text-slate-800" dir="rtl">
      
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col w-72 bg-slate-900 text-white border-l border-slate-800 flex-shrink-0 justify-between">
        <div>
          {/* Top Logo */}
          <div className="p-6 border-b border-slate-800">
            <Logo light={true} size="small" showSubtitle={false} />
            <span className="text-[10px] text-sky-400 font-bold block mt-1 tracking-wider uppercase">
              لوحة الإدارة المركزية
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-medical-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom User & Actions */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center gap-3 px-3 py-2 bg-slate-800/50 rounded-xl">
            <div className="w-9 h-9 rounded-full bg-medical-600 flex items-center justify-center font-bold text-white text-xs uppercase">
              {admin?.username ? admin.username[0] : 'A'}
            </div>
            <div className="overflow-hidden">
              <h5 className="font-bold text-xs text-white truncate">{admin?.name || 'Administrateur'}</h5>
              <p className="text-[10px] text-slate-400 truncate">@{admin?.username || 'admin'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <Link
              to="/"
              target="_blank"
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>الموقع</span>
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 bg-red-950/60 hover:bg-red-900 text-rose-300 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Navbar */}
      <div className="lg:hidden bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
        <Logo light={true} size="small" showSubtitle={false} />
        <button
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          className="p-2 rounded-xl bg-slate-800 text-white"
        >
          {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileNavOpen && (
        <div className="lg:hidden bg-slate-900 text-white p-4 space-y-2 border-b border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold ${
                  active ? 'bg-medical-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
          <div className="pt-2 flex justify-between border-t border-slate-800">
            <Link to="/" className="text-xs text-sky-400 font-bold p-2">معاينة الموقع</Link>
            <button onClick={handleLogout} className="text-xs text-rose-400 font-bold p-2">تسجيل الخروج</button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-extrabold text-slate-800">
              المعهد الإفريقي للتكوين الشبه طبي الخاص
            </span>
            <span className="hidden sm:inline-block text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
              لوحة التحكم الإدارية
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:flex items-center gap-2 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>الخادم متصل (MongoDB Online)</span>
            </div>
          </div>
        </header>

        {/* Page Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

    </div>
  );
}

