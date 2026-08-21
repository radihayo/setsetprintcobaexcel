import React, { useState } from 'react';
import { 
  X, MessageSquare, Bell, CheckCheck, Smartphone, ExternalLink, 
  Printer, Send, Copy, Check
} from 'lucide-react';
import { Order } from '../types';

interface WhatsAppNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
}

export const WhatsAppNotificationModal: React.FC<WhatsAppNotificationModalProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !order) return null;

  // Format clean Indonesian phone number for wa.me URL
  let cleanPhone = order.whatsapp.replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('08')) {
    cleanPhone = '628' + cleanPhone.slice(2);
  } else if (cleanPhone.startsWith('8')) {
    cleanPhone = '62' + cleanPhone;
  }

  const messageText = `Halo ${order.customerName} (${order.className}),\n\nPesanan cetak dokumen Anda dengan nomor antrean *${order.queueNumber}* SUDAH SELESAI DICETAK dan SIAP DIAMBIL di Koperasi Sekolah! 🖨️✨\n\n📄 File: ${order.fileName}\n💵 Total Biaya: Rp ${order.estimatedCost.toLocaleString('id-ID')}\n\nSilakan tunjukkan nomor antrean *${order.queueNumber}* ke petugas loket koperasi saat pengambilan. Terima kasih! 🙏`;

  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;

  const handleCopyText = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
              <Bell className="w-4 h-4 animate-bounce" />
            </span>
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800">
              Kirim Notifikasi WhatsApp
            </span>
          </div>

          <h3 className="text-xl font-black text-slate-950">Pesanan Siap Diambil!</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Kirim pemberitahuan langsung ke WhatsApp siswa di nomor <strong className="text-slate-800">{order.whatsapp}</strong>.
          </p>

          {/* WhatsApp Chat UI Preview */}
          <div className="my-4 bg-[#e5ddd5] rounded-2xl p-4 border border-slate-300 shadow-inner">
            {/* Header of simulated chat */}
            <div className="bg-[#075e54] text-white px-3 py-2 -mx-4 -mt-4 mb-3 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
                  SP
                </div>
                <div className="leading-tight min-w-0">
                  <div className="text-xs font-bold truncate">Koperasi Sekolah SATSET</div>
                  <div className="text-[10px] text-emerald-200">Official Print Bot</div>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-700 px-2 py-0.5 rounded-full font-semibold">Online</span>
            </div>

            {/* Chat bubble */}
            <div className="bg-white rounded-xl rounded-tl-xs p-3.5 shadow-xs max-w-[95%] space-y-1.5 text-xs text-slate-800 relative">
              <div className="font-bold text-emerald-800 text-[11px] flex items-center gap-1 pb-1 border-b border-slate-100">
                <Printer className="w-3.5 h-3.5 text-emerald-600" />
                <span>NOTIFIKASI CETAK SELESAI</span>
              </div>
              <p className="leading-relaxed whitespace-pre-wrap text-[11px]">
                {messageText}
              </p>
              <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 pt-1">
                <span>Baru saja</span>
                <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
              </div>
            </div>
          </div>

          {/* Action Buttons for Direct WhatsApp */}
          <div className="space-y-2 pt-1">
            <button
              onClick={handleOpenWhatsApp}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Buka & Kirim Pesan via WhatsApp (wa.me)</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyText}
                className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Teks Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Salin Pesan WA</span>
                  </>
                )}
              </button>

              <button
                onClick={onClose}
                className="w-1/2 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Tutup Jendela
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
