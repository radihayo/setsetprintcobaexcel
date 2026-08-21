import React from 'react';
import { Search, PlusCircle, ShieldCheck, QrCode, Zap, Printer } from 'lucide-react';
import { ActiveTab } from '../types';
import { AppLogo } from './AppLogo';
import { SponsorBadge } from './SponsorBadge';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  pendingCount: number;
  onOpenQR: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  pendingCount,
  onOpenQR,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        {/* Brand Logo with Bold Typography */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('BERANDA')}
            className="flex items-center gap-3 text-left group cursor-pointer focus:outline-hidden"
            id="btn-brand-logo"
          >
            <div className="group-hover:scale-105 transition-transform">
              <AppLogo size="md" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tighter text-slate-900">
                  SATSET<span className="text-[#019add]"> PRINT</span>
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200">
                  <Zap className="w-2.5 h-2.5 mr-0.5 fill-amber-500 text-amber-500" />
                  Koperasi
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-400 hidden sm:block tracking-tight">Print Tanpa Antre, Tinggal Tunggu di Kelas</p>
            </div>
          </button>

          {/* SMAN 19 & Koperasi Sponsor Badge */}
          <SponsorBadge variant="header" />
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          <button
            id="nav-btn-beranda"
            onClick={() => setActiveTab('BERANDA')}
            className={`px-4 py-2.5 rounded-xl text-sm font-black tracking-tight transition-all cursor-pointer ${
              activeTab === 'BERANDA'
                ? 'bg-blue-50 text-blue-700 font-black'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold'
            }`}
          >
            Beranda
          </button>
          <button
            id="nav-btn-cara-kerja"
            onClick={() => setActiveTab('CARA_KERJA')}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold tracking-tight transition-all cursor-pointer ${
              activeTab === 'CARA_KERJA'
                ? 'bg-blue-50 text-blue-700 font-black'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Cara Kerja
          </button>
          <button
            id="nav-btn-cek-pesanan"
            onClick={() => setActiveTab('CEK_PESANAN')}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold tracking-tight transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'CEK_PESANAN'
                ? 'bg-blue-50 text-blue-700 font-black'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Cek Status</span>
          </button>
          <button
            id="nav-btn-qr"
            onClick={onOpenQR}
            className="px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Scan QR Code Sekolah"
          >
            <QrCode className="w-4 h-4 text-blue-600" />
            <span>QR Kelas</span>
          </button>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-2.5">
          {/* Order Print Button */}
          <button
            id="header-btn-pesan-print"
            onClick={() => setActiveTab('PESAN_PRINT')}
            className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black tracking-tight shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-95 ${
              activeTab === 'PESAN_PRINT'
                ? 'bg-blue-700 text-white ring-2 ring-blue-400 ring-offset-2'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Pesan Print</span>
          </button>

          {/* Petugas Dashboard Switch */}
          <button
            id="header-btn-petugas"
            onClick={() => setActiveTab('DASHBOARD_PETUGAS')}
            className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'DASHBOARD_PETUGAS'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Masuk ke Dashboard Petugas Koperasi"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Mode Petugas</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white">
                {pendingCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile bottom nav bar */}
      <div className="md:hidden border-t border-slate-200 bg-white grid grid-cols-4 px-2 py-1.5 text-center text-xs">
        <button
          onClick={() => setActiveTab('BERANDA')}
          className={`py-1.5 rounded-md flex flex-col items-center gap-0.5 ${
            activeTab === 'BERANDA' ? 'text-blue-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>Beranda</span>
        </button>
        <button
          onClick={() => setActiveTab('PESAN_PRINT')}
          className={`py-1.5 rounded-md flex flex-col items-center gap-0.5 ${
            activeTab === 'PESAN_PRINT' ? 'text-blue-600 font-bold' : 'text-slate-500'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>Pesan</span>
        </button>
        <button
          onClick={() => setActiveTab('CEK_PESANAN')}
          className={`py-1.5 rounded-md flex flex-col items-center gap-0.5 ${
            activeTab === 'CEK_PESANAN' ? 'text-blue-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Cek</span>
        </button>
        <button
          onClick={() => setActiveTab('DASHBOARD_PETUGAS')}
          className={`py-1.5 rounded-md flex flex-col items-center gap-0.5 relative ${
            activeTab === 'DASHBOARD_PETUGAS' ? 'text-blue-600 font-bold' : 'text-slate-500'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Petugas</span>
          {pendingCount > 0 && (
            <span className="absolute top-0.5 right-4 w-2 h-2 rounded-full bg-amber-500" />
          )}
        </button>
      </div>
    </header>
  );
};
