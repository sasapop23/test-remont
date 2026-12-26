const burger = document.querySelector(".burger");
const nav = document.querySelector("#nav");
const bookingForm = document.querySelector("#booking-form");
const formStatus = document.querySelector("#form-status");
const calcForm = document.querySelector("#calc-form");
const calcType = document.querySelector("#calc-type");
const calcArea = document.querySelector("#calc-area");
const calcMaterials = document.querySelector("#calc-materials");
const calcDesign = document.querySelector("#calc-design");
const calcUrgent = document.querySelector("#calc-urgent");
const calcTotal = document.querySelector("#calc-total");
const calcNote = document.querySelector("#calc-note");
const calcWork = document.querySelector("#calc-work");
const calcMat = document.querySelector("#calc-mat");
const calcExtra = document.querySelector("#calc-extra");
const lightbox = document.querySelector("#lightbox");
const lightboxImg = document.querySelector("#lightbox-img");
const lightboxCaption = document.querySelector("#lightbox-caption");
const calcCurtain = document.querySelector("#calc-curtain");

const ALLOWED_SERVICES = new Set([
  "Косметический ремонт",
  "Капитальный ремонт",
  "Кухня",
  "Санузел",
  "Замер и расчёт",
]);

const TYPE_NAMES = {
  8500: "Косметический ремонт",
  16500: "Капитальный ремонт",
  15000: "Кухня",
  22000: "Санузел",
};

function formatRub(value) {
  return new Intl.NumberFormat("ru-RU").format(Math.round(value)).replace(/\s/g, "\u00a0") + "\u00a0₽";
}

function sanitizeText(value, maxLength) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function clampArea(value) {
  const area = Number(value);
  if (!Number.isFinite(area) || area <= 0) return 8;
  return Math.min(250, Math.max(8, area));
}

function updateCalc() {
  const rate = Number(calcType.value);
  const area = clampArea(calcArea.value);
  const materials = Number(calcMaterials.value) || 0;
  const work = rate * area;
  const materialsCost = work * materials;
  const designCost = calcDesign.checked ? 1200 * area : 0;
  const urgentCost = calcUrgent.checked ? 25000 : 0;
  const total = work + materialsCost + designCost + urgentCost;
  const typeName = TYPE_NAMES[rate] || "Ремонт";
  const materialsText = materials ? "материалы компании" : "материалы заказчика";
  const extras = [];
  if (calcDesign.checked) extras.push("дизайн-проект");
  if (calcUrgent.checked) extras.push("срочный выход");
  const extrasText = extras.length ? `, ${extras.join(", ")}` : "";

  calcTotal.textContent = formatRub(total);
  calcNote.textContent = `${typeName}, ${area} м², ${materialsText}${extrasText}.`;
  if (calcWork) calcWork.textContent = formatRub(work);
  if (calcMat) calcMat.textContent = formatRub(materialsCost);
  if (calcExtra) calcExtra.textContent = formatRub(designCost + urgentCost);
}

function isCurtainOpen() {
  return calcCurtain?.classList.contains("is-open");
}

function syncScrollLock() {
  const locked = nav?.classList.contains("is-open") || isCurtainOpen() || (lightbox && !lightbox.hidden);
  document.documentElement.classList.toggle("is-menu-open", Boolean(locked));
}

function setMenu(open) {
  nav?.classList.toggle("is-open", open);
  burger?.setAttribute("aria-expanded", String(open));
  burger?.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  if (open) setCurtain(false);
  syncScrollLock();
}

function setCurtain(open) {
  if (!calcCurtain) return;
  calcCurtain.classList.toggle("is-open", open);
  calcCurtain.setAttribute("aria-hidden", String(!open));
  calcCurtain.inert = !open;
  if (open) {
    setMenu(false);
    calcCurtain.querySelector(".curtain__panel")?.focus({ preventScroll: true });
  }
  syncScrollLock();
}

function setStatus(message, type) {
  formStatus.hidden = false;
  formStatus.classList.remove("is-ok", "is-error");
  formStatus.textContent = message;
  formStatus.classList.add(type);
}

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function openLightbox(src, caption, alt) {
  lightbox.hidden = false;
  lightboxImg.src = src;
  lightboxImg.alt = alt || caption;
  lightboxCaption.textContent = caption;
  syncScrollLock();
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = "";
  syncScrollLock();
}

burger?.addEventListener("click", () => {
  setMenu(!nav.classList.contains("is-open"));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (link.getAttribute("href") === "#calc") {
      event.preventDefault();
      setCurtain(true);
      return;
    }
    setMenu(false);
  });
});

document.querySelectorAll("[data-open-calc]").forEach((button) => {
  button.addEventListener("click", () => setCurtain(true));
});

document.querySelectorAll("[data-close-calc]").forEach((button) => {
  button.addEventListener("click", () => setCurtain(false));
});

document.querySelectorAll('a[href="#calc"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setCurtain(true);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenu(false);
    setCurtain(false);
    closeLightbox();
  }
});

if (location.hash === "#calc") setCurtain(true);

window.addEventListener("resize", () => {
  if (window.innerWidth > 1100) setMenu(false);
});

calcForm?.addEventListener("submit", (event) => event.preventDefault());
[calcType, calcArea, calcMaterials, calcDesign, calcUrgent].forEach((field) => {
  field?.addEventListener("input", updateCalc);
  field?.addEventListener("change", updateCalc);
});
calcArea?.addEventListener("change", () => {
  calcArea.value = String(clampArea(calcArea.value));
  updateCalc();
});
updateCalc();

document.querySelectorAll(".gallery__item").forEach((item) => {
  item.addEventListener("click", () => {
    const img = item.querySelector("img");
    openLightbox(item.dataset.full, item.dataset.caption, img?.alt);
  });
});

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox || event.target.classList.contains("lightbox__close")) {
    closeLightbox();
  }
});

const dateInput = bookingForm?.querySelector('input[name="date"]');
if (dateInput) dateInput.min = todayIso();

bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(bookingForm);
  const honeypot = sanitizeText(data.get("company"), 80);
  const name = sanitizeText(data.get("name"), 80);
  const phone = sanitizeText(data.get("phone"), 20);
  const service = sanitizeText(data.get("service"), 80);
  const date = sanitizeText(data.get("date"), 10);
  const consent = data.get("consent");
  const digits = phone.replace(/\D/g, "");
  const nameOk = /^[A-Za-zА-Яа-яЁё\s-]{2,80}$/.test(name);
  const dateOk = !date || (/^\d{4}-\d{2}-\d{2}$/.test(date) && date >= todayIso());

  if (honeypot) {
    setStatus("Заявка принята. Это демо: менеджер свяжется с вами в рабочей версии сайта.", "is-ok");
    bookingForm.reset();
    if (dateInput) dateInput.min = todayIso();
    return;
  }

  if (!nameOk || digits.length < 10 || digits.length > 15 || !ALLOWED_SERVICES.has(service) || !consent || !dateOk) {
    setStatus("Проверьте имя, телефон, тип работы и согласие на обработку данных.", "is-error");
    return;
  }

  setStatus("Заявка принята. Это демо: менеджер свяжется с вами в рабочей версии сайта.", "is-ok");
  bookingForm.reset();
  if (dateInput) dateInput.min = todayIso();
});
