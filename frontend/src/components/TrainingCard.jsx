import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Award, ArrowLeft, CheckCircle2, GraduationCap, Banknote } from 'lucide-react';

export default function TrainingCard({ training }) {
  const {
    title,
    frenchTitle,
    slug,
    category,
    shortDescription,
    duration,
    price,
    priceUnit,
    level,
    image,
    active,
    featured
  } = training;

  const getCategoryBadgeClass = (cat) => {
    switch (cat) {
      case 'تقني متخصص':
        return 'bg-light-blue text-dark-blue border-blue-200';
      case 'تقني':
        return 'bg-blue-50 text-primary-blue border-blue-100';
      case 'التأهيل':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md hover:border-primary-blue transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1">
      {/* Card Image and Badges */}
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={image || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80'}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-blue/85 via-dark-blue/30 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <span className={`text-xs font-bold px-3 py-1 rounded-full border shadow-sm ${getCategoryBadgeClass(category)}`}>
            {category}
          </span>
          {featured && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-accent-red text-white shadow-sm">
              شعبة مميزة
            </span>
          )}
        </div>

        {/* Status indicator */}
        <div className="absolute top-3 left-3">
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full backdrop-blur-md flex items-center gap-1 ${
            active !== false
              ? 'bg-emerald-500/90 text-white'
              : 'bg-red-500/90 text-white'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            {active !== false ? 'التسجيل مفتوح' : 'مغلق مؤقتاً'}
          </span>
        </div>

        {/* Bottom Title on Image */}
        <div className="absolute bottom-3 right-3 left-3 text-white">
          <h3 className="font-bold text-lg leading-snug drop-shadow-sm group-hover:text-light-blue transition-colors">
            {title}
          </h3>
          {frenchTitle && (
            <p className="text-blue-100 text-xs font-medium drop-shadow-sm mt-0.5" dir="ltr">
              {frenchTitle}
            </p>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Short Description */}
        <p className="text-slate-600 text-sm leading-relaxed line-clamp-2">
          {shortDescription}
        </p>

        {/* Highlights Grid */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
          <div className="bg-light-blue/70 p-2.5 rounded-xl flex items-center gap-2 border border-blue-100">
            <Clock className="w-4 h-4 text-primary-blue flex-shrink-0" />
            <div>
              <span className="text-slate-500 block text-[10px]">المدة</span>
              <span className="font-bold text-dark-blue">{duration}</span>
            </div>
          </div>

          <div className="bg-light-blue/70 p-2.5 rounded-xl flex items-center gap-2 border border-blue-100">
            <GraduationCap className="w-4 h-4 text-dark-blue flex-shrink-0" />
            <div>
              <span className="text-slate-500 block text-[10px]">المستوى</span>
              <span className="font-bold text-dark-blue truncate block max-w-[120px]" title={level}>
                {level?.includes('البكالوريا') ? 'البكالوريا' : 'الثالثة إعدادي'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons: Details & Registration */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <Link
            to={`/inscription?training=${encodeURIComponent(title)}&level=${encodeURIComponent(category)}`}
            className="flex-1 text-center py-2.5 px-3 bg-accent-red hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all duration-200"
          >
            سجل الآن
          </Link>

          <Link
            to={`/formations/${slug}`}
            className="inline-flex items-center justify-center gap-1 py-2.5 px-3 bg-light-blue hover:bg-blue-100 text-dark-blue rounded-xl text-xs font-bold transition-all duration-200"
          >
            <span>التفاصيل</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
