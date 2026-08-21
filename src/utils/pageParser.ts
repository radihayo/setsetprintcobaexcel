export interface PageParseResult {
  isValid: boolean;
  count: number;
  pages: number[];
  error?: string;
  formattedDisplay: string;
}

/**
 * Parses user input like "1-3,5,7-9" or "2, 4, 6"
 * and calculates the exact number of unique sorted pages.
 */
export function parsePageRange(input: string, maxPages?: number): PageParseResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      isValid: false,
      count: 0,
      pages: [],
      error: 'Masukkan nomor halaman yang ingin dicetak (contoh: 1-3,5,7-9)',
      formattedDisplay: '',
    };
  }

  // Check valid characters (digits, comma, dash, space)
  if (!/^[0-9,\-\s]+$/.test(trimmed)) {
    return {
      isValid: false,
      count: 0,
      pages: [],
      error: 'Format tidak valid. Hanya gunakan angka, tanda hubung (-), dan koma (,)',
      formattedDisplay: trimmed,
    };
  }

  const segments = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  if (segments.length === 0) {
    return {
      isValid: false,
      count: 0,
      pages: [],
      error: 'Format halaman tidak boleh kosong',
      formattedDisplay: trimmed,
    };
  }

  const pageSet = new Set<number>();

  for (const seg of segments) {
    if (seg.includes('-')) {
      const parts = seg.split('-');
      if (parts.length !== 2) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Format rentang "${seg}" tidak valid (contoh benar: 1-5)`,
          formattedDisplay: trimmed,
        };
      }

      const start = parseInt(parts[0].trim(), 10);
      const end = parseInt(parts[1].trim(), 10);

      if (isNaN(start) || isNaN(end)) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Rentang "${seg}" harus berupa angka`,
          formattedDisplay: trimmed,
        };
      }

      if (start <= 0 || end <= 0) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Nomor halaman pada rentang "${seg}" harus lebih dari 0`,
          formattedDisplay: trimmed,
        };
      }

      if (start > end) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Rentang terbalik "${seg}": halaman awal (${start}) tidak boleh lebih besar dari halaman akhir (${end})`,
          formattedDisplay: trimmed,
        };
      }

      if (maxPages && end > maxPages) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Halaman ${end} melebihi total halaman file (${maxPages} halaman)`,
          formattedDisplay: trimmed,
        };
      }

      // Cap large ranges to prevent browser memory issues (e.g. 1-100000)
      if (end - start > 500) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Rentang halaman terlalu besar (maksimal 500 halaman sekaligus)`,
          formattedDisplay: trimmed,
        };
      }

      for (let i = start; i <= end; i++) {
        pageSet.add(i);
      }
    } else {
      const pageNum = parseInt(seg, 10);
      if (isNaN(pageNum)) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Nomor halaman "${seg}" tidak valid`,
          formattedDisplay: trimmed,
        };
      }

      if (pageNum <= 0) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Nomor halaman ${pageNum} harus lebih besar dari 0`,
          formattedDisplay: trimmed,
        };
      }

      if (maxPages && pageNum > maxPages) {
        return {
          isValid: false,
          count: 0,
          pages: [],
          error: `Halaman ${pageNum} melebihi total halaman file (${maxPages} halaman)`,
          formattedDisplay: trimmed,
        };
      }

      pageSet.add(pageNum);
    }
  }

  const sortedPages = Array.from(pageSet).sort((a, b) => a - b);
  const count = sortedPages.length;

  if (count === 0) {
    return {
      isValid: false,
      count: 0,
      pages: [],
      error: 'Tidak ada halaman yang terdeteksi',
      formattedDisplay: trimmed,
    };
  }

  return {
    isValid: true,
    count,
    pages: sortedPages,
    formattedDisplay: `${trimmed} (${count} halaman)`,
  };
}

/**
 * Parses optional page range input (can be empty string which evaluates to 0 pages)
 */
export function parseOptionalPageRange(input: string, maxPages?: number): PageParseResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      isValid: true,
      count: 0,
      pages: [],
      formattedDisplay: '0 halaman',
    };
  }
  return parsePageRange(trimmed, maxPages);
}
