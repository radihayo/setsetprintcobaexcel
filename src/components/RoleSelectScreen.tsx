import React, { useState } from 'react';
import { 
  Smartphone, ShieldCheck, Printer, Zap, ArrowRight, UserCheck, 
  Sparkles, CheckCircle2, QrCode, Clock, Lock, User, School, Phone, X, 
  KeyRound, CreditCard, IdCard, AlertCircle, Check, Eye, EyeOff
} from 'lucide-react';
import { UserRole } from '../types';
import { AppLogo } from './AppLogo';
import { SponsorBadge } from './SponsorBadge';
import { verifyPetugasPin, getPetugasPin, DEFAULT_PETUGAS_PIN } from '../services/paymentConfigService';

interface RoleSelectScreenProps {
  onSelectRole: (role: UserRole) => void;
  pendingCount: number;
}

const ALL_CLASSES = [
  'Khusus',
  ...Array.from({ length: 12 }, (_, i) => `X ${i + 1}`),
  ...Array.from({ length: 12 }, (_, i) => `XI ${i + 1}`),
  ...Array.from({ length: 12 }, (_, i) => `XII ${i + 1}`),
];

const STUDENT_CLASSES_ONLY = [
  ...Array.from({ length: 12 }, (_, i) => `X ${i + 1}`),
  ...Array.from({ length: 12 }, (_, i) => `XI ${i + 1}`),
  ...Array.from({ length: 12 }, (_, i) => `XII ${i + 1}`),
];

export const RoleSelectScreen: React.FC<RoleSelectScreenProps> = ({
  onSelectRole,
  pendingCount,
}) => {
  // Modal states
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showPetugasModal, setShowPetugasModal] = useState(false);
  const [customerType, setCustomerType] = useState<'SISWA' | 'KHUSUS'>('SISWA');

  // Student form state
  const [studentCard, setStudentCard] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('X 1');
  const [studentWa, setStudentWa] = useState('');
  const [studentError, setStudentError] = useState('');

  // Khusus form state
  const [nikNumber, setNikNumber] = useState('');
  const [khususName, setKhususName] = useState('');
  const [khususWa, setKhususWa] = useState('');
  const [khususError, setKhususError] = useState('');

  // Petugas form state
  const [petugasPin, setPetugasPin] = useState('');
  const [showPetugasPinText, setShowPetugasPinText] = useState(false);
  const [pinError, setPinError] = useState('');

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError('');

    const cleanCard = studentCard.replace(/\D/g, '');
    if (cleanCard.length !== 5) {
      setStudentError('Nomor Kartu Pelajar harus 5 digit angka (contoh: 12345).');
      return;
    }

    if (!studentName.trim()) {
      setStudentError('Nama siswa wajib diisi.');
      return;
    }

    localStorage.setItem('satset_saved_user_type', 'SISWA');
    localStorage.setItem('satset_saved_student_card', cleanCard);
    localStorage.setItem('satset_saved_student_name', studentName.trim());
    localStorage.setItem('satset_saved_student_class', studentClass);
    localStorage.setItem('satset_saved_student_wa', studentWa.trim());
    localStorage.removeItem('satset_saved_student_nik');

    onSelectRole('CUSTOMER');
  };

  const handleKhususSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setKhususError('');

    const cleanNik = nikNumber.replace(/\D/g, '');
    if (cleanNik.length !== 16) {
      setKhususError('Nomor NIK harus 16 digit angka. Jika tidak hafal, gunakan 1234567812345678.');
      return;
    }

    if (!khususName.trim()) {
      setKhususError('Nama pemesan khusus wajib diisi.');
      return;
    }

    localStorage.setItem('satset_saved_user_type', 'KHUSUS');
    localStorage.setItem('satset_saved_student_nik', cleanNik);
    localStorage.setItem('satset_saved_student_name', khususName.trim());
    localStorage.setItem('satset_saved_student_class', 'Khusus');
    localStorage.setItem('satset_saved_student_wa', khususWa.trim());
    localStorage.removeItem('satset_saved_student_card');

    onSelectRole('CUSTOMER');
  };

  const handlePetugasSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyPetugasPin(petugasPin)) {
      onSelectRole('PETUGAS');
    } else {
      const currentPin = getPetugasPin();
      if (currentPin === DEFAULT_PETUGAS_PIN) {
        setPinError('Password/PIN salah! Gunakan PIN default: 1234');
      } else {
        setPinError('Password / PIN petugas salah. Silakan coba kembali atau hubungi pengelola.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8 font-sans relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-4xl h-72 bg-blue-600/20 blur-3xl pointer-events-none rounded-full" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-600/15 blur-3xl pointer-events-none rounded-full" />

      {/* Top Brand Bar */}
      <header className="relative z-10 max-w-5xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-3 py-2">
        <div className="flex items-center gap-3">
          <AppLogo size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-xl tracking-tighter text-white">
                SATSET<span className="text-[#019add]"> PRINT</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
                Koperasi SMAN 19
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Digital Printing Hub & Queue System</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <SponsorBadge variant="hero" className="bg-slate-800/80 border-slate-700 text-white" />
          <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs font-bold text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>{pendingCount} Pesanan</span>
          </div>
        </div>
      </header>

      {/* Main Role Selection Area */}
      <main className="relative z-10 max-w-5xl mx-auto w-full my-auto py-8 space-y-8 text-center">
        <div className="space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-400 text-xs font-black uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 fill-blue-400 text-blue-400" />
            <span>Pilih Akses Masuk</span>
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-tight text-white uppercase">
            Masuk ke SATSET PRINT
          </h1>
          <p className="text-sm sm:text-base text-slate-400 font-medium max-w-lg mx-auto">
            Silakan pilih peran Anda: <strong>Siswa (Kartu Pelajar 5 Angka)</strong>, <strong>Pelanggan Khusus (NIK 16 Angka)</strong>, atau <strong>Petugas Koperasi</strong>.
          </p>
        </div>

        {/* 2 Big Action Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left max-w-4xl mx-auto">
          {/* OPTION 1: KONSUMEN / SISWA & KHUSUS */}
          <div
            onClick={() => setShowCustomerModal(true)}
            className="group bg-slate-800/80 hover:bg-slate-800 border-2 border-slate-700/80 hover:border-blue-500 rounded-3xl p-6 sm:p-8 transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden shadow-2xl hover:shadow-blue-500/10 active:scale-98"
          >
            <div className="absolute top-0 right-0 p-4">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Siswa & Khusus
              </span>
            </div>

            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-600 group-hover:scale-105 transition-transform text-white flex items-center justify-center shadow-lg shadow-blue-600/30">
                <Smartphone className="w-8 h-8" />
              </div>

              <div>
                <h2 className="text-2xl font-black text-white tracking-tight group-hover:text-blue-400 transition-colors">
                  Pemesan / Siswa / Khusus
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium leading-relaxed">
                  Login mudah dengan <strong>Kartu Pelajar (5 angka)</strong> untuk siswa, atau <strong>NIK (16 angka)</strong> untuk pelanggan khusus.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-700/60">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>Login Siswa (Kartu Pelajar 5 angka) & Khusus (NIK 16 angka)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>Upload PDF, Word, JPG, PNG (maks. 25MB)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>Dukungan Cash di Kasir & QRIS Otomatis</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>10 SATSET Points = Totebag Sustainability GRATIS</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-700/80">
              <button
                type="button"
                className="w-full py-3.5 bg-blue-600 group-hover:bg-blue-500 text-white font-black text-sm rounded-2xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Masuk Pemesan (Siswa / Khusus)</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* OPTION 2: PETUGAS KOPERASI */}
          <div
            onClick={() => setShowPetugasModal(true)}
            className="group bg-slate-800/80 hover:bg-slate-800 border-2 border-slate-700/80 hover:border-emerald-500 rounded-3xl p-6 sm:p-8 transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden shadow-2xl hover:shadow-emerald-500/10 active:scale-98"
          >
            <div className="absolute top-0 right-0 p-4">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Pengelola Koperasi
              </span>
            </div>

            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-600 group-hover:scale-105 transition-transform text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div>
                <h2 className="text-2xl font-black text-white tracking-tight group-hover:text-emerald-400 transition-colors">
                  Petugas Koperasi
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium leading-relaxed">
                  Kelola antrean cetak, konfirmasi kasir Cash, atur status pengerjaan, dan kirim notifikasi WhatsApp ke pemesan.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-700/60">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Konfirmasi pembayaran tunai / Cash pemesan</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Kelola urutan pengerjaan antrean FIFO</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Kirim pesan WhatsApp otomatis ketika pesanan selesai</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-700/80">
              <button
                type="button"
                className="w-full py-3.5 bg-slate-700 group-hover:bg-emerald-600 text-white font-black text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Masuk Dashboard Petugas</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* CUSTOMER (SISWA / KHUSUS) LOGIN MODAL */}
      {showCustomerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 text-slate-100 shadow-2xl relative my-6 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowCustomerModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/30">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">Login Pemesan</h3>
                  <p className="text-xs text-slate-400">Pilih tipe akun Anda untuk mulai memesan</p>
                </div>
              </div>

              {/* Type Switcher Tabs: Siswa vs Khusus */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-800 rounded-2xl border border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setCustomerType('SISWA');
                    setStudentError('');
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    customerType === 'SISWA'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Siswa (5 Angka)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCustomerType('KHUSUS');
                    setKhususError('');
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    customerType === 'KHUSUS'
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <IdCard className="w-3.5 h-3.5" />
                  <span>Khusus (NIK 16)</span>
                </button>
              </div>

              {/* TAB 1: SISWA FORM */}
              {customerType === 'SISWA' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {studentError && (
                    <div className="p-3 bg-rose-950/80 border border-rose-500 rounded-xl text-xs text-rose-300 font-bold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{studentError}</span>
                    </div>
                  )}

                  <form onSubmit={handleStudentSubmit} className="space-y-3 pt-1">
                    {/* Nomor Kartu Pelajar (5 angka) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                          Nomor Kartu Pelajar (5 Angka) <span className="text-rose-400">*</span>:
                        </label>
                        {studentCard.replace(/\D/g, '').length === 5 && (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
                            <Check className="w-3 h-3" />
                            5 Digit Valid
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <CreditCard className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          maxLength={5}
                          value={studentCard}
                          onChange={(e) => {
                            setStudentCard(e.target.value.replace(/\D/g, '').slice(0, 5));
                            setStudentError('');
                          }}
                          placeholder="Contoh: 12345"
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-white focus:outline-hidden focus:border-blue-500 tracking-wider"
                          required
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Masukkan 5 digit nomor yang tertera pada kartu pelajar siswa.
                      </p>
                    </div>

                    {/* Nama Siswa */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Nama Lengkap Siswa <span className="text-rose-400">*</span>:
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="Nama lengkap siswa..."
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-hidden focus:border-blue-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {/* Kelas (X 1-12, XI 1-12, XII 1-12) */}
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Kelas <span className="text-rose-400">*</span>:
                        </label>
                        <select
                          value={studentClass}
                          onChange={(e) => setStudentClass(e.target.value)}
                          className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-hidden focus:border-blue-500"
                        >
                          {STUDENT_CLASSES_ONLY.map((cls) => (
                            <option key={cls} value={cls}>
                              {cls}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* No WhatsApp */}
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          No. WhatsApp <span className="text-rose-400">*</span>:
                        </label>
                        <input
                          type="tel"
                          value={studentWa}
                          onChange={(e) => setStudentWa(e.target.value)}
                          placeholder="0812..."
                          className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-hidden focus:border-blue-500"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-colors mt-3 cursor-pointer"
                    >
                      Masuk Pemesan Siswa →
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 2: KHUSUS FORM (NIK 16 ANGKA) */}
              {customerType === 'KHUSUS' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {khususError && (
                    <div className="p-3 bg-rose-950/80 border border-rose-500 rounded-xl text-xs text-rose-300 font-bold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{khususError}</span>
                    </div>
                  )}

                  <form onSubmit={handleKhususSubmit} className="space-y-3 pt-1">
                    {/* Nomor NIK (16 Angka) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                          Nomor NIK (16 Angka) <span className="text-rose-400">*</span>:
                        </label>
                        {nikNumber.replace(/\D/g, '').length === 16 && (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
                            <Check className="w-3 h-3" />
                            16 Digit Valid
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <IdCard className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          maxLength={16}
                          value={nikNumber}
                          onChange={(e) => {
                            setNikNumber(e.target.value.replace(/\D/g, '').slice(0, 16));
                            setKhususError('');
                          }}
                          placeholder="1234567812345678"
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-white focus:outline-hidden focus:border-purple-500 tracking-wider"
                          required
                        />
                      </div>
                    </div>

                    {/* Nama Lengkap Khusus */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Nama Lengkap <span className="text-rose-400">*</span>:
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                        <input
                          type="text"
                          value={khususName}
                          onChange={(e) => setKhususName(e.target.value)}
                          placeholder="Contoh: Dra. Sri Wahyuni / Guru / Tamu..."
                          className="w-full pl-9 pr-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-hidden focus:border-purple-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {/* Kategori Kelas: Khusus (Terkunci) */}
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Kategori:
                        </label>
                        <div className="px-3 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-xs font-bold text-purple-300 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-purple-400" />
                          <span>Khusus</span>
                        </div>
                      </div>

                      {/* No WhatsApp */}
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          No. WhatsApp <span className="text-rose-400">*</span>:
                        </label>
                        <input
                          type="tel"
                          value={khususWa}
                          onChange={(e) => setKhususWa(e.target.value)}
                          placeholder="0813..."
                          className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-hidden focus:border-purple-500"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-black text-sm rounded-xl shadow-lg shadow-purple-600/30 transition-colors mt-3 cursor-pointer"
                    >
                      Masuk Pemesan Khusus →
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PETUGAS PIN MODAL */}
      {showPetugasModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 text-slate-100 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowPetugasModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/30">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">Verifikasi Petugas Koperasi</h3>
                  <p className="text-xs text-slate-400">Masukkan PIN pengelola untuk membuka dashboard</p>
                </div>
              </div>

              {pinError && (
                <div className="p-3 bg-rose-950/80 border border-rose-500 rounded-xl text-xs text-rose-300 font-bold">
                  {pinError}
                </div>
              )}

              <form onSubmit={handlePetugasSubmit} className="space-y-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Password / PIN Petugas Koperasi:
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type={showPetugasPinText ? 'text' : 'password'}
                      value={petugasPin}
                      onChange={(e) => {
                        setPetugasPin(e.target.value);
                        setPinError('');
                      }}
                      placeholder="Masukkan Password / PIN Petugas..."
                      className="w-full pl-10 pr-10 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm font-mono font-bold text-white focus:outline-hidden focus:border-emerald-500 tracking-wider"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowPetugasPinText(!showPetugasPinText)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-white p-0.5 cursor-pointer"
                    >
                      {showPetugasPinText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5 flex items-center justify-between">
                    <span>
                      {getPetugasPin() === DEFAULT_PETUGAS_PIN ? (
                        <>PIN bawaan awal: <strong className="font-mono text-emerald-400">1234</strong></>
                      ) : (
                        <span className="text-emerald-400">✓ Password khusus petugas aktif</span>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-500">Bisa diubah di Dashboard</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPetugasPin(getPetugasPin());
                      onSelectRole('PETUGAS');
                    }}
                    className="w-1/2 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Akses Cepat Demo
                  </button>

                  <button
                    type="submit"
                    className="w-1/2 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-colors cursor-pointer"
                  >
                    Buka Dashboard →
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Footer info */}
      <footer className="relative z-10 max-w-5xl mx-auto w-full text-center py-4 border-t border-slate-800 text-xs text-slate-400 font-medium flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© 2026 SATSET PRINT — Unit Layanan Cetak Digital Koperasi SMAN 19 Surabaya.</p>
        <p className="text-slate-500 text-[11px]">Support by Koperasi Siswa Wira Usaha SMAN 19 Surabaya</p>
      </footer>
    </div>
  );
};
