import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Gift, CheckCircle2, ShoppingBag, ArrowRight, Search, 
  Share2, Award, Clock, Phone, User, Check, Copy, AlertCircle, 
  HelpCircle, MessageCircle, RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CustomerPoint } from '../types';
import { calculateCustomerPoints, getLoyaltyConfig, getOrders } from '../services/orderService';
import { formatRupiah } from '../utils/pricing';
import { SponsorBadge } from './SponsorBadge';

interface CustomerLoyaltyViewProps {
  initialPhone?: string;
  onOrderNewClick: () => void;
}

export const CustomerLoyaltyView: React.FC<CustomerLoyaltyViewProps> = ({
  initialPhone = '',
  onOrderNewClick,
}) => {
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [pointData, setPointData] = useState<CustomerPoint | null>(null);
  const [searched, setSearched] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [recentCustomers, setRecentCustomers] = useState<{ name: string; phone: string; className: string }[]>([]);

  const config = getLoyaltyConfig();

  useEffect(() => {
    // Collect distinct customers from recent orders for quick chips
    const orders = getOrders();
    const unique = new Map<string, { name: string; phone: string; className: string }>();
    orders.forEach((o) => {
      if (o.whatsapp && !unique.has(o.whatsapp)) {
        unique.set(o.whatsapp, { name: o.customerName, phone: o.whatsapp, className: o.className });
      }
    });
    setRecentCustomers(Array.from(unique.values()).slice(0, 4));

    if (initialPhone) {
      handleSearch(initialPhone);
    }
  }, [initialPhone]);

  const handleSearch = (phoneToSearch?: string) => {
    const target = phoneToSearch || phoneInput;
    if (!target.trim()) return;

    const data = calculateCustomerPoints(target);
    setPointData(data);
    setSearched(true);

    if (data.points >= data.targetPoints) {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#019add', '#10b981', '#fbbf24'],
        });
      } catch {
        // ignore
      }
    }
  };

  const handleCopyClaimCode = () => {
    if (!pointData) return;
    navigator.clipboard.writeText(pointData.claimCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const percentage = pointData
    ? Math.min(100, Math.round((pointData.points / pointData.targetPoints) * 100))
    : 0;
  const remaining = pointData ? Math.max(0, pointData.targetPoints - pointData.points) : config.targetPoints;
  const isEligible = pointData ? pointData.points >= pointData.targetPoints : false;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="text-center space-y-3">
        <div className="flex justify-center mb-2">
          <SponsorBadge variant="compact" />
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>Program Apresiasi Siswa SMAN 19</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Cek Poin & Reward <span className="text-[#019add]">SATSET</span>
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto text-sm sm:text-base font-medium">
          Kumpulkan poin setiap kali memesan cetak di Koperasi Siswa SMAN 19 Surabaya. Capai target <strong>{config.targetPoints} Poin</strong> dan klaim <strong>{config.rewardName}</strong> gratis!
        </p>
      </div>

      {/* Phone Lookup Box */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl max-w-2xl mx-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="space-y-4"
        >
          <label className="block text-xs uppercase tracking-wider font-black text-slate-700">
            Masukkan Nomor WhatsApp Anda
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Phone className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="input-cek-poin-wa"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-300 rounded-2xl font-bold text-slate-900 text-base focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-all font-mono"
              />
            </div>
            <button
              id="btn-cari-poin"
              type="submit"
              className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-black text-sm rounded-2xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Cek Poin Saya</span>
            </button>
          </div>
        </form>

        {/* Quick Selector chips for convenience */}
        {recentCustomers.length > 0 && !searched && (
          <div className="mt-5 pt-4 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Atau coba nomor contoh berikut:
            </span>
            <div className="flex flex-wrap gap-2">
              {recentCustomers.map((cust, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPhoneInput(cust.phone);
                    handleSearch(cust.phone);
                  }}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <User className="w-3 h-3 text-slate-400" />
                  <span>{cust.name} ({cust.className})</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Point Result Card */}
      {pointData && (
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in zoom-in-95 duration-300">
          {/* Status Result Card */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            {/* Background Glow */}
            <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none ${
              isEligible ? 'bg-amber-400' : 'bg-blue-500'
            }`} />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 relative z-10">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-blue-300 font-black">
                  Kartu Loyalitas Siswa SMAN 19
                </span>
                <h3 className="text-2xl font-black text-white tracking-tight mt-0.5">
                  {pointData.customerName}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {pointData.whatsapp} {pointData.className ? `• ${pointData.className}` : ''}
                </p>
              </div>

              <div className="text-left sm:text-right bg-white/10 px-4 py-3 rounded-2xl shrink-0">
                <span className="text-[10px] text-slate-300 uppercase tracking-wider block font-bold">
                  Akumulasi Belanja
                </span>
                <span className="text-lg font-black text-amber-300 font-mono">
                  {formatRupiah(pointData.totalTransaction)}
                </span>
              </div>
            </div>

            {/* Points & Target Big Display */}
            <div className="py-6 space-y-4 relative z-10">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
                    Poin Terkumpul Saat Ini
                  </span>
                  <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-white mt-1">
                    <span className={isEligible ? 'text-amber-400' : 'text-blue-400'}>{pointData.points}</span>
                    <span className="text-2xl font-bold text-slate-500"> / {pointData.targetPoints} Poin</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                    isEligible
                      ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/20'
                      : 'bg-white/10 text-blue-300'
                  }`}>
                    {percentage}% Target
                  </span>
                </div>
              </div>

              {/* Visual Progress Bar */}
              <div className="w-full bg-white/10 rounded-full h-4 p-1 overflow-hidden">
                <div
                  className={`h-2 rounded-full transition-all duration-700 ${
                    isEligible
                      ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200'
                      : 'bg-gradient-to-r from-blue-500 to-indigo-400'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              {/* Progress Milestones Checkpoints */}
              <div className="grid grid-cols-5 sm:grid-cols-11 gap-1 text-center text-[10px] font-mono text-slate-400 pt-1">
                {[...Array(pointData.targetPoints + 1)].map((_, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-full mb-1 ${
                      i <= pointData.points
                        ? isEligible ? 'bg-amber-400' : 'bg-blue-400'
                        : 'bg-white/20'
                    }`} />
                    <span className={i <= pointData.points ? 'text-white font-bold' : 'opacity-40'}>
                      {i}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Target Status Banner */}
            <div className="relative z-10">
              {isEligible ? (
                <div className="bg-gradient-to-r from-amber-500/20 via-amber-400/20 to-amber-600/20 border border-amber-400/50 rounded-2xl p-5 text-amber-200">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center font-black shrink-0 shadow-lg">
                      <Gift className="w-6 h-6" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <h4 className="text-base font-black text-amber-300">
                        🎉 TARGET TERCAPAI! HADIAH SIAP DIKLAIM
                      </h4>
                      <p className="text-xs text-amber-100/90 leading-relaxed font-medium">
                        Poin Anda telah mencapai target ({pointData.points}/{pointData.targetPoints} Poin). Anda berhak mendapatkan <strong>{pointData.rewardName}</strong> di Koperasi Siswa SMAN 19 Surabaya.
                      </p>
                    </div>
                  </div>

                  {/* Claim Voucher Box */}
                  <div className="mt-4 pt-4 border-t border-amber-400/30 flex flex-col sm:flex-row items-center justify-between gap-3 bg-black/30 p-3.5 rounded-xl">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-amber-400 block font-black">
                        Kode Klaim Hadiah Anda
                      </span>
                      <span className="text-lg font-black text-white font-mono tracking-wider">
                        {pointData.claimCode}
                      </span>
                    </div>

                    <button
                      onClick={handleCopyClaimCode}
                      className="px-4 py-2 bg-amber-400 hover:bg-amber-300 active:scale-95 text-amber-950 font-black text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-xs"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-900" />
                          <span>Kode Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Kode Klaim</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-slate-300 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-white block">{pointData.rewardName}</span>
                      <span className="text-slate-400 text-xs">
                        Kumpulkan <strong>{remaining} poin lagi</strong> untuk klaim hadiah ini!
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={onOrderNewClick}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shrink-0 transition-colors cursor-pointer"
                  >
                    Pesan Cetak Lagi
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* How Points are calculated guide */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span>Cara Kerja Poin SATSET SMAN 19</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="font-black text-blue-600 block">1. Cetak Dokumen</span>
                <p className="text-slate-600 font-medium">Setiap akumulasi transaksi kelipatan <strong>Rp 15.000</strong> langsung bernilai <strong>1 Poin</strong>.</p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="font-black text-amber-600 block">2. Capai 10 Poin</span>
                <p className="text-slate-600 font-medium">Sistem secara otomatis mendeteksi ketika poin Anda mencapai target 10 poin.</p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="font-black text-emerald-600 block">3. Ambil Hadiah</span>
                <p className="text-slate-600 font-medium">Tunjukkan kode klaim atau nomor HP ke petugas Koperasi Siswa SMAN 19 Surabaya.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
