export type OrderStatus = 
  | 'MENUNGGU_PEMBAYARAN'
  | 'MENUNGGU_ANTREAN'
  | 'SEDANG_DICETAK'
  | 'SIAP_DIAMBIL'
  | 'SELESAI_DIAMBIL';

export type PaymentMethod = 'CASH' | 'QRIS';
export type PaymentStatus = 'UNPAID' | 'PAID';

export type PaperSize = 'A4' | 'F4' | 'A5';
export type PaperType = 'HVS' | 'BUFFALO';
export type PrintColor = 'HITAM_PUTIH' | 'BERWARNA' | 'FULL_WARNA' | 'CAMPURAN';
export type PageSelectionMode = 'ALL' | 'CUSTOM';

export interface MixedColorConfig {
  bwRange: string;
  bwCount: number;
  colorRange: string;
  colorCount: number;
  fullColorRange: string;
  fullColorCount: number;
}

export interface Order {
  orderId: string;
  queueNumber: string;
  customerName: string;
  className: string;
  studentCardNumber?: string;
  nikNumber?: string;
  whatsapp: string;
  fileName: string;
  fileSize: string;
  fileUrl?: string;
  fileData?: string; // Data URL for direct printing / downloading
  fileMimeType?: string;
  paperSize: PaperSize;
  paperType: PaperType;
  printColor: PrintColor;
  mixedColorConfig?: MixedColorConfig;
  totalPages: number;
  selectedPages: string;
  pageSelectionMode: PageSelectionMode;
  customPageRange?: string;
  calculatedPages: number;
  copies: number;
  estimatedCost: number;
  estimatedTime: number; // in minutes
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  pickedUpAt?: string;
}

export interface PriceConfig {
  rates: {
    HVS: {
      HITAM_PUTIH: number;
      BERWARNA: number;
      FULL_WARNA: number;
    };
    BUFFALO: {
      HITAM_PUTIH: number;
      BERWARNA: number;
      FULL_WARNA: number;
    };
  };
  minimumCost: number;
  currency: string;
  isPrototype: boolean;
}

export interface CustomerPoint {
  customerId: string;
  customerName: string;
  className?: string;
  whatsapp: string;
  totalTransaction: number;
  totalOrdersCount: number;
  points: number;
  targetPoints: number;
  rewardName: string;
  rewardStatus: 'PROGRESS' | 'ELIGIBLE' | 'REDEEMED';
  rewardRedeemedAt?: string;
  claimCode: string;
}

export interface RewardRedemption {
  id: string;
  customerName: string;
  className?: string;
  whatsapp: string;
  rewardName: string;
  pointsUsed: number;
  redeemedAt: string;
  petugasName: string;
  notes?: string;
}

export interface LoyaltyProgramConfig {
  pointsPerAmount: number; // e.g. Rp 15.000 = 1 Poin
  targetPoints: number;    // e.g. 10 Poin
  rewardName: string;      // e.g. 'Totebag Siswa Sustainability SMAN 19' / 'Free 5 Lembar Print HVS'
  rewardDescription: string;
  isActive: boolean;
}

export interface QrisConfig {
  merchantName: string;
  nmid: string;
  qrisString: string;
  useCustomImage: boolean;
  customImageUrl?: string;
  bankInfo?: string;
  instructions?: string;
  accountHolder?: string;
  updatedAt?: string;
}

export interface PetugasAuthConfig {
  pin: string;
  updatedAt?: string;
  lastChangedBy?: string;
}

export type ActiveTab = 'BERANDA' | 'PESAN_PRINT' | 'CEK_PESANAN' | 'CEK_POIN' | 'CARA_KERJA' | 'DASHBOARD_PETUGAS';

export type UserRole = 'NONE' | 'CUSTOMER' | 'PETUGAS';
