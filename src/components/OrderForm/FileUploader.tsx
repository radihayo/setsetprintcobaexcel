import React, { useRef, useState } from 'react';
import { 
  UploadCloud, FileText, Trash2, RefreshCw, AlertCircle, CheckCircle2, 
  Info, Image, FileType, Eye
} from 'lucide-react';
import { PdfPreviewModal } from '../PdfPreviewModal';

interface FileUploaderProps {
  file: File | null;
  fileName: string;
  fileSize: string;
  totalPages: number;
  onFileSelect: (file: File) => void;
  onFileRemove: () => void;
  onTotalPagesChange: (pages: number) => void;
  error?: string;
}

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export const FileUploader: React.FC<FileUploaderProps> = ({
  file,
  fileName,
  fileSize,
  totalPages,
  onFileSelect,
  onFileRemove,
  onTotalPagesChange,
  error,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [localError, setLocalError] = useState<string>('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (selectedFile: File) => {
    setLocalError('');

    // Check max file size (25MB)
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      const sizeMb = (selectedFile.size / (1024 * 1024)).toFixed(1);
      setLocalError(`Ukuran file terlalu besar (${sizeMb} MB). Maksimal ukuran file adalah 25MB.`);
      return;
    }

    // Check extension
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    const validExtensions = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
    if (ext && !validExtensions.includes(ext)) {
      setLocalError('Format file tidak didukung. Harap upload file PDF, Word (.doc, .docx), JPG, atau PNG.');
      return;
    }

    setIsAnalyzing(false);
    onFileSelect(selectedFile);
  };

  const getFileIcon = () => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'jpg' || ext === 'jpeg' || ext === 'png') {
      return <Image className="w-5 h-5" />;
    }
    return <FileText className="w-5 h-5" />;
  };

  const getFileBadge = () => {
    const ext = fileName.split('.').pop()?.toUpperCase() || 'FILE';
    return ext;
  };

  const activeError = localError || error;

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-2xs space-y-4">
      {/* Header section */}
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
          B
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-base">BAGIAN B — File Cetak</h3>
          <p className="text-xs text-slate-500">Unggah dokumen atau gambar yang ingin dicetak (Maks. 25MB)</p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
        onChange={handleFileInputChange}
        className="hidden"
        id="file-upload-input"
      />

      {!fileName ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-blue-500 bg-blue-50/80 scale-[1.01]'
              : activeError
              ? 'border-rose-300 bg-rose-50/40 hover:bg-rose-50/60'
              : 'border-slate-300 bg-slate-50/60 hover:bg-blue-50/40 hover:border-blue-400'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 mx-auto flex items-center justify-center mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-slate-800">
            Klik untuk pilih file atau seret file ke sini
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Mendukung format <span className="font-bold text-slate-700">PDF, Word (.doc, .docx), JPG, PNG</span> dengan ukuran maksimal <span className="font-bold text-blue-700">25MB</span>.
          </p>

          {/* Supported Format Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold text-slate-600">
            <span className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded-lg">
              PDF
            </span>
            <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg">
              Word (.DOC/.DOCX)
            </span>
            <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg">
              JPG / JPEG
            </span>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg">
              PNG
            </span>
            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-200 rounded-lg">
              Maks. 25MB
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* File Selected Card */}
          <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                {getFileIcon()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <div className="text-sm font-bold text-slate-900 truncate" title={fileName}>
                    {fileName}
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-blue-200 text-blue-800 text-[10px] font-black shrink-0">
                    {getFileBadge()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <span className="font-semibold text-blue-700">{fileSize}</span>
                  <span>•</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    File Siap Dicetak (≤ 25MB)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-blue-100">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                title="Lihat Pratinjau Dokumen / PDF"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Pratinjau File</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Ganti file"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                <span>Ganti</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLocalError('');
                  onFileRemove();
                }}
                className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Hapus file"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>

          {/* Detected page count / Total file pages adjuster */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-slate-600 font-medium">
              Total isi halaman / lembar dalam file ini:
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="500"
                value={totalPages}
                onChange={(e) => onTotalPagesChange(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-20 px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 text-center text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-300"
              />
              <span className="font-semibold text-slate-700">Halaman</span>
            </div>
          </div>
        </div>
      )}

      {activeError && (
        <p className="text-[11px] text-rose-600 flex items-center gap-1 font-medium bg-rose-50 p-2.5 rounded-xl border border-rose-200">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{activeError}</span>
        </p>
      )}

      {/* Mandatory Notice */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="font-medium">
          Format didukung: <strong>PDF, Word (DOC/DOCX), JPG, PNG</strong>. Maksimal file <strong>25MB</strong>. Pastikan file tidak terkunci password.
        </p>
      </div>

      {/* PDF & File Preview Modal */}
      <PdfPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        file={file}
        fileName={fileName}
        totalPages={totalPages}
      />
    </div>
  );
};
