import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, UserCheck, HelpCircle, GraduationCap, ChevronLeft, Sparkles, MapPin } from 'lucide-react';
import Logo from './Logo';

export default function Navbar({ onOpenInfoModal }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'الرئيسية', path: '/' },
    { name: 'من نحن', path: '/a-propos' },
    { name: 'التخصصات (الشعب)', path: '/specialites' },
    { name: 'الأسئلة الشائعة', path: '/faq' },
    { name: 'اتصل بنا', path: '/contact' }
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      {/* Top Announcement Bar - Professional Clean Dark Blue with small red accent */}
      <div className="bg-dark-blue text-white text-xs py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 bg-accent-red text-white font-bold px-2.5 py-0.5 rounded-full text-[11px] shadow-sm">
              <Sparkles className="w-3 h-3" />
              تكوين معتمد ... مستقبل مضمون
            </span>
            <span className="hidden md:inline-block text-blue-100 text-[11px]">
              التسجيل مفتوح للموسم التكويني الجديد 2026-2027 | سيدي سليمان
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <a 
              href="tel:0701015938" 
              className="flex items-center gap-1.5 text-blue-100 hover:text-white font-semibold transition-colors"
              dir="ltr"
            >
              <Phone className="w-3.5 h-3.5 text-blue-300" />
              <span>07.01.01.59.38 / 39</span>
            </a>
            <span className="text-blue-300/40 hidden sm:inline">|</span>
            <Link 
              to="/admin/login" 
              className="hidden sm:flex items-center gap-1 text-blue-200 hover:text-white transition-colors text-[11px]"
            >
              <UserCheck className="w-3 h-3" />
              <span>فضاء الإدارة</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header / Navbar - White Background, Dark Blue Text, Blue Primary Button */}
      <header className={`sticky top-0 z-40 transition-all duration-300 bg-white ${
        scrolled 
          ? 'shadow-md py-2.5 border-b border-slate-200' 
          : 'border-b border-slate-200/80 py-3.5'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center group">
            <Logo />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                    active
                      ? 'text-dark-blue bg-light-blue shadow-sm'
                      : 'text-dark-text hover:text-primary-blue hover:bg-slate-50'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA Action Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Secondary CTA: white background with blue border/text */}
            <button
              onClick={onOpenInfoModal}
              className="px-4 py-2 bg-white border-2 border-primary-blue text-primary-blue hover:bg-light-blue rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>طلب معلومات</span>
            </button>

            {/* Primary CTA: blue background with white text */}
            <Link
              to="/inscription"
              className="px-5 py-2.5 bg-primary-blue hover:bg-dark-blue text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 transform hover:-translate-y-0.5"
            >
              <GraduationCap className="w-4 h-4" />
              <span>سجل الآن</span>
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/inscription"
              className="px-3.5 py-1.5 bg-primary-blue text-white text-xs font-bold rounded-lg shadow-sm"
            >
              سجل الآن
            </Link>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-dark-text hover:text-primary-blue rounded-xl hover:bg-light-blue transition-colors"
              aria-label="القائمة"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer (RTL) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div 
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
          />

          {/* Drawer Panel */}
          <div className="relative mr-auto w-4/5 max-w-sm bg-white h-full shadow-2xl z-10 flex flex-col justify-between overflow-y-auto">
            <div className="p-6">
              {/* Top Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <Logo size="small" />
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="py-4 space-y-1">
                {navLinks.map((link) => {
                  const active = isActive(link.path);
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                        active
                          ? 'bg-light-blue text-dark-blue font-bold'
                          : 'text-dark-text hover:bg-slate-50 hover:text-primary-blue'
                      }`}
                    >
                      <span>{link.name}</span>
                      <ChevronLeft className="w-4 h-4 text-slate-400" />
                    </Link>
                  );
                })}
              </div>

              {/* Drawer Actions */}
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <Link
                  to="/inscription"
                  className="w-full py-3 bg-primary-blue hover:bg-dark-blue text-white font-bold text-center rounded-xl block text-sm shadow-md transition-colors"
                >
                  سجل الآن بالمعهد
                </Link>

                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenInfoModal();
                  }}
                  className="w-full py-3 bg-white border-2 border-primary-blue text-primary-blue font-bold text-center rounded-xl block text-sm hover:bg-light-blue transition-colors"
                >
                  طلب المزيد من المعلومات
                </button>
              </div>
            </div>

            {/* Drawer Bottom Info */}
            <div className="p-6 bg-slate-50 border-t border-slate-100 text-xs text-dark-text space-y-2">
              <div className="flex items-center gap-2" dir="ltr">
                <Phone className="w-4 h-4 text-primary-blue" />
                <span className="font-semibold">07.01.01.59.38 / 39</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                المجمع الطبي سيدي سليمان، تجزئة أكدال، القطاع 4، سيدي سليمان
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
