import React from 'react';
import { QrCode, FileEdit, Clock, CheckCircle2, ArrowRight } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Scan QR',
      description: 'Akses aplikasi SATSET PRINT melalui QR Code yang terpasang di dinding kelasmu.',
      badgeStyle: 'bg-orange-100 text-orange-600',
    },
    {
      num: '02',
      title: 'Isi Pesanan',
      description: 'Upload file PDF tugas dan tentukan spesifikasi cetak (warna, ukuran, halaman) sesuai kebutuhan.',
      badgeStyle: 'bg-blue-100 text-blue-600',
    },
    {
      num: '03',
      title: 'Tunggu di Kelas',
      description: 'Pantau nomor antrean langsung dari HP saat jam istirahat tanpa perlu berdesak-desakan di koperasi.',
      badgeStyle: 'bg-emerald-100 text-emerald-600',
    },
    {
      num: '04',
      title: 'Ambil Selesai',
      description: 'Dapatkan notifikasi status Siap Diambil, lalu ambil pesananmu di loket koperasi sekolah.',
      badgeStyle: 'bg-purple-100 text-purple-600',
    },
  ];

  return (
    <section className="py-14 sm:py-20 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-black text-blue-600 tracking-wider uppercase bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-200">
            Alur Pemesanan Satset
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
            Cara Kerja SATSET PRINT
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-medium">
            4 langkah simpel mencetak dokumen tanpa antre dan tanpa ribet.
          </p>
        </div>

        {/* 4 Steps Grid matching Bold Typography Design */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((step) => (
            <div
              key={step.num}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3.5 mb-5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-base shadow-xs ${step.badgeStyle}`}
                  >
                    {step.num}
                  </div>
                  <h3 className="font-black text-xl text-slate-900 tracking-tight">
                    {step.title}
                  </h3>
                </div>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-black text-slate-400">
                <span className="uppercase tracking-widest text-[10px]">Langkah {step.num}</span>
                <span className="text-blue-600 font-bold">Satset →</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
