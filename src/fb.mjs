// The only file that talks to Firebase.
import { initializeApp } from 'firebase/app';
import { initializeAuth, browserLocalPersistence, browserPopupRedirectResolver, indexedDBLocalPersistence, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, deleteUser, reauthenticateWithPopup } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore/lite';
let auth, db;
const google = () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
const row = u => doc(db, 'studentProgress', u);
export const start = (cfg, cb) => { const app = initializeApp(cfg); auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver }); db = getFirestore(app); onAuthStateChanged(auth, cb); };
export const login = () => signInWithPopup(auth, google());
export const logout = () => signOut(auth);
export const read = async u => { const s = await getDoc(row(u)); return s.exists() && s.data().english ? JSON.parse(s.data().english) : null; };
export const write = (u, d) => setDoc(row(u), { english: JSON.stringify(d), updatedAt: new Date().toISOString() }, { merge: true });
export const erase = async () => { const u = auth.currentUser; await reauthenticateWithPopup(u, google()); await deleteDoc(row(u.uid)); await deleteUser(u); };
