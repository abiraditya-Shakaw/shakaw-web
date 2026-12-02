// TEMPATKAN URL WEB APP GOOGLE APPS SCRIPT KAMU DI SINI:
const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbxkF9yT6ENOrjgWfFJHaZJH-gLW9fwFnNabJd_6JSmyiWZ00f5w0Ul8Lu9oZYSzUf3V/exec";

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
  if (!eventsContainer) return;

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
  if (!eventsContainer) return;

  if (!SHEET_API_URL || SHEET_API_URL === "PASTE_URL_WEB_APP_APPS_SCRIPT_DI_SINI") {
    renderEvents([]);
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
// 4. ANIMASI TUMPAHAN TINTA CAIR & BLUR-TO-SHARP SAAT SCROLL
// =========================================================
const spillDividers = document.querySelectorAll(".ink-spill-divider");

function updateInkSpills() {
  const viewportH = window.innerHeight;

  spillDividers.forEach((divider) => {
    const rect = divider.getBoundingClientRect();
    const rawProgress = (viewportH - rect.top) / (viewportH * 0.9);
    const progress = Math.max(0, Math.min(1, rawProgress));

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
      setPausedUI("TAP LAYAR // KISAH KELAM");
    });
}

function unlockAudioOnFirstTouch() {
  if (heroAudio && heroAudio.paused && !isManuallyPaused) {
    tryAutoPlay();
  }
}

if (heroAudio && heroAudioBtn) {
  window.addEventListener("load", tryAutoPlay);
  tryAutoPlay();

  document.addEventListener("touchstart", unlockAudioOnFirstTouch, { passive: true });
  document.addEventListener("touchend", unlockAudioOnFirstTouch, { passive: true });
  document.addEventListener("click", unlockAudioOnFirstTouch);
  document.addEventListener("keydown", unlockAudioOnFirstTouch);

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

// =========================================================
// 6. PARALLAX & INTERAKSI INSTRUMEN MUSIK (KLIK / TAP)
// =========================================================
const gearItems = document.querySelectorAll(".gear-item");
let audioCtx = null;

function playGearSound(type) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    if (type === "guitar") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(164.81, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    } else if (type === "drum") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    } else if (type === "mic") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.15);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    } else {
      osc.type = "square";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    }

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  } catch (e) {
    // Abaikan jika browser membatasi Web Audio
  }
}

gearItems.forEach((item) => {
  item.addEventListener("click", () => {
    item.classList.remove("is-jamming");
    void item.offsetWidth;
    item.classList.add("is-jamming");
    playGearSound(item.dataset.sound);

    setTimeout(() => {
      item.classList.remove("is-jamming");
    }, 550);
  });
});

function updateGearParallax() {
  const viewportH = window.innerHeight;

  gearItems.forEach((gear, index) => {
    const rect = gear.parentElement.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < viewportH) {
      const progress = (viewportH - rect.top) / (viewportH + rect.height);
      const direction = index % 2 === 0 ? -1 : 1;
      const moveY = (progress - 0.5) * 65 * direction;
      gear.style.transform = `translate3d(0, ${moveY.toFixed(1)}px, 0)`;
    }
  });
}

window.addEventListener(
  "scroll",
  () => {
    window.requestAnimationFrame(updateGearParallax);
  },
  { passive: true }
);
updateGearParallax();
