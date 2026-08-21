import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Clock, Printer, CheckCircle2, RotateCcw, Search, Filter, 
  FileText, User, School, Phone, ChevronRight, Eye, Settings, AlertCircle, 
  Bell, Check, RefreshCw, Layers, ArrowUpRight, DollarSign, Calendar, LogOut,
  Banknote, QrCode, Sparkles, Gift, ShoppingBag, Award, Tag, CheckSquare, PlusCircle,
  FileSpreadsheet, ExternalLink, Download, Trash2, Database, AlertTriangle, CheckCheck, Play,
  SunMedium, CalendarDays, History, Lock, KeyRound, MessageSquare
} from 'lucide-react';
import { Order, OrderStatus, PriceConfig, PrintColor, CustomerPoint, RewardRedemption, LoyaltyProgramConfig } from '../types';
import { 
  getOrders, updateOrderStatus, confirmCashPayment, resetToSampleData, subscribeToOrders,
  getAllCustomerPoints, redeemCustomerReward, getRedemptionHistory, getLoyaltyConfig, 
  saveLoyaltyConfig, subscribeToLoyalty, calculateCustomerPoints, clearAllOrders, loadSampleData,
  resetDailyQueue, getNextQueueNumber, getDailyResetTime, pullAndMergeOrdersFromGoogleSheet
} from '../services/orderService';
import { 
  googleSignIn, googleSignOut, initGoogleAuth, isGoogleSignedIn, getCurrentGoogleUser, GoogleUser 
} from '../services/googleAuth';
import { 
  DEFAULT_SHEET_VIEW_URL, syncAllOrdersToGoogleSheet, isAutoSyncEnabled, setAutoSyncEnabled 
} from '../services/sheetService';
import { formatRupiah, getPriceConfig, savePriceConfig, getColorLabel } from '../utils/pricing';
import { formatEstimatedTime } from '../utils/timeEstimator';
import { WhatsAppNotificationModal } from './WhatsAppNotificationModal';
import { WeeklyRecapSheetsModal, SPREADSHEET_URL } from './WeeklyRecapSheetsModal';
import { SponsorBadge } from './SponsorBadge';
import { printOrderDocument, printOrderJobSlip, downloadOrderFile } from '../utils/printHelper';
import { QrisConfigModal } from './QrisConfigModal';
import { ChangePasswordModal } from './ChangePasswordModal';
import { PdfPreviewModal } from './PdfPreviewModal';

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

interface PetugasDashboardProps {
  onTrackOrderInCustomerView: (queueNumber: string) => void;
  onSwitchRole?: () => void;
}

export const PetugasDashboard: React.FC<PetugasDashboardProps> = ({
  onTrackOrderInCustomerView,
  onSwitchRole,
}) => {
  const [activeMainTab, setActiveMainTab] = useState<'ORDERS' | 'LOYALTY'>('ORDERS');
  const [orders, setOrders] = useState<Order[]>([]);
  const [dateScope, setDateScope] = useState<'TODAY' | 'ALL'>('TODAY');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [notificationOrder, setNotificationOrder] = useState<Order | null>(null);
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);
  const [isPriceConfigOpen, setIsPriceConfigOpen] = useState(false);
  const [priceConfig, setPriceConfig] = useState<PriceConfig>(getPriceConfig());
  const [priceSuccessMsg, setPriceSuccessMsg] = useState('');

  // Loyalty states
  const [customerPoints, setCustomerPoints] = useState<CustomerPoint[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [loyaltyConfig, setLoyaltyConfigState] = useState<LoyaltyProgramConfig>(getLoyaltyConfig());
  const [loyaltyFilter, setLoyaltyFilter] = useState<'ALL' | 'ELIGIBLE' | 'PROGRESS' | 'REDEEMED'>('ALL');
  const [loyaltySearch, setLoyaltySearch] = useState('');
  const [selectedRedeemCustomer, setSelectedRedeemCustomer] = useState<CustomerPoint | null>(null);
  const [redeemPetugasName, setRedeemPetugasName] = useState('Petugas Koperasi');
  const [redeemNotes, setRedeemNotes] = useState('Klaim langsung di loket koperasi');
  const [loyaltySuccessMsg, setLoyaltySuccessMsg] = useState('');
  const [isLoyaltyConfigOpen, setIsLoyaltyConfigOpen] = useState(false);
  const [isQrisConfigOpen, setIsQrisConfigOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isRecapModalOpen, setIsRecapModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isDailyResetModalOpen, setIsDailyResetModalOpen] = useState(false);
  const [resetFeedbackMsg, setResetFeedbackMsg] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Google Sheets Auth & Sync state
  const [googleUser, setGoogleUser] = useState<GoogleUser | null>(getCurrentGoogleUser());
  const [isLoggingInGoogle, setIsLoggingInGoogle] = useState(false);
  const [isPullingSheets, setIsPullingSheets] = useState(false);
  const [isPushingSheets, setIsPushingSheets] = useState(false);
  const [autoSyncOn, setAutoSyncOn] = useState<boolean>(isAutoSyncEnabled());
  const [sheetsSyncMsg, setSheetsSyncMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const loadData = () => {
    setOrders(getOrders());
    setCustomerPoints(getAllCustomerPoints());
    setRedemptions(getRedemptionHistory());
    setLoyaltyConfigState(getLoyaltyConfig());
  };

  const handleGoogleSignIn = async () => {
    setIsLoggingInGoogle(true);
    setSheetsSyncMsg(null);
    try {
      const { user } = await googleSignIn();
      setGoogleUser(user);
      setSheetsSyncMsg({
        type: 'success',
        text: `Berhasil terhubung ke Google Sheets dengan akun ${user.email}. Sinkronisasi langsung aktif!`,
      });
    } catch (err: any) {
      console.error('Google Sign-in failed:', err);
      setSheetsSyncMsg({
        type: 'error',
        text: err.message || 'Gagal login Google. Silakan coba lagi.',
      });
    } finally {
      setIsLoggingInGoogle(false);
    }
  };

  const handleGoogleSignOut = () => {
    googleSignOut();
    setGoogleUser(null);
    setSheetsSyncMsg({
      type: 'info',
      text: 'Anda telah keluar dari akun Google.',
    });
  };

  const handlePullFromSheets = async () => {
    setIsPullingSheets(true);
    setSheetsSyncMsg(null);
    try {
      const res = await pullAndMergeOrdersFromGoogleSheet();
      loadData();
      setSheetsSyncMsg({
        type: res.success ? 'success' : 'error',
        text: res.message,
      });
    } catch (err: any) {
      setSheetsSyncMsg({
        type: 'error',
        text: err.message || 'Gagal menarik data dari Google Sheets.',
      });
    } finally {
      setIsPullingSheets(false);
    }
  };

  const handlePushAllToSheets = async () => {
    setIsPushingSheets(true);
    setSheetsSyncMsg(null);
    try {
      const currentOrders = getOrders();
      const res = await syncAllOrdersToGoogleSheet(currentOrders);
      setSheetsSyncMsg({
        type: res.success ? 'success' : 'error',
        text: res.message,
      });
    } catch (err: any) {
      setSheetsSyncMsg({
        type: 'error',
        text: err.message || 'Gagal mengirim data ke Google Sheets.',
      });
    } finally {
      setIsPushingSheets(false);
    }
  };

  const handleToggleAutoSync = () => {
    const next = !autoSyncOn;
    setAutoSyncOn(next);
    setAutoSyncEnabled(next);
    setSheetsSyncMsg({
      type: 'info',
      text: next
        ? 'Auto-Sync Google Sheets DIAKTIFKAN. Setiap pesanan baru atau perubahan status akan langsung tersimpan di spreadsheet.'
        : 'Auto-Sync Google Sheets DINONAKTIFKAN.',
    });
  };

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    loadData();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 400);
  };

  const handleDailyResetQueue = () => {
    const res = resetDailyQueue();
    loadData();
    setResetFeedbackMsg(`Antrean hari ini berhasil disegarkan. Nomor antrean baru otomatis mulai dari ${res.nextQueue}. Seluruh rekapan transaksi (${res.totalOrdersPreserved} pesanan) tetap tersimpan utuh di Rekapan & Google Sheets.`);
    setTimeout(() => {
      setResetFeedbackMsg('');
      setIsDailyResetModalOpen(false);
    }, 2800);
  };

  const handleClearAllOrders = () => {
    clearAllOrders();
    loadData();
    setSelectedOrder(null);
    setResetFeedbackMsg('Semua data pesanan & riwayat pelanggan berhasil dikosongkan (0 Pelanggan). Antrean baru akan mulai dari nomor SP-001.');
    setTimeout(() => {
      setResetFeedbackMsg('');
      setIsResetModalOpen(false);
    }, 2000);
  };

  const handleLoadDemoData = () => {
    loadSampleData();
    loadData();
    setSelectedOrder(null);
    setResetFeedbackMsg('Data demo simulasi pesanan multi-hari & reward berhasil dimuat.');
    setTimeout(() => {
      setResetFeedbackMsg('');
      setIsResetModalOpen(false);
    }, 2000);
  };

  useEffect(() => {
    loadData();
    const unsubscribeOrders = subscribeToOrders((newOrders) => {
      setOrders(newOrders);
      setCustomerPoints(getAllCustomerPoints());
    });
    const unsubscribeLoyalty = subscribeToLoyalty(() => {
      setCustomerPoints(getAllCustomerPoints());
      setRedemptions(getRedemptionHistory());
      setLoyaltyConfigState(getLoyaltyConfig());
    });
    return () => {
      unsubscribeOrders();
      unsubscribeLoyalty();
    };
  }, []);

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    const updated = updateOrderStatus(orderId, newStatus);
    if (updated) {
      loadData();
      if (selectedOrder?.orderId === orderId) {
        setSelectedOrder(updated);
      }
      // If transitioned to SIAP_DIAMBIL, trigger simulated notification modal
      if (newStatus === 'SIAP_DIAMBIL') {
        setNotificationOrder(updated);
      }
    }
  };

  const handleConfirmCash = (orderId: string) => {
    const updated = confirmCashPayment(orderId);
    if (updated) {
      loadData();
      if (selectedOrder?.orderId === orderId) {
        setSelectedOrder(updated);
      }
    }
  };

  const handleResetData = () => {
    if (confirm('Kembalikan data antrean ke contoh simulasi awal?')) {
      resetToSampleData();
      loadData();
      setSelectedOrder(null);
    }
  };

  const handleSavePriceConfig = (e: React.FormEvent) => {
    e.preventDefault();
    savePriceConfig(priceConfig);
    setPriceSuccessMsg('Konfigurasi harga berhasil disimpan!');
    setTimeout(() => setPriceSuccessMsg(''), 3000);
  };

  const handleSaveLoyaltyConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveLoyaltyConfig(loyaltyConfig);
    setLoyaltySuccessMsg('Pengaturan program reward berhasil disimpan!');
    setTimeout(() => setLoyaltySuccessMsg(''), 3000);
    setIsLoyaltyConfigOpen(false);
  };

  const handleConfirmRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRedeemCustomer) return;
    const res = redeemCustomerReward(
      selectedRedeemCustomer.whatsapp,
      redeemPetugasName,
      redeemNotes
    );
    if (res.success) {
      setLoyaltySuccessMsg(`Berhasil! Hadiah ${selectedRedeemCustomer.rewardName} untuk ${selectedRedeemCustomer.customerName} telah dicatat.`);
      setSelectedRedeemCustomer(null);
      loadData();
      setTimeout(() => setLoyaltySuccessMsg(''), 4000);
    } else {
      alert(res.error || 'Gagal menukarkan reward.');
    }
  };

  const getColorLabel = (color: PrintColor) => {
    if (color === 'HITAM_PUTIH') return 'Hitam Putih';
    if (color === 'BERWARNA') return 'Berwarna';
    if (color === 'FULL_WARNA') return 'Full Warna';
    return 'Campuran (B&W + Warna)';
  };

  // Date & Metrics calculations
  const today = new Date();
  const todayOrders = orders.filter((o) => isSameDay(new Date(o.createdAt), today));
  const activeUnfinishedOrders = orders.filter((o) => o.status !== 'SELESAI_DIAMBIL');

  // Scoped orders based on Date Tab (Today vs All)
  const scopedOrders = dateScope === 'TODAY' 
    ? orders.filter((o) => isSameDay(new Date(o.createdAt), today) || o.status !== 'SELESAI_DIAMBIL')
    : orders;

  const totalToday = scopedOrders.length;
  const unpaidCashCount = scopedOrders.filter((o) => o.status === 'MENUNGGU_PEMBAYARAN').length;
  const waitingCount = scopedOrders.filter((o) => o.status === 'MENUNGGU_ANTREAN').length;
  const printingCount = scopedOrders.filter((o) => o.status === 'SEDANG_DICETAK').length;
  const readyCount = scopedOrders.filter((o) => o.status === 'SIAP_DIAMBIL').length;
  const completedCount = scopedOrders.filter((o) => o.status === 'SELESAI_DIAMBIL').length;
  const totalRevenue = scopedOrders
    .filter((o) => o.paymentStatus === 'PAID')
    .reduce((sum, o) => sum + o.estimatedCost, 0);

  // Loyalty Metrics
  const eligibleStudentsCount = customerPoints.filter((c) => c.rewardStatus === 'ELIGIBLE').length;
  const totalRedeemedCount = redemptions.length;
  const totalActivePoints = customerPoints.reduce((sum, c) => sum + c.points, 0);

  const nextQueueNumber = getNextQueueNumber();

  const statusPriority: Record<OrderStatus, number> = {
    MENUNGGU_PEMBAYARAN: 1,
    MENUNGGU_ANTREAN: 2,
    SEDANG_DICETAK: 3,
    SIAP_DIAMBIL: 4,
    SELESAI_DIAMBIL: 5,
  };

  const filteredOrders = scopedOrders
    .filter((o) => {
      if (filterStatus !== 'ALL' && o.status !== filterStatus) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          o.queueNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.className.toLowerCase().includes(q) ||
          (o.studentCardNumber && o.studentCardNumber.includes(q)) ||
          (o.nikNumber && o.nikNumber.includes(q)) ||
          o.fileName.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      const pA = statusPriority[a.status] || 99;
      const pB = statusPriority[b.status] || 99;
      if (pA !== pB) return pA - pB;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  const filteredLoyaltyStudents = customerPoints.filter((c) => {
    if (loyaltyFilter === 'ELIGIBLE' && c.rewardStatus !== 'ELIGIBLE') return false;
    if (loyaltyFilter === 'PROGRESS' && c.rewardStatus !== 'PROGRESS') return false;
    if (loyaltyFilter === 'REDEEMED' && c.rewardStatus !== 'REDEEMED') return false;
    if (loyaltySearch) {
      const q = loyaltySearch.toLowerCase();
      return (
        c.customerName.toLowerCase().includes(q) ||
        (c.className && c.className.toLowerCase().includes(q)) ||
        c.whatsapp.includes(q) ||
        c.claimCode.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-950">Dashboard Petugas</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Koperasi SMAN 19 Aktif
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Pengelolaan antrean cetak SATSET PRINT & Program Apresiasi Siswa • Antrean berikutnya: <strong className="text-blue-700 font-mono font-black">{nextQueueNumber}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Tombol Buka Antrean Hari Baru (Reset ke SP-001) */}
          <button
            onClick={() => setIsDailyResetModalOpen(true)}
            className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-95 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Buka antrean hari baru & reset nomor antrean kembali ke SP-001 (Rekap tersimpan aman)"
          >
            <SunMedium className="w-4 h-4 text-amber-100" />
            <span>Buka Hari Baru (Mulai SP-001)</span>
          </button>

          {/* Tombol Segarkan Antrean */}
          <button
            onClick={handleManualRefresh}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Segarkan / Refresh Data Antrean Terbaru"
          >
            <RefreshCw className={`w-4 h-4 text-blue-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Segarkan Antrean</span>
          </button>

          {/* Tombol Rekapan Mingguan Sheets */}
          <button
            onClick={() => setIsRecapModalOpen(true)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Rekapan Seluruh Hari Pemesan & Ekspor Google Spreadsheet"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
            <span>Rekapan & Sheets</span>
          </button>

          {/* Tombol Ganti Kode Bayar QRIS */}
          <button
            onClick={() => setIsQrisConfigOpen(true)}
            className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Ganti Kode Bayar & Barcode QRIS Koperasi"
          >
            <QrCode className="w-4 h-4 text-blue-600" />
            <span>Kode Bayar (QRIS)</span>
          </button>

          {/* Tombol Ganti Password Petugas */}
          <button
            onClick={() => setIsPasswordModalOpen(true)}
            className="px-3.5 py-2 bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Ganti Password / PIN Masuk Petugas"
          >
            <Lock className="w-4 h-4 text-teal-600" />
            <span>Ganti Password</span>
          </button>

          <button
            onClick={() => setIsPriceConfigOpen(!isPriceConfigOpen)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Kelola Tarif Cetak"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            <span>Tarif</span>
          </button>

          <button
            onClick={() => setIsLoyaltyConfigOpen(!isLoyaltyConfigOpen)}
            className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Kelola Target Poin & Reward"
          >
            <Gift className="w-4 h-4 text-amber-600" />
            <span>Reward</span>
          </button>

          <button
            onClick={() => setIsResetModalOpen(true)}
            className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Buka Menu Reset & Kelola Database Demo"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
            <span>Reset Demo</span>
          </button>

          {onSwitchRole && (
            <button
              onClick={onSwitchRole}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              title="Kembali ke Pilihan Peran"
            >
              <LogOut className="w-3.5 h-3.5 text-amber-400" />
              <span>Ganti Peran</span>
            </button>
          )}
        </div>
      </div>

      {/* Google Sheets Live Database Connection Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-5 rounded-2xl border border-emerald-700/50 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                  Penyimpanan Data Google Sheets
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Live Sync Aktif
                </span>
                {googleUser && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/30 text-blue-200 border border-blue-400/30">
                    Akun: {googleUser.email}
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-100/80 mt-1 max-w-2xl">
                Seluruh data pemesan, antrean, status pembayaran, dan poin loyalitas disimpan dan disinkronkan secara langsung ke Google Spreadsheet koperasi SMAN 19 Surabaya.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Google Sign In / Account Button */}
            {!googleUser ? (
              <button
                onClick={handleGoogleSignIn}
                disabled={isLoggingInGoogle}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-900 font-black text-xs rounded-xl flex items-center gap-2 transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>{isLoggingInGoogle ? 'Menghubungkan...' : 'Sign in with Google'}</span>
              </button>
            ) : (
              <button
                onClick={handleGoogleSignOut}
                className="px-3 py-2 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Keluar dari akun Google"
              >
                <LogOut className="w-3.5 h-3.5 text-amber-400" />
                <span>Logout Google</span>
              </button>
            )}

            {/* Tarik Data dari Sheets */}
            <button
              onClick={handlePullFromSheets}
              disabled={isPullingSheets}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
              title="Tarik data pesanan terbaru langsung dari Google Sheets"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-200 ${isPullingSheets ? 'animate-spin' : ''}`} />
              <span>{isPullingSheets ? 'Menarik...' : 'Tarik dari Sheets'}</span>
            </button>

            {/* Kirim Semua ke Sheets */}
            <button
              onClick={handlePushAllToSheets}
              disabled={isPushingSheets}
              className="px-3.5 py-2 bg-teal-700 hover:bg-teal-600 active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
              title="Kirim dan sinkronkan semua pesanan saat ini ke Google Sheets"
            >
              <ArrowUpRight className={`w-3.5 h-3.5 text-teal-200 ${isPushingSheets ? 'animate-bounce' : ''}`} />
              <span>{isPushingSheets ? 'Mengirim...' : 'Kirim Semua ke Sheets'}</span>
            </button>

            {/* Buka Google Spreadsheet Link */}
            <a
              href={DEFAULT_SHEET_VIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-950" />
              <span>Buka Spreadsheet</span>
            </a>
          </div>
        </div>

        {/* Sync Feedback Message */}
        {sheetsSyncMsg && (
          <div className={`mt-3 p-3 rounded-xl text-xs font-bold flex items-center justify-between animate-in fade-in duration-200 ${
            sheetsSyncMsg.type === 'success'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
              : sheetsSyncMsg.type === 'error'
              ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
              : 'bg-blue-500/20 text-blue-200 border border-blue-400/30'
          }`}>
            <div className="flex items-center gap-2">
              {sheetsSyncMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : sheetsSyncMsg.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <Bell className="w-4 h-4 text-blue-400 shrink-0" />
              )}
              <span>{sheetsSyncMsg.text}</span>
            </div>
            <button onClick={() => setSheetsSyncMsg(null)} className="text-white/70 hover:text-white ml-2">✕</button>
          </div>
        )}
      </div>

      {/* Main Tab Switcher: Orders vs Loyalty */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-200/80 rounded-2xl border border-slate-300/60">
        <button
          onClick={() => setActiveMainTab('ORDERS')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeMainTab === 'ORDERS'
              ? 'bg-white text-slate-900 shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Printer className="w-4 h-4 text-blue-600" />
          <span>Antrean & Proses Cetak ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveMainTab('LOYALTY')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer relative ${
            activeMainTab === 'LOYALTY'
              ? 'bg-slate-900 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Gift className="w-4 h-4 text-amber-400" />
          <span>Manajemen Poin & Reward Siswa</span>
          {eligibleStudentsCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-amber-950 animate-pulse">
              {eligibleStudentsCount} Siap Klaim ⭐
            </span>
          )}
        </button>
      </div>

      {loyaltySuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-2xl text-xs font-bold flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{loyaltySuccessMsg}</span>
          </div>
          <button onClick={() => setLoyaltySuccessMsg('')} className="text-emerald-700 hover:text-emerald-950">✕</button>
        </div>
      )}

      {/* VIEW 1: ORDERS & QUEUE VIEW */}
      {activeMainTab === 'ORDERS' && (
        <div className="space-y-6">
          {/* Metric Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {/* 1. Menunggu Bayar (Cash) */}
            <div
              onClick={() => setFilterStatus('MENUNGGU_PEMBAYARAN')}
              className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer ${
                filterStatus === 'MENUNGGU_PEMBAYARAN'
                  ? 'border-amber-500 ring-2 ring-amber-300 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Menunggu Bayar (Cash)</span>
                <Banknote className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-amber-600 mt-2">
                {unpaidCashCount}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Di kasir koperasi</p>
            </div>

            {/* 2. Siap Dicetak (Antrean) */}
            <div
              onClick={() => setFilterStatus('MENUNGGU_ANTREAN')}
              className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer ${
                filterStatus === 'MENUNGGU_ANTREAN'
                  ? 'border-blue-500 ring-2 ring-blue-300 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Antre Dicetak</span>
                <Clock className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-blue-600 mt-2">
                {waitingCount}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Lunas & siap cetak</p>
            </div>

            {/* 3. Sedang Dicetak */}
            <div
              onClick={() => setFilterStatus('SEDANG_DICETAK')}
              className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer ${
                filterStatus === 'SEDANG_DICETAK'
                  ? 'border-indigo-500 ring-2 ring-indigo-300 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Sedang Dicetak</span>
                <Printer className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-indigo-600 mt-2">
                {printingCount}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Di mesin printer</p>
            </div>

            {/* 4. Siap Diambil */}
            <div
              onClick={() => setFilterStatus('SIAP_DIAMBIL')}
              className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer ${
                filterStatus === 'SIAP_DIAMBIL'
                  ? 'border-emerald-500 ring-2 ring-emerald-300 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Siap Diambil</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-2">
                {readyCount}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Di etalase</p>
            </div>

            {/* 5. Total Omset Lunas */}
            <div
              onClick={() => setFilterStatus('ALL')}
              className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer ${
                filterStatus === 'ALL'
                  ? 'border-slate-800 ring-2 ring-slate-300 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Total Transaksi</span>
                <Layers className="w-4 h-4 text-slate-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                {totalToday}
              </div>
              <p className="text-[11px] text-emerald-600 mt-1 font-mono font-bold">
                Omset Lunas: {formatRupiah(totalRevenue)}
              </p>
            </div>
          </div>

          {/* Filter Tabs & Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            {/* Top Row: Date Scope Switcher & Next Queue Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
                <button
                  onClick={() => setDateScope('TODAY')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    dateScope === 'TODAY'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <SunMedium className="w-3.5 h-3.5 text-amber-500" />
                  <span>Antrean Hari Ini / Aktif ({orders.filter(o => isSameDay(new Date(o.createdAt), today) || o.status !== 'SELESAI_DIAMBIL').length})</span>
                </button>

                <button
                  onClick={() => setDateScope('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    dateScope === 'ALL'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <History className="w-3.5 h-3.5 text-blue-500" />
                  <span>Semua Riwayat & Arsip ({orders.length})</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="px-3 py-1 bg-blue-50 border border-blue-200/80 rounded-xl text-[11px] font-bold text-blue-900 flex items-center gap-1.5">
                  <span className="text-blue-500">Nomor Antrean Berikutnya:</span>
                  <span className="font-mono font-black text-blue-700 bg-white px-2 py-0.5 rounded-md shadow-2xs">{nextQueueNumber}</span>
                </div>

                <button
                  onClick={() => setIsDailyResetModalOpen(true)}
                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  title="Buka Hari Baru & Reset ke SP-001"
                >
                  <RotateCcw className="w-3 h-3 text-amber-600" />
                  <span>Reset ke SP-001</span>
                </button>
              </div>
            </div>

            {/* Bottom Row: Status Filter Tabs & Search */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs">
                {[
                  { id: 'ALL', label: `Semua (${scopedOrders.length})` },
                  { id: 'MENUNGGU_PEMBAYARAN', label: `Menunggu Bayar (${unpaidCashCount})` },
                  { id: 'MENUNGGU_ANTREAN', label: `Antre Cetak (${waitingCount})` },
                  { id: 'SEDANG_DICETAK', label: `Dicetak (${printingCount})` },
                  { id: 'SIAP_DIAMBIL', label: `Siap Diambil (${readyCount})` },
                  { id: 'SELESAI_DIAMBIL', label: `Selesai (${completedCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilterStatus(tab.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      filterStatus === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Query Input */}
              <div className="relative min-w-[220px]">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari siswa / SP-xxx..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-300"
                />
              </div>
            </div>
          </div>

          {/* Queue List Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-slate-900 text-base">
                  {dateScope === 'TODAY' ? 'Daftar Antrean Hari Ini' : 'Daftar Semua Riwayat Pesanan'}
                </h2>
                <span className="text-xs text-slate-400 font-semibold">
                  ({filteredOrders.length} pesanan)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRecapModalOpen(true)}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Rekap dan ekspor data pemesan ke Google Sheets per bulan"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Rekap Harian & Mingguan (Sheets)</span>
                </button>

                <button
                  onClick={handleManualRefresh}
                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>Segarkan</span>
                </button>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                  <Printer className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <div className="font-extrabold text-slate-800 text-base">
                    {searchQuery ? 'Tidak Ditemukan Antrean Terkait' : 'Belum Ada Pesanan Aktif Hari Ini'}
                  </div>
                  <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                    {searchQuery 
                      ? 'Coba periksa kembali ejaan nama siswa, kelas, atau nomor antrean yang Anda cari.' 
                      : 'Antrean hari ini bersih. Pesanan baru selanjutnya otomatis mendapatkan nomor antrean ' + nextQueueNumber + '. Data rekapan hari sebelumnya tetap aman.'}
                  </p>
                </div>

                {!searchQuery && orders.length > 0 && dateScope === 'TODAY' && (
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      onClick={() => setDateScope('ALL')}
                      className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer border border-blue-200"
                    >
                      <History className="w-3.5 h-3.5 text-blue-600" />
                      <span>Lihat Semua Riwayat Pesanan ({orders.length})</span>
                    </button>
                    <button
                      onClick={() => setIsRecapModalOpen(true)}
                      className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer border border-emerald-200"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Buka Rekapan Sheets</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const formattedTime = new Date(order.createdAt).toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  // Check if customer of this order reached point target!
                  const customerPoint = calculateCustomerPoints(order.whatsapp, order.customerName, order.className);
                  const isEligibleReward = customerPoint.rewardStatus === 'ELIGIBLE';

                  return (
                    <div
                      key={order.orderId}
                      className={`p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                        order.status === 'MENUNGGU_PEMBAYARAN'
                          ? 'bg-amber-50/30'
                          : order.status === 'SEDANG_DICETAK'
                          ? 'bg-blue-50/30'
                          : order.status === 'SIAP_DIAMBIL'
                          ? 'bg-emerald-50/20'
                          : ''
                      }`}
                    >
                      {/* Left: Queue No + Student details */}
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-mono font-black text-sm sm:text-base shrink-0 shadow-xs">
                          {order.queueNumber}
                        </div>

                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                              {order.customerName}
                            </h3>
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700">
                              {order.className}
                            </span>
                            {order.studentCardNumber && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                Kartu: {order.studentCardNumber}
                              </span>
                            )}

                            {/* Loyalty Target Alert Badge for Cashier */}
                            {isEligibleReward && (
                              <button
                                onClick={() => setSelectedRedeemCustomer(customerPoint)}
                                className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 hover:bg-amber-300 text-amber-950 border border-amber-500 shadow-xs flex items-center gap-1 cursor-pointer transition-all animate-pulse"
                                title="Klik untuk serahkan reward ke siswa"
                              >
                                <Gift className="w-3 h-3 text-amber-950" />
                                <span>⭐ Target Poin Tercapai ({customerPoint.points} Poin) - Siap Ambil Hadiah!</span>
                              </button>
                            )}

                            {/* Payment Method Badge */}
                            {order.paymentMethod === 'CASH' ? (
                              order.paymentStatus === 'PAID' ? (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                                  <Banknote className="w-3 h-3" />
                                  <span>Cash (Lunas)</span>
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                                  <Banknote className="w-3 h-3" />
                                  <span>Cash (Belum Bayar)</span>
                                </span>
                              )
                            ) : (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                                <QrCode className="w-3 h-3" />
                                <span>QRIS (Lunas Otomatis)</span>
                              </span>
                            )}

                            {/* Status Badge */}
                            {order.status === 'MENUNGGU_PEMBAYARAN' && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                                ⏳ Menunggu Bayar di Kasir
                              </span>
                            )}
                            {order.status === 'MENUNGGU_ANTREAN' && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                                🔵 Siap Dicetak
                              </span>
                            )}
                            {order.status === 'SEDANG_DICETAK' && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200 animate-pulse">
                                ⚙️ Sedang Dicetak
                              </span>
                            )}
                            {order.status === 'SIAP_DIAMBIL' && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                🟢 Siap Diambil
                              </span>
                            )}
                            {order.status === 'SELESAI_DIAMBIL' && (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-200 text-slate-700">
                                ✓ Selesai
                              </span>
                            )}
                          </div>

                          {/* File details & print spec */}
                          <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
                            <span className="flex items-center gap-1 font-medium text-slate-800">
                              <FileText className="w-3.5 h-3.5 text-blue-600" />
                              <span className="truncate max-w-[200px] sm:max-w-xs">{order.fileName}</span>
                            </span>
                            <span>•</span>
                            <span className="font-semibold">{order.paperSize}</span>
                            <span>•</span>
                            <span className="font-medium text-slate-700">
                              {order.paperType === 'BUFFALO' ? 'Buffalo' : 'HVS'}
                            </span>
                            <span>•</span>
                            <span className={order.printColor !== 'HITAM_PUTIH' ? 'text-pink-600 font-bold' : ''}>
                              {getColorLabel(order.printColor)}
                            </span>
                            <span>•</span>
                            <span>{order.selectedPages}</span>
                            <span>•</span>
                            <span>{order.copies} rangkap</span>
                          </div>

                          {order.notes && (
                            <p className="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md inline-block">
                              Note: {order.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Middle/Right: Cost & Time & Action Controls */}
                      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                        <div className="text-left sm:text-right pr-2">
                          <div className="text-sm font-black text-blue-700 font-mono">
                            {formatRupiah(order.estimatedCost)}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Masuk: {formattedTime} WIB
                          </div>
                        </div>

                        {/* Action Transition Buttons */}
                        <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                          {/* Preview document PDF/Image button */}
                          <button
                            onClick={() => setPreviewOrder(order)}
                            className="p-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors cursor-pointer"
                            title="Pratinjau Halaman Dokumen / PDF Siswa"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Print document direct button */}
                          <button
                            onClick={() => printOrderDocument(order)}
                            className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors cursor-pointer"
                            title="Cetak Dokumen / Print Langsung"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* Download original file button */}
                          <button
                            onClick={() => downloadOrderFile(order)}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                            title="Unduh File Dokumen Siswa"
                          >
                            <Download className="w-4 h-4" />
                          </button>

                          {/* WhatsApp 1-Click notify button */}
                          <button
                            onClick={() => setNotificationOrder(order)}
                            className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors cursor-pointer"
                            title="Kirim Pesan WhatsApp (wa.me) ke Siswa"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>

                          {/* View Detail button */}
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                            title="Lihat Detail Pesanan & Slip SPK"
                          >
                            <FileText className="w-4 h-4" />
                          </button>

                          {/* Cash Payment confirmation button if unpaid */}
                          {order.status === 'MENUNGGU_PEMBAYARAN' && (
                            <button
                              onClick={() => handleConfirmCash(order.orderId)}
                              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Banknote className="w-3.5 h-3.5" />
                              <span>Terima Tunai ({formatRupiah(order.estimatedCost)})</span>
                            </button>
                          )}

                          {/* Status Transition buttons strictly per requirements */}
                          {order.status === 'MENUNGGU_ANTREAN' && (
                            <button
                              onClick={() => handleStatusChange(order.orderId, 'SEDANG_DICETAK')}
                              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Mulai Cetak</span>
                            </button>
                          )}

                          {order.status === 'SEDANG_DICETAK' && (
                            <button
                              onClick={() => handleStatusChange(order.orderId, 'SIAP_DIAMBIL')}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Pesanan Selesai</span>
                            </button>
                          )}

                          {order.status === 'SIAP_DIAMBIL' && (
                            <button
                              onClick={() => handleStatusChange(order.orderId, 'SELESAI_DIAMBIL')}
                              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Sudah Diambil</span>
                            </button>
                          )}

                          {order.status === 'SELESAI_DIAMBIL' && (
                            <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 font-bold text-xs">
                              Tuntas
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: LOYALTY & REWARD MANAGEMENT VIEW */}
      {activeMainTab === 'LOYALTY' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top Loyalty Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                <span>Total Siswa Terdaftar</span>
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-3xl font-black text-slate-900 mt-2">
                {customerPoints.length}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Siswa bertransaksi</p>
            </div>

            <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white p-5 rounded-3xl shadow-lg shadow-amber-500/20">
              <div className="flex items-center justify-between text-amber-100 text-xs font-bold">
                <span>⭐ Target Tercapai (Siap Klaim)</span>
                <Gift className="w-4 h-4 text-amber-200" />
              </div>
              <div className="text-3xl font-black text-white mt-2">
                {eligibleStudentsCount} Siswa
              </div>
              <p className="text-[11px] text-amber-100 mt-1 font-medium">Berhak ambil {loyaltyConfig.rewardName}</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                <span>Hadiah Telah Diserahkan</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-3xl font-black text-emerald-600 mt-2">
                {totalRedeemedCount}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Klaim selesai di kasir</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold">
                <span>Aturan Poin Saat Ini</span>
                <Sparkles className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-xl font-black text-slate-900 mt-2 font-mono">
                {loyaltyConfig.targetPoints} Poin Target
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                1 Poin = {formatRupiah(loyaltyConfig.pointsPerAmount)}
              </p>
            </div>
          </div>

          {/* Loyalty Filter & Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs">
              {[
                { id: 'ALL', label: `Semua Siswa (${customerPoints.length})` },
                { id: 'ELIGIBLE', label: `⭐ Siap Klaim Hadiah (${eligibleStudentsCount})` },
                { id: 'PROGRESS', label: 'Dalam Progress' },
                { id: 'REDEEMED', label: `Riwayat Klaim (${totalRedeemedCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setLoyaltyFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    loyaltyFilter === tab.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative min-w-[240px]">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={loyaltySearch}
                onChange={(e) => setLoyaltySearch(e.target.value)}
                placeholder="Cari nama, kelas, no WA, kode klaim..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-300"
              />
            </div>
          </div>

          {/* Students Points Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Rekap Status Poin Siswa & Hak Klaim Reward
                </h3>
                <p className="text-xs text-slate-500">
                  Pantau siswa yang telah mencapai <strong>{loyaltyConfig.targetPoints} poin</strong> dan verifikasi penyerahan hadiah langsung di loket koperasi.
                </p>
              </div>

              <span className="text-xs font-bold text-slate-500">
                {filteredLoyaltyStudents.length} siswa ditemukan
              </span>
            </div>

            {filteredLoyaltyStudents.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-3">
                <Gift className="w-12 h-12 mx-auto text-slate-300" />
                <div className="font-bold text-slate-700">Tidak ada data siswa dalam filter ini</div>
                <p className="text-xs">Siswa yang melakukan transaksi otomatis akan tercatat di sini.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">Siswa & Kelas</th>
                      <th className="px-4 py-3.5">Kontak WhatsApp</th>
                      <th className="px-4 py-3.5 text-right">Akumulasi Belanja</th>
                      <th className="px-4 py-3.5">Poin Terkumpul</th>
                      <th className="px-4 py-3.5">Progress Target</th>
                      <th className="px-4 py-3.5">Status Reward</th>
                      <th className="px-4 py-3.5">Kode Klaim</th>
                      <th className="px-5 py-3.5 text-right">Aksi Kasir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLoyaltyStudents.map((student) => {
                      const percentage = Math.min(100, Math.round((student.points / student.targetPoints) * 100));
                      const isEligible = student.rewardStatus === 'ELIGIBLE';

                      return (
                        <tr
                          key={student.whatsapp}
                          className={`hover:bg-slate-50/80 transition-colors ${
                            isEligible ? 'bg-amber-50/40' : ''
                          }`}
                        >
                          <td className="px-5 py-4 font-bold text-slate-900">
                            <div>{student.customerName}</div>
                            <span className="text-[10px] font-normal text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              {student.className || 'Siswa SMAN 19'}
                            </span>
                          </td>

                          <td className="px-4 py-4 font-mono text-slate-600">
                            {student.whatsapp}
                          </td>

                          <td className="px-4 py-4 font-mono font-bold text-slate-900 text-right">
                            {formatRupiah(student.totalTransaction)}
                          </td>

                          <td className="px-4 py-4">
                            <span className={`text-base font-black font-mono ${
                              isEligible ? 'text-amber-600' : 'text-blue-600'
                            }`}>
                              {student.points}
                            </span>
                            <span className="text-slate-400 text-[11px]"> / {student.targetPoints} Poin</span>
                          </td>

                          <td className="px-4 py-4 min-w-[140px]">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    isEligible ? 'bg-amber-500' : 'bg-blue-500'
                                  }`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-[10px] font-bold text-slate-600 font-mono">
                                {percentage}%
                              </span>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            {isEligible ? (
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-400 text-amber-950 border border-amber-500 flex items-center gap-1 w-fit shadow-xs">
                                <Sparkles className="w-3 h-3 fill-amber-950" />
                                <span>SIAP KLAIM HADIAH</span>
                              </span>
                            ) : student.rewardStatus === 'REDEEMED' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                ✓ Pernah Klaim
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                Dalam Progress
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-4 font-mono text-[11px] font-bold text-slate-700">
                            {student.claimCode}
                          </td>

                          <td className="px-5 py-4 text-right">
                            {isEligible ? (
                              <button
                                onClick={() => setSelectedRedeemCustomer(student)}
                                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-black text-xs rounded-xl shadow-xs flex items-center gap-1.5 ml-auto transition-all cursor-pointer"
                              >
                                <Gift className="w-3.5 h-3.5" />
                                <span>Serahkan Hadiah</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => setSelectedRedeemCustomer(student)}
                                className="px-2.5 py-1 text-[11px] text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              >
                                Detail
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Redemption History Logs Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                <h4 className="font-extrabold text-slate-900 text-base">
                  Riwayat Serah Terima Hadiah Siswa (Redemption Logs)
                </h4>
              </div>
              <span className="text-xs text-slate-400">Tercatat di sistem koperasi</span>
            </div>

            {redemptions.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">Belum ada riwayat klaim reward yang diserahkan.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5">Waktu Penyerahan</th>
                      <th className="px-4 py-2.5">Nama Siswa</th>
                      <th className="px-4 py-2.5">Kelas / WA</th>
                      <th className="px-4 py-2.5">Hadiah Diserahkan</th>
                      <th className="px-4 py-2.5">Poin Ditukar</th>
                      <th className="px-4 py-2.5">Petugas Kasir</th>
                      <th className="px-4 py-2.5">Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {redemptions.map((rdm) => (
                      <tr key={rdm.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-slate-500">
                          {new Date(rdm.redeemedAt).toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900">
                          {rdm.customerName}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {rdm.className || '-'} • <span className="font-mono">{rdm.whatsapp}</span>
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-700">
                          {rdm.rewardName}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-amber-700">
                          {rdm.pointsUsed} Poin
                        </td>
                        <td className="px-4 py-3 text-slate-700 font-medium">
                          {rdm.petugasName}
                        </td>
                        <td className="px-4 py-3 text-slate-500 italic">
                          {rdm.notes || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Price Config Modal */}
      {isPriceConfigOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-800 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="font-bold text-base">Pengaturan Tarif Cetak SATSET PRINT</h3>
                  <p className="text-xs text-slate-400">
                    Tarif per lembar untuk Kertas HVS & Kertas Buffalo (Semua Ukuran A4, F4, A5)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPriceConfigOpen(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Tutup ✕
              </button>
            </div>

            {priceSuccessMsg && (
              <div className="bg-emerald-900/60 border border-emerald-500 text-emerald-200 text-xs p-2.5 rounded-xl font-semibold">
                ✓ {priceSuccessMsg}
              </div>
            )}

            <form onSubmit={handleSavePriceConfig} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* HVS Rates */}
                <div className="space-y-2.5 bg-slate-800/80 p-4 rounded-xl border border-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                    <span className="font-bold text-blue-400 text-sm">Kertas HVS Standar</span>
                    <span className="text-[10px] text-slate-400">A4, F4, A5</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-300">Hitam Putih (B&W):</span>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">Rp</span>
                        <input
                          type="number"
                          value={priceConfig.rates.HVS.HITAM_PUTIH}
                          onChange={(e) =>
                            setPriceConfig({
                              ...priceConfig,
                              rates: {
                                ...priceConfig.rates,
                                HVS: {
                                  ...priceConfig.rates.HVS,
                                  HITAM_PUTIH: parseInt(e.target.value, 10) || 0,
                                },
                              },
                            })
                          }
                          className="w-24 px-2 py-1 bg-slate-900 border border-slate-600 rounded-md text-right font-mono text-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-300">Berwarna:</span>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">Rp</span>
                        <input
                          type="number"
                          value={priceConfig.rates.HVS.BERWARNA}
                          onChange={(e) =>
                            setPriceConfig({
                              ...priceConfig,
                              rates: {
                                ...priceConfig.rates,
                                HVS: {
                                  ...priceConfig.rates.HVS,
                                  BERWARNA: parseInt(e.target.value, 10) || 0,
                                },
                              },
                            })
                          }
                          className="w-24 px-2 py-1 bg-slate-900 border border-slate-600 rounded-md text-right font-mono text-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-300">Full Warna Buanget:</span>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">Rp</span>
                        <input
                          type="number"
                          value={priceConfig.rates.HVS.FULL_WARNA}
                          onChange={(e) =>
                            setPriceConfig({
                              ...priceConfig,
                              rates: {
                                ...priceConfig.rates,
                                HVS: {
                                  ...priceConfig.rates.HVS,
                                  FULL_WARNA: parseInt(e.target.value, 10) || 0,
                                },
                              },
                            })
                          }
                          className="w-24 px-2 py-1 bg-slate-900 border border-slate-600 rounded-md text-right font-mono text-white text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Buffalo Rates */}
                <div className="space-y-2.5 bg-slate-800/80 p-4 rounded-xl border border-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                    <span className="font-bold text-amber-400 text-sm">Kertas Buffalo (Tebal)</span>
                    <span className="text-[10px] text-slate-400">A4, F4, A5</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-300">Hitam Putih (B&W):</span>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">Rp</span>
                        <input
                          type="number"
                          value={priceConfig.rates.BUFFALO.HITAM_PUTIH}
                          onChange={(e) =>
                            setPriceConfig({
                              ...priceConfig,
                              rates: {
                                ...priceConfig.rates,
                                BUFFALO: {
                                  ...priceConfig.rates.BUFFALO,
                                  HITAM_PUTIH: parseInt(e.target.value, 10) || 0,
                                },
                              },
                            })
                          }
                          className="w-24 px-2 py-1 bg-slate-900 border border-slate-600 rounded-md text-right font-mono text-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-300">Berwarna:</span>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">Rp</span>
                        <input
                          type="number"
                          value={priceConfig.rates.BUFFALO.BERWARNA}
                          onChange={(e) =>
                            setPriceConfig({
                              ...priceConfig,
                              rates: {
                                ...priceConfig.rates,
                                BUFFALO: {
                                  ...priceConfig.rates.BUFFALO,
                                  BERWARNA: parseInt(e.target.value, 10) || 0,
                                },
                              },
                            })
                          }
                          className="w-24 px-2 py-1 bg-slate-900 border border-slate-600 rounded-md text-right font-mono text-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-300">Full Warna Buanget:</span>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">Rp</span>
                        <input
                          type="number"
                          value={priceConfig.rates.BUFFALO.FULL_WARNA}
                          onChange={(e) =>
                            setPriceConfig({
                              ...priceConfig,
                              rates: {
                                ...priceConfig.rates,
                                BUFFALO: {
                                  ...priceConfig.rates.BUFFALO,
                                  FULL_WARNA: parseInt(e.target.value, 10) || 0,
                                },
                              },
                            })
                          }
                          className="w-24 px-2 py-1 bg-slate-900 border border-slate-600 rounded-md text-right font-mono text-white text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="py-2.5 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Simpan Perubahan Tarif
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Loyalty Config Modal */}
      {isLoyaltyConfigOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Pengaturan Program Poin & Reward</h3>
                  <p className="text-xs text-slate-500">Konfigurasi target poin dan hadiah apresiasi siswa</p>
                </div>
              </div>
              <button
                onClick={() => setIsLoyaltyConfigOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveLoyaltyConfig} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Target Poin untuk Mendapat Hadiah:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={loyaltyConfig.targetPoints}
                    onChange={(e) =>
                      setLoyaltyConfigState({
                        ...loyaltyConfig,
                        targetPoints: parseInt(e.target.value, 10) || 10,
                      })
                    }
                    className="w-24 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold font-mono text-slate-900"
                  />
                  <span className="font-bold text-slate-600">Poin (Default: 10 Poin)</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nilai Transaksi per 1 Poin (Rp):
                </label>
                <input
                  type="number"
                  step="1000"
                  value={loyaltyConfig.pointsPerAmount}
                  onChange={(e) =>
                    setLoyaltyConfigState({
                      ...loyaltyConfig,
                      pointsPerAmount: parseInt(e.target.value, 10) || 15000,
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold font-mono text-slate-900"
                />
                <span className="text-[11px] text-slate-400 mt-0.5 block">Contoh: Rp 15.000 = 1 Poin</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nama Hadiah / Reward:
                </label>
                <input
                  type="text"
                  value={loyaltyConfig.rewardName}
                  onChange={(e) =>
                    setLoyaltyConfigState({
                      ...loyaltyConfig,
                      rewardName: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Deskripsi Hadiah:
                </label>
                <textarea
                  rows={2}
                  value={loyaltyConfig.rewardDescription}
                  onChange={(e) =>
                    setLoyaltyConfigState({
                      ...loyaltyConfig,
                      rewardDescription: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLoyaltyConfigOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 font-bold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-black rounded-xl cursor-pointer"
                >
                  Simpan Pengaturan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Verifikasi & Serah Terima Hadiah Siswa */}
      {selectedRedeemCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center font-black">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">Serahkan Hadiah Siswa</h3>
                  <p className="text-xs text-slate-500">Verifikasi klaim reward di loket koperasi</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRedeemCustomer(null)}
                className="text-xs text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Nama Siswa:</span>
                <span className="font-black text-slate-900">{selectedRedeemCustomer.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kelas / No. WA:</span>
                <span className="font-bold text-slate-700">
                  {selectedRedeemCustomer.className || '-'} • {selectedRedeemCustomer.whatsapp}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Poin Terkumpul:</span>
                <span className="font-black font-mono text-amber-600">
                  {selectedRedeemCustomer.points} / {selectedRedeemCustomer.targetPoints} Poin
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kode Klaim:</span>
                <span className="font-black font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {selectedRedeemCustomer.claimCode}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="text-slate-500">Hadiah Diserahkan:</span>
                <span className="font-black text-emerald-700">{selectedRedeemCustomer.rewardName}</span>
              </div>
            </div>

            {selectedRedeemCustomer.points < selectedRedeemCustomer.targetPoints ? (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs">
                ⚠️ Poin siswa ini ({selectedRedeemCustomer.points} poin) belum mencapai target {selectedRedeemCustomer.targetPoints} poin.
              </div>
            ) : (
              <form onSubmit={handleConfirmRedeem} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Petugas Kasir Penyerah:
                  </label>
                  <input
                    type="text"
                    required
                    value={redeemPetugasName}
                    onChange={(e) => setRedeemPetugasName(e.target.value)}
                    placeholder="Contoh: Bu Endang (Koperasi)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Catatan Penyerahan:
                  </label>
                  <input
                    type="text"
                    value={redeemNotes}
                    onChange={(e) => setRedeemNotes(e.target.value)}
                    placeholder="Contoh: Diserahkan bersamaan pengambilan print"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRedeemCustomer(null)}
                    className="px-4 py-2.5 bg-slate-100 text-slate-600 font-bold rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Konfirmasi Serah Terima Hadiah</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              ✕
            </button>

            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-mono font-black text-lg">
                  {selectedOrder.queueNumber}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">{selectedOrder.customerName}</h3>
                  <p className="text-xs text-slate-500">
                    {selectedOrder.className}
                    {selectedOrder.studentCardNumber && ` • Kartu: ${selectedOrder.studentCardNumber}`}
                    {selectedOrder.nikNumber && ` • NIK: ${selectedOrder.nikNumber}`}
                    {' '}• WA: {selectedOrder.whatsapp}
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">File Dokumen:</span>
                  <span className="font-bold text-slate-900 truncate max-w-[220px]">{selectedOrder.fileName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Kertas:</span>
                  <span className="font-semibold text-slate-900">
                    {selectedOrder.paperSize} ({selectedOrder.paperType === 'BUFFALO' ? 'Kertas Buffalo' : 'Kertas HVS'})
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Warna Cetak:</span>
                  <span className="font-semibold text-slate-900">
                    {getColorLabel(selectedOrder.printColor)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Halaman Dicetak:</span>
                  <span className="font-semibold text-slate-900">{selectedOrder.selectedPages}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Jumlah Rangkap:</span>
                  <span className="font-semibold text-slate-900">{selectedOrder.copies} rangkap</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">Total Biaya:</span>
                  <span className="font-black text-blue-600 text-sm font-mono">{formatRupiah(selectedOrder.estimatedCost)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Metode & Status Bayar:</span>
                  <span className={`font-bold ${
                    selectedOrder.paymentStatus === 'PAID' ? 'text-emerald-700' : 'text-amber-700'
                  }`}>
                    {selectedOrder.paymentMethod === 'CASH'
                      ? selectedOrder.paymentStatus === 'PAID'
                        ? 'Tunai / Cash (Lunas)'
                        : 'Tunai / Cash (Wajib Bayar di Kasir Terlebih Dahulu)'
                      : 'QRIS (Lunas Otomatis)'}
                  </span>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                  <strong>Catatan Khusus:</strong> {selectedOrder.notes}
                </div>
              )}

              {/* Action Area: Print Document & Job Slip & Download */}
              <div className="mt-4 p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-2.5">
                <div className="text-[11px] font-extrabold text-blue-900 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Printer className="w-3.5 h-3.5 text-blue-600" />
                    <span>Aksi File & Pencetakan Printer</span>
                  </span>
                  <span className="text-[10px] text-blue-600 font-mono font-bold">
                    {selectedOrder.fileName}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => setPreviewOrder(selectedOrder)}
                    className="py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    title="Pratinjau PDF / Gambar Siswa"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Pratinjau</span>
                  </button>

                  <button
                    onClick={() => printOrderDocument(selectedOrder)}
                    className="py-2.5 px-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    title="Cetak file langsung ke printer fisik"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Dokumen</span>
                  </button>

                  <button
                    onClick={() => printOrderJobSlip(selectedOrder)}
                    className="py-2.5 px-3 bg-slate-700 hover:bg-slate-800 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    title="Cetak lembar SPK Antrean untuk ditempel di hasil print"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Slip SPK</span>
                  </button>

                  <button
                    onClick={() => setNotificationOrder(selectedOrder)}
                    className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    title="Kirim Notifikasi WhatsApp"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Kirim WA</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 flex-wrap">
                <button
                  onClick={() => {
                    const qNo = selectedOrder.queueNumber;
                    setSelectedOrder(null);
                    onTrackOrderInCustomerView(qNo);
                  }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Lihat Tampilan Siswa</span>
                </button>

                {selectedOrder.status === 'MENUNGGU_PEMBAYARAN' && (
                  <button
                    onClick={() => handleConfirmCash(selectedOrder.orderId)}
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Banknote className="w-3.5 h-3.5" />
                    <span>Terima Pembayaran Tunai</span>
                  </button>
                )}

                {selectedOrder.status === 'MENUNGGU_ANTREAN' && (
                  <button
                    onClick={() => handleStatusChange(selectedOrder.orderId, 'SEDANG_DICETAK')}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Mulai Cetak</span>
                  </button>
                )}

                {selectedOrder.status === 'SEDANG_DICETAK' && (
                  <button
                    onClick={() => handleStatusChange(selectedOrder.orderId, 'SIAP_DIAMBIL')}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Pesanan Selesai</span>
                  </button>
                )}

                {selectedOrder.status === 'SIAP_DIAMBIL' && (
                  <button
                    onClick={() => handleStatusChange(selectedOrder.orderId, 'SELESAI_DIAMBIL')}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Sudah Diambil</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Simulated notification popup triggered when status is updated to Siap Diambil */}
      <WhatsAppNotificationModal
        isOpen={!!notificationOrder}
        onClose={() => setNotificationOrder(null)}
        order={notificationOrder}
      />

      {/* Weekly Recap to Google Spreadsheet Modal */}
      <WeeklyRecapSheetsModal
        isOpen={isRecapModalOpen}
        onClose={() => setIsRecapModalOpen(false)}
        orders={orders}
      />

      {/* Modal Buka Antrean Hari Baru (Mulai SP-001) */}
      {isDailyResetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-xs">
                  <SunMedium className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">Buka Antrean Hari Baru</h3>
                  <p className="text-xs text-slate-500">Reset nomor antrean ke SP-001 & Segarkan antrean harian</p>
                </div>
              </div>
              <button
                onClick={() => setIsDailyResetModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {resetFeedbackMsg ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-start gap-2.5">
                <CheckCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{resetFeedbackMsg}</span>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-xs">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Rekapan Harian & Google Sheets 100% AMAN (Tidak Dihapus)</span>
                  </div>
                  <p className="text-[11px] text-emerald-800/90 leading-relaxed">
                    Seluruh riwayat transaksi masa lalu ({orders.length} pesanan), omzet lunas, dan data poin siswa <strong>tetap tersimpan rapi</strong> dan dapat diekspor kapan saja ke Google Spreadsheet.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                  <div className="text-xs font-extrabold text-slate-800 flex items-center justify-between">
                    <span>Ringkasan Perubahan:</span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-bold">
                      Mulai SP-001
                    </span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                    <li>Nomor antrean pesanan baru berikutnya direset ke <strong className="text-slate-900 font-mono font-bold">SP-001</strong>.</li>
                    <li>Daftar antrean hari ini disegarkan untuk menerima pelanggan baru.</li>
                    <li>Rekapan per hari (Senin - Minggu) dan riwayat spreadsheet tetap utuh.</li>
                  </ul>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsDailyResetModalOpen(false)}
                    className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleDailyResetQueue}
                    className="flex-2 py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-95 text-white text-xs font-extrabold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <SunMedium className="w-4 h-4 text-amber-100" />
                    <span>Konfirmasi Buka Hari Baru (Mulai SP-001)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reset Database / Demo Data Modal */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">Kelola & Reset Data</h3>
                  <p className="text-xs text-slate-500">Pilih opsi reset data antrean & pelanggan</p>
                </div>
              </div>
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {resetFeedbackMsg ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{resetFeedbackMsg}</span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                  <div className="text-xs font-black text-slate-800 flex items-center justify-between">
                    <span>Status Data Saat Ini:</span>
                    <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[11px] font-mono">
                      {orders.length} Pesanan
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Total riwayat pelanggan: {customerPoints.length} orang • Antrean hari ini: {orders.filter(o => {
                      const d = new Date(o.createdAt);
                      const t = new Date();
                      return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
                    }).length}
                  </p>
                </div>

                {/* Option 1: Kosongkan Total (0 Pelanggan) */}
                <button
                  onClick={handleClearAllOrders}
                  className="w-full p-4 bg-rose-50 hover:bg-rose-100/80 border-2 border-rose-200 hover:border-rose-400 rounded-2xl text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Trash2 className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-rose-950 group-hover:text-rose-700 flex items-center gap-1.5">
                        <span>Kosongkan Semua Data (0 Pelanggan)</span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-200 text-rose-900">Bersih</span>
                      </div>
                      <p className="text-[11px] text-rose-700/80 leading-relaxed">
                        Hapus seluruh pesanan dan pelanggan. Sistem akan mulai dari 0, dan nomor antrean baru otomatis mulai dari <strong className="font-bold">SP-001</strong>.
                      </p>
                    </div>
                  </div>
                </button>

                {/* Option 2: Muat Data Sampel Demo */}
                <button
                  onClick={handleLoadDemoData}
                  className="w-full p-4 bg-blue-50 hover:bg-blue-100/80 border-2 border-blue-200 hover:border-blue-400 rounded-2xl text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Play className="w-4 h-4 fill-white" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xs font-black text-blue-950 group-hover:text-blue-700 flex items-center gap-1.5">
                        <span>Muat Ulang Data Simulasi Demo</span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-200 text-blue-900">Demo</span>
                      </div>
                      <p className="text-[11px] text-blue-700/80 leading-relaxed">
                        Isi kembali data pesanan sampel (multi-hari dan multi-minggu) untuk tujuan demo presentasi dan pengujian spreadsheet.
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            )}

            <div className="pt-1 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pengaturan Kode Bayar & Barcode QRIS */}
      <QrisConfigModal
        isOpen={isQrisConfigOpen}
        onClose={() => setIsQrisConfigOpen(false)}
      />

      {/* Modal Ganti Password Petugas */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />

      {/* Modal PDF & Document Preview */}
      <PdfPreviewModal
        isOpen={!!previewOrder}
        onClose={() => setPreviewOrder(null)}
        file={null}
        fileName={previewOrder?.fileName || 'Dokumen_Siswa.pdf'}
        fileDataUrl={previewOrder?.fileData}
        totalPages={previewOrder?.totalPages || previewOrder?.calculatedPages || 1}
        highlightedPages={previewOrder?.selectedPages}
      />
    </div>
  );
};
