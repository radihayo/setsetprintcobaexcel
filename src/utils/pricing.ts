import { PaperSize, PaperType, PrintColor, PriceConfig, MixedColorConfig } from '../types';

export const DEFAULT_PRICE_CONFIG: PriceConfig = {
  rates: {
    HVS: {
      HITAM_PUTIH: 500,
      BERWARNA: 1000,
      FULL_WARNA: 2000,
    },
    BUFFALO: {
      HITAM_PUTIH: 1000,
      BERWARNA: 1500,
      FULL_WARNA: 2500,
    },
  },
  minimumCost: 500,
  currency: 'IDR',
  isPrototype: true,
};

const PRICE_STORAGE_KEY = 'satset_price_config_v2';

export function getPriceConfig(): PriceConfig {
  try {
    const saved = localStorage.getItem(PRICE_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.rates && parsed.rates.HVS && parsed.rates.BUFFALO) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return DEFAULT_PRICE_CONFIG;
}

export function savePriceConfig(config: PriceConfig): void {
  try {
    localStorage.setItem(PRICE_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export interface CostCalculationResult {
  unitPrice: number;
  totalCost: number;
  breakdown: string;
  mixedBreakdown?: {
    bwSubtotal: number;
    colorSubtotal: number;
    fullColorSubtotal: number;
    bwRate: number;
    colorRate: number;
    fullColorRate: number;
    totalPerCopy: number;
  };
}

export function calculateEstimatedCost(
  paperSize: PaperSize,
  paperType: PaperType,
  printColor: PrintColor,
  pagesToPrint: number,
  copies: number,
  mixedConfig?: MixedColorConfig,
  config: PriceConfig = getPriceConfig()
): CostCalculationResult {
  const paperTypeRates = config.rates[paperType] || config.rates.HVS;
  const safeCopies = Math.max(1, copies);
  const paperLabel = paperType === 'BUFFALO' ? 'Buffalo' : 'HVS';

  if (printColor === 'CAMPURAN' && mixedConfig) {
    const bwRate = paperTypeRates.HITAM_PUTIH;
    const colorRate = paperTypeRates.BERWARNA;
    const fullColorRate = paperTypeRates.FULL_WARNA;

    const bwCount = Math.max(0, mixedConfig.bwCount || 0);
    const colorCount = Math.max(0, mixedConfig.colorCount || 0);
    const fullColorCount = Math.max(0, mixedConfig.fullColorCount || 0);

    const bwSubtotal = bwCount * bwRate;
    const colorSubtotal = colorCount * colorRate;
    const fullColorSubtotal = fullColorCount * fullColorRate;
    const totalPerCopy = bwSubtotal + colorSubtotal + fullColorSubtotal;
    const totalCost = Math.max(config.minimumCost, totalPerCopy * safeCopies);

    const parts: string[] = [];
    if (bwCount > 0) parts.push(`${bwCount} hal B&W (Rp ${bwRate.toLocaleString('id-ID')})`);
    if (colorCount > 0) parts.push(`${colorCount} hal Berwarna (Rp ${colorRate.toLocaleString('id-ID')})`);
    if (fullColorCount > 0) parts.push(`${fullColorCount} hal Full Warna (Rp ${fullColorRate.toLocaleString('id-ID')})`);

    const detailText = parts.length > 0 ? parts.join(' + ') : '0 hal dipilih';
    const breakdown = `Campuran [${detailText}] × ${safeCopies} rangkap (${paperSize} ${paperLabel})`;

    return {
      unitPrice: totalPerCopy,
      totalCost,
      breakdown,
      mixedBreakdown: {
        bwSubtotal,
        colorSubtotal,
        fullColorSubtotal,
        bwRate,
        colorRate,
        fullColorRate,
        totalPerCopy,
      },
    };
  }

  // Uniform color calculation
  const uniformColorKey: 'HITAM_PUTIH' | 'BERWARNA' | 'FULL_WARNA' =
    printColor === 'CAMPURAN' ? 'HITAM_PUTIH' : printColor;
  const unitPrice = paperTypeRates[uniformColorKey] || 500;
  const safePages = Math.max(1, pagesToPrint);
  const totalSheets = safePages * safeCopies;
  const totalCost = Math.max(config.minimumCost, unitPrice * totalSheets);

  let colorLabel = 'Hitam Putih';
  if (printColor === 'BERWARNA') colorLabel = 'Berwarna';
  if (printColor === 'FULL_WARNA') colorLabel = 'Full Warna';

  const breakdown = `${safePages} hal × ${safeCopies} rangkap × Rp ${unitPrice.toLocaleString('id-ID')} (${paperSize} ${paperLabel}, ${colorLabel})`;

  return {
    unitPrice,
    totalCost,
    breakdown,
  };
}

export function getColorLabel(color: PrintColor): string {
  switch (color) {
    case 'HITAM_PUTIH':
      return 'Hitam Putih';
    case 'BERWARNA':
      return 'Berwarna';
    case 'FULL_WARNA':
      return 'Full Warna';
    case 'CAMPURAN':
      return 'Campuran Halaman';
    default:
      return 'Hitam Putih';
  }
}

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}
