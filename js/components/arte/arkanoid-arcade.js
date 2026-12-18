import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";

class ArkanoidArcade extends BaseSectionComponent {
  constructor() {
    super();
    // Estado de UI: 'MENU' | 'PLAYING' | 'PAUSED' | 'MANUAL' | 'OPTIONS' | 'LIFE_LOST' | 'GAMEOVER'
    this.uiState = "MENU";
    this.menuFocusIndex = 0;

    // Opciones configurables
    this.initialLives = 3;
    this.volume = 0.65;
    this.muted = false;

    // Estado del juego
    this.score = 0;
    this.level = 1;
    this.lives = 3;
    this.shakeTime = 0;
    this.flashAlpha = 0;
    this.lifeLostTimer = null;
    this.keys = { left: false, right: false };

    this.paddle = {
      x: 250,
      y: 660,
      width: 100,
      targetWidth: 100,
      height: 14,
      speed: 8,
      pulse: 0
    };

    this.balls = [];
    this.bricks = [];
    this.particles = [];
    this.powerUps = [];
    this.shockwaves = [];

    this.rafId = null;
    this.audioCtx = null;
    this.bgmAudio = null;
    this.chipInterval = null;
    this.chipStep = 0;

    this._onKeyDown = this.handleKeyDown.bind(this);
    this._onKeyUp = this.handleKeyUp.bind(this);
    this._onLangChange = () => this.updateTexts();
  }

  get cssPath() {
    return "./css/components/arte/arkanoid-arcade.css";
  }

  get translations() {
    return {
      es: {
        badge: "ZERO-LIBRARY ARCADE // CANVAS 2D & FÍSICA ELÁSTICA",
        title: "Arkanoid Neon Engine",
        subtitle:
          "Bucle de juego a 60 FPS en JavaScript puro con deformación elástica (Squash & Stretch), generación simétrica de niveles y audio sintetizado.",
        btn_menu_top: "Menú",
        btn_pause_top: "Pausa",
        hud_score: "PUNTOS",
        hud_level: "NIVEL",
        hud_lives: "VIDAS",
        tagline: "USA ↑↓ + ENTER O RATÓN PARA NAVEGAR",
        btn_start: "▶ INICIAR JUEGO",
        btn_manual: "📖 MANUAL",
        btn_options: "⚙ OPCIONES",
        btn_back: "← VOLVER (ESC)",
        btn_resume: "▶ CONTINUAR",
        btn_retry: "↻ VOLVER A JUGAR",
        man_title: "MANUAL DE OPERACIÓN",
        man_ctrl_h: "1. Controles",
        man_ctrl_p:
          "En partida: Flechas ← / → o teclas A / D, o desliza el ratón/dedo sobre el tablero. Pulsa P para pausar. En menús: ↑ / ↓ o W / S para moverte y Enter para seleccionar.",
        man_hud_h: "2. Lectura del HUD",
        man_hud_p:
          "PUNTOS: Acumulado por destruir bloques (+10 a +30 pts). NIVEL: Incrementa la densidad de filas simétricas. VIDAS: Oportunidades restantes antes del Game Over.",
        man_blk_h: "3. Tipos de Bloques",
        blk_1: "Bloque Estándar (1 golpe) — Se destruye al primer impacto (+10 pts).",
        blk_2: "Bloque Reforzado (2 golpes) — Textura rayada; se agrieta al primer golpe (+20 pts).",
        blk_3: "Bloque Blindado (3 golpes) — Placa metálica con remaches; requiere 3 impactos (+30 pts).",
        man_pu_h: "4. Power-Ups",
        pu_1: "Expansión — Ensancha suavemente la barra mediante interpolación lineal (Lerp).",
        pu_2: "Multiball — Divide la esfera activa en 3 proyectiles simultáneos.",
        opt_title: "OPCIONES DEL SISTEMA (↑↓ Y ←→)",
        opt_lives: "Vidas iniciales:",
        opt_vol: "Volumen maestro:",
        opt_mute: "Estado de audio:",
        opt_sound_on: "Activo",
        opt_sound_off: "Silenciado",
        opt_lang: "Idioma / Language:",
        life_lost_h: "¡VIDA PERDIDA!",
        life_lost_sub: "Vidas restantes:",
        go_title: "JUEGO TERMINADO",
        controls_hint: "Juego: ← → o A / D · Ratón/Táctil · P Pausa | Menús: ↑ ↓ · Enter · Esc"
      },
      en: {
        badge: "ZERO-LIBRARY ARCADE // 2D CANVAS & ELASTIC PHYSICS",
        title: "Arkanoid Neon Engine",
        subtitle:
          "Pure JavaScript 60 FPS game loop featuring Squash & Stretch ball physics, symmetric procedural level generation, and synthesized Web Audio.",
        btn_menu_top: "Menu",
        btn_pause_top: "Pause",
        hud_score: "SCORE",
        hud_level: "LEVEL",
        hud_lives: "LIVES",
        tagline: "USE ↑↓ + ENTER OR MOUSE TO NAVIGATE",
        btn_start: "▶ START GAME",
        btn_manual: "📖 MANUAL",
        btn_options: "⚙ OPTIONS",
        btn_back: "← BACK (ESC)",
        btn_resume: "▶ RESUME",
        btn_retry: "↻ PLAY AGAIN",
        man_title: "OPERATOR MANUAL",
        man_ctrl_h: "1. Controls",
        man_ctrl_p:
          "In-game: Left/Right Arrows or A / D keys, or move mouse/touch on the board. Press P to pause. In menus: ↑ / ↓ or W / S to navigate and Enter to select.",
        man_hud_h: "2. HUD Indicators",
        man_hud_p:
          "SCORE: Points earned breaking bricks (+10 to +30 pts). LEVEL: Increases symmetric row density. LIVES: Remaining attempts before Game Over.",
        man_blk_h: "3. Brick Types",
        blk_1: "Standard Brick (1 hit) — Breaks on first impact (+10 pts).",
        blk_2: "Reinforced Brick (2 hits) — Striped texture; cracks on first impact (+20 pts).",
        blk_3: "Armored Brick (3 hits) — Riveted metal plate; requires 3 hits (+30 pts).",
        man_pu_h: "4. Power-Ups",
        pu_1: "Expand — Smoothly widens the paddle using linear interpolation (Lerp).",
        pu_2: "Multiball — Splits the active ball into 3 simultaneous projectiles.",
        opt_title: "SYSTEM OPTIONS (↑↓ AND ←→)",
        opt_lives: "Starting lives:",
        opt_vol: "Master volume:",
        opt_mute: "Audio state:",
        opt_sound_on: "Active",
        opt_sound_off: "Muted",
        opt_lang: "Idioma / Language:",
        life_lost_h: "LIFE LOST!",
        life_lost_sub: "Lives remaining:",
        go_title: "GAME OVER",
        controls_hint: "Game: ← → or A / D · Mouse/Touch · P Pause | Menus: ↑ ↓ · Enter · Esc"
      }
    };
  }

  template() {
    return `<div id="arkanoid-root"></div>`;
  }

  onReady() {
    this.muted =
      localStorage.getItem("portfolio:muted") === "true" ||
      document.body.dataset.muted === "true";

    this.lives = this.initialLives;
    this.renderShell();
    this.setupCanvasAndEvents();
    this.generateLevel();
    this.resetBallAndPaddle();
    this.setUIState("MENU");
    this.startLoop();

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("portfolio:lang-change", this._onLangChange);
  }

  disconnectedCallback() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.lifeLostTimer) clearTimeout(this.lifeLostTimer);
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    window.removeEventListener("portfolio:lang-change", this._onLangChange);
    this.stopMusic();
  }

  getLang() {
    return document.documentElement.lang?.startsWith("en") ? "en" : "es";
  }

  setGlobalLanguage(lang) {
    document.documentElement.lang = lang;
    localStorage.setItem("portfolio:lang", lang);
    window.dispatchEvent(new CustomEvent("portfolio:lang-change", { detail: { lang } }));
    this.updateTexts();
  }

  setInitialLives(count) {
    const clamped = Math.max(1, Math.min(5, Number(count) || 3));
    this.initialLives = clamped;
    if (this.uiState === "MENU" || this.uiState === "OPTIONS" || this.uiState === "GAMEOVER") {
      this.lives = clamped;
    }
    this.shadowRoot.querySelectorAll("[data-lives]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.lives) === clamped);
    });
    this.playSound("ui");
  }

  setVolumePercent(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct)));
    this.volume = clamped / 100;
    const slider = this.shadowRoot.getElementById("opt-vol-slider");
    const label = this.shadowRoot.getElementById("opt-vol-label");
    if (slider) slider.value = String(clamped);
    if (label) label.textContent = `${clamped}%`;
    if (this.bgmAudio) this.bgmAudio.volume = this.volume * 0.45;
  }

  setMutedState(mute) {
    this.muted = Boolean(mute);
    const btnOn = this.shadowRoot.getElementById("btn-sound-on");
    const btnOff = this.shadowRoot.getElementById("btn-sound-off");
    if (btnOn) btnOn.classList.toggle("active", !this.muted);
    if (btnOff) btnOff.classList.toggle("active", this.muted);
    if (this.muted) {
      this.stopMusic();
    } else if (this.uiState === "PLAYING") {
      this.startMusic();
    }
  }

  // ==========================================
  // AUDIO: EFECTOS Y MÚSICA (MP3 + CHIPTUNE BACKUP)
  // ==========================================
  playSound(type) {
    if (this.muted || this.volume <= 0) return;
    try {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.audioCtx = new AudioCtx();
      }
      if (!this.audioCtx) return;
      if (this.audioCtx.state === "suspended") this.audioCtx.resume();

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      const now = this.audioCtx.currentTime;
      const v = this.volume;

      if (type === "ui") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.05);
        gain.gain.setValueAtTime(0.1 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === "bounce") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);
        gain.gain.setValueAtTime(0.18 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === "hit_armor") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);
        gain.gain.setValueAtTime(0.15 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === "brick") {
        osc.type = "square";
        osc.frequency.setValueAtTime(450 + Math.random() * 150, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
        gain.gain.setValueAtTime(0.14 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "powerup") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.setValueAtTime(600, now + 0.07);
        osc.frequency.setValueAtTime(900, now + 0.14);
        gain.gain.setValueAtTime(0.22 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === "life_lost") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(95, now + 0.45);
        gain.gain.setValueAtTime(0.22 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        osc.start(now);
        osc.stop(now + 0.47);
      }
    } catch (_) {}
  }

  startMusic() {
    if (this.muted || this.volume <= 0) return;

    if (!this.bgmAudio) {
      this.bgmAudio = new Audio("./assets/audio/arkanoid-theme.mp3");
      this.bgmAudio.loop = true;
      this.bgmAudio.preload = "none";
      this.bgmAudio.addEventListener("error", () => {
        this.startChiptuneFallback();
      });
    }

    this.bgmAudio.volume = this.volume * 0.45;
    this.bgmAudio.play().catch(() => {
      this.startChiptuneFallback();
    });
  }

  startChiptuneFallback() {
    if (this.chipInterval || this.muted) return;
    const melody = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];
    this.chipInterval = setInterval(() => {
      if (this.uiState !== "PLAYING" || this.muted || this.volume <= 0) return;
      try {
        if (!this.audioCtx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.audioCtx = new AudioCtx();
        }
        if (!this.audioCtx) return;
        if (this.audioCtx.state === "suspended") this.audioCtx.resume();

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(melody[this.chipStep % melody.length], now);
        gain.gain.setValueAtTime(0.035 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.19);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
        this.chipStep++;
      } catch (_) {}
    }, 230);
  }

  stopMusic() {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
    if (this.chipInterval) {
      clearInterval(this.chipInterval);
      this.chipInterval = null;
    }
  }

  // ==========================================
  // RENDERIZADO DEL SHELL HTML + OVERLAYS
  // ==========================================
  renderShell() {
    const root = this.shadowRoot.getElementById("arkanoid-root");
    if (!root) return;

    const livesButtonsHtml = [1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<button type="button" class="seg-btn ${n === this.initialLives ? "active" : ""}" data-lives="${n}">${n}</button>`
      )
      .join("");

    root.innerHTML = `
      <style>
        .kb-selected {
          outline: 2px solid #00f5d4 !important;
          outline-offset: 2px;
          box-shadow: 0 0 18px rgba(0, 245, 212, 0.45) !important;
          transform: translateY(-2px);
        }
        .option-row.kb-row-active {
          background: rgba(0, 245, 212, 0.09);
          border-radius: 8px;
          padding-left: 0.5rem;
          padding-right: 0.5rem;
        }
      </style>
      <article class="arcade-card">
        <div class="arcade-topbar">
          <div>
            <span class="arcade-badge" data-t="badge"></span>
            <h3 data-t="title"></h3>
            <p data-t="subtitle"></p>
          </div>
          <div class="quick-actions">
            <button type="button" class="btn-mini" id="btn-top-pause" data-t="btn_pause_top"></button>
            <button type="button" class="btn-mini" id="btn-top-menu" data-t="btn_menu_top"></button>
          </div>
        </div>

        <div class="cabinet-frame">
          <div class="game-hud">
            <span class="hud-score"><span data-t="hud_score"></span>: <strong id="hud-score-val">0</strong></span>
            <span class="hud-level"><span data-t="hud_level"></span>: <strong id="hud-level-val">1</strong></span>
            <span class="hud-lives"><span data-t="hud_lives"></span>: <strong id="hud-lives-val">${this.initialLives}</strong></span>
          </div>

          <div class="canvas-stage" id="canvas-stage">
            <canvas id="gameCanvas" width="600" height="700"></canvas>

            <!-- 1. MENÚ PRINCIPAL -->
            <div class="ui-overlay" id="ov-menu">
              <h2 class="game-logo">ARKANOID</h2>
              <p class="game-tagline" data-t="tagline"></p>
              <div class="menu-stack" id="menu-items">
                <button type="button" class="btn-arcade primary kb-selected" data-menu-idx="0" id="btn-start" data-t="btn_start"></button>
                <button type="button" class="btn-arcade" data-menu-idx="1" id="btn-manual" data-t="btn_manual"></button>
                <button type="button" class="btn-arcade" data-menu-idx="2" id="btn-options" data-t="btn_options"></button>
              </div>
            </div>

            <!-- 2. MANUAL -->
            <div class="ui-overlay hidden" id="ov-manual">
              <div class="subpanel-box" id="manual-scroll-box">
                <h4 data-t="man_title"></h4>

                <div class="manual-section">
                  <h5 data-t="man_ctrl_h"></h5>
                  <p data-t="man_ctrl_p"></p>
                </div>

                <div class="manual-section">
                  <h5 data-t="man_hud_h"></h5>
                  <p data-t="man_hud_p"></p>
                </div>

                <div class="manual-section">
                  <h5 data-t="man_blk_h"></h5>
                  <div class="legend-row"><span class="swatch-brick swatch-b1"></span><span data-t="blk_1"></span></div>
                  <div class="legend-row"><span class="swatch-brick swatch-b2"></span><span data-t="blk_2"></span></div>
                  <div class="legend-row"><span class="swatch-brick swatch-b3"></span><span data-t="blk_3"></span></div>
                </div>

                <div class="manual-section">
                  <h5 data-t="man_pu_h"></h5>
                  <div class="legend-row"><span class="swatch-pu" style="background:#00f5d4">&lt;-&gt;</span><span data-t="pu_1"></span></div>
                  <div class="legend-row"><span class="swatch-pu" style="background:#ff9e00">x3</span><span data-t="pu_2"></span></div>
                </div>
              </div>
              <button type="button" class="btn-arcade kb-selected" style="max-width:240px" id="btn-manual-back" data-t="btn_back"></button>
            </div>

            <!-- 3. OPCIONES -->
            <div class="ui-overlay hidden" id="ov-options">
              <div class="subpanel-box">
                <h4 data-t="opt_title"></h4>

                <div class="option-row kb-row-active" data-opt-row="0">
                  <span data-t="opt_lives"></span>
                  <div class="option-ctrl" id="lives-selector">
                    ${livesButtonsHtml}
                  </div>
                </div>

                <div class="option-row" data-opt-row="1">
                  <span data-t="opt_vol"></span>
                  <div class="option-ctrl">
                    <input type="range" id="opt-vol-slider" min="0" max="100" value="65" />
                    <span id="opt-vol-label" style="font-family:monospace;min-width:38px">65%</span>
                  </div>
                </div>

                <div class="option-row" data-opt-row="2">
                  <span data-t="opt_mute"></span>
                  <div class="option-ctrl">
                    <button type="button" class="seg-btn active" id="btn-sound-on" data-t="opt_sound_on"></button>
                    <button type="button" class="seg-btn" id="btn-sound-off" data-t="opt_sound_off"></button>
                  </div>
                </div>

                <div class="option-row" data-opt-row="3">
                  <span data-t="opt_lang"></span>
                  <div class="option-ctrl">
                    <button type="button" class="seg-btn" data-set-lang="es">ES</button>
                    <button type="button" class="seg-btn" data-set-lang="en">EN</button>
                  </div>
                </div>
              </div>
              <button type="button" class="btn-arcade" data-opt-row="4" style="max-width:240px" id="btn-options-back" data-t="btn_back"></button>
            </div>

            <!-- 4. PAUSA -->
            <div class="ui-overlay hidden" id="ov-paused">
              <h2 class="game-logo">PAUSA</h2>
              <div class="menu-stack">
                <button type="button" class="btn-arcade primary kb-selected" data-pause-idx="0" id="btn-resume" data-t="btn_resume"></button>
                <button type="button" class="btn-arcade" data-pause-idx="1" id="btn-pause-menu" data-t="btn_menu_top"></button>
              </div>
            </div>

            <!-- 5. AVISO DE VIDA PERDIDA -->
            <div class="ui-overlay life-lost-banner hidden" id="ov-lifelost">
              <h3 class="life-lost-title" data-t="life_lost_h"></h3>
              <p style="color:#fee2e2;font-family:monospace;font-size:1rem;">
                <span data-t="life_lost_sub"></span> <strong id="lifelost-count">2</strong>
              </p>
            </div>

            <!-- 6. GAME OVER -->
            <div class="ui-overlay hidden" id="ov-gameover">
              <h2 class="gameover-title" data-t="go_title"></h2>
              <div class="stats-summary">
                <span><span data-t="hud_score"></span>: <strong id="go-score" style="color:#00f5d4">0</strong></span>
                <span><span data-t="hud_level"></span>: <strong id="go-level" style="color:#ff9e00">1</strong></span>
              </div>
              <div class="menu-stack">
                <button type="button" class="btn-arcade primary kb-selected" data-go-idx="0" id="btn-retry" data-t="btn_retry"></button>
                <button type="button" class="btn-arcade" data-go-idx="1" id="btn-go-menu" data-t="btn_menu_top"></button>
              </div>
            </div>
          </div>

          <div class="controls-footer" data-t="controls_hint"></div>
        </div>
      </article>
    `;

    this.setMutedState(this.muted);
    this.updateTexts();
  }

  updateTexts() {
    const lang = this.getLang();
    const t = this.translations[lang];
    this.shadowRoot.querySelectorAll("[data-t]").forEach((el) => {
      const key = el.dataset.t;
      if (t[key]) el.textContent = t[key];
    });
    this.shadowRoot.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.setLang === lang);
    });
  }

  updateMenuFocusVisuals() {
    if (this.uiState === "MENU") {
      this.shadowRoot.querySelectorAll("[data-menu-idx]").forEach((btn) => {
        btn.classList.toggle("kb-selected", Number(btn.dataset.menuIdx) === this.menuFocusIndex);
      });
    } else if (this.uiState === "OPTIONS") {
      this.shadowRoot.querySelectorAll("[data-opt-row]").forEach((el) => {
        const isCurrent = Number(el.dataset.optRow) === this.menuFocusIndex;
        if (el.classList.contains("option-row")) {
          el.classList.toggle("kb-row-active", isCurrent);
        } else {
          el.classList.toggle("kb-selected", isCurrent);
        }
      });
    } else if (this.uiState === "PAUSED") {
      this.shadowRoot.querySelectorAll("[data-pause-idx]").forEach((btn) => {
        btn.classList.toggle("kb-selected", Number(btn.dataset.pauseIdx) === this.menuFocusIndex);
      });
    } else if (this.uiState === "GAMEOVER") {
      this.shadowRoot.querySelectorAll("[data-go-idx]").forEach((btn) => {
        btn.classList.toggle("kb-selected", Number(btn.dataset.goIdx) === this.menuFocusIndex);
      });
    }
  }

  setUIState(nextState) {
    this.uiState = nextState;
    this.menuFocusIndex = 0;

    const map = {
      MENU: "ov-menu",
      MANUAL: "ov-manual",
      OPTIONS: "ov-options",
      PAUSED: "ov-paused",
      LIFE_LOST: "ov-lifelost",
      GAMEOVER: "ov-gameover"
    };

    Object.entries(map).forEach(([state, id]) => {
      const el = this.shadowRoot.getElementById(id);
      if (el) el.classList.toggle("hidden", state !== nextState);
    });

    this.updateMenuFocusVisuals();

    if (nextState === "PLAYING") {
      this.startMusic();
    } else if (nextState === "MENU" || nextState === "GAMEOVER") {
      this.stopMusic();
    }
  }

  startNewGame() {
    if (this.lifeLostTimer) {
      clearTimeout(this.lifeLostTimer);
      this.lifeLostTimer = null;
    }
    this.score = 0;
    this.level = 1;
    this.lives = this.initialLives;
    this.particles = [];
    this.shockwaves = [];
    this.powerUps = [];
    this.flashAlpha = 0;
    this.shakeTime = 0;
    this.keys.left = false;
    this.keys.right = false;

    this.generateLevel();
    this.resetBallAndPaddle();
    this.setUIState("PLAYING");
  }

  // ==========================================
  // LÓGICA DEL JUEGO + BLOQUES MULTI-GOLPE
  // ==========================================
  createBall(x, y, vx, vy) {
    return { x, y, vx, vy, radius: 7, scaleX: 1, scaleY: 1, trail: [] };
  }

  generateLevel() {
    this.bricks = [];
    const canvas = this.canvas;
    const rows = Math.min(4 + this.level, 9);
    const cols = 8;
    const padding = 8;
    const offsetTop = 58;
    const offsetLeft = 24;
    const brickWidth = (canvas.width - offsetLeft * 2 - padding * (cols - 1)) / cols;
    const brickHeight = 22;
    const colors = ["#ff4d6d", "#ff9e00", "#00f5d4", "#00bbf9", "#9b5de5"];

    for (let r = 0; r < rows; r++) {
      const rowPattern = [];
      for (let c = 0; c < Math.ceil(cols / 2); c++) {
        rowPattern.push(Math.random() > 0.22);
      }

      for (let c = 0; c < cols; c++) {
        const mirrorIdx = c < cols / 2 ? c : cols - 1 - c;
        if (rowPattern[mirrorIdx]) {
          let hp = 1;
          if (r === 0 && this.level >= 2) hp = 3;
          else if ((r === 1 || Math.random() < 0.25) && this.level >= 1) hp = 2;

          this.bricks.push({
            x: offsetLeft + c * (brickWidth + padding),
            y: offsetTop + r * (brickHeight + padding),
            width: brickWidth,
            height: brickHeight,
            color: colors[r % colors.length],
            hp,
            maxHp: hp,
            hitFlash: 0,
            currentY: -50 - r * 20
          });
        }
      }
    }
  }

  resetBallAndPaddle() {
    this.paddle.targetWidth = 100;
    this.paddle.width = 100;
    this.paddle.x = this.canvas.width / 2 - this.paddle.width / 2;
    this.balls = [
      this.createBall(this.canvas.width / 2, this.paddle.y - 15, (Math.random() > 0.5 ? 1 : -1) * 4, -5)
    ];
    this.powerUps = [];
  }

  spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 4,
        color,
        alpha: 1,
        decay: 0.02 + Math.random() * 0.03,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.2
      });
    }
  }

  spawnShockwave(x, y, color) {
    this.shockwaves.push({ x, y, radius: 5, maxRadius: 80, alpha: 1, color });
  }

  deformBall(ball, isHorizontalHit) {
    if (isHorizontalHit) {
      ball.scaleX = 0.65;
      ball.scaleY = 1.35;
    } else {
      ball.scaleX = 1.35;
      ball.scaleY = 0.65;
    }
  }

  triggerLifeLostSequence() {
    this.lives--;
    this.playSound("life_lost");
    this.shakeTime = 16;
    this.flashAlpha = 0.45;
    this.spawnParticles(this.paddle.x + this.paddle.width / 2, this.paddle.y, "#ff4d6d", 24);

    if (this.lives <= 0) {
      this.shadowRoot.getElementById("go-score").textContent = this.score;
      this.shadowRoot.getElementById("go-level").textContent = this.level;
      this.setUIState("GAMEOVER");
      return;
    }

    this.shadowRoot.getElementById("lifelost-count").textContent = this.lives;
    this.setUIState("LIFE_LOST");

    this.lifeLostTimer = setTimeout(() => {
      if (this.uiState === "LIFE_LOST") {
        this.resetBallAndPaddle();
        this.setUIState("PLAYING");
      }
    }, 1250);
  }

  update() {
    if (this.shakeTime > 0) this.shakeTime--;
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - 0.025);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.1;
      pt.alpha -= pt.decay;
      pt.rotation += pt.vRot;
      if (pt.alpha <= 0) this.particles.splice(i, 1);
    }

    const scoreEl = this.shadowRoot.getElementById("hud-score-val");
    const levelEl = this.shadowRoot.getElementById("hud-level-val");
    const livesEl = this.shadowRoot.getElementById("hud-lives-val");
    if (scoreEl) scoreEl.textContent = this.score;
    if (levelEl) levelEl.textContent = this.level;
    if (livesEl) livesEl.textContent = Math.max(0, this.lives);

    if (this.uiState !== "PLAYING") return;

    const canvas = this.canvas;
    const paddle = this.paddle;

    if (this.keys.left && paddle.x > 0) paddle.x -= paddle.speed;
    if (this.keys.right && paddle.x + paddle.width < canvas.width) paddle.x += paddle.speed;

    paddle.width += (paddle.targetWidth - paddle.width) * 0.15;
    if (paddle.pulse > 0) paddle.pulse -= 0.05;

    this.bricks.forEach((b) => {
      b.currentY += (b.y - b.currentY) * 0.12;
      if (b.hitFlash > 0) b.hitFlash -= 0.08;
    });

    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 8) b.trail.shift();

      b.scaleX += (1 - b.scaleX) * 0.15;
      b.scaleY += (1 - b.scaleY) * 0.15;
      b.x += b.vx;
      b.y += b.vy;

      if (b.x - b.radius < 0) {
        b.x = b.radius;
        b.vx *= -1;
        this.deformBall(b, true);
        this.playSound("bounce");
      } else if (b.x + b.radius > canvas.width) {
        b.x = canvas.width - b.radius;
        b.vx *= -1;
        this.deformBall(b, true);
        this.playSound("bounce");
      }

      if (b.y - b.radius < 0) {
        b.y = b.radius;
        b.vy *= -1;
        this.deformBall(b, false);
        this.playSound("bounce");
      }

      if (
        b.vy > 0 &&
        b.y + b.radius >= paddle.y &&
        b.y - b.radius <= paddle.y + paddle.height &&
        b.x >= paddle.x &&
        b.x <= paddle.x + paddle.width
      ) {
        const hitPoint = (b.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
        const speed = Math.hypot(b.vx, b.vy);
        const bounceAngle = hitPoint * (Math.PI / 3);
        b.vx = speed * Math.sin(bounceAngle);
        b.vy = -speed * Math.cos(bounceAngle);
        b.y = paddle.y - b.radius;
        this.deformBall(b, false);
        this.playSound("bounce");
      }

      for (let j = this.bricks.length - 1; j >= 0; j--) {
        const br = this.bricks[j];
        if (
          b.x + b.radius > br.x &&
          b.x - b.radius < br.x + br.width &&
          b.y + b.radius > br.currentY &&
          b.y - b.radius < br.currentY + br.height
        ) {
          const overlapLeft = b.x + b.radius - br.x;
          const overlapRight = br.x + br.width - (b.x - b.radius);
          const overlapTop = b.y + b.radius - br.currentY;
          const overlapBottom = br.currentY + br.height - (b.y - b.radius);
          const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

          if (minOverlap === overlapLeft || minOverlap === overlapRight) {
            b.vx *= -1;
            this.deformBall(b, true);
          } else {
            b.vy *= -1;
            this.deformBall(b, false);
          }

          br.hp--;
          br.hitFlash = 1;
          this.shakeTime = 4;

          if (br.hp <= 0) {
            this.spawnParticles(br.x + br.width / 2, br.currentY + br.height / 2, br.color, 14);
            this.playSound("brick");
            this.score += br.maxHp * 10;

            if (Math.random() < 0.25) {
              const type = Math.random() > 0.5 ? "EXPAND" : "MULTIBALL";
              this.powerUps.push({
                x: br.x + br.width / 2,
                y: br.currentY + br.height / 2,
                vy: 2.5,
                type,
                angle: 0
              });
            }
            this.bricks.splice(j, 1);
          } else {
            this.spawnParticles(b.x, b.y, "#e2e8f0", 6);
            this.playSound("hit_armor");
          }
          break;
        }
      }

      if (b.y - b.radius > canvas.height) {
        this.balls.splice(i, 1);
      }
    }

    if (this.balls.length === 0) {
      this.triggerLifeLostSequence();
    } else if (this.bricks.length === 0) {
      this.level++;
      this.generateLevel();
      this.resetBallAndPaddle();
    }

    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const p = this.powerUps[i];
      p.y += p.vy;
      p.angle += 0.08;

      if (
        p.y + 10 >= paddle.y &&
        p.y - 10 <= paddle.y + paddle.height &&
        p.x >= paddle.x &&
        p.x <= paddle.x + paddle.width
      ) {
        this.playSound("powerup");
        paddle.pulse = 1;
        if (p.type === "EXPAND") {
          paddle.targetWidth = Math.min(paddle.targetWidth + 40, 220);
          this.spawnShockwave(p.x, paddle.y, "#00f5d4");
        } else {
          this.spawnShockwave(p.x, paddle.y, "#ff9e00");
          const base = this.balls[0];
          if (base) {
            this.balls.push(this.createBall(base.x, base.y, -base.vx, base.vy));
            this.balls.push(this.createBall(base.x, base.y, base.vx * 0.5, -Math.abs(base.vy)));
          }
        }
        this.powerUps.splice(i, 1);
        continue;
      }
      if (p.y > canvas.height) this.powerUps.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * 0.12;
      sw.alpha -= 0.04;
      if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
    }
  }

  // ==========================================
  // RENDERIZADO CON TEXTURAS PARA BLOQUES MULTI-GOLPE
  // ==========================================
  drawBrick(ctx, br) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(br.x, br.currentY, br.width, br.height, 4);
    ctx.clip();

    if (br.maxHp === 3) {
      const grad = ctx.createLinearGradient(br.x, br.currentY, br.x, br.currentY + br.height);
      grad.addColorStop(0, "#94a3b8");
      grad.addColorStop(0.5, "#64748b");
      grad.addColorStop(1, "#334155");
      ctx.fillStyle = grad;
      ctx.fillRect(br.x, br.currentY, br.width, br.height);

      ctx.fillStyle = "#e2e8f0";
      [
        [br.x + 5, br.currentY + 5],
        [br.x + br.width - 5, br.currentY + 5],
        [br.x + 5, br.currentY + br.height - 5],
        [br.x + br.width - 5, br.currentY + br.height - 5]
      ].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (br.maxHp === 2) {
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(br.x, br.currentY, br.width, br.height);
      ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
      ctx.lineWidth = 3;
      for (let sx = -br.height; sx < br.width; sx += 10) {
        ctx.beginPath();
        ctx.moveTo(br.x + sx, br.currentY + br.height);
        ctx.lineTo(br.x + sx + br.height, br.currentY);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = br.color;
      ctx.fillRect(br.x, br.currentY, br.width, br.height);
    }

    if (br.hp < br.maxHp) {
      ctx.strokeStyle = "#090b14";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(br.x + br.width * 0.25, br.currentY);
      ctx.lineTo(br.x + br.width * 0.45, br.currentY + br.height * 0.55);
      ctx.lineTo(br.x + br.width * 0.35, br.currentY + br.height);
      if (br.maxHp === 3 && br.hp === 1) {
        ctx.moveTo(br.x + br.width * 0.72, br.currentY);
        ctx.lineTo(br.x + br.width * 0.6, br.currentY + br.height * 0.5);
        ctx.lineTo(br.x + br.width * 0.8, br.currentY + br.height);
      }
      ctx.stroke();
    }

    if (br.hitFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${br.hitFlash * 0.55})`;
      ctx.fillRect(br.x, br.currentY, br.width, br.height);
    }

    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(br.x + 2, br.currentY + 2, br.width - 4, 3);
    ctx.restore();
  }

  draw() {
    const ctx = this.ctx;
    const canvas = this.canvas;
    ctx.save();

    if (this.shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.bricks.forEach((br) => this.drawBrick(ctx, br));

    this.shockwaves.forEach((sw) => {
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    const paddle = this.paddle;
    ctx.save();
    ctx.fillStyle = paddle.pulse > 0 ? `rgba(255, 255, 255, ${0.5 + paddle.pulse * 0.5})` : "#e0e0ff";
    ctx.shadowColor = paddle.pulse > 0 ? "#00f5d4" : "transparent";
    ctx.shadowBlur = paddle.pulse * 20;
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 7);
    ctx.fill();
    ctx.restore();

    this.powerUps.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      const scale = 1 + Math.sin(p.angle * 2) * 0.15;
      ctx.scale(scale, scale);
      ctx.fillStyle = p.type === "EXPAND" ? "#00f5d4" : "#ff9e00";
      ctx.beginPath();
      ctx.roundRect(-14, -9, 28, 18, 9);
      ctx.fill();
      ctx.fillStyle = "#0d0d12";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.type === "EXPAND" ? "<->" : "x3", 0, 1);
      ctx.restore();
    });

    this.balls.forEach((b) => {
      b.trail.forEach((pos, idx) => {
        const ratio = idx / b.trail.length;
        ctx.fillStyle = `rgba(255, 255, 255, ${ratio * 0.25})`;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, b.radius * ratio, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(b.scaleX, b.scaleY);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    this.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = pt.alpha;
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rotation);
      ctx.fillStyle = pt.color;
      ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
      ctx.restore();
    });

    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 77, 109, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.restore();
  }

  startLoop() {
    const tick = () => {
      this.update();
      this.draw();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  // ==========================================
  // EVENTOS DE CONTROLES Y MENÚS (RATÓN, TÁCTIL Y TECLADO)
  // ==========================================
  setupCanvasAndEvents() {
    this.canvas = this.shadowRoot.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    // Botones de navegación de Menú
    this.shadowRoot.getElementById("btn-start")?.addEventListener("click", () => this.startNewGame());
    this.shadowRoot.getElementById("btn-manual")?.addEventListener("click", () => {
      this.playSound("ui");
      this.setUIState("MANUAL");
    });
    this.shadowRoot.getElementById("btn-options")?.addEventListener("click", () => {
      this.playSound("ui");
      this.setUIState("OPTIONS");
    });
    this.shadowRoot.getElementById("btn-manual-back")?.addEventListener("click", () => {
      this.playSound("ui");
      this.setUIState("MENU");
    });
    this.shadowRoot.getElementById("btn-options-back")?.addEventListener("click", () => {
      this.playSound("ui");
      this.setUIState("MENU");
    });
    this.shadowRoot.getElementById("btn-resume")?.addEventListener("click", () => this.setUIState("PLAYING"));
    this.shadowRoot.getElementById("btn-pause-menu")?.addEventListener("click", () => this.setUIState("MENU"));
    this.shadowRoot.getElementById("btn-retry")?.addEventListener("click", () => this.startNewGame());
    this.shadowRoot.getElementById("btn-go-menu")?.addEventListener("click", () => this.setUIState("MENU"));

    this.shadowRoot.getElementById("btn-top-menu")?.addEventListener("click", () => this.setUIState("MENU"));
    this.shadowRoot.getElementById("btn-top-pause")?.addEventListener("click", () => {
      if (this.uiState === "PLAYING") this.setUIState("PAUSED");
      else if (this.uiState === "PAUSED") this.setUIState("PLAYING");
    });

    // Hover sincroniza el foco visual en menús
    this.shadowRoot.querySelectorAll("[data-menu-idx]").forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        this.menuFocusIndex = Number(btn.dataset.menuIdx);
        this.updateMenuFocusVisuals();
      });
    });

    // Opciones: Cantidad de vidas
    this.shadowRoot.querySelectorAll("[data-lives]").forEach((btn) => {
      btn.addEventListener("click", () => this.setInitialLives(btn.dataset.lives));
    });

    // Opciones: Volumen
    this.shadowRoot.getElementById("opt-vol-slider")?.addEventListener("input", (e) => {
      this.setVolumePercent(e.target.value);
    });

    // Opciones: Silenciar
    this.shadowRoot.getElementById("btn-sound-on")?.addEventListener("click", () => {
      this.setMutedState(false);
      this.playSound("ui");
    });
    this.shadowRoot.getElementById("btn-sound-off")?.addEventListener("click", () => {
      this.setMutedState(true);
    });

    // Opciones: Selector de Idioma Global
    this.shadowRoot.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.setGlobalLanguage(btn.dataset.setLang);
        this.playSound("ui");
      });
    });

    // Control por Ratón / Táctil directo sobre el canvas
    const movePaddleToClientX = (clientX) => {
      if (this.uiState !== "PLAYING") return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const relX = (clientX - rect.left) * scaleX;
      this.paddle.x = Math.max(0, Math.min(this.canvas.width - this.paddle.width, relX - this.paddle.width / 2));
    };

    this.canvas.addEventListener("pointermove", (e) => movePaddleToClientX(e.clientX));
    this.canvas.addEventListener("pointerdown", (e) => movePaddleToClientX(e.clientX));
  }

  handleKeyDown(e) {
    // Evitar que el carrusel padre intercepte flechas cuando el usuario interactúa con Arkanoid
    const isNavKey = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code) ||
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key);

    if (this.uiState === "PLAYING") {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        this.keys.left = true;
        if (isNavKey) e.preventDefault();
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        this.keys.right = true;
        if (isNavKey) e.preventDefault();
      }
      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        this.setUIState("PAUSED");
      }
      return;
    }

    // NAVEGACIÓN POR TECLADO EN MENÚ PRINCIPAL
    if (this.uiState === "MENU") {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        this.menuFocusIndex = (this.menuFocusIndex + 2) % 3;
        this.updateMenuFocusVisuals();
        this.playSound("ui");
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        this.menuFocusIndex = (this.menuFocusIndex + 1) % 3;
        this.updateMenuFocusVisuals();
        this.playSound("ui");
      } else if (e.key === "Enter" || e.code === "Space") {
        e.preventDefault();
        if (this.menuFocusIndex === 0) this.startNewGame();
        else if (this.menuFocusIndex === 1) this.setUIState("MANUAL");
        else if (this.menuFocusIndex === 2) this.setUIState("OPTIONS");
      }
      return;
    }

    // NAVEGACIÓN EN MANUAL
    if (this.uiState === "MANUAL") {
      const box = this.shadowRoot.getElementById("manual-scroll-box");
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        if (box) box.scrollTop -= 40;
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        if (box) box.scrollTop += 40;
      } else if (e.key === "Enter" || e.code === "Space" || e.key === "Escape") {
        e.preventDefault();
        this.playSound("ui");
        this.setUIState("MENU");
      }
      return;
    }

    // NAVEGACIÓN EN OPCIONES (5 filas: 0=Vidas, 1=Volumen, 2=Mute, 3=Idioma, 4=Volver)
    if (this.uiState === "OPTIONS") {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        this.menuFocusIndex = (this.menuFocusIndex + 4) % 5;
        this.updateMenuFocusVisuals();
        this.playSound("ui");
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        this.menuFocusIndex = (this.menuFocusIndex + 1) % 5;
        this.updateMenuFocusVisuals();
        this.playSound("ui");
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        if (this.menuFocusIndex === 0) this.setInitialLives(this.initialLives - 1);
        else if (this.menuFocusIndex === 1) this.setVolumePercent(Math.round(this.volume * 100) - 5);
        else if (this.menuFocusIndex === 2) {
          this.setMutedState(false);
          this.playSound("ui");
        } else if (this.menuFocusIndex === 3) {
          this.setGlobalLanguage("es");
          this.playSound("ui");
        }
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        if (this.menuFocusIndex === 0) this.setInitialLives(this.initialLives + 1);
        else if (this.menuFocusIndex === 1) this.setVolumePercent(Math.round(this.volume * 100) + 5);
        else if (this.menuFocusIndex === 2) {
          this.setMutedState(true);
        } else if (this.menuFocusIndex === 3) {
          this.setGlobalLanguage("en");
          this.playSound("ui");
        }
      } else if (e.key === "Escape" || ((e.key === "Enter" || e.code === "Space") && this.menuFocusIndex === 4)) {
        e.preventDefault();
        this.playSound("ui");
        this.setUIState("MENU");
      }
      return;
    }

    // NAVEGACIÓN EN PAUSA
    if (this.uiState === "PAUSED") {
      if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "w" || e.key === "W" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        this.menuFocusIndex = this.menuFocusIndex === 0 ? 1 : 0;
        this.updateMenuFocusVisuals();
        this.playSound("ui");
      } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        this.setUIState("PLAYING");
      } else if (e.key === "Enter" || e.code === "Space") {
        e.preventDefault();
        if (this.menuFocusIndex === 0) this.setUIState("PLAYING");
        else this.setUIState("MENU");
      }
      return;
    }

    // NAVEGACIÓN EN GAME OVER
    if (this.uiState === "GAMEOVER") {
      if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "w" || e.key === "W" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        this.menuFocusIndex = this.menuFocusIndex === 0 ? 1 : 0;
        this.updateMenuFocusVisuals();
        this.playSound("ui");
      } else if (e.key === "Enter" || e.code === "Space") {
        e.preventDefault();
        if (this.menuFocusIndex === 0) this.startNewGame();
        else this.setUIState("MENU");
      } else if (e.key === "Escape") {
        this.setUIState("MENU");
      }
    }
  }

  handleKeyUp(e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") this.keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") this.keys.right = false;
  }
}

customElements.define("arkanoid-arcade", ArkanoidArcade);
