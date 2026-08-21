import React from 'react';
import { Users, Layers, Activity, Sparkles, ArrowRight } from 'lucide-react';

interface WhyChooseUsProps {
  onOrderClick: () => void;
}

export const WhyChooseUs: React.FC<WhyChooseUsProps> = ({ onOrderClick }) => {
  const benefits = [
    {
      title: 'Tanpa Antre Panjang',
      description:
        'Tidak perlu lagi berdesakan dan berdiri lama di depan koperasi hanya untuk menunggu giliran cetak tugas.',
      icon: Users,
      color: 'text-rose-600 bg-rose-50 border-rose-200',
    },
    {
      title: 'Pesanan Lebih Teratur',
      description:
        'Sistem nomor antrean berurutan otomatis (FIFO). Semua pesanan tercatat rapi dan tidak akan tertukar atau terselip.',
      icon: Layers,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    },
    {
      title: 'Status Bisa Dipantau',
      description:
        'Cek status dari Menunggu, Sedang Dicetak, hingga Siap Diambil langsung dari smartphone tanpa perlu bolak-balik.',
      icon: Activity,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    {
      title: 'Hemat Waktu Belajar',
      description:
        'Waktu istirahat dan jam belajar tetap efektif. Ambil pesanan tepat saat dokumen sudah selesai rapi.',
      icon: Sparkles,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-black text-emerald-700 tracking-wider uppercase bg-emerald-100/80 px-3.5 py-1.5 rounded-full border border-emerald-300">
            Kelebihan Layanan
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
            Mengapa SATSET PRINT?
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-medium">
            Dibuat khusus untuk kenyamanan siswa dan kemudahan petugas koperasi sekolah.
          </p>
        </div>

        {/* 4 Benefits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {benefits.map((b, idx) => {
            const Icon = b.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center border mb-5 ${b.color}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 mb-2 tracking-tight">
                    {b.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {b.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Bold CTA Card */}
        <div className="mt-14 bg-blue-600 rounded-3xl p-8 sm:p-12 text-white shadow-xl shadow-blue-600/20 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-3xl sm:text-4xl font-black tracking-tighter">
              Sudah siap mencetak?
            </h3>
            <p className="text-blue-100 text-base sm:text-lg font-medium">
              Tinggal pesan, <span className="font-black underline decoration-amber-300 decoration-4">SATSET!</span> Tugas selesai tepat waktu.
            </p>
          </div>
          <button
            onClick={onOrderClick}
            className="px-8 py-4 bg-white text-blue-700 hover:bg-blue-50 active:scale-95 font-black text-base sm:text-lg rounded-2xl shadow-xl shadow-blue-950/20 transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Pesan Print Sekarang</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
