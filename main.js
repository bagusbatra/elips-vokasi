// Nusantara Tech — interaksi & animasi

// ---------- Header scroll state ----------
const header = document.getElementById("header");
const toTop = document.getElementById("toTop");

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("header--scrolled", y > 24);
  toTop.classList.toggle("is-visible", y > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---------- Mobile nav ----------
const hamburger = document.getElementById("hamburger");
const nav = document.getElementById("nav");

hamburger.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  hamburger.classList.toggle("is-open", open);
  hamburger.setAttribute("aria-expanded", String(open));
  hamburger.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
});

nav.addEventListener("click", (e) => {
  if (e.target.matches(".nav__link")) {
    nav.classList.remove("is-open");
    hamburger.classList.remove("is-open");
    hamburger.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("is-open")) {
    nav.classList.remove("is-open");
    hamburger.classList.remove("is-open");
    hamburger.setAttribute("aria-expanded", "false");
  }
});

// ---------- Reveal on scroll ----------
const revealEls = document.querySelectorAll(".reveal");

// Stagger elements within the same group for a subtle cascade
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

// Assign stagger delays per section
const groups = new Map();
revealEls.forEach((el) => {
  const key = el.closest(".cards, .features, .steps, .testimonials, .accordion") || document.body;
  const idx = groups.get(key) || 0;
  el.style.transitionDelay = `${Math.min(idx * 90, 450)}ms`;
  groups.set(key, idx + 1);
  observer.observe(el);
});

// ---------- Accordions ----------
document.querySelectorAll(".acc__head").forEach((btn) => {
  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    const acc = btn.parentElement;
    const body = acc.querySelector(".acc__body");
    if (expanded) {
      btn.setAttribute("aria-expanded", "false");
      body.style.gridTemplateRows = "0fr";
    } else {
      // Close siblings in the same accordion group (kurikulum/faq)
      acc.parentElement.querySelectorAll('.acc__head[aria-expanded="true"]').forEach((other) => {
        if (other !== btn) {
          other.setAttribute("aria-expanded", "false");
          other.parentElement.querySelector(".acc__body").style.gridTemplateRows = "0fr";
        }
      });
      btn.setAttribute("aria-expanded", "true");
      body.style.gridTemplateRows = "1fr";
    }
  });
});

// ---------- Counter animation for hero stats ----------
function animateCounter(el) {
  const target = parseFloat(el.textContent);
  if (Number.isNaN(target)) return;
  const suffix = el.textContent.replace(String(target), "").trim();
  const dur = 1400;
  const start = performance.now();

  function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased) + (suffix ? ` ${suffix}` : "");
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const statObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        statObserver.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.6 }
);

document.querySelectorAll(".stat dt").forEach((el) => statObserver.observe(el));

// ---------- Toast ----------
const toast = document.getElementById("toast");
let toastTimer;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4000);
}

// ---------- Registration form ----------
const form = document.getElementById("form-daftar");
const note = document.getElementById("form-note");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setInvalid(el, invalid) {
  el.classList.toggle("is-invalid", invalid);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const nama = form.elements.nama;
  const email = form.elements.email;
  const telepon = form.elements.telepon;
  const program = form.elements.program;

  const errors = [];
  if (nama.value.trim().length < 3) {
    errors.push("nama lengkap");
    setInvalid(nama, true);
  } else setInvalid(nama, false);

  if (!EMAIL_RE.test(email.value.trim())) {
    errors.push("email yang valid");
    setInvalid(email, true);
  } else setInvalid(email, false);

  if (!/^[0-9+ -]{8,17}$/.test(telepon.value.trim())) {
    errors.push("nomor WhatsApp yang valid");
    setInvalid(telepon, true);
  } else setInvalid(telepon, false);

  if (!program.value) {
    errors.push("pilihan program");
    setInvalid(program, true);
  } else setInvalid(program, false);

  if (errors.length) {
    note.className = "form__note is-err";
    note.textContent = `Mohon isi ${errors.join(", ")}.`;
    return;
  }

  note.className = "form__note is-ok";
  note.textContent = "Pendaftaran terkirim! Tim kami akan menghubungi Anda dalam 1–2 hari kerja.";
  showToast("Pendaftaran berhasil dikirim. Terima kasih!");
  form.reset();
});

["input", "change"].forEach((evt) =>
  form.addEventListener(evt, (e) => {
    if (e.target.matches(".is-invalid")) setInvalid(e.target, false);
  })
);

// ---------- Smooth anchor offset for fixed header ----------
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const id = link.getAttribute("href").slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top, behavior: "smooth" });
  });
});
