import React from 'react';
import { ArrowRight, Search, Zap, Clock, ShieldAlert, FileText, CheckCircle2, QrCode, Printer } from 'lucide-react';
import { ActiveTab } from '../types';
import { SponsorBadge } from './SponsorBadge';

interface HeroSectionProps {
  onOrderClick: () => void;
  onTrackClick: () => void;
  onOpenQR: () => void;
  pendingCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOrderClick,
  onTrackClick,
  onOpenQR,
  pendingCount,
}) => {
  return (
    <section className="relative overflow-hidden pt-6 pb-12 md:pt-10 md:pb-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
        {/* Top Header Row with Support SMAN 19 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              Print Tanpa Antre.
            </h1>
            <p className="text-sm font-semibold text-slate-500">
              Pesan dari kelas, pantau prosesnya, dan ambil saat sudah siap.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <SponsorBadge variant="hero" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
              <span className="w-2 h-2 rounded-full bg-[#019add] animate-ping" />
              <span className="w-2 h-2 rounded-full bg-[#019add] -ml-3.5" />
              Koperasi Aktif
            </span>
          </div>
        </div>

        {/* Main Grid: Left Bold Banner + Right Live Queue Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column (8 cols): Bold Blue Poster Card */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Primary Poster Box with Bold Typography */}
            <div className="bg-blue-600 rounded-3xl p-7 sm:p-10 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center overflow-hidden relative shadow-xl shadow-blue-600/20">
              <div className="z-10 max-w-lg space-y-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-xs text-[11px] font-black uppercase tracking-wider text-white">
                  <Zap className="w-3 h-3 text-amber-300 fill-amber-300" />
                  <span>Sistem Cepat Satset</span>
                </div>
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none text-white">
                  MAU PRINT <br />
                  APA HARI INI?
                </h2>
                <p className="text-sm text-blue-100 font-medium">
                  Cukup unggah dokumen dari HP, pilih jenis cetak, dan nomor antrean langsung terbit!
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    id="hero-btn-pesan-sekarang"
                    onClick={onOrderClick}
                    className="bg-white text-blue-600 hover:bg-blue-50 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg shadow-xl shadow-blue-950/20 active:scale-95 transition-transform flex items-center gap-2 cursor-pointer"
                  >
                    <span>Pesan Print Sekarang</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <button
                    id="hero-btn-qr-kelas"
                    onClick={onOpenQR}
                    className="bg-blue-700/80 hover:bg-blue-700 text-white px-4 py-3.5 rounded-2xl font-bold text-sm border border-blue-400/30 flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <QrCode className="w-4 h-4 text-blue-200" />
                    <span>Scan QR Kelas</span>
                  </button>
                </div>
              </div>

              {/* Watermark Printer Graphic Background */}
              <div className="absolute -right-8 -bottom-10 opacity-15 pointer-events-none">
                <Printer className="w-64 h-64 text-white" />
              </div>
            </div>

            {/* Micro stats banner */}
            <div className="grid grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <div className="text-center sm:text-left px-2">
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">0 mnt</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Antre Berdiri</div>
              </div>
              <div className="text-center sm:text-left px-2 border-l border-slate-200">
                <div className="text-2xl sm:text-3xl font-black text-blue-600 tracking-tight">±10 mnt</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Estimasi Rata-rata</div>
              </div>
              <div className="text-center sm:text-left px-2 border-l border-slate-200">
                <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight">100%</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tepat Waktu</div>
              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Live Antrean Sidebar Card */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs flex-1 flex flex-col overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
                <h3 className="font-black uppercase text-xs tracking-widest text-slate-500">
                  Antrean Aktif
                </h3>
                <span className="bg-blue-600 text-white text-[10px] px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">
                  Live
                </span>
              </div>

              {/* Sample Live Queue Rows with Bold Badges */}
              <div className="p-4 sm:p-5 space-y-3 flex-1">
                <div className="flex items-center gap-3 p-3 bg-blue-50/50 border border-blue-200 rounded-2xl">
                  <div className="bg-blue-600 text-white px-2.5 py-2 rounded-xl font-black text-xs font-mono">
                    SP-001
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">Tugas_Fisika_XII.pdf</p>
                    <span className="text-[10px] text-amber-600 font-extrabold uppercase tracking-wider">
                      Sedang Dicetak
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-2xl">
                  <div className="bg-slate-100 text-slate-700 px-2.5 py-2 rounded-xl font-black text-xs font-mono">
                    SP-002
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">Makalah_Sejarah.pdf</p>
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">
                      Menunggu
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl">
                  <div className="bg-emerald-600 text-white px-2.5 py-2 rounded-xl font-black text-xs font-mono">
                    SP-003
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">Rangkuman_Biologi.pdf</p>
                    <span className="text-[10px] text-emerald-600 font-black uppercase tracking-wider">
                      Siap Diambil 🎉
                    </span>
                  </div>
                </div>
              </div>

              {/* Search bottom quick action */}
              <div className="p-4 bg-slate-50 border-t border-slate-100">
                <div className="flex justify-between items-center mb-2.5 text-xs">
                  <span className="text-slate-500 uppercase font-black text-[10px] tracking-wider">
                    Status Kamu
                  </span>
                  <span className="bg-slate-200 px-2 py-0.5 rounded-md text-slate-700 font-black text-[10px] uppercase">
                    {pendingCount} Dalam Antrean
                  </span>
                </div>
                <button
                  onClick={onTrackClick}
                  className="w-full py-2.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-slate-500" />
                  <span>Cari Nomor Antrean</span>
                </button>
              </div>
            </div>

            {/* Need Help Dark Card */}
            <div className="bg-slate-900 rounded-3xl p-4 text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-amber-400" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-xs">Butuh Bantuan Cetak?</h4>
                <p className="text-[11px] text-slate-400 truncate">Tanyakan pada petugas koperasi jika ada kendala.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
