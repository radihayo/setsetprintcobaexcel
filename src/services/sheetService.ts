import { Order } from '../types';
import { getColorLabel } from '../utils/pricing';
import { getAccessToken, isGoogleSignedIn } from './googleAuth';
import { 
  TARGET_SPREADSHEET_ID, 
  TARGET_SPREADSHEET_URL, 
  appendOrderToSheet as appendOrderToSheetApi,
  updateOrderInGoogleSheet as updateOrderInSheetApi,
  fetchOrdersFromGoogleSheet as fetchOrdersFromSheetApi,
  syncAllOrdersToGoogleSheet as syncAllOrdersToSheetApi
} from './googleSheetsApi';

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  orderId?: string;
  queueNumber?: string;
  customerName?: string;
  action: 'CREATE' | 'STATUS_UPDATE' | 'PAYMENT' | 'BATCH' | 'TEST' | 'FETCH';
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  message: string;
  method?: 'GOOGLE_API' | 'WEBHOOK';
}

const STORAGE_WEBHOOK_URL_KEY = 'satset_google_sheet_webhook_url';
const STORAGE_AUTO_SYNC_KEY = 'satset_auto_sync_sheets_enabled';
const STORAGE_SYNC_LOGS_KEY = 'satset_sheet_sync_logs_v1';
export const EVENT_SHEET_SYNC_UPDATED = 'satset_sheet_sync_updated';

// Primary User-Specified Spreadsheet Link & ID
export const DEFAULT_SHEET_VIEW_URL = TARGET_SPREADSHEET_URL;
export const CURRENT_SPREADSHEET_ID = TARGET_SPREADSHEET_ID;

export function getGoogleSheetWebhookUrl(): string {
  try {
    return localStorage.getItem(STORAGE_WEBHOOK_URL_KEY) || '';
  } catch {
    return '';
  }
}

export function setGoogleSheetWebhookUrl(url: string): void {
  try {
    localStorage.setItem(STORAGE_WEBHOOK_URL_KEY, url.trim());
    window.dispatchEvent(new CustomEvent(EVENT_SHEET_SYNC_UPDATED));
  } catch (err) {
    console.error('Failed to save webhook URL:', err);
  }
}

export function isAutoSyncEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_AUTO_SYNC_KEY);
    if (raw === null) return true; // Default auto-sync is ENABLED
    return raw === 'true';
  } catch {
    return true;
  }
}

export function setAutoSyncEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_AUTO_SYNC_KEY, String(enabled));
    window.dispatchEvent(new CustomEvent(EVENT_SHEET_SYNC_UPDATED));
  } catch (err) {
    console.error('Failed to save auto sync state:', err);
  }
}

export function getSyncLogs(): SyncLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_SYNC_LOGS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function addSyncLog(entry: Omit<SyncLogEntry, 'id' | 'timestamp'>): void {
  try {
    const current = getSyncLogs();
    const newEntry: SyncLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    // Keep max 50 recent logs
    const updated = [newEntry, ...current].slice(0, 50);
    localStorage.setItem(STORAGE_SYNC_LOGS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(EVENT_SHEET_SYNC_UPDATED));
  } catch (err) {
    console.error('Failed to add sync log:', err);
  }
}

export function clearSyncLogs(): void {
  try {
    localStorage.removeItem(STORAGE_SYNC_LOGS_KEY);
    window.dispatchEvent(new CustomEvent(EVENT_SHEET_SYNC_UPDATED));
  } catch (err) {
    console.error('Failed to clear sync logs:', err);
  }
}

export function formatOrderForSheet(order: Order, actionType: string = 'CREATE') {
  const d = new Date(order.createdAt);
  const tanggal = d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const jam = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return {
    action: actionType,
    orderId: order.orderId,
    queueNumber: order.queueNumber,
    tanggal,
    jam,
    timestamp: order.createdAt,
    customerName: order.customerName,
    className: order.className || '-',
    studentCardNumber: order.studentCardNumber || order.nikNumber || '-',
    whatsapp: order.whatsapp || '-',
    fileName: order.fileName,
    paperType: order.paperType,
    paperSize: order.paperSize,
    printColor: getColorLabel(order.printColor),
    totalPages: order.totalPages,
    calculatedPages: order.calculatedPages,
    copies: order.copies,
    estimatedCost: order.estimatedCost,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus === 'PAID' ? 'LUNAS' : 'BELUM LUNAS',
    orderStatus: order.status,
    notes: order.notes || '-',
  };
}

/**
 * Send order to Google Sheet (Prefers direct Google Sheets REST API if token available, else uses Webhook)
 */
export async function sendOrderToGoogleSheet(
  order: Order,
  actionType: 'CREATE' | 'STATUS_UPDATE' | 'PAYMENT' = 'CREATE'
): Promise<{ success: boolean; message: string }> {
  const accessToken = getAccessToken();

  // 1. If Google OAuth token is available, use official Google Sheets API v4 directly
  if (accessToken) {
    try {
      if (actionType === 'STATUS_UPDATE' || actionType === 'PAYMENT') {
        await updateOrderInSheetApi(accessToken, order, TARGET_SPREADSHEET_ID);
      } else {
        await appendOrderToSheetApi(accessToken, order, TARGET_SPREADSHEET_ID);
      }

      addSyncLog({
        orderId: order.orderId,
        queueNumber: order.queueNumber,
        customerName: order.customerName,
        action: actionType,
        status: 'SUCCESS',
        method: 'GOOGLE_API',
        message: `Tersimpan langsung ke Google Spreadsheet (${order.queueNumber} - ${order.customerName})`,
      });

      return {
        success: true,
        message: `Data ${order.queueNumber} berhasil disimpan ke Google Sheets!`,
      };
    } catch (apiErr: any) {
      console.warn('Google Sheets API write failed, trying fallback:', apiErr);
      addSyncLog({
        orderId: order.orderId,
        queueNumber: order.queueNumber,
        customerName: order.customerName,
        action: actionType,
        status: 'FAILED',
        method: 'GOOGLE_API',
        message: `Gagal menyimpan via Google API: ${apiErr?.message || 'Error'}`,
      });
    }
  }

  // 2. Webhook Fallback if Webhook is configured
  const webhookUrl = getGoogleSheetWebhookUrl();
  if (webhookUrl) {
    const payload = formatOrderForSheet(order, actionType);
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      addSyncLog({
        orderId: order.orderId,
        queueNumber: order.queueNumber,
        customerName: order.customerName,
        action: actionType,
        status: 'SUCCESS',
        method: 'WEBHOOK',
        message: `Berhasil dikirim ke Google Sheets Webhook (${order.queueNumber})`,
      });

      return {
        success: true,
        message: `Data ${order.queueNumber} berhasil dikirim ke Google Sheets!`,
      };
    } catch (err: any) {
      addSyncLog({
        orderId: order.orderId,
        queueNumber: order.queueNumber,
        customerName: order.customerName,
        action: actionType,
        status: 'FAILED',
        method: 'WEBHOOK',
        message: `Gagal mengirim ke Webhook: ${err?.message || 'Error'}`,
      });
    }
  }

  // If not signed in and no webhook, log pending
  addSyncLog({
    orderId: order.orderId,
    queueNumber: order.queueNumber,
    customerName: order.customerName,
    action: actionType,
    status: 'PENDING',
    message: 'Tersimpan lokal di antrean. Login Google di dashboard Petugas untuk sinkronisasi otomatis.',
  });

  return {
    success: true,
    message: 'Tersimpan di antrean lokal. Siap disinkronkan ke Google Sheets.',
  };
}

/**
 * Fetch all orders directly from the Google Sheet
 */
export async function pullOrdersFromGoogleSheet(): Promise<{ success: boolean; orders: Order[]; message: string }> {
  const accessToken = getAccessToken();
  if (!accessToken) {
    return {
      success: false,
      orders: [],
      message: 'Silakan Login dengan Akun Google terlebih dahulu untuk membaca Google Spreadsheet.',
    };
  }

  try {
    const orders = await fetchOrdersFromSheetApi(accessToken, TARGET_SPREADSHEET_ID);
    addSyncLog({
      action: 'FETCH',
      status: 'SUCCESS',
      method: 'GOOGLE_API',
      message: `Berhasil memuat ${orders.length} pesanan langsung dari Google Spreadsheet.`,
    });
    return {
      success: true,
      orders,
      message: `Berhasil mengambil ${orders.length} pesanan dari Google Sheets!`,
    };
  } catch (err: any) {
    addSyncLog({
      action: 'FETCH',
      status: 'FAILED',
      method: 'GOOGLE_API',
      message: `Gagal membaca Google Sheets: ${err?.message || 'Error'}`,
    });
    return {
      success: false,
      orders: [],
      message: `Gagal membaca data dari Google Sheets: ${err?.message || 'Izin ditolak atau format tidak sesuai'}`,
    };
  }
}

/**
 * Batch sync orders to Google Sheet
 */
export async function syncAllOrdersToGoogleSheet(
  orders: Order[],
  onProgress?: (current: number, total: number) => void
): Promise<{ success: boolean; totalSent: number; message: string }> {
  if (orders.length === 0) {
    return {
      success: true,
      totalSent: 0,
      message: 'Tidak ada data pesanan untuk disinkronkan.',
    };
  }

  const accessToken = getAccessToken();

  // Try Google Sheets API first
  if (accessToken) {
    try {
      const res = await syncAllOrdersToSheetApi(accessToken, orders, TARGET_SPREADSHEET_ID);
      addSyncLog({
        action: 'BATCH',
        status: 'SUCCESS',
        method: 'GOOGLE_API',
        message: `Sinkronisasi langsung Google API sukses: ${orders.length} data dikirim ke spreadsheet.`,
      });
      return {
        success: true,
        totalSent: orders.length,
        message: `Berhasil menyimpan ${orders.length} data pesanan ke Google Spreadsheet!`,
      };
    } catch (apiErr: any) {
      console.warn('Batch sync via API failed:', apiErr);
    }
  }

  // Webhook fallback
  const webhookUrl = getGoogleSheetWebhookUrl();
  if (webhookUrl) {
    const formattedItems = orders.map((o) => formatOrderForSheet(o, 'BATCH_SYNC'));
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'BATCH_SYNC',
          timestamp: new Date().toISOString(),
          totalItems: orders.length,
          orders: formattedItems,
        }),
      });

      addSyncLog({
        action: 'BATCH',
        status: 'SUCCESS',
        method: 'WEBHOOK',
        message: `Sinkronisasi Webhook berhasil: ${orders.length} pesanan dikirim.`,
      });

      return {
        success: true,
        totalSent: orders.length,
        message: `Berhasil mengirim ${orders.length} data rekapan ke Google Spreadsheet!`,
      };
    } catch (err: any) {
      addSyncLog({
        action: 'BATCH',
        status: 'FAILED',
        method: 'WEBHOOK',
        message: `Sinkronisasi massal gagal: ${err?.message || 'Error'}`,
      });
      return {
        success: false,
        totalSent: 0,
        message: `Gagal mengirim: ${err?.message || 'Koneksi gagal'}`,
      };
    }
  }

  return {
    success: false,
    totalSent: 0,
    message: 'Harap Login Google di Dashboard atau masukkan Webhook Google Sheets untuk sinkronisasi.',
  };
}

export async function testWebhookConnection(customUrl?: string): Promise<{ success: boolean; message: string }> {
  const targetUrl = (customUrl || getGoogleSheetWebhookUrl()).trim();
  if (!targetUrl) {
    return {
      success: false,
      message: 'URL Webhook Google Apps Script belum dimasukkan.',
    };
  }

  const testPayload = {
    action: 'TEST_CONNECTION',
    timestamp: new Date().toISOString(),
    queueNumber: 'SP-TEST',
    customerName: 'Uji Coba Sistem SATSET PRINT',
    className: 'Petugas / Admin',
    whatsapp: '081234567890',
    fileName: 'test_koneksi_spreadsheet.pdf',
    paperType: 'HVS',
    paperSize: 'A4',
    printColor: 'Berwarna',
    totalPages: 1,
    calculatedPages: 1,
    copies: 1,
    estimatedCost: 1000,
    paymentMethod: 'QRIS',
    paymentStatus: 'LUNAS',
    orderStatus: 'SELESAI_DIAMBIL',
    notes: 'Koneksi uji coba otomatis dari aplikasi',
  };

  try {
    await fetch(targetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPayload),
    });

    addSyncLog({
      action: 'TEST',
      status: 'SUCCESS',
      method: 'WEBHOOK',
      message: 'Uji coba pengiriman berhasil dikirim ke Google Sheets.',
    });

    return {
      success: true,
      message: 'Sinyal tes berhasil dikirim ke Google Sheets!',
    };
  } catch (err: any) {
    addSyncLog({
      action: 'TEST',
      status: 'FAILED',
      method: 'WEBHOOK',
      message: `Uji coba gagal: ${err?.message || 'Network error'}`,
    });

    return {
      success: false,
      message: `Gagal mengirim sinyal tes: ${err?.message || 'Periksa URL Webhook'}`,
    };
  }
}
