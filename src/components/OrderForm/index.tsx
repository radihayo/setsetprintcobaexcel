import React, { useState, useMemo } from 'react';
import { DataPemesan } from './DataPemesan';
import { FileUploader } from './FileUploader';
import { PrintSpecification } from './PrintSpecification';
import { CostAndTimeCard } from './CostAndTimeCard';
import { OrderConfirmationModal } from './OrderConfirmationModal';
import { PaperSize, PaperType, PrintColor, PageSelectionMode, Order, PaymentMethod, MixedColorConfig } from '../../types';
import { parsePageRange, parseOptionalPageRange } from '../../utils/pageParser';
import { calculateEstimatedCost } from '../../utils/pricing';
import { calculateEstimatedWaitTime } from '../../utils/timeEstimator';
import { createOrder, getPendingOrdersCount } from '../../services/orderService';
import { saveOrderFile } from '../../services/fileStorageService';
import { ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

interface OrderFormProps {
  onOrderSuccess: (order: Order) => void;
  onCancel: () => void;
}

export const OrderForm: React.FC<OrderFormProps> = ({
  onOrderSuccess,
  onCancel,
}) => {
  // Bagian A State - Auto loaded from login/saved profile
  const [name, setName] = useState(() => localStorage.getItem('satset_saved_student_name') || '');
  const [className, setClassName] = useState(() => localStorage.getItem('satset_saved_student_class') || '');
  const [studentCard, setStudentCard] = useState(() => localStorage.getItem('satset_saved_student_card') || '');
  const [nikNumber, setNikNumber] = useState(() => localStorage.getItem('satset_saved_student_nik') || '');
  const [whatsapp, setWhatsapp] = useState(() => localStorage.getItem('satset_saved_student_wa') || '');

  // Bagian B State
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [totalPages, setTotalPages] = useState<number>(5);

  // Bagian C State
  const [paperSize, setPaperSize] = useState<PaperSize>('A4');
  const [paperType, setPaperType] = useState<PaperType>('HVS');
  const [printColor, setPrintColor] = useState<PrintColor>('HITAM_PUTIH');
  const [pageMode, setPageMode] = useState<PageSelectionMode>('ALL');
  const [customPageInput, setCustomPageInput] = useState('1-3,5');
  const [copies, setCopies] = useState<number>(1);
  const [notes, setNotes] = useState('');

  // Mixed Color State (for CAMPURAN mode)
  const [mixedBwInput, setMixedBwInput] = useState('2-5');
  const [mixedColorInput, setMixedColorInput] = useState('');
  const [mixedFullColorInput, setMixedFullColorInput] = useState('1');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);

  // Real-time custom page range parsing (for uniform mode)
  const pageParseResult = useMemo(() => {
    if (pageMode === 'ALL') {
      return {
        isValid: true,
        count: totalPages,
        pages: Array.from({ length: totalPages }, (_, i) => i + 1),
        formattedDisplay: `Semua Halaman (${totalPages} hal)`,
      };
    }
    return parsePageRange(customPageInput, totalPages);
  }, [pageMode, customPageInput, totalPages]);

  // Mixed Color parsed results
  const mixedBwResult = useMemo(() => parseOptionalPageRange(mixedBwInput, totalPages), [mixedBwInput, totalPages]);
  const mixedColorResult = useMemo(() => parseOptionalPageRange(mixedColorInput, totalPages), [mixedColorInput, totalPages]);
  const mixedFullColorResult = useMemo(() => parseOptionalPageRange(mixedFullColorInput, totalPages), [mixedFullColorInput, totalPages]);

  const mixedConfig: MixedColorConfig = useMemo(() => ({
    bwRange: mixedBwInput.trim(),
    bwCount: mixedBwResult.count,
    colorRange: mixedColorInput.trim(),
    colorCount: mixedColorResult.count,
    fullColorRange: mixedFullColorInput.trim(),
    fullColorCount: mixedFullColorResult.count,
  }), [mixedBwInput, mixedBwResult.count, mixedColorInput, mixedColorResult.count, mixedFullColorInput, mixedFullColorResult.count]);

  const calculatedPages = useMemo(() => {
    if (printColor === 'CAMPURAN') {
      const total = mixedBwResult.count + mixedColorResult.count + mixedFullColorResult.count;
      return Math.max(1, total);
    }
    return pageParseResult.isValid ? pageParseResult.count : 1;
  }, [printColor, mixedBwResult.count, mixedColorResult.count, mixedFullColorResult.count, pageParseResult]);

  // Real-time cost calculation
  const { unitPrice, totalCost, breakdown } = useMemo(() => {
    return calculateEstimatedCost(paperSize, paperType, printColor, calculatedPages, copies, mixedConfig);
  }, [paperSize, paperType, printColor, calculatedPages, copies, mixedConfig]);

  // Real-time wait time calculation
  const pendingOrdersCount = useMemo(() => getPendingOrdersCount(), []);
  const estimatedWaitMinutes = useMemo(() => {
    return calculateEstimatedWaitTime(calculatedPages, copies, printColor, pendingOrdersCount);
  }, [calculatedPages, copies, printColor, pendingOrdersCount]);

  // Handle file select
  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setFileName(selectedFile.name);
    
    // Format file size
    const sizeInKb = selectedFile.size / 1024;
    if (sizeInKb > 1024) {
      setFileSize(`${(sizeInKb / 1024).toFixed(1)} MB`);
    } else {
      setFileSize(`${Math.round(sizeInKb)} KB`);
    }

    // Default estimate total pages based on size
    const roughEstimate = Math.max(1, Math.min(25, Math.ceil(selectedFile.size / (150 * 1024))));
    setTotalPages(roughEstimate);

    // Clear file error if any
    setErrors((prev) => {
      const next = { ...prev };
      delete next.file;
      return next;
    });
  };

  const handleFileRemove = () => {
    setFile(null);
    setFileName('');
    setFileSize('');
  };

  // Form Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Nama lengkap pemesan wajib diisi.';
    }

    if (!className.trim()) {
      newErrors.className = 'Pilih kelas / kategori Anda.';
    }

    if (className === 'Khusus') {
      const cleanNik = nikNumber.replace(/\D/g, '');
      if (cleanNik.length !== 16) {
        newErrors.nikNumber = 'Nomor NIK harus 16 digit angka (atau gunakan 1234567812345678).';
      }
    } else {
      const cleanCard = studentCard.replace(/\D/g, '');
      if (cleanCard.length !== 5) {
        newErrors.studentCard = 'Nomor Kartu Pelajar harus 5 digit angka (contoh: 12345).';
      }
    }

    const cleanPhone = whatsapp.replace(/[^0-9]/g, '');
    if (!cleanPhone) {
      newErrors.whatsapp = 'Nomor WhatsApp wajib diisi.';
    } else if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      newErrors.whatsapp = 'Nomor WhatsApp harus 10–15 digit angka (contoh: 081234567890).';
    }

    if (!fileName) {
      newErrors.file = 'Silakan unggah dokumen atau gambar yang ingin dicetak.';
    }

    if (printColor === 'CAMPURAN') {
      if (!mixedBwResult.isValid || !mixedColorResult.isValid || !mixedFullColorResult.isValid) {
        newErrors.mixedPages = 'Format rentang halaman campuran ada yang tidak valid.';
      } else if (mixedBwResult.count + mixedColorResult.count + mixedFullColorResult.count === 0) {
        newErrors.mixedPages = 'Harap isi minimal 1 nomor/rentang halaman pada salah satu kategori warna.';
      }
    } else {
      if (pageMode === 'CUSTOM' && !pageParseResult.isValid) {
        newErrors.pages = pageParseResult.error || 'Format rentang halaman tidak valid.';
      }
    }

    if (copies < 1) {
      newErrors.copies = 'Jumlah rangkap minimal 1.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setIsConfirmationOpen(true);
    } else {
      // Scroll to top of error
      window.scrollTo({ top: 100, behavior: 'smooth' });
    }
  };

  const fileToDataUrl = (fileObj: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(fileObj);
    });
  };

  const handleFinalSubmit = async (paymentMethod: PaymentMethod) => {
    // Read file if present
    let fileDataUrl: string | undefined = undefined;
    if (file) {
      try {
        fileDataUrl = await fileToDataUrl(file);
      } catch (err) {
        console.warn('Error reading file data URL:', err);
      }
    }

    // Process submission instantly
    let selectedPagesText = '';
    if (printColor === 'CAMPURAN') {
      const parts: string[] = [];
      if (mixedBwResult.count > 0) parts.push(`B&W: ${mixedBwInput} (${mixedBwResult.count} hal)`);
      if (mixedColorResult.count > 0) parts.push(`Warna: ${mixedColorInput} (${mixedColorResult.count} hal)`);
      if (mixedFullColorResult.count > 0) parts.push(`Full: ${mixedFullColorInput} (${mixedFullColorResult.count} hal)`);
      selectedPagesText = `Campuran [${parts.join(', ')}] = Total ${calculatedPages} hal`;
    } else {
      selectedPagesText =
        pageMode === 'ALL'
          ? `Semua Halaman (${totalPages} hal)`
          : `${customPageInput} (${calculatedPages} hal)`;
    }

    const newOrder = createOrder({
      customerName: name.trim(),
      className: className.trim(),
      studentCardNumber: className !== 'Khusus' ? studentCard.replace(/\D/g, '') : undefined,
      nikNumber: className === 'Khusus' ? nikNumber.replace(/\D/g, '') : undefined,
      whatsapp: whatsapp.trim(),
      fileName: fileName || 'Dokumen_Tugas.pdf',
      fileSize: fileSize || '1.2 MB',
      fileData: fileDataUrl,
      fileMimeType: file?.type || 'application/pdf',
      paperSize,
      paperType,
      printColor,
      mixedColorConfig: printColor === 'CAMPURAN' ? mixedConfig : undefined,
      totalPages,
      selectedPages: selectedPagesText,
      pageSelectionMode: printColor === 'CAMPURAN' ? 'CUSTOM' : pageMode,
      customPageRange: printColor === 'CAMPURAN' ? undefined : (pageMode === 'CUSTOM' ? customPageInput : undefined),
      calculatedPages,
      copies,
      estimatedCost: totalCost,
      estimatedTime: estimatedWaitMinutes,
      notes: notes.trim() || undefined,
      paymentMethod,
    });

    if (file) {
      saveOrderFile(newOrder.orderId, file).catch((err) =>
        console.warn('Background saveOrderFile notice:', err)
      );
    }

    setIsConfirmationOpen(false);
    onOrderSuccess(newOrder);
  };

  const selectedPagesDisplay = useMemo(() => {
    if (printColor === 'CAMPURAN') {
      return `Campuran (${calculatedPages} hal)`;
    }
    return pageMode === 'ALL'
      ? `Semua Halaman (${totalPages} hal)`
      : `${customPageInput} (${calculatedPages} hal)`;
  }, [printColor, calculatedPages, pageMode, totalPages, customPageInput]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      {/* Page Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="text-xs font-bold text-blue-600 tracking-wider uppercase bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Formulir Pemesanan Cetak
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
          Pesan Print Sekarang
        </h1>
        <p className="text-sm text-slate-600">
          Isi formulir dengan lengkap. Upload PDF, Word, JPG, atau PNG (maks. 25MB).
        </p>
      </div>

      {/* Main Order Form */}
      <form onSubmit={handleOpenConfirmation} className="space-y-6">
        {/* BAGIAN A: Data Pemesan */}
        <DataPemesan
          name={name}
          setName={setName}
          className={className}
          setClassName={setClassName}
          studentCard={studentCard}
          setStudentCard={setStudentCard}
          nikNumber={nikNumber}
          setNikNumber={setNikNumber}
          whatsapp={whatsapp}
          setWhatsapp={setWhatsapp}
          errors={errors}
        />

        {/* BAGIAN B: File Cetak */}
        <FileUploader
          file={file}
          fileName={fileName}
          fileSize={fileSize}
          totalPages={totalPages}
          onFileSelect={handleFileSelect}
          onFileRemove={handleFileRemove}
          onTotalPagesChange={setTotalPages}
          error={errors.file}
        />

        {/* BAGIAN C: Spesifikasi Cetak */}
        <PrintSpecification
          paperSize={paperSize}
          setPaperSize={setPaperSize}
          paperType={paperType}
          setPaperType={setPaperType}
          printColor={printColor}
          setPrintColor={setPrintColor}
          pageMode={pageMode}
          setPageMode={setPageMode}
          customPageInput={customPageInput}
          setCustomPageInput={setCustomPageInput}
          pageParseResult={pageParseResult}
          totalPages={totalPages}
          copies={copies}
          setCopies={setCopies}
          notes={notes}
          setNotes={setNotes}
          mixedBwInput={mixedBwInput}
          setMixedBwInput={setMixedBwInput}
          mixedBwResult={mixedBwResult}
          mixedColorInput={mixedColorInput}
          setMixedColorInput={setMixedColorInput}
          mixedColorResult={mixedColorResult}
          mixedFullColorInput={mixedFullColorInput}
          setMixedFullColorInput={setMixedFullColorInput}
          mixedFullColorResult={mixedFullColorResult}
          errors={errors}
        />

        {/* BAGIAN D: Estimasi Biaya & Waktu */}
        <CostAndTimeCard
          estimatedCost={totalCost}
          estimatedTime={estimatedWaitMinutes}
          breakdown={breakdown}
          calculatedPages={calculatedPages}
          copies={copies}
          pendingCount={pendingOrdersCount}
        />

        {/* Form Error Banner if submission fails */}
        {Object.keys(errors).length > 0 && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-rose-800 font-medium">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <span>
              Ada beberapa data yang belum lengkap atau format tidak sesuai. Mohon periksa kembali field bertanda merah di atas.
            </span>
          </div>
        )}

        {/* Bottom CTA Submit Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Batal
          </button>

          <button
            id="btn-lanjut-konfirmasi"
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>Lanjut ke Konfirmasi & Bayar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* BAGIAN E: Konfirmasi Modal */}
      <OrderConfirmationModal
        isOpen={isConfirmationOpen}
        onClose={() => setIsConfirmationOpen(false)}
        onConfirm={handleFinalSubmit}
        name={name}
        className={className}
        studentCardNumber={className !== 'Khusus' ? studentCard.replace(/\D/g, '') : undefined}
        nikNumber={className === 'Khusus' ? nikNumber.replace(/\D/g, '') : undefined}
        whatsapp={whatsapp}
        fileName={fileName}
        fileSize={fileSize}
        paperSize={paperSize}
        paperType={paperType}
        printColor={printColor}
        mixedColorConfig={printColor === 'CAMPURAN' ? mixedConfig : undefined}
        totalPages={totalPages}
        selectedPagesDisplay={selectedPagesDisplay}
        calculatedPages={calculatedPages}
        copies={copies}
        estimatedCost={totalCost}
        estimatedTime={estimatedWaitMinutes}
        notes={notes}
      />
    </div>
  );
};
