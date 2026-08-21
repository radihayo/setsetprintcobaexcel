import React, { useEffect } from 'react';
import { 
  CheckCircle2, Clock, Calculator, Calendar, ArrowRight, Home, Copy, Check, 
  Share2, Banknote, QrCode, AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Order } from '../types';
import { formatRupiah } from '../utils/pricing';
import { formatEstimatedTime } from '../utils/timeEstimator';
import { PointProgress } from './PointProgress';
import { calculateCustomerPoints } from '../services/orderService';
import { SponsorBadge } from './SponsorBadge';

interface QueueTicketModalProps {
  order: Order;
  onTrackOrder: (queueNumber: string) => void;
  onGoHome: () => void;
}

export const QueueTicketModal: React.FC<QueueTicketModalProps> = ({
  order,
  onTrackOrder,
  onGoHome,
}) => {
  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#019add', '#10b981', '#f59e0b', '#38bdf8'],
      });
    } catch {
      // ignore
    }
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(order.queueNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const pointData = calculateCustomerPoints(order.whatsapp, order.customerName);
  const formattedTime = new Date(order.createdAt).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const isCash = order.paymentMethod === 'CASH';

  return (
    <div className="max-w-xl mx-auto px-4 py-6 sm:py-10 animate-in fade-in zoom-in-95 duration-300">
      {/* Main Success Ticket Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl relative overflow-hidden">
        {/* Support Partner Badge */}
        <div className="flex justify-center mb-4">
          <SponsorBadge variant="compact" />
        </div>

        {/* Decorative Top Pill */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-xs">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-black uppercase tracking-wider">
            Pesanan Berhasil Dikirim!
          </span>

          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
            {isCash ? 'Menunggu Pembayaran' : 'Pesanan Masuk Antrean'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto font-medium">
            {isCash
              ? 'Pesanan tersimpan. Silakan ke koperasi membayar tunai agar pesanan dapat diproses.'
              : 'Pesanan QRIS berhasil lunas dan langsung masuk ke sistem pengerjaan cetak.'}
          </p>
        </div>

        {/* Big Queue Ticket Graphic */}
        <div className={`my-6 rounded-3xl p-6 text-white text-center shadow-xl relative ${
          isCash ? 'bg-gradient-to-br from-amber-600 to-amber-700 shadow-amber-600/20' : 'bg-blue-600 shadow-blue-600/20'
        }`}>
          <div className="text-xs uppercase tracking-widest font-black text-blue-100 opacity-90">
            Nomor Antrean Cetak
          </div>

          {/* Big Ticket Number */}
          <div className="text-6xl sm:text-7xl font-black tracking-tight my-3 font-mono drop-shadow-sm flex items-center justify-center gap-2">
            <span>{order.queueNumber}</span>
          </div>

          {/* Copy Number Action */}
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/20 hover:bg-white/30 rounded-xl text-xs font-black transition-colors cursor-pointer text-white"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Nomor Antrean</span>
              </>
            )}
          </button>

          {/* Status Badge inside Ticket */}
          <div className="mt-5 pt-4 border-t border-white/20 flex items-center justify-center">
            {isCash ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-white text-amber-900 shadow-xs">
                <Banknote className="w-3.5 h-3.5 text-amber-600" />
                <span>Bayar Tunai di Kasir</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-400 text-emerald-950 shadow-xs">
                <QrCode className="w-3.5 h-3.5 text-emerald-950" />
                <span>Lunas via QRIS • Siap Cetak</span>
              </span>
            )}
          </div>
        </div>

        {/* Payment Warning Callout for Cash */}
        {isCash && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-300 rounded-2xl flex items-start gap-3 text-xs text-amber-900 leading-relaxed font-medium">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block text-amber-950 mb-0.5">Wajib Bayar Terlebih Dahulu:</strong>
              Karena Anda memilih metode <strong>Cash</strong>, silakan menuju ke loket koperasi untuk membayar <strong>{formatRupiah(order.estimatedCost)}</strong>. Status akan diproses setelah pembayaran diterima petugas.
            </div>
          </div>
        )}

        {/* Order Meta Info Grid */}
        <div className="grid grid-cols-3 gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center mb-6">
          <div className="p-1">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-black">Total Biaya</span>
            <span className="text-base sm:text-lg font-black text-blue-700 mt-0.5 block font-mono">
              {formatRupiah(order.estimatedCost)}
            </span>
          </div>
          <div className="p-1 border-x border-slate-200">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-black">Estimasi Waktu</span>
            <span className="text-base sm:text-lg font-black text-amber-700 mt-0.5 block">
              {formatEstimatedTime(order.estimatedTime)}
            </span>
          </div>
          <div className="p-1">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-black">Waktu Pesan</span>
            <span className="text-base sm:text-lg font-bold text-slate-800 mt-0.5 block">
              {formattedTime}
            </span>
          </div>
        </div>

        {/* SATSET Point compact preview */}
        <div className="mb-6">
          <PointProgress pointData={pointData} compact />
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            id="btn-lacak-pesanan-ticket"
            onClick={() => onTrackOrder(order.queueNumber)}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-black text-base rounded-2xl shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>Lacak Status Pesanan Ini</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            id="btn-kembali-beranda-ticket"
            onClick={onGoHome}
            className="w-full py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    </div>
  );
};
