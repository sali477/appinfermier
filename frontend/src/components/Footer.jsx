import React from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Clock, 
  Award, 
  CheckCircle2, 
  ChevronLeft, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-dark-blue text-slate-200 relative overflow-hidden border-t-4 border-primary-blue">
      {/* Subtle institutional decorative background */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary-blue/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Footer Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Column 1: Institute Branding & Accreditation */}
          <div className="space-y-4">
            <Logo light={true} size="large" />
            <p className="text-blue-100 text-sm leading-relaxed pt-2">
              المعهد الإفريقي للتكوين الشبه طبي الخاص بسيدي سليمان، صرح تكويني رائد لتأهيل أطر التمريض والصحة بكفاءة عالية وأخلاقيات مهنية رفيعة.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-white bg-white/10 p-3 rounded-xl border border-white/15">
              <Sparkles className="w-4 h-4 text-amber-300 flex-shrink-0" />
              <span className="font-bold">تكوين معتمد ... مستقبل مضمون</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white text-base font-bold pb-3 mb-4 border-b border-white/15 flex items-center gap-2">
              <ChevronLeft className="w-4 h-4 text-accent-red" />
              <span>روابط سريعة</span>
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-blue-100 hover:text-white transition-colors flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-300"></span>
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="text-blue-100 hover:text-white transition-colors flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-300"></span>
                  من نحن ورسالتنا
                </Link>
              </li>
              <li>
                <Link to="/specialites" className="text-blue-100 hover:text-white transition-colors flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-300"></span>
                  دليل التخصصات والأسلاك
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-blue-100 hover:text-white transition-colors flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-300"></span>
                  الأسئلة الشائعة
                </Link>
              </li>
              <li>
                <Link to="/inscription" className="text-rose-300 hover:text-white font-bold transition-colors flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-red"></span>
                  التسجيل الأولي عبر الإنترنت
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Training Specialties */}
          <div>
            <h4 className="text-white text-base font-bold pb-3 mb-4 border-b border-white/15 flex items-center gap-2">
              <ChevronLeft className="w-4 h-4 text-blue-300" />
              <span>التخصصات المعتمدة</span>
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/formations/infirmier-polyvalent" className="text-blue-100 hover:text-white transition-colors block">
                  <span className="font-semibold">ممرض متعدد التخصصات</span>
                  <span className="text-xs text-blue-200 block">سلك التقني المتخصص</span>
                </Link>
              </li>
              <li>
                <Link to="/formations/sage-femme" className="text-blue-100 hover:text-white transition-colors block">
                  <span className="font-semibold">ممرض توليد (قابلة)</span>
                  <span className="text-xs text-blue-200 block">سلك التقني المتخصص</span>
                </Link>
              </li>
              <li>
                <Link to="/formations/kinesitherapie" className="text-blue-100 hover:text-white transition-colors block">
                  <span className="font-semibold">أخصائي التمريض الطبي والعلاج الطبيعي</span>
                  <span className="text-xs text-blue-200 block">سلك التقني المتخصص</span>
                </Link>
              </li>
              <li>
                <Link to="/formations/infirmier-auxiliaire" className="text-blue-100 hover:text-white transition-colors block">
                  <span className="font-semibold">ممرض مساعد</span>
                  <span className="text-xs text-blue-200 block">سلك التقني</span>
                </Link>
              </li>
              <li>
                <Link to="/formations/aide-soignant" className="text-blue-100 hover:text-white transition-colors block">
                  <span className="font-semibold">مساعد في التمريض</span>
                  <span className="text-xs text-blue-200 block">سلك التأهيل</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Institute Headquarters */}
          <div>
            <h4 className="text-white text-base font-bold pb-3 mb-4 border-b border-white/15 flex items-center gap-2">
              <ChevronLeft className="w-4 h-4 text-blue-300" />
              <span>معلومات الاتصال والمقر</span>
            </h4>
            <div className="space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent-red flex-shrink-0 mt-0.5" />
                <span className="text-blue-100 leading-snug">
                  المجمع الطبي سيدي سليمان، تجزئة أكدال، القطاع 4، سيدي سليمان
                </span>
              </div>

              <div className="flex items-center gap-3" dir="ltr">
                <Phone className="w-5 h-5 text-blue-300 flex-shrink-0" />
                <a href="tel:0701015938" className="text-white hover:underline font-medium">
                  07.01.01.59.38 / 39
                </a>
              </div>

              <div className="flex items-center gap-3" dir="ltr">
                <Mail className="w-5 h-5 text-blue-300 flex-shrink-0" />
                <a href="mailto:contact@iafpp.ac.ma" className="text-white hover:underline font-medium">
                  contact@iafpp.ac.ma
                </a>
              </div>

              <div className="flex items-center gap-3" dir="ltr">
                <Globe className="w-5 h-5 text-blue-300 flex-shrink-0" />
                <a href="https://www.iafpp.ma" target="_blank" rel="noreferrer" className="text-white hover:underline">
                  www.iafpp.ma
                </a>
              </div>

              <div className="flex items-start gap-3 pt-2 border-t border-white/10">
                <Clock className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-blue-200">
                  <p>الإثنين - السبت: 08:30 ص - 18:30 م</p>
                  <p>الأحد: مغلق (متاح عبر الواتساب)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/15 text-center md:flex md:justify-between md:items-center text-xs text-blue-200">
          <p>© {new Date().getFullYear()} المعهد الإفريقي للتكوين الشبه طبي الخاص (IAFPP) - سيدي سليمان. جميع الحقوق محفوظة.</p>
          <div className="flex items-center justify-center gap-4 mt-3 md:mt-0 text-blue-100">
            <Link to="/a-propos" className="hover:text-white transition-colors">عن المعهد</Link>
            <span>•</span>
            <Link to="/specialites" className="hover:text-white transition-colors">التخصصات</Link>
            <span>•</span>
            <Link to="/faq" className="hover:text-white transition-colors">الأسئلة الشائعة</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-white transition-colors">اتصل بنا</Link>
            <span>•</span>
            <Link to="/admin/login" className="hover:text-white transition-colors">فضاء الإدارة</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
