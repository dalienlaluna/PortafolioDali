import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";

// Notas en Escala Pentatónica Mayor de Do / La Menor (siempre suena musical y armónica)
const NOTES = [
  { name: "C4", freq: 261.63 },
  { name: "D4", freq: 293.66 },
  { name: "E4", freq: 329.63 },
  { name: "G4", freq: 392.00 },
  { name: "A4", freq: 440.00 },
  { name: "C5", freq: 523.25 }
];

// Matrices de transición estocástica (cada fila suma 1.0)
const PRESETS = {
  baroque: [
    [0.10, 0.35, 0.30, 0.15, 0.05, 0.05],
    [0.25, 0.10, 0.35, 0.20, 0.05, 0.05],
    [0.15, 0.25, 0.10, 0.35, 0.10, 0.05],
    [0.10, 0.10, 0.25, 0.10, 0.30, 0.15],
    [0.05, 0.05, 0.15, 0.30, 0.10, 0.35],
    [0.25, 0.05, 0.10, 0.20, 0.30, 0.10]
  ],
  minimal: [
    [0.45, 0.25, 0.15, 0.10, 0.05, 0.00],
    [0.30, 0.40, 0.20, 0.05, 0.05, 0.00],
    [0.15, 0.25, 0.40, 0.15, 0.05, 0.00],
    [0.05, 0.10, 0.20, 0.40, 0.20, 0.05],
    [0.05, 0.05, 0.10, 0.25, 0.40, 0.15],
    [0.10, 0.05, 0.05, 0.15, 0.25, 0.40]
  ],
  stochastic: [
    [0.16, 0.17, 0.17, 0.17, 0.17, 0.16],
    [0.17, 0.16, 0.17, 0.17, 0.16, 0.17],
    [0.17, 0.17, 0.16, 0.16, 0.17, 0.17],
    [0.16, 0.17, 0.17, 0.17, 0.17, 0.16],
    [0.17, 0.16, 0.17, 0.17, 0.16, 0.17],
    [0.17, 0.17, 0.16, 0.16, 0.17, 0.17]
  ]
};

class MarkovComposer extends BaseSectionComponent {
  constructor() {
    super();
    this.preset = "baroque";
    this.matrix = PRESETS.baroque.map((row) => [...row]);

    // Estado de la cadena de Markov
    this.currentState = 0; // Índice en NOTES
    this.nextState = 2;
    this.isPlaying = false;
    this.timer = null;

    // Parámetros de Síntesis Digital de Señal
    this.waveform = "triangle"; // sine | triangle | sawtooth | square
    this.amplitude = 0.35; // 0.05 a 0.85
    this.cutoff = 1800; // Hz del filtro pasa-bajas
    this.bpm = 135;

    // Web Audio API (perezoso)
    this.audioCtx = null;
    this.analyser = null;
    this.rafId = null;
  }

  get cssPath() {
    return "./css/components/matematicas/markov-composer.css";
  }

  get translations() {
    return {
      es: {
        badge: "CADENAS DE MARKOV & DSP // WEB AUDIO API",
        title: "Compositor Estocástico de Markov y Síntesis de Ondas",
        subtitle:
          "Cada nota decide la siguiente multiplicando el estado actual por una matriz de transición P(Xₙ₊₁ | Xₙ), mientras un sintetizador físico esculpe la forma de onda.",
        btn_play: "▶ Generar Melodía",
        btn_stop: "⏹ Detener",
        btn_step: "Siguiente Paso →",
        presets_lbl: "Matriz P:",
        p_baroque: "Barroco",
        p_minimal: "Minimalista",
        p_stochastic: "Uniforme",
        p_custom: "Personalizada",
        matrix_hint: "Haz clic en cualquier celda para aumentar su peso (se normaliza al 100%).",
        amp_lbl: "Amplitud (Ganancia de señal)",
        flt_lbl: "Filtro Pasa-Bajas (Armónicos)",
        bpm_lbl: "Frecuencia de Muestreo Rítmico",
        bridge_note:
          "Nota técnica: Tanto en síntesis de audio como en espectrometría de gases, una señal compleja se descompone en amplitud, frecuencia fundamental y armónicos."
      },
      en: {
        badge: "MARKOV CHAINS & DSP // WEB AUDIO API",
        title: "Stochastic Markov Composer & Wave Synthesis",
        subtitle:
          "Each note chooses the next by sampling a transition probability matrix P(Xₙ₊₁ | Xₙ), while a native Web Audio synthesizer shapes the waveform.",
        btn_play: "▶ Generate Melody",
        btn_stop: "⏹ Stop",
        btn_step: "Next Step →",
        presets_lbl: "Matrix P:",
        p_baroque: "Baroque",
        p_minimal: "Minimalist",
        p_stochastic: "Uniform",
        p_custom: "Custom",
        matrix_hint: "Click any cell to boost its transition weight (auto-normalized to 100%).",
        amp_lbl: "Amplitude (Signal Gain)",
        flt_lbl: "Low-Pass Filter (Harmonics)",
        bpm_lbl: "Rhythmic Clock Rate",
        bridge_note:
          "Technical note: Both digital audio synthesis and optical gas spectrometry rely on decomposing signals into amplitude, fundamental frequency, and harmonics."
      }
    };
  }

  template() {
    return `<div id="markov-root"></div>`;
  }

  onReady() {
    this.renderUI();
    this.startScopeAnimation();
    window.addEventListener("portfolio:lang-change", () => this.renderUI());
  }

  disconnectedCallback() {
    this.stopSequence();
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  isMuted() {
    return (
      localStorage.getItem("portfolio:muted") === "true" ||
      document.body.dataset.muted === "true"
    );
  }

  ensureAudio() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = 512;
        this.analyser.connect(this.audioCtx.destination);
      }
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
  }

  playSynthNote(freq, durationSec = 0.36) {
    if (this.isMuted()) return;
    this.ensureAudio();
    if (!this.audioCtx || !this.analyser) return;

    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const filter = this.audioCtx.createBiquadFilter();
    const gain = this.audioCtx.createGain();

    osc.type = this.waveform;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(this.cutoff, now);
    filter.Q.setValueAtTime(2.2, now);

    // Envolvente ADSR limpia para evitar clics digitales
    const peakGain = this.amplitude * 0.25;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.analyser);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  sampleNextState(fromIdx) {
    const row = this.matrix[fromIdx];
    const r = Math.random();
    let acc = 0;
    for (let i = 0; i < row.length; i++) {
      acc += row[i];
      if (r <= acc) return i;
    }
    return row.length - 1;
  }

  stepMarkov() {
    const from = this.currentState;
    const to = this.sampleNextState(from);
    this.nextState = to;

    const note = NOTES[to];
    const stepDuration = (60 / this.bpm) * 0.9;
    this.playSynthNote(note.freq, Math.max(0.2, stepDuration));

    this.highlightTransition(from, to);
    this.currentState = to;
  }

  highlightTransition(from, to) {
    const root = this.shadowRoot;
    if (!root) return;

    // Resaltar encabezados fila -> columna
    root.querySelectorAll("th[data-row]").forEach((th) => {
      th.classList.toggle("row-active", Number(th.dataset.row) === from);
    });
    root.querySelectorAll("th[data-col]").forEach((th) => {
      th.classList.toggle("col-active", Number(th.dataset.col) === to);
    });

    // Animar celda activa y lanzar partículas
    root.querySelectorAll(".prob-cell").forEach((cell) => {
      const r = Number(cell.dataset.r);
      const c = Number(cell.dataset.c);
      if (r === from && c === to) {
        cell.classList.remove("firing");
        void cell.offsetWidth; // Reinicia animación CSS
        cell.classList.add("firing");
        this.spawnParticles(cell);
      } else {
        cell.classList.remove("firing");
      }
    });

    // Iluminar tecla del mini-piano
    root.querySelectorAll(".key-cap").forEach((key, idx) => {
      key.classList.toggle("active", idx === to);
    });

    const hudFreq = root.getElementById("scope-freq");
    if (hudFreq) {
      hudFreq.textContent = `${NOTES[to].name} (${NOTES[to].freq.toFixed(1)} Hz)`;
    }
  }

  spawnParticles(cellEl) {
    const layer = this.shadowRoot.getElementById("particle-layer");
    const stage = this.shadowRoot.getElementById("matrix-stage");
    if (!layer || !stage) return;

    const stageRect = stage.getBoundingClientRect();
    const cellRect = cellEl.getBoundingClientRect();
    const cx = cellRect.left - stageRect.left + cellRect.width / 2;
    const cy = cellRect.top - stageRect.top + cellRect.height / 2;

    for (let i = 0; i < 8; i++) {
      const spark = document.createElement("span");
      spark.className = "spark";
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const dist = 24 + Math.random() * 28;
      spark.style.left = `${cx}px`;
      spark.style.top = `${cy}px`;
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      layer.appendChild(spark);
      setTimeout(() => spark.remove(), 660);
    }
  }

  boostCellProbability(r, c) {
    this.preset = "custom";
    // Aumenta el peso de la celda seleccionada y re-normaliza la fila para que sume 1.0
    const row = [...this.matrix[r]];
    row[c] = Math.min(0.85, row[c] + 0.2);
    const sum = row.reduce((a, b) => a + b, 0);
    this.matrix[r] = row.map((v) => +(v / sum).toFixed(2));

    // Ajuste fino para que la suma exacta sea 1.00
    const roundedSum = this.matrix[r].reduce((a, b) => a + b, 0);
    this.matrix[r][c] = +(this.matrix[r][c] + (1 - roundedSum)).toFixed(2);

    this.playSynthNote(NOTES[c].freq, 0.22);
    this.renderUI();
  }

  startSequence() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.stepMarkov();
    const intervalMs = Math.round(60000 / this.bpm);
    this.timer = setInterval(() => this.stepMarkov(), intervalMs);
    this.renderUI();
  }

  stopSequence() {
    this.isPlaying = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  startScopeAnimation() {
    const draw = () => {
      const canvas = this.shadowRoot?.getElementById("wave-canvas");
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          canvas.width = rect.width * dpr;
          canvas.height = rect.height * dpr;
          const ctx = canvas.getContext("2d");
          ctx.scale(dpr, dpr);

          const w = rect.width;
          const h = rect.height;
          ctx.clearRect(0, 0, w, h);

          // Eje central
          ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();

          // Si hay audio activo leyendo del AnalyserNode, dibuja la onda real; si no, previsualiza la forma matemática
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.2;
          ctx.beginPath();

          let hasLiveSignal = false;
          let buffer = null;
          if (this.analyser && this.isPlaying) {
            buffer = new Uint8Array(this.analyser.frequencyBinCount);
            this.analyser.getByteTimeDomainData(buffer);
            hasLiveSignal = buffer.some((v) => Math.abs(v - 128) > 2);
          }

          if (hasLiveSignal && buffer) {
            for (let i = 0; i < buffer.length; i++) {
              const x = (i / (buffer.length - 1)) * w;
              const v = (buffer[i] - 128) / 128;
              const y = h / 2 + v * (h * 0.42);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
          } else {
            // Representación matemática exacta de la forma de onda y amplitud elegidas
            const cycles = 3;
            const ampPx = (h * 0.38) * (this.amplitude / 0.85);
            const phase = performance.now() * 0.004;

            for (let x = 0; x <= w; x += 2) {
              const t = (x / w) * cycles * Math.PI * 2 + phase;
              let val = 0;
              if (this.waveform === "sine") {
                val = Math.sin(t);
              } else if (this.waveform === "triangle") {
                val = (2 / Math.PI) * Math.asin(Math.sin(t));
              } else if (this.waveform === "sawtooth") {
                val = 2 * (t / (2 * Math.PI) - Math.floor(0.5 + t / (2 * Math.PI)));
              } else if (this.waveform === "square") {
                val = Math.sin(t) >= 0 ? 1 : -1;
              }
              const y = h / 2 - val * ampPx;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
        }
      }
      this.rafId = requestAnimationFrame(draw);
    };
    this.rafId = requestAnimationFrame(draw);
  }

  renderUI() {
    const root = this.shadowRoot.getElementById("markov-root");
    if (!root) return;

    const lang = document.documentElement.lang?.startsWith("en") ? "en" : "es";
    const t = this.translations[lang];

    const waveDefs = [
      { id: "sine", label: "SINE", svg: `<path d="M2 10 Q 7 2, 12 10 T 22 10"/>` },
      { id: "triangle", label: "TRI", svg: `<path d="M2 10 L 7 3 L 17 17 L 22 10"/>` },
      { id: "sawtooth", label: "SAW", svg: `<path d="M2 15 L 12 4 L 12 15 L 22 4"/>` },
      { id: "square", label: "SQR", svg: `<path d="M2 15 L 2 5 L 12 5 L 12 15 L 22 15 L 22 5"/>` }
    ];

    root.innerHTML = `
      <article class="markov-card ${this.isPlaying ? "playing" : ""}">
        <div class="card-topbar">
          <div class="title-group">
            <span class="math-badge">∑ P(Xₙ₊₁ | Xₙ) = 1 · ${t.badge}</span>
            <h3>${t.title}</h3>
            <p>${t.subtitle}</p>
          </div>

          <div class="transport-controls">
            <button type="button" class="btn-play ${this.isPlaying ? "active" : ""}" id="btn-play">
              ${this.isPlaying ? t.btn_stop : t.btn_play}
            </button>
            <button type="button" class="btn-step" id="btn-step">${t.btn_step}</button>
          </div>
        </div>

        <div class="composer-grid">
          <!-- Izquierda: Matriz Estocástica + Mini Teclado -->
          <div class="matrix-panel">
            <div class="presets-bar">
              <span class="presets-label">${t.presets_lbl}</span>
              <div class="preset-pills">
                <button type="button" class="preset-btn ${this.preset === "baroque" ? "active" : ""}" data-preset="baroque">${t.p_baroque}</button>
                <button type="button" class="preset-btn ${this.preset === "minimal" ? "active" : ""}" data-preset="minimal">${t.p_minimal}</button>
                <button type="button" class="preset-btn ${this.preset === "stochastic" ? "active" : ""}" data-preset="stochastic">${t.p_stochastic}</button>
                ${this.preset === "custom" ? `<span class="preset-btn active">${t.p_custom}</span>` : ""}
              </div>
            </div>

            <div class="matrix-stage" id="matrix-stage">
              <div class="particle-layer" id="particle-layer"></div>
              <table class="markov-table" aria-label="Matriz de transición de Markov">
                <thead>
                  <tr>
                    <th>t \ t+1</th>
                    ${NOTES.map((n, cIdx) => `<th data-col="${cIdx}">${n.name}</th>`).join("")}
                  </tr>
                </thead>
                <tbody>
                  ${this.matrix
                    .map(
                      (row, rIdx) => `
                    <tr>
                      <th data-row="${rIdx}">${NOTES[rIdx].name}</th>
                      ${row
                        .map((prob, cIdx) => {
                          const pct = Math.round(prob * 100);
                          const scale = 0.92 + prob * 0.26;
                          const alpha = 0.08 + prob * 0.55;
                          return `
                            <td
                              class="prob-cell ${prob >= 0.3 ? "high-weight" : ""}"
                              data-r="${rIdx}"
                              data-c="${cIdx}"
                              style="background-color: rgba(168, 85, 247, ${alpha.toFixed(2)}); transform: scale(${scale.toFixed(2)});"
                              title="P(${NOTES[cIdx].name} | ${NOTES[rIdx].name}) = ${pct}%"
                            >
                              ${pct}%
                            </td>
                          `;
                        })
                        .join("")}
                    </tr>
                  `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>

            <div class="matrix-hint">
              <span>${t.matrix_hint}</span>
            </div>

            <!-- Teclado interactivo que muestra la nota actual -->
            <div class="mini-keyboard">
              ${NOTES.map(
                (n, idx) => `
                <button type="button" class="key-cap ${idx === this.currentState ? "active" : ""}" data-note="${idx}">
                  <span class="k-note">${n.name}</span>
                  <span class="k-hz">${Math.round(n.freq)}Hz</span>
                </button>
              `
              ).join("")}
            </div>
          </div>

          <!-- Derecha: Selector de Ondas, Osciloscopio y Parámetros DSP -->
          <div class="wave-panel">
            <div class="wave-selector">
              ${waveDefs
                .map(
                  (w) => `
                <button type="button" class="wave-btn ${this.waveform === w.id ? "active" : ""}" data-wave="${w.id}">
                  <svg width="24" height="20" viewBox="0 0 24 20">${w.svg}</svg>
                  ${w.label}
                </button>
              `
                )
                .join("")}
            </div>

            <div class="scope-box">
              <canvas id="wave-canvas"></canvas>
              <div class="scope-hud">
                <span>OSC: ${this.waveform.toUpperCase()}</span>
                <span id="scope-freq">${NOTES[this.currentState].name} (${NOTES[this.currentState].freq.toFixed(1)} Hz)</span>
              </div>
            </div>

            <div class="dsp-sliders">
              <div class="dsp-row">
                <div class="dsp-head">
                  <span>${t.amp_lbl}</span>
                  <span id="amp-val">${Math.round((this.amplitude / 0.85) * 100)}%</span>
                </div>
                <input type="range" id="sl-amp" min="0.08" max="0.85" step="0.01" value="${this.amplitude}" />
              </div>

              <div class="dsp-row">
                <div class="dsp-head">
                  <span>${t.flt_lbl}</span>
                  <span id="flt-val">${this.cutoff} Hz</span>
                </div>
                <input type="range" id="sl-flt" min="300" max="4500" step="50" value="${this.cutoff}" />
              </div>

              <div class="dsp-row">
                <div class="dsp-head">
                  <span>${t.bpm_lbl}</span>
                  <span id="bpm-val">${this.bpm} BPM</span>
                </div>
                <input type="range" id="sl-bpm" min="70" max="240" step="5" value="${this.bpm}" />
              </div>
            </div>

            <div class="signal-bridge-note">
              ${t.bridge_note}
            </div>
          </div>
        </div>
      </article>
    `;

    this.bindEvents();
  }

  bindEvents() {
    this.shadowRoot.getElementById("btn-play")?.addEventListener("click", () => {
      if (this.isPlaying) {
        this.stopSequence();
        this.renderUI();
      } else {
        this.startSequence();
      }
    });

    this.shadowRoot.getElementById("btn-step")?.addEventListener("click", () => {
      this.stepMarkov();
    });

    // Presets de matriz
    this.shadowRoot.querySelectorAll(".preset-btn[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.preset;
        if (PRESETS[key]) {
          this.preset = key;
          this.matrix = PRESETS[key].map((row) => [...row]);
          this.renderUI();
        }
      });
    });

    // Edición directa de probabilidades en la matriz
    this.shadowRoot.querySelectorAll(".prob-cell").forEach((cell) => {
      cell.addEventListener("click", () => {
        this.boostCellProbability(Number(cell.dataset.r), Number(cell.dataset.c));
      });
    });

    // Tocar notas manualmente en el teclado inferior
    this.shadowRoot.querySelectorAll(".key-cap").forEach((key) => {
      key.addEventListener("click", () => {
        const idx = Number(key.dataset.note);
        this.currentState = idx;
        this.playSynthNote(NOTES[idx].freq, 0.35);
        this.highlightTransition(idx, idx);
      });
    });

    // Selector de forma de onda
    this.shadowRoot.querySelectorAll(".wave-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.waveform = btn.dataset.wave;
        this.playSynthNote(NOTES[this.currentState].freq, 0.25);
        this.renderUI();
      });
    });

    // Sliders DSP
    this.shadowRoot.getElementById("sl-amp")?.addEventListener("input", (e) => {
      this.amplitude = Number(e.target.value);
      const lbl = this.shadowRoot.getElementById("amp-val");
      if (lbl) lbl.textContent = `${Math.round((this.amplitude / 0.85) * 100)}%`;
    });

    this.shadowRoot.getElementById("sl-flt")?.addEventListener("input", (e) => {
      this.cutoff = Number(e.target.value);
      const lbl = this.shadowRoot.getElementById("flt-val");
      if (lbl) lbl.textContent = `${this.cutoff} Hz`;
    });

    this.shadowRoot.getElementById("sl-bpm")?.addEventListener("input", (e) => {
      this.bpm = Number(e.target.value);
      const lbl = this.shadowRoot.getElementById("bpm-val");
      if (lbl) lbl.textContent = `${this.bpm} BPM`;
      if (this.isPlaying) {
        this.stopSequence();
        this.startSequence();
      }
    });
  }
}

customElements.define("markov-composer", MarkovComposer);
