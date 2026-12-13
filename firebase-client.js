/**
 * PDF Studio - Modular Firebase Auth & Firestore Client (CDN ESM)
 * Supports Google Sign-In, Email/Password Sign-In, Create Account,
 * Email Verification, Forgot Password Reset, and Firestore Sync.
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

let app = null;
let auth = null;
let db = null;
let googleProvider = null;
let currentUser = null;
let authReady = false;
const authListeners = new Set();

function notifyAuthListeners() {
  authListeners.forEach((cb) => {
    try {
      cb({ user: currentUser, authReady });
    } catch (e) {
      console.error(e);
    }
  });
}

function formatAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in or resetting your password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters with letters and numbers.';
    case 'auth/user-not-found':
      return 'No account found for this email address. You can create a new account instead.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please check your details or use Forgot Password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please reach out via Contact.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console. You can sign in with Google or continue as a guest.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups or use Email Sign-In.';
    case 'auth/network-request-failed':
      return 'Network error while connecting. Check your internet connection and try again.';
    default:
      return err?.message ? String(err.message).replace(/^Firebase:\s*/i, '') : 'Authentication could not be completed. You can continue using all tools as a guest.';
  }
}

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid ?? null,
      email: auth?.currentUser?.email ?? null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId ?? null,
      providerInfo:
        auth?.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function makeDocId(prefix) {
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${prefix}_${Date.now()}_${rand}`;
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

async function ensureUserProfile(user) {
  if (!db || !user || !user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        displayName: (user.displayName || 'PDF Studio User').slice(0, 120),
        email: (user.email || '').slice(0, 200),
        theme: currentTheme,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (user.photoURL) {
        payload.photoURL = user.photoURL.slice(0, 500);
      }
      await setDoc(ref, payload);
    } else {
      const data = snap.data();
      if (data && (data.theme === 'dark' || data.theme === 'light')) {
        if (typeof window.applyThemeFromCloud === 'function') {
          window.applyThemeFromCloud(data.theme);
        }
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

async function initFirebase() {
  try {
    const res = await fetch('/firebase-applet-config.json');
    if (!res.ok) throw new Error('Missing firebase-applet-config.json');
    const cfg = await res.json();
    app = initializeApp(cfg);
    auth = getAuth(app);
    db = getFirestore(app, cfg.firestoreDatabaseId);
    googleProvider = new GoogleAuthProvider();

    testConnection();

    onAuthStateChanged(auth, async (user) => {
      currentUser = user;
      authReady = true;
      if (user && user.emailVerified) {
        try {
          await ensureUserProfile(user);
        } catch (err) {
          console.warn('Profile sync skipped:', err.message);
        }
      }
      notifyAuthListeners();
    });
  } catch (err) {
    console.warn('Firebase init unavailable, running in local-only mode:', err.message);
    authReady = true;
    notifyAuthListeners();
  }
}

async function signInWithGoogle() {
  if (!auth || !googleProvider) {
    throw new Error('Authentication service is still initializing. Please try again.');
  }
  const result = await signInWithPopup(auth, googleProvider);
  if (result.user) {
    currentUser = result.user;
    if (result.user.emailVerified) {
      await ensureUserProfile(result.user);
    }
    notifyAuthListeners();
  }
  return result.user;
}

async function signUpWithEmail({ displayName, email, password }) {
  if (!auth) {
    throw new Error('Authentication service is still initializing. Please try again.');
  }
  const cleanEmail = String(email || '').trim();
  const cleanName = String(displayName || '').trim().slice(0, 120);
  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  if (cred.user && cleanName) {
    await updateProfile(cred.user, { displayName: cleanName });
  }
  let verificationSent = false;
  if (cred.user && !cred.user.emailVerified) {
    try {
      await sendEmailVerification(cred.user);
      verificationSent = true;
    } catch (e) {
      console.warn('Verification email could not be sent:', e.message);
    }
  }
  currentUser = auth.currentUser || cred.user;
  notifyAuthListeners();
  return { user: currentUser, verificationSent };
}

async function signInWithEmail({ email, password }) {
  if (!auth) {
    throw new Error('Authentication service is still initializing. Please try again.');
  }
  const cleanEmail = String(email || '').trim();
  const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
  currentUser = cred.user;
  if (cred.user && cred.user.emailVerified) {
    await ensureUserProfile(cred.user).catch(() => {});
  }
  notifyAuthListeners();
  return cred.user;
}

async function resetPassword(email) {
  if (!auth) {
    throw new Error('Authentication service is still initializing. Please try again.');
  }
  const cleanEmail = String(email || '').trim();
  if (!cleanEmail) throw new Error('Please enter your email address.');
  await sendPasswordResetEmail(auth, cleanEmail);
  return { sent: true, email: cleanEmail };
}

async function resendVerificationEmail() {
  if (!auth || !auth.currentUser) {
    throw new Error('You must be signed in to resend a verification email.');
  }
  await sendEmailVerification(auth.currentUser);
  return { sent: true };
}

async function refreshCurrentUser() {
  if (!auth || !auth.currentUser) return null;
  await auth.currentUser.reload();
  currentUser = auth.currentUser;
  if (currentUser && currentUser.emailVerified) {
    await ensureUserProfile(currentUser).catch(() => {});
  }
  notifyAuthListeners();
  return currentUser;
}

async function updateUserDisplayName(newName) {
  if (!auth || !auth.currentUser) {
    throw new Error('You must be signed in to update your profile.');
  }
  const cleanName = String(newName || '').trim().slice(0, 120);
  if (!cleanName) throw new Error('Display name cannot be empty.');
  await updateProfile(auth.currentUser, { displayName: cleanName });
  currentUser = auth.currentUser;
  if (db && currentUser.emailVerified) {
    const path = `users/${currentUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        displayName: cleanName,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
  notifyAuthListeners();
  return currentUser;
}

async function signOutUser() {
  if (!auth) return;
  await signOut(auth);
  currentUser = null;
  notifyAuthListeners();
}

async function updateUserTheme(theme) {
  if (!db || !currentUser || !currentUser.emailVerified) return;
  const safeTheme = theme === 'light' ? 'light' : 'dark';
  const path = `users/${currentUser.uid}`;
  try {
    await updateDoc(doc(db, 'users', currentUser.uid), {
      theme: safeTheme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function saveCloudHistory({ toolId, toolName, category, summary }) {
  if (!db || !currentUser || !currentUser.emailVerified) return null;
  const id = makeDocId('hist');
  const path = `users/${currentUser.uid}/history/${id}`;
  const cleanId = String(toolId || 'tool').replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 80) || 'tool';
  const cleanCat = String(category || 'general').replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 40) || 'general';
  const payload = {
    ownerId: currentUser.uid,
    toolId: cleanId,
    toolName: String(toolName || cleanId).slice(0, 120),
    category: cleanCat,
    summary: String(summary || '').slice(0, 300),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', currentUser.uid, 'history', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

async function loadCloudHistory() {
  if (!db || !currentUser || !currentUser.emailVerified) return [];
  const path = `users/${currentUser.uid}/history`;
  try {
    const q = query(
      collection(db, 'users', currentUser.uid, 'history'),
      where('ownerId', '==', currentUser.uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
      return {
        id: d.id,
        toolId: data.toolId,
        toolName: data.toolName,
        category: data.category,
        summary: data.summary || '',
        timestamp: ts,
        source: 'cloud',
      };
    });
    items.sort((a, b) => b.timestamp - a.timestamp);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function deleteCloudHistoryItem(id) {
  if (!db || !currentUser || !currentUser.emailVerified) return;
  const path = `users/${currentUser.uid}/history/${id}`;
  try {
    await deleteDoc(doc(db, 'users', currentUser.uid, 'history', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function clearCloudHistory() {
  if (!db || !currentUser || !currentUser.emailVerified) return;
  const items = await loadCloudHistory();
  await Promise.all(items.map((item) => deleteCloudHistoryItem(item.id)));
}

async function submitContactMessage({ name, email, organization, message }) {
  if (!db || !currentUser || !currentUser.emailVerified) {
    return { synced: false };
  }
  const id = makeDocId('msg');
  const path = `contactMessages/${id}`;
  const payload = {
    ownerId: currentUser.uid,
    name: String(name || '').trim().slice(0, 120),
    email: String(email || '').trim().slice(0, 200),
    message: String(message || '').trim().slice(0, 2000),
    status: 'open',
    createdAt: serverTimestamp(),
  };
  const org = String(organization || '').trim().slice(0, 150);
  if (org) {
    payload.organization = org;
  }
  try {
    await setDoc(doc(db, 'contactMessages', id), payload);
    return { synced: true, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

async function loadMyContactMessages() {
  if (!db || !currentUser || !currentUser.emailVerified) return [];
  const path = 'contactMessages';
  try {
    const q = query(
      collection(db, 'contactMessages'),
      where('ownerId', '==', currentUser.uid),
      limit(20)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        email: data.email,
        organization: data.organization || '',
        message: data.message,
        status: data.status || 'open',
        timestamp: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
      };
    });
    list.sort((a, b) => b.timestamp - a.timestamp);
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

window.PDFStudioFirebase = {
  OperationType,
  formatAuthError,
  onAuthChange(cb) {
    authListeners.add(cb);
    if (authReady) cb({ user: currentUser, authReady });
    return () => authListeners.delete(cb);
  },
  getState() {
    return { user: currentUser, authReady };
  },
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmail,
  resetPassword,
  resendVerificationEmail,
  refreshCurrentUser,
  updateUserDisplayName,
  signOutUser,
  updateUserTheme,
  saveCloudHistory,
  loadCloudHistory,
  deleteCloudHistoryItem,
  clearCloudHistory,
  submitContactMessage,
  loadMyContactMessages,
};

initFirebase();
