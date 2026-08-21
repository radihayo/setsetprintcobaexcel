import React, { useState, useEffect } from 'react';
import { 
  Search, Clock, CheckCircle2, AlertCircle, FileText, User, School, Phone, Bell, 
  Sparkles, RefreshCw, Printer, ArrowRight, Banknote, QrCode, Eye, MessageSquare
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { getOrderByQueueNumber, getOrders, subscribeToOrders } from '../services/orderService';
import { formatRupiah } from '../utils/pricing';
import { formatEstimatedTime } from '../utils/timeEstimator';
import { PointProgress } from './PointProgress';
import { calculateCustomerPoints } from '../services/orderService';
import { WhatsAppNotificationModal } from './WhatsAppNotificationModal';
import { PdfPreviewModal } from './PdfPreviewModal';

interface OrderStatusViewProps {
  initialQueueNumber?: string;
  onOrderNewClick: () => void;
}

const STATUS_STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  {
    key: 'MENUNGGU_PEMBAYARAN',
    label: 'Menunggu Bayar',
    desc: 'Wajib bayar di kasir koperasi dahulu (Cash)',
  },
  {
    key: 'MENUNGGU_ANTREAN',
    label: 'Antrean Cetak',
    desc: 'Lunas & masuk giliran antrean mesin printer',
  },
  {
    key: 'SEDANG_DICETAK',
    label: 'Sedang Dicetak',
    desc: 'Dokumen sedang diproses mesin cetak',
  },
  {
    key: 'SIAP_DIAMBIL',
    label: 'Siap Diambil',
    desc: 'Hasil cetak siap diambil di etalase',
  },
  {
    key: 'SELESAI_DIAMBIL',
    label: 'Selesai',
    desc: 'Transaksi selesai & dokumen telah diterima',
  },
];

export const OrderStatusView: React.FC<OrderStatusViewProps> = ({
  initialQueueNumber = '',
  onOrderNewClick,
}) => {
  const [searchInput, setSearchInput] = useState(initialQueueNumber);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSimulatingNotification, setIsSimulatingNotification] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    const all = getOrders();
    setRecentOrders(all.slice(0, 5));

    if (initialQueueNumber) {
      handleSearch(initialQueueNumber);
    } else if (all.length > 0) {
      // Default to the first order for instant preview demo
      handleSearch(all[0].queueNumber);
    }

    const unsubscribe = subscribeToOrders((updatedOrders) => {
      setRecentOrders(updatedOrders.slice(0, 5));
      if (currentOrder) {
        const refreshed = updatedOrders.find((o) => o.orderId === currentOrder.orderId);
        if (refreshed) {
          setCurrentOrder(refreshed);
        }
      }
    });

    return () => unsubscribe();
  }, [initialQueueNumber]);

  const handleSearch = (queueToSearch: string) => {
    const clean = queueToSearch.trim();
    if (!clean) {
      setErrorMessage('Ketik nomor antrean yang ingin dicari (contoh: SP-001)');
      setCurrentOrder(null);
      setSearched(true);
      return;
    }

    const found = getOrderByQueueNumber(clean);
    setSearched(true);
    if (found) {
      setCurrentOrder(found);
      setErrorMessage('');
    } else {
      setCurrentOrder(null);
      setErrorMessage(`Pesanan dengan nomor antrean "${clean}" tidak ditemukan. Periksa kembali nomor antrean Anda.`);
    }
  };

  const getStepIndex = (status: OrderStatus): number => {
    switch (status) {
      case 'MENUNGGU_PEMBAYARAN': return 0;
      case 'MENUNGGU_ANTREAN': return 1;
      case 'SEDANG_DICETAK': return 2;
      case 'SIAP_DIAMBIL': return 3;
      case 'SELESAI_DIAMBIL': return 4;
      default: return 0;
    }
  };

  const currentStepIdx = currentOrder ? getStepIndex(currentOrder.status) : 0;
  const pointData = currentOrder
    ? calculateCustomerPoints(currentOrder.whatsapp, currentOrder.customerName)
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      {/* Header & Search bar */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs font-bold text-blue-600 tracking-wider uppercase bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Pelacak Antrean Real-Time
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
          Cek Status Pesanan
        </h1>
        <p className="text-sm text-slate-600">
          Masukkan nomor antrean <span className="font-mono font-bold text-slate-900">(contoh: SP-001)</span> untuk memantau proses cetak.
        </p>

        {/* Search Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch(searchInput);
          }}
          className="pt-2 flex flex-col sm:flex-row items-center gap-2 max-w-md mx-auto"
        >
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              id="input-search-queue"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Ketik SP-001..."
              className="w-full pl-10 pr-3 py-3 bg-white border border-slate-300 rounded-xl text-base font-mono font-bold uppercase tracking-wider text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-300 focus:border-blue-500 shadow-2xs"
            />
          </div>
          <button
            id="btn-search-queue-submit"
            type="submit"
            className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-sm rounded-xl shadow-md transition-all cursor-pointer shrink-0"
          >
            Cari Status
          </button>
        </form>

        {/* Quick Recent Chips */}
        {recentOrders.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5 text-xs">
            <span className="text-slate-400">Antrean Terkini:</span>
            {recentOrders.map((o) => (
              <button
                key={o.orderId}
                onClick={() => {
                  setSearchInput(o.queueNumber);
                  handleSearch(o.queueNumber);
                }}
                className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold border transition-colors cursor-pointer ${
                  currentOrder?.queueNumber === o.queueNumber
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {o.queueNumber} ({o.customerName.split(' ')[0]})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error state */}
      {errorMessage && (
        <div className="max-w-xl mx-auto bg-rose-50 border border-rose-200 rounded-2xl p-5 text-center text-rose-800 space-y-2">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <h4 className="font-bold text-base">Nomor Antrean Tidak Ditemukan</h4>
          <p className="text-xs text-rose-700">{errorMessage}</p>
        </div>
      )}

      {/* Found Order Card */}
      {currentOrder && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl space-y-6 animate-in fade-in duration-300">
          {/* Top Ticket Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-mono font-black text-xl shadow-md">
                {currentOrder.queueNumber}
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Nomor Antrean Siswa</div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  {currentOrder.customerName}
                </h2>
                <div className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-slate-700">{currentOrder.className}</span>
                  {currentOrder.studentCardNumber && (
                    <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono text-[11px] font-bold border border-blue-200">
                      Kartu: {currentOrder.studentCardNumber}
                    </span>
                  )}
                  {currentOrder.nikNumber && (
                    <span className="bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded font-mono text-[11px] font-bold border border-purple-200">
                      NIK: {currentOrder.nikNumber}
                    </span>
                  )}
                  <span>• WA: {currentOrder.whatsapp}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:items-end">
              <span className="text-[11px] text-slate-400">Waktu Masuk Pesanan</span>
              <span className="text-xs font-bold text-slate-700">
                {new Date(currentOrder.createdAt).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                WIB
              </span>
            </div>
          </div>

          {/* Prominent Status Callout Banners as requested */}
          {currentOrder.status === 'MENUNGGU_PEMBAYARAN' && (
            <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 text-amber-950 space-y-2 animate-pulse">
              <div className="flex items-center gap-2.5 font-black text-base text-amber-900">
                <Banknote className="w-6 h-6 text-amber-600 shrink-0" />
                <span>Wajib Bayar di Koperasi Terlebih Dahulu (Cash)</span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed font-medium">
                Pesanan Anda menggunakan metode <strong>Cash / Tunai</strong>. Silakan menuju kasir koperasi untuk membayar sejumlah <strong>{formatRupiah(currentOrder.estimatedCost)}</strong>. Setelah kasir mengonfirmasi pembayaran, petugas akan langsung memproses cetak dokumen Anda.
              </p>
            </div>
          )}

          {currentOrder.status === 'MENUNGGU_ANTREAN' && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-3 text-blue-900">
              <Clock className="w-6 h-6 text-blue-600 shrink-0" />
              <div className="text-xs leading-relaxed">
                <strong className="font-bold">Status: Lunas & Masuk Antrean Cetak.</strong> Dokumenmu sudah terdaftar di sistem mesin printer koperasi dan segera dicetak sesuai urutan antrean.
              </div>
            </div>
          )}

          {currentOrder.status === 'SEDANG_DICETAK' && (
            <div className="bg-indigo-50 border border-indigo-300 rounded-2xl p-4 sm:p-5 flex items-center gap-3 text-indigo-900 animate-pulse">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Printer className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm sm:text-base">
                  Pesananmu sedang dikerjakan oleh petugas.
                </h3>
                <p className="text-xs text-indigo-800 mt-0.5">
                  Mesin printer sedang mencetak dokumenmu. Mohon tunggu beberapa saat.
                </p>
              </div>
            </div>
          )}

          {currentOrder.status === 'SIAP_DIAMBIL' && (
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-1 bg-white/20 rounded-md">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </span>
                  <h3 className="font-black text-lg sm:text-xl tracking-tight">
                    Pesananmu sudah siap diambil! 🎉
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-emerald-100">
                  Silakan ambil pesanan di koperasi. Dokumen sudah rapi dan siap diserahkan.
                </p>
              </div>

              <button
                onClick={() => setIsSimulatingNotification(true)}
                className="px-4 py-2 bg-white text-emerald-800 hover:bg-emerald-50 active:scale-95 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-emerald-600" />
                <span>Lihat Notifikasi WA</span>
              </button>
            </div>
          )}

          {currentOrder.status === 'SELESAI_DIAMBIL' && (
            <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 flex items-center gap-3 text-slate-800">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div className="text-xs leading-relaxed">
                <strong className="font-bold">Transaksi Selesai.</strong> Dokumen telah diambil pada{' '}
                {currentOrder.pickedUpAt
                  ? new Date(currentOrder.pickedUpAt).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'koperasi'}{' '}
                WIB. Terima kasih telah menggunakan SATSET PRINT!
              </div>
            </div>
          )}

          {/* Progress Timeline 5 Steps */}
          <div className="py-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-4">
              Tahapan Pengerjaan Dokumen
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 relative">
              {STATUS_STEPS.map((step, idx) => {
                const isPassed = idx < currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <div
                    key={step.key}
                    className={`p-3 rounded-2xl border transition-all flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-blue-50/80 border-blue-600 text-blue-950 ring-2 ring-blue-300 shadow-xs'
                        : isPassed
                        ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                            isCurrent
                              ? 'bg-blue-600 text-white animate-pulse'
                              : isPassed
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {isPassed ? '✓' : idx + 1}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-wider">
                          {isCurrent ? 'Saat ini' : isPassed ? 'Selesai' : 'Nanti'}
                        </span>
                      </div>

                      <div className="font-bold text-xs">{step.label}</div>
                      <p className="text-[10px] mt-1 text-slate-500 leading-tight">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
            {/* File Info */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                File & Spesifikasi
              </span>
              <div className="flex items-center justify-between gap-2 text-slate-900 font-bold">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate">{currentOrder.fileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[11px] font-bold flex items-center gap-1 border border-blue-200 transition-colors shrink-0 cursor-pointer"
                  title="Lihat Pratinjau Dokumen Siswa"
                >
                  <Eye className="w-3 h-3" />
                  <span>Pratinjau File</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-600 pt-1">
                <div>
                  <span className="text-slate-400 block text-[10px]">Ukuran / Kertas:</span>
                  <span className="font-semibold text-slate-800">
                    {currentOrder.paperSize} ({currentOrder.paperType === 'BUFFALO' ? 'Buffalo' : 'HVS'})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Warna:</span>
                  <span className="font-semibold text-slate-800">
                    {currentOrder.printColor === 'HITAM_PUTIH'
                      ? 'Hitam Putih'
                      : currentOrder.printColor === 'BERWARNA'
                      ? 'Berwarna'
                      : currentOrder.printColor === 'FULL_WARNA'
                      ? 'Full Warna'
                      : 'Campuran (B&W + Warna)'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Halaman:</span>
                  <span className="font-semibold text-slate-800">
                    {currentOrder.selectedPages}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Rangkap:</span>
                  <span className="font-semibold text-slate-800">
                    {currentOrder.copies} rangkap
                  </span>
                </div>
              </div>
              {currentOrder.notes && (
                <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-200/60">
                  <span className="text-slate-400">Catatan:</span> {currentOrder.notes}
                </div>
              )}
            </div>

            {/* Cost & Payment & Wait Estimation */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Biaya & Metode Bayar
                </span>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-slate-600">Total Biaya:</span>
                  <span className="text-xl font-black text-blue-600 font-mono">
                    {formatRupiah(currentOrder.estimatedCost)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between mt-1 text-slate-600">
                  <span>Metode Pembayaran:</span>
                  <span className={`font-bold ${
                    currentOrder.paymentStatus === 'PAID' ? 'text-emerald-700' : 'text-amber-700'
                  }`}>
                    {currentOrder.paymentMethod === 'CASH'
                      ? currentOrder.paymentStatus === 'PAID'
                        ? 'Tunai (Lunas)'
                        : 'Tunai (Wajib Bayar di Kasir)'
                      : 'QRIS (Lunas Otomatis)'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between mt-1 text-slate-600">
                  <span>Estimasi Waktu:</span>
                  <span className="font-bold text-amber-700">
                    {formatEstimatedTime(currentOrder.estimatedTime)}
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-500">
                Lokasi Pengambilan: <strong className="text-slate-800">Koperasi Sekolah Lantai 1</strong> (Buka jam 07:00 - 15:30 WIB).
              </div>
            </div>
          </div>

          {/* Loyalty point for this customer */}
          {pointData && (
            <div className="pt-2">
              <PointProgress pointData={pointData} />
            </div>
          )}

          {/* Action buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => handleSearch(currentOrder.queueNumber)}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Status Pesanan</span>
            </button>

            <button
              onClick={onOrderNewClick}
              className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <span>Pesan Dokumen Lainnya</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Simulated WhatsApp notification preview */}
      <WhatsAppNotificationModal
        isOpen={isSimulatingNotification}
        onClose={() => setIsSimulatingNotification(false)}
        order={currentOrder}
      />

      {/* PDF & Document Preview Modal */}
      <PdfPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        file={null}
        fileName={currentOrder?.fileName || 'Dokumen_Siswa.pdf'}
        fileDataUrl={currentOrder?.fileData}
        totalPages={currentOrder?.totalPages || currentOrder?.calculatedPages || 1}
        highlightedPages={currentOrder?.selectedPages}
      />
    </div>
  );
};
