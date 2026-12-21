/**
 * Set 04 · Salto Orbital (De la Tierra a la Luna)
 * Escena espacial en Canvas 2D + DOM jerárquico sin librerías externas.
 */
//Revisar estructura con respecto a otras escenas
export const SetOrbitalLeap = {
  id: "orbital-leap",
  name: { es: "Set 04 · Salto Orbital", en: "Set 04 · Orbital Leap" },
  minEnergy: 0.3,

  _stageEl: null,
  _rootEl: null,
  _bgCanvas: null,
  _bgCtx: null,
  _fgCanvas: null,
  _fgCtx: null,
  _sunEl: null,
  _moonEl: null,
  _earthEl: null,
  _rigRootEl: null,
  _verseEl: null,

  _width: 960,
  _height: 540,
  _time: 0,
  _showRigGuides: false,
  _verses: [],

  // Coordenadas normalizadas (0..1)
  _layout: {
    earth: { x: 0.08, y: 0.88, rRatio: 0.238 },
    sun: { x: 0.51, y: 0.27, rRatio: 0.085 },
    moon: { x: 0.88, y: 0.19, rRatio: 0.105 },
    shipStart: { x: 0.37, y: 0.45 },
    shipEnd: { x: 0.42, y: 0.415 }
  },

  _stars: [],
  _solarFlares: [],
  _moonFragments: [],
  _earthImpacts: [],
  _meteors: [],
  _continents: [],
  _rigParts: null,
  _impactCooldown: 0,

  mount(stageEl, options = {}) {
    this.unmount();
    this._stageEl = stageEl;
    this._showRigGuides = Boolean(options.showRigGuides);
    this._verses = Array.isArray(options.verses) && options.verses.length > 0
  ? options.verses
  : [
      { start: 1.0, end: 5.5, text: "Luna rota en que voy!" },
      { start: 6.0, end: 10.5, text: "Que no pierde tu rastro de amor" }
    ];
    
    this._time = 0;
    this._width = 960;
    this._height = 540;

    this._buildDOM();
    this._initData();

    this._bgCanvas.width = this._width;
    this._bgCanvas.height = this._height;
    this._fgCanvas.width = this._width;
    this._fgCanvas.height = this._height;

    this.setRigGuides(this._showRigGuides);
    this.update({ bass: 0.2, mid: 0.2, high: 0.2, beat: 0, energy: 0.3, isPlaying: false }, 0.016);
  },

  update(audio = {}, dt = 0.016) {
    if (!this._rootEl) return;

    const safeDt = Math.min(dt, 0.05);
    this._time += safeDt;

    const bass = audio.bass ?? 0;
    const mid = audio.mid ?? 0;
    const high = audio.high ?? 0;
    const beat = audio.beat ?? 0;

    // 1. Halos de astros en DOM (z-index: 2)
    this._updateCelestialDOM(bass, mid, high, beat);

    // 2. Fondo + estrellas en cruz con halo (z-index: 1)
    this._renderBackground(high, beat);

    // 3. Sol + llamaradas, Luna fragmentándose, Tierra 3D + impactos, estela y meteoritos (z-index: 3)
    this._renderForeground(safeDt, bass, mid, high, beat);

    // 4. Micro-Rig en la punta de la estela (z-index: 15)
    this._updateMicroRig(bass, high, beat);

    // 5. Versos poéticos (z-index: 20)
    this._updateVerses();
  },

  setRigGuides(enabled) {
    this._showRigGuides = Boolean(enabled);
    if (this._rigRootEl) {
      this._rigRootEl.classList.toggle("rig-guides-on", this._showRigGuides);
    }
  },

  unmount() {
    if (this._rootEl && this._rootEl.parentNode) {
      this._rootEl.parentNode.removeChild(this._rootEl);
    }
    this._rootEl = null;
    this._bgCanvas = null;
    this._fgCanvas = null;
    this._rigParts = null;
  },

  // ============================================================================
  // DOM + CSS SCOPED DENTRO DEL STAGE (COMPATIBLE CON SHADOW DOM)
  // ============================================================================
  _buildDOM() {
    this._rootEl = document.createElement("div");
    this._rootEl.className = "orbital-leap-root";

    // Inyectamos el <style> dentro de _rootEl para que funcione dentro de ShadowRoot
    const style = document.createElement("style");
    style.textContent = `
      .orbital-leap-root {
        position: absolute;
        inset: 0;
        overflow: hidden;
        background: #07080f;
        user-select: none;
      }
      .orbital-leap-layer-bg,
      .orbital-leap-layer-fg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        pointer-events: none;
      }
      .orbital-leap-layer-bg { z-index: 1; }
      .orbital-leap-layer-fg { z-index: 3; }

      .orbital-leap-celestial {
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
      }
      .orbital-leap-astro {
        position: absolute;
        aspect-ratio: 1;
        border-radius: 80%;
        transform: translate(-50%, -50%);
      }
      .orbital-leap-sun {
        width: 10%;
        left: 51%;
        top: 27%;
        background: radial-gradient(
          circle,
          #ffee52 0%,
          #fcee89 48%,
          #fff06ac0 60%,
          #ffffff7c 84%,
          rgba(255, 243, 122, 0) 100%
        );
        box-shadow: 0 0 45px 12px rgb(255, 225, 0);
      }
      .orbital-leap-moon-halo {
        width: 21%;
        left: 88%;
        top: 19%;
        background: radial-gradient(
          circle,
          rgba(220, 240, 245, 0.25) 0%,
          rgba(200, 230, 240, 0.12) 65%,
          rgba(200, 230, 240, 0) 100%
        );
        box-shadow: 0 0 40px 10px rgba(215, 242, 248, 0.2);
      }
      .orbital-leap-earth-halo {
        width: 50.6%;
        left: 10%;
        top: 92%;
        background: radial-gradient(
          circle,
          rgba(125, 211, 252, 0) 64%,
          rgba(165, 232, 255, 0.35) 71%,
          rgba(125, 211, 252, 0) 85%
        );
        box-shadow: 0 0 60px 15px rgba(135, 218, 255, 0.22);
      }

      /* Micro-Rig Jerárquico (z-index: 15) */
      .orbital-leap-rig-stage {
        position: absolute;
        inset: 0;
        z-index: 15;
        pointer-events: none;
      }
      .orbital-leap-rig-anchor {
        position: absolute;
        width: 0;
        height: 0;
        transform-origin: center center;
      }
      .orbital-leap-rig-pelvis {
        position: absolute;
        width: 6px;
        height: 6px;
        left: -3px;
        top: -3px;
        transform-origin: 50% 50%;
      }
      .orbital-leap-rig-torso {
        position: absolute;
        width: 5px;
        height: 9px;
        left: 0.5px;
        top: -8px;
        background: #ffffff;
        border-radius: 2px;
        transform-origin: 50% 100%;
        box-shadow: 0 0 6px #ffffff, 0 0 12px #7dd3fc;
      }
      .orbital-leap-rig-head {
        position: absolute;
        width: 5px;
        height: 5px;
        left: 0;
        top: -5.5px;
        background: #e0f2fe;
        border-radius: 50%;
        transform-origin: 50% 100%;
        box-shadow: 0 0 5px #ffffff;
      }
      .orbital-leap-rig-arm {
        position: absolute;
        width: 2px;
        height: 7px;
        top: 1px;
        background: #bae6fd;
        border-radius: 1px;
        transform-origin: 50% 0%;
      }
      .orbital-leap-rig-arm.left { left: -1.5px; }
      .orbital-leap-rig-arm.right { right: -1.5px; }
      .orbital-leap-rig-leg {
        position: absolute;
        width: 2px;
        height: 8px;
        top: 5px;
        background: #bae6fd;
        border-radius: 1px;
        transform-origin: 50% 0%;
      }
      .orbital-leap-rig-leg.left { left: 0.5px; }
      .orbital-leap-rig-leg.right { right: 0.5px; }
      .orbital-leap-scarf-seg {
        position: absolute;
        width: 2px;
        height: 9px;
        left: 1.5px;
        top: 8px;
        background: linear-gradient(to bottom, #f43f5e, rgba(251, 113, 133, 0.2));
        border-radius: 1px;
        transform-origin: 50% 0%;
      }

      /* Modo Guías (.rig-guides-on) */
      .rig-guides-on .orbital-leap-rig-anchor {
        transform: scale(6.5) !important;
      }
      .rig-guides-on .orbital-leap-rig-pelvis,
      .rig-guides-on .orbital-leap-rig-torso,
      .rig-guides-on .orbital-leap-rig-head,
      .rig-guides-on .orbital-leap-rig-arm,
      .rig-guides-on .orbital-leap-rig-leg,
      .rig-guides-on .orbital-leap-scarf-seg {
        outline: 1.5px dashed #f472b6;
      }
      .rig-guides-on .orbital-leap-rig-pelvis::after,
      .rig-guides-on .orbital-leap-rig-torso::after,
      .rig-guides-on .orbital-leap-rig-head::after,
      .rig-guides-on .orbital-leap-rig-arm::after,
      .rig-guides-on .orbital-leap-rig-leg::after {
        content: "";
        position: absolute;
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: #ef4444;
        left: 50%;
        top: 0;
        transform: translate(-50%, -50%);
      }
      .rig-guides-on .orbital-leap-scarf-seg::after {
        content: "";
        position: absolute;
        width: 3px;
        height: 3px;
        border-radius: 50%;
        background: #38bdf8;
        left: 50%;
        bottom: 0;
        transform: translate(-50%, 50%);
      }

      /* Caja de Versos (z-index: 20) */
      .orbital-leap-verse-box {
        position: absolute;
        bottom: 6%;
        right: 4%;
        max-width: 46%;
        text-align: right;
        z-index: 20;
        pointer-events: none;
        color: #f8fafc;
        font-family: inherit;
        font-size: clamp(0.95rem, 1.8vw, 1.35rem);
        letter-spacing: 0.04em;
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.85), 0 0 20px rgba(125, 211, 252, 0.35);
        opacity: 0;
        transition: opacity 0.5s ease, transform 0.5s ease;
        transform: translateY(6px);
      }
      .orbital-leap-verse-box.visible {
        opacity: 1;
        transform: translateY(0);
      }
    `;

    // Z-Index 1: Canvas fondo
    this._bgCanvas = document.createElement("canvas");
    this._bgCanvas.className = "orbital-leap-layer-bg";
    this._bgCtx = this._bgCanvas.getContext("2d");

    // Z-Index 2: Astros DOM
    const celestialLayer = document.createElement("div");
    celestialLayer.className = "orbital-leap-celestial";

    this._earthEl = document.createElement("div");
    this._earthEl.className = "orbital-leap-astro orbital-leap-earth-halo";

    this._sunEl = document.createElement("div");
    this._sunEl.className = "orbital-leap-astro orbital-leap-sun";

    this._moonEl = document.createElement("div");
    this._moonEl.className = "orbital-leap-astro orbital-leap-moon-halo";

    celestialLayer.append(this._earthEl, this._sunEl, this._moonEl);

    // Z-Index 3: Canvas transparente
    this._fgCanvas = document.createElement("canvas");
    this._fgCanvas.className = "orbital-leap-layer-fg";
    this._fgCtx = this._fgCanvas.getContext("2d");

    // Z-Index 15: Micro-Rig
    this._rigRootEl = document.createElement("div");
    this._rigRootEl.className = "orbital-leap-rig-stage";

    const anchor = document.createElement("div");
    anchor.className = "orbital-leap-rig-anchor";

    const pelvis = document.createElement("div");
    pelvis.className = "orbital-leap-rig-pelvis";

    const torso = document.createElement("div");
    torso.className = "orbital-leap-rig-torso";

    const head = document.createElement("div");
    head.className = "orbital-leap-rig-head";

    const armL = document.createElement("div");
    armL.className = "orbital-leap-rig-arm left";
    const armR = document.createElement("div");
    armR.className = "orbital-leap-rig-arm right";

    const legL = document.createElement("div");
    legL.className = "orbital-leap-rig-leg left";
    const legR = document.createElement("div");
    legR.className = "orbital-leap-rig-leg right";

    const scarf1 = document.createElement("div");
    scarf1.className = "orbital-leap-scarf-seg";
    const scarf2 = document.createElement("div");
    scarf2.className = "orbital-leap-scarf-seg";
    const scarf3 = document.createElement("div");
    scarf3.className = "orbital-leap-scarf-seg";

    scarf2.appendChild(scarf3);
    scarf1.appendChild(scarf2);
    torso.append(head, armL, armR, scarf1);
    pelvis.append(torso, legL, legR);
    anchor.appendChild(pelvis);
    this._rigRootEl.appendChild(anchor);

    this._rigParts = { anchor, pelvis, torso, head, armL, armR, legL, legR, scarf1, scarf2, scarf3 };

    // Z-Index 20: Versos
    this._verseEl = document.createElement("div");
    this._verseEl.className = "orbital-leap-verse-box";

    this._rootEl.append(
      style,
      this._bgCanvas,
      celestialLayer,
      this._fgCanvas,
      this._rigRootEl,
      this._verseEl
    );
    this._stageEl.appendChild(this._rootEl);
  },

  // ============================================================================
  // INICIALIZACIÓN DE ENTIDADES
  // ============================================================================
  _initData() {
    this._stars = [];
    for (let i = 0; i < 85; i++) {
      const isBright = i < 22;
      this._stars.push({
        x: Math.random(),
        y: Math.random(),
        armLen: isBright ? 4 + Math.random() * 6 : 1.8 + Math.random() * 2.5,
        haloR: isBright ? 7 + Math.random() * 8 : 2.5 + Math.random() * 3,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.5,
        hue: Math.random() > 0.75 ? "#bae6fd" : Math.random() > 0.5 ? "#fef08a" : "#ffffff"
      });
    }

    this._solarFlares = [];
    const flareCount = 26;
    for (let i = 0; i < flareCount; i++) {
      this._solarFlares.push({
        angle: (i / flareCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.18,
        baseLen: 10 + Math.random() * 20,
        freq: 2.2 + Math.random() * 2.8,
        amp: 2.5 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
        speed: 2 + Math.random() * 3,
        thickness: 1 + Math.random() * 1.4
      });
    }

    this._continents = [
      [
        { lat: 0.45, lon: -1.1 }, { lat: 0.62, lon: -0.75 }, { lat: 0.55, lon: -0.35 },
        { lat: 0.32, lon: -0.22 }, { lat: 0.15, lon: -0.45 }, { lat: 0.22, lon: -0.95 }
      ],
      [
        { lat: -0.05, lon: -0.35 }, { lat: 0.12, lon: 0.08 }, { lat: -0.12, lon: 0.42 },
        { lat: -0.45, lon: 0.35 }, { lat: -0.58, lon: 0.02 }, { lat: -0.32, lon: -0.32 }
      ],
      [
        { lat: -0.22, lon: 0.65 }, { lat: -0.15, lon: 1.15 }, { lat: -0.48, lon: 1.35 },
        { lat: -0.68, lon: 0.95 }, { lat: -0.52, lon: 0.58 }
      ],
      [
        { lat: 0.35, lon: 1.55 }, { lat: 0.52, lon: 2.05 }, { lat: 0.28, lon: 2.45 },
        { lat: 0.05, lon: 2.15 }, { lat: 0.12, lon: 1.72 }
      ]
    ];

    this._moonFragments = [];
    for (let i = 0; i < 28; i++) {
      const depth = 0.35 + Math.random() * 0.65;
      const spread = (Math.random() - 0.5) * 0.85;
      const baseDist = 0.02 + Math.pow(Math.random(), 1.35) * 0.26;
      const verts = [];
      const sides = 5 + Math.floor(Math.random() * 3);
      for (let v = 0; v < sides; v++) {
        const a = (v / sides) * Math.PI * 2;
        const r = 0.65 + Math.random() * 0.45;
        verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
      }
      this._moonFragments.push({
        baseDist,
        spread,
        driftSpeed: (0.0018 + Math.random() * 0.0032) * depth,
        size: (1.8 + Math.random() * 5.2) * depth,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.35,
        depth,
        verts,
        lit: Math.random() > 0.35
      });
    }

    this._meteors = [];
    const layerCounts = [12, 8, 5, 2];
    layerCounts.forEach((count, layer) => {
      for (let i = 0; i < count; i++) {
        this._meteors.push(this._createMeteor(layer, true));
      }
    });

    this._earthImpacts = [];
  },

  _createMeteor(layer, randomProgress = false) {
    const angle = 2.52 + (Math.random() - 0.5) * 0.08;
    const speedByLayer = [0.22, 0.45, 0.85, 1.55];
    const widthByLayer = [0.8, 1.5, 2.5, 4.4];
    const lengthByLayer = [0.09, 0.16, 0.28, 0.48];

    const startX = 0.15 + Math.random() * 1.15;
    const startY = -0.15 + Math.random() * 0.65;
    const travel = randomProgress ? Math.random() * 1.1 : -Math.random() * 0.5;

    return {
      layer,
      x: startX + Math.cos(angle) * travel,
      y: startY + Math.sin(angle) * travel,
      angle,
      speed: speedByLayer[layer] * (0.85 + Math.random() * 0.3),
      width: widthByLayer[layer],
      maxLen: lengthByLayer[layer] * (0.8 + Math.random() * 0.4),
      alpha: 0.35 + layer * 0.2
    };
  },

  // ============================================================================
  // ACTUALIZACIÓN DOM
  // ============================================================================
  _updateCelestialDOM(bass, mid, high, beat) {
    if (this._sunEl) {
      const sunGlow = (36 + bass * 34 + beat * 14)*3;
      const sunScale = (1 + bass * 0.035);
      this._sunEl.style.transform = `translate(-50%, -50%) scale(${sunScale.toFixed(4)})`;
      this._sunEl.style.boxShadow = `0 0 ${sunGlow.toFixed(1)}px ${(sunGlow * 0.35).toFixed(1)}px rgba(255, 238, 105, ${(0.24 + bass * 0.22).toFixed(2)})`;
    }
    if (this._moonEl) {
      const moonGlow = 30 + mid * 26 + high * 12;
      this._moonEl.style.boxShadow = `0 0 ${moonGlow.toFixed(1)}px ${(moonGlow * 0.32).toFixed(1)}px rgba(215, 242, 248, ${(0.18 + mid * 0.18).toFixed(2)})`;
    }
    if (this._earthEl) {
      const earthGlow = 46 + bass * 38 + beat * 16;
      this._earthEl.style.boxShadow = `0 0 ${earthGlow.toFixed(1)}px ${(earthGlow * 0.28).toFixed(1)}px rgba(135, 218, 255, ${(0.2 + bass * 0.22).toFixed(2)})`;
    }
  },

  _updateMicroRig(bass, high, beat) {
    if (!this._rigParts) return;

    const progress = Math.min(1, this._time / 16);
    const ease = 1 - Math.pow(1 - progress, 1.4);

    const curX = this._layout.shipStart.x + (this._layout.shipEnd.x - this._layout.shipStart.x) * ease;
    const curY = this._layout.shipStart.y + (this._layout.shipEnd.y - this._layout.shipStart.y) * ease;
    const flightAngleDeg = -27 + Math.sin(this._time * 2.2) * 1.5;

    const { anchor, pelvis, torso, head, armL, armR, legL, legR, scarf1, scarf2, scarf3 } = this._rigParts;

    anchor.style.left = `${(curX * 100).toFixed(3)}%`;
    anchor.style.top = `${(curY * 100).toFixed(3)}%`;
    const microScale = 0.55 + beat * 0.08;
    anchor.style.transform = `translate(-50%, -50%) rotate(${flightAngleDeg.toFixed(2)}deg) scale(${microScale.toFixed(3)})`;

    const wave = Math.sin(this._time * 7);
    pelvis.style.transform = `translateY(${(Math.sin(this._time * 3) * 1.5).toFixed(2)}px)`;
    torso.style.transform = `rotate(${(14 + bass * 5).toFixed(1)}deg)`;
    head.style.transform = `rotate(${(-18 - bass * 4).toFixed(1)}deg)`;
    armL.style.transform = `rotate(${(-155 + wave * 6).toFixed(1)}deg)`;
    armR.style.transform = `rotate(${(-140 - wave * 6).toFixed(1)}deg)`;
    legL.style.transform = `rotate(${(12 + wave * 5).toFixed(1)}deg)`;
    legR.style.transform = `rotate(${(22 - wave * 5).toFixed(1)}deg)`;

    const sWave1 = Math.sin(this._time * 12) * (10 + high * 14);
    const sWave2 = Math.sin(this._time * 12 - 1.1) * (14 + high * 18);
    const sWave3 = Math.sin(this._time * 12 - 2.2) * (18 + high * 22);
    scarf1.style.transform = `rotate(${(15 + sWave1).toFixed(1)}deg)`;
    scarf2.style.transform = `rotate(${sWave2.toFixed(1)}deg)`;
    scarf3.style.transform = `rotate(${sWave3.toFixed(1)}deg)`;
  },

  _updateVerses() {
    if (!this._verseEl || !this._verses.length) return;
    const active = this._verses.find((v) => this._time >= v.start && this._time <= v.end);
    if (active) {
      if (this._verseEl.textContent !== active.text) {
        this._verseEl.textContent = active.text;
      }
      this._verseEl.classList.add("visible");
    } else {
      this._verseEl.classList.remove("visible");
    }
  },

  // ============================================================================
  // RENDERIZADO CANVAS 1 (FONDO Y ESTRELLAS EN CRUZ)
  // ============================================================================
  _renderBackground(high, beat) {
    const ctx = this._bgCtx;
    const w = this._width;
    const h = this._height;

    const bgGrad = ctx.createRadialGradient(w * 0.45, h * 0.35, 10, w * 0.5, h * 0.5, w * 0.85);
    bgGrad.addColorStop(0, "#101222");
    bgGrad.addColorStop(0.55, "#090a14");
    bgGrad.addColorStop(1, "#04050a");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < this._stars.length; i++) {
      const s = this._stars[i];
      const sx = s.x * w;
      const sy = s.y * h;
      const twinkle = 0.55 + 0.45 * Math.sin(this._time * s.speed + s.phase);
      const boost = 1 + high * 0.45 + beat * 0.25;
      const alpha = Math.min(1, twinkle * (0.7 + high * 0.3));
      const arm = s.armLen * (0.85 + 0.15 * twinkle) * boost;

      const haloGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.haloR * boost);
      haloGrad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.45).toFixed(3)})`);
      haloGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, s.haloR * boost, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = s.hue;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(sx, sy - arm);
      ctx.quadraticCurveTo(sx, sy, sx + arm, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + arm);
      ctx.quadraticCurveTo(sx, sy, sx - arm, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - arm);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  },

  // ============================================================================
  // RENDERIZADO CANVAS 3 (ASTROS, ESTELA Y METEORITOS)
  // ============================================================================
  _renderForeground(dt, bass, mid, high, beat) {
    const ctx = this._fgCtx;
    const w = this._width;
    const h = this._height;
    ctx.clearRect(0, 0, w, h);

    this._updateAndDrawMeteors(ctx, dt, bass, high, [0, 1]);
    this._drawSolarFlares(ctx, bass, mid);
    this._drawShatteringMoon(ctx, dt, mid, high);
    
    this._drawEarthAndImpacts(ctx, dt, bass, mid, high, beat);
    this._drawCharacterTrail(ctx, bass, high, beat);
    this._updateAndDrawMeteors(ctx, dt, bass, high, [2, 3]);
  },

  _drawSolarFlares(ctx, bass, mid) {
    const w = this._width;
    const h = this._height;
    const sunX = this._layout.sun.x * w;
    const sunY = this._layout.sun.y * h;
    const sunR = this._layout.sun.rRatio * w * (1 + bass * 0.035);

    ctx.save();
    ctx.lineCap = "round";

    for (let i = 0; i < this._solarFlares.length; i++) {
      const f = this._solarFlares[i];
      const reactLen = f.baseLen * (0.7 + bass * 1.15 + mid * 0.45);
      const cosA = Math.cos(f.angle);
      const sinA = Math.sin(f.angle);
      const perpX = -sinA;
      const perpY = cosA;

      ctx.beginPath();
      const steps = 10;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const dist = sunR * 0.94 + t * reactLen;
        const wiggle = Math.sin(t * Math.PI * f.freq - this._time * f.speed + f.phase) * f.amp * t * (1 + bass * 0.8);
        const px = sunX + cosA * dist + perpX * wiggle;
        const py = sunY + sinA * dist + perpY * wiggle;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      ctx.strokeStyle = `rgba(255, 241, 118, ${(0.38 + bass * 0.42).toFixed(2)})`;
      ctx.lineWidth = f.thickness * (1 + bass * 0.4);
      ctx.stroke();
    }
    ctx.restore();
  },

  _drawShatteringMoon(ctx, dt, mid, high) {
    const w = this._width;
    const h = this._height;
    const moonX = this._layout.moon.x * w;
    const moonY = this._layout.moon.y * h;
    const moonR = this._layout.moon.rRatio * w;

    const earthX = this._layout.earth.x * w;
    const earthY = this._layout.earth.y * h;
    const dirAngle = Math.atan2(earthY - moonY, earthX - moonX);

    ctx.save();

    // Bruma en la zona fracturada
    const fractureX = moonX + Math.cos(dirAngle) * moonR * 0.55;
    const fractureY = moonY + Math.sin(dirAngle) * moonR * 0.55;
    const mistGrad = ctx.createRadialGradient(
      fractureX,
      fractureY,
      moonR * 0.1,
      fractureX,
      fractureY,
      moonR * (1.85 + mid * 0.35)
    );
    mistGrad.addColorStop(0, `rgba(218, 238, 245, ${(0.28 + mid * 0.14).toFixed(2)})`);
    mistGrad.addColorStop(0.5, `rgba(186, 215, 228, ${(0.14 + high * 0.08).toFixed(2)})`);
    mistGrad.addColorStop(1, "rgba(186, 215, 228, 0)");
    ctx.fillStyle = mistGrad;
    ctx.beginPath();
    ctx.arc(fractureX, fractureY, moonR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Cuerpo lunar fracturado
    ctx.save();
    ctx.beginPath();
    const breakStart = dirAngle + 0.72;
    const breakEnd = dirAngle - 0.72 + Math.PI * 2;
    ctx.arc(moonX, moonY, moonR * 0.74, breakStart, breakEnd);
    const teeth = 7;
    for (let t = teeth; t >= 0; t--) {
      const frac = t / teeth;
      const a = dirAngle - 0.72 + frac * 1.44;
      const dent = (0.42 + 0.24 * Math.sin(t * 2.7 + 1.1)) * moonR;
      ctx.lineTo(moonX + Math.cos(a) * dent, moonY + Math.sin(a) * dent);
    }
    ctx.closePath();
    ctx.clip();

    const rockGrad = ctx.createRadialGradient(
      moonX - moonR * 0.25,
      moonY + moonR * 0.1,
      moonR * 0.1,
      moonX,
      moonY,
      moonR * 0.85
    );
    rockGrad.addColorStop(0, "#cbd5e1");
    rockGrad.addColorStop(0.55, "#7c8594");
    rockGrad.addColorStop(1, "#334155");
    ctx.fillStyle = rockGrad;
    ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);

    ctx.fillStyle = "rgba(30, 41, 59, 0.48)";
    ctx.beginPath();
    ctx.arc(moonX + moonR * 0.18, moonY - moonR * 0.22, moonR * 0.22, 0, Math.PI * 2);
    ctx.arc(moonX + moonR * 0.34, moonY + moonR * 0.12, moonR * 0.16, 0, Math.PI * 2);
    ctx.arc(moonX - moonR * 0.15, moonY - moonR * 0.35, moonR * 0.12, 0, Math.PI * 2);
    ctx.fill();

    const coreGlow = ctx.createRadialGradient(fractureX, fractureY, 2, fractureX, fractureY, moonR * 0.55);
    coreGlow.addColorStop(0, `rgba(254, 240, 138, ${(0.22 + mid * 0.2).toFixed(2)})`);
    coreGlow.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = coreGlow;
    ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);
    ctx.restore();

    ctx.strokeStyle = "rgba(224, 242, 254, 0.35)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const a = breakStart + (i / 14) * (breakEnd - breakStart);
      const r1 = moonR * 0.96;
      const r2 = moonR * (1.06 + 0.04 * Math.sin(this._time * 2 + i));
      ctx.beginPath();
      ctx.moveTo(moonX + Math.cos(a) * r1, moonY + Math.sin(a) * r1);
      ctx.lineTo(moonX + Math.cos(a) * r2, moonY + Math.sin(a) * r2);
      ctx.stroke();
    }

    // Fragmentos flotando hacia la Tierra
    for (let i = 0; i < this._moonFragments.length; i++) {
      const frag = this._moonFragments[i];
      frag.baseDist += frag.driftSpeed * dt;
      if (frag.baseDist > 0.32) frag.baseDist = 0.015;
      frag.rot += frag.rotSpeed * dt;

      const travelPx = frag.baseDist * w;
      const angle = dirAngle + frag.spread * (1 - frag.baseDist * 1.4);
      const fx = moonX + Math.cos(angle) * (moonR * 0.45 + travelPx);
      const fy = moonY + Math.sin(angle) * (moonR * 0.45 + travelPx);
      const fade = Math.max(0, 1 - frag.baseDist / 0.32);

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(frag.rot);
      ctx.globalAlpha = fade * (0.55 + frag.depth * 0.45);
      ctx.fillStyle = frag.lit ? "#cbd5e1" : "#64748b";
      ctx.beginPath();
      frag.verts.forEach((v, idx) => {
        if (idx === 0) ctx.moveTo(v.x * frag.size, v.y * frag.size);
        else ctx.lineTo(v.x * frag.size, v.y * frag.size);
      });
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  },

   _drawEarthAndImpacts(ctx, dt, bass=0, mid=0, high=0, beat=0) {
    const w = this._width;
    const h = this._height;
    const ex = this._layout.earth.x * w;
    const ey = this._layout.earth.y * h;
    const er = this._layout.earth.rRatio * w;


    ctx.save();

    // 1. Bruma atmosférica exterior
    const atmoGrad = ctx.createRadialGradient(ex, ey, er * 0.85, ex, ey, er * 1.48);
    atmoGrad.addColorStop(0, "rgba(186, 230, 253, 0.4)");
    atmoGrad.addColorStop(0.45, `rgba(148, 197, 233, ${(0.2 + bass * 0.12).toFixed(2)})`);
    atmoGrad.addColorStop(1, "rgba(148, 197, 233, 0)");
    ctx.fillStyle = atmoGrad;
    ctx.beginPath();
    ctx.arc(ex, ey, er * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // 2. Esfera de la Tierra recortada
    ctx.save();
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.clip();

    // Océano base con iluminación ampliada (+10% zona iluminada)
    const oceanGrad = ctx.createRadialGradient(
      ex + er * 0.65,
      ey - er * 0.72,
      er * 0.15,
      ex + er * 0.15,
      ey - er * 0.2,
      er * 1.45
    );
    oceanGrad.addColorStop(0, "#e0f2fe");
    oceanGrad.addColorStop(0.28, "#38bdf8");
    oceanGrad.addColorStop(0.65, "#1d4ed8");
    oceanGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(ex - er, ey - er, er * 2, er * 2);

    // Continentes rotando en proyección esférica
    const rotLon = this._time * 0.085;
    const tiltLat = 0.25;
    const cosTilt = Math.cos(tiltLat);
    const sinTilt = Math.sin(tiltLat);

    ctx.fillStyle = "rgba(30, 64, 115, 0.68)";
    for (let c = 0; c < this._continents.length; c++) {
      const poly = this._continents[c];
      let visibleCount = 0;
      const projected = poly.map((pt) => {
        const lon = pt.lon + rotLon;
        const cosPhi = Math.cos(pt.lat);
        const sinPhi = Math.sin(pt.lat);
        const x0 = cosPhi * Math.sin(lon);
        const y0 = sinPhi;
        const z0 = cosPhi * Math.cos(lon);

        const y1 = y0 * cosTilt - z0 * sinTilt;
        const z1 = y0 * sinTilt + z0 * cosTilt;
        if (z1 > -0.15) visibleCount++;

        return { x: ex + x0 * er, y: ey - y1 * er };
      });

      if (visibleCount >= 3) {
        ctx.beginPath();
        projected.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fill();
      }
    }

    // Sombra menguante desplazada para dar +10% extra de superficie iluminada
    const shadowGrad = ctx.createRadialGradient(
      ex + er * 0.78,
      ey - er * 0.85,
      er * 0.65,
      ex + er * 0.25,
      ey - er * 0.32,
      er * 1.48
    );
    shadowGrad.addColorStop(0, "rgba(2, 6, 23, 0)");
    shadowGrad.addColorStop(0.55, "rgba(2, 6, 23, 0.18)");
    shadowGrad.addColorStop(0.82, "rgba(2, 6, 23, 0.68)");
    shadowGrad.addColorStop(1, "rgba(2, 6, 23, 0.92)");
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(ex - er, ey - er, er * 2, er * 2);

    // Borde brillante ionosférico interno
    ctx.strokeStyle = "rgba(224, 242, 254, 0)";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ex, ey, er - 1.5, -Math.PI * 0.68, Math.PI * 0.18);
    ctx.stroke();

    // 3. Impactos frecuentes estilo anime 80s (círculo recortado en fase lunar)
    this._impactCooldown -= dt;
    const spawnTrigger =
      (beat > 0.45 && this._impactCooldown <= 0) ||
      (this._impactCooldown <= -0.25 && Math.random() < 0.35);

    if (spawnTrigger) {
      this._impactCooldown = 0.14 + Math.random() * 0.22;
      const impAngle = -Math.PI * 0.62 + Math.random() * 0.95;
      const impDist = er * (0.38 + Math.random() * 0.56);
      this._earthImpacts.push({
        x: ex + Math.cos(impAngle) * impDist,
        y: ey + Math.sin(impAngle) * impDist,
        age: 0,
        duration: 0.48 + Math.random() * 0.28,
        maxR: 3.2 + Math.random() * 4.2
      });
    }

    for (let i = this._earthImpacts.length - 1; i >= 0; i--) {
      const imp = this._earthImpacts[i];
      imp.age += dt;
      if (imp.age >= imp.duration) {
        this._earthImpacts.splice(i, 1);
        continue;
      }

      const t = imp.age / imp.duration;
      const r = imp.maxR * Math.min(1, t * 4.5);
      const eclipsePhase = Math.max(0, (t - 0.18) / 0.82);

      ctx.save();
      ctx.beginPath();
      ctx.arc(imp.x, imp.y, r, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - t * 0.2).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(imp.x, imp.y, r, 0, Math.PI * 2);
      ctx.fill();

      if (eclipsePhase > 0) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "rgb(255, 255, 255)";
        ctx.beginPath();
        const offset = r * 2 * (1 - eclipsePhase);
        ctx.arc(imp.x - offset, imp.y - offset * 0.35, r * 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore(); // Fin clip Tierra

    // 4. Destellos rectos multicolor tipo ecualizador alrededor de TODA la Tierra (360°)
    const rayCount = 64;
    const eqColors = [
      "rgba(125, 211, 252, 0.85)", // Cian celeste
      "rgba(52, 211, 153, 0.82)",  // Verde aurora
      "rgba(167, 139, 250, 0.82)", // Violeta
      "rgba(244, 114, 182, 0.82)", // Magenta rosado
      "rgba(253, 224, 71, 0.82)"   // Dorado cálido
    ];

    ctx.lineCap = "round";
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * Math.PI * 2;
      // Banda de frecuencia simulada por posición angular
      //Confirmar valore de entrada de banda de frecuencia
      const bandSelector = i % 3;
      const bandEnergy = bandSelector === 0 ? bass : bandSelector === 1 ? mid : high;
      const harmonic =
        0.5 +
        0.5 * Math.sin(this._time * 6 + i * 0.7) * Math.cos(this._time * 3.5 - i * 0.4);

      const rayLen = (er * (0.045 + bandEnergy * 0.16 * harmonic + beat * 0.045 * (i % 2 === 0 ? 1 : 0.4)));
    
      const r1 = er * 1.515;
      const r2 = r1 + rayLen ;

      ctx.strokeStyle = eqColors[i % eqColors.length];
      ctx.lineWidth = (1.15 + bandEnergy * 1.1);
      
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(a) * r1, ey + Math.sin(a) * r1);
      ctx.lineTo(ex + Math.cos(a) * r2, ey + Math.sin(a) * r2);
      ctx.stroke();
    }

    ctx.restore();
  },


  _drawCharacterTrail(ctx, bass, high, beat) {
    const w = this._width;
    const h = this._height;

     const startX = 0.195 * w;
    const startY = 0.655 * h;

    const progress = Math.min(1, this._time / 16);
    const ease = 1 - Math.pow(1 - progress, 1.4);
    const endX = (this._layout.shipStart.x + (this._layout.shipEnd.x - this._layout.shipStart.x) * ease) * w;
    const endY = (this._layout.shipStart.y + (this._layout.shipEnd.y - this._layout.shipStart.y) * ease) * h;

    const dx = endX - startX;
    const dy = endY - startY;
    const angle = Math.atan2(dy, dx);
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);

    ctx.save();

    for (let r = 0; r < 2; r++) {
      const ringDist = 8 + r * 16 + Math.sin(this._time * 3 + r) * 2;
      const rx = startX + Math.cos(angle) * ringDist;
      const ry = startY + Math.sin(angle) * ringDist;
      const radiusX = (22 - r * 6) * (1 + bass * 0.15);
      const radiusY = (7 - r * 2) * (1 + bass * 0.15);

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(angle + Math.PI / 2);
      ctx.strokeStyle = `rgba(224, 242, 254, ${(0.55 - r * 0.2).toFixed(2)})`;
      ctx.lineWidth = 1.6 - r * 0.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, radiusX, radiusY, 0, -Math.PI * 0.85, Math.PI * 0.85);
      ctx.stroke();
      ctx.restore();
    }

    const coreGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    coreGrad.addColorStop(0, "rgba(224, 242, 254, 0.25)");
    coreGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.85)");
    coreGrad.addColorStop(1, "rgba(255, 255, 255, 1)");

    ctx.strokeStyle = coreGrad;
    ctx.lineWidth = 1.8 + high * 0.8;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    for (let strand = 0; strand < 2; strand++) {
      const sign = strand === 0 ? 1 : -1;
      ctx.beginPath();
      const segments = 36;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const envelope = Math.sin(t * Math.PI) * (1 - t * 0.45);
        const wave = Math.sin(t * 14 - this._time * 9 + strand * Math.PI) * (5.5 + high * 3.5) * envelope * sign;
        const px = startX + dx * t + perpX * wave;
        const py = startY + dy * t + perpY * wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = strand === 0 ? "rgba(186, 230, 253, 0.65)" : "rgba(255, 255, 255, 0.5)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    const tipFlare = 6 + high * 5 + beat * 4;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.3;
    for (let side = -1; side <= 1; side += 2) {
      const whiskerAngle = angle + Math.PI + side * 0.42;
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(endX + Math.cos(whiskerAngle) * tipFlare, endY + Math.sin(whiskerAngle) * tipFlare);
      ctx.stroke();
    }

    const tipGlow = ctx.createRadialGradient(endX, endY, 0, endX, endY, 9 + beat * 5);
    tipGlow.addColorStop(0, "#ffffff");
    tipGlow.addColorStop(0.4, "rgba(125, 211, 252, 0.85)");
    tipGlow.addColorStop(1, "rgba(125, 211, 252, 0)");
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(endX, endY, 9 + beat * 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  _updateAndDrawMeteors(ctx, dt, bass, high, targetLayers) {
    const w = this._width;
    const h = this._height;

    ctx.save();
    ctx.lineCap = "round";

    for (let i = 0; i < this._meteors.length; i++) {
      const m = this._meteors[i];
      if (!targetLayers.includes(m.layer)) continue;

      m.x += Math.cos(m.angle) * m.speed * dt;
      m.y += Math.sin(m.angle) * m.speed * dt;

      if (m.x < -0.5 || m.y > 1.5) {
        Object.assign(m, this._createMeteor(m.layer, false));
        continue;
      }

      const headX = m.x * w;
      const headY = m.y * h;
      const tailLenPx = m.maxLen * w * (1 + bass * 0.18);
      const tailX = headX - Math.cos(m.angle) * tailLenPx;
      const tailY = headY - Math.sin(m.angle) * tailLenPx;

      const auraGrad = ctx.createLinearGradient(headX, headY, tailX, tailY);
      auraGrad.addColorStop(0, `rgba(254, 240, 138, ${(m.alpha * (0.45 + high * 0.4)).toFixed(2)})`);
      auraGrad.addColorStop(0.45, `rgba(234, 179, 8, ${(m.alpha * (0.2 + bass * 0.25)).toFixed(2)})`);
      auraGrad.addColorStop(1, "rgba(234, 179, 8, 0)");

      ctx.strokeStyle = auraGrad;
      ctx.lineWidth = m.width * (2.6 + bass * 2.2 + high * 1.4);
      ctx.beginPath();
      ctx.moveTo(headX, headY);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      const coreGrad = ctx.createLinearGradient(headX, headY, tailX, tailY);
      coreGrad.addColorStop(0, `rgba(255, 255, 255, ${m.alpha.toFixed(2)})`);
      coreGrad.addColorStop(0.25, `rgba(253, 224, 71, ${(m.alpha * 0.92).toFixed(2)})`);
      coreGrad.addColorStop(1, "rgba(253, 224, 71, 0)");

      ctx.strokeStyle = coreGrad;
      ctx.lineWidth = m.width;
      ctx.beginPath();
      ctx.moveTo(headX, headY);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }

    ctx.restore();
  }
};
