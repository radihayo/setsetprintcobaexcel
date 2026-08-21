import React from 'react';
import { School, Sparkles, Building2 } from 'lucide-react';

interface SponsorBadgeProps {
  variant?: 'compact' | 'full' | 'header' | 'footer' | 'hero';
  className?: string;
}

export const SponsorBadge: React.FC<SponsorBadgeProps> = ({
  variant = 'compact',
  className = '',
}) => {
  if (variant === 'header') {
    return (
      <div className={`flex items-center gap-2 pl-3 border-l border-slate-200 ${className}`}>
        <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center shrink-0 shadow-2xs">
          <School className="w-4 h-4" />
        </div>
        <div className="text-left hidden lg:block">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block leading-tight">
            Supported by
          </span>
          <span className="text-[11px] font-extrabold text-slate-700 leading-tight">
            Koperasi SMAN 19 Surabaya
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-white/90 backdrop-blur-md border border-[#019add]/30 shadow-md shadow-[#019add]/10 ${className}`}>
        <div className="w-7 h-7 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
          <Building2 className="w-4 h-4" />
        </div>
        <div className="text-left">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#019add] block leading-none">
            Supported by
          </span>
          <span className="text-xs font-black text-slate-900 leading-tight">
            Koperasi SMAN 19 Surabaya
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className={`flex flex-col sm:flex-row items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 ${className}`}>
        <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div className="text-center sm:text-left">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Official Partnership
          </span>
          <span className="text-xs font-black text-slate-800">
            Support by Koperasi Siswa SMAN 19 Surabaya
          </span>
          <p className="text-[10px] text-slate-500 mt-0.5">
            Unit Usaha Digitalisasi Percetakan Mandiri Sekolah
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 ${className}`}>
      <div className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center shrink-0 text-xs">
        <School className="w-3.5 h-3.5" />
      </div>
      <span className="text-[11px] font-bold text-slate-700">
        Support by <strong className="font-extrabold text-[#019add]">Koperasi SMAN 19 Surabaya</strong>
      </span>
    </div>
  );
};
