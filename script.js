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
const wipeDividers = document.querySelectorAll(".ink-wipe-divider");

function updateInkWipes() {
  const viewportH = window.innerHeight;

  wipeDividers.forEach((divider) => {
    const rect = divider.getBoundingClientRect();
    // Hitung progres posisi tirai kuas di layar (0 = baru masuk bawah, 1 = naik ke atas)
    const rawProgress = (viewportH - rect.top) / (viewportH * 0.85);
    const progress = Math.max(0, Math.min(1, rawProgress));

    // Kuas memanjang & menyapu naik seiring gerakan scroll
    const scaleY = 0.45 + progress * 0.75;
    const shiftY = (1 - progress) * 28;

    divider.style.setProperty("--wipe-scale", scaleY.toFixed(3));
    divider.style.setProperty("--wipe-shift", `${shiftY.toFixed(1)}%`);
  });
}

let isTicking = false;
window.addEventListener(
  "scroll",
  () => {
    if (!isTicking) {
      window.requestAnimationFrame(() => {
        updateInkWipes();
        isTicking = false;
      });
      isTicking = true;
    }
  },
  { passive: true }
);

window.addEventListener("resize", updateInkWipes);
updateInkWipes();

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
