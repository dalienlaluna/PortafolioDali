import { applyLanguage } from "./i18n.js";
import { UISoundEngine } from "./audio.js";
//import { BackdropController } from "./backdrop.js";
import "./components/sec-hero.js";
import "./components/sistemas/sec-sistemas.js";
import "./components/matematicas/sec-matematicas.js";
import "./components/arte/sec-arte-juegos.js";
import "./components/arte/sec-rincon-creativo.js";
import "./components/companion-assistant.js";
import "./components/analitica/sec-analitica-datos.js";
import "./components/site-footer.js";

const sfx = new UISoundEngine();
//const backdrop = new BackdropController();

let currentLang = "es";
let activeSectionId = "inicio";

// 1. Sonidos UI globales
document.querySelectorAll(".ui-sound").forEach((el) => {
  el.addEventListener("mouseenter", () => sfx.hover());
  el.addEventListener("click", () => sfx.click());
});

const soundBtn = document.getElementById("sound-toggle");

soundBtn.addEventListener("click", () => {
  sfx.enabled = !sfx.enabled;
  const isMuted = !sfx.enabled; // <-- Faltaba declarar esta constante (lanzaba ReferenceError)
  soundBtn.textContent = sfx.enabled ? "🔊" : "🔇";
  document.querySelectorAll("audio, video").forEach((media) => {
    media.muted = isMuted;
  });
  window.dispatchEvent(new CustomEvent("portfolio:sound-change", { detail: { muted: isMuted } }));
  if (sfx.enabled) sfx.click();
});



// 2. Selector de idioma
const langBtn = document.getElementById("lang-toggle");
langBtn.addEventListener("click", () => {
  currentLang = currentLang === "es" ? "en" : "es";
  langBtn.textContent = currentLang === "es" ? "EN" : "ES";
  applyLanguage(currentLang);
});

// 3. Selector de atmósfera (Oscuro / Claro)
const themeBtn = document.getElementById("theme-toggle");
themeBtn.addEventListener("click", () => {
  const root = document.documentElement;
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", nextTheme);
  themeBtn.textContent = nextTheme === "dark" ? "☀️" : "🌙";
});

// 4. Detección de secciones y HUD
const hudSection = document.getElementById("hud-section");
const navItems = document.querySelectorAll(".nav-item");

// 1.5 Menú colapsable en móvil
const floatingNav = document.getElementById("floating-nav");
const navMenuToggle = document.getElementById("nav-menu-toggle");

if (floatingNav && navMenuToggle) {
  const closeMenu = () => {
    floatingNav.classList.remove("open");
    navMenuToggle.setAttribute("aria-expanded", "false");
  };

  navMenuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = floatingNav.classList.toggle("open");
    navMenuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navItems.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (e) => {
    if (!floatingNav.contains(e.target)) closeMenu();
  });
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      const id = entry.target.id;

      if (id && id !== activeSectionId) {
        activeSectionId = id;
        hudSection.textContent = entry.target.getAttribute("data-code");
        sfx.section();

        navItems.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("data-target") === id);
        });

        // Gancho futuro: aquí notificaremos al Rig 2D el cambio de sección
        // rigController.setSection(id);
        window.dispatchEvent(new CustomEvent("portfolio:companion-context", {
          detail: { context: id }
        }));
      }
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(".snap-block").forEach((sec) => observer.observe(sec));

// 5. Coordenadas HUD
const hudCoords = document.getElementById("hud-coords");
window.addEventListener("mousemove", (e) => {
  const x = String(e.clientX).padStart(3, "0");
  const y = String(e.clientY).padStart(3, "0");
  hudCoords.textContent = `X: ${x} | Y: ${y}`;
}, { passive: true });

// 6. Panel desplegable del Rig / Footer
//const rigTrigger = document.getElementById("rig-trigger");
//const companionPanel = document.getElementById("companion-panel");

//rigTrigger.addEventListener("click", () => companionPanel.classList.toggle("open"));

//window.addEventListener("scroll", () => {
//  const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 40;
//  if (nearBottom) companionPanel.classList.add("open");
//}, { passive: true });

// 7. Bucle principal (60/120 FPS)
function loop(time) {
  if (!document.hidden) {
    //backdrop.update(time);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
