import React, { useState, useEffect, useRef } from 'react';
import { 
  X, QrCode, Smartphone, Download, Printer, Copy, Check, Sparkles, 
  School, Share2, Layers, ExternalLink 
} from 'lucide-react';
import QRCode from 'qrcode';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartOrder: () => void;
}

const CLASS_OPTIONS = [
  'Umum / Semua Kelas',
  'X 1', 'X 2', 'X 3', 'X 4', 'X 5',
  'XI 1', 'XI 2', 'XI 3', 'XI 4', 'XI 5',
  'XII 1', 'XII 2', 'XII 3', 'XII 4', 'XII 5',
  'Guru & Staf SMAN 19',
];

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  onStartOrder,
}) => {
  const [selectedTargetClass, setSelectedTargetClass] = useState<string>('Umum / Semua Kelas');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Compute actual URL to encode in QR
  const getTargetUrl = () => {
    if (typeof window === 'undefined') return 'https://satsetprint.sman19sby.sch.id';
    const baseUrl = window.location.origin + window.location.pathname;
    if (selectedTargetClass && selectedTargetClass !== 'Umum / Semua Kelas') {
      return `${baseUrl}?ref=qr&kelas=${encodeURIComponent(selectedTargetClass)}`;
    }
    return `${baseUrl}?ref=qr_mading`;
  };

  const targetUrl = getTargetUrl();

  useEffect(() => {
    if (!isOpen) return;

    setIsGenerating(true);
    QRCode.toDataURL(
      targetUrl,
      {
        width: 400,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
      },
      (err, url) => {
        setIsGenerating(false);
        if (!err && url) {
          setQrDataUrl(url);
        }
      }
    );
  }, [isOpen, targetUrl]);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleDownloadQrImage = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    const safeClass = selectedTargetClass.replace(/[^a-zA-Z0-9_-]/g, '_');
    link.download = `QR_SATSET_PRINT_${safeClass}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPoster = () => {
    const printWindow = window.open('', '_blank', 'width=800,height=900');
    if (!printWindow) {
      alert('Pop-up terblokir. Harap izinkan pop-up untuk mencetak poster QR.');
      return;
    }

    const titleText = selectedTargetClass === 'Umum / Semua Kelas'
      ? 'POSTER RESMI SATSET PRINT'
      : `POSTER SATSET PRINT — ${selectedTargetClass.toUpperCase()}`;

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${titleText}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      margin: 0;
      padding: 32px;
      color: #0f172a;
      background: #ffffff;
      text-align: center;
    }
    .poster-card {
      max-width: 620px;
      margin: 0 auto;
      border: 4px solid #0284c7;
      border-radius: 28px;
      padding: 36px 28px;
      box-sizing: border-box;
    }
    .badge {
      display: inline-block;
      background: #0284c7;
      color: #ffffff;
      padding: 6px 18px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 1px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }
    h1 {
      font-size: 34px;
      font-weight: 900;
      margin: 0 0 6px 0;
      color: #0f172a;
      letter-spacing: -1px;
    }
    h1 span {
      color: #0284c7;
    }
    .school-name {
      font-size: 14px;
      font-weight: 700;
      color: #475569;
      margin-bottom: 24px;
    }
    .class-pill {
      display: inline-block;
      background: #e0f2fe;
      border: 2px solid #38bdf8;
      color: #0369a1;
      padding: 8px 24px;
      border-radius: 14px;
      font-size: 18px;
      font-weight: 900;
      margin-bottom: 20px;
    }
    .qr-frame {
      display: inline-block;
      padding: 16px;
      background: #ffffff;
      border: 3px solid #0f172a;
      border-radius: 20px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1);
      margin-bottom: 20px;
    }
    .qr-image {
      width: 260px;
      height: 260px;
      display: block;
    }
    .instructions {
      display: flex;
      justify-content: space-around;
      text-align: left;
      margin: 24px 0 16px 0;
      padding: 18px;
      background: #f8fafc;
      border-radius: 16px;
      border: 1px solid #e2e8f0;
      gap: 12px;
    }
    .step {
      flex: 1;
    }
    .step-num {
      width: 24px;
      height: 24px;
      background: #0284c7;
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 900;
      margin-bottom: 6px;
    }
    .step-title {
      font-size: 12px;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 2px;
    }
    .step-desc {
      font-size: 10px;
      color: #64748b;
      line-height: 1.3;
    }
    .footer {
      font-size: 11px;
      color: #64748b;
      font-weight: 600;
      margin-top: 16px;
    }
    @media print {
      body { padding: 0; }
      .poster-card { border-width: 3px; }
    }
  </style>
</head>
<body>
  <div class="poster-card">
    <div class="badge">Inovasi Digital Sekolah</div>
    <h1>SATSET<span> PRINT</span></h1>
    <div class="school-name">Layanan Cetak Mandiri & Digital Koperasi Siswa SMAN 19 Surabaya</div>

    ${selectedTargetClass !== 'Umum / Semua Kelas' ? `<div class="class-pill">📍 QR KHUSUS KELAS: ${selectedTargetClass}</div>` : ''}

    <div>
      <div class="qr-frame">
        <img class="qr-image" src="${qrDataUrl}" alt="Scan QR SATSET PRINT" />
      </div>
    </div>

    <div style="font-size: 15px; font-weight: 800; color: #0284c7; margin-bottom: 6px;">
      📱 ARAHKAN KAMERA SMARTPHONE UNTUK MULAI PESAN
    </div>
    <div style="font-size: 11px; color: #64748b; margin-bottom: 16px;">
      Tanpa perlu antre di loket koperasi • Hemat waktu istirahat
    </div>

    <div class="instructions">
      <div class="step">
        <div class="step-num">1</div>
        <div class="step-title">Scan QR Code</div>
        <div class="step-desc">Buka kamera HP Anda dan scan QR di atas.</div>
      </div>
      <div class="step">
        <div class="step-num">2</div>
        <div class="step-title">Upload File</div>
        <div class="step-desc">Pilih file PDF/Word & atur warna cetak.</div>
      </div>
      <div class="step">
        <div class="step-num">3</div>
        <div class="step-title">Ambil Cetakan</div>
        <div class="step-desc">Pantau status & ambil dokumen di koperasi!</div>
      </div>
    </div>

    <div class="footer">
      Didukung oleh Koperasi Siswa "Wira Usaha" SMAN 19 Surabaya • Layanan Ramah & Cepat
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
    };
  </script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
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

        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 mb-2">
            <QrCode className="w-6 h-6" />
          </div>

          <h3 className="text-xl font-black text-slate-900">QR Code Scan Pemesan</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Dapat dicetak sebagai poster mading kelas atau di-scan langsung
          </p>

          {/* Target Class Selector */}
          <div className="mt-4 text-left">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
              Pilih Target Lokasi / Kelas:
            </label>
            <select
              value={selectedTargetClass}
              onChange={(e) => setSelectedTargetClass(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            >
              {CLASS_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === 'Umum / Semua Kelas' ? '📌 Poster Umum (Semua Siswa)' : `🏫 Poster Khusus ${c}`}
                </option>
              ))}
            </select>
          </div>

          {/* QR Visual */}
          <div className="my-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
            <div className="w-48 h-48 bg-white p-3 rounded-2xl shadow-xs border border-slate-200 flex items-center justify-center relative">
              {isGenerating || !qrDataUrl ? (
                <div className="flex flex-col items-center gap-2 text-slate-400 text-xs">
                  <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <span>Membuat QR Code...</span>
                </div>
              ) : (
                <img
                  src={qrDataUrl}
                  alt="QR Code SATSET PRINT"
                  className="w-full h-full object-contain rounded-lg"
                />
              )}
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Smartphone className="w-4 h-4 text-blue-600" />
              <span>Arahkan kamera smartphone ke kode QR di atas</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5 font-mono truncate max-w-xs">
              {targetUrl}
            </p>
          </div>

          {/* Action Buttons for Print & Download */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              onClick={handlePrintPoster}
              className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title="Cetak poster A4 untuk ditempel di dinding kelas atau mading"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Poster A4</span>
            </button>

            <button
              onClick={handleDownloadQrImage}
              className="py-2.5 px-3 bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title="Download gambar QR Code format PNG"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PNG</span>
            </button>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleCopyLink}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Link Berhasil Disalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Link URL Pemesanan</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                onClose();
                onStartOrder();
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Buka & Simulasikan Formulir Pemesanan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
