import React, { useState } from 'react';
import { 
  Printer, PlusCircle, Search, QrCode, LogOut, Wifi, Battery, 
  HelpCircle, Sparkles, ChevronRight, User, ArrowLeft, ShieldCheck
} from 'lucide-react';
import { ActiveTab, Order } from '../types';
import { HeroSection } from './HeroSection';
import { HowItWorks } from './HowItWorks';
import { WhyChooseUs } from './WhyChooseUs';
import { OrderForm } from './OrderForm';
import { OrderStatusView } from './OrderStatusView';
import { QueueTicketModal } from './QueueTicketModal';
import { QRCodeModal } from './QRCodeModal';
import { PointProgress } from './PointProgress';
import { AppLogo } from './AppLogo';
import { calculateCustomerPoints } from '../services/orderService';

interface MobileCustomerViewProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  pendingCount: number;
  newlyCreatedOrder: Order | null;
  trackingQueueNumber: string;
  onOrderSuccess: (order: Order) => void;
  onTrackOrderFromTicket: (queueNumber: string) => void;
  onGoHomeFromTicket: () => void;
  onSwitchRole: () => void;
}

export const MobileCustomerView: React.FC<MobileCustomerViewProps> = ({
  activeTab,
  setActiveTab,
  pendingCount,
  newlyCreatedOrder,
  trackingQueueNumber,
  onOrderSuccess,
  onTrackOrderFromTicket,
  onGoHomeFromTicket,
  onSwitchRole,
}) => {
  const [isQROpen, setIsQROpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 py-0 sm:py-6 flex flex-col items-center justify-center font-sans selection:bg-blue-600 selection:text-white">
      {/* Mobile Portrait Phone Frame */}
      <div className="w-full max-w-[440px] min-h-screen sm:min-h-[860px] sm:max-h-[94vh] bg-slate-50 sm:rounded-[44px] sm:border-[8px] sm:border-slate-800 sm:shadow-2xl flex flex-col overflow-hidden relative">
        
        {/* Top Mobile Device Status Bar */}
        <div className="bg-white px-6 pt-3 pb-1 flex items-center justify-between text-[11px] font-black text-slate-800 border-b border-slate-100 select-none shrink-0">
          <span>09:41</span>
          <div className="w-24 h-4 bg-slate-900 rounded-full mx-auto hidden sm:block" />
          <div className="flex items-center gap-1.5 text-slate-700">
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Mobile App Header Bar */}
        <header className="bg-white/95 backdrop-blur-md px-4 py-3 border-b border-slate-200 flex items-center justify-between shrink-0 sticky top-0 z-30 shadow-xs">
          <button
            onClick={() => setActiveTab('BERANDA')}
            className="flex items-center gap-2 text-left cursor-pointer focus:outline-hidden"
          >
            <AppLogo size="sm" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-sm tracking-tighter text-blue-950">
                  SATSET<span className="text-blue-600"> PRINT</span>
                </span>
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black uppercase bg-blue-100 text-blue-800">
                  Siswa
                </span>
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsQROpen(true)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
              title="Scan QR Kelas"
            >
              <QrCode className="w-4 h-4 text-blue-600" />
            </button>

            <button
              onClick={onSwitchRole}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
              title="Ganti ke Mode Petugas"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-[11px]">Petugas</span>
            </button>
          </div>
        </header>

        {/* Scrollable Main Content Container */}
        <main className="flex-1 overflow-y-auto pb-24 bg-slate-50">
          {newlyCreatedOrder ? (
            <div className="p-4">
              <QueueTicketModal
                order={newlyCreatedOrder}
                onTrackOrder={onTrackOrderFromTicket}
                onGoHome={onGoHomeFromTicket}
              />
            </div>
          ) : (
            <>
              {/* TAB: BERANDA */}
              {activeTab === 'BERANDA' && (
                <div className="p-4 space-y-4">
                  {/* Compact Mobile Poster Banner */}
                  <div className="bg-blue-600 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg shadow-blue-600/20">
                    <div className="relative z-10 space-y-3">
                      <span className="px-2 py-0.5 rounded-md bg-white/20 text-[10px] font-black uppercase tracking-wider">
                        Print Tanpa Antre di Koperasi
                      </span>
                      <h2 className="text-3xl font-black tracking-tighter leading-tight">
                        MAU PRINT <br /> APA HARI INI?
                      </h2>
                      <p className="text-xs text-blue-100 font-medium">
                        Pesan langsung dari kelas via HP, pantau antrean live, dan ambil saat sudah dicetak.
                      </p>
                      <button
                        onClick={() => setActiveTab('PESAN_PRINT')}
                        className="w-full py-3.5 bg-white hover:bg-blue-50 active:scale-95 text-blue-600 font-black text-sm rounded-2xl shadow-md transition-transform flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>Pesan Print Sekarang</span>
                      </button>
                    </div>
                    <div className="absolute -right-6 -bottom-6 opacity-15 pointer-events-none">
                      <Printer className="w-40 h-40 text-white" />
                    </div>
                  </div>

                  {/* 4 Steps Quick Process Cards */}
                  <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-black text-slate-900 text-sm">Alur Pesan Cepat</h3>
                      <button
                        onClick={() => setActiveTab('CARA_KERJA')}
                        className="text-[11px] font-bold text-blue-600 flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Selengkapnya</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-3 bg-orange-50/70 border border-orange-100 rounded-2xl">
                        <span className="w-6 h-6 rounded-full bg-orange-200 text-orange-700 font-black text-[10px] flex items-center justify-center mb-1.5">
                          01
                        </span>
                        <div className="font-bold text-slate-900 text-xs">Upload File</div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Pilih PDF dari HP</p>
                      </div>

                      <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-2xl">
                        <span className="w-6 h-6 rounded-full bg-blue-200 text-blue-700 font-black text-[10px] flex items-center justify-center mb-1.5">
                          02
                        </span>
                        <div className="font-bold text-slate-900 text-xs">Atur Cetak</div>
                        <p className="text-[10px] text-slate-500 mt-0.5">A4/F4 & B/W/Warna</p>
                      </div>

                      <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-2xl">
                        <span className="w-6 h-6 rounded-full bg-emerald-200 text-emerald-700 font-black text-[10px] flex items-center justify-center mb-1.5">
                          03
                        </span>
                        <div className="font-bold text-slate-900 text-xs">Tunggu Notif</div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Pantau status live</p>
                      </div>

                      <div className="p-3 bg-purple-50/70 border border-purple-100 rounded-2xl">
                        <span className="w-6 h-6 rounded-full bg-purple-200 text-purple-700 font-black text-[10px] flex items-center justify-center mb-1.5">
                          04
                        </span>
                        <div className="font-bold text-slate-900 text-xs">Ambil Selesai</div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Ambil di koperasi</p>
                      </div>
                    </div>
                  </div>

                  {/* Antrean Koperasi Live Status Widget */}
                  <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <h3 className="font-black text-slate-900 text-sm">Status Antrean Koperasi</h3>
                      </div>
                      <span className="bg-blue-100 text-blue-800 text-[10px] px-2.5 py-0.5 rounded-full font-black">
                        {pendingCount} Dalam Antrean
                      </span>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Sudah Pesan?</div>
                        <div className="text-xs font-bold text-slate-800">Cek proses nomor antreanmu</div>
                      </div>
                      <button
                        onClick={() => setActiveTab('CEK_PESANAN')}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
                      >
                        Cek Status
                      </button>
                    </div>
                  </div>

                  {/* SATSET Point Rewards */}
                  <div>
                    <PointProgress
                      pointData={calculateCustomerPoints('081234567890', 'Ahmad Fauzi')}
                      compact
                    />
                  </div>
                </div>
              )}

              {/* TAB: PESAN_PRINT */}
              {activeTab === 'PESAN_PRINT' && (
                <div className="p-4">
                  <OrderForm
                    onOrderSuccess={onOrderSuccess}
                    onCancel={() => setActiveTab('BERANDA')}
                  />
                </div>
              )}

              {/* TAB: CEK_PESANAN */}
              {activeTab === 'CEK_PESANAN' && (
                <div className="p-4">
                  <OrderStatusView
                    initialQueueNumber={trackingQueueNumber}
                    onOrderNewClick={() => setActiveTab('PESAN_PRINT')}
                  />
                </div>
              )}

              {/* TAB: CARA_KERJA */}
              {activeTab === 'CARA_KERJA' && (
                <div className="p-4 space-y-4">
                  <HowItWorks />
                  <WhyChooseUs onOrderClick={() => setActiveTab('PESAN_PRINT')} />
                </div>
              )}
            </>
          )}
        </main>

        {/* Mobile Portrait Bottom Navigation Bar */}
        <nav className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 px-2 py-2 text-center text-xs z-30 shrink-0 shadow-lg">
          <button
            onClick={() => setActiveTab('BERANDA')}
            className={`py-1 rounded-xl flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'BERANDA' ? 'text-blue-600 font-black' : 'text-slate-400 font-semibold'
            }`}
          >
            <Printer className="w-5 h-5" />
            <span className="text-[10px]">Beranda</span>
          </button>

          <button
            onClick={() => setActiveTab('PESAN_PRINT')}
            className={`py-1 rounded-xl flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'PESAN_PRINT' ? 'text-blue-600 font-black' : 'text-slate-400 font-semibold'
            }`}
          >
            <PlusCircle className="w-5 h-5" />
            <span className="text-[10px]">Pesan</span>
          </button>

          <button
            onClick={() => setActiveTab('CEK_PESANAN')}
            className={`py-1 rounded-xl flex flex-col items-center gap-1 transition-colors cursor-pointer relative ${
              activeTab === 'CEK_PESANAN' ? 'text-blue-600 font-black' : 'text-slate-400 font-semibold'
            }`}
          >
            <Search className="w-5 h-5" />
            <span className="text-[10px]">Cek Status</span>
            {pendingCount > 0 && (
              <span className="absolute top-0 right-5 w-2 h-2 rounded-full bg-amber-500" />
            )}
          </button>

          <button
            onClick={() => setIsQROpen(true)}
            className="py-1 rounded-xl flex flex-col items-center gap-1 text-slate-400 font-semibold hover:text-blue-600 transition-colors cursor-pointer"
          >
            <QrCode className="w-5 h-5 text-blue-600" />
            <span className="text-[10px]">QR Kelas</span>
          </button>
        </nav>

        {/* Global QR Code Modal */}
        <QRCodeModal
          isOpen={isQROpen}
          onClose={() => setIsQROpen(false)}
          onStartOrder={() => {
            setIsQROpen(false);
            setActiveTab('PESAN_PRINT');
          }}
        />
      </div>
    </div>
  );
};
