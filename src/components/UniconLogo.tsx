import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  withText?: boolean;
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  className = '',
  withText = false,
  subtitle,
}) => {
  const sizeMap = {
    sm: { box: 'w-7 h-7', svg: 16, text: 'text-sm', sub: 'text-[10px]' },
    md: { box: 'w-8 h-8 sm:w-9 sm:h-9', svg: 20, text: 'text-base', sub: 'text-[11px]' },
    lg: { box: 'w-11 h-11', svg: 24, text: 'text-lg', sub: 'text-xs' },
    xl: { box: 'w-14 h-14', svg: 30, text: 'text-2xl', sub: 'text-sm' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Geometric Nova Nexus Prism Emblem */}
      <div
        className={`relative ${currentSize.box} rounded-xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 p-[1.5px] shadow-lg shadow-indigo-500/20 flex-shrink-0 group`}
      >
        <div className="w-full h-full bg-[#0B0B12] rounded-[10.5px] flex items-center justify-center overflow-hidden relative">
          {/* Subtle Ambient Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 via-purple-500/15 to-emerald-400/15 opacity-80 group-hover:opacity-100 transition-opacity" />

          {/* Futuristic Nova Star & Compass Icon */}
          <svg
            width={currentSize.svg}
            height={currentSize.svg}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 drop-shadow-[0_1px_3px_rgba(99,102,241,0.6)]"
          >
            <defs>
              <linearGradient id="novaCore" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#C084FC" />
              </linearGradient>
              <linearGradient id="novaBeams" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
            </defs>

            {/* Central 4-Point Prism Star */}
            <path
              d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
              fill="url(#novaCore)"
            />

            {/* Faceted Star Shards */}
            <path
              d="M12 2L14.2 9.8L12 12L9.8 9.8L12 2Z"
              fill="#FFFFFF"
              fillOpacity="0.35"
            />
            <path
              d="M12 22L14.2 14.2L12 12L9.8 14.2L12 22Z"
              fill="#0F0F1A"
              fillOpacity="0.25"
            />

            {/* Corner Energy Orbit Points */}
            <circle cx="6" cy="6" r="1.2" fill="#38BDF8" />
            <circle cx="18" cy="6" r="1.2" fill="#C084FC" />
            <circle cx="18" cy="18" r="1.2" fill="#34D399" />
            <circle cx="6" cy="18" r="1.2" fill="#818CF8" />

            {/* Center Nexus Eye */}
            <circle cx="12" cy="12" r="1.8" fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      {withText && (
        <div className="flex flex-col justify-center leading-tight">
          <div className="flex items-center gap-1.5">
            <span className={`font-extrabold text-white tracking-tight ${currentSize.text}`}>
              Skill<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-emerald-400">Nova</span>
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-bold text-indigo-300 uppercase tracking-wide">
              AI
            </span>
          </div>
          {subtitle && (
            <span className={`text-slate-400 font-medium ${currentSize.sub}`}>
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// Aliased export for compatibility
export const UniconLogo = BrandLogo;
