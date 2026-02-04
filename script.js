const body = document.body;

const toggle = document.getElementById("themeToggle");
if (toggle) {
  toggle.addEventListener("click", () => {
    body.classList.toggle("dark");
    toggle.textContent = body.classList.contains("dark") ? "☀️" : "🌙";
  });
}

const nav = document.getElementById("nav");
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
const progress = document.getElementById("progress");
const toTop = document.getElementById("toTop");

if (burger && nav) {
  burger.addEventListener("click", () => {
    nav.classList.toggle("open");
    const opened = nav.classList.contains("open");
    burger.setAttribute("aria-expanded", opened ? "true" : "false");
  });
}

if (navLinks && nav) {
  navLinks.addEventListener("click", (e) => {
    if (e.target.tagName === "A" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      burger?.setAttribute("aria-expanded", "false");
    }
  });
}

function updateUI() {
  const y = window.scrollY || 0;

  if (nav) nav.classList.toggle("shrink", y > 40);

  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || y;
  const scrollHeight = doc.scrollHeight - doc.clientHeight;
  const p = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

  if (progress) progress.style.setProperty("--p", `${p}%`);
  if (toTop) toTop.classList.toggle("show", y > 500);
}

window.addEventListener("scroll", updateUI, { passive: true });
window.addEventListener("resize", updateUI);
updateUI();

if (toTop) {
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

const popup = document.getElementById("popup");
const popupTitle = document.getElementById("popupTitle");
const popupText = document.getElementById("popupText");

function openPopup(title, text) {
  if (popupTitle) popupTitle.textContent = title;
  if (popupText) popupText.textContent = text;
  if (popup) popup.classList.add("active");
}

function closePopup() {
  if (popup) popup.classList.remove("active");
}

window.closePopup = closePopup;

if (popup) {
  popup.addEventListener("click", (e) => {
    if (e.target === popup) closePopup();
  });
}

const tourSelect = document.getElementById("tourSelect");
const packageInput = document.getElementById("packageInput");
const priceInput = document.getElementById("priceInput");

document.querySelectorAll("[data-tour]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const t = btn.getAttribute("data-tour");
    if (tourSelect && t) tourSelect.value = t;
  });
});

document.querySelectorAll("[data-package]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.getAttribute("data-package");
    if (packageInput && p) packageInput.value = p;
  });
});

const form = document.getElementById("bookingForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form).entries());
    const all = JSON.parse(localStorage.getItem("orders") || "[]");
    all.push({ ...data, time: new Date().toISOString() });
    localStorage.setItem("orders", JSON.stringify(all));

    openPopup("Заявка сохранена!", "Заявка сохранена в браузере (LocalStorage).");
    form.reset();
  });
}

const reviewCards = Array.from(document.querySelectorAll(".review-card"));
const prev = document.getElementById("revPrev");
const next = document.getElementById("revNext");
const dotsWrap = document.getElementById("revDots");
let rIndex = 0;

function renderDots() {
  if (!dotsWrap) return;
  dotsWrap.innerHTML = "";
  reviewCards.forEach((_, i) => {
    const d = document.createElement("div");
    d.className = "dot" + (i === rIndex ? " active" : "");
    d.addEventListener("click", () => {
      rIndex = i;
      showReview();
    });
    dotsWrap.appendChild(d);
  });
}

function showReview() {
  reviewCards.forEach((c, i) => c.classList.toggle("active", i === rIndex));
  const dots = dotsWrap?.querySelectorAll(".dot") || [];
  dots.forEach((d, i) => d.classList.toggle("active", i === rIndex));
}

if (reviewCards.length) {
  renderDots();
  showReview();

  prev?.addEventListener("click", () => {
    rIndex = (rIndex - 1 + reviewCards.length) % reviewCards.length;
    showReview();
  });

  next?.addEventListener("click", () => {
    rIndex = (rIndex + 1) % reviewCards.length;
    showReview();
  });

  setInterval(() => {
    rIndex = (rIndex + 1) % reviewCards.length;
    showReview();
  }, 4500);
}

const faqQs = Array.from(document.querySelectorAll(".faq-q"));
faqQs.forEach((q) => {
  q.addEventListener("click", () => {
    const a = q.nextElementSibling;
    if (!a) return;
    a.classList.toggle("open");
  });
});

const searchForm = document.getElementById("searchForm");
const resetFilters = document.getElementById("resetFilters");
const info = document.getElementById("searchInfo");
const tourGrid = document.getElementById("tourGrid");

function applyFilters() {
  if (!tourGrid) return;
  const cards = Array.from(tourGrid.querySelectorAll(".tour-card"));

  const where = (document.getElementById("qWhere")?.value || "").trim().toLowerCase();
  const budget = parseFloat(document.getElementById("qBudget")?.value || "");
  const fCountry = document.getElementById("fCountry")?.value || "";
  const fNights = document.getElementById("fNights")?.value || "";
  const fPrice = document.getElementById("fPrice")?.value || "";

  let shown = 0;

  cards.forEach((card) => {
    const c = card.getAttribute("data-country") || "";
    const price = parseFloat(card.getAttribute("data-price") || "0");
    const nights = card.getAttribute("data-nights") || "";

    let ok = true;

    if (where && !c.toLowerCase().includes(where)) ok = false;
    if (fCountry && c !== fCountry) ok = false;
    if (fNights && nights !== fNights) ok = false;
    if (!Number.isNaN(budget) && budget > 0 && price > budget) ok = false;
    if (fPrice) {
      const lim = parseFloat(fPrice);
      if (price > lim) ok = false;
    }

    card.style.display = ok ? "" : "none";
    if (ok) shown++;
  });

  if (info) info.textContent = `Найдено туров: ${shown}`;
}

if (searchForm) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    applyFilters();
  });
}

if (resetFilters) {
  resetFilters.addEventListener("click", () => {
    document.getElementById("qWhere").value = "";
    document.getElementById("qWhen").value = "";
    document.getElementById("qBudget").value = "";
    document.getElementById("fCountry").value = "";
    document.getElementById("fNights").value = "";
    document.getElementById("fPrice").value = "";
    applyFilters();
  });
}

applyFilters();

const calcTour = document.getElementById("calcTour");
const calcPack = document.getElementById("calcPack");
const calcPeople = document.getElementById("calcPeople");
const calcIns = document.getElementById("calcIns");
const calcSum = document.getElementById("calcSum");
const calcToForm = document.getElementById("calcToForm");

function calc() {
  const base = parseFloat(calcTour?.value || "0");
  const mult = parseFloat(calcPack?.value || "1");
  const people = Math.max(1, parseInt(calcPeople?.value || "1", 10));
  const ins = parseFloat(calcIns?.value || "0");

  const total = (base * mult + ins) * people;

  if (calcSum) calcSum.textContent = `${Math.round(total)}$`;
  return Math.round(total);
}

[calcTour, calcPack, calcPeople, calcIns].forEach((el) => {
  if (el) el.addEventListener("input", calc);
});
calc();

if (calcToForm) {
  calcToForm.addEventListener("click", () => {
    const total = calc();
    if (priceInput) priceInput.value = `${total}$`;
    openPopup("Готово", "Стоимость перенесена в форму заявки.");
    location.hash = "#form";
  });
}

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("show");
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
