// js/components/sec-hero.js
import { BaseSectionComponent } from "../core/BaseSectionComponent.js";

const TECH_STACK = [
  // .NET & Bajo Nivel
  { label: "C# .NET", color: "#a78bfa", font: "700 14px ui-monospace, monospace", target: "sistemas" },
  { label: "Net Core", color: "#c084fc", font: "600 13px ui-monospace, monospace", target: "sistemas" },
  { label: "Net Framework", color: "#9333ea", font: "600 12px ui-monospace, monospace", target: "sistemas" },
  { label: "ASP", color: "#38bdf8", font: "700 13px ui-monospace, monospace", target: "sistemas" },
  { label: "Razor", color: "#7dd3fc", font: "600 13px system-ui, sans-serif", target: "sistemas" },
  { label: "EntityFramework", color: "#818cf8", font: "600 12px system-ui, sans-serif", target: "sistemas" },
  { label: "Dapper", color: "#60a5fa", font: "600 13px ui-monospace, monospace", target: "sistemas" },
  { label: "VB .NET", color: "#38bdf8", font: "600 13px ui-monospace, monospace", target: "sistemas" },
  { label: "VB6", color: "#7dd3fc", font: "700 13px ui-monospace, monospace", target: "sistemas" },
  { label: "VBA", color: "#bae6fd", font: "600 12px ui-monospace, monospace", target: "sistemas" },
  { label: "C++", color: "#3b82f6", font: "700 15px ui-monospace, monospace", target: "sistemas" },
  { label: "MSIL", color: "#22d3ee", font: "700 14px ui-monospace, monospace", target: "sistemas" },
  { label: "Ingeniería Inversa", color: "#06b6d4", font: "700 13px ui-monospace, monospace", target: "sistemas" },

  // Web & Mobile
  { label: "JS", color: "#facc15", font: "700 15px system-ui, sans-serif", target: "arte" },
  { label: "TS", color: "#60a5fa", font: "700 15px system-ui, sans-serif", target: "sistemas" },
  { label: "HTML5", color: "#fb923c", font: "700 13px system-ui, sans-serif", target: "arte" },
  { label: "CSS", color: "#38bdf8", font: "700 13px system-ui, sans-serif", target: "arte" },
  { label: "Angular", color: "#f87171", font: "700 14px system-ui, sans-serif", target: "sistemas" },
  { label: "Vue", color: "#34d399", font: "700 14px system-ui, sans-serif", target: "sistemas" },
  { label: "Node", color: "#4ade80", font: "600 13px ui-monospace, monospace", target: "sistemas" },
  { label: "Flutter", color: "#38bdf8", font: "600 13px system-ui, sans-serif", target: "arte" },
  { label: "REST API", color: "#2dd4bf", font: "600 12px ui-monospace, monospace", target: "sistemas" },

  // Datos & Infraestructura
  { label: "T-SQL", color: "#93c5fd", font: "700 13px ui-monospace, monospace", target: "sistemas" },
  { label: "SQL Server", color: "#f87171", font: "600 13px system-ui, sans-serif", target: "sistemas" },
  { label: "Access", color: "#fb7185", font: "600 12px system-ui, sans-serif", target: "sistemas" },
  { label: "PowerBI", color: "#fbbf24", font: "700 13px system-ui, sans-serif", target: "matematicas" },
  { label: "Excel", color: "#34d399", font: "600 13px system-ui, sans-serif", target: "matematicas" },
  { label: "Scraping", color: "#a3e635", font: "600 12px ui-monospace, monospace", target: "sistemas" },
  { label: "Docker", color: "#38bdf8", font: "600 13px ui-monospace, monospace", target: "sistemas" },

  // Matemáticas, Ciencia de Datos & IA
  { label: "Python", color: "#fde047", font: "700 14px system-ui, sans-serif", target: "matematicas" },
  { label: "Matlab", color: "#fb923c", font: "italic 700 14px Georgia, serif", target: "matematicas" },
  { label: "R", color: "#60a5fa", font: "italic 700 15px Georgia, serif", target: "matematicas" },
  { label: "ollama", color: "#e2e8f0", font: "700 13px ui-monospace, monospace", target: "matematicas" },
  { label: "LMStudio", color: "#c4b5fd", font: "600 13px ui-monospace, monospace", target: "matematicas" },
  { label: "ComfyUI", color: "#2dd4bf", font: "600 13px ui-monospace, monospace", target: "matematicas" },
  { label: "Copilot", color: "#a5f3fc", font: "600 13px system-ui, sans-serif", target: "matematicas" },
  { label: "Ruby", color: "#fb7185", font: "600 13px Georgia, serif", target: "matematicas" },

  // 3D & Motores de Videojuegos
  { label: "Blender", color: "#fb923c", font: "700 14px system-ui, sans-serif", target: "arte" },
  { label: "Unreal Engine", color: "#cbd5e1", font: "700 13px system-ui, sans-serif", target: "arte" },
  { label: "Unity3d", color: "#94a3b8", font: "700 13px system-ui, sans-serif", target: "arte" },
  { label: "Godot", color: "#38bdf8", font: "700 14px system-ui, sans-serif", target: "arte" }
];

class SecHero extends BaseSectionComponent {
  constructor() {
    super();
    this._rafId = null;
    this._nodes = [];
    this._rotX = 0.22;
    this._rotY = 0;
    this._velX = 0.0012;
    this._velY = 0.0042;
    this._isDragging = false;
    this._lastPointer = { x: 0, y: 0 };
    this._hoveredNode = null;
  }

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
        role_badge: "Ingeniería de Software · Arte Técnico",
        globe_hint: "ARRASTRA O TOCA UN NODO · 41 TECNOLOGÍAS"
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
        role_badge: "Software Engineering · Technical Art",
        globe_hint: "DRAG OR CLICK A NODE · 41 TECHNOLOGIES"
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

        <div class="hero-main-grid">
          <div class="hero-copy">
            <h1 data-i18n="hero_title"></h1>
            <p class="hero-sub" data-i18n="hero_sub"></p>
          </div>

          <div class="globe-stage">
            <div class="globe-glow"></div>
            <canvas id="tech-globe" aria-label="Esfera interactiva de tecnologías"></canvas>
            <span class="globe-hint mono" data-i18n="globe_hint"></span>
          </div>
        </div>

        <!-- Tarjeta de presentación / Contacto -->
        <div class="identity-bar">
          <div class="identity-info">
            <strong class="author-name">Ricardo Dalí Amaya Cárdenas</strong>
            <span class="role-badge mono" data-i18n="role_badge"></span>
          </div>

          <div class="contact-actions">
            <a href="https://github.com/dalienlaluna" target="_blank" rel="noopener" class="action-link mono">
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
          https://github.com/dalienlaluna · dali.amaya@hotmail.com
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

    // Inicializar esfera 3D de tecnologías
    this._initTechGlobe();
  }

  onDestroy() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._resizeObserver?.disconnect();
  }

  _initTechGlobe() {
    const canvas = this.shadowRoot.getElementById("tech-globe");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // 1. Distribución uniforme en esfera de Fibonacci
    const count = TECH_STACK.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    this._nodes = TECH_STACK.map((item, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;

      return {
        ...item,
        bx: Math.cos(theta) * radiusAtY,
        by: y,
        bz: Math.sin(theta) * radiusAtY,
        sx: 0,
        sy: 0,
        sz: 0,
        scale: 1
      };
    });

    // 2. Ajuste HiDPI responsivo
    let size = 340;
    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      size = Math.max(220, Math.min(rect.width || 340, rect.height || 340));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    this._resizeObserver = new ResizeObserver(updateSize);
    this._resizeObserver.observe(canvas);

    // 3. Eventos de puntero (rotación interactiva + detección de hover/clic)
    let pointerDownPos = { x: 0, y: 0 };

    const getLocalPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    canvas.addEventListener("pointerdown", (e) => {
      this._isDragging = true;
      const pos = getLocalPos(e);
      this._lastPointer = pos;
      pointerDownPos = pos;
    });

    window.addEventListener("pointerup", () => {
      this._isDragging = false;
    });

    canvas.addEventListener("pointermove", (e) => {
      const pos = getLocalPos(e);

      if (this._isDragging) {
        const dx = pos.x - this._lastPointer.x;
        const dy = pos.y - this._lastPointer.y;
        this._velY = dx * 0.008;
        this._velX = -dy * 0.008;
        this._rotY += this._velY;
        this._rotX += this._velX;
        this._lastPointer = pos;
        return;
      }

      // Detectar nodo cercano al puntero
      let closest = null;
      let minDist = 28;
      for (const node of this._nodes) {
        if (node.sz < -0.1) continue; // Ignorar los de la cara trasera
        const dist = Math.hypot(pos.x - node.sx, pos.y - node.sy);
        if (dist < minDist) {
          minDist = dist;
          closest = node;
        }
      }
      this._hoveredNode = closest;
      canvas.style.cursor = closest ? "pointer" : "grab";
    });

    canvas.addEventListener("pointerleave", () => {
      this._hoveredNode = null;
    });

    canvas.addEventListener("click", (e) => {
      const pos = getLocalPos(e);
      // Evitar disparar clic si fue un arrastre largo
      if (Math.hypot(pos.x - pointerDownPos.x, pos.y - pointerDownPos.y) > 8) return;

      if (this._hoveredNode?.target) {
        const targetEl = document.getElementById(this._hoveredNode.target);
        targetEl?.scrollIntoView({ behavior: "smooth" });
      }
    });

    // 4. Bucle de proyección 3D -> 2D
    const render = () => {
      ctx.clearRect(0, 0, size, size);

      if (!this._isDragging && !this._hoveredNode) {
        // Amortiguación suave hacia velocidad crucero
        this._velY += (0.0038 - this._velY) * 0.03;
        this._velX += (0.0008 - this._velX) * 0.03;
        this._rotY += this._velY;
        this._rotX += this._velX;
      }

      const cx = size * 0.5;
      const cy = size * 0.5;
      const sphereRadius = size * 0.37;
      const focal = size * 1.15;

      const sinX = Math.sin(this._rotX);
      const cosX = Math.cos(this._rotX);
      const sinY = Math.sin(this._rotY);
      const cosY = Math.cos(this._rotY);

      const isLight = document.documentElement.getAttribute("data-theme") === "light";

      // Anillo ecuatorial sutil de referencia orbital
      ctx.save();
      ctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, sphereRadius * 1.04, sphereRadius * 0.34, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Rotar y proyectar cada nodo
      for (const n of this._nodes) {
        // Rotación alrededor de Y
        const x1 = n.bx * cosY - n.bz * sinY;
        const z1 = n.bz * cosY + n.bx * sinY;
        // Rotación alrededor de X
        const y2 = n.by * cosX - z1 * sinX;
        const z2 = z1 * cosX + n.by * sinX;

        const scale = focal / (focal - z2 * sphereRadius);
        n.sx = cx + x1 * sphereRadius * scale;
        n.sy = cy + y2 * sphereRadius * scale;
        n.sz = z2;
        n.scale = scale;
      }

      // Ordenar de atrás hacia adelante (Painter's algorithm)
      const sorted = [...this._nodes].sort((a, b) => a.sz - b.sz);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const n of sorted) {
        const isHovered = this._hoveredNode === n;
        // Profundidad normalizada [0 = atrás, 1 = frente]
        const depth = (n.sz + 1) * 0.5;
        const alpha = isHovered ? 1 : 0.2 + depth * 0.8;

        ctx.save();
        ctx.translate(n.sx, n.sy);
        const finalScale = n.scale * (isHovered ? 1.24 : 0.88 + depth * 0.22);
        ctx.scale(finalScale, finalScale);
        ctx.globalAlpha = alpha;

        // Punto orbital junto al texto
        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(0, -11, isHovered ? 2.6 : 1.7, 0, Math.PI * 2);
        ctx.fill();

        // Etiqueta de tecnología
        ctx.font = n.font;
        if (isHovered || depth > 0.65) {
          ctx.shadowColor = n.color;
          ctx.shadowBlur = isHovered ? 12 : 4;
        }
        // En tema claro oscurecemos ligeramente tonos muy pálidos para mantener contraste
        ctx.fillStyle = isLight && depth > 0.5 ? "#0f172a" : n.color;
        ctx.fillText(n.label, 0, 2);

        ctx.restore();
      }

      this._rafId = requestAnimationFrame(render);
    };

    this._rafId = requestAnimationFrame(render);
  }
}

customElements.define("sec-hero", SecHero);
