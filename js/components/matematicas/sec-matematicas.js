import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";
import "./markov-composer.js";
import "./automata-codegen.js";

class SecMatematicas extends BaseSectionComponent {
  constructor() {
    super();
    this.activeIndex = 0; // 0: Markov Composer, 1: Automata Codegen
    this.totalSlides = 2;
  }

  get cssPath() {
    return "./css/components/matematicas/sec-matematicas.css";
  }

  get translations() {
    return {
      es: {
        sec2_tag: "02 // MATEMÁTICAS APLICADAS, SEÑALES Y AUTÓMATAS",
        sec2_title: "Modelos Estocásticos, Análisis de Ondas y Autómatas",
        sec2_lead:
          "Antes de las redes neuronales masivas, la elegancia matemática resolvía problemas complejos con total determinismo y control: cadenas de Markov, síntesis de señales y máquinas de estados.",
        tab_0: "01 · Markov & Ondas",
        tab_1: "02 · Autómata AST",
        focus_hint: "Haz clic para enfocar este módulo"
      },
      en: {
        sec2_tag: "02 // APPLIED MATHEMATICS, SIGNALS & AUTOMATA",
        sec2_title: "Stochastic Models, Wave Analysis & Automata",
        sec2_lead:
          "Before massive neural networks, mathematical elegance solved complex problems with full determinism and control: Markov chains, signal synthesis, and state machines.",
        tab_0: "01 · Markov & Waves",
        tab_1: "02 · AST Automaton",
        focus_hint: "Click to focus this module"
      }
    };
  }

  template() {
    return `
      <div class="section-wrapper">
        <header class="math-header">
          <div class="header-copy">
            <span class="section-tag mono" data-i18n="sec2_tag"></span>
            <h2 class="section-title" data-i18n="sec2_title"></h2>
            <p class="section-lead" data-i18n="sec2_lead"></p>
          </div>

          <nav class="carousel-nav" aria-label="Navegación de módulos matemáticos">
            <button type="button" class="nav-arrow" id="btn-prev" aria-label="Anterior">◀</button>
            <div class="nav-dots">
              <button type="button" class="nav-pill active" data-slide="0" data-i18n="tab_0"></button>
              <button type="button" class="nav-pill" data-slide="1" data-i18n="tab_1"></button>
            </div>
            <button type="button" class="nav-arrow" id="btn-next" aria-label="Siguiente">▶</button>
          </nav>
        </header>

        <div class="carousel-viewport" id="viewport">
          <div class="carousel-track" id="track">
            <!-- Slide 0: Compositor de Markov + Síntesis Digital -->
            <div class="carousel-slide is-active" data-index="0">
              <div class="focus-shield" data-focus="0">
                <span class="focus-badge" data-i18n="focus_hint"></span>
              </div>
              <markov-composer></markov-composer>
            </div>

            <!-- Slide 1: Autómata de Decisión + Generador AST -->
            <div class="carousel-slide is-inactive" data-index="1">
              <div class="focus-shield" data-focus="1">
                <span class="focus-badge" data-i18n="focus_hint"></span>
              </div>
              <automata-codegen></automata-codegen>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  onReady() {
    this.bindCarouselEvents();
    this.updateCarouselPosition();
    window.addEventListener("resize", () => this.updateCarouselPosition());
  }

  setActiveSlide(idx) {
    const clamped = Math.max(0, Math.min(this.totalSlides - 1, idx));
    if (clamped === this.activeIndex) return;
    this.activeIndex = clamped;
    this.updateCarouselPosition();
  }

  updateCarouselPosition() {
    const root = this.shadowRoot;
    if (!root) return;

    const viewport = root.getElementById("viewport");
    const track = root.getElementById("track");
    const slides = root.querySelectorAll(".carousel-slide");
    const pills = root.querySelectorAll(".nav-pill");
    const btnPrev = root.getElementById("btn-prev");
    const btnNext = root.getElementById("btn-next");

    if (!viewport || !track || !slides.length) return;

    // Clases de foco / desenfoque lateral
    slides.forEach((slide, i) => {
      const active = i === this.activeIndex;
      slide.classList.toggle("is-active", active);
      slide.classList.toggle("is-inactive", !active);
    });

    // Actualizar botones y píldoras
    pills.forEach((pill, i) => {
      pill.classList.toggle("active", i === this.activeIndex);
    });
    if (btnPrev) btnPrev.disabled = this.activeIndex === 0;
    if (btnNext) btnNext.disabled = this.activeIndex === this.totalSlides - 1;

    // Cálculo exacto de desplazamiento horizontal:
    // Slide 0 queda alineado a la izquierda dejando asomar el Slide 1 a la derecha.
    // Slide 1 se alinea a la derecha dejando asomar el Slide 0 a la izquierda.
    const vpWidth = viewport.getBoundingClientRect().width;
    const slideWidth = slides[0].getBoundingClientRect().width;
    const gap = 28; // 1.75rem

    let offsetX = 0;
    if (this.activeIndex === 1) {
      offsetX = (slideWidth + gap) - (vpWidth - slideWidth);
    }

    track.style.transform = `translateX(${-Math.max(0, offsetX)}px)`;
  }

  bindCarouselEvents() {
    const root = this.shadowRoot;

    root.getElementById("btn-prev")?.addEventListener("click", () => {
      this.setActiveSlide(this.activeIndex - 1);
    });

    root.getElementById("btn-next")?.addEventListener("click", () => {
      this.setActiveSlide(this.activeIndex + 1);
    });

    root.querySelectorAll(".nav-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        this.setActiveSlide(Number(pill.dataset.slide));
      });
    });

    root.querySelectorAll(".focus-shield").forEach((shield) => {
      shield.addEventListener("click", () => {
        this.setActiveSlide(Number(shield.dataset.focus));
      });
    });
  }
}

customElements.define("sec-matematicas", SecMatematicas);
