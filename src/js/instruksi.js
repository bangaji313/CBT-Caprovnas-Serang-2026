// ============================================================
//  instruksi.js  —  Halaman Instruksi Ujian (instruksi.html)
//  Guard auth + tampilkan nama + tombol mulai
// ============================================================

import { auth }             from './firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

// ── TEMA ──────────────────────────────────────────────────────
(function applyTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  else document.documentElement.removeAttribute('data-theme');
})();

// ── PROTEKSI HALAMAN ─────────────────────────────────────────
// Jika user belum login, kembalikan ke halaman login.
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = 'index.html';
  }
});

// ── SAPAAN NAMA PESERTA ───────────────────────────────────────
const namaPeserta = localStorage.getItem('namaPeserta');
const elGreeting  = document.getElementById('greeting');
if (elGreeting && namaPeserta) {
  elGreeting.textContent = `Halo, ${namaPeserta}! 👋`;
}

// ── TOMBOL MULAI UJIAN ────────────────────────────────────────
const elBtnMulai = document.getElementById('btn-mulai');
if (elBtnMulai) {
  elBtnMulai.addEventListener('click', () => {
    window.location.href = 'dashboard.html';
  });
}
