import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User } from 'firebase/auth';
import { app } from './firebase';

export type GoogleUser = User;

export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Request Google Sheets scope for reading and writing order data
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.setCustomParameters({
  prompt: 'select_account',
});

let isSigningIn = false;
let cachedAccessToken: string | null = null;
let currentUser: User | null = null;

export const EVENT_GOOGLE_AUTH_CHANGED = 'satset_google_auth_changed';

/**
 * Initialize auth listener to monitor Google Sign-in state
 */
export function initGoogleAuth(
  onAuthSuccess?: (user: User, token: string | null) => void,
  onAuthFailure?: () => void
): () => void {
  return onAuthStateChanged(auth, async (user: User | null) => {
    currentUser = user;
    if (user) {
      if (onAuthSuccess) {
        onAuthSuccess(user, cachedAccessToken);
      }
      window.dispatchEvent(new CustomEvent(EVENT_GOOGLE_AUTH_CHANGED, {
        detail: { user, hasToken: !!cachedAccessToken }
      }));
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) {
        onAuthFailure();
      }
      window.dispatchEvent(new CustomEvent(EVENT_GOOGLE_AUTH_CHANGED, {
        detail: { user: null, hasToken: false }
      }));
    }
  });
}

/**
 * Trigger Google Sign-In popup with Google Sheets scope
 */
export async function googleSignIn(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan token akses Google Sheets dari login Google.');
    }

    cachedAccessToken = credential.accessToken;
    currentUser = result.user;

    window.dispatchEvent(new CustomEvent(EVENT_GOOGLE_AUTH_CHANGED, {
      detail: { user: result.user, hasToken: true }
    }));

    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Google sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
}

/**
 * Retrieve current cached Google Access Token in memory
 */
export function getAccessToken(): string | null {
  return cachedAccessToken;
}

/**
 * Check if user is currently signed in to Google with access token
 */
export function isGoogleSignedIn(): boolean {
  return !!currentUser && !!cachedAccessToken;
}

/**
 * Get current Google User
 */
export function getCurrentGoogleUser(): User | null {
  return currentUser || auth.currentUser;
}

/**
 * Sign out from Google Auth and clear in-memory token
 */
export async function googleSignOut(): Promise<void> {
  await signOut(auth);
  cachedAccessToken = null;
  currentUser = null;
  window.dispatchEvent(new CustomEvent(EVENT_GOOGLE_AUTH_CHANGED, {
    detail: { user: null, hasToken: false }
  }));
}
