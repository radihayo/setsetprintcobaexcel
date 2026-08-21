import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Download,
  Copy,
  ExternalLink,
  Check,
  Calendar,
  Filter,
  Layers,
  Users,
  Banknote,
  Sparkles,
  ArrowUpDown,
  Printer,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  X,
  Search,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { Order } from '../types';
import { formatRupiah, getColorLabel } from '../utils/pricing';

interface WeeklyRecapSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
}

export const SPREADSHEET_URL =
  'https://docs.google.com/spreadsheets/d/1eh2tSrgDISHrwM2-H9zSHYLjxfrCXRAfGb3aegW8a7c/edit?gid=0#gid=0';

// Helper to get start and end of week (Monday to Sunday)
function getWeekRange(date: Date): { start: Date; end: Date; weekLabel: string } {
  const d = new Date(date);
  const day = d.getDay();
  // In JS getDay(): 0 is Sunday, 1 is Monday ... 6 is Saturday
  // We want week starting on Monday (diff = 1 - day, if day is 0 then diff = -6)
  const diffToMonday = day === 0 ? -6 : 1 - day;
  
  const start = new Date(d);
  start.setDate(d.getDate() + diffToMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  const startStr = start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const endStr = end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const weekLabel = `${startStr} – ${endStr}`;

  return { start, end, weekLabel };
}

export const WeeklyRecapSheetsModal: React.FC<WeeklyRecapSheetsModalProps> = ({
  isOpen,
  onClose,
  orders,
}) => {
  const [copied, setCopied] = useState(false);
  const [selectedWeekKey, setSelectedWeekKey] = useState<string>('CURRENT_WEEK');
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('ALL'); // 'ALL' | '0'..'6' (day of week)
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Group all available weeks from past and present orders
  const weekOptions = useMemo(() => {
    const map = new Map<string, { key: string; label: string; start: Date; end: Date; count: number }>();
    const now = new Date();
    const currentWeek = getWeekRange(now);
    const currentKey = currentWeek.start.toISOString().slice(0, 10);

    // Ensure current week is always present
    map.set('CURRENT_WEEK', {
      key: 'CURRENT_WEEK',
      label: `Minggu Ini (${currentWeek.weekLabel})`,
      start: currentWeek.start,
      end: currentWeek.end,
      count: 0,
    });

    orders.forEach((order) => {
      const orderDate = new Date(order.createdAt);
      const { start, end, weekLabel } = getWeekRange(orderDate);
      const key = start.toISOString().slice(0, 10);

      const isThisWeek = key === currentKey;
      const targetMapKey = isThisWeek ? 'CURRENT_WEEK' : key;

      if (!map.has(targetMapKey)) {
        map.set(targetMapKey, {
          key: targetMapKey,
          label: `Minggu: ${weekLabel}`,
          start,
          end,
          count: 1,
        });
      } else {
        const item = map.get(targetMapKey)!;
        item.count += 1;
      }
    });

    const list = Array.from(map.values());
    // Sort: CURRENT_WEEK first, then newest weeks first
    return list.sort((a, b) => {
      if (a.key === 'CURRENT_WEEK') return -1;
      if (b.key === 'CURRENT_WEEK') return 1;
      return b.start.getTime() - a.start.getTime();
    });
  }, [orders]);

  // Selected week object
  const activeWeekObj = useMemo(() => {
    if (selectedWeekKey === 'ALL') {
      return null;
    }
    return weekOptions.find((w) => w.key === selectedWeekKey) || weekOptions[0];
  }, [selectedWeekKey, weekOptions]);

  // Filter orders according to week, day, payment/status, and search query
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const orderDate = new Date(order.createdAt);

      // Week Filter
      if (selectedWeekKey !== 'ALL' && activeWeekObj) {
        if (orderDate < activeWeekObj.start || orderDate > activeWeekObj.end) {
          return false;
        }
      }

      // Specific Day of Week Filter (0=Minggu, 1=Senin, etc.)
      if (selectedDayFilter !== 'ALL') {
        const dayOfWeek = orderDate.getDay().toString();
        if (dayOfWeek !== selectedDayFilter) {
          return false;
        }
      }

      // Status Filter
      if (selectedStatusFilter === 'PAID' && order.paymentStatus !== 'PAID') {
        return false;
      }
      if (selectedStatusFilter === 'UNPAID' && order.paymentStatus === 'PAID') {
        return false;
      }
      if (selectedStatusFilter === 'COMPLETED' && order.status !== 'SELESAI_DIAMBIL') {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          order.customerName.toLowerCase().includes(q) ||
          order.queueNumber.toLowerCase().includes(q) ||
          (order.className && order.className.toLowerCase().includes(q)) ||
          order.fileName.toLowerCase().includes(q) ||
          order.whatsapp.includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [orders, selectedWeekKey, activeWeekObj, selectedDayFilter, selectedStatusFilter, searchQuery]);

  // Metrics for the filtered result
  const weeklyMetrics = useMemo(() => {
    let totalRevenue = 0;
    let totalPaidRevenue = 0;
    let totalCopies = 0;
    let totalSheets = 0;
    const uniqueStudents = new Set<string>();

    filteredOrders.forEach((o) => {
      totalRevenue += o.estimatedCost;
      if (o.paymentStatus === 'PAID') {
        totalPaidRevenue += o.estimatedCost;
      }
      totalCopies += o.copies;
      totalSheets += (o.calculatedPages || 1) * o.copies;
      uniqueStudents.add(o.whatsapp || o.customerName);
    });

    return {
      count: filteredOrders.length,
      totalRevenue,
      totalPaidRevenue,
      totalCopies,
      totalSheets,
      uniqueStudentCount: uniqueStudents.size,
    };
  }, [filteredOrders]);

  // Daily Breakdown within the selected week (Senin s/d Minggu)
  const dailyBreakdown = useMemo(() => {
    // Array for Monday (1) to Sunday (0)
    const days = [
      { dayIndex: 1, name: 'Senin', count: 0, revenue: 0, sheets: 0 },
      { dayIndex: 2, name: 'Selasa', count: 0, revenue: 0, sheets: 0 },
      { dayIndex: 3, name: 'Rabu', count: 0, revenue: 0, sheets: 0 },
      { dayIndex: 4, name: 'Kamis', count: 0, revenue: 0, sheets: 0 },
      { dayIndex: 5, name: 'Jumat', count: 0, revenue: 0, sheets: 0 },
      { dayIndex: 6, name: 'Sabtu', count: 0, revenue: 0, sheets: 0 },
      { dayIndex: 0, name: 'Minggu', count: 0, revenue: 0, sheets: 0 },
    ];

    // Filter by active week orders first
    const baseWeekOrders = orders.filter((order) => {
      if (selectedWeekKey === 'ALL' || !activeWeekObj) return true;
      const orderDate = new Date(order.createdAt);
      return orderDate >= activeWeekObj.start && orderDate <= activeWeekObj.end;
    });

    baseWeekOrders.forEach((order) => {
      const orderDate = new Date(order.createdAt);
      const dIndex = orderDate.getDay();
      const targetDay = days.find((d) => d.dayIndex === dIndex);
      if (targetDay) {
        targetDay.count += 1;
        targetDay.revenue += order.estimatedCost;
        targetDay.sheets += (order.calculatedPages || 1) * order.copies;
      }
    });

    return days;
  }, [orders, selectedWeekKey, activeWeekObj]);

  // Format single order row into clean column items
  const formatOrderRow = (order: Order, index: number) => {
    const d = new Date(order.createdAt);
    const dayName = d.toLocaleDateString('id-ID', { weekday: 'long' });
    const dateStr = d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const timeStr = d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const colorLabel = getColorLabel(order.printColor);
    const paperTypeLabel = order.paperType === 'BUFFALO' ? 'Buffalo' : 'HVS';
    const payStatusLabel = order.paymentStatus === 'PAID' ? 'LUNAS' : 'BELUM BAYAR';
    const statusLabel =
      order.status === 'MENUNGGU_PEMBAYARAN'
        ? 'Menunggu Kasir'
        : order.status === 'MENUNGGU_ANTREAN'
        ? 'Antre Cetak'
        : order.status === 'SEDANG_DICETAK'
        ? 'Sedang Dicetak'
        : order.status === 'SIAP_DIAMBIL'
        ? 'Siap Diambil'
        : 'Selesai';

    return {
      no: index + 1,
      hari: dayName,
      tanggal: dateStr,
      jam: timeStr,
      noAntrean: order.queueNumber,
      nama: order.customerName,
      kelas: order.className || '-',
      whatsapp: order.whatsapp,
      kartuNik: order.studentCardNumber || order.nikNumber || '-',
      namaFile: order.fileName,
      ukuranKertas: order.paperSize,
      jenisKertas: paperTypeLabel,
      warnaCetak: colorLabel,
      halaman: order.selectedPages,
      rangkap: order.copies,
      totalLembar: (order.calculatedPages || 1) * order.copies,
      biayaRp: order.estimatedCost,
      metodeBayar: order.paymentMethod === 'CASH' ? 'Tunai (Kasir)' : 'QRIS',
      statusBayar: payStatusLabel,
      statusPengerjaan: statusLabel,
      catatan: order.notes || '-',
    };
  };

  // Copy to Clipboard as TSV (Tab Separated Values) for direct pasting into Google Spreadsheet
  const handleCopyToClipboard = async () => {
    const headers = [
      'No',
      'Hari',
      'Tanggal Transaksi',
      'Jam',
      'No Antrean',
      'Nama Siswa / Pemesan',
      'Kelas / Kategori',
      'No WhatsApp',
      'No Kartu / NIK',
      'Nama File Dokumen',
      'Ukuran Kertas',
      'Jenis Kertas',
      'Pilihan Warna',
      'Halaman Dicetak',
      'Jumlah Rangkap',
      'Total Lembar',
      'Total Biaya (Rp)',
      'Metode Pembayaran',
      'Status Pembayaran',
      'Status Pengerjaan',
      'Catatan',
    ];

    const rows = filteredOrders.map((order, idx) => {
      const r = formatOrderRow(order, idx);
      return [
        r.no,
        r.hari,
        r.tanggal,
        r.jam,
        r.noAntrean,
        r.nama,
        r.kelas,
        r.whatsapp,
        r.kartuNik,
        r.namaFile,
        r.ukuranKertas,
        r.jenisKertas,
        r.warnaCetak,
        r.halaman,
        r.rangkap,
        r.totalLembar,
        r.biayaRp,
        r.metodeBayar,
        r.statusBayar,
        r.statusPengerjaan,
        r.catatan,
      ];
    });

    const tsvContent = [
      headers.join('\t'),
      ...rows.map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join('\t')),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(tsvContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Failed to copy to clipboard', err);
    }
  };

  // Download CSV format compatible with Google Sheets & Excel
  const handleDownloadCSV = () => {
    const headers = [
      'No',
      'Hari',
      'Tanggal Transaksi',
      'Jam',
      'No Antrean',
      'Nama Siswa / Pemesan',
      'Kelas / Kategori',
      'No WhatsApp',
      'No Kartu / NIK',
      'Nama File Dokumen',
      'Ukuran Kertas',
      'Jenis Kertas',
      'Pilihan Warna',
      'Halaman Dicetak',
      'Jumlah Rangkap',
      'Total Lembar',
      'Total Biaya (Rp)',
      'Metode Pembayaran',
      'Status Pembayaran',
      'Status Pengerjaan',
      'Catatan',
    ];

    const rows = filteredOrders.map((order, idx) => {
      const r = formatOrderRow(order, idx);
      return [
        r.no,
        r.hari,
        r.tanggal,
        r.jam,
        r.noAntrean,
        r.nama,
        r.kelas,
        r.whatsapp,
        r.kartuNik,
        r.namaFile,
        r.ukuranKertas,
        r.jenisKertas,
        r.warnaCetak,
        r.halaman,
        r.rangkap,
        r.totalLembar,
        r.biayaRp,
        r.metodeBayar,
        r.statusBayar,
        r.statusPengerjaan,
        r.catatan,
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filenameLabel = selectedWeekKey === 'ALL' ? 'SEMUA_RIWAYAT' : selectedWeekKey;
    link.href = url;
    link.download = `REKAPAN_MINGGUAN_SATSET_PRINT_${filenameLabel}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-6xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="p-4 sm:p-6 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-black text-white">Rekapan Mingguan Google Spreadsheet</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-emerald-950 uppercase tracking-wider">
                  Rekap per Minggu & Riwayat Lengkap
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Data transaksi harian & mingguan tersinkronisasi. Nomor antrean harian otomatis mulai dari 1 setiap harinya.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar & Week Selector */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 shrink-0 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Week Selector Tabs / Dropdown */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 shrink-0">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Pilih Minggu:</span>
              </span>

              <select
                value={selectedWeekKey}
                onChange={(e) => {
                  setSelectedWeekKey(e.target.value);
                  setSelectedDayFilter('ALL'); // Reset day filter on week change
                }}
                className="px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden shadow-2xs"
              >
                <option value="CURRENT_WEEK">📅 Minggu Ini (Sedang Berjalan)</option>
                {weekOptions
                  .filter((w) => w.key !== 'CURRENT_WEEK')
                  .map((w) => (
                    <option key={w.key} value={w.key}>
                      📁 {w.label} ({w.count} pesanan)
                    </option>
                  ))}
                <option value="ALL">🌐 Semua Riwayat (Semua Minggu Sebelumnya)</option>
              </select>

              {/* Status Filter */}
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="ALL">Semua Status Bayar</option>
                <option value="PAID">Lunas Saja (Cash/QRIS)</option>
                <option value="UNPAID">Belum Bayar (Cash)</option>
                <option value="COMPLETED">Sudah Diambil Siswa</option>
              </select>
            </div>

            {/* Quick Search & Actions */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari siswa/file/antrean..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              {/* Copy for Sheets Button */}
              <button
                onClick={handleCopyToClipboard}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                title="Salin semua baris untuk di-paste langsung di Google Sheets"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-200" />
                    <span>Tersalin! (Siap Paste di Sheets)</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin ke Sheets</span>
                  </>
                )}
              </button>

              {/* Download CSV */}
              <button
                onClick={handleDownloadCSV}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                title="Download file CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">CSV</span>
              </button>

              {/* Direct Sheets Link */}
              <a
                href={SPREADSHEET_URL}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
                title="Buka Google Sheets Koperasi di tab baru"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Buka Sheets</span>
              </a>
            </div>
          </div>

          {/* Daily Breakdown Chips (Senin s/d Minggu) */}
          <div className="pt-2 border-t border-slate-200/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>Rincian Harian dalam Minggu Ini (Klik untuk filter):</span>
              </span>
              {selectedDayFilter !== 'ALL' && (
                <button
                  onClick={() => setSelectedDayFilter('ALL')}
                  className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                >
                  ✕ Reset Filter Hari (Tampilkan Semua)
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {dailyBreakdown.map((day) => {
                const isSelected = selectedDayFilter === day.dayIndex.toString();
                return (
                  <button
                    key={day.dayIndex}
                    onClick={() => setSelectedDayFilter(isSelected ? 'ALL' : day.dayIndex.toString())}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs ring-2 ring-emerald-300'
                        : day.count > 0
                        ? 'bg-white hover:bg-emerald-50/50 border-slate-200 text-slate-800'
                        : 'bg-slate-100/60 border-slate-200 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black">
                      <span>{day.name}</span>
                      <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {day.count} order
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-extrabold">
                      {formatRupiah(day.revenue)}
                    </div>
                    <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                      {day.sheets} lembar
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Weekly Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 sm:p-5 bg-emerald-50/40 border-b border-emerald-100 shrink-0">
          <div className="bg-white p-3.5 rounded-2xl border border-emerald-100 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Total Omzet Mingguan</span>
              <Banknote className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-black text-emerald-700 mt-1">
              {formatRupiah(weeklyMetrics.totalPaidRevenue)}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Dari {weeklyMetrics.count} transaksi terfilter
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-emerald-100 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Lembar Tercetak</span>
              <Printer className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {weeklyMetrics.totalSheets} <span className="text-xs font-bold text-slate-500">lembar</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {weeklyMetrics.totalCopies} rangkap pesanan
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-emerald-100 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Siswa Berlangganan</span>
              <Users className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-xl font-black text-slate-900 mt-1">
              {weeklyMetrics.uniqueStudentCount} <span className="text-xs font-bold text-slate-500">siswa</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Terdaftar di program loyalitas
            </p>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-emerald-100 shadow-2xs">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Status Antrean Harian</span>
              <TrendingUp className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-sm font-black text-indigo-900 mt-1.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Reset Harian SP-001 Aktif</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Riwayat lampau tersimpan rapi
            </p>
          </div>
        </div>

        {/* Orders Table Preview */}
        <div className="flex-1 overflow-auto p-4 sm:p-5">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <FileSpreadsheet className="w-12 h-12 mx-auto text-slate-300" />
              <div className="font-bold text-slate-700">Tidak ada data untuk periode ini</div>
              <p className="text-xs text-slate-400">
                Coba pilih minggu lain atau ubah kata kunci pencarian.
              </p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200 sticky top-0 z-10">
                  <tr>
                    <th className="p-3">No</th>
                    <th className="p-3">Waktu & Antrean</th>
                    <th className="p-3">Pemesan & Kelas</th>
                    <th className="p-3">Dokumen & Kertas</th>
                    <th className="p-3">Warna & Halaman</th>
                    <th className="p-3">Total Biaya</th>
                    <th className="p-3">Metode & Bayar</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredOrders.map((order, idx) => {
                    const row = formatOrderRow(order, idx);
                    return (
                      <tr key={order.orderId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3 font-bold text-slate-400">{row.no}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md font-mono font-black text-xs bg-blue-600 text-white shadow-2xs">
                              {row.noAntrean}
                            </span>
                            <div className="text-[11px] text-slate-600">
                              <span className="font-bold text-slate-800">{row.hari}</span>, {row.tanggal}
                              <div className="text-[10px] text-slate-400">{row.jam} WIB</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{row.nama}</div>
                          <div className="text-[11px] text-slate-500">
                            {row.kelas} • WA: {row.whatsapp}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-slate-800 max-w-[180px] truncate" title={row.namaFile}>
                            {row.namaFile}
                          </div>
                          <div className="text-[10px] text-slate-500 font-bold">
                            {row.ukuranKertas} ({row.jenisKertas})
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-slate-800">{row.warnaCetak}</div>
                          <div className="text-[10px] text-slate-500">
                            {row.halaman} • {row.rangkap} rangkap ({row.totalLembar} lbr)
                          </div>
                        </td>
                        <td className="p-3 font-black text-slate-900">
                          {formatRupiah(row.biayaRp)}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-slate-800">{row.metodeBayar}</div>
                          <span
                            className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-black ${
                              order.paymentStatus === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {row.statusBayar}
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold inline-block ${
                              order.status === 'SELESAI_DIAMBIL'
                                ? 'bg-slate-100 text-slate-700'
                                : order.status === 'SIAP_DIAMBIL'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.status === 'SEDANG_DICETAK'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {row.statusPengerjaan}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer info and helper */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>
              Tip: Klik <strong>"Salin ke Sheets"</strong>, lalu buka Google Sheets dan tekan <strong>Ctrl + V</strong> (Paste) untuk memindahkan rekapan mingguan secara instan.
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
