// app/lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, browserLocalPersistence } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyBEh-kUGRPgnebB2p1YZ9P-BiMKiLrn81s",
  authDomain: "test-e5549.firebaseapp.com",
  databaseURL: "https://test-e5549-default-rtdb.firebaseio.com",
  projectId: "test-e5549",
  storageBucket: "test-e5549.firebasestorage.app",
  messagingSenderId: "159519925692",
  appId: "1:159519925692:web:8551ac24ff6572628937b9",
  measurementId: "G-KNS0V7JVRX"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: browserLocalPersistence,
});

const db = getDatabase(app);

export { app, auth, db };
