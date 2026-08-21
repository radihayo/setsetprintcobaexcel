import React from 'react';
import { User, School, Phone, AlertCircle, CheckCircle2, CreditCard, IdCard, Sparkles, Check } from 'lucide-react';

interface DataPemesanProps {
  name: string;
  setName: (v: string) => void;
  className: string;
  setClassName: (v: string) => void;
  studentCard: string;
  setStudentCard: (v: string) => void;
  nikNumber: string;
  setNikNumber: (v: string) => void;
  whatsapp: string;
  setWhatsapp: (v: string) => void;
  errors: Record<string, string>;
}

// Includes Khusus, X 1-12, XI 1-12, XII 1-12
const CLASS_OPTIONS = [
  'Pilih Kelas...',
  'Khusus',
  // Kelas X 1-12
  ...Array.from({ length: 12 }, (_, i) => `X ${i + 1}`),
  // Kelas XI 1-12
  ...Array.from({ length: 12 }, (_, i) => `XI ${i + 1}`),
  // Kelas XII 1-12
  ...Array.from({ length: 12 }, (_, i) => `XII ${i + 1}`),
];

export const DataPemesan: React.FC<DataPemesanProps> = ({
  name,
  setName,
  className,
  setClassName,
  studentCard,
  setStudentCard,
  nikNumber,
  setNikNumber,
  whatsapp,
  setWhatsapp,
  errors,
}) => {
  // WhatsApp format helper validator
  const cleanPhone = whatsapp.replace(/[^0-9+]/g, '');
  const isValidPhone = cleanPhone.startsWith('08') || cleanPhone.startsWith('628') || cleanPhone.startsWith('+628');
  const isPhoneLongEnough = cleanPhone.length >= 10 && cleanPhone.length <= 15;

  const isKhusus = className === 'Khusus';
  const cleanCard = studentCard.replace(/\D/g, '');
  const cleanNik = nikNumber.replace(/\D/g, '');

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-2xs space-y-4">
      {/* Header section */}
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
          A
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-base">BAGIAN A — Data Pemesan</h3>
          <p className="text-xs text-slate-500">Identitas pemesan (Siswa / Pelanggan Khusus) untuk pengambilan dokumen di koperasi</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Nama Lengkap */}
        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="customer-name" className="block text-xs font-bold text-slate-700">
            Nama Lengkap <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <input
              id="customer-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ahmad Fauzi / Dra. Sri Wahyuni"
              className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border text-sm rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 transition-all ${
                errors.name
                  ? 'border-rose-400 focus:ring-rose-300'
                  : 'border-slate-200 focus:ring-blue-300 focus:border-blue-500'
              }`}
            />
          </div>
          {errors.name && (
            <p className="text-[11px] text-rose-600 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3 h-3" />
              {errors.name}
            </p>
          )}
        </div>

        {/* Kelas / Kategori Dropdown (Khusus, X 1-12, XI 1-12, XII 1-12) */}
        <div className="space-y-1.5">
          <label htmlFor="customer-class" className="block text-xs font-bold text-slate-700">
            Kelas / Kategori <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <School className="w-4 h-4" />
            </div>
            <select
              id="customer-class"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className={`w-full pl-9 pr-8 py-2.5 bg-slate-50 border text-sm rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 transition-all appearance-none cursor-pointer ${
                errors.className
                  ? 'border-rose-400 focus:ring-rose-300'
                  : 'border-slate-200 focus:ring-blue-300 focus:border-blue-500'
              }`}
            >
              {CLASS_OPTIONS.map((opt, i) => (
                <option key={i} value={i === 0 ? '' : opt}>
                  {opt}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
          {errors.className && (
            <p className="text-[11px] text-rose-600 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3 h-3" />
              {errors.className}
            </p>
          )}
        </div>

        {/* Dynamic Card ID: Kartu Pelajar (5 Digit) OR NIK (16 Digit) */}
        {isKhusus ? (
          /* NIK (16 Digit) for Khusus */
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="customer-nik" className="block text-xs font-bold text-slate-700">
                Nomor NIK (16 Angka) <span className="text-rose-500">*</span>
              </label>
              {cleanNik.length === 16 && (
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                  <Check className="w-3 h-3" />
                  16 Digit Valid
                </span>
              )}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <IdCard className="w-4 h-4" />
              </div>
              <input
                id="customer-nik"
                type="text"
                maxLength={16}
                value={nikNumber}
                onChange={(e) => setNikNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                placeholder="1234567812345678"
                className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border text-sm font-mono rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 transition-all ${
                  errors.nikNumber
                    ? 'border-rose-400 focus:ring-rose-300'
                    : 'border-slate-200 focus:ring-purple-300 focus:border-purple-500'
                }`}
              />
            </div>
            <p className="text-[10px] text-slate-500 pt-0.5">
              Masukkan 16 digit Nomor Induk Kependudukan (NIK) pemesan khusus/guru/staf.
            </p>
          </div>
        ) : (
          /* Kartu Pelajar (5 Digit) for Siswa */
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="customer-card" className="block text-xs font-bold text-slate-700">
                No. Kartu Pelajar (5 Angka) <span className="text-rose-500">*</span>
              </label>
              {cleanCard.length === 5 && (
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                  <Check className="w-3 h-3" />
                  5 Digit Valid
                </span>
              )}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <CreditCard className="w-4 h-4" />
              </div>
              <input
                id="customer-card"
                type="text"
                maxLength={5}
                value={studentCard}
                onChange={(e) => setStudentCard(e.target.value.replace(/\D/g, '').slice(0, 5))}
                placeholder="Contoh: 12345"
                className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border text-sm font-mono rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 transition-all ${
                  errors.studentCard
                    ? 'border-rose-400 focus:ring-rose-300'
                    : 'border-slate-200 focus:ring-blue-300 focus:border-blue-500'
                }`}
              />
            </div>
            {errors.studentCard ? (
              <p className="text-[11px] text-rose-600 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3 h-3" />
                {errors.studentCard}
              </p>
            ) : (
              <p className="text-[10px] text-slate-500">
                5 digit nomor pada kartu identitas pelajar siswa.
              </p>
            )}
          </div>
        )}

        {/* Nomor WhatsApp */}
        <div className="space-y-1.5 sm:col-span-2">
          <div className="flex items-center justify-between">
            <label htmlFor="customer-wa" className="block text-xs font-bold text-slate-700">
              Nomor WhatsApp <span className="text-rose-500">*</span>
            </label>
            {whatsapp && isValidPhone && isPhoneLongEnough && (
              <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                <CheckCircle2 className="w-3 h-3" />
                Format Valid
              </span>
            )}
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Phone className="w-4 h-4" />
            </div>
            <input
              id="customer-wa"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="081234567890"
              className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border text-sm rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 transition-all ${
                errors.whatsapp
                  ? 'border-rose-400 focus:ring-rose-300'
                  : 'border-slate-200 focus:ring-blue-300 focus:border-blue-500'
              }`}
            />
          </div>
          {errors.whatsapp ? (
            <p className="text-[11px] text-rose-600 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3 h-3" />
              {errors.whatsapp}
            </p>
          ) : (
            <p className="text-[10px] text-slate-500">
              Digunakan untuk notifikasi WhatsApp saat pesanan selesai.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
