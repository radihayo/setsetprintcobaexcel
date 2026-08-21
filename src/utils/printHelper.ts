import { Order } from '../types';
import { formatRupiah } from './pricing';
import { getColorLabel } from './pricing';

/**
 * Downloads the order's uploaded file or generates a downloadable file.
 */
export function downloadOrderFile(order: Order) {
  const safeCustomer = order.customerName.replace(/[^a-zA-Z0-9_-]/g, '_');
  const downloadName = `[${order.queueNumber}]_${safeCustomer}_${order.fileName}`;

  if (order.fileData) {
    const link = document.createElement('a');
    link.href = order.fileData;
    link.download = downloadName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  // Fallback if no binary was attached (e.g. sample mock order):
  // Generate a clean text document representation
  const content = `=====================================================
SATSET PRINT - DOKUMEN CETAK KOPERASI SMAN 19
=====================================================
Nomor Antrean   : ${order.queueNumber}
Nama Pemesan    : ${order.customerName}
Kelas / Kategori: ${order.className}
No. WhatsApp    : ${order.whatsapp}
Nama File Asli  : ${order.fileName} (${order.fileSize})

SPESIFIKASI CETAK:
- Ukuran Kertas : ${order.paperSize} (${order.paperType === 'BUFFALO' ? 'Kertas Buffalo' : 'Kertas HVS'})
- Warna Cetak   : ${getColorLabel(order.printColor)}
- Halaman       : ${order.selectedPages} (Total ${order.calculatedPages} halaman)
- Jumlah Rangkap: ${order.copies} rangkap
- Total Biaya   : ${formatRupiah(order.estimatedCost)}
- Metode Bayar  : ${order.paymentMethod} (${order.paymentStatus === 'PAID' ? 'Lunas' : 'Belum Bayar'})
- Catatan       : ${order.notes || '-'}
- Waktu Pesan   : ${new Date(order.createdAt).toLocaleString('id-ID')}

=====================================================
Dokumen ini siap diproses oleh Koperasi Siswa SMAN 19 Surabaya.
`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${downloadName}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Opens a print-ready window with the order job slip / SPK (Surat Perintah Kerja Cetak)
 * formatted for thermal or A4 printer.
 */
export function printOrderJobSlip(order: Order) {
  const printWindow = window.open('', '_blank', 'width=700,height=800');
  if (!printWindow) {
    alert('Pop-up terblokir oleh browser. Harap izinkan pop-up untuk mencetak dokumen.');
    return;
  }

  const printDate = new Date(order.createdAt).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Cetak SPK Antrean - ${order.queueNumber}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      margin: 0;
      padding: 24px;
      color: #0f172a;
      background: #ffffff;
    }
    .ticket-container {
      max-width: 480px;
      margin: 0 auto;
      border: 2px solid #0f172a;
      border-radius: 16px;
      padding: 24px;
    }
    .header {
      text-align: center;
      border-bottom: 2px dashed #94a3b8;
      padding-bottom: 16px;
      margin-bottom: 16px;
    }
    .header h1 {
      font-size: 22px;
      font-weight: 900;
      margin: 0;
      letter-spacing: -0.5px;
    }
    .header p {
      font-size: 11px;
      color: #64748b;
      margin: 4px 0 0 0;
    }
    .queue-box {
      background: #f1f5f9;
      border-radius: 12px;
      text-align: center;
      padding: 14px;
      margin-bottom: 16px;
    }
    .queue-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: #475569;
    }
    .queue-number {
      font-size: 38px;
      font-weight: 900;
      color: #0284c7;
      letter-spacing: 2px;
      margin: 4px 0;
      font-family: monospace;
    }
    .customer-name {
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
    }
    .customer-meta {
      font-size: 12px;
      color: #64748b;
    }
    .spec-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-bottom: 16px;
    }
    .spec-table td {
      padding: 6px 0;
      border-bottom: 1px solid #e2e8f0;
    }
    .spec-table td.label {
      color: #64748b;
      width: 40%;
    }
    .spec-table td.value {
      font-weight: 700;
      text-align: right;
      color: #0f172a;
    }
    .total-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #0284c7;
      color: #ffffff;
      padding: 12px 16px;
      border-radius: 10px;
      font-weight: 800;
      font-size: 14px;
    }
    .notes-box {
      margin-top: 14px;
      background: #fef3c7;
      border: 1px solid #fde68a;
      color: #92400e;
      padding: 10px;
      border-radius: 8px;
      font-size: 11px;
    }
    .footer {
      text-align: center;
      margin-top: 20px;
      font-size: 10px;
      color: #94a3b8;
      border-top: 1px dashed #cbd5e1;
      padding-top: 12px;
    }
    @media print {
      body { padding: 0; }
      .ticket-container { border: none; padding: 12px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="ticket-container">
    <div class="header">
      <h1>SATSET PRINT</h1>
      <p>Koperasi Siswa SMAN 19 Surabaya — Lembar Instruksi Cetak</p>
    </div>

    <div class="queue-box">
      <div class="queue-title">Nomor Antrean Cetak</div>
      <div class="queue-number">${order.queueNumber}</div>
      <div class="customer-name">${order.customerName}</div>
      <div class="customer-meta">${order.className} • WA: ${order.whatsapp}</div>
    </div>

    <table class="spec-table">
      <tr>
        <td class="label">Nama File:</td>
        <td class="value">${order.fileName}</td>
      </tr>
      <tr>
        <td class="label">Kertas & Jenis:</td>
        <td class="value">${order.paperSize} (${order.paperType === 'BUFFALO' ? 'Buffalo' : 'HVS'})</td>
      </tr>
      <tr>
        <td class="label">Kategori Warna:</td>
        <td class="value">${getColorLabel(order.printColor)}</td>
      </tr>
      <tr>
        <td class="label">Halaman Dicetak:</td>
        <td class="value">${order.selectedPages}</td>
      </tr>
      <tr>
        <td class="label">Jumlah Rangkap:</td>
        <td class="value">${order.copies} rangkap (Total: ${order.calculatedPages * order.copies} lembar)</td>
      </tr>
      <tr>
        <td class="label">Metode Pembayaran:</td>
        <td class="value">${order.paymentMethod} (${order.paymentStatus === 'PAID' ? 'LUNAS' : 'BELUM BAYAR'})</td>
      </tr>
      <tr>
        <td class="label">Waktu Pemesanan:</td>
        <td class="value">${printDate} WIB</td>
      </tr>
    </table>

    <div class="total-box">
      <span>TOTAL TAGIHAN:</span>
      <span>${formatRupiah(order.estimatedCost)}</span>
    </div>

    ${order.notes ? `<div class="notes-box"><strong>Catatan Pemesan:</strong> ${order.notes}</div>` : ''}

    <div class="footer">
      Tempelkan lembar ini pada dokumen hasil print untuk memudahkan pengambilan oleh siswa.
    </div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 300);
    };
  </script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

/**
 * Directly prints the customer's uploaded document (Image / PDF) or opens print view.
 */
export function printOrderDocument(order: Order) {
  if (!order.fileData) {
    // If no binary file, open job slip for print
    printOrderJobSlip(order);
    return;
  }

  // If image Data URL
  if (order.fileData.startsWith('data:image/')) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up terblokir. Harap izinkan pop-up browser.');
      return;
    }

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Print Dokumen - ${order.queueNumber} (${order.customerName})</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #ffffff;
    }
    .header-banner {
      width: 100%;
      background: #f8fafc;
      border-bottom: 1px solid #cbd5e1;
      padding: 10px 16px;
      font-family: sans-serif;
      font-size: 11px;
      color: #334155;
      display: flex;
      justify-content: space-between;
      box-sizing: border-box;
    }
    img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 0 auto;
    }
    @media print {
      .header-banner { display: none; }
      img { max-width: 100%; page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header-banner">
    <strong>SATSET PRINT | ${order.queueNumber} - ${order.customerName} (${order.className})</strong>
    <span>${order.paperSize} • ${getColorLabel(order.printColor)} • ${order.copies} Rangkap</span>
  </div>
  <img src="${order.fileData}" alt="Dokumen Print" />
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 400);
    };
  </script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    return;
  }

  // If PDF Data URL or other document:
  // Open in a new tab for native PDF viewer with print button or iframe
  const printWindow = window.open(order.fileData, '_blank');
  if (!printWindow) {
    downloadOrderFile(order);
  }
}
