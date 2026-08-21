import { Order, OrderStatus, CustomerPoint, PaymentMethod, PaymentStatus, RewardRedemption, LoyaltyProgramConfig } from '../types';
import { 
  sendOrderToGoogleSheet, 
  isAutoSyncEnabled, 
  pullOrdersFromGoogleSheet, 
  syncAllOrdersToGoogleSheet 
} from './sheetService';

const STORAGE_KEY = 'satset_print_orders_v3';
const REDEMPTIONS_STORAGE_KEY = 'satset_redemptions_v2';
const LOYALTY_CONFIG_KEY = 'satset_loyalty_config_v1';
export const EVENT_ORDERS_UPDATED = 'satset_orders_updated';
export const EVENT_LOYALTY_UPDATED = 'satset_loyalty_updated';

const DEFAULT_LOYALTY_CONFIG: LoyaltyProgramConfig = {
  pointsPerAmount: 15000,
  targetPoints: 10,
  rewardName: 'Totebag Sustainability SMAN 19 GRATIS',
  rewardDescription: 'Dapatkan 1 Totebag Eksklusif Koperasi Siswa SMAN 19 Surabaya atau Free Print 5 Lembar!',
  isActive: true,
};

const INITIAL_SAMPLE_REDEMPTIONS: RewardRedemption[] = [
  {
    id: 'rdm-001',
    customerName: 'Ahmad Fauzi',
    className: 'XII 1',
    whatsapp: '081234567890',
    rewardName: 'Totebag Sustainability SMAN 19',
    pointsUsed: 10,
    redeemedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    petugasName: 'Bu Endang (Koperasi)',
    notes: 'Klaim pertama periode semester genap',
  }
];

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

// Multi-day and multi-week historical sample orders so that previous spreadsheet recaps are already fully populated
const DAY_MS = 24 * 60 * 60 * 1000;
const nowTime = Date.now();

export const INITIAL_SAMPLE_ORDERS: Order[] = [
  // --- HARI INI (TODAY) ---
  {
    orderId: 'ord-today-001',
    queueNumber: 'SP-001',
    customerName: 'Ahmad Fauzi',
    className: 'XII 1',
    whatsapp: '081234567890',
    fileName: 'Laporan_Praktikum_Biologi_Bab4.pdf',
    fileSize: '2.4 MB',
    paperSize: 'A4',
    paperType: 'HVS',
    printColor: 'BERWARNA',
    totalPages: 12,
    selectedPages: 'Semua Halaman (12 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 12,
    copies: 1,
    estimatedCost: 12000,
    estimatedTime: 15,
    status: 'SIAP_DIAMBIL',
    paymentMethod: 'QRIS',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 45 * 60 * 1000).toISOString(),
    notes: 'Cover tolong jilid rapi jika ada',
    createdAt: new Date(nowTime - 45 * 60 * 1000).toISOString(),
    updatedAt: new Date(nowTime - 10 * 60 * 1000).toISOString(),
  },
  {
    orderId: 'ord-today-002',
    queueNumber: 'SP-002',
    customerName: 'Siti Rahmawati',
    className: 'XI 2',
    whatsapp: '085712345678',
    fileName: 'Cover_Makalah_Kelompok_3.docx',
    fileSize: '1.8 MB',
    paperSize: 'A4',
    paperType: 'BUFFALO',
    printColor: 'FULL_WARNA',
    totalPages: 2,
    selectedPages: 'Semua Halaman (2 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 2,
    copies: 3,
    estimatedCost: 15000,
    estimatedTime: 10,
    status: 'SEDANG_DICETAK',
    paymentMethod: 'CASH',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 20 * 60 * 1000).toISOString(),
    createdAt: new Date(nowTime - 25 * 60 * 1000).toISOString(),
    updatedAt: new Date(nowTime - 5 * 60 * 1000).toISOString(),
  },
  {
    orderId: 'ord-today-003',
    queueNumber: 'SP-003',
    customerName: 'Budi Santoso',
    className: 'X 3',
    whatsapp: '082198765432',
    fileName: 'Tugas_Matematika_Wajib.pdf',
    fileSize: '950 KB',
    paperSize: 'F4',
    paperType: 'HVS',
    printColor: 'HITAM_PUTIH',
    totalPages: 10,
    selectedPages: '1-6 (6 hal)',
    pageSelectionMode: 'CUSTOM',
    customPageRange: '1-6',
    calculatedPages: 6,
    copies: 1,
    estimatedCost: 3000,
    estimatedTime: 15,
    status: 'MENUNGGU_PEMBAYARAN',
    paymentMethod: 'CASH',
    paymentStatus: 'UNPAID',
    createdAt: new Date(nowTime - 12 * 60 * 1000).toISOString(),
    updatedAt: new Date(nowTime - 12 * 60 * 1000).toISOString(),
  },
  {
    orderId: 'ord-today-004',
    queueNumber: 'SP-004',
    customerName: 'Dra. Sri Wahyuni',
    className: 'Umum',
    whatsapp: '081399887766',
    fileName: 'Modul_Ajar_Semester_Genap.pdf',
    fileSize: '4.2 MB',
    paperSize: 'A4',
    paperType: 'HVS',
    printColor: 'CAMPURAN',
    mixedColorConfig: {
      bwRange: '2-20',
      bwCount: 19,
      colorRange: '',
      colorCount: 0,
      fullColorRange: '1',
      fullColorCount: 1,
    },
    totalPages: 20,
    selectedPages: 'Campuran [B&W: 2-20 (19 hal), Full: 1 (1 hal)] = Total 20 hal',
    pageSelectionMode: 'CUSTOM',
    calculatedPages: 20,
    copies: 2,
    estimatedCost: 23000,
    estimatedTime: 20,
    status: 'MENUNGGU_ANTREAN',
    paymentMethod: 'QRIS',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 8 * 60 * 1000).toISOString(),
    createdAt: new Date(nowTime - 8 * 60 * 1000).toISOString(),
    updatedAt: new Date(nowTime - 8 * 60 * 1000).toISOString(),
  },

  // --- KEMARIN (1 HARI LALU) ---
  {
    orderId: 'ord-prev1-001',
    queueNumber: 'SP-001',
    customerName: 'Nadia Putri',
    className: 'XI 1',
    whatsapp: '081299881122',
    fileName: 'Tugas_Presentasi_Sejarah.pdf',
    fileSize: '3.1 MB',
    paperSize: 'A4',
    paperType: 'HVS',
    printColor: 'BERWARNA',
    totalPages: 8,
    selectedPages: 'Semua Halaman (8 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 8,
    copies: 2,
    estimatedCost: 16000,
    estimatedTime: 12,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'QRIS',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 1 * DAY_MS - 2 * 3600 * 1000).toISOString(),
    createdAt: new Date(nowTime - 1 * DAY_MS - 3 * 3600 * 1000).toISOString(),
    updatedAt: new Date(nowTime - 1 * DAY_MS - 1 * 3600 * 1000).toISOString(),
  },
  {
    orderId: 'ord-prev1-002',
    queueNumber: 'SP-002',
    customerName: 'Reza Pratama',
    className: 'X 2',
    whatsapp: '085611223344',
    fileName: 'Makalah_Ekonomi_Bisnis.pdf',
    fileSize: '1.5 MB',
    paperSize: 'A4',
    paperType: 'HVS',
    printColor: 'HITAM_PUTIH',
    totalPages: 15,
    selectedPages: 'Semua Halaman (15 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 15,
    copies: 1,
    estimatedCost: 7500,
    estimatedTime: 10,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'CASH',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 1 * DAY_MS - 1 * 3600 * 1000).toISOString(),
    createdAt: new Date(nowTime - 1 * DAY_MS - 2 * 3600 * 1000).toISOString(),
    updatedAt: new Date(nowTime - 1 * DAY_MS).toISOString(),
  },
  {
    orderId: 'ord-prev1-003',
    queueNumber: 'SP-003',
    customerName: 'Dewi Lestari',
    className: 'XII 2',
    whatsapp: '087811992233',
    fileName: 'Proposal_Kewirausahaan_Kel5.docx',
    fileSize: '2.8 MB',
    paperSize: 'F4',
    paperType: 'HVS',
    printColor: 'BERWARNA',
    totalPages: 14,
    selectedPages: 'Semua Halaman (14 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 14,
    copies: 1,
    estimatedCost: 14000,
    estimatedTime: 15,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'QRIS',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 1 * DAY_MS).toISOString(),
    createdAt: new Date(nowTime - 1 * DAY_MS - 1 * 3600 * 1000).toISOString(),
    updatedAt: new Date(nowTime - 1 * DAY_MS).toISOString(),
  },

  // --- 2 HARI LALU ---
  {
    orderId: 'ord-prev2-001',
    queueNumber: 'SP-001',
    customerName: 'Muhammad Ilham',
    className: 'XII 3',
    whatsapp: '081388776655',
    fileName: 'Ujian_Praktik_Fisika.pdf',
    fileSize: '3.6 MB',
    paperSize: 'A4',
    paperType: 'HVS',
    printColor: 'HITAM_PUTIH',
    totalPages: 22,
    selectedPages: 'Semua Halaman (22 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 22,
    copies: 1,
    estimatedCost: 11000,
    estimatedTime: 20,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'QRIS',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 2 * DAY_MS).toISOString(),
    createdAt: new Date(nowTime - 2 * DAY_MS).toISOString(),
    updatedAt: new Date(nowTime - 2 * DAY_MS).toISOString(),
  },
  {
    orderId: 'ord-prev2-002',
    queueNumber: 'SP-002',
    customerName: 'Fitri Handayani',
    className: 'XI 4',
    whatsapp: '082233445566',
    fileName: 'Portofolio_Seni_Budaya.pdf',
    fileSize: '5.1 MB',
    paperSize: 'A4',
    paperType: 'BUFFALO',
    printColor: 'FULL_WARNA',
    totalPages: 4,
    selectedPages: 'Semua Halaman (4 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 4,
    copies: 2,
    estimatedCost: 20000,
    estimatedTime: 15,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'CASH',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 2 * DAY_MS).toISOString(),
    createdAt: new Date(nowTime - 2 * DAY_MS).toISOString(),
    updatedAt: new Date(nowTime - 2 * DAY_MS).toISOString(),
  },

  // --- 4 HARI LALU ---
  {
    orderId: 'ord-prev4-001',
    queueNumber: 'SP-001',
    customerName: 'Dimas Aditya',
    className: 'X 1',
    whatsapp: '081255667788',
    fileName: 'Tugas_Bahasa_Indonesia_Resensi.docx',
    fileSize: '1.2 MB',
    paperSize: 'A4',
    paperType: 'HVS',
    printColor: 'HITAM_PUTIH',
    totalPages: 6,
    selectedPages: 'Semua Halaman (6 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 6,
    copies: 1,
    estimatedCost: 3000,
    estimatedTime: 10,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'QRIS',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 4 * DAY_MS).toISOString(),
    createdAt: new Date(nowTime - 4 * DAY_MS).toISOString(),
    updatedAt: new Date(nowTime - 4 * DAY_MS).toISOString(),
  },

  // --- MINGGU LALU ---
  {
    orderId: 'ord-lastweek-001',
    queueNumber: 'SP-001',
    customerName: 'Ahmad Fauzi',
    className: 'XII 1',
    whatsapp: '081234567890',
    fileName: 'Latihan_Soal_UTBK_Matematika.pdf',
    fileSize: '4.8 MB',
    paperSize: 'A4',
    paperType: 'HVS',
    printColor: 'HITAM_PUTIH',
    totalPages: 30,
    selectedPages: 'Semua Halaman (30 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 30,
    copies: 1,
    estimatedCost: 15000,
    estimatedTime: 25,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'QRIS',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 8 * DAY_MS).toISOString(),
    createdAt: new Date(nowTime - 8 * DAY_MS).toISOString(),
    updatedAt: new Date(nowTime - 8 * DAY_MS).toISOString(),
  },
  {
    orderId: 'ord-lastweek-002',
    queueNumber: 'SP-002',
    customerName: 'Siti Rahmawati',
    className: 'XI 2',
    whatsapp: '085712345678',
    fileName: 'Jurnal_Kegiatan_Ekstrakurikuler.pdf',
    fileSize: '2.1 MB',
    paperSize: 'A4',
    paperType: 'HVS',
    printColor: 'BERWARNA',
    totalPages: 10,
    selectedPages: 'Semua Halaman (10 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 10,
    copies: 1,
    estimatedCost: 10000,
    estimatedTime: 15,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'CASH',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 9 * DAY_MS).toISOString(),
    createdAt: new Date(nowTime - 9 * DAY_MS).toISOString(),
    updatedAt: new Date(nowTime - 9 * DAY_MS).toISOString(),
  },
  {
    orderId: 'ord-lastweek-003',
    queueNumber: 'SP-003',
    customerName: 'Anisa Maharani',
    className: 'X 4',
    whatsapp: '089912345678',
    fileName: 'Lembar_Kerja_Kimia_Organik.pdf',
    fileSize: '1.9 MB',
    paperSize: 'F4',
    paperType: 'HVS',
    printColor: 'HITAM_PUTIH',
    totalPages: 8,
    selectedPages: 'Semua Halaman (8 hal)',
    pageSelectionMode: 'ALL',
    calculatedPages: 8,
    copies: 2,
    estimatedCost: 8000,
    estimatedTime: 10,
    status: 'SELESAI_DIAMBIL',
    paymentMethod: 'QRIS',
    paymentStatus: 'PAID',
    paidAt: new Date(nowTime - 10 * DAY_MS).toISOString(),
    createdAt: new Date(nowTime - 10 * DAY_MS).toISOString(),
    updatedAt: new Date(nowTime - 10 * DAY_MS).toISOString(),
  },
];

const DAILY_RESET_TIMESTAMP_KEY = 'satset_daily_reset_time_v1';

export function getDailyResetTime(): number {
  try {
    const raw = localStorage.getItem(DAILY_RESET_TIMESTAMP_KEY);
    if (!raw) return 0;
    return parseInt(raw, 10) || 0;
  } catch {
    return 0;
  }
}

export function getOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_ORDERS));
      return INITIAL_SAMPLE_ORDERS;
    }
    const parsed: Order[] = JSON.parse(raw);
    return parsed;
  } catch (err) {
    console.error('Failed to load orders from storage:', err);
    return INITIAL_SAMPLE_ORDERS;
  }
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    window.dispatchEvent(new CustomEvent(EVENT_ORDERS_UPDATED, { detail: orders }));
  } catch (err) {
    console.error('Failed to save orders to storage:', err);
  }
}

export function getOrderById(orderId: string): Order | undefined {
  const orders = getOrders();
  return orders.find((o) => o.orderId === orderId);
}

export function getOrderByQueueNumber(queueNumber: string): Order | undefined {
  const orders = getOrders();
  const normalized = queueNumber.trim().toUpperCase();
  return orders.find(
    (o) =>
      o.queueNumber.toUpperCase() === normalized ||
      o.queueNumber.toUpperCase().replace('-', '') === normalized.replace('-', '')
  );
}

export function getNextQueueNumber(): string {
  const orders = getOrders();
  const today = new Date();
  const resetTime = getDailyResetTime();
  const resetDate = new Date(resetTime);
  const isResetToday = resetTime > 0 && isSameDay(resetDate, today);

  let maxSeq = 0;

  for (const order of orders) {
    const orderDate = new Date(order.createdAt);
    if (isSameDay(orderDate, today)) {
      if (isResetToday && orderDate.getTime() < resetTime) {
        continue;
      }

      const match = order.queueNumber.match(/SP-(\d+)/i);
      if (match && match[1]) {
        const num = parseInt(match[1], 10);
        if (num > maxSeq) {
          maxSeq = num;
        }
      }
    }
  }

  const nextSeq = maxSeq + 1;
  return `SP-${String(nextSeq).padStart(3, '0')}`;
}

export function resetDailyQueue(): { success: boolean; nextQueue: string; totalOrdersPreserved: number } {
  const now = Date.now();
  try {
    localStorage.setItem(DAILY_RESET_TIMESTAMP_KEY, String(now));
  } catch (err) {
    console.error('Failed to set reset time:', err);
  }

  const allOrders = getOrders();
  saveOrders(allOrders);

  const nextQueue = getNextQueueNumber();
  return {
    success: true,
    nextQueue,
    totalOrdersPreserved: allOrders.length,
  };
}

export function getPendingOrdersCount(): number {
  const orders = getOrders();
  return orders.filter(
    (o) => o.status === 'MENUNGGU_PEMBAYARAN' || o.status === 'MENUNGGU_ANTREAN' || o.status === 'SEDANG_DICETAK'
  ).length;
}

export function createOrder(
  data: Omit<Order, 'orderId' | 'queueNumber' | 'createdAt' | 'updatedAt' | 'status' | 'paymentStatus'> & {
    paymentMethod: PaymentMethod;
  }
): Order {
  const orders = getOrders();
  const queueNumber = getNextQueueNumber();
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const now = new Date().toISOString();

  const isCash = data.paymentMethod === 'CASH';
  const initialStatus: OrderStatus = isCash ? 'MENUNGGU_PEMBAYARAN' : 'MENUNGGU_ANTREAN';
  const initialPaymentStatus: PaymentStatus = isCash ? 'UNPAID' : 'PAID';

  const newOrder: Order = {
    ...data,
    orderId,
    queueNumber,
    status: initialStatus,
    paymentMethod: data.paymentMethod,
    paymentStatus: initialPaymentStatus,
    paidAt: isCash ? undefined : now,
    createdAt: now,
    updatedAt: now,
  };

  const updatedOrders = [newOrder, ...orders];
  saveOrders(updatedOrders);

  // Auto-sync to Google Sheets in real-time if enabled
  if (isAutoSyncEnabled()) {
    sendOrderToGoogleSheet(newOrder, 'CREATE').catch((err) => {
      console.warn('Google Sheets auto-sync background error:', err);
    });
  }

  return newOrder;
}

export function confirmCashPayment(orderId: string): Order | undefined {
  const orders = getOrders();
  let targetOrder: Order | undefined;
  const now = new Date().toISOString();

  const updated = orders.map((order) => {
    if (order.orderId === orderId) {
      targetOrder = {
        ...order,
        paymentStatus: 'PAID',
        paidAt: now,
        status: order.status === 'MENUNGGU_PEMBAYARAN' ? 'MENUNGGU_ANTREAN' : order.status,
        updatedAt: now,
      };
      return targetOrder;
    }
    return order;
  });

  if (targetOrder) {
    saveOrders(updated);

    if (isAutoSyncEnabled()) {
      sendOrderToGoogleSheet(targetOrder, 'PAYMENT').catch((err) => {
        console.warn('Google Sheets auto-sync background error:', err);
      });
    }
  }
  return targetOrder;
}

export function updateOrderStatus(orderId: string, newStatus: OrderStatus): Order | undefined {
  const orders = getOrders();
  let targetOrder: Order | undefined;
  const now = new Date().toISOString();

  const updated = orders.map((order) => {
    if (order.orderId === orderId) {
      targetOrder = {
        ...order,
        status: newStatus,
        updatedAt: now,
        pickedUpAt: newStatus === 'SELESAI_DIAMBIL' ? now : order.pickedUpAt,
      };
      return targetOrder;
    }
    return order;
  });

  if (targetOrder) {
    saveOrders(updated);

    if (isAutoSyncEnabled()) {
      sendOrderToGoogleSheet(targetOrder, 'STATUS_UPDATE').catch((err) => {
        console.warn('Google Sheets auto-sync background error:', err);
      });
    }
  }
  return targetOrder;
}

/**
 * Pull latest orders from Google Sheet and merge with local orders
 */
export async function pullAndMergeOrdersFromGoogleSheet(): Promise<{ success: boolean; total: number; message: string }> {
  const res = await pullOrdersFromGoogleSheet();
  if (!res.success || !res.orders || res.orders.length === 0) {
    return {
      success: res.success,
      total: 0,
      message: res.message || 'Tidak ada data pesanan baru di Google Sheets.',
    };
  }

  const remoteOrders = res.orders;
  const localOrders = getOrders();
  const mergedMap = new Map<string, Order>();

  // Add local orders first
  localOrders.forEach((o) => {
    mergedMap.set(o.orderId, o);
  });

  // Overwrite/insert remote orders from Google Sheets
  remoteOrders.forEach((ro) => {
    mergedMap.set(ro.orderId, ro);
  });

  const mergedList = Array.from(mergedMap.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  saveOrders(mergedList);

  return {
    success: true,
    total: mergedList.length,
    message: `Berhasil menyinkronkan ${mergedList.length} pesanan dari Google Sheets!`,
  };
}

export function clearAllOrders(): Order[] {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    localStorage.setItem(REDEMPTIONS_STORAGE_KEY, JSON.stringify([]));
    localStorage.removeItem('satset_saved_student_name');
    localStorage.removeItem('satset_saved_student_class');
    localStorage.removeItem('satset_saved_student_card');
    localStorage.removeItem('satset_saved_student_nik');
    localStorage.removeItem('satset_saved_student_wa');
    localStorage.removeItem('satset_saved_user_type');
  } catch (err) {
    console.error('Failed to clear storage:', err);
  }
  window.dispatchEvent(new CustomEvent(EVENT_ORDERS_UPDATED, { detail: [] }));
  window.dispatchEvent(new CustomEvent(EVENT_LOYALTY_UPDATED, { detail: [] }));
  return [];
}

export function resetToSampleData(): Order[] {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_ORDERS));
    localStorage.setItem(REDEMPTIONS_STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_REDEMPTIONS));
  } catch (err) {
    console.error('Failed to save sample data:', err);
  }
  window.dispatchEvent(new CustomEvent(EVENT_ORDERS_UPDATED, { detail: INITIAL_SAMPLE_ORDERS }));
  window.dispatchEvent(new CustomEvent(EVENT_LOYALTY_UPDATED, { detail: INITIAL_SAMPLE_REDEMPTIONS }));
  return INITIAL_SAMPLE_ORDERS;
}

export function loadSampleData(): Order[] {
  return resetToSampleData();
}

export function getLoyaltyConfig(): LoyaltyProgramConfig {
  try {
    const raw = localStorage.getItem(LOYALTY_CONFIG_KEY);
    if (!raw) {
      localStorage.setItem(LOYALTY_CONFIG_KEY, JSON.stringify(DEFAULT_LOYALTY_CONFIG));
      return DEFAULT_LOYALTY_CONFIG;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load loyalty config:', err);
    return DEFAULT_LOYALTY_CONFIG;
  }
}

export function saveLoyaltyConfig(config: LoyaltyProgramConfig): void {
  try {
    localStorage.setItem(LOYALTY_CONFIG_KEY, JSON.stringify(config));
    window.dispatchEvent(new CustomEvent(EVENT_LOYALTY_UPDATED, { detail: config }));
  } catch (err) {
    console.error('Failed to save loyalty config:', err);
  }
}

export function getRedemptionHistory(): RewardRedemption[] {
  try {
    const raw = localStorage.getItem(REDEMPTIONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(REDEMPTIONS_STORAGE_KEY, JSON.stringify([]));
      return [];
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load redemptions:', err);
    return [];
  }
}

export function saveRedemptions(redemptions: RewardRedemption[]): void {
  try {
    localStorage.setItem(REDEMPTIONS_STORAGE_KEY, JSON.stringify(redemptions));
    window.dispatchEvent(new CustomEvent(EVENT_LOYALTY_UPDATED, { detail: redemptions }));
  } catch (err) {
    console.error('Failed to save redemptions:', err);
  }
}

export function generateClaimCode(whatsapp: string): string {
  const clean = whatsapp.replace(/\D/g, '').slice(-4) || '1919';
  return `SATSET-RW-${clean}`;
}

export function calculateCustomerPoints(
  whatsapp: string,
  customerName = 'Siswa',
  className = ''
): CustomerPoint {
  const config = getLoyaltyConfig();
  const orders = getOrders();
  const redemptions = getRedemptionHistory();
  const cleanPhone = whatsapp.replace(/\D/g, '');

  const userOrders = orders.filter((o) => {
    const oPhone = o.whatsapp.replace(/\D/g, '');
    return oPhone.length > 5 && (oPhone === cleanPhone || cleanPhone.endsWith(oPhone) || oPhone.endsWith(cleanPhone));
  });

  const validOrders = userOrders.filter((o) => o.paymentStatus === 'PAID' || o.status !== 'MENUNGGU_PEMBAYARAN');
  const totalTransaction = validOrders.reduce((sum, o) => sum + o.estimatedCost, 0);
  
  const rawPoints = Math.floor(totalTransaction / (config.pointsPerAmount || 15000));
  
  const studentRedemptions = redemptions.filter((r) => {
    const rPhone = r.whatsapp.replace(/\D/g, '');
    return rPhone.length > 5 && (rPhone === cleanPhone || cleanPhone.endsWith(rPhone) || rPhone.endsWith(cleanPhone));
  });

  const totalPointsRedeemed = studentRedemptions.reduce((sum, r) => sum + r.pointsUsed, 0);
  const activePoints = Math.max(0, rawPoints - totalPointsRedeemed);
  const lastRedemption = studentRedemptions[0];

  let rewardStatus: 'PROGRESS' | 'ELIGIBLE' | 'REDEEMED' = 'PROGRESS';
  if (activePoints >= config.targetPoints) {
    rewardStatus = 'ELIGIBLE';
  } else if (studentRedemptions.length > 0 && activePoints === 0) {
    rewardStatus = 'REDEEMED';
  }

  const finalName = userOrders[0]?.customerName || customerName;
  const finalClass = userOrders[0]?.className || className;

  return {
    customerId: cleanPhone || 'student-demo',
    customerName: finalName,
    className: finalClass,
    whatsapp,
    totalTransaction,
    totalOrdersCount: validOrders.length,
    points: activePoints,
    targetPoints: config.targetPoints,
    rewardName: config.rewardName,
    rewardStatus,
    rewardRedeemedAt: lastRedemption?.redeemedAt,
    claimCode: generateClaimCode(whatsapp),
  };
}

export function getAllCustomerPoints(): CustomerPoint[] {
  const orders = getOrders();
  const uniquePhones = new Map<string, { name: string; className: string }>();

  orders.forEach((o) => {
    const clean = o.whatsapp.replace(/\D/g, '');
    if (clean.length >= 6 && !uniquePhones.has(clean)) {
      uniquePhones.set(clean, {
        name: o.customerName,
        className: o.className || '',
      });
    }
  });

  const redemptions = getRedemptionHistory();
  redemptions.forEach((r) => {
    const clean = r.whatsapp.replace(/\D/g, '');
    if (clean.length >= 6 && !uniquePhones.has(clean)) {
      uniquePhones.set(clean, {
        name: r.customerName,
        className: r.className || 'Siswa',
      });
    }
  });

  const list: CustomerPoint[] = [];
  uniquePhones.forEach((data, phone) => {
    list.push(calculateCustomerPoints(phone, data.name, data.className));
  });

  return list.sort((a, b) => {
    if (a.rewardStatus === 'ELIGIBLE' && b.rewardStatus !== 'ELIGIBLE') return -1;
    if (b.rewardStatus === 'ELIGIBLE' && a.rewardStatus !== 'ELIGIBLE') return 1;
    return b.points - a.points;
  });
}

export function redeemCustomerReward(
  whatsapp: string,
  petugasName = 'Petugas Koperasi',
  notes = 'Penukaran reward di loket'
): { success: boolean; redemption?: RewardRedemption; error?: string } {
  const customerPoint = calculateCustomerPoints(whatsapp);
  const config = getLoyaltyConfig();

  if (customerPoint.points < config.targetPoints) {
    return {
      success: false,
      error: `Poin belum mencukupi. Saat ini: ${customerPoint.points}/${config.targetPoints} Poin`,
    };
  }

  const redemptions = getRedemptionHistory();
  const newRedemption: RewardRedemption = {
    id: `rdm-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    customerName: customerPoint.customerName,
    className: customerPoint.className,
    whatsapp,
    rewardName: config.rewardName,
    pointsUsed: config.targetPoints,
    redeemedAt: new Date().toISOString(),
    petugasName,
    notes,
  };

  const updatedRedemptions = [newRedemption, ...redemptions];
  saveRedemptions(updatedRedemptions);

  window.dispatchEvent(new CustomEvent(EVENT_LOYALTY_UPDATED, { detail: updatedRedemptions }));

  return {
    success: true,
    redemption: newRedemption,
  };
}

export function subscribeToLoyalty(callback: () => void): () => void {
  const handler = () => {
    callback();
  };

  window.addEventListener(EVENT_LOYALTY_UPDATED, handler);
  window.addEventListener(EVENT_ORDERS_UPDATED, handler);
  window.addEventListener('storage', handler);

  return () => {
    window.removeEventListener(EVENT_LOYALTY_UPDATED, handler);
    window.removeEventListener(EVENT_ORDERS_UPDATED, handler);
    window.removeEventListener('storage', handler);
  };
}

export function subscribeToOrders(callback: (orders: Order[]) => void): () => void {
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<Order[]>;
    callback(customEvent.detail || getOrders());
  };

  window.addEventListener(EVENT_ORDERS_UPDATED, handler);
  window.addEventListener('storage', () => callback(getOrders()));

  return () => {
    window.removeEventListener(EVENT_ORDERS_UPDATED, handler);
  };
}
