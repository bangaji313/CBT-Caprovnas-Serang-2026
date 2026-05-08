// ============================================================
//  hasil.js  —  Tampilkan Hasil Ujian  (Halaman: hasil.html)
//  Vanilla JS — membaca data dari localStorage + kirim ke Firestore
// ============================================================

import { auth, db }                            from './firebase-config.js';
import { collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { onAuthStateChanged, signOut }         from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

// ── KIRIM NILAI KE FIRESTORE ──────────────────────────────────
/**
 * Mengirim satu dokumen ke collection "hasilUjian".
 * Hanya dipanggil sekali, sesegera data localStorage terbaca.
 * Gagal-diam (silent fail) agar UI tidak terganggu.
 */
async function kirimNilaiKeDatabase(skorObjek) {
  try {
    const user = auth.currentUser;
    await addDoc(collection(db, 'hasilUjian'), {
      nama:             localStorage.getItem('namaPeserta') || null,
      email:            user ? user.email : null,
      skorTIU:          skorObjek.skorTIU,
      skorTWK:          skorObjek.skorTWK,
      totalSkor:        skorObjek.totalSkor,
      waktuPengerjaan:  skorObjek.waktu,
      waktuSubmit:      serverTimestamp()
    });
  } catch (err) {
    // Tidak menampilkan error ke user — skor tetap tampil dari localStorage
    console.warn('Gagal mengirim nilai ke database:', err.message);
  }
}

// ── LOGOUT ───────────────────────────────────────────────────
const elBtnLogout = document.getElementById('btn-logout');
if (elBtnLogout) {
  elBtnLogout.addEventListener('click', () => {
    Swal.fire({
      title: 'Konfirmasi Keluar',
      text: 'Apakah Anda yakin ingin keluar dari sesi ini?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#cc0000',
      cancelButtonColor: '#666',
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal'
    }).then((result) => {
      if (result.isConfirmed) {
        signOut(auth)
          .then(() => {
            localStorage.clear();
            window.location.href = 'index.html';
          })
          .catch((err) => {
            Swal.fire('Gagal Logout', err.message, 'error');
          });
      }
    });
  });
}

// ── TOGGLE TEMA LIGHT/DARK ────────────────────────────────────
const elThemeToggle = document.getElementById('theme-toggle');
if (elThemeToggle) {
  // Sesuaikan icon dengan tema yang sudah diterapkan inline di <head>
  const initTheme = document.documentElement.getAttribute('data-theme');
  elThemeToggle.textContent = initTheme === 'dark' ? '☀️' : '🌙';

  elThemeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
      elThemeToggle.textContent = '🌙';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      elThemeToggle.textContent = '☀️';
    }
  });
}

// ── AMBIL DATA HASIL UJIAN ────────────────────────────────────
const raw = localStorage.getItem('hasilUjianCaprov');

if (!raw) {
  // Tidak ada data ujian — kembali ke halaman utama
  window.location.href = 'index.html';
} else {
  const data = JSON.parse(raw);

  // ── Nama peserta ──────────────────────────────────────────
  const namaPeserta = localStorage.getItem('namaPeserta') || '—';
  document.getElementById('nama-peserta').textContent = namaPeserta;

  // ── Isi skor ──────────────────────────────────────────────
  document.getElementById('skor-tiu').textContent   = data.skorTIU   ?? '—';
  document.getElementById('skor-twk').textContent   = data.skorTWK   ?? '—';
  document.getElementById('skor-total').textContent = data.totalSkor ?? '—';

  // ── Detail benar per kategori ──────────────────────────────
  if (data.benarTIU !== undefined) {
    document.getElementById('detail-tiu').textContent =
      `${data.benarTIU} benar dari 20 soal`;
  }
  if (data.benarTWK !== undefined) {
    document.getElementById('detail-twk').textContent =
      `${data.benarTWK} benar dari 20 soal`;
  }

  // ── Waktu tempuh ───────────────────────────────────────────
  document.getElementById('waktu-tempuh').textContent = data.waktu ?? '—';

  // ── Status kelulusan (Passing Grade: 185 dari 200) ───────────
  const elStatus = document.getElementById('hasil-status');
  if (data.totalSkor >= 185) {
    elStatus.textContent  = '✅ LULUS MEMENUHI NILAI MINIMUM';
    elStatus.className    = 'hasil-status is-lulus';
    elStatus.style.color  = '#28a745';
  } else {
    elStatus.textContent  = '❌ BELUM MEMENUHI NILAI MINIMUM';
    elStatus.className    = 'hasil-status is-gagal';
    elStatus.style.color  = '#E3000F';
  }

  // ── Icon & judul berdasarkan skor ─────────────────────────
  const elIcon  = document.getElementById('hasil-icon');
  const elTitle = document.getElementById('hasil-title');

  if (data.totalSkor >= 150) {
    elIcon.textContent  = '🏆';
    elTitle.textContent = 'Luar Biasa!';
  } else if (data.totalSkor >= 100) {
    elIcon.textContent  = '🎖️';
    elTitle.textContent = 'Selamat!';
  } else {
    elIcon.textContent  = '💪';
    elTitle.textContent = 'Tetap Semangat!';
  }

  // ── Tombol Review Hasil ──────────────────────────────────────
  const elBtnReview = document.getElementById('btn-review');
  if (elBtnReview) {
    elBtnReview.addEventListener('click', () => {
      window.location.href = 'review.html';
    });
  }

  // ── Kirim nilai ke Firestore (tunggu auth state tersedia) ─
  // Unsubscribe setelah dipanggil pertama kali agar listener
  // tidak aktif terus-menerus.
  const unsubscribeAuth = onAuthStateChanged(auth, () => {
    unsubscribeAuth();
    kirimNilaiKeDatabase(data);
  });
}
