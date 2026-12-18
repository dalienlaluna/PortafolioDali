import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";

class TechArt3dEngine extends BaseSectionComponent {
  constructor() {
    super();
    this.meshType = "torus"; // 'torus' | 'knot' | 'terrain' | 'sphere' | 'ship'
    this.renderMode = "solid"; // 'solid' | 'wireframe' | 'normals'
    this.fov = 420;
    this.waveAmp = 0.0;
    this.autoSpin = true;
    this.segments = 24;

    this.rotX = 0.55;
    this.rotY = 0.45;
    this.rotZ = 0.0;
    this.velX = 0.004;
    this.velY = 0.011;

    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };
    this.time = 0;
    this.rafId = null;

    this.baseVertices = [];
    this.faces = [];

    this._onLangChange = () => this.updateTexts();
  }

  get cssPath() {
    return "./css/components/arte/tech-art-3d-engine.css";
  }

  get translations() {
    return {
      es: {
        badge: "ZERO-WEBGL // RASTERIZADOR 3D POR ECUACIONES EN CANVAS 2D",
        title: "Motor Geométrico 3D desde Cero",
        subtitle:
          "Proyección en perspectiva, matrices de rotación R(x,y,z), backface culling por producto cruz e iluminación Lambertiana calculada puramente en JavaScript.",
        hud_verts: "Vértices",
        hud_faces: "Caras visibles",
        hud_matrix: "Matriz R(x,y,z)",
        drag_hint: "Arrastra para rotar en 3D",
        grp_mesh: "1. Superficie Paramétrica",
        mesh_torus: "Toroide",
        mesh_knot: "Nudo (2,3)",
        mesh_terrain: "Terreno z=f(x,y)",
        mesh_sphere: "Esfera",
        mesh_ship: "Nave Low-Poly",
        grp_render: "2. Modo de Renderizado",
        mode_solid: "Sólido",
        mode_wire: "Wireframe",
        mode_normals: "Normales",
        grp_params: "3. Parámetros Matemáticos",
        lbl_fov: "Distancia Focal (FOV)",
        lbl_wave: "Perturbación Armónica",
        lbl_res: "Subdivisión de Malla",
        btn_spin_on: "⏸ Pausar Giro",
        btn_spin_off: "▶ Auto-Rotar",
        btn_reset: "↺ Centrar Ejes"
      },
      en: {
        badge: "ZERO-WEBGL // EQUATION-DRIVEN 3D RASTERIZER ON 2D CANVAS",
        title: "3D Geometric Engine from Scratch",
        subtitle:
          "Perspective projection, R(x,y,z) rotation matrices, cross-product backface culling, and Lambertian shading computed purely in JavaScript.",
        hud_verts: "Vertices",
        hud_faces: "Visible faces",
        hud_matrix: "Matrix R(x,y,z)",
        drag_hint: "Drag to rotate in 3D",
        grp_mesh: "1. Parametric Surface",
        mesh_torus: "Torus",
        mesh_knot: "Trefoil Knot",
        mesh_terrain: "Terrain z=f(x,y)",
        mesh_sphere: "Sphere",
        mesh_ship: "Low-Poly Ship",
        grp_render: "2. Render Mode",
        mode_solid: "Shaded",
        mode_wire: "Wireframe",
        mode_normals: "Normals",
        grp_params: "3. Mathematical Parameters",
        lbl_fov: "Focal Length (FOV)",
        lbl_wave: "Harmonic Wave",
        lbl_res: "Mesh Subdivision",
        btn_spin_on: "⏸ Pause Spin",
        btn_spin_off: "▶ Auto-Rotate",
        btn_reset: "↺ Reset Axes"
      }
    };
  }

  template() {
    return `<div id="engine-root"></div>`;
  }

  onReady() {
    this.renderShell();
    this.bindEvents();
    this.buildGeometry();
    this.startLoop();
    window.addEventListener("portfolio:lang-change", this._onLangChange);
  }

  disconnectedCallback() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener("portfolio:lang-change", this._onLangChange);
  }

  getLang() {
    return document.documentElement.lang?.startsWith("en") ? "en" : "es";
  }

  renderShell() {
    const root = this.shadowRoot.getElementById("engine-root");
    if (!root) return;

    root.innerHTML = `
      <article class="engine-card">
        <div class="engine-topbar">
          <div>
            <span class="engine-badge" data-t="badge"></span>
            <h3 data-t="title"></h3>
            <p data-t="subtitle"></p>
          </div>
        </div>

        <div class="engine-workspace">
          <div class="viewport-box">
            <canvas id="canvas3d" width="680" height="460"></canvas>

            <div class="math-hud-top">
              <div class="hud-pill">
                <div><span data-t="hud_verts"></span>: <strong id="hud-v-count">0</strong></div>
                <div><span data-t="hud_faces"></span>: <strong id="hud-f-count">0</strong></div>
              </div>
              <div class="hud-pill">
                <div data-t="hud_matrix"></div>
                <div class="matrix-grid" id="hud-matrix-vals">
                  <span>1.00</span><span>0.00</span><span>0.00</span>
                  <span>0.00</span><span>1.00</span><span>0.00</span>
                  <span>0.00</span><span>0.00</span><span>1.00</span>
                </div>
              </div>
            </div>

            <div class="hud-formula-bottom">
              <span class="formula-chip" id="hud-equation">u = (f · x) / (z + d)</span>
              <span class="drag-hint" data-t="drag_hint"></span>
            </div>
          </div>

          <aside class="controls-panel">
            <div class="ctrl-group">
              <h4 data-t="grp_mesh"></h4>
              <div class="mesh-grid">
                <button type="button" class="chip-btn active" data-mesh="torus" data-t="mesh_torus"></button>
                <button type="button" class="chip-btn" data-mesh="knot" data-t="mesh_knot"></button>
                <button type="button" class="chip-btn" data-mesh="terrain" data-t="mesh_terrain"></button>
                <button type="button" class="chip-btn" data-mesh="sphere" data-t="mesh_sphere"></button>
                <button type="button" class="chip-btn" data-mesh="ship" data-t="mesh_ship" style="grid-column: span 2;"></button>
              </div>
            </div>

            <div class="ctrl-group">
              <h4 data-t="grp_render"></h4>
              <div class="render-modes">
                <button type="button" class="chip-btn active" data-mode="solid" data-t="mode_solid"></button>
                <button type="button" class="chip-btn" data-mode="wireframe" data-t="mode_wire"></button>
                <button type="button" class="chip-btn" data-mode="normals" data-t="mode_normals"></button>
              </div>
            </div>

            <div class="ctrl-group">
              <h4 data-t="grp_params"></h4>

              <div class="slider-item" style="margin-bottom:0.65rem">
                <div class="slider-header">
                  <span data-t="lbl_fov"></span>
                  <span id="val-fov">420</span>
                </div>
                <input type="range" id="inp-fov" min="220" max="750" value="420" />
              </div>

              <div class="slider-item" style="margin-bottom:0.65rem">
                <div class="slider-header">
                  <span data-t="lbl_wave"></span>
                  <span id="val-wave">0.00</span>
                </div>
                <input type="range" id="inp-wave" min="0" max="100" value="0" />
              </div>

              <div class="slider-item">
                <div class="slider-header">
                  <span data-t="lbl_res"></span>
                  <span id="val-res">24</span>
                </div>
                <input type="range" id="inp-res" min="12" max="36" step="2" value="24" />
              </div>
            </div>

            <div class="action-row">
              <button type="button" class="btn-action" id="btn-toggle-spin"></button>
              <button type="button" class="btn-action" id="btn-reset-view" data-t="btn_reset"></button>
            </div>
          </aside>
        </div>
      </article>
    `;

    this.updateTexts();
  }

  updateTexts() {
    const lang = this.getLang();
    const t = this.translations[lang];
    this.shadowRoot.querySelectorAll("[data-t]").forEach((el) => {
      const key = el.dataset.t;
      if (t[key]) el.textContent = t[key];
    });
    const spinBtn = this.shadowRoot.getElementById("btn-toggle-spin");
    if (spinBtn) {
      spinBtn.textContent = this.autoSpin ? t.btn_spin_on : t.btn_spin_off;
    }
  }

  // ==========================================
  // GENERACIÓN PARAMÉTRICA DE MALLAS 3D
  // ==========================================
  buildGeometry() {
    const verts = [];
    const faces = [];
    const n = this.segments;
    const eqEl = this.shadowRoot.getElementById("hud-equation");

    if (this.meshType === "torus") {
      if (eqEl) eqEl.textContent = "x=(R+r·cos v)cos u, y=r·sin v, z=(R+r·cos v)sin u";
      const R = 1.45;
      const r = 0.58;
      for (let i = 0; i < n; i++) {
        const u = (i / n) * Math.PI * 2;
        for (let j = 0; j < n; j++) {
          const v = (j / n) * Math.PI * 2;
          verts.push({
            x: (R + r * Math.cos(v)) * Math.cos(u),
            y: r * Math.sin(v),
            z: (R + r * Math.cos(v)) * Math.sin(u)
          });
        }
      }
      for (let i = 0; i < n; i++) {
        const iNext = (i + 1) % n;
        for (let j = 0; j < n; j++) {
          const jNext = (j + 1) % n;
          const a = i * n + j;
          const b = iNext * n + j;
          const c = iNext * n + jNext;
          const d = i * n + jNext;
          faces.push({ idx: [a, b, c, d], hue: 195 });
        }
      }
    } else if (this.meshType === "knot") {
      if (eqEl) eqEl.textContent = "γ(t) = [sin t + 2sin 2t, cos t - 2cos 2t, -sin 3t]";
      const steps = n * 2;
      const radial = Math.max(8, Math.floor(n / 2));
      const tubeR = 0.26;
      const curve = [];

      for (let i = 0; i < steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        curve.push({
          x: (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.58,
          y: (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.58,
          z: -Math.sin(3 * t) * 0.65
        });
      }

      for (let i = 0; i < steps; i++) {
        const p = curve[i];
        const pNext = curve[(i + 1) % steps];
        const tx = pNext.x - p.x;
        const ty = pNext.y - p.y;
        const tz = pNext.z - p.z;
        const tLen = Math.hypot(tx, ty, tz) || 1;
        const T = { x: tx / tLen, y: ty / tLen, z: tz / tLen };

        // Vector auxiliar para marco normal-binormal
        const up = Math.abs(T.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
        let nx = up.y * T.z - up.z * T.y;
        let ny = up.z * T.x - up.x * T.z;
        let nz = up.x * T.y - up.y * T.x;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;

        const bx = T.y * nz - T.z * ny;
        const by = T.z * nx - T.x * nz;
        const bz = T.x * ny - T.y * nx;

        for (let j = 0; j < radial; j++) {
          const a = (j / radial) * Math.PI * 2;
          const ca = Math.cos(a) * tubeR;
          const sa = Math.sin(a) * tubeR;
          verts.push({
            x: p.x + ca * nx + sa * bx,
            y: p.y + ca * ny + sa * by,
            z: p.z + ca * nz + sa * bz
          });
        }
      }

      for (let i = 0; i < steps; i++) {
        const iNext = (i + 1) % steps;
        for (let j = 0; j < radial; j++) {
          const jNext = (j + 1) % radial;
          faces.push({
            idx: [
              i * radial + j,
              iNext * radial + j,
              iNext * radial + jNext,
              i * radial + jNext
            ],
            hue: 330
          });
        }
      }
    } else if (this.meshType === "terrain") {
      if (eqEl) eqEl.textContent = "y(x,z) = 0.55·sin(2x)·cos(2z) + 0.25·cos(3r)";
      const grid = n;
      const span = 3.4;
      for (let i = 0; i <= grid; i++) {
        const z = -span / 2 + (i / grid) * span;
        for (let j = 0; j <= grid; j++) {
          const x = -span / 2 + (j / grid) * span;
          const r = Math.hypot(x, z);
          const y = 0.48 * Math.sin(x * 2.1) * Math.cos(z * 2.1) + 0.25 * Math.cos(r * 3.2);
          verts.push({ x, y, z });
        }
      }
      const stride = grid + 1;
      for (let i = 0; i < grid; i++) {
        for (let j = 0; j < grid; j++) {
          const a = i * stride + j;
          const b = a + 1;
          const c = (i + 1) * stride + j + 1;
          const d = (i + 1) * stride + j;
          faces.push({ idx: [a, d, c, b], hue: 158, doubleSided: true });
        }
      }
    } else if (this.meshType === "sphere") {
      if (eqEl) eqEl.textContent = "x=R·sin φ·cos θ, y=R·cos φ, z=R·sin φ·sin θ";
      const R = 1.65;
      const stacks = Math.max(10, Math.floor(n * 0.75));
      const slices = n;
      for (let i = 0; i <= stacks; i++) {
        const phi = (i / stacks) * Math.PI;
        for (let j = 0; j < slices; j++) {
          const theta = (j / slices) * Math.PI * 2;
          verts.push({
            x: R * Math.sin(phi) * Math.cos(theta),
            y: R * Math.cos(phi),
            z: R * Math.sin(phi) * Math.sin(theta)
          });
        }
      }
      for (let i = 0; i < stacks; i++) {
        for (let j = 0; j < slices; j++) {
          const jNext = (j + 1) % slices;
          const a = i * slices + j;
          const b = (i + 1) * slices + j;
          const c = (i + 1) * slices + jNext;
          const d = i * slices + jNext;
          faces.push({ idx: [a, b, c, d], hue: 265 });
        }
      }
    } else if (this.meshType === "ship") {
      if (eqEl) eqEl.textContent = "Poliedro Simétrico Low-Poly (Modo 7 / Super FX)";
      verts.push(
        { x: 0, y: 0.05, z: 2.2 },    // 0: Punta nariz
        { x: 0, y: 0.42, z: 0.2 },    // 1: Cabina superior
        { x: 0, y: -0.25, z: 0.3 },   // 2: Quilla inferior
        { x: -0.55, y: 0.05, z: -0.9 },// 3: Fuselaje izq
        { x: 0.55, y: 0.05, z: -0.9 }, // 4: Fuselaje der
        { x: 0, y: 0.25, z: -1.1 },   // 5: Motor superior
        { x: 0, y: -0.2, z: -1.1 },   // 6: Motor inferior
        { x: -2.15, y: -0.15, z: -1.25 }, // 7: Punta ala izq
        { x: 2.15, y: -0.15, z: -1.25 },  // 8: Punta ala der
        { x: -0.45, y: 0.72, z: -1.15 },  // 9: Estabilizador vertical izq
        { x: 0.45, y: 0.72, z: -1.15 }    // 10: Estabilizador vertical der
      );

      faces.push(
        { idx: [0, 3, 1], hue: 205 },
        { idx: [0, 1, 4], hue: 205 },
        { idx: [0, 2, 3], hue: 220 },
        { idx: [0, 4, 2], hue: 220 },
        { idx: [1, 3, 5], hue: 195 },
        { idx: [1, 5, 4], hue: 195 },
        { idx: [2, 6, 3], hue: 230 },
        { idx: [2, 4, 6], hue: 230 },
        { idx: [3, 6, 5], hue: 15 },
        { idx: [4, 5, 6], hue: 15 },
        // Alas
        { idx: [0, 7, 3], hue: 345, doubleSided: true },
        { idx: [0, 4, 8], hue: 345, doubleSided: true },
        // Estabilizadores
        { idx: [1, 9, 3], hue: 35, doubleSided: true },
        { idx: [1, 4, 10], hue: 35, doubleSided: true }
      );
    }

    this.baseVertices = verts;
    this.faces = faces;
    const vCountEl = this.shadowRoot.getElementById("hud-v-count");
    if (vCountEl) vCountEl.textContent = verts.length;
  }

  // ==========================================
  // PIPELINE DE TRANSFORMACIÓN Y PROYECCIÓN 3D
  // ==========================================
  computeRotationMatrix(ax, ay, az) {
    const cx = Math.cos(ax), sx = Math.sin(ax);
    const cy = Math.cos(ay), sy = Math.sin(ay);
    const cz = Math.cos(az), sz = Math.sin(az);

    // R = Rz * Ry * Rx
    return [
      [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz],
      [cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz],
      [-sy, sx * cy, cx * cy]
    ];
  }

  renderFrame() {
    const canvas = this.canvas;
    const ctx = this.ctx;
    if (!canvas || !ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Cuadrícula sutil de referencia en el fondo
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    if (this.autoSpin && !this.isDragging) {
      this.rotX += this.velX;
      this.rotY += this.velY;
    }
    this.time += 0.04;

    const R = this.computeRotationMatrix(this.rotX, this.rotY, this.rotZ);

    // Actualizar HUD de Matriz 3x3
    const matEl = this.shadowRoot.getElementById("hud-matrix-vals");
    if (matEl) {
      matEl.innerHTML = R.flat()
        .map((val) => `<span>${val.toFixed(2)}</span>`)
        .join("");
    }

    const cameraDist = 4.6;
    const fov = this.fov;
    const cx = W / 2;
    const cy = H / 2 + 12;

    // 1. Transformar vértices al espacio de cámara y proyectar a 2D
    const transformed = this.baseVertices.map((v) => {
      let vx = v.x;
      let vy = v.y;
      let vz = v.z;

      if (this.waveAmp > 0) {
        const wave = Math.sin(vx * 2.4 + vz * 2.4 + this.time) * this.waveAmp;
        vy += wave;
        vx += wave * 0.25;
      }

      const rx = R[0][0] * vx + R[0][1] * vy + R[0][2] * vz;
      const ry = R[1][0] * vx + R[1][1] * vy + R[1][2] * vz;
      const rz = R[2][0] * vx + R[2][1] * vy + R[2][2] * vz;

      const zCam = rz + cameraDist;
      const scale = fov / Math.max(0.4, zCam);

      return {
        x3: rx,
        y3: ry,
        z3: zCam,
        u: cx + rx * scale,
        v: cy - ry * scale,
        scale
      };
    });

    // Vector de luz direccional normalizado
    const light = { x: 0.45, y: 0.75, z: -0.55 };
    const lLen = Math.hypot(light.x, light.y, light.z);
    light.x /= lLen; light.y /= lLen; light.z /= lLen;

    // 2. Evaluar polígonos, Backface Culling e Iluminación Lambertiana
    const visiblePolys = [];

    for (const face of this.faces) {
      const pts = face.idx.map((id) => transformed[id]);
      if (pts.some((p) => !p)) continue;

      const p0 = pts[0], p1 = pts[1], p2 = pts[2];
      // Vectores de arista en 3D
      const e1x = p1.x3 - p0.x3, e1y = p1.y3 - p0.y3, e1z = p1.z3 - p0.z3;
      const e2x = p2.x3 - p0.x3, e2y = p2.y3 - p0.y3, e2z = p2.z3 - p0.z3;

      // Producto cruz: Normal de cara N = e1 x e2
      let nx = e1y * e2z - e1z * e2y;
      let ny = e1z * e2x - e1x * e2z;
      let nz = e1x * e2y - e1y * e2x;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen; ny /= nLen; nz /= nLen;

      // Centroide de la cara
      let avgX = 0, avgY = 0, avgZ = 0;
      for (const p of pts) {
        avgX += p.x3;
        avgY += p.y3;
        avgZ += p.z3;
      }
      avgX /= pts.length;
      avgY /= pts.length;
      avgZ /= pts.length;

      // Vector hacia la cámara en origen (0,0,0): V = -centroid
      const dotView = nx * -avgX + ny * -avgY + nz * -avgZ;

      if (!face.doubleSided && this.renderMode === "solid" && dotView <= 0) {
        continue; // Backface culling
      }

      // Si es doble cara y mira atrás, invertimos normal para iluminar correctamente
      if (dotView < 0) {
        nx = -nx; ny = -ny; nz = -nz;
      }

      // Intensidad Lambertiana max(0, N · L) + luz ambiental
      const lambert = Math.max(0, nx * light.x + ny * light.y + nz * light.z);
      const intensity = 0.22 + lambert * 0.78;

      visiblePolys.push({
        pts,
        avgZ,
        avgX,
        avgY,
        nx,
        ny,
        nz,
        hue: face.hue,
        intensity
      });
    }

    // 3. Painter's Algorithm (Ordenar de más lejano a más cercano)
    visiblePolys.sort((a, b) => b.avgZ - a.avgZ);

    const fCountEl = this.shadowRoot.getElementById("hud-f-count");
    if (fCountEl) fCountEl.textContent = `${visiblePolys.length} / ${this.faces.length}`;

    // 4. Dibujar en Canvas 2D
    for (const poly of visiblePolys) {
      ctx.beginPath();
      ctx.moveTo(poly.pts[0].u, poly.pts[0].v);
      for (let k = 1; k < poly.pts.length; k++) {
        ctx.lineTo(poly.pts[k].u, poly.pts[k].v);
      }
      ctx.closePath();

      if (this.renderMode === "solid") {
        const lightness = Math.round(18 + poly.intensity * 48);
        ctx.fillStyle = `hsl(${poly.hue}, 82%, ${lightness}%)`;
        ctx.fill();
        ctx.strokeStyle = `hsla(${poly.hue}, 90%, ${Math.min(85, lightness + 14)}%, 0.45)`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else if (this.renderMode === "wireframe") {
        ctx.strokeStyle = `hsla(${poly.hue}, 90%, 62%, 0.65)`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      } else if (this.renderMode === "normals") {
        ctx.fillStyle = `hsla(${poly.hue}, 80%, 50%, 0.14)`;
        ctx.fill();
        ctx.strokeStyle = `hsla(${poly.hue}, 85%, 60%, 0.45)`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Dibujar vector normal desde el centroide
        const cScale = fov / Math.max(0.4, poly.avgZ);
        const cu = cx + poly.avgX * cScale;
        const cv = cy - poly.avgY * cScale;

        const nTipX = poly.avgX + poly.nx * 0.26;
        const nTipY = poly.avgY + poly.ny * 0.26;
        const nTipZ = poly.avgZ + poly.nz * 0.26;
        const tScale = fov / Math.max(0.4, nTipZ);
        const tu = cx + nTipX * tScale;
        const tv = cy - nTipY * tScale;

        ctx.beginPath();
        ctx.moveTo(cu, cv);
        ctx.lineTo(tu, tv);
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // En modo Wireframe dibujamos nodos iluminados por profundidad
    if (this.renderMode === "wireframe") {
      for (const v of transformed) {
        const radius = Math.max(1.2, Math.min(3.4, v.scale * 0.018));
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(v.u, v.v, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  startLoop() {
    const loop = () => {
      this.renderFrame();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  // ==========================================
  // INTERACCIÓN RATÓN, TÁCTIL Y SLIDERS
  // ==========================================
  bindEvents() {
    this.canvas = this.shadowRoot.getElementById("canvas3d");
    this.ctx = this.canvas.getContext("2d");

    // Rotación interactiva con puntero
    this.canvas.addEventListener("pointerdown", (e) => {
      this.isDragging = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener("pointermove", (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };

      this.rotY += dx * 0.0085;
      this.rotX += dy * 0.0085;
    });

    const endDrag = () => {
      this.isDragging = false;
    };
    this.canvas.addEventListener("pointerup", endDrag);
    this.canvas.addEventListener("pointercancel", endDrag);

    // Selector de malla
    this.shadowRoot.querySelectorAll("[data-mesh]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.meshType = btn.dataset.mesh;
        this.shadowRoot.querySelectorAll("[data-mesh]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.buildGeometry();
      });
    });

    // Selector de modo de renderizado
    this.shadowRoot.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.renderMode = btn.dataset.mode;
        this.shadowRoot.querySelectorAll("[data-mode]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    // Sliders
    this.shadowRoot.getElementById("inp-fov")?.addEventListener("input", (e) => {
      this.fov = Number(e.target.value);
      this.shadowRoot.getElementById("val-fov").textContent = this.fov;
    });

    this.shadowRoot.getElementById("inp-wave")?.addEventListener("input", (e) => {
      this.waveAmp = Number(e.target.value) / 220;
      this.shadowRoot.getElementById("val-wave").textContent = this.waveAmp.toFixed(2);
    });

    this.shadowRoot.getElementById("inp-res")?.addEventListener("input", (e) => {
      this.segments = Number(e.target.value);
      this.shadowRoot.getElementById("val-res").textContent = this.segments;
      this.buildGeometry();
    });

    // Botones de acción
    this.shadowRoot.getElementById("btn-toggle-spin")?.addEventListener("click", () => {
      this.autoSpin = !this.autoSpin;
      this.updateTexts();
    });

    this.shadowRoot.getElementById("btn-reset-view")?.addEventListener("click", () => {
      this.rotX = 0.55;
      this.rotY = 0.45;
      this.rotZ = 0;
    });
  }
}

customElements.define("tech-art-3d-engine", TechArt3dEngine);
