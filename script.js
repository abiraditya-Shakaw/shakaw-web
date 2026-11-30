// TEMPATKAN URL WEB APP GOOGLE APPS SCRIPT KAMU DI SINI:
const SHEET_API_URL = "PASTE_URL_WEB_APP_APPS_SCRIPT_DI_SINI";

// 1. Kontrol Menu Navigasi Mobile
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");
const navLinks = document.querySelectorAll(".nav-link");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("active");
    });
  });
}

// 2. Kontrol Buka-Tutup Lirik Lagu
const lyricButtons = document.querySelectorAll(".lyric-toggle");

lyricButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const lyricBox = btn.nextElementSibling;
    const isOpen = lyricBox.classList.toggle("open");
    btn.textContent = isOpen ? "TUTUP LIRIK -" : "LIHAT LIRIK +";
  });
});

// 3. Ambil & Tampilkan Data Event dari Google Sheets
const eventsContainer = document.getElementById("events-container");

function renderEvents(events) {
  if (!events || events.length === 0) {
    eventsContainer.innerHTML =
      '<div class="loading-state">BELUM ADA JADWAL PANGGUNG TERDEKAT. PANTAU TERUS MEDIA SOSIAL SHAKAW.</div>';
    return;
  }

  eventsContainer.innerHTML = events
    .map((ev) => {
      const tanggal = ev.Tanggal || "TBA";
      const namaAcara = ev.Nama_Acara || "SHAKAW LIVE";
      const venue = ev.Venue || "";
      const kota = ev.Kota || "";
      const lokasi = [venue, kota].filter(Boolean).join(" — ");
      const htm = ev.HTM ? `HTM: ${ev.HTM}` : "INFO VENUE";
      const linkTiket = ev.Link_Tiket
        ? `<a href="${ev.Link_Tiket}" target="_blank" rel="noopener" class="event-btn">TIKET / INFO ↗</a>`
        : "";

      return `
        <article class="event-item">
          <div class="event-date">${tanggal}</div>
          <div>
            <h3 class="event-name">${namaAcara}</h3>
            <p class="event-loc">${lokasi}</p>
          </div>
          <div class="event-right">
            <span class="event-htm">${htm}</span>
            ${linkTiket}
          </div>
        </article>
      `;
    })
    .join("");
}

async function loadEvents() {
  // Jika URL Google Apps Script belum dipasang, tampilkan contoh jadwal pratinjau
  if (SHEET_API_URL === "PASTE_URL_WEB_APP_APPS_SCRIPT_DI_SINI" || !SHEET_API_URL) {
    renderEvents([
      {
        Tanggal: "20 DES 2026",
        Nama_Acara: "DISTORTION NIGHT VOL. 4 (CONTOH DATA)",
        Venue: "GOR Jayabaya",
        Kota: "Kediri",
        HTM: "Rp35.000",
        Link_Tiket: "https://instagram.com"
      }
    ]);
    return;
  }

  try {
    const response = await fetch(SHEET_API_URL);
    if (!response.ok) throw new Error("Gagal mengambil data jadwal");
    const data = await response.json();
    renderEvents(data);
  } catch (error) {
    console.error(error);
    eventsContainer.innerHTML =
      '<div class="loading-state">GAGAL MEMUAT JADWAL DARI SERVER. COBA MUAT ULANG HALAMAN.</div>';
  }
}

loadEvents();

// =========================================================
// 4. ANIMASI SAPUAN TINTA & BLUR-TO-SHARP SAAT SCROLL
// =========================================================
// =========================================================
// 4. ANIMASI TUMPAHAN TINTA CAIR & BLUR-TO-SHARP SAAT SCROLL
// =========================================================
const spillDividers = document.querySelectorAll(".ink-spill-divider");

function updateInkSpills() {
  const viewportH = window.innerHeight;

  spillDividers.forEach((divider) => {
    const rect = divider.getBoundingClientRect();
    // Hitung progres posisi tumpahan tinta saat masuk ke layar
    const rawProgress = (viewportH - rect.top) / (viewportH * 0.9);
    const progress = Math.max(0, Math.min(1, rawProgress));

    // Tetesan tinta cair memanjang perlahan dari 0.58x hingga 1.05x
    const scaleY = 0.58 + progress * 0.47;
    divider.style.setProperty("--drip-scale", scaleY.toFixed(3));
  });
}

let isTicking = false;
window.addEventListener(
  "scroll",
  () => {
    if (!isTicking) {
      window.requestAnimationFrame(() => {
        updateInkSpills();
        isTicking = false;
      });
      isTicking = true;
    }
  },
  { passive: true }
);

window.addEventListener("resize", updateInkSpills);
updateInkSpills();

// Efek Blur-ke-Tajam otomatis untuk setiap kartu & judul section
const revealTargets = document.querySelectorAll(
  ".section-header, .manifesto-lead, .manifesto-body, .member-card, .ep-header, .release-card"
);

revealTargets.forEach((el) => el.classList.add("ink-reveal"));

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.12 }
);

revealTargets.forEach((el) => revealObserver.observe(el));

// =========================================================
// 5. KONTROL PEMUTAR LAGU HALAMAN UTAMA (SMART AUTOPLAY)
// =========================================================
const heroAudio = document.getElementById("hero-audio");
const heroAudioBtn = document.getElementById("hero-audio-btn");
const heroAudioIcon = document.getElementById("hero-audio-icon");
const heroAudioLabel = document.getElementById("hero-audio-label");

let isManuallyPaused = false;

function setPlayingUI() {
  if (!heroAudioBtn) return;
  heroAudioBtn.classList.add("is-playing");
  heroAudioIcon.textContent = "❚❚";
  heroAudioLabel.textContent = "JEDA: KISAH KELAM";
}

function setPausedUI(customText) {
  if (!heroAudioBtn) return;
  heroAudioBtn.classList.remove("is-playing");
  heroAudioIcon.textContent = "▶";
  heroAudioLabel.textContent = customText || "PUTAR: KISAH KELAM";
}

function removeUnlockListeners() {
  document.removeEventListener("touchstart", unlockAudioOnFirstTouch);
  document.removeEventListener("touchend", unlockAudioOnFirstTouch);
  document.removeEventListener("click", unlockAudioOnFirstTouch);
  document.removeEventListener("keydown", unlockAudioOnFirstTouch);
}

function tryAutoPlay() {
  if (!heroAudio || isManuallyPaused) return;
  heroAudio
    .play()
    .then(() => {
      setPlayingUI();
      removeUnlockListeners();
    })
    .catch(() => {
      // Jika diblokir browser, beri tanda halus bahwa sentuhan pertama akan menyalakan lagu
      setPausedUI("TAP LAYAR // KISAH KELAM");
    });
}

function unlockAudioOnFirstTouch() {
  if (heroAudio && heroAudio.paused && !isManuallyPaused) {
    tryAutoPlay();
  }
}

if (heroAudio && heroAudioBtn) {
  // 1. Coba putar otomatis langsung saat web terbuka
  window.addEventListener("load", tryAutoPlay);
  tryAutoPlay();

  // 2. Jika diblokir browser, langsung putar saat layar disentuh di mana saja
  document.addEventListener("touchstart", unlockAudioOnFirstTouch, { passive: true });
  document.addEventListener("touchend", unlockAudioOnFirstTouch, { passive: true });
  document.addEventListener("click", unlockAudioOnFirstTouch);
  document.addEventListener("keydown", unlockAudioOnFirstTouch);

  // 3. Kontrol tombol manual jika pengunjung ingin menjeda lagu
  heroAudioBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (heroAudio.paused) {
      isManuallyPaused = false;
      heroAudio
        .play()
        .then(() => {
          setPlayingUI();
          removeUnlockListeners();
        })
        .catch(() => {
          setPausedUI("FILE AUDIO BELUM ADA");
        });
    } else {
      isManuallyPaused = true;
      heroAudio.pause();
      setPausedUI("PUTAR: KISAH KELAM");
    }
  });
}
