import React, { useState } from 'react';
import { Gift, Award, Sparkles, ShoppingBag, Check, Copy } from 'lucide-react';
import { CustomerPoint } from '../types';

interface PointProgressProps {
  pointData: CustomerPoint;
  compact?: boolean;
}

export const PointProgress: React.FC<PointProgressProps> = ({
  pointData,
  compact = false,
}) => {
  const { points, targetPoints, rewardName, claimCode } = pointData;
  const percentage = Math.min(100, Math.round((points / targetPoints) * 100));
  const remaining = Math.max(0, targetPoints - points);
  const isReached = points >= targetPoints;
  const [copied, setCopied] = useState(false);

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!claimCode) return;
    navigator.clipboard.writeText(claimCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (compact) {
    return (
      <div className={`p-4 rounded-2xl text-white shadow-md transition-all ${
        isReached 
          ? 'bg-gradient-to-br from-amber-950 via-slate-900 to-amber-900 border border-amber-400/50 shadow-amber-500/10' 
          : 'bg-slate-900'
      }`}>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] uppercase tracking-widest text-amber-300 font-black flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400" />
            SATSET POINTS
          </span>
          <span className={`text-xs font-black font-mono ${isReached ? 'text-amber-400 font-bold' : 'text-white'}`}>
            {points} / {targetPoints} Poin
          </span>
        </div>
        <div className="w-full h-2 bg-white/10 rounded-full mb-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isReached ? 'bg-gradient-to-r from-amber-400 to-yellow-300' : 'bg-blue-500'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        
        {isReached ? (
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
              🎉 Target Tercapai! Klaim {rewardName}
            </p>
            <div className="flex items-center justify-between gap-2 bg-black/40 px-2.5 py-1.5 rounded-xl text-[10px]">
              <span className="font-mono text-white font-bold">Kode: {claimCode}</span>
              <button
                onClick={handleCopyCode}
                className="text-amber-300 hover:text-white font-black flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[10px] leading-relaxed text-slate-300 font-medium">
            {remaining} poin lagi untuk klaim {rewardName} gratis di koperasi!
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`text-white rounded-3xl p-6 shadow-xl relative overflow-hidden transition-all ${
      isReached
        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 border border-amber-400/40 shadow-amber-500/10'
        : 'bg-slate-900 border border-slate-800'
    }`}>
      <div className="flex items-start justify-between gap-4 mb-4 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className={`p-1.5 rounded-xl shadow-xs ${isReached ? 'bg-amber-500 text-slate-950' : 'bg-blue-600 text-white'}`}>
              <Sparkles className="w-4 h-4 fill-current" />
            </span>
            <h3 className="font-black text-xl tracking-tight text-white">SATSET POINT</h3>
            <span className={`text-[10px] uppercase font-black tracking-widest px-2.5 py-0.5 rounded-full ${
              isReached ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'bg-white/10 text-blue-300'
            }`}>
              {isReached ? '⭐ Target Tercapai' : 'Loyalty Siswa'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Setiap transaksi kelipatan Rp 15.000 dapat 1 poin apresiasi koperasi.
          </p>
        </div>

        <div className="text-right shrink-0">
          <div className={`text-3xl font-black font-mono tracking-tight ${isReached ? 'text-amber-400' : 'text-blue-400'}`}>
            {points} <span className="text-sm font-semibold text-slate-400">/ {targetPoints} Poin</span>
          </div>
        </div>
      </div>

      {/* Visual Progress Bar */}
      <div className="space-y-2 relative z-10">
        <div className="w-full bg-white/10 rounded-full h-3 p-0.5 overflow-hidden">
          <div
            className={`h-2 rounded-full transition-all duration-700 ${
              isReached
                ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200'
                : 'bg-gradient-to-r from-blue-500 to-indigo-400'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* 10-step tick indicator */}
        <div className="flex justify-between items-center px-1 text-[10px] text-slate-400 font-mono">
          {[...Array(targetPoints + 1)].map((_, i) => (
            <span key={i} className={i <= points ? (isReached ? 'text-amber-400 font-black' : 'text-blue-400 font-black') : ''}>
              {i}
            </span>
          ))}
        </div>
      </div>

      {/* Target Reward Banner */}
      <div className={`mt-5 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs relative z-10 border ${
        isReached
          ? 'bg-amber-400/10 border-amber-400/30'
          : 'bg-white/5 border-white/10'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isReached
              ? 'bg-amber-400 text-amber-950 font-black'
              : 'bg-blue-600/30 border border-blue-400/30 text-blue-300'
          }`}>
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <div className={`font-black text-sm ${isReached ? 'text-amber-300' : 'text-white'}`}>
              {rewardName}
            </div>
            <div className="text-slate-400 text-xs mt-0.5">
              {isReached ? (
                <span className="text-amber-200 font-bold">
                  🎉 Selamat! Tunjukkan kode <strong>{claimCode}</strong> ke petugas koperasi untuk ambil reward.
                </span>
              ) : (
                <span>Kumpulkan {remaining} poin lagi untuk klaim hadiah Totebag Siswa GRATIS</span>
              )}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          {isReached ? (
            <button
              onClick={handleCopyCode}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-amber-950 font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-950" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin' : 'Salin Kode Klaim'}</span>
            </button>
          ) : (
            <span className="text-xs font-black text-blue-300 bg-white/10 px-3 py-1 rounded-xl">
              {percentage}%
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

