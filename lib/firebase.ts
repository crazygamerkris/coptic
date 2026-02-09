
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

/**
 * FIREBASE CONFIGURATION:
 * This configuration connects the application to your Firebase project.
 */
const firebaseConfig = {
  apiKey: "AIzaSyDoDvdw7siPbNouJj_z1LLefFKeku5ZYYQ",
  authDomain: "coptic-bible-4dd90.firebaseapp.com",
  projectId: "coptic-bible-4dd90",
  storageBucket: "coptic-bible-4dd90.firebasestorage.app",
  messagingSenderId: "384242728166",
  appId: "1:384242728166:web:7f71ce465d78ac119b4f27",
  measurementId: "G-JJDG07FCK7"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
