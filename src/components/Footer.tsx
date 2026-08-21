import React from 'react';
import { Zap, Heart, ShieldCheck, QrCode } from 'lucide-react';
import { ActiveTab } from '../types';
import { AppLogo } from './AppLogo';
import { SponsorBadge } from './SponsorBadge';

interface FooterProps {
  setActiveTab: (tab: ActiveTab) => void;
  onOpenQR: () => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab, onOpenQR }) => {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Support by Koperasi SMAN 19 Surabaya Feature Box */}
        <div className="mb-10 pb-8 border-b border-slate-200/80 flex flex-col md:flex-row items-center justify-between gap-4">
          <SponsorBadge variant="footer" className="w-full md:w-auto" />
          <div className="text-right hidden md:block">
            <span className="text-xs font-bold text-slate-700 block">SMAN 19 Surabaya</span>
            <span className="text-[11px] text-slate-500">Jl. Kedung Cowek No. 390, Surabaya</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand Col */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              <AppLogo size="sm" />
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                SATSET<span className="text-[#019add]"> PRINT</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              "Print Tanpa Antre, Tinggal Tunggu di Kelas." Layanan digital pemesanan cetak tugas sekolah yang praktis, cepat, dan transparan.
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Unit Layanan Koperasi Siswa SMAN 19 Surabaya</span>
            </div>
          </div>

          {/* Quick Nav Col */}
          <div className="md:col-span-4 space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Navigasi Siswa
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button
                  onClick={() => setActiveTab('BERANDA')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Beranda Utama
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('PESAN_PRINT')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Pesan Print Dokumen
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('CEK_PESANAN')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Cek Status Nomor Antrean
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('CARA_KERJA')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  Panduan & Cara Kerja
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenQR}
                  className="hover:text-blue-600 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Scan QR Kelas</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Petugas & Info Col */}
          <div className="md:col-span-3 space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Akses Pengelola
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Khusus petugas koperasi sekolah untuk memproses dan memperbarui status antrean cetak.
            </p>
            <button
              onClick={() => setActiveTab('DASHBOARD_PETUGAS')}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Masuk Dashboard Petugas</span>
            </button>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="mt-12 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© 2026 SATSET PRINT — Koperasi Sekolah. Semua hak dilindungi.</p>
          <div className="flex items-center gap-1 text-[11px]">
            <span>Dibuat untuk kemudahan siswa & koperasi sekolah</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
