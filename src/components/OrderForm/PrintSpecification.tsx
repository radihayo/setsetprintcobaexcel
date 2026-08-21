import React from 'react';
import { PaperSize, PaperType, PrintColor, PageSelectionMode, MixedColorConfig } from '../../types';
import { PageParseResult } from '../../utils/pageParser';
import { FileStack, Palette, Sliders, AlertCircle, CheckCircle2, Sparkles, Layers, Layers2 } from 'lucide-react';
import { formatRupiah } from '../../utils/pricing';

interface PrintSpecificationProps {
  paperSize: PaperSize;
  setPaperSize: (s: PaperSize) => void;
  paperType: PaperType;
  setPaperType: (t: PaperType) => void;
  printColor: PrintColor;
  setPrintColor: (c: PrintColor) => void;
  pageMode: PageSelectionMode;
  setPageMode: (m: PageSelectionMode) => void;
  customPageInput: string;
  setCustomPageInput: (v: string) => void;
  pageParseResult: PageParseResult;
  totalPages: number;
  copies: number;
  setCopies: (c: number) => void;
  notes: string;
  setNotes: (n: string) => void;
  // Mixed color states
  mixedBwInput: string;
  setMixedBwInput: (v: string) => void;
  mixedBwResult: PageParseResult;
  mixedColorInput: string;
  setMixedColorInput: (v: string) => void;
  mixedColorResult: PageParseResult;
  mixedFullColorInput: string;
  setMixedFullColorInput: (v: string) => void;
  mixedFullColorResult: PageParseResult;
  errors: Record<string, string>;
}

export const PrintSpecification: React.FC<PrintSpecificationProps> = ({
  paperSize,
  setPaperSize,
  paperType,
  setPaperType,
  printColor,
  setPrintColor,
  pageMode,
  setPageMode,
  customPageInput,
  setCustomPageInput,
  pageParseResult,
  totalPages,
  copies,
  setCopies,
  notes,
  setNotes,
  mixedBwInput,
  setMixedBwInput,
  mixedBwResult,
  mixedColorInput,
  setMixedColorInput,
  mixedColorResult,
  mixedFullColorInput,
  setMixedFullColorInput,
  mixedFullColorResult,
  errors,
}) => {
  const isBuffalo = paperType === 'BUFFALO';
  const bwRate = isBuffalo ? 1000 : 500;
  const colorRate = isBuffalo ? 1500 : 1000;
  const fullColorRate = isBuffalo ? 2500 : 2000;

  const totalMixedAllocated =
    mixedBwResult.count + mixedColorResult.count + mixedFullColorResult.count;

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-2xs space-y-5">
      {/* Header section */}
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
          C
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-base">BAGIAN C — Spesifikasi Cetak</h3>
          <p className="text-xs text-slate-500">Pilih format kertas, jenis kertas, dan opsi warna cetak</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 1. Ukuran Kertas (A4, F4, A5) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            Ukuran Kertas <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['A4', 'F4', 'A5'] as PaperSize[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setPaperSize(size)}
                className={`py-2.5 px-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center cursor-pointer ${
                  paperSize === size
                    ? 'bg-blue-50 border-blue-600 text-blue-700 ring-2 ring-blue-300 ring-offset-1'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{size}</span>
                <span className="text-[10px] font-normal text-slate-500">
                  {size === 'A4' ? 'Standar' : size === 'F4' ? 'Folio / HVS' : 'Kecil / Buku'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Jenis Kertas (HVS & Buffalo) */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            Jenis Kertas <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaperType('HVS')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                paperType === 'HVS'
                  ? 'bg-blue-50 border-blue-600 text-blue-900 ring-2 ring-blue-300'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="font-bold text-xs">Kertas HVS</div>
              <div className="text-[10px] text-slate-500">Standar tugas 75/80 gsm</div>
            </button>

            <button
              type="button"
              onClick={() => setPaperType('BUFFALO')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                paperType === 'BUFFALO'
                  ? 'bg-blue-50 border-blue-600 text-blue-900 ring-2 ring-blue-300'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div className="font-bold text-xs flex items-center justify-between">
                <span>Kertas Buffalo</span>
                <span className="text-[9px] bg-amber-100 text-amber-900 px-1 rounded font-bold">+500</span>
              </div>
              <div className="text-[10px] text-slate-500">Tebal cover & jilid</div>
            </button>
          </div>
        </div>

        {/* 3. Warna Cetak (Hitam Putih, Berwarna, Full Warna, Campuran) */}
        <div className="space-y-2 md:col-span-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-700">
              Warna Cetakan <span className="text-rose-500">*</span>
            </label>
            <span className="text-[10px] text-slate-500">
              {isBuffalo ? 'Tarif Kertas Buffalo (+Rp 500)' : 'Tarif Kertas HVS'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {/* Opsi 1: Hitam Putih */}
            <button
              type="button"
              onClick={() => setPrintColor('HITAM_PUTIH')}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                printColor === 'HITAM_PUTIH'
                  ? 'bg-slate-900 border-slate-900 text-white ring-2 ring-slate-400 ring-offset-1 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div>
                <div className="w-7 h-7 rounded-lg bg-slate-700 text-white flex items-center justify-center font-black text-xs mb-2">
                  B/W
                </div>
                <div className="font-bold text-xs">Hitam Putih</div>
                <p className={`text-[10px] mt-0.5 ${printColor === 'HITAM_PUTIH' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Full teks & tugas B/W
                </p>
              </div>
              <div className="mt-2 pt-2 border-t border-slate-700/50 font-mono font-bold text-xs text-amber-300">
                Rp {bwRate.toLocaleString('id-ID')} / hal
              </div>
            </button>

            {/* Opsi 2: Berwarna Standar */}
            <button
              type="button"
              onClick={() => setPrintColor('BERWARNA')}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                printColor === 'BERWARNA'
                  ? 'bg-blue-600 border-blue-600 text-white ring-2 ring-blue-400 ring-offset-1 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div>
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-pink-500 to-amber-400 text-white flex items-center justify-center text-xs mb-2">
                  <Palette className="w-4 h-4" />
                </div>
                <div className="font-bold text-xs">Berwarna</div>
                <p className={`text-[10px] mt-0.5 ${printColor === 'BERWARNA' ? 'text-blue-100' : 'text-slate-500'}`}>
                  Diagram, tabel & grafis
                </p>
              </div>
              <div className="mt-2 pt-2 border-t border-blue-500/50 font-mono font-bold text-xs text-amber-300">
                Rp {colorRate.toLocaleString('id-ID')} / hal
              </div>
            </button>

            {/* Opsi 3: Full Warna Buanget */}
            <button
              type="button"
              onClick={() => setPrintColor('FULL_WARNA')}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                printColor === 'FULL_WARNA'
                  ? 'bg-purple-700 border-purple-700 text-white ring-2 ring-purple-400 ring-offset-1 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div>
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-400 text-white flex items-center justify-center text-xs mb-2">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="font-bold text-xs">Full Warna Buanget</div>
                <p className={`text-[10px] mt-0.5 ${printColor === 'FULL_WARNA' ? 'text-purple-100' : 'text-slate-500'}`}>
                  Foto, poster & full blok
                </p>
              </div>
              <div className="mt-2 pt-2 border-t border-purple-500/50 font-mono font-bold text-xs text-amber-300">
                Rp {fullColorRate.toLocaleString('id-ID')} / hal
              </div>
            </button>

            {/* Opsi 4: Campuran / Kombinasi dalam 1 File */}
            <button
              type="button"
              onClick={() => setPrintColor('CAMPURAN')}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                printColor === 'CAMPURAN'
                  ? 'bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 border-blue-600 text-white ring-2 ring-blue-400 ring-offset-1 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <div>
                <div className="w-7 h-7 rounded-lg bg-white/20 text-amber-300 flex items-center justify-center text-xs mb-2 font-bold">
                  <Layers2 className="w-4 h-4" />
                </div>
                <div className="font-bold text-xs">Campuran / Kombinasi</div>
                <p className={`text-[10px] mt-0.5 ${printColor === 'CAMPURAN' ? 'text-blue-200' : 'text-slate-500'}`}>
                  Ada B&W + Warna dalam 1 file
                </p>
              </div>
              <div className="mt-2 pt-2 border-t border-white/20 font-mono font-bold text-xs text-emerald-300">
                Hitung Otomatis
              </div>
            </button>
          </div>
        </div>

        {/* 4. Sub-Panel: Pengaturan Halaman Campuran vs Standar */}
        {printColor === 'CAMPURAN' ? (
          <div className="space-y-4 md:col-span-2 p-5 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-md animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-400" />
                <div>
                  <h4 className="font-extrabold text-sm text-white">
                    Atur Rentang Halaman per Kategori Warna
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Total halaman file: <strong className="text-white">{totalPages} hal</strong>. Masukkan nomor/rentang halaman untuk setiap warna (kosongkan jika tidak ada).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono font-bold bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
                <span>Terhitung:</span>
                <span className={totalMixedAllocated === totalPages ? 'text-emerald-400' : 'text-amber-400'}>
                  {totalMixedAllocated} / {totalPages} hal
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Field 1: Hitam Putih */}
              <div className="bg-slate-800/90 p-3.5 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                    Hitam Putih (B&W)
                  </span>
                  <span className="text-[10px] text-amber-300 font-mono font-bold">
                    Rp {bwRate.toLocaleString('id-ID')}/hal
                  </span>
                </div>
                <input
                  type="text"
                  value={mixedBwInput}
                  onChange={(e) => setMixedBwInput(e.target.value)}
                  placeholder="Contoh: 2-8"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-xs font-mono text-white focus:outline-hidden focus:border-blue-400"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <span>Jumlah:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {mixedBwResult.count} hal ({formatRupiah(mixedBwResult.count * bwRate)})
                  </span>
                </div>
                {!mixedBwResult.isValid && (
                  <p className="text-[10px] text-rose-400">{mixedBwResult.error}</p>
                )}
              </div>

              {/* Field 2: Berwarna Standar */}
              <div className="bg-slate-800/90 p-3.5 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-blue-300 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                    Berwarna Standar
                  </span>
                  <span className="text-[10px] text-amber-300 font-mono font-bold">
                    Rp {colorRate.toLocaleString('id-ID')}/hal
                  </span>
                </div>
                <input
                  type="text"
                  value={mixedColorInput}
                  onChange={(e) => setMixedColorInput(e.target.value)}
                  placeholder="Contoh: 9,10"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-xs font-mono text-white focus:outline-hidden focus:border-blue-400"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <span>Jumlah:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {mixedColorResult.count} hal ({formatRupiah(mixedColorResult.count * colorRate)})
                  </span>
                </div>
                {!mixedColorResult.isValid && (
                  <p className="text-[10px] text-rose-400">{mixedColorResult.error}</p>
                )}
              </div>

              {/* Field 3: Full Warna Buanget */}
              <div className="bg-slate-800/90 p-3.5 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-purple-300 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                    Full Warna / Cover
                  </span>
                  <span className="text-[10px] text-amber-300 font-mono font-bold">
                    Rp {fullColorRate.toLocaleString('id-ID')}/hal
                  </span>
                </div>
                <input
                  type="text"
                  value={mixedFullColorInput}
                  onChange={(e) => setMixedFullColorInput(e.target.value)}
                  placeholder="Contoh: 1"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-xs font-mono text-white focus:outline-hidden focus:border-purple-400"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <span>Jumlah:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {mixedFullColorResult.count} hal ({formatRupiah(mixedFullColorResult.count * fullColorRate)})
                  </span>
                </div>
                {!mixedFullColorResult.isValid && (
                  <p className="text-[10px] text-rose-400">{mixedFullColorResult.error}</p>
                )}
              </div>
            </div>

            {totalMixedAllocated === 0 && (
              <div className="p-2.5 bg-amber-900/40 border border-amber-500/50 rounded-xl text-xs text-amber-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Silakan isi minimal salah satu kategori rentang halaman di atas.</span>
              </div>
            )}
          </div>
        ) : (
          /* Mode Standar (Semua vs Halaman Tertentu) */
          <div className="space-y-3 md:col-span-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700">
              Halaman yang Dicetak <span className="text-rose-500">*</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Opsi A: Semua Halaman */}
              <label
                onClick={() => setPageMode('ALL')}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  pageMode === 'ALL'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 font-bold ring-2 ring-blue-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="pageMode"
                    checked={pageMode === 'ALL'}
                    onChange={() => setPageMode('ALL')}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <span className="text-sm">Semua Halaman</span>
                    <p className="text-[11px] font-normal text-slate-500">
                      Cetak seluruh isi dokumen ({totalPages} halaman)
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md">
                  {totalPages} hal
                </span>
              </label>

              {/* Opsi B: Halaman Tertentu */}
              <label
                onClick={() => setPageMode('CUSTOM')}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  pageMode === 'CUSTOM'
                    ? 'bg-blue-50 border-blue-600 text-blue-900 font-bold ring-2 ring-blue-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="pageMode"
                    checked={pageMode === 'CUSTOM'}
                    onChange={() => setPageMode('CUSTOM')}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <span className="text-sm">Halaman Tertentu</span>
                    <p className="text-[11px] font-normal text-slate-500">
                      Pilih rentang halaman spesifik
                    </p>
                  </div>
                </div>
                <Sliders className="w-4 h-4 text-blue-600" />
              </label>
            </div>

            {/* Input Format Halaman Tertentu */}
            {pageMode === 'CUSTOM' && (
              <div className="mt-3 p-4 bg-slate-50 border border-slate-300 rounded-xl space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <label htmlFor="custom-page-range" className="block text-xs font-bold text-slate-800">
                    Ketik Nomor / Rentang Halaman:
                  </label>
                  <span className="text-[11px] text-slate-500">
                    Contoh: <span className="font-mono font-bold text-blue-700">1-3,5,7-9</span>
                  </span>
                </div>

                <input
                  id="custom-page-range"
                  type="text"
                  value={customPageInput}
                  onChange={(e) => setCustomPageInput(e.target.value)}
                  placeholder="Contoh: 1-3,5,7-9"
                  className={`w-full px-3.5 py-2.5 bg-white border text-sm font-mono rounded-xl focus:outline-hidden focus:ring-2 transition-all ${
                    pageParseResult.isValid
                      ? 'border-emerald-400 focus:ring-emerald-300'
                      : 'border-slate-300 focus:ring-blue-300'
                  }`}
                />

                {/* Real-time Parser Feedback */}
                {pageParseResult.isValid ? (
                  <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Total terhitung: {pageParseResult.count} halaman
                    </span>
                    <span className="text-[11px] text-emerald-800 font-mono">
                      [{pageParseResult.pages.slice(0, 8).join(', ')}
                      {pageParseResult.pages.length > 8 ? '...' : ''}]
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-rose-600 flex items-center gap-1 font-medium bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {pageParseResult.error || 'Format halaman belum valid'}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* 5. Jumlah Rangkap (Copies) */}
        <div className="space-y-1.5">
          <label htmlFor="copies-input" className="block text-xs font-bold text-slate-700">
            Jumlah Rangkap / Salinan <span className="text-rose-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCopies(Math.max(1, copies - 1))}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-lg flex items-center justify-center transition-colors cursor-pointer"
            >
              -
            </button>
            <input
              id="copies-input"
              type="number"
              min="1"
              max="50"
              value={copies}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                setCopies(isNaN(val) ? 1 : Math.max(1, val));
              }}
              className="w-24 py-2 bg-slate-50 border border-slate-300 rounded-xl text-center font-bold text-base text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-300"
            />
            <button
              type="button"
              onClick={() => setCopies(copies + 1)}
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-lg flex items-center justify-center transition-colors cursor-pointer"
            >
              +
            </button>
            <span className="text-xs text-slate-500 font-medium">
              {copies > 1 ? `(${copies} rangkap kembar)` : '1 rangkap'}
            </span>
          </div>
          {errors.copies && (
            <p className="text-[11px] text-rose-600 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3 h-3" />
              {errors.copies}
            </p>
          )}
        </div>

        {/* 6. Catatan Tambahan (Opsional) */}
        <div className="space-y-1.5">
          <label htmlFor="order-notes" className="block text-xs font-bold text-slate-700">
            Catatan untuk Petugas Koperasi (Opsional)
          </label>
          <input
            id="order-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Tolong staples rapi pojok kiri atas"
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-300"
          />
        </div>
      </div>
    </div>
  );
};
