// js/components/sec-hero.js
import { BaseSectionComponent } from "../core/BaseSectionComponent.js";

class SecHero extends BaseSectionComponent {
  get cssPath() {
    return "./css/components/sec-hero.css";
  }

  get translations() {
    return {
      es: {
        hero_tag: "// ARQUITECTURA SIN DEPENDENCIAS",
        hero_title: "Donde el rigor del bajo nivel se encuentra con la expresión artística.",
        hero_sub:
          "Maestro en Ciencias Computacionales y Matemáticas Aplicadas. Construyo desde sistemas de medición e ingeniería inversa hasta síntesis procedural de sonido e ilustración interactiva.",
        status_label: "DISPONIBLE PARA PROYECTOS & ROLES TÉCNICOS",
        btn_copy_email: "Copiar correo",
        btn_copied: "¡Correo copiado!",
        btn_print: "Versión CV / Imprimir",
        role_badge: "Ingeniería de Software · Arte Técnico · Audio Procedural"
      },
      en: {
        hero_tag: "// ZERO-DEPENDENCY ARCHITECTURE",
        hero_title: "Where low-level rigor meets artistic expression.",
        hero_sub:
          "M.Sc. in Computer Science and Applied Mathematics. Building everything from measurement systems and reverse engineering to procedural sound synthesis and interactive illustration.",
        status_label: "AVAILABLE FOR PROJECTS & TECHNICAL ROLES",
        btn_copy_email: "Copy email",
        btn_copied: "Email copied!",
        btn_print: "Print / PDF View",
        role_badge: "Software Engineering · Technical Art · Procedural Audio"
      }
    };
  }

  template() {
    return `
      <header class="hero-card">
        <div class="hero-top">
          <span class="hero-tag mono" data-i18n="hero_tag"></span>
          <span class="status-pill mono">
            <span class="pulse-dot"></span>
            <span data-i18n="status_label"></span>
          </span>
        </div>

        <h1 data-i18n="hero_title"></h1>
        <p class="hero-sub" data-i18n="hero_sub"></p>

        <!-- Tarjeta de presentación / Contacto -->
        <div class="identity-bar">
          <div class="identity-info">
            <strong class="author-name">Ricardo Dalí Amaya Cárdenas</strong>
            <span class="role-badge mono" data-i18n="role_badge"></span>
          </div>

          <div class="contact-actions">
            <a href="https://github.com/dalienlaluna/PortafolioDali" target="_blank" rel="noopener" class="action-link mono">
              GitHub ↗
            </a>
            <button type="button" id="btn-email" class="action-btn mono" data-email="dali.amaya@hotmail.com">
              <span data-i18n="btn_copy_email"></span>
            </button>
            <button type="button" id="btn-print" class="action-btn secondary mono no-print" data-i18n="btn_print">
            </button>
          </div>
        </div>

        <!-- Datos de contacto visibles solo al imprimir en PDF -->
        <div class="print-only-contact mono">
          github.com · tu.correo@ejemplo.com
        </div>
      </header>
    `;
  }

  onReady() {
    const emailBtn = this.shadowRoot.getElementById("btn-email");
    const printBtn = this.shadowRoot.getElementById("btn-print");

    // Copiar correo al portapapeles con feedback inmediato
    emailBtn.addEventListener("click", async () => {
      const email = emailBtn.getAttribute("data-email");
      const labelSpan = emailBtn.querySelector("span");
      const lang = document.documentElement.lang || "es";

      try {
        await navigator.clipboard.writeText(email);
        labelSpan.textContent = this.translations[lang].btn_copied;
        emailBtn.classList.add("copied");

        setTimeout(() => {
          labelSpan.textContent = this.translations[lang].btn_copy_email;
          emailBtn.classList.remove("copied");
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });

    // Disparar vista limpia de impresión
    printBtn.addEventListener("click", () => window.print());
  }
}

customElements.define("sec-hero", SecHero);
