import React from 'react';
import { Calculator, Clock, HelpCircle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { formatRupiah } from '../../utils/pricing';
import { formatEstimatedTime } from '../../utils/timeEstimator';

interface CostAndTimeCardProps {
  estimatedCost: number;
  estimatedTime: number;
  breakdown: string;
  calculatedPages: number;
  copies: number;
  pendingCount: number;
}

export const CostAndTimeCard: React.FC<CostAndTimeCardProps> = ({
  estimatedCost,
  estimatedTime,
  breakdown,
  calculatedPages,
  copies,
  pendingCount,
}) => {
  return (
    <div className="space-y-4">
      {/* 2 Column Cards: Estimasi Biaya & Estimasi Waktu */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Estimasi Biaya - Bold Blue Card */}
        <div className="bg-blue-600 text-white rounded-3xl p-6 shadow-xl shadow-blue-600/15 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          
          <div>
            <div className="flex items-center justify-between text-blue-100 text-xs font-black uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-amber-300" />
                Estimasi Biaya
              </span>
              <span className="bg-white/20 text-white px-2.5 py-0.5 rounded-lg text-[10px] font-black">
                {calculatedPages * copies} LEMBAR
              </span>
            </div>

            <div className="text-4xl sm:text-5xl font-black tracking-tighter mt-1 font-mono">
              {formatRupiah(estimatedCost)}
            </div>

            <p className="text-xs text-blue-100 mt-2.5 font-mono bg-blue-900/40 border border-blue-400/20 px-3 py-2 rounded-xl">
              {breakdown}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-[11px] text-blue-100 font-medium">
            <span>Bayar di koperasi saat ambil</span>
            <span className="font-bold text-amber-300">Tunai / QRIS</span>
          </div>
        </div>

        {/* Estimasi Waktu Tunggu - Clean Bold White Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-500 text-xs font-black uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5 text-slate-700">
                <Clock className="w-4 h-4 text-amber-500" />
                Waktu Tunggu
              </span>
              <span className="bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-lg text-[10px] font-black">
                {pendingCount} DALAM ANTREAN
              </span>
            </div>

            <div className="text-4xl sm:text-5xl font-black text-slate-950 tracking-tighter mt-1">
              {formatEstimatedTime(estimatedTime)}
            </div>

            <p className="text-xs text-slate-600 mt-2.5 leading-relaxed font-medium">
              Perkiraan cetak sesuai antrean saat ini. Siswa tetap santai belajar di kelas.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-700 font-bold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Notifikasi siap ambil otomatis
            </span>
          </div>
        </div>
      </div>

      {/* Prototype Price Disclaimer Banner */}
      <div className="bg-slate-100 border border-slate-200 rounded-2xl px-4 py-3 flex items-center gap-3 text-xs text-slate-600">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        <span className="font-medium">
          <strong className="font-black text-slate-900">Catatan Prototype:</strong> Tarif biaya di atas adalah konfigurasi simulasi awal dan dapat disesuaikan fleksibel oleh petugas di menu pengaturan.
        </span>
      </div>
    </div>
  );
};
