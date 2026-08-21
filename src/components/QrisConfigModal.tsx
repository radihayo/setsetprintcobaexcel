import React, { useState, useEffect, useRef } from 'react';
import { 
  X, QrCode, Upload, Trash2, CheckCircle2, RotateCcw, Image, Sparkles, 
  Smartphone, ShieldCheck, AlertCircle, Eye, RefreshCw, Copy, Check,
  CreditCard, Store, Info
} from 'lucide-react';
import QRCode from 'qrcode';
import { QrisConfig } from '../types';
import { getQrisConfig, saveQrisConfig, resetQrisConfig } from '../services/paymentConfigService';

interface QrisConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrisConfigModal: React.FC<QrisConfigModalProps> = ({ isOpen, onClose }) => {
  const [config, setConfig] = useState<QrisConfig>(getQrisConfig());
  const [previewQrUrl, setPreviewQrUrl] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const current = getQrisConfig();
      setConfig(current);
      generateQrPreview(current.qrisString);
    }
  }, [isOpen]);

  const generateQrPreview = (payload: string) => {
    setIsGenerating(true);
    const contentToEncode = payload.trim() || 'SATSET-PRINT-KOPERASI-19';
    QRCode.toDataURL(
      contentToEncode,
      {
        width: 320,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'M',
      },
      (err, url) => {
        setIsGenerating(false);
        if (!err && url) {
          setPreviewQrUrl(url);
        }
      }
    );
  };

  if (!isOpen) return null;

  const handlePayloadChange = (val: string) => {
    setConfig((prev) => ({ ...prev, qrisString: val }));
    generateQrPreview(val);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Format file harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Ukuran gambar maksimal 5MB.');
      return;
    }

    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setConfig((prev) => ({
        ...prev,
        customImageUrl: result,
        useCustomImage: true,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveCustomImage = () => {
    setConfig((prev) => ({
      ...prev,
      customImageUrl: '',
      useCustomImage: false,
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.merchantName.trim()) {
      setErrorMsg('Nama Merchant / Koperasi wajib diisi.');
      return;
    }

    saveQrisConfig(config);
    setSuccessMsg('Pengaturan kode bayar QRIS berhasil disimpan dan langsung aktif di halaman pemesan!');
    setTimeout(() => {
      setSuccessMsg('');
      onClose();
    }, 1800);
  };

  const handleReset = () => {
    if (confirm('Kembalikan pengaturan kode bayar QRIS ke standar bawaan sistem?')) {
      const def = resetQrisConfig();
      setConfig(def);
      generateQrPreview(def.qrisString);
      setSuccessMsg('QRIS telah direset ke konfigurasi default.');
      setTimeout(() => setSuccessMsg(''), 2500);
    }
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(config.qrisString);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl border border-slate-200 relative my-6 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto text-slate-800">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-950">Ganti Kode Bayar & Barcode QRIS</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                Menu Petugas
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Ubah barcode pembayaran QRIS yang ditampilkan kepada siswa / pemesan saat checkout
            </p>
          </div>
        </div>

        {successMsg && (
          <div className="mt-4 p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs text-emerald-900 font-bold flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 p-3.5 bg-rose-50 border border-rose-300 rounded-2xl text-xs text-rose-900 font-bold flex items-center gap-2 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-5">
          {/* Main Grid: Form Inputs (Left) & Live QR Preview (Right) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Left Column: Form Settings (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              {/* Option Mode: Auto QR Code vs Custom Stiker Image */}
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-700 block mb-1.5">
                  Tipe Tampilan Barcode QRIS:
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, useCustomImage: false }))}
                    className={`py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      !config.useCustomImage
                        ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Auto Generate QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, useCustomImage: true }))}
                    className={`py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      config.useCustomImage
                        ? 'bg-white text-blue-700 shadow-sm border border-slate-200'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Image className="w-3.5 h-3.5" />
                    <span>Upload Foto Stiker</span>
                  </button>
                </div>
              </div>

              {/* Upload Foto QRIS jika Mode Upload Aktif */}
              {config.useCustomImage && (
                <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-2.5 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-blue-600" />
                      <span>Upload Gambar / Foto Barcode QRIS Koperasi</span>
                    </label>
                    {config.customImageUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveCustomImage}
                        className="text-[11px] text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus Gambar</span>
                      </button>
                    )}
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    className="block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer bg-white p-1 rounded-xl border border-slate-200"
                  />
                  <p className="text-[10px] text-slate-500">
                    Bisa foto langsung stiker barcode QRIS BCA/GoPay/Dana kasir koperasi (Maks. 5MB).
                  </p>
                </div>
              )}

              {/* Merchant Name */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Nama Merchant / Usaha Koperasi <span className="text-rose-500">*</span>:
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={config.merchantName}
                    onChange={(e) => setConfig({ ...config, merchantName: e.target.value })}
                    placeholder="Contoh: KOPERASI SMAN 19 SURABAYA"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* NMID */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  NMID (National Merchant ID) / Kode ID Kasir:
                </label>
                <input
                  type="text"
                  value={config.nmid}
                  onChange={(e) => setConfig({ ...config, nmid: e.target.value })}
                  placeholder="Contoh: ID1029384756 / MP-19-KOP"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* String Payload Kode Bayar (Jika Mode Generator) */}
              {!config.useCustomImage && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                      Payload / Isi Teks Kode Barcode QRIS:
                    </label>
                    <button
                      type="button"
                      onClick={handleCopyPayload}
                      className="text-[10px] text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedPayload ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedPayload ? 'Tersalin' : 'Salin Teks'}</span>
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={config.qrisString}
                    onChange={(e) => handlePayloadChange(e.target.value)}
                    placeholder="Masukkan string barcode QRIS standar EMVCo atau teks kode bayar..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Barcode di sebelah kanan otomatis diperbarui secara live sesuai teks di atas.
                  </p>
                </div>
              )}

              {/* Info Bank / E-Wallet Alternatif */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Info Bank / E-Wallet yang Didukung:
                </label>
                <input
                  type="text"
                  value={config.bankInfo || ''}
                  onChange={(e) => setConfig({ ...config, bankInfo: e.target.value })}
                  placeholder="Contoh: BCA, Mandiri, GoPay, Dana, OVO, ShopeePay"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Petunjuk Tambahan untuk Siswa */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Petunjuk Tambahan untuk Pemesan:
                </label>
                <input
                  type="text"
                  value={config.instructions || ''}
                  onChange={(e) => setConfig({ ...config, instructions: e.target.value })}
                  placeholder="Contoh: Pastikan nama merchant sesuai sebelum memasukkan PIN m-Banking."
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Right Column: Live Customer Preview (5 cols) */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="w-full p-4 bg-slate-900 text-white rounded-3xl border border-slate-800 space-y-3 shadow-xl sticky top-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Pratinjau Tampilan Siswa</span>
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                    Live Preview
                  </span>
                </div>

                <div className="text-center space-y-0.5">
                  <div className="text-xs font-black text-white uppercase tracking-tight">
                    {config.merchantName || 'KOPERASI SMAN 19'}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">
                    NMID: {config.nmid || 'ID1029384756'}
                  </div>
                </div>

                {/* QR Display Area */}
                <div className="bg-white p-3 rounded-2xl flex flex-col items-center justify-center aspect-square shadow-inner">
                  {config.useCustomImage && config.customImageUrl ? (
                    <img
                      src={config.customImageUrl}
                      alt="Custom Barcode QRIS"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  ) : isGenerating ? (
                    <div className="flex flex-col items-center gap-2 text-slate-400 text-xs">
                      <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
                      <span>Membuat Barcode...</span>
                    </div>
                  ) : previewQrUrl ? (
                    <img
                      src={previewQrUrl}
                      alt="Generated QRIS Barcode"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  ) : (
                    <div className="text-xs text-slate-400">Barcode belum tersedia</div>
                  )}
                </div>

                <div className="text-center space-y-1">
                  <div className="text-[10px] text-emerald-400 font-bold flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>QRIS Resmi Terverifikasi</span>
                  </div>
                  <p className="text-[9px] text-slate-400 leading-tight">
                    {config.bankInfo || 'Mendukung GoPay, OVO, Dana, ShopeePay & Semua Bank'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Reset ke Default Sistem</span>
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="w-1/2 sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="w-1/2 sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-black text-xs rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Kode Bayar QRIS</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
