// ============================================================
//  rekap.js  —  Halaman Leaderboard  (rekap-nilai.html)
//  PIN gate + real-time onSnapshot leaderboard
// ============================================================

import { db }                                     from './firebase-config.js';
import { collection, query, orderBy, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// ── Konstanta ─────────────────────────────────────────────────
const PIN_BENAR = '090526';

// ── DOM References ────────────────────────────────────────────
const elPinSection   = document.getElementById('pin-section');
const elRekapSection = document.getElementById('rekap-section');
const elFormPin      = document.getElementById('form-pin');
const elInputPin     = document.getElementById('input-pin');
const elTbody        = document.getElementById('rekap-tbody');
const elJumlah       = document.getElementById('jumlah-peserta');
const elAvgTIU       = document.getElementById('avg-tiu');
const elAvgTWK       = document.getElementById('avg-twk');
const elAvgTotal     = document.getElementById('avg-total');
const elSearch       = document.getElementById('search-peserta');
const elBtnLogout    = document.getElementById('btn-logout-rekap');
const elBtnPDF       = document.getElementById('btn-download-pdf');

// ── Cache rows untuk fitur search ─────────────────────────────
let cachedRows = [];

// ── Cek sessionStorage — skip PIN jika sudah auth ─────────────
if (sessionStorage.getItem('isAuth') === 'true') {
  tampilkanRekap();
}

// ── Verifikasi PIN ─────────────────────────────────────────────
elFormPin.addEventListener('submit', (e) => {
  e.preventDefault();
  const inputVal = elInputPin.value.trim();
  if (inputVal === PIN_BENAR) {
    sessionStorage.setItem('isAuth', 'true');
    tampilkanRekap();
  } else {
    Swal.fire({
      icon:               'error',
      title:              'PIN Salah',
      text:               'PIN yang Anda masukkan tidak valid.',
      confirmButtonColor: '#cc0000',
      confirmButtonText:  'Coba Lagi',
    }).then(() => {
      elInputPin.value = '';
      elInputPin.focus();
    });
  }
});

// ── Tampilkan leaderboard, sembunyikan PIN gate ────────────────
function tampilkanRekap() {
  elPinSection.style.display   = 'none';
  elRekapSection.style.display = '';
  loadRealtimeData();
}

// ── Real-time Firestore listener ───────────────────────────────
function loadRealtimeData() {
  const q = query(
    collection(db, 'hasilUjian'),
    orderBy('totalSkor', 'desc')
  );

  onSnapshot(q, (snapshot) => {
    cachedRows = [];
    snapshot.forEach((doc) => cachedRows.push(doc.data()));
    renderTabel(cachedRows);
  }, (err) => {
    console.error('Firestore onSnapshot error:', err);
    Swal.fire('Gagal Memuat', 'Terjadi kesalahan saat mengambil data dari server.', 'error');
  });
}

// ── Medal icons untuk 3 besar ─────────────────────────────────
const MEDALS = ['🥇', '🥈', '🥉'];

// ── Render baris tabel ─────────────────────────────────────────
function renderTabel(rows) {
  elTbody.innerHTML = '';

  if (!rows || rows.length === 0) {
    elTbody.innerHTML = '<tr><td colspan="7" class="empty-cell">Belum ada data peserta.</td></tr>';
    elJumlah.textContent   = '0';
    elAvgTIU.textContent   = '—';
    elAvgTWK.textContent   = '—';
    elAvgTotal.textContent = '—';
    return;
  }

  let sumTIU = 0, sumTWK = 0, sumTotal = 0;

  rows.forEach((d, idx) => {
    const rank  = idx + 1;
    const medal = MEDALS[idx] ?? '';
    const tr    = document.createElement('tr');

    if (rank <= 3) tr.classList.add(`rank-${rank}`);

    tr.innerHTML =
      `<td class="col-no">${medal || rank}</td>` +
      `<td>${escHtml(d.nama              ?? '—')}</td>` +
      `<td>${escHtml(d.sekolah           ?? '—')}</td>` +
      `<td class="col-skor">${d.skorTIU  ?? '—'}</td>` +
      `<td class="col-skor">${d.skorTWK  ?? '—'}</td>` +
      `<td class="col-skor col-total">${d.totalSkor ?? '—'}</td>` +
      `<td class="col-waktu">${escHtml(d.waktuPengerjaan ?? '—')}</td>`;

    elTbody.appendChild(tr);

    sumTIU   += Number(d.skorTIU   ?? 0);
    sumTWK   += Number(d.skorTWK   ?? 0);
    sumTotal += Number(d.totalSkor ?? 0);
  });

  const n = rows.length;
  elJumlah.textContent   = n;
  elAvgTIU.textContent   = Math.round(sumTIU   / n);
  elAvgTWK.textContent   = Math.round(sumTWK   / n);
  elAvgTotal.textContent = Math.round(sumTotal / n);
}

// ── Sanitasi HTML untuk mencegah XSS ──────────────────────────
function escHtml(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;');
}

// ── Filter / Search ────────────────────────────────────────────
elSearch.addEventListener('input', () => {
  const kata = elSearch.value.trim().toLowerCase();
  if (!kata) { renderTabel(cachedRows); return; }
  const filtered = cachedRows.filter((d) =>
    (d.nama    ?? '').toLowerCase().includes(kata) ||
    (d.sekolah ?? '').toLowerCase().includes(kata)
  );
  renderTabel(filtered);
});

// ── Download PDF ─────────────────────────────────────────────
elBtnPDF.addEventListener('click', () => {
  // Elemen UI yang disembunyikan saat print
  const uiElements = [
    elBtnPDF,
    elBtnLogout,
    document.getElementById('search-peserta'),
  ].filter(Boolean);

  // Sembunyikan tombol dan input dari hasil PDF
  uiElements.forEach((el) => (el.style.display = 'none'));

  const opt = {
    margin:      0.4,
    filename:    'Leaderboard_TryOut_Caprovnas_Serang_2026.pdf',
    image:       { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF:       { unit: 'in', format: 'a4', orientation: 'landscape' },
  };

  html2pdf()
    .set(opt)
    .from(document.getElementById('rekap-section'))
    .save()
    .then(() => {
      // Tampilkan kembali elemen UI setelah PDF selesai diunduh
      uiElements.forEach((el) => (el.style.display = ''));
    })
    .catch(() => {
      uiElements.forEach((el) => (el.style.display = ''));
      Swal.fire('Gagal', 'Terjadi kesalahan saat membuat PDF.', 'error');
    });
});

// ── Logout Pelatih ─────────────────────────────────────────────
elBtnLogout.addEventListener('click', () => {
  Swal.fire({
    icon:               'question',
    title:              'Keluar dari Panel Pelatih?',
    text:               'Sesi akan diakhiri dan Anda akan dikembalikan ke halaman login.',
    showCancelButton:   true,
    confirmButtonColor: '#cc0000',
    cancelButtonColor:  '#555',
    confirmButtonText:  'Ya, Keluar',
    cancelButtonText:   'Batal',
  }).then((result) => {
    if (result.isConfirmed) {
      sessionStorage.removeItem('isAuth');
      window.location.href = 'index.html';
    }
  });
});
