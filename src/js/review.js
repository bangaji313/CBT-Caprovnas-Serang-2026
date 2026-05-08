// ============================================================
//  review.js  —  Review Hasil Ujian  (Halaman: review.html)
//  Menampilkan semua 40 soal beserta highlight jawaban
// ============================================================

import { dataSoal } from '../data/soal.js';

// ── TEMA ──────────────────────────────────────────────────────
(function applyTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  else document.documentElement.removeAttribute('data-theme');
})();

// ── AMBIL DATA DARI LOCALSTORAGE ─────────────────────────────
const raw = localStorage.getItem('jawabanPesertaUtuh');
if (!raw) {
  window.location.href = 'hasil.html';
}

const jawabanPeserta = JSON.parse(raw); // array 40 elemen (null atau integer)

// ── RENDER ────────────────────────────────────────────────────
const elContainer = document.getElementById('review-container');
elContainer.innerHTML = ''; // bersihkan pesan loading

const HURUF = ['A', 'B', 'C', 'D'];

dataSoal.forEach((soal, i) => {
  const card = document.createElement('div');
  card.className = 'review-card';

  // Nomor & kategori
  const nomorEl = document.createElement('div');
  nomorEl.className = 'review-card__number';
  nomorEl.textContent = `Soal ${i + 1} — ${soal.kategori}`;
  card.appendChild(nomorEl);

  // Teks pertanyaan (gunakan innerHTML agar SVG terrender)
  const questionEl = document.createElement('div');
  questionEl.className = 'review-card__question';
  questionEl.innerHTML = soal.pertanyaan;
  card.appendChild(questionEl);

  // Opsi pilihan
  const optionsEl = document.createElement('div');
  optionsEl.className = 'review-options';

  soal.opsi.forEach((opsiTeks, j) => {
    const opsiEl = document.createElement('div');
    opsiEl.className = 'review-opsi';

    // Tentukan kelas highlight
    const isBenar = j === soal.jawaban;
    const isSalah = j === jawabanPeserta[i] && j !== soal.jawaban;

    if (isBenar) {
      opsiEl.classList.add('opsi-benar');
    } else if (isSalah) {
      opsiEl.classList.add('opsi-salah');
    }

    // Huruf kunci
    const keyEl = document.createElement('span');
    keyEl.className = 'option-key';
    keyEl.textContent = HURUF[j] ?? String(j + 1);
    opsiEl.appendChild(keyEl);

    // Teks opsi (innerHTML untuk SVG)
    const textEl = document.createElement('span');
    textEl.className = 'option-text';
    textEl.innerHTML = opsiTeks;
    opsiEl.appendChild(textEl);

    // Tambahkan label kecil jika ini jawaban peserta
    if (j === jawabanPeserta[i]) {
      const badge = document.createElement('span');
      badge.style.cssText = 'margin-left:auto; font-size:.75rem; opacity:.8; white-space:nowrap;';
      badge.textContent = isBenar ? '✓ Jawaban Anda (Benar)' : '✗ Jawaban Anda';
      opsiEl.appendChild(badge);
    }

    optionsEl.appendChild(opsiEl);
  });

  // Jika peserta tidak menjawab soal ini
  if (jawabanPeserta[i] === null) {
    const skip = document.createElement('p');
    skip.style.cssText = 'font-size:.8rem; color:var(--gray-400); margin-top:.5rem;';
    skip.textContent = '⚠️ Soal ini tidak dijawab.';
    optionsEl.appendChild(skip);
  }

  card.appendChild(optionsEl);
  elContainer.appendChild(card);
});

// ── TOGGLE TEMA ───────────────────────────────────────────────
const elThemeToggle = document.getElementById('theme-toggle');
if (elThemeToggle) {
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
