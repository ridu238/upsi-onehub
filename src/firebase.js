import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: 'upsi-onehub-2026-9c2c3',
  appId: '1:982773289678:web:613f9fa62c4c887b36769f',
  storageBucket: 'upsi-onehub-2026-9c2c3.firebasestorage.app',
  apiKey: 'AIzaSyCPTQ9LlFWlEs1jihonZR9o0Eh4UWesIMY',
  authDomain: 'upsi-onehub-2026-9c2c3.firebaseapp.com',
  messagingSenderId: '982773289678',
  measurementId: 'G-2DQCJSRPPE',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
