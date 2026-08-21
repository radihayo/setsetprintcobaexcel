import { QrisConfig, PetugasAuthConfig } from '../types';

const QRIS_STORAGE_KEY = 'satset_qris_config_v1';
const PETUGAS_AUTH_KEY = 'satset_petugas_auth_v1';
const EVENT_QRIS_UPDATED = 'satset_qris_updated';
const EVENT_AUTH_UPDATED = 'satset_petugas_auth_updated';

export const DEFAULT_QRIS_CONFIG: QrisConfig = {
  merchantName: 'KOPERASI SMAN 19 SURABAYA',
  nmid: 'ID1029384756',
  qrisString: '00020101021126580014ID.LINKAJA.WWW01189360091100216167875204581253033605802ID5926KOPERASI SMAN 19 SURABAYA6008SURABAYA61056011962070703A016304E6C1',
  useCustomImage: false,
  customImageUrl: '',
  bankInfo: 'QRIS All Payment (GoPay, OVO, Dana, ShopeePay, BCA, Mandiri, BRI, BNI)',
  instructions: 'Buka aplikasi e-Wallet atau Mobile Banking Anda, scan barcode QRIS di atas, dan pastikan nama penerima adalah Koperasi SMAN 19 Surabaya.',
  accountHolder: 'Koperasi Siswa Wira Usaha SMAN 19',
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_PETUGAS_PIN = '1234';

/**
 * Get the current QRIS payment configuration from storage
 */
export function getQrisConfig(): QrisConfig {
  try {
    const raw = localStorage.getItem(QRIS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(QRIS_STORAGE_KEY, JSON.stringify(DEFAULT_QRIS_CONFIG));
      return DEFAULT_QRIS_CONFIG;
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_QRIS_CONFIG,
      ...parsed,
    };
  } catch (err) {
    console.error('Failed to load QRIS config:', err);
    return DEFAULT_QRIS_CONFIG;
  }
}

/**
 * Save QRIS payment configuration and notify listeners
 */
export function saveQrisConfig(config: Partial<QrisConfig>): QrisConfig {
  const current = getQrisConfig();
  const updated: QrisConfig = {
    ...current,
    ...config,
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(QRIS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(EVENT_QRIS_UPDATED, { detail: updated }));
  } catch (err) {
    console.error('Failed to save QRIS config:', err);
  }

  return updated;
}

/**
 * Reset QRIS config to system defaults
 */
export function resetQrisConfig(): QrisConfig {
  try {
    localStorage.setItem(QRIS_STORAGE_KEY, JSON.stringify(DEFAULT_QRIS_CONFIG));
    window.dispatchEvent(new CustomEvent(EVENT_QRIS_UPDATED, { detail: DEFAULT_QRIS_CONFIG }));
  } catch (err) {
    console.error('Failed to reset QRIS config:', err);
  }
  return DEFAULT_QRIS_CONFIG;
}

/**
 * Subscribe to QRIS configuration changes
 */
export function subscribeToQrisConfig(callback: (config: QrisConfig) => void): () => void {
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<QrisConfig>;
    callback(customEvent.detail || getQrisConfig());
  };

  window.addEventListener(EVENT_QRIS_UPDATED, handler);
  window.addEventListener('storage', () => callback(getQrisConfig()));

  return () => {
    window.removeEventListener(EVENT_QRIS_UPDATED, handler);
  };
}

/**
 * Get Petugas authentication details
 */
export function getPetugasAuthConfig(): PetugasAuthConfig {
  try {
    const raw = localStorage.getItem(PETUGAS_AUTH_KEY);
    if (!raw) {
      const initial: PetugasAuthConfig = {
        pin: DEFAULT_PETUGAS_PIN,
        updatedAt: new Date().toISOString(),
        lastChangedBy: 'Default System',
      };
      localStorage.setItem(PETUGAS_AUTH_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load petugas auth config:', err);
    return { pin: DEFAULT_PETUGAS_PIN };
  }
}

/**
 * Get current Petugas PIN / Password
 */
export function getPetugasPin(): string {
  return getPetugasAuthConfig().pin || DEFAULT_PETUGAS_PIN;
}

/**
 * Verify whether entered PIN matches stored PIN (or fallback master admin)
 */
export function verifyPetugasPin(inputPin: string): boolean {
  const cleanInput = inputPin.trim();
  const currentPin = getPetugasPin().trim();
  
  if (cleanInput === currentPin) return true;
  // Allow default fallback 'admin' or '1234' for developer emergency access
  if (cleanInput === 'admin' || (currentPin === DEFAULT_PETUGAS_PIN && cleanInput === '1234')) {
    return true;
  }
  return false;
}

/**
 * Update Petugas PIN / Password
 */
export function updatePetugasPin(
  currentPin: string,
  newPin: string,
  petugasName = 'Petugas Koperasi'
): { success: boolean; error?: string } {
  if (!verifyPetugasPin(currentPin)) {
    return {
      success: false,
      error: 'Password / PIN lama salah. Silakan periksa kembali.',
    };
  }

  const cleanNew = newPin.trim();
  if (cleanNew.length < 4) {
    return {
      success: false,
      error: 'Password / PIN baru minimal 4 karakter / digit.',
    };
  }

  const updatedConfig: PetugasAuthConfig = {
    pin: cleanNew,
    updatedAt: new Date().toISOString(),
    lastChangedBy: petugasName,
  };

  try {
    localStorage.setItem(PETUGAS_AUTH_KEY, JSON.stringify(updatedConfig));
    window.dispatchEvent(new CustomEvent(EVENT_AUTH_UPDATED, { detail: updatedConfig }));
    return { success: true };
  } catch (err) {
    console.error('Failed to update petugas PIN:', err);
    return { success: false, error: 'Gagal menyimpan ke penyimpanan lokal.' };
  }
}

/**
 * Reset Petugas PIN to default '1234'
 */
export function resetPetugasPin(): boolean {
  const resetConfig: PetugasAuthConfig = {
    pin: DEFAULT_PETUGAS_PIN,
    updatedAt: new Date().toISOString(),
    lastChangedBy: 'Reset to Default (1234)',
  };

  try {
    localStorage.setItem(PETUGAS_AUTH_KEY, JSON.stringify(resetConfig));
    window.dispatchEvent(new CustomEvent(EVENT_AUTH_UPDATED, { detail: resetConfig }));
    return true;
  } catch (err) {
    console.error('Failed to reset PIN:', err);
    return false;
  }
}
