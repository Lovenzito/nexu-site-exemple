"use strict";

const header = document.querySelector(".site-header");

const menuToggle = document.querySelector(".menu-toggle");

const navigation = document.querySelector(".main-navigation");

const navLinks = [...document.querySelectorAll(".nav-link")];

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

const themeToggle = document.querySelector(".theme-toggle");

const themeColorMeta = document.querySelector('meta[name="theme-color"]');

const themeStorageKey = "nexomidia-theme";

function getStoredTheme() {

try {

const storedTheme = window.localStorage.getItem(themeStorageKey);

return storedTheme === "dark" || storedTheme === "light"

? storedTheme

: null;

} catch {

return null;

}

}

function applyTheme(theme, persist = false) {

const normalizedTheme = theme === "dark" ? "dark" : "light";

const isDark = normalizedTheme === "dark";

document.documentElement.dataset.theme = normalizedTheme;

if (themeToggle) {

themeToggle.setAttribute("aria-pressed", String(isDark));

themeToggle.setAttribute(

"aria-label",

isDark ? "Ativar tema claro" : "Ativar tema escuro"

);

themeToggle.setAttribute(

"title",

isDark ? "Ativar tema claro" : "Ativar tema escuro"

);

}

if (themeColorMeta) {

themeColorMeta.setAttribute("content", isDark ? "#100b26" : "#ffffff");

}

if (persist) {

try {

window.localStorage.setItem(themeStorageKey, normalizedTheme);

} catch {

return;

}

}

}

const storedTheme = getStoredTheme();

applyTheme(

storedTheme || (colorSchemeQuery.matches ? "dark" : "light")

);

if (themeToggle) {

themeToggle.addEventListener("click", () => {

const nextTheme =

document.documentElement.dataset.theme === "dark"

? "light"

: "dark";

applyTheme(nextTheme, true);

});

}

function handleSystemThemeChange(event) {

if (!getStoredTheme()) {

applyTheme(event.matches ? "dark" : "light");

}

}

if (typeof colorSchemeQuery.addEventListener === "function") {

colorSchemeQuery.addEventListener("change", handleSystemThemeChange);

} else if (typeof colorSchemeQuery.addListener === "function") {

colorSchemeQuery.addListener(handleSystemThemeChange);

}

function setMenuState(isOpen) {

if (!menuToggle || !navigation) {

return;

}

menuToggle.setAttribute("aria-expanded", String(isOpen));

menuToggle.setAttribute(

"aria-label",

isOpen ? "Fechar menu principal" : "Abrir menu principal"

);

navigation.classList.toggle("open", isOpen);

document.body.classList.toggle("menu-open", isOpen);

}

if (menuToggle && navigation) {

menuToggle.addEventListener("click", () => {

const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

setMenuState(!isOpen);

});

navLinks.forEach((link) => {

link.addEventListener("click", () => setMenuState(false));

});

document.addEventListener("click", (event) => {

const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

const clickedInsideNavigation = navigation.contains(event.target);

const clickedToggle = menuToggle.contains(event.target);


if (isOpen && !clickedInsideNavigation && !clickedToggle) {
  setMenuState(false);
}


});

document.addEventListener("keydown", (event) => {

if (event.key === "Escape") {

setMenuState(false);

}

});

window.addEventListener("resize", () => {

if (window.innerWidth > 920) {

setMenuState(false);

}

});

}

function updateHeaderState() {

if (!header) {

return;

}

header.classList.toggle("scrolled", window.scrollY > 16);

}

updateHeaderState();

window.addEventListener("scroll", updateHeaderState, { passive: true });

const anchorLinks = [

...document.querySelectorAll('a[href^="#"]:not([href="#"])')

];

anchorLinks.forEach((link) => {

link.addEventListener("click", (event) => {

const targetSelector = link.getAttribute("href");

const target = document.querySelector(targetSelector);


if (!target) {
  return;
}

event.preventDefault();

target.scrollIntoView({
  behavior: reducedMotionQuery.matches ? "auto" : "smooth",
  block: "start"
});

if (targetSelector === "#inicio") {
  history.replaceState(null, "", window.location.pathname);
} else {
  history.replaceState(null, "", targetSelector);
}


});

});

const observedSections = [

...document.querySelectorAll("main section[id], header[id]")

];

function setActiveNavigation(sectionId) {

navLinks.forEach((link) => {

const isActive = link.getAttribute("href") === `#${sectionId}`;

link.classList.toggle("active", isActive);


if (isActive) {
  link.setAttribute("aria-current", "page");
} else {
  link.removeAttribute("aria-current");
}


});

}

if ("IntersectionObserver" in window && observedSections.length > 0) {

const sectionObserver = new IntersectionObserver(

(entries) => {

const visibleEntries = entries

.filter((entry) => entry.isIntersecting)

.sort((first, second) => second.intersectionRatio - first.intersectionRatio);


  if (visibleEntries.length > 0) {
    setActiveNavigation(visibleEntries[0].target.id);
  }
},
{
  rootMargin: "-25% 0px -62% 0px",
  threshold: [0.01, 0.2, 0.5]
}


);

observedSections.forEach((section) => sectionObserver.observe(section));

}

const revealElements = [...document.querySelectorAll(".reveal")];

if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {

revealElements.forEach((element) => element.classList.add("is-visible"));

} else {

const revealObserver = new IntersectionObserver(

(entries, observer) => {

entries.forEach((entry) => {

if (!entry.isIntersecting) {

return;

}


    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  });
},
{
  rootMargin: "0px 0px -10% 0px",
  threshold: 0.12
}


);

revealElements.forEach((element, index) => {

element.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;

revealObserver.observe(element);

});

}

const counters = [...document.querySelectorAll(".counter")];

function formatCounter(value, decimals) {

return new Intl.NumberFormat("pt-BR", {

minimumFractionDigits: decimals,

maximumFractionDigits: decimals

}).format(value);

}

function animateCounter(counter) {

if (counter.dataset.animated === "true") {

return;

}

counter.dataset.animated = "true";

const target = Number(counter.dataset.target);

const decimals = Number(counter.dataset.decimals || 0);

if (!Number.isFinite(target)) {

return;

}

if (reducedMotionQuery.matches) {

counter.textContent = formatCounter(target, decimals);

return;

}

const duration = 1300;

const startTime = performance.now();

function update(currentTime) {

const elapsed = currentTime - startTime;

const progress = Math.min(elapsed / duration, 1);

const easedProgress = 1 - Math.pow(1 - progress, 3);

const currentValue = target * easedProgress;


counter.textContent = formatCounter(currentValue, decimals);

if (progress < 1) {
  requestAnimationFrame(update);
}


}

requestAnimationFrame(update);

}

if ("IntersectionObserver" in window && !reducedMotionQuery.matches) {

const counterObserver = new IntersectionObserver(

(entries, observer) => {

entries.forEach((entry) => {

if (!entry.isIntersecting) {

return;

}


    animateCounter(entry.target);
    observer.unobserve(entry.target);
  });
},
{ threshold: 0.6 }


);

counters.forEach((counter) => counterObserver.observe(counter));

} else {

counters.forEach(animateCounter);

}

const faqButtons = [...document.querySelectorAll(".faq-question")];

function setFaqState(button, shouldOpen) {

const answerId = button.getAttribute("aria-controls");

const answer = document.getElementById(answerId);

if (!answer) {

return;

}

button.setAttribute("aria-expanded", String(shouldOpen));

answer.hidden = !shouldOpen;

}

faqButtons.forEach((button) => {

button.addEventListener("click", () => {

const isOpen = button.getAttribute("aria-expanded") === "true";


faqButtons.forEach((otherButton) => {
  if (otherButton !== button) {
    setFaqState(otherButton, false);
  }
});

setFaqState(button, !isOpen);


});

button.addEventListener("keydown", (event) => {

const currentIndex = faqButtons.indexOf(button);

let nextIndex = null;


if (event.key === "ArrowDown") {
  nextIndex = (currentIndex + 1) % faqButtons.length;
}

if (event.key === "ArrowUp") {
  nextIndex =
    (currentIndex - 1 + faqButtons.length) % faqButtons.length;
}

if (event.key === "Home") {
  nextIndex = 0;
}

if (event.key === "End") {
  nextIndex = faqButtons.length - 1;
}

if (nextIndex !== null) {
  event.preventDefault();
  faqButtons[nextIndex].focus();
}


});

});

const form = document.getElementById("contact-form");

const successMessage = document.getElementById("form-success");

const validationMessages = {

name: {

missing: "Informe seu nome.",

invalid: "Use pelo menos dois caracteres."

},

company: {

missing: "Informe o nome da empresa.",

invalid: "Use pelo menos dois caracteres."

},

email: {

missing: "Informe seu e-mail.",

invalid: "Informe um endereço de e-mail válido."

},

phone: {

missing: "Informe seu telefone.",

invalid: "Informe um telefone com DDD."

},

goal: {

missing: "Selecione o principal objetivo."

},

investment: {

missing: "Selecione uma faixa de investimento."

},

message: {

missing: "Conte brevemente sobre seu desafio.",

invalid: "Escreva pelo menos 15 caracteres."

}

};

function getFieldError(field) {

const value = field.value.trim();

const messages = validationMessages[field.name];

if (!messages) {

return "";

}

if (!value) {

return messages.missing || "Preencha este campo.";

}

if (field.name === "email" && !field.validity.valid) {

return messages.invalid;

}

if (field.name === "phone") {

const digits = value.replace(/\D/g, "");


if (digits.length < 10 || digits.length > 11) {
  return messages.invalid;
}


}

if (

typeof field.minLength === "number" &&

field.minLength > 0 &&

value.length < field.minLength

) {

return messages.invalid;

}

return "";

}

function showFieldError(field, message) {

const fieldWrapper = field.closest(".form-field");

const errorElement = document.getElementById(`${field.id}-error`);

if (!fieldWrapper || !errorElement) {

return;

}

fieldWrapper.classList.toggle("has-error", Boolean(message));

errorElement.textContent = message;

if (message) {

field.setAttribute("aria-invalid", "true");

field.setAttribute("aria-describedby", errorElement.id);

} else {

field.removeAttribute("aria-invalid");

field.removeAttribute("aria-describedby");

}

}

function validateField(field) {

const errorMessage = getFieldError(field);

showFieldError(field, errorMessage);

return !errorMessage;

}

function formatPhoneValue(value) {

const digits = value.replace(/\D/g, "").slice(0, 11);

if (digits.length <= 2) {

return digits;

}

if (digits.length <= 6) {

return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;

}

if (digits.length <= 10) {

return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;

}

return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;

}

if (form) {

const formFields = [

...form.querySelectorAll("input, select, textarea")

];

formFields.forEach((field) => {

field.addEventListener("blur", () => validateField(field));


field.addEventListener("input", () => {
  if (field.name === "phone") {
    field.value = formatPhoneValue(field.value);
  }

  const fieldWrapper = field.closest(".form-field");

  if (fieldWrapper && fieldWrapper.classList.contains("has-error")) {
    validateField(field);
  }

  if (successMessage && !successMessage.hidden) {
    successMessage.hidden = true;
  }
});

field.addEventListener("change", () => {
  validateField(field);

  if (successMessage && !successMessage.hidden) {
    successMessage.hidden = true;
  }
});


});

form.addEventListener("submit", (event) => {

event.preventDefault();


const validationResults = formFields.map(validateField);
const isValid = validationResults.every(Boolean);

if (!isValid) {
  const firstInvalidField = form.querySelector('[aria-invalid="true"]');

  if (firstInvalidField) {
    firstInvalidField.focus();
  }

  return;
}

form.reset();

formFields.forEach((field) => {
  showFieldError(field, "");
});

if (successMessage) {
  successMessage.hidden = false;
  successMessage.focus();
}


});

}

const modalTriggers = [...document.querySelectorAll("[data-modal]")];

const modals = [...document.querySelectorAll(".legal-modal")];

modalTriggers.forEach((trigger) => {

trigger.addEventListener("click", () => {

const modalId = trigger.dataset.modal;

const modal = document.getElementById(modalId);


if (modal && typeof modal.showModal === "function") {
  modal.showModal();

  const closeButton = modal.querySelector(".modal-close");

  if (closeButton) {
    closeButton.focus();
  }
}


});

});

modals.forEach((modal) => {

const closeButton = modal.querySelector(".modal-close");

if (closeButton) {

closeButton.addEventListener("click", () => modal.close());

}

modal.addEventListener("click", (event) => {

const rectangle = modal.getBoundingClientRect();

const clickedInside =

event.clientX >= rectangle.left &&

event.clientX <= rectangle.right &&

event.clientY >= rectangle.top &&

event.clientY <= rectangle.bottom;


if (!clickedInside) {
  modal.close();
}


});

});

const currentYear = document.getElementById("current-year");

if (currentYear) {

currentYear.textContent = String(new Date().getFullYear());

}
