// ============================================================
//  firebase-config.js
//  Inisialisasi Firebase SDK v9 (modular) dari CDN
//  Ganti nilai string placeholder dengan kredensial proyek Anda
//  dari Firebase Console → Project Settings → Your apps
// ============================================================

import { initializeApp }    from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth }          from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore }     from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// ── Ganti seluruh nilai di bawah ini dengan konfigurasi proyek Anda ──
const firebaseConfig = {
  apiKey: "AIzaSyBoWYRrzDXshcgJyuNRix8Pg5Lt8qp0FxY",
  authDomain: "cbt-caprovnas-2026.firebaseapp.com",
  projectId: "cbt-caprovnas-2026",
  storageBucket: "cbt-caprovnas-2026.firebasestorage.app",
  messagingSenderId: "215230491205",
  appId: "1:215230491205:web:7b497453eb186cf6e8512c"
};

// Inisialisasi
const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

export { app, auth, db };
