// Firebase initialization for the frontend app
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyBxr6KZMAw-Kx09DvU-PcqOHy09bEdJBjo',
  authDomain: 'shop-7c1a6.firebaseapp.com',
  projectId: 'shop-7c1a6',
  storageBucket: 'shop-7c1a6.firebasestorage.app',
  messagingSenderId: '152285033281',
  appId: '1:152285033281:web:5a79b99fcf03fc631b27c0',
  measurementId: 'G-NE32G4C2LH'
};

const app = initializeApp(firebaseConfig);

// Initialize analytics only when window is available
try {
  if (typeof window !== 'undefined') {
    getAnalytics(app);
  }
} catch (err) {
  // ignore analytics errors in non-browser environments
}

export const db = getFirestore(app);
export const storage = getStorage(app);
