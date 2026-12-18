import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";
import "./arkanoid-arcade.js";
import "./tech-art-3d-engine.js";

class SecArteJuegos extends BaseSectionComponent {
  constructor() {
    super();
    this.activeIndex = 0;
    this.totalSlides = 2;
  }

  get cssPath() {
    return "./css/components/arte/sec-arte-juegos.css";
  }

  get translations() {
    return {
      es: {
        sec3_tag: "03 // ARTE TÉCNICO, JUEGOS Y ANIMACIÓN",
        sec3_title: "Arcade Zero-Library y Motor 3D Matemático",
        sec3_lead:
          "Del desarrollo de videojuegos clásicos en Visual Basic y animaciones en Flash al modelado 3D en Blender y motores geométricos en JavaScript puro.",
        tab_0: "01 · Arkanoid Engine",
        tab_1: "02 · Motor 3D por Ecuaciones",
        focus_hint: "Haz clic para enfocar este módulo"
      },
      en: {
        sec3_tag: "03 // TECHNICAL ART, GAMES & ANIMATION",
        sec3_title: "Zero-Library Arcade & Mathematical 3D Engine",
        sec3_lead:
          "From classic Visual Basic games and Flash animations to 3D modeling in Blender and pure JavaScript geometric engines.",
        tab_0: "01 · Arkanoid Engine",
        tab_1: "02 · Equation 3D Engine",
        focus_hint: "Click to focus this module"
      }
    };
  }

  template() {
    return `
      <div class="section-wrapper">
        <header class="art-header">
          <div class="header-copy">
            <span class="section-tag mono" data-i18n="sec3_tag"></span>
            <h2 class="section-title" data-i18n="sec3_title"></h2>
            <p class="section-lead" data-i18n="sec3_lead"></p>
          </div>

          <nav class="carousel-nav" aria-label="Navegación de Arte y Juegos">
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
            <!-- Slide 0: Arkanoid Arcade -->
            <div class="carousel-slide is-active" data-index="0">
              <div class="focus-shield" data-focus="0">
                <span class="focus-badge" data-i18n="focus_hint"></span>
              </div>
              <arkanoid-arcade></arkanoid-arcade>
            </div>

            <!-- Slide 1: Motor 3D por Ecuaciones en Canvas 2D -->
            <div class="carousel-slide is-inactive" data-index="1">
              <div class="focus-shield" data-focus="1">
                <span class="focus-badge" data-i18n="focus_hint"></span>
              </div>
              <tech-art-3d-engine></tech-art-3d-engine>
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
    const viewport = root?.getElementById("viewport");
    const track = root?.getElementById("track");
    const slides = root?.querySelectorAll(".carousel-slide");
    const pills = root?.querySelectorAll(".nav-pill");
    const btnPrev = root?.getElementById("btn-prev");
    const btnNext = root?.getElementById("btn-next");

    if (!viewport || !track || !slides?.length) return;

    slides.forEach((slide, i) => {
      const active = i === this.activeIndex;
      slide.classList.toggle("is-active", active);
      slide.classList.toggle("is-inactive", !active);
    });

    pills.forEach((pill, i) => pill.classList.toggle("active", i === this.activeIndex));
    if (btnPrev) btnPrev.disabled = this.activeIndex === 0;
    if (btnNext) btnNext.disabled = this.activeIndex === this.totalSlides - 1;

    const vpWidth = viewport.getBoundingClientRect().width;
    const slideWidth = slides[0].getBoundingClientRect().width;
    const gap = 28;

    let offsetX = 0;
    if (this.activeIndex === 1) {
      offsetX = (slideWidth + gap) - (vpWidth - slideWidth);
    }

    track.style.transform = `translateX(${-Math.max(0, offsetX)}px)`;
  }

  bindCarouselEvents() {
    const root = this.shadowRoot;
    root.getElementById("btn-prev")?.addEventListener("click", () => this.setActiveSlide(this.activeIndex - 1));
    root.getElementById("btn-next")?.addEventListener("click", () => this.setActiveSlide(this.activeIndex + 1));
    root.querySelectorAll(".nav-pill").forEach((pill) => {
      pill.addEventListener("click", () => this.setActiveSlide(Number(pill.dataset.slide)));
    });
    root.querySelectorAll(".focus-shield").forEach((shield) => {
      shield.addEventListener("click", () => this.setActiveSlide(Number(shield.dataset.focus)));
    });
  }
}

customElements.define("sec-arte-juegos", SecArteJuegos);
