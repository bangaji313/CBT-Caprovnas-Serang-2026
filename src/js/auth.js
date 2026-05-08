// ============================================================
//  auth.js  —  Logika Login / Auth  (Halaman: index.html)
//  Modul ini menangani autentikasi peserta via Firebase Auth
// ============================================================

import { auth }                                                          from './firebase-config.js';
import { signInWithEmailAndPassword, onAuthStateChanged, updateProfile } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

// ── ELEMEN DOM ────────────────────────────────────────────────
const elForm      = document.getElementById('form-login');
const elEmail     = document.getElementById('input-email');
const elPassword  = document.getElementById('input-password');
const elBtnLogin  = document.getElementById('btn-login');
const elStatus    = document.getElementById('form-status');
const elTogglePw  = document.getElementById('btn-toggle-pw');

// ── TOGGLE VISIBILITY PASSWORD ────────────────────────────────
if (elTogglePw) {
  elTogglePw.addEventListener('click', () => {
    const isHidden = elPassword.type === 'password';
    elPassword.type            = isHidden ? 'text' : 'password';
    elTogglePw.textContent     = isHidden ? '🙈' : '👁️';
    elTogglePw.setAttribute('aria-label', isHidden ? 'Sembunyikan password' : 'Tampilkan password');
  });
}

// ── HELPER: tampilkan pesan status ───────────────────────────
function setStatus(msg, isError = true) {
  elStatus.textContent = msg;
  elStatus.className   = 'form-status ' + (isError ? 'is-error' : 'is-success');
}

function setLoading(loading) {
  elBtnLogin.disabled    = loading;
  elBtnLogin.textContent = loading ? 'Memproses...' : 'Masuk';
}

// ── AUTO-REDIRECT jika sudah login ────────────────────────────
// Hanya redirect jika user sudah punya displayName.
// Jika masih kosong (login pertama kali), biarkan form submit
// menangani alur pengisian nama via SweetAlert2 terlebih dahulu.
onAuthStateChanged(auth, (user) => {
  if (user && user.displayName) {
    window.location.href = 'instruksi.html';
  }
});

// ── FORM SUBMIT ───────────────────────────────────────────────
elForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setStatus('');

  const email    = elEmail.value.trim();
  const password = elPassword.value;

  // Validasi dasar
  if (!email || !password) {
    setStatus('Email dan password wajib diisi.');
    return;
  }

  setLoading(true);

  signInWithEmailAndPassword(auth, email, password)
    .then(async (userCredential) => {
      const user = userCredential.user;

      if (!user.displayName) {
        // Login pertama kali — minta nama via SweetAlert2
        const { value: namaInput } = await Swal.fire({
          title: 'Selamat Datang Capaska!',
          text: 'Silakan masukkan Nama Lengkap Anda:',
          input: 'text',
          allowOutsideClick: false,
          allowEscapeKey: false,
          confirmButtonColor: '#cc0000',
          confirmButtonText: 'Simpan',
          inputValidator: (value) => {
            if (!value) return 'Nama tidak boleh kosong!';
          }
        });

        if (namaInput) {
          await updateProfile(user, { displayName: namaInput });
          localStorage.setItem('namaPeserta', namaInput);
        }
      } else {
        // Login ulang — gunakan nama yang sudah tersimpan di Firebase
        localStorage.setItem('namaPeserta', user.displayName);
      }

      window.location.href = 'instruksi.html';
    })
    .catch((error) => {
      setLoading(false);
      Swal.fire('Gagal!', 'Email atau Password salah.', 'error');
    });
});
