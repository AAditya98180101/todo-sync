import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA941ZM-m8GuRTQxWpUuipB6jIWG9916ss",
  authDomain: "todo-sync-cc66c.firebaseapp.com",
  projectId: "todo-sync-cc66c",
  storageBucket: "todo-sync-cc66c.firebasestorage.app",
  messagingSenderId: "455122145380",
  appId: "1:455122145380:web:185988b6464a2fcc268f71",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);