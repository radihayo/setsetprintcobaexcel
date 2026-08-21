import React, { useState, useEffect } from 'react';
import { 
  FileText, Eye, EyeOff, ZoomIn, ZoomOut, RotateCw, Maximize2, 
  Download, Image as ImageIcon, ChevronLeft, ChevronRight, AlertCircle, 
  Printer, Sparkles, X, Check
} from 'lucide-react';

interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: File | null;
  fileName: string;
  fileDataUrl?: string;
  totalPages?: number;
  highlightedPages?: string;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({
  isOpen,
  onClose,
  file,
  fileName,
  fileDataUrl,
  totalPages = 1,
  highlightedPages,
}) => {
  const [previewSrc, setPreviewSrc] = useState<string>('');
  const [scale, setScale] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;

    setIsLoading(true);
    let objectUrl = '';

    if (file) {
      objectUrl = URL.createObjectURL(file);
      setPreviewSrc(objectUrl);
      setIsLoading(false);
    } else if (fileDataUrl) {
      setPreviewSrc(fileDataUrl);
      setIsLoading(false);
    } else {
      setPreviewSrc('');
      setIsLoading(false);
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isOpen, file, fileDataUrl]);

  if (!isOpen) return null;

  const isPdf = fileName.toLowerCase().endsWith('.pdf') || (file && file.type === 'application/pdf');
  const isImage = /\.(jpe?g|png|webp|bmp|gif)$/i.test(fileName) || (file && file.type.startsWith('image/'));
  const isWord = /\.(docx?|rtf)$/i.test(fileName);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 25, 200));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 25, 50));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  const handleDownload = () => {
    if (previewSrc) {
      const a = document.createElement('a');
      a.href = previewSrc;
      a.download = fileName || 'dokumen-print';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-slate-900 text-white rounded-3xl max-w-4xl w-full h-[90vh] flex flex-col shadow-2xl border border-slate-800 relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Top Bar */}
        <div className="p-3.5 sm:p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600/30 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0">
              {isPdf ? <FileText className="w-5 h-5" /> : isImage ? <ImageIcon className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white truncate" title={fileName}>
                  {fileName || 'Pratinjau Dokumen'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-900/50 text-blue-300 border border-blue-700/50">
                  {isPdf ? 'PDF Preview' : isImage ? 'Image Preview' : 'Dokumen'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {highlightedPages ? `Halaman yang dicetak: ${highlightedPages}` : `Total perkiraan: ${totalPages} halaman`}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isImage && (
              <>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-slate-400 px-1">{scale}%</span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRotate}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                  title="Putar 90 Derajat"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </>
            )}

            {previewSrc && (
              <button
                type="button"
                onClick={handleDownload}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                title="Unduh File"
              >
                <Download className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer ml-1"
              title="Tutup Pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Preview Content Area */}
        <div className="flex-1 bg-slate-950 p-2 sm:p-4 overflow-auto flex items-center justify-center relative">
          {isLoading ? (
            <div className="flex flex-col items-center gap-2 text-slate-400 text-sm">
              <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <span>Memuat Pratinjau Dokumen...</span>
            </div>
          ) : isPdf && previewSrc ? (
            <iframe
              src={`${previewSrc}#toolbar=1&navpanes=1&scrollbar=1`}
              title="PDF Preview Viewer"
              className="w-full h-full rounded-2xl bg-white border-0 shadow-inner"
            />
          ) : isImage && previewSrc ? (
            <div className="w-full h-full flex items-center justify-center overflow-auto p-4">
              <img
                src={previewSrc}
                alt={fileName}
                style={{
                  transform: `scale(${scale / 100}) rotate(${rotation}deg)`,
                  transition: 'transform 0.2s ease',
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
                className="rounded-xl shadow-2xl border border-slate-800"
              />
            </div>
          ) : isWord ? (
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 text-center max-w-md space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/20">
                <FileText className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-black text-white">{fileName}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                File dokumen Microsoft Word (.doc/.docx) siap dicetak langsung oleh petugas koperasi.
              </p>
              <div className="p-3 bg-blue-950/60 border border-blue-800 rounded-xl text-xs text-blue-300 font-medium">
                💡 Tip: Untuk pratinjau halaman visual interaktif, Anda juga dapat mengonversi file ke format <strong>PDF</strong> sebelum diunggah.
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-400 space-y-2">
              <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
              <div className="text-sm font-bold text-slate-200">Pratinjau tidak tersedia</div>
              <p className="text-xs text-slate-500 max-w-xs">
                File tersimpan di sistem dan dapat langsung dicetak oleh petugas koperasi.
              </p>
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Pratinjau Asli Dokumen Siswa SMAN 19</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs cursor-pointer transition-colors"
          >
            Selesai Pratinjau
          </button>
        </div>
      </div>
    </div>
  );
};
