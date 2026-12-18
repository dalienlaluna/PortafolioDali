import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";

// Catálogo de estados de validación disponibles para componer el autómata
const STATE_TEMPLATES = {
  NOISE_GATE: {
    id: "NOISE_GATE",
    enumName: "CheckNoise",
    labelEs: "Filtro Ruido",
    labelEn: "Noise Gate",
    field: "noise",
    op: "<=",
    threshold: 15,
    unit: "%",
    min: 5,
    max: 30,
    step: 1
  },
  RANGE_CHK: {
    id: "RANGE_CHK",
    enumName: "CheckVoltage",
    labelEs: "Voltaje Máx",
    labelEn: "Max Voltage",
    field: "volts",
    op: "<=",
    threshold: 5.0,
    unit: "V",
    min: 2.0,
    max: 6.0,
    step: 0.2
  },
  SLEW_RATE: {
    id: "SLEW_RATE",
    enumName: "CheckDelta",
    labelEs: "Salto ΔV",
    labelEn: "Slew Delta",
    field: "delta",
    op: "<=",
    threshold: 0.8,
    unit: "V/s",
    min: 0.2,
    max: 2.0,
    step: 0.1
  },
  MIN_FLOOR: {
    id: "MIN_FLOOR",
    enumName: "CheckMinFloor",
    labelEs: "Umbral Mín",
    labelEn: "Min Floor",
    field: "volts",
    op: ">=",
    threshold: 1.0,
    unit: "V",
    min: 0.2,
    max: 3.0,
    step: 0.2
  }
};

class AutomataCodegen extends BaseSectionComponent {
  constructor() {
    super();
    this.viewTab = "csharp"; // ast | csharp | typescript | python

    // Topología inicial editable del autómata (el usuario puede añadir o quitar estados)
    this.states = [
      { ...STATE_TEMPLATES.NOISE_GATE },
      { ...STATE_TEMPLATES.RANGE_CHK }
    ];

    // Vector de entrada X = (volts, noise, delta)
    this.inputs = {
      volts: 4.2,
      noise: 8,
      delta: 0.4
    };

    // Estado de animación en vivo
    this.activeStepIdx = -1; // -1: ninguno, 0..N-1: estado evaluando, N: COMMIT, -2: FAULT
    this.outcome = null;
    this.isSimulating = false;
    this.statusMessage = "";
    this.audioCtx = null;
  }

  get cssPath() {
    return "./css/components/matematicas/automata-codegen.css";
  }

  get translations() {
    return {
      es: {
        badge: "MODEL-DRIVEN DEVELOPMENT // GENERADOR DE CÓDIGO AST",
        title: "Constructor de Autómatas y Síntesis de Código",
        subtitle:
          "Añade o elimina estados en el autómata para mutar su Representación Intermedia (AST) y observar cómo el motor sintetiza desde cero los enum, tipos y transiciones.",
        pipe_1: "1. Grafo FSM (Modelo)",
        pipe_2: "2. Árbol AST (IR)",
        pipe_3: "3. Código Sintetizado",
        btn_sim: "▶ Ejecutar Autómata",
        btn_simulating: "Evaluando δ...",
        states_lbl: "Estados activos en la cadena δ:",
        in_volts: "Voltaje (V)",
        in_noise: "Ruido (%)",
        in_delta: "Salto ΔV",
        btn_copy: "Copiar",
        btn_copied: "✓ Listo",
        ready_msg: "Agrega o quita nodos para ver cómo se reescribe la máquina de estados."
      },
      en: {
        badge: "MODEL-DRIVEN DEVELOPMENT // AST CODE GENERATOR",
        title: "Automaton Builder & Deterministic Code Synthesis",
        subtitle:
          "Add or remove states in the automaton to mutate its Intermediate Representation (AST) and watch the engine synthesize enums, types, and state transitions from scratch.",
        pipe_1: "1. FSM Graph (Model)",
        pipe_2: "2. AST Tree (IR)",
        pipe_3: "3. Synthesized Code",
        btn_sim: "▶ Run Automaton",
        btn_simulating: "Evaluating δ...",
        states_lbl: "Active states in transition chain δ:",
        in_volts: "Voltage (V)",
        in_noise: "Noise (%)",
        in_delta: "Delta ΔV",
        btn_copy: "Copy",
        btn_copied: "✓ Done",
        ready_msg: "Add or remove nodes to see the state machine architecture rewrite itself."
      }
    };
  }

  template() {
    return `<div id="automata-root"></div>`;
  }

  onReady() {
    this.statusMessage = this.translations[this.getLang()].ready_msg;
    this.renderUI();
    window.addEventListener("portfolio:lang-change", () => {
      this.statusMessage = this.translations[this.getLang()].ready_msg;
      this.renderUI();
    });
  }

  getLang() {
    return document.documentElement.lang?.startsWith("en") ? "en" : "es";
  }

  isMuted() {
    return (
      localStorage.getItem("portfolio:muted") === "true" ||
      document.body.dataset.muted === "true"
    );
  }

  playTone(freq = 520, type = "sine", dur = 0.1) {
    if (this.isMuted()) return;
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
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  addState(templateKey) {
    if (this.states.length >= 4) return;
    if (this.states.some((s) => s.id === templateKey)) return;
    const tpl = STATE_TEMPLATES[templateKey];
    if (!tpl) return;

    this.states.push({ ...tpl });
    this.outcome = null;
    this.activeStepIdx = -1;
    this.playTone(660, "triangle", 0.09);
    this.renderUI();
  }

  removeState(idx) {
    if (this.states.length <= 1) return;
    this.states.splice(idx, 1);
    this.outcome = null;
    this.activeStepIdx = -1;
    this.playTone(360, "triangle", 0.09);
    this.renderUI();
  }

  evaluatePredicate(state) {
    const val = this.inputs[state.field];
    return state.op === "<=" ? val <= state.threshold : val >= state.threshold;
  }

  async runSimulation() {
    if (this.isSimulating) return;
    this.isSimulating = true;
    this.outcome = null;
    const isEn = this.getLang() === "en";
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    for (let i = 0; i < this.states.length; i++) {
      const st = this.states[i];
      this.activeStepIdx = i;
      this.statusMessage = isEn
        ? `Evaluating q${i + 1} (${st.id}): ${this.inputs[st.field]} ${st.op} ${st.threshold}?`
        : `Evaluando q${i + 1} (${st.id}): ¿${this.inputs[st.field]} ${st.op} ${st.threshold}?`;
      this.playTone(440 + i * 75, "sine", 0.11);
      this.renderUI();
      await wait(430);

      if (!this.evaluatePredicate(st)) {
        this.activeStepIdx = -2; // FAULT
        this.outcome = "FAULT";
        this.statusMessage = isEn
          ? `Transition δ(q${i + 1}) -> FAULT (${st.field}=${this.inputs[st.field]} violated ${st.op} ${st.threshold})`
          : `Transición δ(q${i + 1}) -> FAULT (${st.field}=${this.inputs[st.field]} violó ${st.op} ${st.threshold})`;
        this.playTone(200, "sawtooth", 0.25);
        this.isSimulating = false;
        this.renderUI();
        return;
      }
    }

    this.activeStepIdx = this.states.length; // COMMIT
    this.outcome = "COMMIT";
    this.statusMessage = isEn
      ? `All ${this.states.length} transitions passed -> State COMMITTED`
      : `Las ${this.states.length} transiciones pasaron -> Estado COMMITTED`;
    this.playTone(659, "sine", 0.1);
    await wait(100);
    this.playTone(880, "sine", 0.18);
    this.isSimulating = false;
    this.renderUI();
  }

  // Fase 2: Construye la Representación Intermedia (AST / IR) a partir del modelo visual
  buildIR() {
    return {
      automaton: "TelemetryValidatorFSM",
      alphabet: ["volts: float", "noise: int", "delta: float"],
      initialState: this.states[0]?.enumName || "Committed",
      transitions: this.states.map((s, idx) => ({
        from: s.enumName,
        guard: `${s.field} ${s.op} ${s.threshold}`,
        onPass: this.states[idx + 1]?.enumName || "Committed",
        onFail: "Fault"
      })),
      acceptingStates: ["Committed"]
    };
  }

  // Fase 3: Síntesis de Código desde el AST
  synthesizeCode() {
    const ir = this.buildIR();

    if (this.viewTab === "ast") {
      const jsonLines = JSON.stringify(ir, null, 2).split("\n");
      return jsonLines.map((text) => ({ text, hl: text.includes("guard") || text.includes("onPass") }));
    }

    if (this.viewTab === "csharp") {
      const enumMembers = [...this.states.map((s) => s.enumName), "Committed", "Fault"].join(", ");
      const lines = [
        { text: `// Synthesized from AST (${this.states.length} dynamic states)`, hl: false },
        { text: `public enum State { ${enumMembers} }`, hl: true },
        { text: `public record SensorFrame(double Volts, int Noise, double Delta);`, hl: false },
        { text: ``, hl: false },
        { text: `public static State RunAutomaton(SensorFrame x)`, hl: false },
        { text: `{`, hl: false },
        { text: `    var state = State.${ir.initialState};`, hl: true },
        { text: `    while (state is not (State.Committed or State.Fault))`, hl: false },
        { text: `    {`, hl: false },
        { text: `        state = state switch`, hl: false },
        { text: `        {`, hl: false }
      ];

      this.states.forEach((s, idx) => {
        const prop = s.field === "volts" ? "x.Volts" : s.field === "noise" ? "x.Noise" : "x.Delta";
        const nextSt = this.states[idx + 1]?.enumName || "Committed";
        lines.push({
          text: `            State.${s.enumName} => (${prop} ${s.op} ${s.threshold}) ? State.${nextSt} : State.Fault,`,
          hl: true
        });
      });

      lines.push({ text: `            _ => State.Fault`, hl: false });
      lines.push({ text: `        };`, hl: false });
      lines.push({ text: `    }`, hl: false });
      lines.push({ text: `    return state;`, hl: false });
      lines.push({ text: `}`, hl: false });
      return lines;
    }

    if (this.viewTab === "typescript") {
      const unionTypes = [...this.states.map((s) => `"${s.enumName}"`), `"Committed"`, `"Fault"`].join(" | ");
      const lines = [
        { text: `// Synthesized from AST (${this.states.length} dynamic states)`, hl: false },
        { text: `export type State = ${unionTypes};`, hl: true },
        { text: `export interface SensorFrame { volts: number; noise: number; delta: number; }`, hl: false },
        { text: ``, hl: false },
        { text: `export function runAutomaton(x: SensorFrame): State {`, hl: false },
        { text: `  let state: State = "${ir.initialState}";`, hl: true },
        { text: `  while (state !== "Committed" && state !== "Fault") {`, hl: false },
        { text: `    switch (state) {`, hl: false }
      ];

      this.states.forEach((s, idx) => {
        const nextSt = this.states[idx + 1]?.enumName || "Committed";
        lines.push({
          text: `      case "${s.enumName}": state = (x.${s.field} ${s.op} ${s.threshold}) ? "${nextSt}" : "Fault"; break;`,
          hl: true
        });
      });

      lines.push({ text: `    }`, hl: false });
      lines.push({ text: `  }`, hl: false });
      lines.push({ text: `  return state;`, hl: false });
      lines.push({ text: `}`, hl: false });
      return lines;
    }

    // Python
    const enumDefs = [...this.states.map((s) => `"${s.enumName}"`), `"Committed"`, `"Fault"`].join(", ");
    const lines = [
      { text: `# Synthesized from AST (${this.states.length} dynamic states)`, hl: false },
      { text: `from typing import Literal`, hl: false },
      { text: `State = Literal[${enumDefs}]`, hl: true },
      { text: ``, hl: false },
      { text: `def run_automaton(volts: float, noise: int, delta: float) -> State:`, hl: false },
      { text: `    state: State = "${ir.initialState}"`, hl: true },
      { text: `    while state not in ("Committed", "Fault"):`, hl: false },
      { text: `        match state:`, hl: false }
    ];

    this.states.forEach((s, idx) => {
      const nextSt = this.states[idx + 1]?.enumName || "Committed";
      lines.push({
        text: `            case "${s.enumName}": state = "${nextSt}" if (${s.field} ${s.op} ${s.threshold}) else "Fault"`,
        hl: true
      });
    });

    lines.push({ text: `    return state`, hl: false });
    return lines;
  }

  highlightSyntax(line) {
    const escaped = line
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const masterRegex =
      /(\/\/.*|#.*)|(".*?")|\b(public|static|record|enum|while|switch|case|break|return|export|interface|type|function|let|var|def|from|import|match|if|else|not|in|is|or)\b|\b(double|int|number|string|float|State|SensorFrame|Literal)\b|\b(\d+(?:\.\d+)?)\b/g;

    return escaped.replace(masterRegex, (match, com, str, kw, typ, num) => {
      if (com) return `<span class="tok-com">${com}</span>`;
      if (str) return `<span class="tok-str">${str}</span>`;
      if (kw) return `<span class="tok-kw">${kw}</span>`;
      if (typ) return `<span class="tok-type">${typ}</span>`;
      if (num) return `<span class="tok-num">${num}</span>`;
      return match;
    });
  }

  renderDynamicSVG() {
    // Calcula posiciones dinámicas en horizontal para los N estados + COMMIT y FAULT abajo
    const n = this.states.length;
    const nodeW = 94;
    const gap = 28;
    const startX = 16;
    const totalW = Math.max(480, startX * 2 + (n + 1) * nodeW + n * gap);

    let edgesSvg = "";
    let nodesSvg = "";

    this.states.forEach((st, idx) => {
      const x = startX + idx * (nodeW + gap);
      const y = 34;
      const nextX = startX + (idx + 1) * (nodeW + gap);
      const isCurrent = this.activeStepIdx === idx;
      const isPassed = this.activeStepIdx > idx || this.outcome === "COMMIT";
      const isFaultHere = this.outcome === "FAULT" && this.activeStepIdx === -2;

      // Arista horizontal hacia el siguiente estado (o COMMIT)
      edgesSvg += `<path class="fsm-edge ${isPassed ? "active" : ""}" d="M ${x + nodeW} ${y + 23} L ${nextX} ${y + 23}" />`;

      // Arista vertical hacia la línea de FAULT abajo
      const faultTargetX = totalW - 95;
      edgesSvg += `<path class="fsm-edge ${isFaultHere ? "fault-active" : "fault"}" d="M ${x + nodeW / 2} ${y + 46} L ${x + nodeW / 2} 145 L ${faultTargetX} 145" />`;

      nodesSvg += `
        <g class="fsm-node ${isCurrent ? "current" : ""}" transform="translate(${x}, ${y})">
          <rect width="${nodeW}" height="46" />
          <text class="node-title" x="${nodeW / 2}" y="20">${st.id}</text>
          <text class="node-sub" x="${nodeW / 2}" y="34">${st.field} ${st.op} ${st.threshold}${st.unit}</text>
        </g>
      `;
    });

    // Nodo terminal COMMIT
    const commitX = startX + n * (nodeW + gap);
    const commitActive = this.outcome === "COMMIT";
    nodesSvg += `
      <g class="fsm-node ${commitActive ? "ok-end" : ""}" transform="translate(${commitX}, 34)">
        <rect width="${nodeW}" height="46" />
        <text class="node-title" x="${nodeW / 2}" y="20">COMMIT</text>
        <text class="node-sub" x="${nodeW / 2}" y="34">q_accept</text>
      </g>
    `;

    // Nodo terminal FAULT
    const faultX = totalW - 95;
    const faultActive = this.outcome === "FAULT";
    nodesSvg += `
      <g class="fsm-node ${faultActive ? "err-end" : ""}" transform="translate(${faultX}, 124)">
        <rect width="80" height="42" />
        <text class="node-title" x="40" y="19">FAULT</text>
        <text class="node-sub" x="40" y="32">q_reject</text>
      </g>
    `;

    return `
      <svg class="fsm-svg" viewBox="0 0 ${totalW} 185" role="img" aria-label="Autómata Finito Dinámico">
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    `;
  }

  renderUI() {
    const root = this.shadowRoot.getElementById("automata-root");
    if (!root) return;

    const isEn = this.getLang() === "en";
    const t = this.translations[isEn ? "en" : "es"];
    const codeLines = this.synthesizeCode();

    const availableTemplates = Object.values(STATE_TEMPLATES).filter(
      (tpl) => !this.states.some((s) => s.id === tpl.id)
    );

    root.innerHTML = `
      <article class="automata-card ${this.isSimulating ? "simulating" : ""}">
        <div class="card-topbar">
          <div class="title-group">
            <span class="auto-badge">M = (Q, Σ, δ, q₀, F) · ${t.badge}</span>
            <h3>${t.title}</h3>
            <p>${t.subtitle}</p>
          </div>

          <button type="button" class="btn-sim" id="btn-sim" ${this.isSimulating ? "disabled" : ""}>
            ${this.isSimulating ? t.btn_simulating : t.btn_sim}
          </button>
        </div>

        <!-- Flujo didáctico de 3 etapas -->
        <div class="pipeline-strip">
          <span class="pipe-step">${t.pipe_1}</span>
          <span class="pipe-arrow">⟶</span>
          <span class="pipe-step">${t.pipe_2}</span>
          <span class="pipe-arrow">⟶</span>
          <span class="pipe-step">${t.pipe_3}</span>
        </div>

        <div class="automata-grid">
          <!-- Izquierda: Editor de Topología del Modelo + Grafo SVG -->
          <div class="graph-panel">
            <div class="svg-stage">
              ${this.renderDynamicSVG()}
            </div>

            <div class="states-editor">
              <div class="states-header">
                <span>${t.states_lbl} (${this.states.length}/4)</span>
                <div class="add-state-bar">
                  ${availableTemplates
                    .map(
                      (tpl) => `
                    <button type="button" class="btn-add-state" data-add="${tpl.id}" ${this.states.length >= 4 ? "disabled" : ""}>
                      + ${isEn ? tpl.labelEn : tpl.labelEs}
                    </button>
                  `
                    )
                    .join("")}
                </div>
              </div>

              <div class="state-pill-list">
                ${this.states
                  .map(
                    (st, idx) => `
                  <div class="state-item">
                    <div class="state-info">
                      <span class="state-idx">q${idx + 1}</span>
                      <span class="state-name">${st.id}</span>
                      <span class="state-cond">(${st.field} ${st.op})</span>
                    </div>
                    <div class="state-actions">
                      <input
                        type="number"
                        class="threshold-input"
                        data-th-idx="${idx}"
                        min="${st.min}"
                        max="${st.max}"
                        step="${st.step}"
                        value="${st.threshold}"
                        aria-label="Umbral ${st.id}"
                      />
                      <span class="state-cond">${st.unit}</span>
                      <button
                        type="button"
                        class="btn-del-state"
                        data-del-idx="${idx}"
                        ${this.states.length <= 1 ? "disabled" : ""}
                        title="Eliminar estado"
                      >✕</button>
                    </div>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </div>

            <!-- Vector de Entrada Σ -->
            <div class="stimuli-bar">
              <div class="stim-item">
                <label>${t.in_volts} <span id="lbl-volts">${this.inputs.volts.toFixed(1)}</span></label>
                <input type="range" id="in-volts" min="0.2" max="6.0" step="0.2" value="${this.inputs.volts}" />
              </div>
              <div class="stim-item">
                <label>${t.in_noise} <span id="lbl-noise">${this.inputs.noise}%</span></label>
                <input type="range" id="in-noise" min="0" max="30" step="1" value="${this.inputs.noise}" />
              </div>
              <div class="stim-item">
                <label>${t.in_delta} <span id="lbl-delta">${this.inputs.delta.toFixed(1)}</span></label>
                <input type="range" id="in-delta" min="0.1" max="2.0" step="0.1" value="${this.inputs.delta}" />
              </div>
            </div>
          </div>

          <!-- Derecha: AST (IR) y Código Sintetizado -->
          <div class="code-panel">
            <div class="code-toolbar">
              <div class="lang-tabs">
                <button type="button" class="lang-tab ir-tab ${this.viewTab === "ast" ? "active" : ""}" data-tab="ast">AST (IR)</button>
                <button type="button" class="lang-tab ${this.viewTab === "csharp" ? "active" : ""}" data-tab="csharp">C# .NET</button>
                <button type="button" class="lang-tab ${this.viewTab === "typescript" ? "active" : ""}" data-tab="typescript">TypeScript</button>
                <button type="button" class="lang-tab ${this.viewTab === "python" ? "active" : ""}" data-tab="python">Python</button>
              </div>
              <button type="button" class="btn-copy" id="btn-copy">${t.btn_copy}</button>
            </div>

            <pre class="code-viewport"><code>${codeLines
              .map(
                (l) =>
                  `<span class="code-line ${l.hl ? "highlight" : ""}">${this.highlightSyntax(l.text) || " "}</span>`
              )
              .join("")}</code></pre>

            <div class="sim-console">
              <span class="${this.outcome === "COMMIT" ? "status-ok" : this.outcome === "FAULT" ? "status-err" : ""}">
                ${this.statusMessage}
              </span>
              <span>|Q| = ${this.states.length + 2}</span>
            </div>
          </div>
        </div>
      </article>
    `;

    this.bindEvents(codeLines);
  }

  bindEvents(codeLines) {
    this.shadowRoot.getElementById("btn-sim")?.addEventListener("click", () => {
      this.runSimulation();
    });

    this.shadowRoot.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => this.addState(btn.dataset.add));
    });

    this.shadowRoot.querySelectorAll("[data-del-idx]").forEach((btn) => {
      btn.addEventListener("click", () => this.removeState(Number(btn.dataset.delIdx)));
    });

    this.shadowRoot.querySelectorAll("[data-th-idx]").forEach((inp) => {
      inp.addEventListener("change", (e) => {
        const idx = Number(e.target.dataset.thIdx);
        const val = Number(e.target.value);
        if (!Number.isNaN(val) && this.states[idx]) {
          this.states[idx].threshold = val;
          this.outcome = null;
          this.renderUI();
        }
      });
    });

    this.shadowRoot.querySelectorAll(".lang-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        this.viewTab = tab.dataset.tab;
        this.playTone(580, "sine", 0.08);
        this.renderUI();
      });
    });

    this.shadowRoot.getElementById("in-volts")?.addEventListener("input", (e) => {
      this.inputs.volts = Number(e.target.value);
      const lbl = this.shadowRoot.getElementById("lbl-volts");
      if (lbl) lbl.textContent = this.inputs.volts.toFixed(1);
    });

    this.shadowRoot.getElementById("in-noise")?.addEventListener("input", (e) => {
      this.inputs.noise = Number(e.target.value);
      const lbl = this.shadowRoot.getElementById("lbl-noise");
      if (lbl) lbl.textContent = `${this.inputs.noise}%`;
    });

    this.shadowRoot.getElementById("in-delta")?.addEventListener("input", (e) => {
      this.inputs.delta = Number(e.target.value);
      const lbl = this.shadowRoot.getElementById("lbl-delta");
      if (lbl) lbl.textContent = this.inputs.delta.toFixed(1);
    });

    this.shadowRoot.getElementById("btn-copy")?.addEventListener("click", (e) => {
      const raw = codeLines.map((l) => l.text).join("\n");
      navigator.clipboard?.writeText(raw).then(() => {
        const t = this.translations[this.getLang()];
        e.target.textContent = t.btn_copied;
        setTimeout(() => {
          e.target.textContent = t.btn_copy;
        }, 1400);
      });
    });
  }
}

customElements.define("automata-codegen", AutomataCodegen);
