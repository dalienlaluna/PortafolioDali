// js/components/sec-sistemas.js
import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";
import "./il-patch-inspector.js";
import "./serial-telemetry-sim.js";

class SecSistemas extends BaseSectionComponent {
  constructor() {
    super();
    this._currentIndex = 0;
    this._totalSlides = 2;
  }

  get cssPath() {
    return "./css/components/sistemas/sec-sistemas.css";
  }

  get translations() {
    return {
      es: {
        tag: "// INGENIERÍA DE BAJO NIVEL & HARDWARE",
        title: "I. Sistemas, Hardware e Ingeniería Inversa",
        desc: "Rescate de software legado mediante inspección de bytecode MSIL y comunicación serial en tiempo real con protocolos automotrices de medición ambiental.",
        mod_il: "01. Rescate Legacy & MSIL",
        mod_serial: "02. Telemetría Serial & OBD-II",
        prev_label: "Módulo anterior",
        next_label: "Siguiente módulo"
      },
      en: {
        tag: "// LOW-LEVEL ENGINEERING & HARDWARE",
        title: "I. Systems, Hardware & Reverse Engineering",
        desc: "Legacy software rescue via MSIL bytecode inspection and real-time serial communication with automotive environmental testing protocols.",
        mod_il: "01. Legacy Rescue & MSIL",
        mod_serial: "02. Serial Telemetry & OBD-II",
        prev_label: "Previous module",
        next_label: "Next module"
      }
    };
  }

  template() {
    return `
      <div class="section-shell">
        <div class="section-header">
          <span class="section-tag mono" data-i18n="tag"></span>
          <h2 data-i18n="title"></h2>
          <p class="section-desc" data-i18n="desc"></p>
        </div>

        <!-- Barra de navegación del carrusel -->
        <div class="carousel-controls">
          <div class="module-pills" role="tablist">
            <button type="button" class="pill-btn active" data-slide="0" data-i18n="mod_il"></button>
            <button type="button" class="pill-btn" data-slide="1" data-i18n="mod_serial"></button>
          </div>

          <div class="nav-arrows mono">
            <button type="button" class="arrow-btn" id="btn-prev" aria-label="Anterior">←</button>
            <span class="slide-counter" id="slide-counter">1 / 2</span>
            <button type="button" class="arrow-btn" id="btn-next" aria-label="Siguiente">→</button>
          </div>
        </div>

        <!-- Pista horizontal del carrusel -->
        <div class="carousel-track" id="carousel-track">
          <div class="carousel-slide is-active" data-index="0" data-topic="il-patch">
            <il-patch-inspector></il-patch-inspector>
          </div>
          <div class="carousel-slide" data-index="1" data-topic="serial-telemetry">
            <serial-telemetry-sim></serial-telemetry-sim>
          </div>
        </div>
      </div>
    `;
  }

  onReady() {
    this._track = this.shadowRoot.getElementById("carousel-track");
    this._slides = Array.from(this.shadowRoot.querySelectorAll(".carousel-slide"));
    this._pills = Array.from(this.shadowRoot.querySelectorAll(".pill-btn"));
    this._counter = this.shadowRoot.getElementById("slide-counter");

    // Clic en botones de módulo
    this._pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const idx = Number(pill.dataset.slide);
        this.goToSlide(idx);
      });
    });

    // Flechas anterior / siguiente
    this.shadowRoot.getElementById("btn-prev").addEventListener("click", () => {
      const nextIdx = (this._currentIndex - 1 + this._totalSlides) % this._totalSlides;
      this.goToSlide(nextIdx);
    });

    this.shadowRoot.getElementById("btn-next").addEventListener("click", () => {
      const nextIdx = (this._currentIndex + 1) % this._totalSlides;
      this.goToSlide(nextIdx);
    });

    // Detectar deslizamiento táctil (swipe en móvil) para sincronizar estado
    let scrollDebounce = null;
    this._track.addEventListener(
      "scroll",
      () => {
        clearTimeout(scrollDebounce);
        scrollDebounce = setTimeout(() => {
          const width = this._track.clientWidth || 1;
          const detected = Math.round(this._track.scrollLeft / width);
          if (detected !== this._currentIndex && detected >= 0 && detected < this._totalSlides) {
            this._syncUI(detected);
          }
        }, 80);
      },
      { passive: true }
    );
  }

  goToSlide(index) {
    if (!this._track) return;
    const width = this._track.clientWidth;
    this._track.scrollTo({
      left: index * width,
      behavior: "smooth"
    });
    this._syncUI(index);
  }

  _syncUI(index) {
    this._currentIndex = index;

    this._slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === index);
    });

    this._pills.forEach((pill, i) => {
      pill.classList.toggle("active", i === index);
    });

    if (this._counter) {
      this._counter.textContent = `${index + 1} / ${this._totalSlides}`;
    }

    // Notificar al asistente animado (<companion-assistant>) si escucha cambios de carrusel
    const topic = this._slides[index]?.dataset.topic || "";
    window.dispatchEvent(
      new CustomEvent("portfolio:carousel-change", {
        detail: { section: "sistemas", index, topic }
      })
    );
  }
}

customElements.define("sec-sistemas", SecSistemas);
