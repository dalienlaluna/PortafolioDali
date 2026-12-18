export const SetNightRunner = {
  id: "night-runner",
  name: {
    es: "Set 01 · Carrera Nocturna sobre Nubes",
    en: "Set 01 · Night Run Above the Clouds"
  },
  minEnergy: 0.0,

  mount(stageEl, options = {}) {
    this.stageEl = stageEl;
    this.showRigGuides = Boolean(options.showRigGuides);
    this.time = 0;
    this.runCycle = 0;
    this.verseIndex = 0;
    this.verseTimer = 0;
    this.stepCooldown = 0;

    // Versos que desfilan sobre el suelo de nubes (puedes editarlos o pasarlos por pista)
    this.verses = options.verses || [
      "Las nubes mis pasos tú mi final,",
      "Las estrellas me ayudan a llegar.",
      "..."      
    ];

    // Contenedor aislado del Set 1
    this.root = document.createElement("div");
    this.root.className = "set-night-runner";
    this.root.innerHTML = `
      <style>
        .set-night-runner {
          position: absolute;
          inset: 0;
          overflow: hidden;
          background: linear-gradient(180deg, #050816 0%, #0b132b 45%, #16213e 78%, #1e293b 100%);
        }

        /* 75% SUPERIOR: CIELO, LUNA Y EDIFICIOS */
        .sky-zone {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 76%;
          overflow: hidden;
        }

        .sky-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
        }

        /* Luna Gigante Reactiva */
        .giant-moon {
          position: absolute;
          right: 12%;
          top: 10%;
          width: clamp(135px, 21vw, 225px);
          aspect-ratio: 1;
          border-radius: 80%;
          background: radial-gradient(circle at 35% 35%, #fffbeb 0%, #fef08a 55%, #fde047 100%);
          box-shadow:
            0 0 calc(35px + var(--energy, 0) * 45px) hsla(var(--moon-hue, 48), 95%, 72%, calc(0.45 + var(--energy, 0) * 0.4)),
            0 0 calc(90px + var(--beat, 0) * 60px) hsla(var(--moon-hue, 48), 90%, 60%, 0.25);
          transform: scale(calc(1 + var(--beat, 0) * 0.04));
          transition: background 0.3s ease;
          pointer-events: none;
        }

        .giant-moon::after {
          content: "";
          position: absolute;
          inset: 14%;
          border-radius: 50%;
          background:
            radial-gradient(circle at 28% 32%, rgba(202, 138, 4, 0.14) 0 12%, transparent 13%),
            radial-gradient(circle at 66% 58%, rgba(202, 138, 4, 0.12) 0 18%, transparent 19%),
            radial-gradient(circle at 45% 74%, rgba(202, 138, 4, 0.1) 0 9%, transparent 10%);
        }

        /* 25% INFERIOR: SUELO INFINITO DE NUBES */
        .cloud-floor-zone {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 26%;
          z-index: 12;
          pointer-events: none;
        }

        .cloud-layer-back {
          position: absolute;
          inset: -14px 0 0 0;
          background: linear-gradient(180deg, rgba(148, 163, 184, 0.35) 0%, rgba(100, 116, 139, 0.65) 100%);
          border-top: 2px solid rgba(226, 232, 240, 0.28);
          border-radius: 50% 50% 0 0 / 18px 18px 0 0;
        }

        .cloud-layer-front {
          position: absolute;
          inset: 4px 0 0 0;
          background: linear-gradient(180deg, #e2e8f0 0%, #cbd5e1 45%, #94a3b8 100%);
          box-shadow: 0 -10px 28px rgba(15, 23, 42, 0.45);
        }

        /* Versos poéticos dibujados sobre las nubes */
        .cloud-verse-box {
          position: absolute;
          inset: 14% 6% 8% 6%;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .cloud-verse-text {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-style: italic;
          font-size: clamp(0.95rem, 1.85vw, 1.32rem);
          font-weight: 600;
          color: #0f172a;
          text-shadow: 0 1px 0 rgba(255, 255, 255, 0.85);
          letter-spacing: 0.01em;
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.55s ease, transform 0.55s ease;
        }

        .cloud-verse-text.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* ======================================================
           RIG DEL PERSONAJE CORRIENDO (ESTILO NINJA + SLOTS SKIN)
           ====================================================== */
        .runner-rig {
          position: absolute;
          left: 22%;
          bottom: 22%;
          width: 110px;
          height: 120px;
          z-index: 16;
          transform-origin: 50% 90%;
          pointer-events: none;
        }

        .rig-pelvis {
          position: absolute;
          left: 48px;
          top: 56px;
          width: 16px;
          height: 16px;
          transform-origin: 50% 50%;
        }

        /* Torso inclinado hacia adelante */
        .rig-torso {
          position: absolute;
          left: -4px;
          top: -30px;
          width: 22px;
          height: 34px;
          border-radius: 10px 10px 6px 6px;
          background: #38bdf8;
          box-shadow: inset -4px 0 0 rgba(15, 23, 42, 0.25);
          transform-origin: 50% 92%;
          transform: rotate(34deg);
        }

        /* Cabeza */
        .rig-head {
          position: absolute;
          left: -2px;
          top: -22px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #f8fafc;
          transform-origin: 45% 88%;
          transform: rotate(-22deg);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        }

        /* Ojo/visor mirando a la derecha */
        .rig-head::after {
          content: "";
          position: absolute;
          right: 3px;
          top: 8px;
          width: 7px;
          height: 4px;
          border-radius: 3px;
          background: #0f172a;
        }

         /* Bufanda / Cinta al viento de 3 segmentos (4 vértices) */
        .rig-scarf-1 {
          position: absolute;
          left: -14px;
          top: 16px;
          width: 18px;
          height: 8px;
          border-radius: 6px;
          background: #e11d48;
          transform-origin: 90% 50%;
          z-index: 3;
        }
        
        .rig-scarf-2 {
          position: absolute;
          left: -15px;
          top: 0;
          width: 18px;
          height: 7px;
          border-radius: 6px;
          background: #f43f5e;
          transform-origin: 90% 50%;
        }

        .rig-scarf-3 {
          position: absolute;
          left: -15px;
          top: 0.5px;
          width: 17px;
          height: 6px;
          border-radius: 6px 2px 2px 6px;
          background: #fb7185;
          transform-origin: 90% 50%;
        }

        .rig-guides-on .rig-scarf-1,
        .rig-guides-on .rig-scarf-2,
        .rig-guides-on .rig-scarf-3 {
          outline: 1.5px dashed #f472b6;
        }

        .rig-guides-on .scarf-pivot {
          position: absolute;
          right: 1px;
          top: 50%;
          width: 5px;
          height: 5px;
          margin-top: -2.5px;
          border-radius: 50%;
          background: #38bdf8;
          box-shadow: 0 0 5px #fff;
        }

        /* Brazos estilo Ninja (extendidos hacia atrás) */
        .rig-arm-back,
        .rig-arm-front {
          position: absolute;
          left: 6px;
          top: 4px;
          width: 8px;
          height: 34px;
          border-radius: 6px;
          transform-origin: 50% 12%;
        }

        .rig-arm-back {
          background: #0284c7;
          z-index: -1;
        }

        .rig-arm-front {
          background: #7dd3fc;
          z-index: 2;
        }

        /* Piernas articuladas (Muslo + Pantorrilla) */
        .rig-thigh {
          position: absolute;
          left: 3px;
          top: 4px;
          width: 10px;
          height: 24px;
          border-radius: 6px;
          transform-origin: 50% 15%;
        }

        .rig-shin {
          position: absolute;
          left: 1px;
          top: 20px;
          width: 8px;
          height: 23px;
          border-radius: 5px;
          transform-origin: 50% 12%;
        }

        .leg-front .rig-thigh { background: #e2e8f0; }
        .leg-front .rig-shin  { background: #38bdf8; }
        .leg-back .rig-thigh  { background: #94a3b8; z-index: -1; }
        .leg-back .rig-shin   { background: #0284c7; z-index: -1; }

        /* Soporte para Skins dibujadas por el usuario */
        .skin-slot {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: none;
        }
        .has-skin .skin-slot { display: block; }

        /* Modo Calibración / Guías de Pivote para Dibujar encima */
        .rig-guides-on .rig-torso,
        .rig-guides-on .rig-head,
        .rig-guides-on .rig-arm-front,
        .rig-guides-on .rig-arm-back,
        .rig-guides-on .rig-thigh,
        .rig-guides-on .rig-shin {
          outline: 1.5px dashed #f472b6;
        }

        .rig-guides-on .pivot-dot {
          position: absolute;
          left: 50%;
          top: 12%;
          width: 6px;
          height: 6px;
          margin: -3px 0 0 -3px;
          border-radius: 50%;
          background: #f43f5e;
          box-shadow: 0 0 6px #fff;
          z-index: 10;
        }
      </style>

      <div class="sky-zone">
        <div class="giant-moon" id="nr-moon"></div>
        <canvas class="sky-canvas" id="nr-canvas"></canvas>
      </div>

      <!-- Personaje articulado corriendo sobre las nubes -->
      <div class="runner-rig ${this.showRigGuides ? "rig-guides-on" : ""}" id="nr-rig">
        <div class="rig-pelvis" id="nr-pelvis">
          <span class="pivot-dot"></span>

          <div class="leg-back">
            <div class="rig-thigh" id="nr-thigh-b">
              <span class="pivot-dot"></span>
              <div class="rig-shin" id="nr-shin-b"><span class="pivot-dot"></span></div>
            </div>
          </div>

          <div class="rig-torso" id="nr-torso">
            <span class="pivot-dot"></span>
            <div class="rig-arm-back" id="nr-arm-b"><span class="pivot-dot"></span></div>
            <div class="rig-head" id="nr-head">
              <span class="pivot-dot"></span>
                <div class="rig-scarf-1" id="nr-scarf-1">
                    <span class="scarf-pivot"></span>
                    <div class="rig-scarf-2" id="nr-scarf-2">
                    <span class="scarf-pivot"></span>
                    <div class="rig-scarf-3" id="nr-scarf-3">
                        <span class="scarf-pivot"></span>
                    </div>
                    </div>
                </div>
            </div>
            <div class="rig-arm-front" id="nr-arm-f"><span class="pivot-dot"></span></div>
          </div>

          <div class="leg-front">
            <div class="rig-thigh" id="nr-thigh-f">
              <span class="pivot-dot"></span>
              <div class="rig-shin" id="nr-shin-f"><span class="pivot-dot"></span></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 25% Inferior: Nubes de piso y poesía -->
      <div class="cloud-floor-zone">
        <div class="cloud-layer-back" id="nr-cloud-back"></div>
        <div class="cloud-layer-front"></div>
        <div class="cloud-verse-box">
          <p class="cloud-verse-text is-visible" id="nr-verse"></p>
        </div>
      </div>
    `;

    stageEl.appendChild(this.root);

    this.canvas = this.root.querySelector("#nr-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.elRig = this.root.querySelector("#nr-rig");
    this.elPelvis = this.root.querySelector("#nr-pelvis");
    this.elTorso = this.root.querySelector("#nr-torso");
    this.elHead = this.root.querySelector("#nr-head");
    //this.elScarf = this.root.querySelector("#nr-scarf");
    this.elScarf1 = this.root.querySelector("#nr-scarf-1");
    this.elScarf2 = this.root.querySelector("#nr-scarf-2");
    this.elScarf3 = this.root.querySelector("#nr-scarf-3");
    this.elArmF = this.root.querySelector("#nr-arm-f");
    this.elArmB = this.root.querySelector("#nr-arm-b");
    this.elThighF = this.root.querySelector("#nr-thigh-f");
    this.elShinF = this.root.querySelector("#nr-shin-f");
    this.elThighB = this.root.querySelector("#nr-thigh-b");
    this.elShinB = this.root.querySelector("#nr-shin-b");
    this.elVerse = this.root.querySelector("#nr-verse");

    if (this.elVerse) {
      this.elVerse.textContent = this.verses[0] || "";
    }

    this.initEntities();
  },

  setRigGuides(enabled) {
    this.showRigGuides = Boolean(enabled);
    if (this.elRig) {
      this.elRig.classList.toggle("rig-guides-on", this.showRigGuides);
    }
  },

  initEntities() {
    const W = 960;
    const H = 410; // ~76% de 540px
    this.canvas.width = W;
    this.canvas.height = H;

    // 1. Estrellas fijas con parpadeo
    this.stars = Array.from({ length: 65 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (H * 0.72),
      r: 0.7 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.08 + Math.random() * 0.18
    }));

    // 2. Estrellas fugaces
    this.shootingStars = [];

    // 3. Nubes altas en paralaje (derecha -> izquierda)
    this.highClouds = Array.from({ length: 6 }, (_, i) => ({
      x: (i / 6) * W + Math.random() * 80,
      y: 35 + Math.random() * 140,
      w: 90 + Math.random() * 90,
      h: 22 + Math.random() * 14,
      speed: 0.35 + Math.random() * 0.45,
      alpha: 0.1 + Math.random() * 0.12
    }));

    // 4. Edificios generados de derecha a izquierda frente a la luna
    this.buildings = [];
    let cursorX = 0;
    while (cursorX < W + 220) {
      const b = this.createBuilding(cursorX, H);
      this.buildings.push(b);
      cursorX += b.w + 6 + Math.random() * 14;
    }

    // 5. Aves (vuelan izquierda -> derecha, pero retroceden al reaccionar al beat)
    this.birds = [];
    this.spawnFlock();

    // 6. Partículas de nubes que saltan de los pies del corredor
    this.cloudPuffs = [];

    // 7. Bultos del suelo de nubes en movimiento continuo
    this.floorBumps = Array.from({ length: 18 }, (_, i) => ({
      x: i * 65,
      r: 34 + (i % 3) * 12
    }));
  },

  createBuilding(x, canvasH) {
    const w = 50 + Math.floor(Math.random() * 54);
    const baseH = 85 + Math.floor(Math.random() * 130);
    const maxExtraH = 55 + Math.floor(Math.random() * 45);
    const cols = Math.max(2, Math.floor((w - 14) / 14));
    const rows = Math.max(4, Math.floor((baseH + maxExtraH - 20) / 18));

    // Paleta de luces nocturnas expresivas (ámbar, cian, violeta, rosa)
    const palette = [
      [253, 224, 71],  // Dorado / Ámbar cálido
      [56, 189, 248],  // Cian neón
      [192, 132, 252], // Violeta eléctrico
      [251, 113, 133]  // Rosa coral
    ];

    const windows = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() > 0.34) {
          const color = palette[Math.floor(Math.random() * palette.length)];
          windows.push({
            rx: 8 + c * 14,
            // Distancia desde la azotea hacia abajo para que las ventanas suban con el edificio
            offsetFromTop: 14 + r * 18,
            lit: Math.random() > 0.25,
            color,
            band: r % 3 === 0 ? "bass" : r % 3 === 1 ? "mid" : "high",
            blinkPhase: Math.random() * Math.PI * 2,
            blinkSpeed: 0.025 + Math.random() * 0.045
          });
        }
      }
    }

    return {
      x,
      w,
      baseH,
      currentH: baseH,
      maxExtraH,
      // Cada edificio responde con distinta sensibilidad a los graves como barra de ecualizador
      eqSensitivity: 0.45 + Math.random() * 0.85,
      shade: Math.random() > 0.5 ? "#090e1c" : "#0f172a",
      accentColor: palette[Math.floor(Math.random() * palette.length)],
      windows
    };
  },

  spawnFlock() {
    const count = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      this.birds.push({
        x: -30 - i * 38,
        y: 85 + Math.random() * 115,
        vx: 2.1 + Math.random() * 0.7,
        wingPhase: Math.random() * Math.PI * 2,
        retreating: false,
        size: 7 + Math.random() * 4
      });
    }
  },

  update(audio, dt = 0.016) {
    if (!this.root || !this.ctx) return;

    const { bass = 0, mid = 0, high = 0, beat = 0, energy = 0, isPlaying = false } = audio;
    const speedMult = isPlaying ? 1 + energy * 0.75 : 0.45;
    this.time += dt;

    // Variables CSS reactivas para la Luna y atmósfera
    const moonHue = Math.round(45 + mid * 28 - high * 28); // Oscila suavemente entre dorado cálido y marfil/celeste
    this.root.style.setProperty("--beat", beat.toFixed(3));
    this.root.style.setProperty("--energy", energy.toFixed(3));
    this.root.style.setProperty("--moon-hue", String(moonHue));

    // 1. Ciclo de Versos sobre las nubes
    if (isPlaying && this.verses.length > 1) {
      this.verseTimer += dt;
      if (this.verseTimer >= 5.2) {
        this.verseTimer = 0;
        this.verseIndex = (this.verseIndex + 1) % this.verses.length;
        if (this.elVerse) {
          this.elVerse.classList.remove("is-visible");
          setTimeout(() => {
            if (this.elVerse) {
              this.elVerse.textContent = this.verses[this.verseIndex];
              this.elVerse.classList.add("is-visible");
            }
          }, 320);
        }
      }
    }

    // 2. Animación del Personaje (Carrera estilo Ninja)
    const runSpeed = isPlaying ? 12 + energy * 8 : 6;
    this.runCycle += dt * runSpeed;

    const bounceY = Math.abs(Math.sin(this.runCycle)) * -9;
    const thighFAngle = Math.sin(this.runCycle) * 58 - 8;
    const kneeFAngle = Math.max(0, Math.sin(this.runCycle - 0.6)) * 75 + 15;

    const thighBAngle = Math.sin(this.runCycle + Math.PI) * 58 - 8;
    const kneeBAngle = Math.max(0, Math.sin(this.runCycle + Math.PI - 0.6)) * 75 + 15;

    // Brazos extendidos hacia atrás con ligero aleteo aerodinámico
    const armBackBase = 62 + Math.sin(this.runCycle * 2) * 7 + beat * 10;
    const scarfWave = Math.sin(this.time * 14) * 10 + beat * 12;

    if (this.elPelvis) this.elPelvis.style.transform = `translateY(${bounceY.toFixed(1)}px)`;
    if (this.elTorso) this.elTorso.style.transform = `rotate(${(32 + Math.sin(this.runCycle * 2) * 3).toFixed(1)}deg)`;
    if (this.elHead) this.elHead.style.transform = `rotate(${(-22 - Math.sin(this.runCycle * 2) * 3).toFixed(1)}deg)`;
    //if (this.elScarf) this.elScarf.style.transform = `rotate(${scarfWave.toFixed(1)}deg) scaleX(${(1 + energy * 0.25).toFixed(2)})`;
        // Onda viajera de 4 vértices en la bufanda (con desfase y reacción al beat/energía)
    const windSpeed = this.time * (13 + energy * 6);
    const amp = 11 + energy * 9 + beat * 8;
    const s1 = Math.sin(windSpeed) * (amp * 0.55) - 6;
    const s2 = Math.sin(windSpeed - 0.85) * (amp * 0.85);
    const s3 = Math.sin(windSpeed - 1.7) * (amp * 1.15);

    if (this.elScarf1) this.elScarf1.style.transform = `rotate(${s1.toFixed(1)}deg)`;
    if (this.elScarf2) this.elScarf2.style.transform = `rotate(${s2.toFixed(1)}deg)`;
    if (this.elScarf3) this.elScarf3.style.transform = `rotate(${s3.toFixed(1)}deg)`;

    if (this.elArmF) this.elArmF.style.transform = `rotate(${armBackBase.toFixed(1)}deg)`;
    if (this.elArmB) this.elArmB.style.transform = `rotate(${(armBackBase + 10).toFixed(1)}deg)`;
    if (this.elThighF) this.elThighF.style.transform = `rotate(${thighFAngle.toFixed(1)}deg)`;
    if (this.elShinF) this.elShinF.style.transform = `rotate(${kneeFAngle.toFixed(1)}deg)`;
    if (this.elThighB) this.elThighB.style.transform = `rotate(${thighBAngle.toFixed(1)}deg)`;
    if (this.elShinB) this.elShinB.style.transform = `rotate(${kneeBAngle.toFixed(1)}deg)`;

    // Partículas de nube al pisar
    this.stepCooldown -= dt;
    if (Math.abs(Math.sin(this.runCycle)) < 0.22 && this.stepCooldown <= 0) {
      this.stepCooldown = 0.16;
      for (let i = 0; i < 4; i++) {
        this.cloudPuffs.push({
          x: 245 + Math.random() * 16,
          y: this.canvas.height - 6,
          vx: -2.5 - Math.random() * 2.5 * speedMult,
          vy: -0.8 - Math.random() * 1.8,
          r: 4 + Math.random() * 6,
          alpha: 0.85
        });
      }
    }

    // 3. Dibujar Escena en Canvas
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Estrellas de fondo (derecha -> izquierda lento)
    for (const s of this.stars) {
      s.x -= s.speed * speedMult;
      if (s.x < 0) s.x = W;
      s.phase += 0.04;
      const alpha = 0.35 + Math.sin(s.phase) * 0.35 + high * 0.25;
      ctx.fillStyle = `rgba(248, 250, 252, ${Math.min(1, Math.max(0.1, alpha))})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Estrellas fugaces ocasionales (o disparadas por agudos/beat)
    if (Math.random() < 0.008 + high * 0.025) {
      this.shootingStars.push({
        x: W * (0.35 + Math.random() * 0.65),
        y: 15 + Math.random() * 90,
        vx: -8 - Math.random() * 5,
        vy: 3.5 + Math.random() * 2.5,
        life: 1
      });
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const ss = this.shootingStars[i];
      ss.x += ss.vx;
      ss.y += ss.vy;
      ss.life -= 0.032;
      if (ss.life <= 0) {
        this.shootingStars.splice(i, 1);
        continue;
      }
      const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 4, ss.y - ss.vy * 4);
      grad.addColorStop(0, `rgba(255, 255, 255, ${ss.life})`);
      grad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.vx * 4, ss.y - ss.vy * 4);
      ctx.stroke();
    }

    // Nubes altas en paralaje
    for (const c of this.highClouds) {
      c.x -= c.speed * speedMult;
      if (c.x + c.w < 0) c.x = W + 40;
      ctx.fillStyle = `rgba(203, 213, 225, ${c.alpha})`;
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, c.h, c.h / 2);
      ctx.fill();
    }

    // Edificios pasando delante de la Luna + comportamiento tipo ecualizador con Bass
    const buildingSpeed = 1.65 * speedMult;
    let rightmostX = 0;
    for (const b of this.buildings) {
      b.x -= buildingSpeed;
      if (b.x + b.w > rightmostX) rightmostX = b.x + b.w;
    }

    // Reciclar edificio que salió por la izquierda
    if (this.buildings.length && this.buildings[0].x + this.buildings[0].w < -20) {
      this.buildings.shift();
      this.buildings.push(this.createBuilding(rightmostX + 8 + Math.random() * 14, H));
    }

    for (const b of this.buildings) {
      // Altura objetivo impulsada por los graves (bass) y el golpe (beat)
      const targetH = b.baseH + (bass * 0.8 + beat * 0.35) * b.maxExtraH * b.eqSensitivity;
      b.currentH += (targetH - b.currentH) * 0.22;
      const topY = H - b.currentH;

      // Cuerpo del edificio
      ctx.fillStyle = b.shade;
      ctx.fillRect(b.x, topY, b.w, b.currentH);

      // Borde superior luminoso en la azotea que reacciona al beat
      const [ar, ag, ab] = b.accentColor;
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${(0.22 + beat * 0.45).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(b.x, topY + 0.5);
      ctx.lineTo(b.x + b.w, topY + 0.5);
      ctx.stroke();

      // Ventanas coloridas con máscara opaca / dispersión de luz
      for (const win of b.windows) {
        if (!win.lit) continue;
        const wy = topY + win.offsetFromTop;
        if (wy > H - 8) continue; // No dibujar debajo del horizonte de nubes

        win.blinkPhase += win.blinkSpeed * (1 + energy);
        const bandVal = win.band === "bass" ? bass : win.band === "mid" ? mid : high;
        const pulse = 0.22 + Math.sin(win.blinkPhase) * 0.18 + bandVal * 0.65 + beat * 0.25;
        const alpha = Math.max(0.1, Math.min(0.95, pulse));
        const [r, g, bl] = win.color;

        // 1. Halo de dispersión luminosa (máscara difusa alrededor de la ventana)
        const glowRadius = 11 + bandVal * 9 + beat * 10;
        const cx = b.x + win.rx + 3.5;
        const cy = wy + 5;
        const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, glowRadius);
        glow.addColorStop(0, `rgba(${r}, ${g}, ${bl}, ${(alpha * 0.42).toFixed(2)})`);
        glow.addColorStop(1, `rgba(${r}, ${g}, ${bl}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // 2. Núcleo brillante de la ventana
        ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${alpha.toFixed(2)})`;
        ctx.fillRect(b.x + win.rx, wy, 7, 10);
      }
    }


    // Aves: vuelan izquierda -> derecha, pero retroceden hacia atrás con el beat/música
    if (this.birds.length === 0) {
      this.spawnFlock();
    }

    for (let i = this.birds.length - 1; i >= 0; i--) {
      const bird = this.birds[i];
      bird.wingPhase += 0.22 + energy * 0.2;

      // Si llega un pulso fuerte cuando ya entraron en escena, invierten dirección hacia atrás
      if (!bird.retreating && bird.x > W * 0.28 && (beat > 0.68 || bass > 0.78)) {
        bird.retreating = true;
      }

      if (bird.retreating) {
        bird.vx -= 0.18; // Acelera hacia atrás (izquierda)
      } else {
        bird.x += Math.sin(this.time * 2 + i) * 0.3;
      }

      bird.x += bird.vx;
      bird.y += Math.sin(bird.wingPhase * 0.5) * 0.45;

      // Eliminar cuando desaparece por detrás para dar paso a otras aves
      if ((bird.retreating && bird.x < -50) || bird.x > W + 60) {
        this.birds.splice(i, 1);
        continue;
      }

      // Dibujo estilizado de ave (dos arcos de ala)
      const flap = Math.sin(bird.wingPhase) * (bird.size * 0.75);
      const dir = bird.vx >= 0 ? 1 : -1;
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bird.x - bird.size * dir, bird.y - flap);
      ctx.quadraticCurveTo(bird.x - bird.size * 0.3 * dir, bird.y - bird.size * 0.5, bird.x, bird.y);
      ctx.quadraticCurveTo(bird.x + bird.size * 0.3 * dir, bird.y - bird.size * 0.5, bird.x + bird.size * dir, bird.y - flap);
      ctx.stroke();
    }

    // Ondulaciones superiores del piso de nubes (derecha -> izquierda rápido)
    ctx.fillStyle = "#e2e8f0";
    for (const bump of this.floorBumps) {
      bump.x -= 4.2 * speedMult;
      if (bump.x + bump.r < 0) {
        bump.x = W + bump.r;
      }
      ctx.beginPath();
      ctx.arc(bump.x, H + 8, bump.r, Math.PI, 0);
      ctx.fill();
    }

    // Partículas de nube desprendiéndose de los pies del personaje
    for (let i = this.cloudPuffs.length - 1; i >= 0; i--) {
      const p = this.cloudPuffs[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.r *= 0.97;
      p.alpha -= 0.032;
      if (p.alpha <= 0) {
        this.cloudPuffs.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(241, 245, 249, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  unmount() {
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
  }
};
