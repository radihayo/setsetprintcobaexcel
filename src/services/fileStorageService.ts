// IndexedDB & Memory File Storage Service for SATSET PRINT
// Allows storing uploaded files (PDF, Word, Images up to 25MB) reliably in the browser

const DB_NAME = 'satset_print_file_db';
const STORE_NAME = 'order_files';
const DB_VERSION = 1;

// In-memory fallback map for instant session access
const memoryFileMap = new Map<string, { dataUrl: string; fileName: string; fileType: string; size: string }>();

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'orderId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveOrderFile(
  orderId: string,
  file: File
): Promise<{ dataUrl: string; fileName: string; fileType: string; size: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const fileInfo = {
        dataUrl,
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        size: formatBytes(file.size),
      };

      // Save to memory cache
      memoryFileMap.set(orderId, fileInfo);

      // Save to IndexedDB for persistent storage across reloads
      try {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put({
          orderId,
          ...fileInfo,
          updatedAt: new Date().toISOString(),
        });
        tx.oncomplete = () => resolve(fileInfo);
        tx.onerror = () => resolve(fileInfo); // fallback to memory even if IDB fails
      } catch (err) {
        console.warn('IndexedDB save failed, using memory fallback:', err);
        resolve(fileInfo);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function getOrderFile(orderId: string): Promise<{ dataUrl: string; fileName: string; fileType: string; size: string } | null> {
  // Check memory map first
  if (memoryFileMap.has(orderId)) {
    return memoryFileMap.get(orderId)!;
  }

  // Check IndexedDB
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(orderId);
      req.onsuccess = () => {
        if (req.result) {
          const { dataUrl, fileName, fileType, size } = req.result;
          const info = { dataUrl, fileName, fileType, size };
          memoryFileMap.set(orderId, info);
          resolve(info);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn('Failed to retrieve file from IndexedDB:', err);
    return null;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
