export const SetMoonSurf = {
  id: "moon-surf",
  name: {
    es: "Set 03 · Coro · Surfeando la Aurora",
    en: "Set 03 · Chorus · Surfing the Aurora"
  },
  minEnergy: 0.55,

  mount(stageEl, options = {}) {
    this.stageEl = stageEl;
    this.showRigGuides = Boolean(options.showRigGuides);
    this.time = 0;

    this.verses = options.verses || ["Luna rota en que voy!"];

    // Estado de navegación en Eje Z (0.15 = primer plano, 0.85 = fondo)
    this.surfZ = 0.42;
    this.targetZ = 0.42;
    this.prevLayerZone = 1; // 0: frente, 1: medio, 2: fondo

    // Estado de maniobras evasivas ("none" | "superman" | "flip" | "carve")
    this.trick = {
      type: "none",
      timer: 0,
      duration: 1.0,
      cooldown: 0.6
    };

    this.root = document.createElement("div");
    this.root.className = "set-moon-surf";
    this.root.innerHTML = `
      <style>
        .set-moon-surf {
          position: absolute;
          inset: 0;
          overflow: hidden;
          background: #171a4a;
        }

        .ms-canvas-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 1;
        }

        .ms-canvas-mid {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 4;
          pointer-events: none;
        }

        .ms-canvas-fg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 14;
          pointer-events: none;
        }

        /* =========================================================
           RIG MOTOLUNA VOLADORA + PILOTO (ESCALABLE EN EJE Z)
           ========================================================= */
        .ms-craft-anchor {
          position: absolute;
          left: 36%;
          top: 56%;
          width: 240px;
          height: 220px;
          z-index: 8; /* Dinámico entre 3, 8 y 12 según eje Z */
          transform-origin: 50% 65%;
          pointer-events: none;
          will-change: transform, left, top;
        }

        .ms-craft-body {
          position: relative;
          width: 100%;
          height: 100%;
          transform-origin: 50% 60%;
        }

        /* Luna menguante (Motoluna voladora) */
        .ms-moon-board {
          position: absolute;
          left: 44px;
          top: 28px;
          width: 148px;
          height: 158px;
          filter: drop-shadow(0 0 16px rgba(1, 248, 248, 0.45))
                  drop-shadow(0 0 34px rgba(56, 189, 248, 0.45));
          z-index: 4;
        }

        /* Rig del Personaje Surfeando con Rodillas y Codos Articulados */
        .ms-rider {
          position: absolute;
          left: 62px;
          top: 44px;
          width: 110px;
          height: 130px;
          transform-origin: 85% 22%; /* Pivote en la mano agarrada a la cresta */
          z-index: 5;
        }

        .ms-pelvis {
          position: absolute;
          left: 42px;
          top: 62px;
          width: 18px;
          height: 16px;
          border-radius: 8px;
          background: #090d1a;
          transform-origin: 50% 50%;
        }

        /* Pierna trasera: Muslo + Pantorrilla (Rodilla) */
        .ms-thigh-back {
          position: absolute;
          left: 2px;
          top: 10px;
          width: 11px;
          height: 25px;
          border-radius: 6px;
          background: #090d1a;
          transform-origin: 50% 15%;
          transform: rotate(44deg);
        }

        .ms-calf-back {
          position: absolute;
          left: 0px;
          top: 21px;
          width: 10px;
          height: 25px;
          border-radius: 5px;
          background: #090d1a;
          transform-origin: 50% 12%;
          transform: rotate(-22deg);
        }

        /* Pierna delantera: Muslo + Pantorrilla (Rodilla) */
        .ms-thigh-front {
          position: absolute;
          left: 10px;
          top: 8px;
          width: 11px;
          height: 24px;
          border-radius: 6px;
          background: #0f172a;
          transform-origin: 50% 15%;
          transform: rotate(-48deg);
        }

        .ms-calf-front {
          position: absolute;
          left: 0px;
          top: 20px;
          width: 10px;
          height: 24px;
          border-radius: 5px;
          background: #0f172a;
          transform-origin: 50% 12%;
          transform: rotate(34deg);
        }

        /* Torso inclinado hacia el manillar superior */
        .ms-torso {
          position: absolute;
          left: 2px;
          top: -36px;
          width: 18px;
          height: 42px;
          border-radius: 10px;
          background: #090d1a;
          box-shadow: inset -2px 1px 0 rgba(254, 240, 138, 0.45);
          transform-origin: 50% 90%;
          transform: rotate(30deg);
        }

        /* Cabeza */
        .ms-head {
          position: absolute;
          left: -2px;
          top: -24px;
          width: 22px;
          height: 24px;
          border-radius: 50%;
          background: #090d1a;
          box-shadow: inset -2px 2px 0 rgba(254, 240, 138, 0.55);
          transform-origin: 50% 90%;
          transform: rotate(-16deg);
        }

        /* Brazo delantero: Hombro + Antebrazo (Codo) sujetando la cresta */
        .ms-arm-front {
          position: absolute;
          left: 10px;
          top: 6px;
          width: 20px;
          height: 9px;
          border-radius: 6px;
          background: #090d1a;
          transform-origin: 15% 50%;
          transform: rotate(-16deg);
          z-index: 6;
        }

        .ms-forearm-front {
          position: absolute;
          left: 17px;
          top: 0px;
          width: 19px;
          height: 8px;
          border-radius: 5px;
          background: #090d1a;
          transform-origin: 15% 50%;
          transform: rotate(-14deg);
        }

        /* Brazo trasero: Hombro + Antebrazo (Codo) equilibrando */
        .ms-arm-back {
          position: absolute;
          left: -14px;
          top: 8px;
          width: 19px;
          height: 9px;
          border-radius: 6px;
          background: #0f172a;
          transform-origin: 85% 50%;
          transform: rotate(-22deg);
        }

        .ms-forearm-back {
          position: absolute;
          left: -16px;
          top: 0px;
          width: 18px;
          height: 8px;
          border-radius: 5px;
          background: #0f172a;
          transform-origin: 85% 50%;
          transform: rotate(-26deg);
        }

        /* Bufanda roja de 3 tramos (4 vértices) ondeando a gran velocidad */
        .ms-scarf-1 {
          position: absolute;
          left: -24px;
          top: -2px;
          width: 28px;
          height: 10px;
          border-radius: 6px;
          background: #e11d48;
          transform-origin: 90% 50%;
          z-index: 7;
        }

        .ms-scarf-2 {
          position: absolute;
          left: -26px;
          top: 1px;
          width: 30px;
          height: 9px;
          border-radius: 6px;
          background: #f43f5e;
          transform-origin: 90% 50%;
        }

        .ms-scarf-3 {
          position: absolute;
          left: -26px;
          top: 1px;
          width: 30px;
          height: 7px;
          border-radius: 8px 4px 4px 8px;
          background: #fb7185;
          transform-origin: 90% 50%;
        }

        /* Verso del Coro en primer plano superior-izquierdo (espacio libre del cielo) */
        .ms-verse-box {
          position: absolute;
          left: 6%;
          top: 9%;
          max-width: 58%;
          z-index: 20;
          pointer-events: none;
        }

        .ms-verse-text {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-style: italic;
          font-size: clamp(1.15rem, 2.3vw, 1.65rem);
          font-weight: 700;
          letter-spacing: 0.02em;
          color: #ffffff;
          text-shadow:
            0 0 18px rgba(56, 189, 248, 0.85),
            0 3px 12px rgba(2, 6, 23, 0.95);
        }

        /* Guías de Rig para calcar sprites encima */
        .rig-guides-on .ms-pelvis,
        .rig-guides-on .ms-torso,
        .rig-guides-on .ms-head,
        .rig-guides-on .ms-leg-back,
        .rig-guides-on .ms-leg-front,
        .rig-guides-on .ms-arm-front,
        .rig-guides-on .ms-arm-back,
        .rig-guides-on .ms-thigh-back,
        .rig-guides-on .ms-calf-back, 
        .rig-guides-on .ms-thigh-front, 
        .rig-guides-on .ms-calf-front, 
        .rig-guides-on .ms-forearm-front, 
        .rig-guides-on .ms-forearm-back,
        .rig-guides-on .ms-scarf-1,
        .rig-guides-on .ms-scarf-2,
        .rig-guides-on .ms-scarf-3,
        .rig-guides-on .ms-moon-board {
          outline: 1.5px dashed #00aeff8c;
        }

        .rig-guides-on .ms-pivot {
          position: absolute;
          left: 50%;
          top: 20%;
          width: 6px;
          height: 6px;
          margin: -3px 0 0 -3px;
          border-radius: 50%;
          background: #f43f5e;
          box-shadow: 0 0 6px #fff;
          z-index: 12;
        }

        .rig-guides-on .ms-scarf-pivot {
          position: absolute;
          right: 3px;
          top: 50%;
          width: 5px;
          height: 5px;
          margin-top: -2.5px;
          border-radius: 50%;
          background: #38bdf8;
          box-shadow: 0 0 6px #fff;
        }
      </style>

      <!-- Capa 1 (z=1): Espacio exterior, nebulosa solar derecha, estrellas, arco Tierra y Aurora -->
      <canvas class="ms-canvas-bg" id="ms-canvas-bg"></canvas>

      <!-- Capa 2 (z=4): Nubes lejanas/medias y meteoritos de fondo -->
      <canvas class="ms-canvas-mid" id="ms-canvas-mid"></canvas>

      <!-- Capa 3 (z=3..12 dinámico): Motoluna Voladora + Piloto -->
      <div class="ms-craft-anchor ${this.showRigGuides ? "rig-guides-on" : ""}" id="ms-craft-anchor">
        <div class="ms-craft-body" id="ms-craft-body">
          <!-- Luna menguante SVG nítida e iluminada -->
          <svg class="ms-moon-board" viewBox="0 0 150 160" fill="none">
            <defs>
              <linearGradient id="moonSurfGrad" x1="20" y1="10" x2="135" y2="145" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fdf4ff" />
                <stop offset="45%" stop-color="#f5d0fe" />
                <stop offset="100%" stop-color="#88e7ff" />
              </linearGradient>
            </defs>
            <path
              d="M 88 8 C 138 34, 144 108, 92 144 C 58 164, 16 154, 6 136 C 46 142, 86 112, 92 68 C 96 40, 88 20, 88 8 Z"
              fill="url(#moonSurfGrad)"
              stroke="#00eeff9f"
              stroke-width="2.5"
            />
          </svg>

          <!-- Rig del personaje -->
           <!-- Rig del personaje con rodillas y codos articulados -->
          <div class="ms-rider" id="ms-rider">
            <div class="ms-pelvis" id="ms-pelvis">
              <span class="ms-pivot"></span>

              <div class="ms-thigh-back" id="ms-thigh-back">
                <span class="ms-pivot"></span>
                <div class="ms-calf-back" id="ms-calf-back"><span class="ms-pivot"></span></div>
              </div>

              <div class="ms-thigh-front" id="ms-thigh-front">
                <span class="ms-pivot"></span>
                <div class="ms-calf-front" id="ms-calf-front"><span class="ms-pivot"></span></div>
              </div>

              <div class="ms-torso" id="ms-torso">
                <span class="ms-pivot"></span>

                <div class="ms-arm-back" id="ms-arm-back">
                  <span class="ms-pivot"></span>
                  <div class="ms-forearm-back" id="ms-forearm-back"><span class="ms-pivot"></span></div>
                </div>

                <div class="ms-arm-front" id="ms-arm-front">
                  <span class="ms-pivot"></span>
                  <div class="ms-forearm-front" id="ms-forearm-front"><span class="ms-pivot"></span></div>
                </div>

                <div class="ms-head" id="ms-head"><span class="ms-pivot"></span></div>

                <div class="ms-scarf-1" id="ms-s1">
                  <span class="ms-scarf-pivot"></span>
                  <div class="ms-scarf-2" id="ms-s2">
                    <span class="ms-scarf-pivot"></span>
                    <div class="ms-scarf-3" id="ms-s3">
                      <span class="ms-scarf-pivot"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>

      <!-- Capa 4 (z=14): Nubes oscuras primer plano, estela Nube Voladora, partículas y meteoritos cercanos -->
      <canvas class="ms-canvas-fg" id="ms-canvas-fg"></canvas>

      <div class="ms-verse-box">
        <p class="ms-verse-text" id="ms-verse"></p>
      </div>
    `;

    stageEl.appendChild(this.root);

    this.bgCanvas = this.root.querySelector("#ms-canvas-bg");
    this.bgCtx = this.bgCanvas.getContext("2d");
    this.midCanvas = this.root.querySelector("#ms-canvas-mid");
    this.midCtx = this.midCanvas.getContext("2d");
    this.fgCanvas = this.root.querySelector("#ms-canvas-fg");
    this.fgCtx = this.fgCanvas.getContext("2d");

    this.elAnchor = this.root.querySelector("#ms-craft-anchor");
    this.elCraftBody = this.root.querySelector("#ms-craft-body");

    this.elRider = this.root.querySelector("#ms-rider");
    this.elTorso = this.root.querySelector("#ms-torso");
    this.elPelvis = this.root.querySelector("#ms-pelvis");
    this.elThighBack = this.root.querySelector("#ms-thigh-back");
    this.elCalfBack = this.root.querySelector("#ms-calf-back");
    this.elThighFront = this.root.querySelector("#ms-thigh-front");
    this.elCalfFront = this.root.querySelector("#ms-calf-front");
    this.elArmBack = this.root.querySelector("#ms-arm-back");
    this.elForearmBack = this.root.querySelector("#ms-forearm-back");
    this.elForearmFront = this.root.querySelector("#ms-forearm-front"); 

    this.elS1 = this.root.querySelector("#ms-s1");
    this.elS2 = this.root.querySelector("#ms-s2");
    this.elS3 = this.root.querySelector("#ms-s3");
    this.elVerse = this.root.querySelector("#ms-verse");

    if (this.elVerse) {
      this.elVerse.textContent = this.verses || ["Luna rota en que voy!", "Que te entrega siempre lo mejor"];
    }

    this.initEntities();
  },
  initEarthCities(W, H) {
    // 5 grandes regiones metropolitanas orbitales con nodos y carreteras iluminadas
    const hubs = [
      { cx: W * 0.18, cy: H * 0.72, spread: 95, count: 38 },
      { cx: W * 0.38, cy: H * 0.69, spread: 120, count: 52 },
      { cx: W * 0.58, cy: H * 0.73, spread: 105, count: 44 },
      { cx: W * 0.78, cy: H * 0.70, spread: 115, count: 48 },
      { cx: W * 0.96, cy: H * 0.74, spread: 90, count: 34 }
    ];

    this.cityClusters = hubs.map((hub) => {
      const nodes = Array.from({ length: hub.count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.pow(Math.random(), 0.7) * hub.spread;
        return {
          ox: Math.cos(angle) * dist,
          oy: Math.sin(angle) * dist * 0.36, // Perspectiva esférica achatada
          size: 0.7 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2
        };
      });

      // Filamentos de autopistas conectando nodos cercanos
      const roads = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].ox - nodes[j].ox, nodes[i].oy - nodes[j].oy);
          if (d < 28 && roads.length < 45) {
            roads.push([i, j]);
          }
        }
      }

      return { cx: hub.cx, cy: hub.cy, nodes, roads };
    });
  },

  setRigGuides(enabled) {
    this.showRigGuides = Boolean(enabled);
    if (this.elAnchor) {
      this.elAnchor.classList.toggle("rig-guides-on", this.showRigGuides);
    }
  },

  initEntities() {
    const W = 960;
    const H = 540;
    [this.bgCanvas, this.midCanvas, this.fgCanvas].forEach((c) => {
      c.width = W;
      c.height = H;
    });

    // Estrellas en el espacio exterior (mitad superior)
    this.stars = Array.from({ length: 110 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (H * 0.62),
      size: 0.7 + Math.random() * 1.8,
      speed: 0.15 + Math.random() * 0.45,
      twinkle: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.75 ? "#bae6fd" : "#f8fafc"
    }));

     // 3 Capas de nubes más abajo para dejar visible la curvatura y luces de la Tierra
    this.cloudLayers = [
      this.createCloudLayer(17, H * 0.76, 2.2, 0.62, "far"),
      this.createCloudLayer(16, H * 0.86, 4.4, 0.88, "mid"),
      this.createCloudLayer(16, H * 0.98, 7.6, 1.18, "fg")
    ];

    this.initEarthCities(W, H);

    this.meteorSparks = [];
    // Meteoritos cayendo en ángulo agudo de derecha a izquierda y arriba hacia abajo
    this.meteors = Array.from({ length: 5 }, (_, i) => this.spawnMeteor(W, H, i * 180));

    // Partículas de estela tipo Nube Voladora + ráfagas al cambiar de capa de nubes
    this.trailParticles = [];
    this.burstParticles = [];
  },

  buildCloudShape(x, baseY, speed, scale, tier) {
    const puffCount = 4 + Math.floor(Math.random() * 6); // Entre 4 y 9 cúmulos
    const totalWidth = (110 + Math.random() * 140) * scale;
    const peakIndex = Math.floor(Math.random() * puffCount); // Torre principal descentrada

    const puffs = Array.from({ length: puffCount }, (_, j) => {
      const t = puffCount > 1 ? j / (puffCount - 1) : 0.5;
      const distFromPeak = Math.abs(j - peakIndex) / Math.max(1, puffCount - 1);
      const arch = Math.pow(1 - distFromPeak, 1.35);

      return {
        ox: (t - 0.5) * totalWidth + (Math.random() - 0.5) * 18 * scale,
        oy: -arch * (18 + Math.random() * 18) * scale + (Math.random() - 0.5) * 8 * scale,
        r: (18 + arch * (22 + Math.random() * 14) + Math.random() * 10) * scale,
        phase: Math.random() * Math.PI * 2,
        wobbleSpeed: 1.8 + Math.random() * 2.4,
        driftAmp: (2 + Math.random() * 4.5) * scale
      };
    });

    return {
      x,
      y: baseY + (Math.random() - 0.5) * 32,
      baseY,
      speed: speed * (0.88 + Math.random() * 0.24),
      scale,
      tier,
      puffs
    };
  },

  createCloudLayer(count, baseY, speed, scale, tier) {
    const W = 960;
    return Array.from({ length: count }, (_, i) => {
      const startX = (i / count) * (W + 340) + (Math.random() - 0.5) * 60;
      return this.buildCloudShape(startX, baseY, speed, scale, tier);
    });
  },


  spawnMeteor(W, H, offsetX = 0) {
    const z = Math.random(); // 0 = cerca (grande), 1 = lejos (pequeño)
    const size = 6 + (1 - z) * 14;
    const speed = 6.5 + (1 - z) * 7.5;
    const angle = (22 + Math.random() * 14) * (Math.PI / 180); // Ángulo agudo
    return {
      x: W + 80 + offsetX + Math.random() * 320,
      y: 20 + Math.random() * (H * 0.48),
      vx: -Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size,
      z,
      tailLen: 95 + (1 - z) * 135,
      dodged: false
    };
  },

  emitBurst(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4.5;
      this.burstParticles.push({
        x: x + (Math.random() - 0.5) * 35,
        y: y + (Math.random() - 0.5) * 16,
        vx: Math.cos(ang) * spd - 2.5,
        vy: Math.sin(ang) * spd * 0.6 - 0.8,
        r: 4 + Math.random() * 10,
        life: 1,
        decay: 0.025 + Math.random() * 0.02,
        color
      });
    }
  },

  triggerTrick(type, duration = 1.05) {
    if (this.trick.type !== "none") return;
    this.trick.type = type;
    this.trick.timer = 0;
    this.trick.duration = duration;
  },

  // Dibuja una nube volumétrica esponjosa con borde superior iluminado por la aurora y sombra inferior
  drawVolumetricCloud(ctx, cloud, auroraHue, bass, beat) {
    const safeBass = Number.isFinite(bass) ? bass : 0;
    const safeBeat = Number.isFinite(beat) ? beat : 0;
    const isDarkFg = cloud.tier === "fg";
    const isMid = cloud.tier === "mid";

    // Precalcular posiciones y radios deformados dinámicamente en este frame
    const dynamicPuffs = cloud.puffs.map((p) => {
      const wave = Math.sin(this.time * p.wobbleSpeed + p.phase);
      const morphPulse = 1 + wave * 0.08 + safeBass * 0.12 + safeBeat * 0.07;
      return {
        x: cloud.x + p.ox + Math.cos(this.time * 1.4 + p.phase) * p.driftAmp,
        y: cloud.y + p.oy + wave * p.driftAmp * 0.85,
        r: Math.max(6, p.r * morphPulse)
      };
    });

    // 1. Halo luminoso en la cresta reactivo al color de la aurora boreal
    ctx.save();
    ctx.shadowColor = `hsla(${auroraHue}, 95%, 64%, ${isDarkFg ? 0.55 : 0.72})`;
    ctx.shadowBlur = 16 + safeBeat * 16;
    ctx.fillStyle = `hsla(${auroraHue}, 92%, 74%, ${isDarkFg ? 0.26 : 0.44})`;
    ctx.beginPath();
    for (const dp of dynamicPuffs) {
      ctx.moveTo(dp.x + dp.r, dp.y - 5);
      ctx.arc(dp.x, dp.y - 5, dp.r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();

    // 2. Cuerpo principal esponjoso de la nube
    ctx.fillStyle = isDarkFg
      ? "#1e3a5fc2"
      : isMid
      ? "#6488a8ad"
      : "#97fd933b";
    ctx.beginPath();
    for (const dp of dynamicPuffs) {
      ctx.moveTo(dp.x + dp.r, dp.y);
      ctx.arc(dp.x, dp.y, dp.r, 0, Math.PI * 2);
    }
    ctx.fill();

    // 3. Base sombreada para volumen 3D
    ctx.fillStyle = isDarkFg
      ? "#0f172a9d"
      : isMid
      ? "#33415594"
      : "#4755699c";
    ctx.beginPath();
    for (const dp of dynamicPuffs) {
      const baseR = dp.r * 0.88;
      const baseOy = dp.y + 10 * cloud.scale;
      ctx.moveTo(dp.x + baseR, baseOy);
      ctx.arc(dp.x, baseOy, baseR, 0, Math.PI * 2);
    }
    ctx.fill();
  },


   drawMeteor(ctx, m, high, beat) {
    const safeHigh = Number.isFinite(high) ? high : 0;
    const safeBeat = Number.isFinite(beat) ? beat : 0;

    const norm = Math.hypot(m.vx, m.vy) || 1;
    const dx = m.vx / norm; // Vector unitario de avance
    const dy = m.vy / norm;
    // Vector perpendicular para ondular la estela por turbulencia
    const perpX = -dy;
    const perpY = dx;

    const tail = m.tailLen * (1 + safeHigh * 0.38 + safeBeat * 0.22);
    const tailX = m.x - dx * tail;
    const tailY = m.y - dy * tail;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // 1. Estela ondulante de plasma (turbulencia atmosférica)
    const segments = 18;
    const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.76)");
    grad.addColorStop(0.18, "rgba(254, 240, 138, 0.66)");
    grad.addColorStop(0.55, "rgba(249, 116, 22, 0.42)");
    grad.addColorStop(1, "rgba(220, 38, 38, 0)");

    ctx.strokeStyle = grad;
    ctx.lineCap = "round";

    for (let s = 0; s < segments; s++) {
      const t0 = s / segments;
      const t1 = (s + 1) / segments;

      const wave0 = Math.sin(t0 * 14 - this.time * 24 + m.size) * (t0 * m.size * 0.55);
      const wave1 = Math.sin(t1 * 14 - this.time * 24 + m.size) * (t1 * m.size * 0.55);

      const x0 = m.x - dx * (tail * t0) + perpX * wave0;
      const y0 = m.y - dy * (tail * t0) + perpY * wave0;
      const x1 = m.x - dx * (tail * t1) + perpX * wave1;
      const y1 = m.y - dy * (tail * t1) + perpY * wave1;

      ctx.lineWidth = Math.max(1.5, m.size * 1.35 * (1 - t0 * 0.78));
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // 2. Halo intenso de reentrada + onda de choque en la punta (bow shock)
    const flareRadius = m.size * (1.85 + safeBeat * 0.45);
    const flareGrad = ctx.createRadialGradient(
      m.x + dx * 2,
      m.y + dy * 2,
      m.size * 0.15,
      m.x,
      m.y,
      flareRadius
    );
    flareGrad.addColorStop(0, "rgba(255, 255, 255, 0.53)");
    flareGrad.addColorStop(0.32, "rgba(254, 240, 138, 0.57)");
    flareGrad.addColorStop(0.68, "rgba(249, 115, 22, 0.35)");
    flareGrad.addColorStop(1, "rgba(239, 68, 68, 0)");

    ctx.fillStyle = flareGrad;
    ctx.beginPath();
    ctx.arc(m.x, m.y, flareRadius, 0, Math.PI * 2);
    ctx.fill();

    // Arco frontal incandescente por fricción del aire
    const moveAngle = Math.atan2(dy, dx);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = Math.max(1.8, m.size * 0.24);
    ctx.beginPath();
    ctx.arc(m.x + dx * 1.5, m.y + dy * 1.5, m.size * 0.85, moveAngle - 1.1, moveAngle + 1.1);
    ctx.stroke();

    ctx.restore();
  },

  update(audio, dt = 0.016) {
    if (!this.root || !this.bgCtx) return;

    const { bass = 0, mid = 0, high = 0, beat = 0, energy = 0, isPlaying = false } = audio;
    this.time += dt;

    const W = 960;
    const H = 540;
    const horizonY = H * (5 / 8); // 5/8 de arriba a abajo según tu especificación

    // Color dinámico de la aurora (verde 142 -> cian 185 -> violeta/magenta 295)
    const auroraHue = Math.round(142 + mid * 95 + Math.sin(this.time * 0.8) * 28);

    // =========================================================
    // 1. CAPA FONDO (z=1): ESPACIO, NEBULOSA SOLAR, TIERRA Y AURORA
    // =========================================================
    const bg = this.bgCtx;
    const spaceGrad = bg.createLinearGradient(0, 0, 0, horizonY);
    spaceGrad.addColorStop(0, "#131642");
    spaceGrad.addColorStop(0.65, "#23296b");
    spaceGrad.addColorStop(1, "#2e3a8c");
    bg.fillStyle = spaceGrad;
    bg.fillRect(0, 0, W, H);

    // Iluminación cálida del Sol fuera de pantalla a la derecha (como en tu dibujo)
    const sunHalo = bg.createRadialGradient(W * 0.96, H * 0.14, 20, W * 0.92, H * 0.18, W * 0.45);
    sunHalo.addColorStop(0, `rgba(254, 240, 138, ${(0.34 + beat * 0.14).toFixed(2)})`);
    sunHalo.addColorStop(0.45, "rgba(216, 180, 254, 0.18)");
    sunHalo.addColorStop(1, "rgba(30, 27, 75, 0)");
    bg.fillStyle = sunHalo;
    bg.fillRect(0, 0, W, horizonY);

    // Estrellas en el espacio exterior desplazándose suavemente
    for (const s of this.stars) {
      s.x -= s.speed * (isPlaying ? 1 + energy * 0.6 : 0.6);
      if (s.x < 0) s.x = W;
      s.twinkle += 0.05;
      const alpha = 0.45 + Math.sin(s.twinkle) * 0.35 + high * 0.2;
      bg.fillStyle = s.hue;
      bg.globalAlpha = Math.max(0.1, Math.min(1, alpha));
      bg.beginPath();
      bg.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      bg.fill();
    }
    bg.globalAlpha = 1;

    //Cambiar función de onda y rerducir opacidad para que la aurora sea más sutil y elegante
    // Aurora Boreal paramétrica extendiéndose hasta el horizonte
    //this.drawAurora(bg, W, horizonY, auroraHue, bass, beat);

    // Curvatura sutil de la Tierra a 5/8 de altura
    const earthRadius = W * 3.4;
    const earthCx = W * 0.5;
    const earthCy = horizonY + earthRadius;

    // 1. Halo atmosférico suave y luminoso (Airglow orbital estilo ISS)
    const glowThickness = 36 + bass * 22 + beat * 16;
    const atmoGrad = bg.createRadialGradient(
      earthCx,
      earthCy,
      earthRadius - 4,
      earthCx,
      earthCy,
      earthRadius + glowThickness
    );
    atmoGrad.addColorStop(0, `rgba(186, 230, 253, ${(0.72 + beat * 0.22).toFixed(2)})`);
    atmoGrad.addColorStop(0.28, `rgba(103, 232, 249, ${(0.42 + bass * 0.2).toFixed(2)})`);
    atmoGrad.addColorStop(0.62, `hsla(${auroraHue}, 85%, 72%, 0.16)`);
    atmoGrad.addColorStop(1, "rgba(15, 23, 42, 0)");

    bg.save();
    bg.globalCompositeOperation = "lighter";
    bg.fillStyle = atmoGrad;
    bg.beginPath();
    bg.arc(earthCx, earthCy, earthRadius + glowThickness, Math.PI * 1.38, Math.PI * 1.62);
    bg.lineTo(earthCx, earthCy);
    bg.closePath();
    bg.fill();
    bg.restore();
    
    

    // 2. Superficie de la Tierra recortada al arco del planeta
    bg.save();
    bg.beginPath();
    bg.arc(earthCx, earthCy, earthRadius, Math.PI * 1.38, Math.PI * 1.62);
    bg.lineTo(W, H);
    bg.lineTo(0, H);
    bg.closePath();
    bg.clip();

    // Base oceánica nocturna profunda
    const earthSurfaceGrad = bg.createLinearGradient(0, horizonY, 0, H);
    earthSurfaceGrad.addColorStop(0, "#9eb8fa");
    earthSurfaceGrad.addColorStop(0.35, "#4e6aa7");
    earthSurfaceGrad.addColorStop(1, "#253b79");
    bg.fillStyle = earthSurfaceGrad;
    bg.fillRect(0, horizonY - 10, W, H - horizonY + 20);

    // Textura sutil de masas continentales en rotación lenta
    const earthShift = (this.time * 12) % (W + 300);
    bg.fillStyle = "rgba(241, 245, 255, 0.35)";
    for (let k = -1; k <= 1; k++) {
      const baseX = k * (W + 300) - earthShift;
      bg.beginPath();
      bg.ellipse(baseX + 260, horizonY + 75, 210, 48, -0.06, 0, Math.PI * 2);
      bg.ellipse(baseX + 680, horizonY + 88, 250, 55, 0.05, 0, Math.PI * 2);
      bg.ellipse(baseX + 300, horizonY + 95, 250, 55, 0.05, 0, Math.PI * 2);
      bg.ellipse(baseX + 800, horizonY + 35, 250, 55, 0.05, 0, Math.PI * 2);
      bg.fill();
    }

    // 3. Redes de luces de ciudades (telarañas cálidas vistas desde el espacio)
    for (const cluster of this.cityClusters) {
      cluster.cx -= 0.22 * (isPlaying ? 1 + energy * 0.3 : 0.7);
      if (cluster.cx < -160) cluster.cx = W + 160;

      // Autopistas / filamentos tenues
      bg.strokeStyle = `rgba(253, 186, 116, ${(0.16 + mid * 0.12).toFixed(2)})`;
      bg.lineWidth = 0.75;
      bg.beginPath();
      for (const [a, b] of cluster.roads) {
        const na = cluster.nodes.at(a);
        const nb = cluster.nodes.at(b);
        if (!na || !nb) continue;
        bg.moveTo(cluster.cx + na.ox, cluster.cy + na.oy);
        bg.lineTo(cluster.cx + nb.ox, cluster.cy + nb.oy);
      }
      bg.stroke();

      // Puntos urbanos con ligero centelleo atmosférico
      for (const n of cluster.nodes) {
        const twinkle = 0.55 + Math.sin(this.time * 3.5 + n.phase) * 0.25 + high * 0.2;
        bg.fillStyle = `rgba(254, 243, 199, ${Math.min(0.95, twinkle).toFixed(2)})`;
        bg.beginPath();
        bg.arc(cluster.cx + n.ox, cluster.cy + n.oy, n.size, 0, Math.PI * 2);
        bg.fill();
      }
    }
    
    // 4. Capa de bruma atmosférica (difumina las luces para dar sensación de altitud real)
    const hazeGrad = bg.createLinearGradient(0, horizonY, 0, horizonY );
    hazeGrad.addColorStop(0, "rgba(56, 189, 248, 0.36)");
    hazeGrad.addColorStop(0.45, "rgba(30, 58, 138, 0.44)");
    hazeGrad.addColorStop(1, "rgba(15, 23, 42, 0.62)");
    bg.fillStyle = hazeGrad;
    bg.fillRect(0, horizonY - 5, W, 170);

    // Filo luminoso sutil justo en la curvatura del horizonte
    bg.strokeStyle = "rgba(224, 242, 254, 0.85)";
    bg.lineWidth = 2.2;
    bg.beginPath();
    bg.arc(earthCx, earthCy, earthRadius - 1, Math.PI * 1.38, Math.PI * 1.62);
    bg.stroke();

    bg.restore();

    // Aurora Boreal paramétrica extendiéndose sobre la atmósfera
    this.drawSerpentineAurora(bg, W, horizonY+150, auroraHue, bass, mid, high, beat);
    //ctx, W, H, horizonY, hue, bass, mid, high, beat
    

    // =========================================================
    // 2. ACTUALIZAR METEORITOS Y EJE Z EVASIVO DEL PERSONAJE
    // =========================================================
    this.midCtx.clearRect(0, 0, W, H);
    this.fgCtx.clearRect(0, 0, W, H);

    // 1. Nubes capa 1 (lejana) en midCtx
    const farClouds = this.cloudLayers.at(0) || [];
    for (const c of farClouds) {
      c.x -= c.speed * (isPlaying ? 1 + energy * 0.65 : 0.7);
      if (c.x < -190) c.x = W + 190;
      this.drawVolumetricCloud(this.midCtx, c, auroraHue, bass, beat);
    }
    
    // Meteoritos de fondo (z >= 0.5) y detección de peligro para esquivar
    const craftScreenX = W * 0.43;
    const craftScreenY = H * (0.48 + this.surfZ * 0.24);

    for (let i = 0; i < this.meteors.length; i++) {
      const m = this.meteors[i];
      const speedMult = isPlaying ? 1 + energy * 0.55 : 0.75;
      m.x += m.vx * speedMult;
      m.y += m.vy * speedMult;
      // Emitir chispas/humo incandescente que persisten incluso tras salir de pantalla
      if (Math.random() < 0.75) {
        this.meteorSparks.push({
          x: m.x + (Math.random() - 0.5) * m.size * 0.7,
          y: m.y + (Math.random() - 0.5) * m.size * 0.7,
          vx: m.vx * 0.15 + (Math.random() - 0.5) * 1.4,
          vy: m.vy * 0.15 - 0.35 + (Math.random() - 0.5) * 1.2,
          r: (1.5 + Math.random() * 2.8) * (1.1 - m.z * 0.5),
          z: m.z,
          life: 1,
          decay: 0.022 + Math.random() * 0.018,
          isEmber: Math.random() > 0.35
        });
      }
      // Detectar proximidad al piloto para activar esquive en Eje Z + acrobacia
      const dist = Math.hypot(m.x - craftScreenX, m.y - craftScreenY);
      if (!m.dodged && dist < 240 && m.x > craftScreenX - 30) {
        m.dodged = true;
        // Cambiar profundidad Z hacia el lado opuesto del meteorito
        this.targetZ = m.z > 0.5 ? 0.22 + Math.random() * 0.16 : 0.64 + Math.random() * 0.18;

        // Elegir una de las 3 maniobras evasivas
        const roll = Math.random();
        if (roll < 0.36) {
          this.triggerTrick("superman", 1.15);
        } else if (roll < 0.72) {
          this.triggerTrick("layback", 1.1);
        } else {
          this.triggerTrick("carve", 0.9);
        }
      }

      if (m.x < -160 || m.y > H + 120) {
        this.meteors[i] = this.spawnMeteor(W, H, 40);
      }

      if (m.z >= 0.48) {
        this.drawMeteor(this.midCtx, m, high, beat);
      }
    }

    // Actualizar y dibujar estela en capa media/fondo (cuando tp.z >= 0.38)
    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const tp = this.trailParticles[i];
      tp.x += tp.vx;
      tp.y += tp.vy;
      tp.r += 0.45;
      tp.alpha -= 0.022;

      if (tp.alpha <= 0.02) {
        this.trailParticles.splice(i, 1);
        continue;
      }

      if (tp.z >= 0.38) {
        this.midCtx.fillStyle = `rgba(100, 230, 253, ${tp.alpha.toFixed(2)})`;
        this.midCtx.beginPath();
        this.midCtx.arc(tp.x, tp.y, tp.r, 0, Math.PI * 2);
        this.midCtx.fill();
      }
    }

    
    // 2. Nubes capa 2 (media) en midCtx
    const midClouds = this.cloudLayers.at(1) || [];
    for (const c of midClouds) {
      c.x -= c.speed * (isPlaying ? 1 + energy * 0.75 : 0.75);
      if (c.x < -220) c.x = W + 220;
      this.drawVolumetricCloud(this.midCtx, c, auroraHue, bass, beat);
    }


    // =========================================================
    // 3. MOTOLUNA + PILOTO (EJE Z, ACROBACIAS Y PARTÍCULAS)
    // =========================================================
    // Movimiento suave en eje Z + leve deriva natural de surf
    const idleWaveZ = Math.sin(this.time * 1.3) * 0.08;
    const desiredZ = Math.max(0.14, Math.min(0.86, this.targetZ + idleWaveZ));
    this.surfZ += (desiredZ - this.surfZ) * 0.085;

    // Detectar cruce entre capas de nubes para emitir partículas de transición
    const currentZone = this.surfZ < 0.35 ? 0 : this.surfZ < 0.62 ? 1 : 2;
    if (currentZone !== this.prevLayerZone) {
      this.prevLayerZone = currentZone;
      this.emitBurst(craftScreenX, craftScreenY + 48, 16, `hsla(${auroraHue}, 95%, 78%, 0.85)`);
    }

    // Actualizar z-index del personaje respecto a las capas de nubes
    if (this.elAnchor) {
      this.elAnchor.style.zIndex = this.surfZ < 0.38 ? "12" : this.surfZ < 0.65 ? "8" : "3";
    }

    // Calcular transformaciones de acrobacia
        // Flexión natural de surfista amortiguando las nubes
    const surfFlex = Math.sin(this.time * 4.5) * 0.5 + 0.5 + bass * 0.45;
    let trickJumpY = 0;
    let trickLeanDeg = 0;
    let riderFloatDeg = 0;
    let legExtend = 0; // 0 = postura surf flexionada, 1 = piernas estiradas en salto

    if (this.trick.type !== "none") {
      this.trick.timer += dt;
      const p = Math.min(1, this.trick.timer / this.trick.duration);
      const arch = Math.sin(p * Math.PI); // 0 -> 1 -> 0

      if (this.trick.type === "superman") {
        // Salto 1: Se suelta y flota estirado hacia atrás agarrado de la cresta
        trickJumpY = -arch * 54;
        trickLeanDeg = -arch * 14;
        riderFloatDeg = -arch * 42;
        legExtend = arch;
      } else if (this.trick.type === "layback") {
        // Salto 2: Balanceo épico hacia atrás (layback) impulsando la Motoluna al frente
        trickJumpY = -arch * 50;
        trickLeanDeg = arch * 22;
        riderFloatDeg = arch * 36;
        legExtend = arch * 0.85;
      } else if (this.trick.type === "carve") {
        // Maniobra 3: Derrape inclinado cortando las nubes en eje Z
        trickLeanDeg = (this.targetZ < 0.5 ? 22 : -22) * arch;
      }

      if (p >= 1) {
        if (this.trick.type === "superman" || this.trick.type === "layback") {
          this.emitBurst(craftScreenX - 10, craftScreenY + 56, 20, "#bae6fd");
        }
        this.trick.type = "none";
      }
    }

    // Articulación dinámica de rodillas, codos y pelvis
    const kneeBend = surfFlex * (1 - legExtend);
    if (this.elPelvis) {
      this.elPelvis.style.transform = `translateY(${(kneeBend * 4 - legExtend * 3).toFixed(1)}px)`;
    }
    if (this.elThighBack) {
      this.elThighBack.style.transform = `rotate(${(44 + kneeBend * 14 - legExtend * 28).toFixed(1)}deg)`;
    }
    if (this.elCalfBack) {
      this.elCalfBack.style.transform = `rotate(${(-22 - kneeBend * 22 + legExtend * 18).toFixed(1)}deg)`;
    }
    if (this.elThighFront) {
      this.elThighFront.style.transform = `rotate(${(-48 - kneeBend * 16 + legExtend * 22).toFixed(1)}deg)`;
    }
    if (this.elCalfFront) {
      this.elCalfFront.style.transform = `rotate(${(34 + kneeBend * 24 - legExtend * 26).toFixed(1)}deg)`;
    }
    if (this.elArmBack) {
      this.elArmBack.style.transform = `rotate(${(-22 + Math.sin(this.time * 5) * 10 - legExtend * 18).toFixed(1)}deg)`;
    }
    if (this.elForearmBack) {
      this.elForearmBack.style.transform = `rotate(${(-26 - Math.cos(this.time * 5) * 12).toFixed(1)}deg)`;
    }
    if (this.elForearmFront) {
      this.elForearmFront.style.transform = `rotate(${(-14 + legExtend * 12).toFixed(1)}deg)`;
    }


    // Escala y posición según profundidad Z
    const zScale = 1.16 - this.surfZ * 0.44; // Más grande cerca (z bajo), más pequeño lejos (z alto)
    const surfBobY = Math.sin(this.time * 4.5) * 6 - bass * 10 + trickJumpY;
    const posX = 33 + (1 - this.surfZ) * 6;
    const posY = 53 + this.surfZ * 21;

    if (this.elAnchor) {
      this.elAnchor.style.left = `${posX.toFixed(2)}%`;
      this.elAnchor.style.top = `${posY.toFixed(2)}%`;
      this.elAnchor.style.transform = `translate(-50%, -50%) translateY(${surfBobY.toFixed(1)}px) scale(${zScale.toFixed(3)})`;
    }

    if (this.elCraftBody) {
      const baseTilt = Math.sin(this.time * 3.2) * 4 + trickLeanDeg;
      this.elCraftBody.style.transform = `rotate(${(baseTilt).toFixed(1)}deg)`;
    }

    if (this.elRider) {
      this.elRider.style.transform = `rotate(${riderFloatDeg.toFixed(1)}deg)`;
    }

    // Bufanda roja ondeando a alta velocidad (3 tramos)
    const wFreq = this.time * (11 + energy * 5);
    const wAmp = 10 + energy * 10 + beat * 6;
    if (this.elS1) this.elS1.style.transform = `rotate(${(-8 + Math.sin(wFreq) * wAmp * 0.6).toFixed(1)}deg)`;
    if (this.elS2) this.elS2.style.transform = `rotate(${(Math.sin(wFreq - 0.9) * wAmp * 0.9).toFixed(1)}deg)`;
    if (this.elS3) this.elS3.style.transform = `rotate(${(Math.sin(wFreq - 1.8) * wAmp * 1.2).toFixed(1)}deg)`;

    const tailEmitX = (posX / 100) * W - 46 * zScale;
    const tailEmitY = (posY / 100) * H + surfBobY + 46 * zScale;
    this.trailParticles.push({
      x: tailEmitX,
      y: tailEmitY + (Math.random() - 0.5) * 8,
      vx: -6.2 - energy * 3.5,
      vy: 0.4 + (Math.random() - 0.5) * 1.2,
      r: (11 + Math.random() * 9) * zScale,
      z: this.surfZ,
      alpha: 0.78
    });

    // =========================================================
    // 4. CAPA PRIMER PLANO (z=14): ESTELA NUBE VOLADORA, NUBES OSCURAS Y METEORITOS CERCANOS
    // =========================================================
    const fg = this.fgCtx;
    
    // Dibujar estela en primer plano (cuando tp.z < 0.38)
    for (const tp of this.trailParticles) {
      if (tp.z < 0.38) {
        fg.fillStyle = `rgba(0, 230, 253, ${tp.alpha.toFixed(2)})`;
        fg.beginPath();
        fg.arc(tp.x, tp.y, tp.r, 0, Math.PI * 2);
        fg.fill();
      }
    }
    // 3. Nubes capa 3 (primer plano oscuro) en fg
    const fgClouds = this.cloudLayers.at(2) || [];
    for (const c of fgClouds) {
      c.x -= c.speed * (isPlaying ? 1 + energy * 0.85 : 0.8);
      if (c.x < -260) c.x = W + 260;
      this.drawVolumetricCloud(fg, c, auroraHue, bass, beat);
    }

    // Dibujar estela tipo Nube Voladora (Dragon Ball)
    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const tp = this.trailParticles[i];
      tp.x += tp.vx;
      tp.y += tp.vy;
      tp.r += 0.45; // Se expande suavemente hacia atrás
      tp.alpha -= 0.022;

      if (tp.alpha <= 0.02) {
        this.trailParticles.splice(i, 1);
        continue;
      }

      fg.fillStyle = `rgba(186, 230, 253, ${tp.alpha.toFixed(2)})`;
      fg.beginPath();
      fg.arc(tp.x, tp.y, tp.r, 0, Math.PI * 2);
      fg.fill();
    }

    // Dibujar partículas de salto / cambio de capa
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const bp = this.burstParticles[i];
      bp.x += bp.vx;
      bp.y += bp.vy;
      bp.life -= bp.decay;

      if (bp.life <= 0) {
        this.burstParticles.splice(i, 1);
        continue;
      }

      fg.save();
      fg.globalAlpha = bp.life;
      fg.fillStyle = bp.color;
      fg.beginPath();
      fg.arc(bp.x, bp.y, bp.r * bp.life, 0, Math.PI * 2);
      fg.fill();
      fg.restore();
    }

    
    // Meteoritos en primer plano (z < 0.48) cruzando por delante
    for (const m of this.meteors) {
      if (m.z < 0.48) {
        this.drawMeteor(fg, m, high, beat);
      }
    }
     // <-- AQUÍ llamas la función en cada frame
    this.updateAndDrawMeteorSparks(this.midCtx, fg);
  },
  updateAndDrawMeteorSparks(midCtx, fgCtx) {
    for (let i = this.meteorSparks.length - 1; i >= 0; i--) {
      const sp = this.meteorSparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= sp.decay;

      if (sp.life <= 0) {
        this.meteorSparks.splice(i, 1);
        continue;
      }

      const targetCtx = sp.z >= 0.65 ? midCtx : fgCtx;
      targetCtx.save();
      targetCtx.globalAlpha = sp.life * 0.85;
      targetCtx.fillStyle = sp.isEmber ? "#fddf47b9" : "rgba(251, 146, 60, 0.49)";
      targetCtx.beginPath();
      targetCtx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }
  },

  // Ecuación paramétrica de Aurora Boreal serpenteante
  drawAurora(ctx, W, horizonY, hue, bass, beat) {
    ctx.save();
    const ribbonHeight = 42 + bass * 44 + beat * 24;
    const grad = ctx.createLinearGradient(0, horizonY - 95, 0, horizonY + 35);
    grad.addColorStop(0, `hsla(${hue}, 95%, 50%, 0)`);
    grad.addColorStop(0.45, `hsla(${hue}, 95%, 100%, ${(0.55 + bass * 0.35).toFixed(2)})`);
    grad.addColorStop(0.75, `hsla(${(hue + 35) % 360}, 90%, 52%, 0.78)`);
    grad.addColorStop(1, `hsla(${hue}, 95%, 100%, 0)`);

    ctx.fillStyle = grad;
    ctx.shadowColor = `hsla(${hue}, 60%, 60%, 0.9)`;
    ctx.shadowBlur = 24 + bass * 20;

    ctx.beginPath();
    const step = 24;
    for (let x = -20; x <= W + 20; x += step) {
      const wave =
        Math.sin(x * 0.008 - this.time * 2.4) * 24 +
        Math.cos(x * 0.017 + this.time * 1.6) * 14;
      const yTop = horizonY - 26 + wave - ribbonHeight * 0.5;
      if (x === -20) ctx.moveTo(x, yTop);
      else ctx.lineTo(x, yTop);
    }

    for (let x = W + 20; x >= -20; x -= step) {
      const wave =
        Math.sin(x * 0.008 - this.time * 2.4) * 24 +
        Math.cos(x * 0.017 + this.time * 1.6) * 14;
      const yBot = horizonY + 14 + wave + ribbonHeight * 0.4;
      ctx.lineTo(x, yBot);
    }

    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
    
    // Aurora Boreal serpenteante en perspectiva (Eje Z) con cortinas verticales
  drawSerpentineAurora(ctx, W, H, horizonY, hue, bass, mid, high, beat) {
    const safeBass = Number.isFinite(bass) ? bass : 0;
    const safeHigh = Number.isFinite(high) ? high : 0;
    const safeBeat = Number.isFinite(beat) ? beat : 0;
    const safeHue = Number.isFinite(hue) ? hue : 150;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const ribbons = [
      {
        zStartX: W * 0.72,
        zEndX: W * 0.12,
        startY: (horizonY+140) - 6,
        endY: H-50 * 0.84,
        ampStart: 28,
        ampEnd: 135,
        freq: 2.1,
        speed: 1.5,
        curtainH: 52 + safeBass * 38,
        alpha: 0.42,
        hueShift: 28
      },
      {
        zStartX: W * 0.88,
        zEndX: W * 0.34,
        startY: (horizonY+180) + 4,
        endY: H * 0.96,
        ampStart: 35,
        ampEnd: 175,
        freq: 1.75,
        speed: 2.1,
        curtainH: 68 + safeBass * 52 + safeBeat * 24,
        alpha: 0.75,
        hueShift: 0
      }
    ];

    for (const r of ribbons) {
      const steps = 68;
      const ribbonHue = (safeHue + r.hueShift) % 360;
      const tipHue = (ribbonHue + 55) % 360;

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const persp = Math.pow(t, 1.35);

        const baseX = r.zStartX + (r.zEndX - r.zStartX) * persp;
        const baseY = r.startY + (r.endY - r.startY) * persp;

        const wave =
          Math.sin(t * Math.PI * r.freq - this.time * r.speed) *
            (r.ampStart + (r.ampEnd - r.ampStart) * persp) +
          Math.cos(t * Math.PI * 3.8 + this.time * 1.4) * (16 * persp);

        const x = baseX + wave;
        const y = baseY;

        const spikeNoise =
          0.55 +
          0.3 * Math.sin(i * 0.85 - this.time * 5.5) +
          0.25 * Math.cos(i * 1.9 + this.time * 3.8);

        const rayHeight = Math.max(
          4,
          r.curtainH * (0.35 + persp * 0.85) * spikeNoise * (1 + safeHigh * 0.35)
        );
        const rayWidth = 6 + persp * 18;
        const bottomOffset = Math.max(2, 10 * persp);

        const rayGrad = ctx.createLinearGradient(x, y - rayHeight, x, y + bottomOffset);
        rayGrad.addColorStop(0, `hsla(${tipHue}, 95%, 68%, 0)`);
        rayGrad.addColorStop(0.35, `hsla(${tipHue}, 95%, 64%, ${(r.alpha * 0.45).toFixed(2)})`);
        rayGrad.addColorStop(0.82, `hsla(${ribbonHue}, 98%, 56%, ${(r.alpha * 0.85).toFixed(2)})`);
        rayGrad.addColorStop(1, `hsla(${ribbonHue}, 100%, 72%, 0)`);

        ctx.fillStyle = rayGrad;
        ctx.fillRect(x - rayWidth * 0.5, y - rayHeight, rayWidth, rayHeight + bottomOffset);
      }

      ctx.save();
      ctx.shadowColor = `hsla(${ribbonHue}, 100%, 62%, 0.95)`;
      ctx.shadowBlur = 18 + safeBass * 18;
      ctx.strokeStyle = `hsla(${ribbonHue}, 100%, 76%, ${(r.alpha * 0.9).toFixed(2)})`;
      ctx.lineWidth = 3.5 + safeBeat * 3;
      ctx.beginPath();

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const persp = Math.pow(t, 1.35);
        const baseX = r.zStartX + (r.zEndX - r.zStartX) * persp;
        const baseY = r.startY + (r.endY - r.startY) * persp;
        const wave =
          Math.sin(t * Math.PI * r.freq - this.time * r.speed) *
            (r.ampStart + (r.ampEnd - r.ampStart) * persp) +
          Math.cos(t * Math.PI * 3.8 + this.time * 1.4) * (16 * persp);

        const x = baseX + wave;
        const y = baseY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  },
  
  unmount() {
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
  }
};
