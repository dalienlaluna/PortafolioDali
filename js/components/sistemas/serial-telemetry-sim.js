import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";

// Audio procedural ligero: motor proporcional a RPM + pitidos de protocolo
const BenchAudio = (() => {
  let ctx = null;
  let osc = null;
  let filter = null;
  let gain = null;

  const isMuted = () =>
    localStorage.getItem("portfolio:muted") === "true" ||
    document.body.dataset.muted === "true";

  const ensureCtx = () => {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };

  return {
    setEngine(running, rpm) {
      if (!running || isMuted()) {
        if (gain && ctx) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
        return;
      }
      const audio = ensureCtx();
      if (!audio) return;

      if (!osc) {
        osc = audio.createOscillator();
        filter = audio.createBiquadFilter();
        gain = audio.createGain();

        osc.type = "sawtooth";
        filter.type = "lowpass";
        gain.gain.setValueAtTime(0, audio.currentTime);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audio.destination);
        osc.start();
      }

      gain.gain.setTargetAtTime(0.022, audio.currentTime, 0.08);
      osc.frequency.setTargetAtTime(Math.max(22, rpm / 30), audio.currentTime, 0.08);
      filter.frequency.setTargetAtTime(100 + (rpm / 4500) * 280, audio.currentTime, 0.08);
    },

    beep(freq = 880, duration = 0.09, type = "sine") {
      if (isMuted()) return;
      const audio = ensureCtx();
      if (!audio) return;

      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, audio.currentTime);

      g.gain.setValueAtTime(0.035, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);

      o.connect(g);
      g.connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + duration + 0.01);
    },

    stopAll() {
      if (osc) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {}
        osc = null;
        filter = null;
        gain = null;
      }
    }
  };
})();

class SerialTelemetrySim extends BaseSectionComponent {
  constructor() {
    super();
    // Estado físico de instrumentos
    this.engineOn = false;
    this.obdConnected = false;
    this.probeInserted = false;

    // Variables dinámicas de medición
    this.throttle = 0; // 0 a 100%
    this.rpm = 0;
    this.co = 0.0;
    this.hc = 0;
    this.nox = 0;

    // Progreso de la prueba de 10 segundos a 2500 RPM
    this.holdSeconds = 0;
    this.holdCompleted = false;
    this.idleAfterHold = false;
    this.autoRunning = false;

    // Historial para la gráfica en vivo (60 muestras)
    this.history = Array.from({ length: 60 }, () => ({
      rpm: 0,
      co: 0,
      hc: 0,
      nox: 0
    }));

    this.loopId = null;
  }

  get cssPath() {
    return "./css/components/sistemas/serial-telemetry-sim.css";
  }

  get translations() {
    return {
      es: {
        badge: "TELEMETRÍA & PROTOCOLOS // OBD-II + BANCO DE GASES RS-232",
        title: "Simulador de Prueba Dinámica de Verificación Vehicular",
        subtitle:
          "Opera manualmente los interruptores e intenta mantener 2,500 RPM por 10 segundos, o ejecuta el protocolo automático para observar la captura de gases y tramas.",
        btn_auto: "▶ Ejecutar Protocolo Automático",
        btn_running: "⏳ Ejecutando Protocolo...",
        btn_reset: "Reiniciar Banco",
        inst_engine: "1. Ignición Motor",
        inst_obd: "2. Conector OBD-II",
        inst_probe: "3. Sonda Escape",
        inst_ecu: "4. Enlace Serial/CAN",
        st_on: "ENCENDIDO",
        st_off: "APAGADO",
        st_conn: "CONECTADO",
        st_disc: "DESCONECTADO",
        st_in: "INSERTADA",
        st_out: "FUERA DE ESCAPE",
        st_sync: "TRANSMITIENDO",
        st_wait: "EN ESPERA",
        proto_header: "Secuencia del Protocolo de Medición",
        step1: "Encender motor del vehículo",
        step2: "Conectar interfaz OBD-II (ISO 15765)",
        step3: "Insertar sonda analizadora en escape",
        step4: "Acelerar y mantener 2,500 RPM (10 s)",
        step5: "Soltar acelerador y estabilizar ralentí",
        step6: "Evaluación y dictamen de emisiones",
        eval_pending:
          "Completa los pasos del protocolo (o pulsa Ejecutar Automático) para capturar la curva de emisiones y emitir dictamen.",
        eval_pass:
          "✓ PRUEBA APROBADA (HOLOGRAMA 0): Promedio en crucero estable (CO: 0.14%, HC: 22 ppm, NOx: 118 ppm) dentro de norma."
      },
      en: {
        badge: "TELEMETRY & PROTOCOLS // OBD-II + RS-232 GAS BENCH",
        title: "Vehicle Emissions Testing & Telemetry Bench Simulator",
        subtitle:
          "Toggle the hardware switches manually and try holding 2,500 RPM for 10 seconds, or run the automated protocol to watch live gas curves and bus frames.",
        btn_auto: "▶ Run Automated Protocol",
        btn_running: "⏳ Running Protocol...",
        btn_reset: "Reset Bench",
        inst_engine: "1. Engine Ignition",
        inst_obd: "2. OBD-II Link",
        inst_probe: "3. Exhaust Probe",
        inst_ecu: "4. Serial/CAN Bus",
        st_on: "RUNNING",
        st_off: "OFF",
        st_conn: "CONNECTED",
        st_disc: "UNPLUGGED",
        st_in: "INSERTED",
        st_out: "REMOVED",
        st_sync: "STREAMING",
        st_wait: "IDLE",
        proto_header: "Measurement Protocol Sequence",
        step1: "Start vehicle engine",
        step2: "Connect OBD-II interface (ISO 15765)",
        step3: "Insert gas analyzer probe into tailpipe",
        step4: "Accelerate & hold 2,500 RPM (10 sec)",
        step5: "Release throttle & return to idle",
        step6: "Emissions evaluation & verdict",
        eval_pending:
          "Complete the protocol steps (or click Run Automated Protocol) to record the emissions curve and compute the final verdict.",
        eval_pass:
          "✓ TEST PASSED: Cruise averages (CO: 0.14%, HC: 22 ppm, NOx: 118 ppm) verified within regulatory limits."
      }
    };
  }

  template() {
    return `<div id="telemetry-root"></div>`;
  }

  onReady() {
    this.renderUI();
    this.startSamplingLoop();
    window.addEventListener("portfolio:lang-change", () => this.renderUI());
  }

  disconnectedCallback() {
    if (this.loopId) clearInterval(this.loopId);
    BenchAudio.stopAll();
  }

  startSamplingLoop() {
    if (this.loopId) clearInterval(this.loopId);

    // Muestreo continuo a 5 Hz (cada 200 ms, igual que un banco real)
    this.loopId = setInterval(() => {
      // 1. Cálculo físico de RPM
      if (!this.engineOn) {
        this.rpm = Math.max(0, Math.round(this.rpm * 0.7));
      } else {
        const targetRpm = 800 + (this.throttle / 100) * 3700;
        const jitter = Math.random() * 26 - 13;
        this.rpm = Math.round(this.rpm + (targetRpm - this.rpm) * 0.3 + jitter);
      }

      // 2. Cálculo de gases (solo si el motor está encendido y la sonda está en el escape)
      if (this.engineOn && this.probeInserted) {
        const load = this.rpm / 4500;
        this.co = +(0.05 + load * 0.19 + Math.random() * 0.015).toFixed(2);
        this.hc = Math.round(10 + load * 28 + Math.random() * 3);
        this.nox = Math.round(32 + load * 175 + Math.random() * 7);
      } else {
        // Aire ambiente (0 emisiones)
        this.co = +(this.co * 0.6).toFixed(2);
        this.hc = Math.round(this.hc * 0.6);
        this.nox = Math.round(this.nox * 0.6);
      }

      // 3. Evaluación de la ventana de 2,500 RPM (±250 RPM) durante 10 segundos
      const inTargetWindow =
        this.engineOn &&
        this.obdConnected &&
        this.probeInserted &&
        this.rpm >= 2250 &&
        this.rpm <= 2750;

      if (inTargetWindow && !this.holdCompleted) {
        this.holdSeconds = Math.min(10, +(this.holdSeconds + 0.2).toFixed(1));
        if (Math.abs(this.holdSeconds - Math.round(this.holdSeconds)) < 0.05) {
          BenchAudio.beep(740, 0.05, "sine");
        }
        if (this.holdSeconds >= 10) {
          this.holdCompleted = true;
          BenchAudio.beep(1046.5, 0.22, "triangle");
        }
      }

      // 4. Detección de desaceleración a ralentí tras completar los 10 segundos
      if (this.holdCompleted && this.engineOn && this.rpm < 1100 && !this.idleAfterHold) {
        this.idleAfterHold = true;
        BenchAudio.beep(1318.5, 0.28, "triangle");
        this.renderUI();
      }

      // 5. Actualizar historial de la gráfica
      this.history.push({
        rpm: this.obdConnected ? this.rpm : 0,
        co: this.co,
        hc: this.hc,
        nox: this.nox
      });
      if (this.history.length > 60) this.history.shift();

      BenchAudio.setEngine(this.engineOn, this.rpm);
      this.updateLiveGraphics();
    }, 200);
  }

  getStepStates() {
    const s1 = this.engineOn;
    const s2 = s1 && this.obdConnected;
    const s3 = s2 && this.probeInserted;
    const s4 = s3 && this.holdCompleted;
    const s5 = s4 && this.idleAfterHold;
    const s6 = s5;
    return [s1, s2, s3, s4, s5, s6];
  }

  drawChart() {
    const canvas = this.shadowRoot.getElementById("gas-canvas");
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    // Rejilla de osciloscopio
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      const y = (h / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Banda verde objetivo de 2,500 RPM (sobre escala de 4,500 RPM)
    const targetY = h - (2500 / 4500) * (h - 20) - 10;
    ctx.strokeStyle = "rgba(16, 185, 129, 0.35)";
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, targetY);
    ctx.lineTo(w, targetY);
    ctx.stroke();
    ctx.setLineDash([]);

    const drawSeries = (selector, maxVal, color, lineWidth = 2) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      this.history.forEach((pt, idx) => {
        const x = (idx / (this.history.length - 1)) * w;
        const norm = Math.min(1, Math.max(0, selector(pt) / maxVal));
        const y = h - norm * (h - 20) - 10;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    // Curvas: RPM (Azul), NOx (Naranja), HC (Morado), CO (Verde)
    drawSeries((p) => p.rpm, 4500, "#38bdf8", 2.4);
    drawSeries((p) => p.nox, 250, "#fb923c", 1.8);
    drawSeries((p) => p.hc, 50, "#c084fc", 1.8);
    drawSeries((p) => p.co, 0.35, "#34d399", 1.8);
  }

  updateLiveGraphics() {
    this.drawChart();

    const root = this.shadowRoot;
    const rpmLabel = root.getElementById("rpm-live");
    if (rpmLabel) {
      const shownRpm = this.obdConnected ? this.rpm : 0;
      rpmLabel.textContent = `${shownRpm} RPM`;
      rpmLabel.classList.toggle("in-zone", shownRpm >= 2250 && shownRpm <= 2750);
    }

    const hud = root.getElementById("hold-hud");
    if (hud) {
      const inZone =
        this.engineOn &&
        this.obdConnected &&
        this.probeInserted &&
        this.rpm >= 2250 &&
        this.rpm <= 2750;
      hud.classList.toggle("target-zone", inZone || this.holdCompleted);
      hud.textContent = this.holdCompleted
        ? `2500 RPM: 10.0s / 10.0s [OK]`
        : `2500 RPM: ${this.holdSeconds.toFixed(1)}s / 10.0s`;
    }

    const legVals = root.getElementById("live-gas-values");
    if (legVals) {
      legVals.textContent = `CO:${this.co.toFixed(2)}% | HC:${this.hc}ppm | NOx:${this.nox}ppm`;
    }

    const busEl = root.getElementById("bus-frame");
    if (busEl) {
      const rawRpm = (this.obdConnected ? this.rpm : 0) * 4;
      const bA = ((rawRpm >> 8) & 0xff).toString(16).toUpperCase().padStart(2, "0");
      const bB = (rawRpm & 0xff).toString(16).toUpperCase().padStart(2, "0");
      const obdPart = this.obdConnected ? `7E8 04 41 0C ${bA} ${bB}` : "OBD: NO_LINK";
      const rsPart = this.probeInserted
        ? `RS232<CO:${this.co.toFixed(2)},HC:${this.hc},NOx:${this.nox}>`
        : "PROBE: OUT";
      busEl.textContent = `[CAN] ${obdPart}  ||  ${rsPart}`;
    }

    // Actualiza visualmente los pasos del checklist sin destruir el slider
    const states = this.getStepStates();
    const firstPending = states.indexOf(false);
    root.querySelectorAll(".step-item").forEach((li, idx) => {
      const done = states[idx];
      li.classList.toggle("done", done);
      li.classList.toggle("active", !done && idx === firstPending);
      const icon = li.querySelector(".step-icon");
      if (icon) icon.textContent = done ? "✓" : String(idx + 1);
    });
  }

  renderUI() {
    const root = this.shadowRoot.getElementById("telemetry-root");
    if (!root) return;

    const lang = document.documentElement.lang?.startsWith("en") ? "en" : "es";
    const t = this.translations[lang];
    const states = this.getStepStates();
    const firstPending = states.indexOf(false);
    const allDone = states.every(Boolean);

    const stepsText = [t.step1, t.step2, t.step3, t.step4, t.step5, t.step6];

    root.innerHTML = `
      <article class="sim-card">
        <div class="sim-topbar">
          <div class="sim-title-group">
            <span class="hw-badge">● ${t.badge}</span>
            <h3>${t.title}</h3>
            <p>${t.subtitle}</p>
          </div>

          <div class="sim-actions">
            <button type="button" class="btn-auto" id="btn-auto" ${this.autoRunning ? "disabled" : ""}>
              ${this.autoRunning ? t.btn_running : t.btn_auto}
            </button>
            <button type="button" class="btn-reset" id="btn-reset">${t.btn_reset}</button>
          </div>
        </div>

        <!-- Rack de Instrumentos Físicos (Labels interactivos de estado) -->
        <div class="instruments-rack">
          <button type="button" class="inst-switch ${this.engineOn ? "on" : ""}" id="sw-engine">
            <div class="inst-info">
              <span class="inst-title">${t.inst_engine}</span>
              <span class="inst-state">${this.engineOn ? t.st_on : t.st_off}</span>
            </div>
            <span class="inst-led"></span>
          </button>

          <button type="button" class="inst-switch ${this.obdConnected ? "on" : ""}" id="sw-obd">
            <div class="inst-info">
              <span class="inst-title">${t.inst_obd}</span>
              <span class="inst-state">${this.obdConnected ? t.st_conn : t.st_disc}</span>
            </div>
            <span class="inst-led"></span>
          </button>

          <button type="button" class="inst-switch ${this.probeInserted ? "on" : ""}" id="sw-probe">
            <div class="inst-info">
              <span class="inst-title">${t.inst_probe}</span>
              <span class="inst-state">${this.probeInserted ? t.st_in : t.st_out}</span>
            </div>
            <span class="inst-led"></span>
          </button>

          <div class="inst-switch ${this.obdConnected && this.probeInserted ? "on" : ""}" style="cursor: default;">
            <div class="inst-info">
              <span class="inst-title">${t.inst_ecu}</span>
              <span class="inst-state">${this.obdConnected && this.probeInserted ? t.st_sync : t.st_wait}</span>
            </div>
            <span class="inst-led"></span>
          </div>
        </div>

        <div class="telemetry-workspace">
          <!-- Izquierda: Gráfica de Gases & Pedal -->
          <div class="chart-panel">
            <div class="chart-legend">
              <div class="legend-items">
                <span class="leg-tag"><i class="leg-dot" style="background:#38bdf8"></i>RPM</span>
                <span class="leg-tag"><i class="leg-dot" style="background:#34d399"></i>CO</span>
                <span class="leg-tag"><i class="leg-dot" style="background:#c084fc"></i>HC</span>
                <span class="leg-tag"><i class="leg-dot" style="background:#fb923c"></i>NOx</span>
              </div>
              <span id="live-gas-values" style="color:#94a3b8;">CO:0.00% | HC:0ppm | NOx:0ppm</span>
            </div>

            <div class="canvas-wrap">
              <canvas id="gas-canvas"></canvas>
              <div class="hold-hud" id="hold-hud">2500 RPM: 0.0s / 10.0s</div>
            </div>

            <div class="pedal-control">
              <div class="pedal-top">
                <span>Pedal Acelerador (Zona verde = 2,500 RPM)</span>
                <span class="rpm-readout" id="rpm-live">${this.obdConnected ? this.rpm : 0} RPM</span>
              </div>
              <div class="slider-wrapper">
                <div class="target-marker" title="Zona objetivo: 2,500 RPM"></div>
                <input
                  type="range"
                  class="pedal-slider"
                  id="pedal-slider"
                  min="0"
                  max="100"
                  value="${this.throttle}"
                  ${this.autoRunning ? "disabled" : ""}
                />
              </div>
            </div>
          </div>

          <!-- Derecha: Protocolo Paso a Paso + Trama + Dictamen -->
          <div class="protocol-panel">
            <div>
              <h4 class="protocol-title">${t.proto_header}</h4>
              <ul class="steps-list">
                ${stepsText
                  .map((label, idx) => {
                    const done = states[idx];
                    const active = !done && idx === firstPending;
                    return `
                      <li class="step-item ${done ? "done" : ""} ${active ? "active" : ""}">
                        <span class="step-icon">${done ? "✓" : idx + 1}</span>
                        <span>${label}</span>
                      </li>
                    `;
                  })
                  .join("")}
              </ul>
            </div>

            <div class="live-bus-line" id="bus-frame">[CAN] OBD: NO_LINK  ||  PROBE: OUT</div>

            <div class="eval-box ${allDone ? "pass" : ""}">
              ${allDone ? t.eval_pass : t.eval_pending}
            </div>
          </div>
        </div>
      </article>
    `;

    this.bindEvents();
    this.updateLiveGraphics();
  }

  bindEvents() {
    const toggleSwitch = (prop) => {
      if (this.autoRunning) return;
      this[prop] = !this[prop];
      BenchAudio.beep(this[prop] ? 620 : 340, 0.07, "sine");
      if (prop === "engineOn" && !this.engineOn) {
        this.throttle = 0;
      }
      this.renderUI();
    };

    this.shadowRoot.getElementById("sw-engine")?.addEventListener("click", () => toggleSwitch("engineOn"));
    this.shadowRoot.getElementById("sw-obd")?.addEventListener("click", () => toggleSwitch("obdConnected"));
    this.shadowRoot.getElementById("sw-probe")?.addEventListener("click", () => toggleSwitch("probeInserted"));

    const slider = this.shadowRoot.getElementById("pedal-slider");
    if (slider) {
      slider.addEventListener("input", (e) => {
        if (this.autoRunning) return;
        this.throttle = Number(e.target.value);
        // Si el usuario pisa el acelerador con el motor apagado, lo enciende automáticamente para facilitar la prueba
        if (!this.engineOn && this.throttle > 0) {
          this.engineOn = true;
          this.renderUI();
        }
      });
    }

    this.shadowRoot.getElementById("btn-auto")?.addEventListener("click", () => this.runAutomatedProtocol());
    this.shadowRoot.getElementById("btn-reset")?.addEventListener("click", () => this.resetBench());
  }

  resetBench() {
    this.autoRunning = false;
    this.engineOn = false;
    this.obdConnected = false;
    this.probeInserted = false;
    this.throttle = 0;
    this.rpm = 0;
    this.holdSeconds = 0;
    this.holdCompleted = false;
    this.idleAfterHold = false;
    BenchAudio.beep(300, 0.08, "sine");
    this.renderUI();
  }

  async runAutomatedProtocol() {
    if (this.autoRunning) return;
    this.resetBench();
    this.autoRunning = true;
    this.renderUI();

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    // Paso 1: Encender auto
    await wait(500);
    this.engineOn = true;
    BenchAudio.beep(520, 0.08);
    this.renderUI();

    // Paso 2: Conectar OBD-II
    await wait(700);
    this.obdConnected = true;
    BenchAudio.beep(640, 0.08);
    this.renderUI();

    // Paso 3: Conectar sonda de gases
    await wait(700);
    this.probeInserted = true;
    BenchAudio.beep(760, 0.08);
    this.renderUI();

    // Paso 4: Acelerar a 2,500 RPM (throttle ~ 46%) y esperar los 10 segundos
    await wait(600);
    this.throttle = 46;
    const slider = this.shadowRoot.getElementById("pedal-slider");
    if (slider) slider.value = "46";

    // Espera hasta que el loop de muestreo complete los 10.0 segundos
    while (!this.holdCompleted && this.autoRunning) {
      await wait(250);
    }

    // Paso 5: Soltar el acelerador a ralentí
    if (this.autoRunning) {
      this.throttle = 0;
      const sl = this.shadowRoot.getElementById("pedal-slider");
      if (sl) sl.value = "0";
      await wait(1400);
    }

    // Paso 6: Evaluación completada
    this.autoRunning = false;
    this.engineOn = false;
    this.renderUI();
  }
}

customElements.define("serial-telemetry-sim", SerialTelemetrySim);
