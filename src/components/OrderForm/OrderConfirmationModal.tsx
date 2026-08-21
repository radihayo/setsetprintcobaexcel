import React, { useState, useEffect } from 'react';
import { 
  X, CheckCircle2, FileText, User, School, Phone, Layers, Palette, 
  Clock, Calculator, Loader2, Banknote, QrCode, ShieldCheck, Sparkles, AlertCircle, Check,
  Layers2, Image as ImageIcon
} from 'lucide-react';
import QRCode from 'qrcode';
import { PaperSize, PaperType, PrintColor, PageSelectionMode, PaymentMethod, MixedColorConfig, QrisConfig } from '../../types';
import { formatRupiah } from '../../utils/pricing';
import { formatEstimatedTime } from '../../utils/timeEstimator';
import { getQrisConfig, subscribeToQrisConfig } from '../../services/paymentConfigService';

interface OrderConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (paymentMethod: PaymentMethod) => Promise<void>;
  name: string;
  className: string;
  studentCardNumber?: string;
  nikNumber?: string;
  whatsapp: string;
  fileName: string;
  fileSize: string;
  paperSize: PaperSize;
  paperType: PaperType;
  printColor: PrintColor;
  mixedColorConfig?: MixedColorConfig;
  totalPages: number;
  selectedPagesDisplay: string;
  calculatedPages: number;
  copies: number;
  estimatedCost: number;
  estimatedTime: number;
  notes?: string;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  name,
  className,
  studentCardNumber,
  nikNumber,
  whatsapp,
  fileName,
  fileSize,
  paperSize,
  paperType,
  printColor,
  mixedColorConfig,
  totalPages,
  selectedPagesDisplay,
  calculatedPages,
  copies,
  estimatedCost,
  estimatedTime,
  notes,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [isQrisPaid, setIsQrisPaid] = useState(false);
  const [isSimulatingQris, setIsSimulatingQris] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [qrisConfig, setQrisConfig] = useState<QrisConfig>(getQrisConfig());
  const [generatedQrUrl, setGeneratedQrUrl] = useState<string>('');

  useEffect(() => {
    const unsub = subscribeToQrisConfig((cfg) => {
      setQrisConfig(cfg);
    });
    const current = getQrisConfig();
    setQrisConfig(current);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (paymentMethod === 'QRIS' && isOpen) {
      if (!qrisConfig.useCustomImage || !qrisConfig.customImageUrl) {
        const payload = qrisConfig.qrisString || 'SATSET-PRINT-KOPERASI-19';
        QRCode.toDataURL(
          payload,
          {
            width: 256,
            margin: 1,
            color: {
              dark: '#0f172a',
              light: '#ffffff',
            },
            errorCorrectionLevel: 'M',
          },
          (err, url) => {
            if (!err && url) {
              setGeneratedQrUrl(url);
            }
          }
        );
      }
    }
  }, [paymentMethod, isOpen, qrisConfig]);

  if (!isOpen) return null;

  const handleSimulateQrisPay = () => {
    setIsSimulatingQris(true);
    setTimeout(() => {
      setIsSimulatingQris(false);
      setIsQrisPaid(true);
      setIsAgreed(true);
    }, 600);
  };

  const handleConfirmSubmit = async () => {
    if (!isAgreed || isSubmitting) return;
    if (paymentMethod === 'QRIS' && !isQrisPaid) {
      alert('Silakan klik tombol "Simulasi Bayar QRIS Sekarang" untuk menyelesaikan pembayaran QRIS.');
      return;
    }
    setIsSubmitting(true);
    try {
      await onConfirm(paymentMethod);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getColorLabel = () => {
    if (printColor === 'HITAM_PUTIH') return 'Hitam Putih (B&W)';
    if (printColor === 'BERWARNA') return 'Berwarna Standar';
    if (printColor === 'FULL_WARNA') return 'Full Warna Buanget';
    return 'Campuran (B&W + Berwarna)';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200 relative my-8 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2 text-blue-600 mb-1">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-wider">Langkah Terakhir</span>
          </div>
          <h3 className="text-2xl font-black text-slate-950">Konfirmasi Pesanan</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih metode pembayaran dan periksa rincian sebelum dikirim ke sistem antrean koperasi.
          </p>

          {/* Detailed Summary Grid */}
          <div className="mt-4 space-y-3 bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs">
            {/* Student identity */}
            <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-200/80">
              <div>
                <span className="text-slate-500 block text-[11px]">Nama Pemesan:</span>
                <span className="font-bold text-slate-900 text-sm">{name}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Kelas / Kategori:</span>
                <span className="font-bold text-slate-900 text-sm">
                  {className}
                  {className === 'Khusus' && nikNumber && (
                    <span className="block text-[10px] font-mono text-purple-700 font-normal">
                      NIK: {nikNumber}
                    </span>
                  )}
                  {className !== 'Khusus' && studentCardNumber && (
                    <span className="block text-[10px] font-mono text-blue-700 font-normal">
                      Kartu: {studentCardNumber}
                    </span>
                  )}
                </span>
              </div>
              <div className="col-span-2 pt-1">
                <span className="text-slate-500 block text-[11px]">WhatsApp:</span>
                <span className="font-mono font-semibold text-slate-800">{whatsapp}</span>
              </div>
            </div>

            {/* Document File details */}
            <div className="py-2 pb-3 border-b border-slate-200/80">
              <span className="text-slate-500 block text-[11px] mb-1">File Dokumen / Gambar:</span>
              <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 font-medium text-slate-800">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate">{fileName}</span>
                <span className="text-slate-400 shrink-0">({fileSize})</span>
              </div>
            </div>

            {/* Print specs */}
            <div className="grid grid-cols-2 gap-3 py-1">
              <div>
                <span className="text-slate-500 block text-[11px]">Ukuran & Kertas:</span>
                <span className="font-bold text-slate-800">
                  {paperSize} ({paperType === 'BUFFALO' ? 'Kertas Buffalo' : 'Kertas HVS'})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Warna Cetak:</span>
                <span className="font-bold text-slate-800">{getColorLabel()}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Halaman:</span>
                <span className="font-bold text-slate-800">{selectedPagesDisplay}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Rangkap (Copies):</span>
                <span className="font-bold text-slate-800">{copies} rangkap</span>
              </div>
            </div>

            {/* Mixed color allocation detail if Campuran */}
            {printColor === 'CAMPURAN' && mixedColorConfig && (
              <div className="p-2.5 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1 text-[11px]">
                <span className="font-bold text-blue-900 block">Rincian Halaman Campuran:</span>
                <div className="space-y-0.5 text-slate-700">
                  {mixedColorConfig.bwCount > 0 && (
                    <div className="flex justify-between">
                      <span>• Hitam Putih ({mixedColorConfig.bwRange}):</span>
                      <strong className="font-mono text-slate-900">{mixedColorConfig.bwCount} hal</strong>
                    </div>
                  )}
                  {mixedColorConfig.colorCount > 0 && (
                    <div className="flex justify-between">
                      <span>• Berwarna Standar ({mixedColorConfig.colorRange}):</span>
                      <strong className="font-mono text-blue-700">{mixedColorConfig.colorCount} hal</strong>
                    </div>
                  )}
                  {mixedColorConfig.fullColorCount > 0 && (
                    <div className="flex justify-between">
                      <span>• Full Warna / Cover ({mixedColorConfig.fullColorRange}):</span>
                      <strong className="font-mono text-purple-700">{mixedColorConfig.fullColorCount} hal</strong>
                    </div>
                  )}
                </div>
              </div>
            )}

            {notes && (
              <div className="pt-2 border-t border-slate-200/80 text-[11px]">
                <span className="text-slate-500 block">Catatan:</span>
                <span className="italic text-slate-700">"{notes}"</span>
              </div>
            )}

            {/* Total Cost & Wait time highlight */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between bg-blue-50 p-3 rounded-xl border border-blue-100">
              <div>
                <span className="text-[10px] text-blue-600 uppercase font-black block">
                  Total Biaya
                </span>
                <span className="text-xl font-black text-blue-900 font-mono">
                  {formatRupiah(estimatedCost)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block font-medium">
                  Estimasi Waktu
                </span>
                <span className="text-sm font-black text-slate-800">
                  {formatEstimatedTime(estimatedTime)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                Pilih Metode Pembayaran <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] text-slate-400">Pilih salah satu</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Cash / Uang Tunai */}
              <div
                onClick={() => {
                  setPaymentMethod('CASH');
                  setIsQrisPaid(false);
                }}
                className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                  paymentMethod === 'CASH'
                    ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-200 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    paymentMethod === 'CASH' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <Banknote className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">Cash / Tunai</div>
                    <span className="text-[10px] text-amber-700 font-bold block">Bayar Dulu di Koperasi</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                  Konsumen wajib ke koperasi untuk membayar terlebih dahulu, baru status bisa diproses.
                </p>
              </div>

              {/* Option 2: QRIS */}
              <div
                onClick={() => setPaymentMethod('QRIS')}
                className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                  paymentMethod === 'QRIS'
                    ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-200 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    paymentMethod === 'QRIS' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">QRIS (Otomatis)</div>
                    <span className="text-[10px] text-blue-700 font-bold block">Langsung Masuk Antrean</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                  Bayar instan via QRIS, status pesanan langsung diproses tanpa antre bayar.
                </p>
              </div>
            </div>

            {/* Notice for Cash */}
            {paymentMethod === 'CASH' && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900 animate-in fade-in duration-200">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="font-bold">Aturan Pembayaran Tunai:</strong> Silakan menuju ke koperasi untuk membayar sejumlah <strong>{formatRupiah(estimatedCost)}</strong> ke petugas. Status pengerjaan akan dimulai setelah pembayaran diverifikasi oleh petugas koperasi.
                </div>
              </div>
            )}

            {/* Interactive QRIS Card */}
            {paymentMethod === 'QRIS' && (
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3 animate-in fade-in duration-200">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-blue-400" />
                    <span className="font-bold text-xs uppercase tracking-tight">
                      {qrisConfig.merchantName || 'QRIS SATSET PRINT KOPERASI'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    NMID: {qrisConfig.nmid || 'ID1029384756'}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 py-1">
                  {/* Generated QRIS Graphic or Custom Image */}
                  <div className="w-32 h-32 bg-white p-2 rounded-xl flex flex-col items-center justify-center shrink-0 shadow-inner overflow-hidden">
                    {qrisConfig.useCustomImage && qrisConfig.customImageUrl ? (
                      <img
                        src={qrisConfig.customImageUrl}
                        alt="QRIS Barcode Koperasi"
                        className="w-full h-full object-contain rounded-md"
                      />
                    ) : generatedQrUrl ? (
                      <img
                        src={generatedQrUrl}
                        alt="QRIS Barcode"
                        className="w-full h-full object-contain rounded-md"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                        <QrCode className="w-8 h-8 text-slate-300" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 text-center sm:text-left flex-1">
                    <div className="text-[11px] text-slate-400">Total Nominal Pembayaran:</div>
                    <div className="text-xl font-black font-mono text-emerald-400">
                      {formatRupiah(estimatedCost)}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      {qrisConfig.bankInfo || 'Bisa scan menggunakan GoPay, OVO, Dana, ShopeePay, BCA, Mandiri, atau Mobile Banking lainnya.'}
                    </p>
                    {qrisConfig.instructions && (
                      <p className="text-[9px] text-blue-300/80 leading-tight italic">
                        *{qrisConfig.instructions}
                      </p>
                    )}

                    {/* QRIS Status Button */}
                    {!isQrisPaid ? (
                      <button
                        type="button"
                        onClick={handleSimulateQrisPay}
                        disabled={isSimulatingQris}
                        className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isSimulatingQris ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Memverifikasi Pembayaran...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Simulasi Bayar QRIS Sekarang</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 rounded-xl text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Pembayaran QRIS Berhasil Diverifikasi!</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Agreement Checkbox */}
          <div className="mt-4">
            <label className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200 cursor-pointer select-none hover:bg-slate-100/70 transition-colors">
              <input
                id="checkbox-confirm-order"
                type="checkbox"
                checked={isAgreed}
                onChange={(e) => setIsAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-blue-600 rounded-sm focus:ring-blue-500 border-slate-300"
              />
              <span className="text-xs font-bold text-slate-800 leading-snug">
                Saya sudah memastikan file, spesifikasi cetak, dan metode pembayaran ({paymentMethod === 'CASH' ? 'Cash/Tunai di Koperasi' : 'QRIS'}) sudah sesuai.
              </span>
            </label>
          </div>

          {/* Action buttons */}
          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-1/3 py-3.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Kembali
            </button>

            <button
              type="button"
              id="btn-submit-order-final"
              onClick={handleConfirmSubmit}
              disabled={!isAgreed || isSubmitting || (paymentMethod === 'QRIS' && !isQrisPaid)}
              className={`w-2/3 py-3.5 px-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                isAgreed && !isSubmitting && (paymentMethod !== 'QRIS' || isQrisPaid)
                  ? 'bg-blue-600 hover:bg-blue-700 active:scale-95 text-white shadow-blue-600/25'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <span>Konfirmasi & Dapatkan Antrean</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
