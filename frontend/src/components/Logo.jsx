import React from 'react';

export default function Logo({ light = false, size = 'normal', showSubtitle = true }) {
  const isLarge = size === 'large';
  const isSmall = size === 'small';

  const imageDimensions = isLarge 
    ? 'w-16 h-16 sm:w-20 sm:h-20' 
    : isSmall 
    ? 'w-9 h-9 sm:w-10 sm:h-10' 
    : 'w-11 h-11 sm:w-12 sm:h-12 lg:w-14 lg:h-14';

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Official Emblem Image - Preserving original colors and proportions */}
      <div className={`relative flex-shrink-0 flex items-center justify-center rounded-full transition-transform hover:scale-105 ${
        light ? 'bg-white/10 p-0.5 border border-white/20' : 'bg-white p-0.5 shadow-sm border border-slate-200'
      }`}>
        <img 
          src="/logo-official.png" 
          alt="شعار المعهد الإفريقي للتكوين الشبه طبي" 
          className={`object-contain rounded-full ${imageDimensions}`}
        />
      </div>

      {/* Official Typography */}
      <div className="flex flex-col leading-tight">
        <div className="flex items-center gap-2">
          <span className={`font-extrabold tracking-tight ${
            isLarge ? 'text-2xl' : isSmall ? 'text-sm' : 'text-base sm:text-lg lg:text-xl'
          } ${light ? 'text-white' : 'text-dark-blue'}`}>
            المعهد الإفريقي
          </span>
          <span className="bg-accent-red text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
            IAFPP
          </span>
        </div>
        
        <span className={`font-bold ${
          isLarge ? 'text-sm' : isSmall ? 'text-xs' : 'text-xs sm:text-sm'
        } ${light ? 'text-sky-200' : 'text-primary-blue'}`}>
          للتكوين الشبه طبي الخاص
        </span>

        {showSubtitle && (
          <span className={`text-[10px] tracking-wider font-medium uppercase mt-0.5 hidden sm:inline-block ${
            light ? 'text-slate-300' : 'text-slate-500'
          }`}>
            Institut Africain de Formation Paramédicale Privée
          </span>
        )}
      </div>
    </div>
  );
}

