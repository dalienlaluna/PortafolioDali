export const SetBackVista = {
  id: "back-vista",
  name: {
    es: "Set 02 · Mirador 3/4 · Ciclo Día y Noche",
    en: "Set 02 · 3/4 Overlook · Day & Night Cycle"
  },
  minEnergy: 0.35,

  mount(stageEl, options = {}) {
    this.stageEl = stageEl;
    this.showRigGuides = Boolean(options.showRigGuides);
    this.time = 0;
    this.dayAngle = -0.35;
    this.verseIndex = 0;
    this.verseTimer = 0;

    this.verses = options.verses || [
      "Qué pasará",
      "Sí me querrás...",
      "En verdad"
    ];

    this.root = document.createElement("div");
    this.root.className = "set-back-vista";
    this.root.innerHTML = `
      <style>
        .set-back-vista {
          position: absolute;
          inset: 0;
          overflow: hidden;
          background: #060a17;
        }

        .bv-canvas-sky {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 1;
        }

        .bv-canvas-terrain {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 3;
          pointer-events: none;
        }


        /* =========================================================
           RIG ÁNGULO 3/4 DE ESPALDAS (VIENTO DE DERECHA A IZQUIERDA)
           ========================================================= */
        .bv-rig {
          position: absolute;
          left: 15%;
          bottom: -14px;
          width: 240px;
          height: 315px;
          z-index: 15;
          transform-origin: 50% 100%;
          pointer-events: none;
        }

        .bv-pelvis {
          position: absolute;
          left: 76px;
          bottom: 0;
          width: 82px;
          height: 76px;
          border-radius: 22px 26px 0 0;
          background: #0b1120;
          transform: skewX(-4deg);
          transform-origin: 50% 100%;
        }

        .bv-torso {
          position: absolute;
          left: -10px;
          bottom: 62px;
          width: 102px;
          height: 138px;
          border-radius: 34px 40px 20px 24px;
          background: linear-gradient(125deg, #0f172a 0%, #1e293b 65%, #334155 100%);
          box-shadow:
            inset -3px 2px 0 rgba(254, 240, 138, var(--rim-alpha, 0.35)),
            0 12px 28px rgba(0, 0, 0, 0.48);
          transform-origin: 48% 92%;
        }

        .bv-arm-far {
          position: absolute;
          right: -12px;
          top: 34px;
          width: 26px;
          height: 66px;
          border-radius: 14px;
          background: #1e293b;
          transform-origin: 50% 15%;
          transform: rotate(-18deg);
          z-index: -1;
        }

        .bv-arm-near {
          position: absolute;
          left: 14px;
          top: 28px;
          width: 34px;
          height: 78px;
          border-radius: 18px;
          background: linear-gradient(160deg, #1e293b 0%, #0f172a 100%);
          box-shadow: inset -2px 2px 0 rgba(254, 240, 138, 0.25);
          transform-origin: 45% 18%;
          transform: rotate(-28deg);
          z-index: 3;
        }

        .bv-forearm-near {
          position: absolute;
          left: 10px;
          top: 56px;
          width: 58px;
          height: 24px;
          border-radius: 12px;
          background: #0f172a;
          transform-origin: 15% 50%;
          transform: rotate(-10deg);
        }

        .bv-head {
          position: absolute;
          left: 24px;
          top: -62px;
          width: 64px;
          height: 70px;
          border-radius: 46% 52% 44% 42%;
          background: radial-gradient(circle at 75% 32%, #334155 0%, #0f172a 70%);
          box-shadow: inset -3px 3px 0 rgba(254, 240, 138, var(--rim-alpha, 0.45));
          transform-origin: 45% 90%;
          z-index: 4;
        }

        .bv-head::after {
          content: "";
          position: absolute;
          right: 2px;
          top: 28px;
          width: 12px;
          height: 22px;
          border-radius: 0 50% 50% 0;
          background: #cbd5e1;
          opacity: 0.88;
        }

        .bv-scarf-collar {
          position: absolute;
          left: 12px;
          top: -6px;
          width: 78px;
          height: 22px;
          border-radius: 14px;
          background: linear-gradient(90deg, #be123c, #e11d48, #f43f5e);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.4);
          z-index: 5;
        }

        /* Bufanda ondeando hacia la izquierda (coherente con el viento derecha -> izquierda) */
        .bv-scarf-1 {
          position: absolute;
          left: -16px;
          top: 8px;
          width: 44px;
          height: 15px;
          border-radius: 9px;
          background: #e11d48;
          transform-origin: 85% 50%;
          z-index: 6;
        }

        .bv-scarf-2 {
          position: absolute;
          left: -40px;
          top: 1px;
          width: 46px;
          height: 13px;
          border-radius: 9px;
          background: #f43f5e;
          transform-origin: 88% 50%;
        }

        .bv-scarf-3 {
          position: absolute;
          left: -42px;
          top: 1px;
          width: 48px;
          height: 11px;
          border-radius: 8px;
          background: #fb7185;
          transform-origin: 88% 50%;
        }

        .bv-scarf-4 {
          position: absolute;
          left: -40px;
          top: 1px;
          width: 44px;
          height: 9px;
          border-radius: 12px 6px 6px 12px;
          background: #fda4af;
          transform-origin: 88% 50%;
        }

        .bv-verse-box {
          position: absolute;
          left: 38%;
          right: 5%;
          bottom: 4%;
          height: 14%;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          pointer-events: none;
        }

        .bv-verse-text {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-style: italic;
          font-size: clamp(0.95rem, 1.8vw, 1.28rem);
          font-weight: 600;
          color: #f8fafc;
          text-shadow: 0 2px 10px rgba(2, 6, 23, 0.9);
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.55s ease, transform 0.55s ease;
        }

        .bv-verse-text.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .rig-guides-on .bv-pelvis,
        .rig-guides-on .bv-torso,
        .rig-guides-on .bv-head,
        .rig-guides-on .bv-arm-near,
        .rig-guides-on .bv-arm-far,
        .rig-guides-on .bv-scarf-1,
        .rig-guides-on .bv-scarf-2,
        .rig-guides-on .bv-scarf-3,
        .rig-guides-on .bv-scarf-4 {
          outline: 1.5px dashed #f472b6;
        }

        .rig-guides-on .bv-pivot {
          position: absolute;
          left: 50%;
          top: 15%;
          width: 7px;
          height: 7px;
          margin: -3.5px 0 0 -3.5px;
          border-radius: 50%;
          background: #f43f5e;
          box-shadow: 0 0 6px #fff;
          z-index: 12;
        }

        .rig-guides-on .bv-scarf-pivot {
          position: absolute;
          right: 4px;
          top: 50%;
          width: 6px;
          height: 6px;
          margin-top: -3px;
          border-radius: 50%;
          background: #38bdf8;
          box-shadow: 0 0 6px #fff;
        }

          /* Sol y Luna como capas DOM con aspect-ratio: 1 (nunca se deforman al redimensionar) */
        .bv-sun,
        .bv-moon {
          position: absolute;
          border-radius: 50%;
          aspect-ratio: 1;
          transform: translate(-50%, -50%);
          pointer-events: none;
          z-index: 2;
          will-change: left, top, opacity, transform;
        }

        .bv-sun {
          width: clamp(72px, 10vw, 108px);
          background: radial-gradient(circle at 42% 42%, #ffffff 0%, #fef9c3 48%, #fde047 100%);
          box-shadow:
            0 0 42px rgba(254, 240, 138, 0.9),
            0 0 110px rgba(251, 146, 60, 0.48);
        }

        .bv-moon {
          width: clamp(86px, 12vw, 128px);
          background: radial-gradient(circle at 38% 38%, #fffbeb 0%, #fef08a 60%, #fde047 100%);
          box-shadow:
            0 0 38px rgba(254, 240, 138, 0.58),
            0 0 95px rgba(186, 230, 253, 0.25);
        }
      </style>
      <canvas class="bv-canvas-sky" id="bv-canvas-sky"></canvas>
      <div class="bv-sun" id="bv-sun"></div>
      <div class="bv-moon" id="bv-moon"></div>
      <canvas class="bv-canvas-terrain" id="bv-canvas-terrain"></canvas>

      <div class="bv-rig ${this.showRigGuides ? "rig-guides-on" : ""}" id="bv-rig">
        <div class="bv-pelvis" id="bv-pelvis">
          <span class="bv-pivot"></span>
          <div class="bv-torso" id="bv-torso">
            <span class="bv-pivot"></span>
            <div class="bv-arm-far" id="bv-arm-far"><span class="bv-pivot"></span></div>

            <div class="bv-arm-near" id="bv-arm-near">
              <span class="bv-pivot"></span>
              <div class="bv-forearm-near"></div>
            </div>

            <div class="bv-head" id="bv-head"><span class="bv-pivot"></span></div>

            <div class="bv-scarf-collar">
              <div class="bv-scarf-1" id="bv-s1">
                <span class="bv-scarf-pivot"></span>
                <div class="bv-scarf-2" id="bv-s2">
                  <span class="bv-scarf-pivot"></span>
                  <div class="bv-scarf-3" id="bv-s3">
                    <span class="bv-scarf-pivot"></span>
                    <div class="bv-scarf-4" id="bv-s4">
                      <span class="bv-scarf-pivot"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="bv-verse-box">
        <p class="bv-verse-text is-visible" id="bv-verse"></p>
      </div>
    `;

    stageEl.appendChild(this.root);

    this.skyCanvas = this.root.querySelector("#bv-canvas-sky");
    this.skyCtx = this.skyCanvas.getContext("2d");
    this.canvas = this.root.querySelector("#bv-canvas-terrain");
    this.ctx = this.canvas.getContext("2d");
    this.elSun = this.root.querySelector("#bv-sun");
    this.elMoon = this.root.querySelector("#bv-moon");

    this.elRig = this.root.querySelector("#bv-rig");
    this.elTorso = this.root.querySelector("#bv-torso");
    this.elHead = this.root.querySelector("#bv-head");
    this.elArmNear = this.root.querySelector("#bv-arm-near");
    this.elS1 = this.root.querySelector("#bv-s1");
    this.elS2 = this.root.querySelector("#bv-s2");
    this.elS3 = this.root.querySelector("#bv-s3");
    this.elS4 = this.root.querySelector("#bv-s4");
    this.elVerse = this.root.querySelector("#bv-verse");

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
    const H = 540;
    this.skyCanvas.width = W;
    this.skyCanvas.height = H;
    this.canvas.width = W;
    this.canvas.height = H;

    this.stars = Array.from({ length: 95 }, () => ({
      radius: 40 + Math.random() * 680,
      angle: Math.random() * Math.PI * 2,
      size: 0.7 + Math.random() * 1.7,
      twinkle: Math.random() * Math.PI * 2
    }));

    this.clouds = Array.from({ length: 6 }, (_, i) => {
      const puffCount = 5 + (i % 3);
      const puffs = Array.from({ length: puffCount }, (_, j) => {
        const spread = (j - (puffCount - 1) / 2) * 34;
        const centerBoost = 1 - Math.abs(j - (puffCount - 1) / 2) / puffCount;
        return {
          ox: spread + (Math.random() - 0.5) * 14,
          oy: (Math.random() - 0.5) * 12 - centerBoost * 10,
          baseR: 22 + centerBoost * 24 + Math.random() * 10,
          morphPhase: Math.random() * Math.PI * 2,
          morphSpeed: 0.45 + Math.random() * 0.45
        };
      });

      return {
        x: (i / 6) * (W + 200),
        y: 80 + (i % 3) * 65 + Math.random() * 25,
        speed: 0.35 + (i % 3) * 0.16,
        puffs
      };
    });

    this.windParticles = Array.from({ length: 14 }, () => ({
      x: Math.random() * W,
      y: 90 + Math.random() * 310,
      len: 22 + Math.random() * 32,
      speed: 2.1 + Math.random() * 2.1,
      alpha: 0.06 + Math.random() * 0.12
    }));

    // Generador de mallas Low-Poly con coordenada Z (cresta, arista media en relieve y base)
    this.farMesh = this.buildLowPolyRange([
      { x: -40, y: 415, z: 0 },
      { x: 65, y: 345, z: 18 },
      { x: 118, y: 278, z: 42 },
      { x: 162, y: 318, z: 14 },
      { x: 245, y: 375, z: -10 },
      { x: 340, y: 295, z: 24 },
      { x: 415, y: 226, z: 55 },
      { x: 472, y: 274, z: 20 },
      { x: 545, y: 262, z: 32 },
      { x: 630, y: 360, z: -8 },
      { x: 720, y: 288, z: 22 },
      { x: 785, y: 246, z: 48 },
      { x: 865, y: 332, z: 12 },
      { x: 940, y: 298, z: 25 },
      { x: 1020, y: 365, z: 0 }
    ], H, 0.45);

    this.nearMesh = this.buildLowPolyRange([
      { x: -50, y: 460, z: 0 },
      { x: 95, y: 382, z: 26 },
      { x: 175, y: 330, z: 58 },
      { x: 235, y: 365, z: 20 },
      { x: 325, y: 432, z: -12 },
      { x: 435, y: 356, z: 30 },
      { x: 515, y: 296, z: 68 },
      { x: 580, y: 340, z: 24 },
      { x: 675, y: 422, z: -10 },
      { x: 790, y: 348, z: 28 },
      { x: 865, y: 312, z: 54 },
      { x: 945, y: 378, z: 18 },
      { x: 1030, y: 440, z: 0 }
    ], H, 0.95);
  },

  // Construye nodos top, mid (con eje Z adelantado) y bottom para triangular la cordillera
  buildLowPolyRange(ridgeNodes, baseH, reactScale) {
    return ridgeNodes.map((n, idx) => {
      const midY = n.y + (baseH - n.y) * (0.42 + (idx % 3) * 0.08);
      const midX = n.x + ((idx % 2 === 0 ? 1 : -1) * 14);
      return {
        top: { x: n.x, baseY: n.y, z: n.z },
        mid: { x: midX, baseY: midY, z: n.z + 28 },
        bot: { x: n.x, baseY: baseH, z: 0 },
        // Sensibilidad rítmica por columna (graves en picos altos, medios en laderas)
        band: idx % 3 === 0 ? "bass" : idx % 3 === 1 ? "mid" : "high",
        reactScale,
        curOffset: 0
      };
    });
  },

  // Calcula la normal 3D real de un triángulo (p1, p2, p3) y su iluminación contra lightDir3D
  drawLitTriangle(ctx, p1, p2, p3, lightDir, lightColor, shadowColor, rimColor, rimStrength, isCrest) {
    const ux = p2.x - p1.x;
    const uy = p2.y - p1.y;
    const uz = p2.z - p1.z;

    const vx = p3.x - p1.x;
    const vy = p3.y - p1.y;
    const vz = p3.z - p1.z;

    // Producto cruzado U x V para obtener la normal 3D de la faceta
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;

    // Asegurar que la normal apunte hacia la cámara (nz > 0)
    if (nz < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }

    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    const dot = nx * lightDir.x + ny * lightDir.y + nz * lightDir.z;
    const litFactor = Math.max(0, Math.min(1, dot * 0.78 + 0.28));
    const faceColor = this.lerpColor(shadowColor, lightColor, litFactor);

    ctx.fillStyle = this.rgbStr(faceColor, 1);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fill();

    // Arista sutil para realzar las facetas low-poly
    ctx.strokeStyle = this.rgbStr(faceColor, 0.85);
    ctx.lineWidth = 0.75;
    ctx.stroke();

    // Brillo de contorno (rim light) en la cresta superior
    if (isCrest && litFactor > 0.36 && rimStrength > 0.05) {
      ctx.strokeStyle = this.rgbStr(rimColor, litFactor * rimStrength);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  },

  drawLowPolyRange(ctx, mesh, audio, lightDir, lightColor, shadowColor, rimColor, rimStrength, auraColors = null) {
    const { bass = 0, mid = 0, high = 0, beat = 0 } = audio;

    // 1. Actualizar desplazamiento vertical rítmico suave (lerp) de cada vértice
    const pts = mesh.map((col) => {
      const bandVal = col.band === "bass" ? bass : col.band === "mid" ? mid : high;
      const targetBounce = (bandVal * 26 + beat * 16) * col.reactScale;
      col.curOffset += (targetBounce - col.curOffset) * 0.24;

      return {
        top: { x: col.top.x, y: col.top.baseY - col.curOffset, z: col.top.z },
        mid: { x: col.mid.x, y: col.mid.baseY - col.curOffset * 0.55, z: col.mid.z },
        bot: { x: col.bot.x, y: col.bot.baseY, z: col.bot.z },
        bounce: col.curOffset
      };
    });

    // 2. Opcional: Aura / sombra de color detrás de la cordillera que brinca con los graves
    if (auraColors) {
      const auraLift = 6 + bass * 24 + beat * 18;
      const auraGrad = ctx.createLinearGradient(0, 260, 0, 500);
      auraGrad.addColorStop(0, `rgba(${auraColors[0]}, ${(0.35 + beat * 0.45).toFixed(2)})`);
      auraGrad.addColorStop(0.5, `rgba(${auraColors[1]}, ${(0.22 + bass * 0.35).toFixed(2)})`);
      auraGrad.addColorStop(1, "rgba(15, 23, 42, 0)");

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.moveTo(pts[0].bot.x, pts[0].bot.y);
      for (const p of pts) {
        ctx.lineTo(p.top.x, p.top.y - auraLift);
      }
      ctx.lineTo(pts[pts.length - 1].bot.x, pts[pts.length - 1].bot.y);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Dibujar los 4 triángulos 3D iluminados entre cada par de columnas
    for (let i = 0; i < pts.length - 1; i++) {
      const A = pts[i];
      const B = pts[i + 1];

      // Banda superior (cresta -> línea media 3D): 2 triángulos
      this.drawLitTriangle(ctx, A.top, B.top, A.mid, lightDir, lightColor, shadowColor, rimColor, rimStrength, true);
      this.drawLitTriangle(ctx, B.top, B.mid, A.mid, lightDir, lightColor, shadowColor, rimColor, rimStrength, false);

      // Banda inferior (línea media 3D -> base): 2 triángulos
      this.drawLitTriangle(ctx, A.mid, B.mid, A.bot, lightDir, lightColor, shadowColor, rimColor, rimStrength, false);
      this.drawLitTriangle(ctx, B.mid, B.bot, A.bot, lightDir, lightColor, shadowColor, rimColor, rimStrength, false);
    }
  },

  lerpColor(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    return [
      Math.round(c1[0] + (c2[0] - c1[0]) * k),
      Math.round(c1[1] + (c2[1] - c1[1]) * k),
      Math.round(c1[2] + (c2[2] - c1[2]) * k)
    ];
  },

  rgbStr(c, a = 1) {
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a.toFixed(2)})`;
  },



  // Dibuja nube orgánica con lóbulos solapados que cambian de forma lentamente
  drawOrganicCloud(ctx, cloud, fillColor, shadowTint, alpha) {
    // 1. Base sombreada sutil en la parte inferior de la nube
    ctx.fillStyle = this.rgbStr(shadowTint, alpha * 0.7);
    ctx.beginPath();
    for (const p of cloud.puffs) {
      const rx = p.baseR * 1.18 + Math.sin(this.time * p.morphSpeed + p.morphPhase) * 6;
      const ry = p.baseR * 0.62 + Math.cos(this.time * p.morphSpeed + p.morphPhase) * 4;
      ctx.moveTo(cloud.x + p.ox + rx, cloud.y + p.oy + 8);
      ctx.ellipse(cloud.x + p.ox, cloud.y + p.oy + 8, Math.max(8, rx), Math.max(6, ry), 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // 2. Cúmulo principal iluminado
    ctx.fillStyle = this.rgbStr(fillColor, alpha);
    ctx.beginPath();
    for (const p of cloud.puffs) {
      const rx = p.baseR * 1.15 + Math.sin(this.time * p.morphSpeed + p.morphPhase) * 7;
      const ry = p.baseR * 0.78 + Math.cos(this.time * p.morphSpeed * 0.9 + p.morphPhase) * 5;
      ctx.moveTo(cloud.x + p.ox + rx, cloud.y + p.oy);
      ctx.ellipse(cloud.x + p.ox, cloud.y + p.oy, Math.max(8, rx), Math.max(6, ry), 0, 0, Math.PI * 2);
    }
    ctx.fill();
  },

  update(audio, dt = 0.016) {
    const skyCtx = this.skyCtx;
 
    if (!this.root || !this.ctx) return;

    const { bass = 0, high = 0, beat = 0, energy = 0, isPlaying = false } = audio;
    this.time += dt;

    const cycleSpeed = isPlaying ? 0.14 + energy * 0.08 : 0.06;
    this.dayAngle += dt * cycleSpeed;

    // Cambio de versos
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

    // Movimiento del personaje y bufanda ondeando hacia la izquierda
    const breatheY = Math.sin(this.time * 1.9) * 2.5 - bass * 4;
    const swayRot = Math.sin(this.time * 1.2) * 1.1;
    if (this.elTorso) {
      this.elTorso.style.transform = `translateY(${breatheY.toFixed(1)}px) rotate(${swayRot.toFixed(2)}deg)`;
    }
    if (this.elHead) {
      const headTilt = 3 + Math.sin(this.time * 1.4) * 1.8;
      this.elHead.style.transform = `rotate(${headTilt.toFixed(2)}deg)`;
    }
    if (this.elArmNear) {
      this.elArmNear.style.transform = `rotate(${(-28 - bass * 3).toFixed(1)}deg)`;
    }

    const windFreq = (this.time * (4.2 + energy * 2.5));
    const amp = (8 + energy * 8 + beat * 5);
    const a1 = -10 + Math.sin(windFreq) * (amp * 0.55);
    const a2 = Math.sin(windFreq - 0.85) * (amp * 0.85);
    const a3 = Math.sin(windFreq - 1.7) * (amp * 1.1);
    const a4 = Math.sin(windFreq - 2.55) * (amp * 1.35);

    if (this.elS1) this.elS1.style.transform = `rotate(${a1.toFixed(1)}deg)`;
    if (this.elS2) this.elS2.style.transform = `rotate(${a2.toFixed(1)}deg)`;
    if (this.elS3) this.elS3.style.transform = `rotate(${a3.toFixed(1)}deg)`;
    if (this.elS4) this.elS4.style.transform = `rotate(${a4.toFixed(1)}deg)`;

    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const orbitCx = W * 0.62;
    const orbitCy = H * 0.86;
    const orbitRx = W * 0.44;
    const orbitRy = H * 0.68;

    const sunX = orbitCx + Math.cos(this.dayAngle) * orbitRx;
    const sunY = orbitCy + Math.sin(this.dayAngle) * orbitRy;
    const moonX = orbitCx + Math.cos(this.dayAngle + Math.PI) * orbitRx;
    const moonY = orbitCy + Math.sin(this.dayAngle + Math.PI) * orbitRy;

    const sunHeight = -Math.sin(this.dayAngle);
    const dayFactor = Math.max(0, Math.min(1, (sunHeight + 0.25) / 0.85));
    const twilightFactor = Math.max(0, 1 - Math.abs(sunHeight) * 3.2);
    const nightFactor = 1 - dayFactor;

    const nightTop = [5, 10, 26];
    const nightBot = [18, 30, 62];
    const dayTop = [37, 99, 235];
    const dayBot = [125, 211, 252];
    const duskBot = [249, 115, 22];

    let skyTop = this.lerpColor(nightTop, dayTop, dayFactor);
    let skyBot = this.lerpColor(nightBot, dayBot, dayFactor);
    skyBot = this.lerpColor(skyBot, duskBot, twilightFactor * 0.65);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.82);
    skyGrad.addColorStop(0, this.rgbStr(skyTop));
    skyGrad.addColorStop(1, this.rgbStr(skyBot));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

 // 1. CAPA INFERIOR (z-index: 1): Cielo y estrellas
    skyCtx.fillStyle = skyGrad;
    skyCtx.fillRect(0, 0, W, H);

    if (nightFactor > 0.08) {
      for (const s of this.stars) {
        s.angle -= dt * 0.045;
        s.twinkle += 0.03;
        const sx = orbitCx + Math.cos(s.angle) * s.radius;
        const sy = orbitCy + Math.sin(s.angle) * s.radius;
        if (sx < 0 || sx > W || sy < 0 || sy > H * 0.78) continue;

        const alpha = nightFactor * (0.3 + Math.sin(s.twinkle) * 0.3 + high * 0.25);
        skyCtx.fillStyle = `rgba(248, 250, 252, ${Math.max(0, Math.min(1, alpha)).toFixed(2)})`;
        skyCtx.beginPath();
        skyCtx.arc(sx, sy, s.size, 0, Math.PI * 2);
        skyCtx.fill();
      }
    }

     // 2. CAPA MEDIA (z-index: 2): Sol y Luna en DOM (redondos perfectos)
    if (this.elSun) {
      const sunVisible = sunY < H * 0.92;
      this.elSun.style.opacity = sunVisible ? "1" : "0";
      this.elSun.style.left = `${((sunX / W) * 100).toFixed(2)}%`;
      this.elSun.style.top = `${((sunY / H) * 100).toFixed(2)}%`;
      this.elSun.style.transform = `translate(-50%, -50%) scale(${(1 + beat * 0.06).toFixed(3)})`;
    }

    if (this.elMoon) {
      const moonVisible = moonY < H * 0.92;
      this.elMoon.style.opacity = moonVisible ? "1" : "0";
      this.elMoon.style.left = `${((moonX / W) * 100).toFixed(2)}%`;
      this.elMoon.style.top = `${((moonY / H) * 100).toFixed(2)}%`;
      this.elMoon.style.transform = `translate(-50%, -50%) scale(${(1 + beat * 0.04).toFixed(3)})`;
    }

    // 3. CAPA SUPERIOR DE PAISAJE (z-index: 3): Nubes, montañas low-poly y bruma
    ctx.clearRect(0, 0, W, H);

    // Nubes orgánicas tipo timelapse desplazándose de derecha a izquierda
    const cloudBase = this.lerpColor([71, 85, 105], [248, 250, 252], dayFactor);
    const cloudLit = this.lerpColor(cloudBase, [254, 215, 170], twilightFactor * 0.55);
    const cloudShadow = this.lerpColor([30, 41, 59], [148, 163, 184], dayFactor);

    for (const c of this.clouds) {
      c.x -= c.speed * (isPlaying ? 1 + energy * 0.45 : 0.65);
      if (c.x < -160) c.x = W + 160;
      this.drawOrganicCloud(ctx, c, cloudLit, cloudShadow, 0.32 + dayFactor * 0.34);
    }

    // Vector de luz 3D hacia el astro dominante (con componente Z positiva hacia el espectador)
    const activeAstroX = sunHeight >= -0.05 ? sunX : moonX;
    const activeAstroY = sunHeight >= -0.05 ? sunY : moonY;
    const astroAltitude = Math.max(0, Math.min(1, (H * 0.82 - activeAstroY) / (H * 0.65)));

    const vecX = activeAstroX - W * 0.5;
    const vecY = activeAstroY - H * 0.68;
    const vecZ = 220; // Profundidad Z del astro para iluminar las facetas frontales
    const vecLen = Math.hypot(vecX, vecY, vecZ) || 1;
    const lightDir = { x: vecX / vecLen, y: vecY / vecLen, z: vecZ / vecLen };

    const farLit = this.lerpColor([51, 65, 85], [147, 197, 253], dayFactor);
    const farShadow = this.lerpColor([15, 23, 42], [51, 65, 85], dayFactor);
    const nearLit = this.lerpColor([30, 41, 59], [71, 85, 105], dayFactor);
    const nearShadow = this.lerpColor([6, 10, 22], [22, 32, 52], dayFactor);
    const rimColor = sunHeight >= -0.05 ? [253, 224, 71] : [224, 242, 254];
    const mistColor = this.lerpColor([15, 23, 42], [186, 230, 253], dayFactor);

    // 1. Cordillera lejana Low-Poly 3D (con pulso suave)
    const auraPaletteA = sunHeight >= -0.20
      ? ["251, 146, 60", "244, 63, 94"]   // Día/Atardecer: Naranja solar + Coral
      : ["56, 189, 248", "192, 132, 252"]; // Noche: Cian neón + Violeta eléctrico
    this.drawLowPolyRange(
      ctx,
      this.farMesh,
      audio,
      lightDir,
      farLit,
      farShadow,
      rimColor,
      0.35 + astroAltitude * 0.45,
      auraPaletteA
    );

    // 2. Capa de bruma intermedia
    const midMist = ctx.createLinearGradient(0, H * 0.54, 0, H * 0.84);
    midMist.addColorStop(0, this.rgbStr(mistColor, 0));
    midMist.addColorStop(1, this.rgbStr(mistColor, 0.58));
    ctx.fillStyle = midMist;
    ctx.fillRect(0, H * 0.54, W, H * 0.3);

    // 3. Cordillera cercana Low-Poly 3D + Aura neón detrás que brinca con los graves
    const auraPalette = sunHeight >= -0.05
      ? ["251, 146, 60", "244, 63, 94"]   // Día/Atardecer: Naranja solar + Coral
      : ["56, 189, 248", "192, 132, 252"]; // Noche: Cian neón + Violeta eléctrico

    this.drawLowPolyRange(
      ctx,
      this.nearMesh,
      audio,
      lightDir,
      nearLit,
      nearShadow,
      rimColor,
      0.45 + astroAltitude * 0.55,
      auraPalette
    );


    // 4. Bruma densa en el valle inferior (disimula la base de las montañas cercanas)
    const valleyMistColor = this.lerpColor([8, 13, 28], [148, 163, 184], dayFactor);
    const valleyMist = ctx.createLinearGradient(0, H * 0.68, 0, H);
    valleyMist.addColorStop(0, this.rgbStr(valleyMistColor, 0));
    valleyMist.addColorStop(0.55, this.rgbStr(valleyMistColor, 0.65));
    valleyMist.addColorStop(1, this.rgbStr(valleyMistColor, 0.96));
    ctx.fillStyle = valleyMist;
    ctx.fillRect(0, H * 0.68, W, H * 0.32);

    this.root.style.setProperty("--rim-alpha", (0.18 + astroAltitude * 0.45).toFixed(2));

    // Líneas de brisa desplazándose de derecha a izquierda (coherente con la bufanda)
    for (const wp of this.windParticles) {
      wp.x -= wp.speed * (isPlaying ? 1 + energy * 0.45 : 0.65);
      if (wp.x + wp.len < -20) {
        wp.x = W + 20;
        wp.y = 85 + Math.random() * 310;
      }
      ctx.strokeStyle = `rgba(226, 232, 240, ${wp.alpha})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(wp.x, wp.y);
      ctx.lineTo(wp.x + wp.len, wp.y + 2);
      ctx.stroke();
    }
  },

  unmount() {
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    this.root = null;
  }
};
