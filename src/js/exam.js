// ============================================================
//  exam.js  —  Logika Ujian  (Halaman: dashboard.html)
//  Vanilla JS — tidak ada framework/library eksternal
// ============================================================

import { dataSoal } from '../data/soal.js';
import { auth }     from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

// ── PROTEKSI HALAMAN: tendang ke login jika belum auth ────────
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = 'index.html';
  }
});

// ── TEMA: terapkan preferensi tersimpan ───────────────────────
(function applyTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  // Update icon tombol setelah DOM siap
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = saved === 'dark' ? '\u2600\ufe0f' : '\ud83c\udf19';
  });
})();

// ── STATE ────────────────────────────────────────────────────
let currentIndex    = 0;
let jawabanPeserta  = new Array(40).fill(null);   // null = belum dijawab
let ditandai        = new Array(40).fill(false);  // flag/tandai soal
let soalSalah       = [];                         // nomor soal yang salah (1-based)
let sisaWaktu       = 3600;                       // 60 menit dalam detik
let timerInterval   = null;
let ujianSelesai    = false;

// ── ELEMENT REFS ─────────────────────────────────────────────
const elTimer          = document.getElementById('timer');
const elTimerBox       = document.getElementById('timer-box');
const elQuestionNumber = document.getElementById('question-number');
const elQuestionText   = document.getElementById('question-text');
const elOptionList     = document.getElementById('option-list');
const elNavGrid        = document.getElementById('nav-grid');
const elKategoriBadge  = document.getElementById('kategori-badge');
const elBtnPrev        = document.getElementById('btn-prev');
const elBtnNext        = document.getElementById('btn-next');
const elBtnFlag        = document.getElementById('btn-flag');
const elBtnKumpulkan   = document.getElementById('btn-kumpulkan');
const elBtnSubmitFooter= document.getElementById('btn-submit-footer');
const elModal          = document.getElementById('modal-kumpulkan');
const elModalUnanswered= document.getElementById('modal-unanswered');
const elModalFlagged   = document.getElementById('modal-flagged-info');
const elBtnModalCancel = document.getElementById('btn-modal-cancel');
const elBtnModalConfirm= document.getElementById('modal-confirm') || document.getElementById('btn-modal-confirm');
const elProgressFill   = document.getElementById('progress-fill');
const elProgressLabel  = document.getElementById('progress-label');
const elSummaryTIU     = document.getElementById('summary-tiu');
const elSummaryTWK     = document.getElementById('summary-twk');
const elNavToggle      = document.getElementById('nav-toggle');
const elNavPanelBody   = document.getElementById('nav-panel-body');

// ── HURUF PILIHAN ─────────────────────────────────────────────
const HURUF = ['A', 'B', 'C', 'D'];

// ── RENDER SOAL ───────────────────────────────────────────────
/**
 * Tampilkan soal pada index tertentu ke layar.
 * Menggunakan innerHTML agar SVG dan HTML entity di data
 * di-parse browser sebagai elemen nyata (bukan teks mentah).
 */
function renderSoal(index) {
  const soal = dataSoal[index];
  if (!soal) return;

  currentIndex = index;

  // ── Header badge kategori
  elKategoriBadge.textContent = soal.kategori;
  elKategoriBadge.dataset.kat = soal.kategori;

  // ── Nomor soal
  elQuestionNumber.textContent = `Soal ${index + 1} dari ${dataSoal.length}`;

  // ── Teks pertanyaan (innerHTML wajib agar <svg> & HTML entity render)
  elQuestionText.innerHTML = soal.pertanyaan;

  // ── Pilihan ganda
  elOptionList.innerHTML = '';
  soal.opsi.forEach((teksOpsi, i) => {
    const isSelected = jawabanPeserta[index] === i;

    const div = document.createElement('div');
    div.className = 'option-item' + (isSelected ? ' option-item--selected' : '');
    div.dataset.idx = i;

    // innerHTML agar SVG di dalam opsi (soal 8, 10, 17) ikut ter-render
    div.innerHTML = `
      <span class="option-key">${HURUF[i]}</span>
      <span class="option-text">${teksOpsi}</span>
    `;

    div.addEventListener('click', () => pilihJawaban(i));
    elOptionList.appendChild(div);
  });

  // ── State tombol navigasi
  elBtnPrev.disabled = index === 0;
  elBtnNext.disabled = index === dataSoal.length - 1;

  // ── State tombol Tandai
  elBtnFlag.classList.toggle('is-flagged', ditandai[index]);
  elBtnFlag.textContent = ditandai[index] ? '⚑ Ditandai' : '⚑ Tandai';

  // ── Update grid nomor
  updateNavGrid();
}

// ── PILIH JAWABAN ─────────────────────────────────────────────
function pilihJawaban(opsiIndex) {
  if (ujianSelesai) return;

  // Pastikan tersimpan sebagai integer murni
  jawabanPeserta[currentIndex] = parseInt(opsiIndex, 10);

  // Update visual opsi — toggle class tanpa re-render penuh
  const items = elOptionList.querySelectorAll('.option-item');
  items.forEach((el, i) => {
    el.classList.toggle('option-item--selected', i === opsiIndex);
  });

  updateNavGrid();
  updateProgress();
}

// ── UPDATE GRID NAVIGASI ──────────────────────────────────────
function updateNavGrid() {
  elNavGrid.innerHTML = '';

  dataSoal.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = i + 1;
    btn.className = 'nav-num';
    btn.setAttribute('aria-label', `Soal ${i + 1}`);

    if (i === currentIndex)         btn.classList.add('nav-num--current');
    else if (ditandai[i])           btn.classList.add('nav-num--flagged');
    else if (jawabanPeserta[i] !== null) btn.classList.add('nav-num--answered');

    btn.addEventListener('click', () => renderSoal(i));
    elNavGrid.appendChild(btn);
  });

  updateProgress();
  updateSummary();
}

// ── PROGRESS BAR & LABEL ──────────────────────────────────────
function updateProgress() {
  const dijawab = jawabanPeserta.filter(j => j !== null).length;
  const pct = (dijawab / dataSoal.length) * 100;
  elProgressFill.style.width = pct + '%';
  elProgressLabel.textContent = `${dijawab} / ${dataSoal.length} dijawab`;
}

// ── RINGKASAN PER KATEGORI ────────────────────────────────────
function updateSummary() {
  const tiuDijawab = jawabanPeserta.slice(0, 20).filter(j => j !== null).length;
  const twkDijawab = jawabanPeserta.slice(20, 40).filter(j => j !== null).length;
  elSummaryTIU.textContent = `${tiuDijawab}/20`;
  elSummaryTWK.textContent = `${twkDijawab}/20`;
}

// ── TANDAI SOAL ───────────────────────────────────────────────
function toggleTandai() {
  ditandai[currentIndex] = !ditandai[currentIndex];
  elBtnFlag.classList.toggle('is-flagged', ditandai[currentIndex]);
  elBtnFlag.textContent = ditandai[currentIndex] ? '⚑ Ditandai' : '⚑ Tandai';
  updateNavGrid();
}

// ── TIMER ─────────────────────────────────────────────────────
function formatWaktu(detik) {
  const m = Math.floor(detik / 60).toString().padStart(2, '0');
  const s = (detik % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function mulaiTimer() {
  elTimer.textContent = formatWaktu(sisaWaktu);

  timerInterval = setInterval(() => {
    sisaWaktu--;
    elTimer.textContent = formatWaktu(sisaWaktu);

    // Peringatan warna timer
    if (sisaWaktu <= 300 && sisaWaktu > 60) {
      elTimerBox.classList.add('is-warning');
      elTimerBox.classList.remove('is-danger');
    } else if (sisaWaktu <= 60) {
      elTimerBox.classList.remove('is-warning');
      elTimerBox.classList.add('is-danger');
    }

    if (sisaWaktu <= 0) {
      clearInterval(timerInterval);
      submitUjian(true); // otomatis, tanpa konfirmasi
    }
  }, 1000);
}

// ── SUBMIT / KUMPULKAN ────────────────────────────────────────
function bukaModal() {
  const belumDijawab = jawabanPeserta.filter(j => j === null).length;
  const jumlahDitandai = ditandai.filter(Boolean).length;

  elModalUnanswered.textContent = belumDijawab;
  elModalFlagged.textContent = jumlahDitandai > 0
    ? `Soal ditandai: ${jumlahDitandai}. `
    : '';

  elModal.hidden = false;
  document.getElementById('btn-modal-confirm').focus();
}

function tutupModal() {
  elModal.hidden = true;
}

function submitUjian(otomatis = false) {
  if (ujianSelesai) return;
  ujianSelesai = true;
  clearInterval(timerInterval);

  // ── Hitung skor dengan iterasi + pencocokan jawaban (strict integer ===)
  let skorTIU = 0, benarTIU = 0;
  let skorTWK = 0, benarTWK = 0;
  soalSalah = []; // reset sebelum hitung

  // TIU: soal indeks 0–19
  for (let i = 0; i < 20; i++) {
    if (jawabanPeserta[i] !== null && jawabanPeserta[i] === dataSoal[i].jawaban) {
      skorTIU += 5;
      benarTIU++;
    } else {
      soalSalah.push(i + 1); // nomor soal 1-based
    }
  }

  // TWK: soal indeks 20–39
  for (let i = 20; i < 40; i++) {
    if (jawabanPeserta[i] !== null && jawabanPeserta[i] === dataSoal[i].jawaban) {
      skorTWK += 5;
      benarTWK++;
    } else {
      soalSalah.push(i + 1); // nomor soal 1-based
    }
  }

  // Format waktu tempuh sebagai "MM:SS"
  const waktuPakai = 3600 - sisaWaktu;
  const mm = Math.floor(waktuPakai / 60).toString().padStart(2, '0');
  const ss = (waktuPakai % 60).toString().padStart(2, '0');
  const waktuStr = `${mm}:${ss}`;

  // ── Simpan ke localStorage sebagai satu objek JSON
  localStorage.setItem('hasilUjianCaprov', JSON.stringify({
    skorTIU,
    skorTWK,
    totalSkor: skorTIU + skorTWK,
    waktu: waktuStr,
    benarTIU,
    benarTWK,
    soalSalah
  }));

  // Simpan jawaban lengkap peserta untuk fitur Review Hasil
  localStorage.setItem('jawabanPesertaUtuh', JSON.stringify(jawabanPeserta));

  // ── Redirect ke halaman hasil
  window.location.href = 'hasil.html';
}

// ── EVENT LISTENERS ───────────────────────────────────────────
elBtnPrev.addEventListener('click', () => {
  if (currentIndex > 0) renderSoal(currentIndex - 1);
});

elBtnNext.addEventListener('click', () => {
  if (currentIndex < dataSoal.length - 1) renderSoal(currentIndex + 1);
});

elBtnFlag.addEventListener('click', toggleTandai);

// Kumpulkan Ujian → konfirmasi via SweetAlert2
function bukaKonfirmasiKumpulkan() {
  const belumDijawab   = jawabanPeserta.filter(j => j === null).length;
  const jumlahDitandai = ditandai.filter(Boolean).length;

  let htmlInfo = `<p>Soal belum dijawab: <strong>${belumDijawab}</strong></p>`;
  if (jumlahDitandai > 0) {
    htmlInfo += `<p>Soal ditandai: <strong>${jumlahDitandai}</strong></p>`;
  }

  Swal.fire({
    title: 'Kumpulkan Ujian?',
    html: htmlInfo,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#cc0000',
    cancelButtonColor: '#666',
    confirmButtonText: 'Ya, Kumpulkan',
    cancelButtonText: 'Kembali'
  }).then((result) => {
    if (result.isConfirmed) submitUjian();
  });
}

elBtnKumpulkan.addEventListener('click', bukaKonfirmasiKumpulkan);
elBtnSubmitFooter.addEventListener('click', bukaKonfirmasiKumpulkan);

// Tombol HTML modal asli (fallback jika masih ada di DOM)
elBtnModalCancel.addEventListener('click', tutupModal);
const elBtnModalConfirmEl = document.getElementById('btn-modal-confirm');
if (elBtnModalConfirmEl) {
  elBtnModalConfirmEl.addEventListener('click', () => {
    tutupModal();
    submitUjian();
  });
}

// Toggle panel navigasi di mobile
elNavToggle.addEventListener('click', () => {
  const isOpen = elNavPanelBody.classList.toggle('is-open');
  elNavToggle.setAttribute('aria-expanded', isOpen);
});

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
  // Sesuaikan icon dengan tema awal
  const initTheme = document.documentElement.getAttribute('data-theme');
  elThemeToggle.textContent = initTheme === 'dark' ? '\u2600\ufe0f' : '\ud83c\udf19';

  elThemeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
      elThemeToggle.textContent = '\ud83c\udf19';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      elThemeToggle.textContent = '\u2600\ufe0f';
    }
  });
}

// Keyboard navigasi kiri/kanan
document.addEventListener('keydown', (e) => {
  if (elModal && !elModal.hidden) return; // jangan gerak saat modal terbuka
  if (e.key === 'ArrowLeft'  && currentIndex > 0)                   renderSoal(currentIndex - 1);
  if (e.key === 'ArrowRight' && currentIndex < dataSoal.length - 1) renderSoal(currentIndex + 1);
  // Shortcut 1–4 untuk pilih opsi
  const num = parseInt(e.key);
  if (num >= 1 && num <= 4) pilihJawaban(num - 1);
});

// ── INISIALISASI ──────────────────────────────────────────────
renderSoal(0);
mulaiTimer();

