// js/core/BaseSectionComponent.js

// Hoja de estilos compartida en memoria (GPU/Navegador) para todas las secciones
const sharedSheet = new CSSStyleSheet();
sharedSheet.replaceSync(`
  :host {
    display: block;
    padding: 64px 0;
    border-top: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.1));
    scroll-margin-top: 80px; /* Compensa la barra flotante al navegar */
    opacity: 1;
    transition: opacity 0.25s ease;
  }

  /* Evita parpadeo visual mientras descarga el CSS propio del componente */
  :host([data-loading]) {
    opacity: 0;
    pointer-events: none;
  }

  @media print {
    :host {
      padding: 24px 0;
      border-top: 1px solid #ccc;
      break-inside: avoid;
    }
    /* Oculta controles interactivos dentro de cualquier sección al imprimir */
    button, input, select, .no-print {
      display: none !important;
    }
  }
`);

export class BaseSectionComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.adoptedStyleSheets = [sharedSheet];
    this._onLangChange = this._handleLangChange.bind(this);
  }

  /**
   * Ruta al archivo CSS específico del componente (opcional).
   * Sobrescribir en la clase hija: get cssPath() { return './css/components/mi-seccion.css'; }
   */
  get cssPath() {
    return null;
  }

  /**
   * Diccionario de traducciones de la sección.
   * Sobrescribir en la clase hija: get translations() { return { es: {...}, en: {...} }; }
   */
  get translations() {
    return { es: {}, en: {} };
  }

  /**
   * Plantilla HTML de la sección.
   * Sobrescribir en la clase hija.
   */
  template() {
    return "";
  }

  /**
   * Ciclo de vida nativo: se ejecuta al insertar la etiqueta en el HTML.
   */
  async connectedCallback() {
    this.setAttribute("data-loading", "");
    await this._mount();
    this.removeAttribute("data-loading");

    // Escucha el evento global de cambio de idioma desde js/i18n.js
    window.addEventListener("portfolio:lang-change", this._onLangChange);
    
    // Hook para que la clase hija conecte sus botones, canvas o Web Audio
    this.onReady();
  }

  disconnectedCallback() {
    window.removeEventListener("portfolio:lang-change", this._onLangChange);
    this.onDestroy();
  }

  async _mount() {
    const cssLink = this.cssPath
      ? `<link rel="stylesheet" href="${this.cssPath}" id="component-css">`
      : "";

    this.shadowRoot.innerHTML = `${cssLink}${this.template()}`;

    // Espera a que el CSS externo cargue antes de mostrar el componente
    if (this.cssPath) {
      const linkEl = this.shadowRoot.getElementById("component-css");
      await new Promise((resolve) => {
        if (linkEl.sheet) return resolve();
        linkEl.addEventListener("load", resolve, { once: true });
        linkEl.addEventListener("error", resolve, { once: true }); // No bloquea si falla
      });
    }

    // Aplica el idioma actual inmediatamente al montar
    const currentLang = document.documentElement.lang || "es";
    this.applyTranslations(currentLang);
  }

  _handleLangChange(event) {
    const lang = event.detail?.lang || "es";
    this.applyTranslations(lang);
    this.onLanguageChanged(lang);
  }

  /**
   * Busca automáticamente elementos con [data-i18n="clave"] dentro del Shadow DOM
   * y reemplaza su texto según el diccionario de la sección.
   */
  applyTranslations(lang) {
    const dict = this.translations[lang] || this.translations.es;
    if (!dict) return;

    this.shadowRoot.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });
  }

  // Métodos opcionales (Hooks) para sobrescribir en cada sección
  onReady() {}
  onDestroy() {}
  onLanguageChanged(lang) {}
}
