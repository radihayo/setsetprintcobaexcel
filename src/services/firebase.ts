import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  initializeFirestore, 
  getFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App instance safely for Authentication (Google OAuth sign-in)
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

function createFirestoreInstance() {
  const configWithDb = firebaseConfig as any;
  const dbId = configWithDb.firestoreDatabaseId || '(default)';
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    }, dbId);
  } catch (err) {
    try {
      return getFirestore(app, dbId);
    } catch {
      return getFirestore(app);
    }
  }
}

// Firestore instance (Google Sheets is the primary data store requested by user)
export const db = createFirestoreInstance();

export default db;

