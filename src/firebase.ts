import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, User } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, getDocs, deleteDoc, query, onSnapshot, writeBatch } from "firebase/firestore";

// Config values provisioned by the AI Studio environment
const firebaseConfig = {
  apiKey: "AIzaSyBagyMi9WJAI5UXOCvn6iQdM_Ep9MWFEs4",
  authDomain: "trans-coda-dwjrd.firebaseapp.com",
  projectId: "trans-coda-dwjrd",
  storageBucket: "trans-coda-dwjrd.firebasestorage.app",
  messagingSenderId: "872185634299",
  appId: "1:872185634299:web:978204da12fbd57966bf5e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Custom database ID is configured for isolation in AI Studio
export const db = getFirestore(app, "ai-studio-thelastminutelif-2bd9a8ed-1da8-406d-81d9-665e9fdd9318");

export { signInWithPopup, signOut, collection, doc, setDoc, getDocs, deleteDoc, query, onSnapshot, writeBatch };
export type { User };
