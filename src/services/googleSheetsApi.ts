import { Order } from '../types';
import { getColorLabel } from '../utils/pricing';

export const TARGET_SPREADSHEET_ID = '1eh2tSrgDISHrwM2-H9zSHYLjxfrCXRAfGb3aegW8a7c';
export const TARGET_SPREADSHEET_URL = 'https://docs.google.com/spreadsheets/d/1eh2tSrgDISHrwM2-H9zSHYLjxfrCXRAfGb3aegW8a7c/edit?gid=0#gid=0';

export const SHEET_HEADERS = [
  'ID Pesanan',
  'No. Antrean',
  'Tanggal',
  'Jam',
  'Nama Pemesan',
  'Kelas',
  'NIS / KTP',
  'WhatsApp',
  'Nama File',
  'Tipe Kertas',
  'Ukuran Kertas',
  'Pilihan Warna',
  'Total Hal',
  'Hal Dihitung',
  'Jumlah Copy',
  'Total Biaya (Rp)',
  'Metode Bayar',
  'Status Bayar',
  'Status Pesanan',
  'Catatan',
  'Waktu Dibuat',
  'Waktu Diperbarui',
];

/**
 * Convert Order object to spreadsheet row array
 */
export function orderToRow(order: Order): (string | number)[] {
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

  return [
    order.orderId,
    order.queueNumber,
    tanggal,
    jam,
    order.customerName,
    order.className || '-',
    order.studentCardNumber || order.nikNumber || '-',
    order.whatsapp || '-',
    order.fileName,
    order.paperType,
    order.paperSize,
    getColorLabel(order.printColor),
    order.totalPages,
    order.calculatedPages,
    order.copies,
    order.estimatedCost,
    order.paymentMethod,
    order.paymentStatus === 'PAID' ? 'LUNAS' : 'BELUM LUNAS',
    order.status,
    order.notes || '-',
    order.createdAt,
    order.updatedAt || new Date().toISOString(),
  ];
}

/**
 * Convert spreadsheet row array back to Order object
 */
export function rowToOrder(row: any[]): Order | null {
  if (!row || row.length < 5) return null;

  const orderId = String(row[0] || '').trim();
  const queueNumber = String(row[1] || '').trim();
  const customerName = String(row[4] || '').trim();

  if (!orderId || !queueNumber || !customerName) return null;

  const className = String(row[5] || '').trim();
  const idNumber = String(row[6] || '').trim();
  const whatsapp = String(row[7] || '').trim();
  const fileName = String(row[8] || 'dokumen.pdf').trim();
  const paperType = (row[9] || 'HVS') as any;
  const paperSize = (row[10] || 'A4') as any;
  const totalPages = parseInt(String(row[12] || '1'), 10) || 1;
  const calculatedPages = parseInt(String(row[13] || totalPages), 10) || totalPages;
  const copies = parseInt(String(row[14] || '1'), 10) || 1;
  const estimatedCost = parseInt(String(row[15] || '1000').replace(/\D/g, ''), 10) || 1000;
  const paymentMethod = String(row[16] || 'CASH').toUpperCase() === 'QRIS' ? 'QRIS' : 'CASH';
  const paymentStatusRaw = String(row[17] || '').toUpperCase();
  const paymentStatus = paymentStatusRaw.includes('LUNAS') || paymentStatusRaw === 'PAID' ? 'PAID' : 'UNPAID';
  const status = (row[18] || 'MENUNGGU_ANTREAN') as any;
  const notes = String(row[19] || '').trim();
  const createdAt = String(row[20] || new Date().toISOString());
  const updatedAt = String(row[21] || new Date().toISOString());

  return {
    orderId,
    queueNumber,
    customerName,
    className: className === '-' ? undefined : className,
    studentCardNumber: idNumber === '-' ? undefined : idNumber,
    whatsapp: whatsapp === '-' ? '' : whatsapp,
    fileName,
    fileSize: '1.5 MB',
    paperType,
    paperSize,
    printColor: 'BERWARNA',
    totalPages,
    selectedPages: `Semua Halaman (${calculatedPages} hal)`,
    pageSelectionMode: 'ALL',
    calculatedPages,
    copies,
    estimatedCost,
    estimatedTime: 10,
    status,
    paymentMethod,
    paymentStatus,
    paidAt: paymentStatus === 'PAID' ? updatedAt : undefined,
    notes: notes === '-' ? undefined : notes,
    createdAt,
    updatedAt,
  };
}

/**
 * Get spreadsheet details / check access
 */
export async function getSpreadsheetDetails(
  accessToken: string,
  spreadsheetId: string = TARGET_SPREADSHEET_ID
): Promise<{ title: string; sheets: string[] }> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=properties.title,sheets.properties.title`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gagal mengakses Google Spreadsheet (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  const sheets = (data.sheets || []).map((s: any) => s.properties.title);
  return {
    title: data.properties?.title || 'Spreadsheet SATSET PRINT',
    sheets,
  };
}

/**
 * Ensure header row exists on the target Google Sheet
 */
export async function ensureSheetHeaders(
  accessToken: string,
  spreadsheetId: string = TARGET_SPREADSHEET_ID,
  sheetName?: string
): Promise<void> {
  try {
    const targetRange = sheetName ? `'${sheetName}'!A1:V1` : 'A1:V1';
    // Check if first row is empty or already has headers
    const readUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${targetRange}`;
    const readRes = await fetch(readUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (readRes.ok) {
      const data = await readRes.json();
      if (data.values && data.values.length > 0 && data.values[0].length >= 5) {
        // Headers already present
        return;
      }
    }

    // Set header row
    const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${targetRange}?valueInputOption=USER_ENTERED`;
    await fetch(writeUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [SHEET_HEADERS],
      }),
    });
  } catch (err) {
    console.warn('ensureSheetHeaders warning:', err);
  }
}

/**
 * Append a single order to Google Sheets
 */
export async function appendOrderToSheet(
  accessToken: string,
  order: Order,
  spreadsheetId: string = TARGET_SPREADSHEET_ID,
  sheetName?: string
): Promise<{ success: boolean; message: string }> {
  try {
    await ensureSheetHeaders(accessToken, spreadsheetId, sheetName);

    const range = sheetName ? `'${sheetName}'!A:V` : 'A:V';
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
    
    const row = orderToRow(order);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [row],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google Sheets API Error (${response.status}): ${errText}`);
    }

    return {
      success: true,
      message: `Pesanan ${order.queueNumber} berhasil dicatat ke Google Sheets!`,
    };
  } catch (err: any) {
    console.error('appendOrderToSheet error:', err);
    throw err;
  }
}

/**
 * Fetch all orders stored in the Google Spreadsheet
 */
export async function fetchOrdersFromGoogleSheet(
  accessToken: string,
  spreadsheetId: string = TARGET_SPREADSHEET_ID,
  sheetName?: string
): Promise<Order[]> {
  try {
    const range = sheetName ? `'${sheetName}'!A2:V` : 'A2:V';
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`;
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gagal membaca dari Google Sheets (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const rows = data.values || [];
    const orders: Order[] = [];

    rows.forEach((r: any[]) => {
      const order = rowToOrder(r);
      if (order) {
        orders.push(order);
      }
    });

    // Sort newest first
    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return orders;
  } catch (err: any) {
    console.error('fetchOrdersFromGoogleSheet error:', err);
    throw err;
  }
}

/**
 * Update an existing order row or append if not found
 */
export async function updateOrderInGoogleSheet(
  accessToken: string,
  order: Order,
  spreadsheetId: string = TARGET_SPREADSHEET_ID,
  sheetName?: string
): Promise<{ success: boolean; message: string }> {
  try {
    const range = sheetName ? `'${sheetName}'!A:V` : 'A:V';
    const readUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`;
    
    const response = await fetch(readUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      // Fallback to append
      return appendOrderToSheet(accessToken, order, spreadsheetId, sheetName);
    }

    const data = await response.json();
    const rows: any[][] = data.values || [];
    
    // Find matching row (0-indexed in array -> 1-indexed in sheet)
    let targetRowIndex = -1;
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (r[0] === order.orderId || (r[1] && r[1] === order.queueNumber)) {
        targetRowIndex = i + 1; // Row number in sheet (1-based)
        break;
      }
    }

    if (targetRowIndex === -1) {
      // Not found in sheet, append new row
      return appendOrderToSheet(accessToken, order, spreadsheetId, sheetName);
    }

    // Update specific row
    const rowValues = orderToRow(order);
    const updateRange = sheetName ? `'${sheetName}'!A${targetRowIndex}:V${targetRowIndex}` : `A${targetRowIndex}:V${targetRowIndex}`;
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${updateRange}?valueInputOption=USER_ENTERED`;
    
    const updateRes = await fetch(updateUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [rowValues],
      }),
    });

    if (!updateRes.ok) {
      const errText = await updateRes.text();
      throw new Error(`Gagal update baris Google Sheets: ${errText}`);
    }

    return {
      success: true,
      message: `Status pesanan ${order.queueNumber} berhasil diperbarui di Google Sheets!`,
    };
  } catch (err: any) {
    console.error('updateOrderInGoogleSheet error:', err);
    throw err;
  }
}

/**
 * Bulk synchronize all orders to Google Sheets
 */
export async function syncAllOrdersToGoogleSheet(
  accessToken: string,
  orders: Order[],
  spreadsheetId: string = TARGET_SPREADSHEET_ID,
  sheetName?: string
): Promise<{ success: boolean; total: number; message: string }> {
  try {
    await ensureSheetHeaders(accessToken, spreadsheetId, sheetName);

    const rows = orders.map((o) => orderToRow(o));
    const targetRange = sheetName ? `'${sheetName}'!A2:V${rows.length + 1}` : `A2:V${rows.length + 1}`;
    
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${targetRange}?valueInputOption=USER_ENTERED`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rows,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Batch sync failed: ${errText}`);
    }

    return {
      success: true,
      total: orders.length,
      message: `Berhasil mengekspor ${orders.length} pesanan ke Google Sheets!`,
    };
  } catch (err: any) {
    console.error('syncAllOrdersToGoogleSheet error:', err);
    throw err;
  }
}
