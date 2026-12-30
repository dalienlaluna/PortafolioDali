import { BaseSectionComponent } from "../core/BaseSectionComponent.js";

const POSES = {
  idle: {
    hipY: 0, hipRot: 0, torsoRot: 0, headRot: 0,
    lArm: 14, lElbow: -18, lHand: 0,
    rArm: -14, rElbow: 18, rHand: 0
  },
  wave: {
    hipY: -2, hipRot: -3, torsoRot: -4, headRot: 6,
    lArm: 16, lElbow: -20, lHand: 0,
    rArm: -125, rElbow: -35, rHand: 15
  },
  explain: {
    hipY: -1, hipRot: 2, torsoRot: 3, headRot: -4,
    lArm: 42, lElbow: -58, lHand: -12,
    rArm: -48, rElbow: 52, rHand: 12
  },
  point: {
    hipY: -1, hipRot: -4, torsoRot: -6, headRot: -5,
    lArm: 68, lElbow: -22, lHand: -15,
    rArm: -16, rElbow: 24, rHand: 0
  },
  excited: {
    hipY: -4, hipRot: 0, torsoRot: 0, headRot: 4,
    lArm: 115, lElbow: -35, lHand: -10,
    rArm: -115, rElbow: 35, rHand: 10
  },
  thinking: {
    hipY: 0, hipRot: 3, torsoRot: 4, headRot: 9,
    lArm: 18, lElbow: -25, lHand: 0,
    rArm: -35, rElbow: 95, rHand: 20
  }
};

const CONTEXT_DATA = {
  inicio: {
    badge: { es: "BIENVENIDA", en: "WELCOME" },
    intro: {
      es: "¡Hola! Soy tu guía técnico. Explora las secciones o elige un tema aquí abajo.",
      en: "Hi! I'm your tech guide. Explore the sections or pick a topic below."
    },
    anim: "wave",
    expr: "happy",
    topics: [
      {
        label: { es: "¿Qué hay aquí?", en: "What's inside?" },
        text: {
          es: "Un recorrido desde ingeniería de bajo nivel y matemáticas hasta videojuegos y arte procedural.",
          en: "A journey from low-level engineering and math to video games and procedural art."
        },
        anim: "explain",
        expr: "happy"
      },
      {
        label: { es: "Arquitectura", en: "Architecture" },
        text: {
          es: "Todo corre en Web Components nativos con Shadow DOM, cero librerías y menos de 300 KB.",
          en: "Everything runs on native Web Components with Shadow DOM, zero libraries, under 300 KB."
        },
        anim: "point",
        expr: "curious"
      }
    ]
  },
  sistemas: {
    badge: { es: "I. SISTEMAS", en: "I. SYSTEMS" },
    intro: {
      es: "Aquí entramos al metal: ingeniería inversa de binario .NET y telemetría vehicular.",
      en: "Getting close to the metal: .NET binary reverse engineering and vehicle telemetry."
    },
    anim: "point",
    expr: "curious",
    topics: [
      {
        label: { es: "Rescate MSIL", en: "MSIL Rescue" },
        text: {
          es: "Inspecciona cómo se parcha código legado compilado sin tener el código fuente original.",
          en: "Inspect how compiled legacy code gets patched without having the original source code."
        },
        anim: "explain",
        expr: "neutral"
      },
      {
        label: { es: "Telemetría OBD", en: "OBD Telemetry" },
        text: {
          es: "Simulación en vivo de protocolos seriales y análisis de gases bajo normativa ambiental.",
          en: "Live simulation of serial protocols and exhaust gas analysis under emissions standards."
        },
        anim: "point",
        expr: "curious"
      }
    ]
  },
  matematicas: {
    badge: { es: "II. MATEMÁTICAS", en: "II. MATHEMATICS" },
    intro: {
      es: "Modelos estocásticos, cadenas de Markov e IA clásica visualizadas en tiempo real.",
      en: "Stochastic models, Markov chains, and classical AI visualized in real time."
    },
    anim: "thinking",
    expr: "curious",
    topics: [
      {
        label: { es: "Procesos", en: "Processes" },
        text: {
          es: "Observa cómo las matrices de transición gobiernan estados probabilísticos paso a paso.",
          en: "Watch how transition matrices govern probabilistic states step by step."
        },
        anim: "explain",
        expr: "neutral"
      }
    ]
  },
  arte: {
    badge: { es: "III. ARTE & AUDIO", en: "III. ART & AUDIO" },
    intro: {
      es: "Matemáticas en movimiento: videojuegos en Canvas 2D y síntesis procedural.",
      en: "Math in motion: Canvas 2D arcade games and procedural synthesis."
    },
    anim: "excited",
    expr: "happy",
    topics: [
      {
        label: { es: "Carrusel", en: "Carousel" },
        text: {
          es: "Usa las flechas del carrusel para alternar entre los demos jugables y visuales.",
          en: "Use the carousel arrows to switch between playable and visual demos."
        },
        anim: "point",
        expr: "happy"
      }
    ]
  },
  "arte-arkanoid": {
    badge: { es: "ARKANOID 2D", en: "ARKANOID 2D" },
    intro: {
      es: "¡Un clásico arcade programado desde cero con físicas propias y audio sintetizado!",
      en: "An arcade classic coded from scratch with custom physics and synthesized audio!"
    },
    anim: "excited",
    expr: "happy",
    topics: [
      {
        label: { es: "Físicas", en: "Physics" },
        text: {
          es: "Incluye deformación elástica (squash & stretch), ondas de choque y generación simétrica.",
          en: "Features elastic squash & stretch, shockwaves, and symmetric procedural levels."
        },
        anim: "explain",
        expr: "curious"
      }
    ]
  },
  analitica:{
    badge: { es: "IV. ANALÍTICA & SIMULACIÓN", en: "IV. ANALYTICS & SIMULATION" },
    intro: {
      es: "Simulación estocástica en tiempo real con llegadas tipo Poisson, selección de anaqueles y teoría de colas en 3 cajas.",
      en: "Real-time stochastic simulation with Poisson arrivals, weighted shelf selection, and 3-lane queuing theory."
    },
    anim: "explain",
    expr: "happy"    
  },
  humano: {
    badge: { es: "V. RINCÓN HUMANO", en: "V. HUMAN CORNER" },
    intro: {
      es: "El lado orgánico: poesía, ilustración y escenas animadas sincronizadas al espectro de audio.",
      en: "The organic side: poetry, illustration, and animated scenes synced to the audio spectrum."
    },
    anim: "wave",
    expr: "happy",
    topics: [
      {
        label: { es: "Audio Reactivo", en: "Audio Reactive" },
        text: {
          es: "Cada astro, estela y verso reacciona en tiempo real a frecuencias graves, medias y agudas.",
          en: "Every star, trail, and verse reacts in real time to bass, mid, and high frequencies."
        },
        anim: "explain",
        expr: "happy"
      }
    ]
  },
  footer: {
    badge: { es: "Footer", en: "Footer" },    
    intro:
      {
        es: "¡Llegaste al final! Dato transparente: El humano diseñasó la arquitectura sin librerías, los modelos matemáticos y el arte; yo ayudé a picar el código modular y cazar bugs juntos.",
        en: "You made it to the end! Full disclosure: The hueman designed the zero-library architecture, math models, and artwork; I helped write the modular code and squash bugs together."
      },
    anim: "wave",
    expr: "happy", // O la expresión positiva que tengas en tu carpeta assets/companion/
    
    
    
  }
};

class CompanionAssistant extends BaseSectionComponent {
  constructor() {
    super();
    this._currentContext = "inicio";
    this._activeTopicIdx = -1;
    this._targetAnim = "wave";
    this._currentExpr = "happy";
    this._rafId = null;
    this._startTime = performance.now();

    // Estado interpolado actual del rig
    this._pose = { ...POSES.idle };
    

    this._onContextEvent = (e) => {
      const ctx = e.detail?.context;
      console.log("CompanionAssistant: context event received:", ctx);
      if (ctx && CONTEXT_DATA[ctx]) {
        this.setContext(ctx);
      }
    };
    // Estado de mirada (-1 a 1) y giro de engranes por scroll
    this._lookTarget = { x: 0, y: 0 };
    this._lookCurrent = { x: 0, y: 0 };
    this._lookResetTimer = null;
    this._gearAngle = 0;

    this._onPointerLook = (e) => {
      if (!this._rigViewport) return;
      const rect = this._rigViewport.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.35; // Altura de la cabeza

      const dx = (e.clientX - cx) / 260;
      const dy = (e.clientY - cy) / 220;
      this._lookTarget.x = Math.max(-1, Math.min(1, dx));
      this._lookTarget.y = Math.max(-1, Math.min(1, dy));

      // En pantallas táctiles (pointerdown), regresa suavemente al frente tras 1.6s
      if (e.pointerType !== "mouse") {
        clearTimeout(this._lookResetTimer);
        this._lookResetTimer = setTimeout(() => {
          this._lookTarget.x = 0;
          this._lookTarget.y = 0;
        }, 1600);
      }
    };

    this._onScrollGears = () => {
      this._gearAngle = window.scrollY * 0.22;
    };
  }

  get cssPath() {
    return "./css/components/companion-assistant.css";
  }

  get translations() {
    return {
      es: {
        invoke_label: "Asistente",
        hide_title: "Ocultar asistente"
      },
      en: {
        invoke_label: "Assistant",
        hide_title: "Hide assistant"
      }
    };
  }

  template() {
    return `
      <div class="assistant-wrapper" id="wrapper">
        <button type="button" class="invoke-btn" id="invoke-btn">
          <span>💬</span>
          <span data-i18n="invoke_label"></span>
        </button>

        <div class="stage-container" id="stage">
          <div class="speech-bubble">
            <div class="bubble-header">
              <span class="context-badge mono" id="ctx-badge"></span>
              <button type="button" class="hide-btn" id="hide-btn" title="Ocultar">✕</button>
            </div>
            <p class="bubble-text" id="bubble-text"></p>
            <div class="topic-chips" id="topic-chips"></div>
          </div>

          <div class="rig-viewport" id="rig-viewport" title="Click">
            <div class="rig-gears" aria-hidden="true">
              <svg class="gear-svg gear-main" id="gear-main" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="30" />
                <circle cx="50" cy="50" r="14" />
                <path d="M50 8v10M50 82v10M8 50h10M82 50h10M20.3 20.3l7.1 7.1M72.6 72.6l7.1 7.1M79.7 20.3l-7.1 7.1M27.4 72.6l-7.1 7.1" stroke-width="6" stroke-linecap="round"/>
              </svg>
              <svg class="gear-svg gear-sub" id="gear-sub" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="28" />
                <circle cx="50" cy="50" r="10" />
                <path d="M50 10v10M50 80v10M10 50h10M80 50h10M21.7 21.7l7 7M71.3 71.3l7 7M78.3 21.7l-7 7M28.7 71.3l-7 7" stroke-width="7" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="rig-root">
              <div class="joint-hip" id="j-hip">
                <div class="joint-torso" id="j-torso">
                  <div class="torso-core"></div>

                  <div class="joint-head" id="j-head">
                    <img class="face-sprite" id="face-img" alt="" hidden />
                    <div class="face-fallback" id="face-fallback" data-expr="happy">
                      <span class="eye"></span>
                      <span class="eye"></span>
                    </div>
                  </div>

                  <div class="joint-arm left" id="j-larm">
                    <div class="joint-elbow" id="j-lelbow">
                      <div class="joint-hand" id="j-lhand"></div>
                    </div>
                  </div>

                  <div class="joint-arm right" id="j-rarm">
                    <div class="joint-elbow" id="j-relbow">
                      <div class="joint-hand" id="j-rhand"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  onReady() {
    this._wrapper = this.shadowRoot.getElementById("wrapper");
    this._invokeBtn = this.shadowRoot.getElementById("invoke-btn");
    this._hideBtn = this.shadowRoot.getElementById("hide-btn");
    this._badgeEl = this.shadowRoot.getElementById("ctx-badge");
    this._textEl = this.shadowRoot.getElementById("bubble-text");
    this._chipsEl = this.shadowRoot.getElementById("topic-chips");
    this._rigViewport = this.shadowRoot.getElementById("rig-viewport");

    this._faceImg = this.shadowRoot.getElementById("face-img");
    this._faceFallback = this.shadowRoot.getElementById("face-fallback");

    this._gearMain = this.shadowRoot.getElementById("gear-main");
    this._gearSub = this.shadowRoot.getElementById("gear-sub");
    this._eyes = this.shadowRoot.querySelectorAll(".eye");

    this._joints = {
      hip: this.shadowRoot.getElementById("j-hip"),
      torso: this.shadowRoot.getElementById("j-torso"),
      head: this.shadowRoot.getElementById("j-head"),
      lArm: this.shadowRoot.getElementById("j-larm"),
      lElbow: this.shadowRoot.getElementById("j-lelbow"),
      lHand: this.shadowRoot.getElementById("j-lhand"),
      rArm: this.shadowRoot.getElementById("j-rarm"),
      rElbow: this.shadowRoot.getElementById("j-relbow"),
      rHand: this.shadowRoot.getElementById("j-rhand")
    };

    // Flujo inicial: Escritorio visible, Móvil oculto
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    this.setVisible(!isMobile);

    this._hideBtn.addEventListener("click", () => this.setVisible(false));
    this._invokeBtn.addEventListener("click", () => {
      this.setVisible(true);
      this._triggerAnim("wave");
    });

    // Interacción directa al tocar al personaje
    this._rigViewport.addEventListener("click", () => {
      const anims = ["wave", "excited", "explain", "thinking"];
      const next = anims[Math.floor(Math.random() * anims.length)];
      this._triggerAnim(next);
    });

    // Respaldo automático si el WebP facial aún no existe
    this._faceImg.addEventListener("load", () => {
      this._faceImg.hidden = false;
      this._faceFallback.style.display = "none";
    });
    this._faceImg.addEventListener("error", () => {
      this._faceImg.hidden = true;
      this._faceFallback.style.display = "flex";
    });

    //Easter egg: si el usuario encuentra el huevo de pascua, cambia la expresión y dice algo divertido
     window.addEventListener("portfolio:easter-egg-found", () => {
      this.setExpression?.("surprised");
      this.say?.(
        document.documentElement.lang === "en"
          ? "Wait... did a literal Easter egg just pop up behind the footer?!"
          : "Espera... ¿acaba de asomarse un huevo de pascua literal detrás del footer?!"
      );
    });

    window.addEventListener("pointermove", this._onPointerLook, { passive: true });
    window.addEventListener("pointerdown", this._onPointerLook, { passive: true });
    window.addEventListener("scroll", this._onScrollGears, { passive: true });

    window.addEventListener("portfolio:companion-context", this._onContextEvent);

    this.setContext("inicio");
    this._startLoop();
  }

  onDestroy() {
    window.removeEventListener("pointermove", this._onPointerLook);
    window.removeEventListener("pointerdown", this._onPointerLook);
    window.removeEventListener("scroll", this._onScrollGears);
    clearTimeout(this._lookResetTimer);
    window.removeEventListener("portfolio:companion-context", this._onContextEvent);
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }

  onLanguageChanged() {
    this._renderDialogue();
  }

  setVisible(visible) {
    this._wrapper.classList.toggle("collapsed", !visible);
  }

  setContext(contextKey) {
    if (!CONTEXT_DATA[contextKey]) return;
    this._currentContext = contextKey;
    this._activeTopicIdx = -1;    

    const data = CONTEXT_DATA[contextKey];
    this._setExpression(data.expr || "neutral");
    this._triggerAnim(data.anim || "explain");
    this._renderDialogue();
  }

  _setExpression(expr) {
    this._currentExpr = expr;
    this._faceFallback.setAttribute("data-expr", expr);
    // Convención para tus dibujos: ./assets/companion/face-happy.webp, face-curious.webp, etc.
    this._faceImg.src = `./assets/companion/face-${expr}.webp`;
  }

  _triggerAnim(animName) {
    this._targetAnim = POSES[animName] ? animName : "idle";
  }

  _renderDialogue() {
    const lang = document.documentElement.lang || "es";
    const data = CONTEXT_DATA[this._currentContext] || CONTEXT_DATA.inicio;

    this._badgeEl.textContent = data.badge[lang] || data.badge.es;

    if (this._activeTopicIdx >= 0 && data.topics[this._activeTopicIdx]) {
      const topic = data.topics[this._activeTopicIdx];
      this._textEl.textContent = topic.text[lang] || topic.text.es;
    } else {
      this._textEl.textContent = data.intro[lang] || data.intro.es;
    }

    // Renderizar chips del sub-menú
    this._chipsEl.innerHTML = "";
    (data.topics || []).forEach((topic, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `topic-chip ${idx === this._activeTopicIdx ? "active" : ""}`;
      btn.textContent = topic.label[lang] || topic.label.es;

      btn.addEventListener("click", () => {
        this._activeTopicIdx = idx;
        this._setExpression(topic.expr || "explain");
        this._triggerAnim(topic.anim || "explain");
        this._renderDialogue();
      });

      this._chipsEl.appendChild(btn);
    });
  }

  _startLoop() {
    const step = (now) => {
      const t = (now - this._startTime) * 0.001;
      const target = POSES[this._targetAnim] || POSES.idle;
      const lerp = 0.1;

      for (const key of Object.keys(this._pose)) {
        this._pose[key] += (target[key] - this._pose[key]) * lerp;
      }

      // Micro-movimientos orgánicos continuos (respiración y saludo)
      const breath = Math.sin(t * 2.6);
      const waveOsc = this._targetAnim === "wave" ? Math.sin(t * 9) * 18 : 0;
      const talkOsc = this._targetAnim === "explain" ? Math.sin(t * 7) * 8 : 0;

      const j = this._joints;
      j.hip.style.transform = `translateY(${(this._pose.hipY + breath * 1.2).toFixed(2)}px) rotate(${this._pose.hipRot.toFixed(2)}deg)`;
      j.torso.style.transform = `rotate(${(this._pose.torsoRot + breath * 1.5).toFixed(2)}deg)`;
      j.head.style.transform = `rotate(${(this._pose.headRot - breath * 1.2).toFixed(2)}deg)`;

      j.lArm.style.transform = `rotate(${(this._pose.lArm + talkOsc).toFixed(2)}deg)`;
      j.lElbow.style.transform = `rotate(${(this._pose.lElbow - talkOsc * 0.6).toFixed(2)}deg)`;
      j.lHand.style.transform = `rotate(${this._pose.lHand.toFixed(2)}deg)`;

      j.rArm.style.transform = `rotate(${(this._pose.rArm - talkOsc).toFixed(2)}deg)`;
      j.rElbow.style.transform = `rotate(${(this._pose.rElbow + waveOsc).toFixed(2)}deg)`;
      j.rHand.style.transform = `rotate(${(this._pose.rHand + waveOsc * 0.8).toFixed(2)}deg)`;

       // Suavizado de mirada (lerp)
      this._lookCurrent.x += (this._lookTarget.x - this._lookCurrent.x) * 0.12;
      this._lookCurrent.y += (this._lookTarget.y - this._lookCurrent.y) * 0.12;

      const lookHeadRot = this._lookCurrent.x * 10;
      const lookHeadY = this._lookCurrent.y * 2;
      const eyeX = (this._lookCurrent.x * 4.5).toFixed(2);
      const eyeY = (this._lookCurrent.y * 3).toFixed(2);

      // Actualiza cabeza combinando pose + respiración + dirección del cursor
      j.head.style.transform = `translateY(${lookHeadY.toFixed(2)}px) rotate(${(this._pose.headRot - breath * 1.2 + lookHeadRot).toFixed(2)}deg)`;

      // Desplaza los ojos (y sutilmente el sprite WebP si está activo)
      this._eyes?.forEach((eye) => {
        eye.style.transform = `translate(${eyeX}px, ${eyeY}px)`;
      });
      if (this._faceImg && !this._faceImg.hidden) {
        this._faceImg.style.transform = `translate(${(this._lookCurrent.x * 2).toFixed(2)}px, ${(this._lookCurrent.y * 1.5).toFixed(2)}px)`;
      }

      // Giro mecánico de engranes vinculado al scroll
      if (this._gearMain && this._gearSub) {
        this._gearMain.style.transform = `rotate(${this._gearAngle.toFixed(1)}deg)`;
        this._gearSub.style.transform = `rotate(${(-this._gearAngle * 1.65 + 15).toFixed(1)}deg)`;
      }

      this._rafId = requestAnimationFrame(step);
    };
    this._rafId = requestAnimationFrame(step);
  }
}

customElements.define("companion-assistant", CompanionAssistant);
