import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";
import { SetNightRunner } from "./scenes/set-night-runner.js";
import { SetBackVista } from "./scenes/set-back-vista.js";
import { SetMoonSurf } from "./scenes/set-moon-surf.js";
import { SetOrbitalLeap } from "./scenes/set-orbital-leap.js";

class SecRinconCreativo extends BaseSectionComponent {
  constructor() {
    super();

    // Catálogo de Sets disponibles
    this.sceneMap = {
      "night-runner": SetNightRunner,
      "back-vista": SetBackVista,
      "moon-surf": SetMoonSurf,
      "orbital-leap": SetOrbitalLeap
    };

    // =========================================================
    // GUION / TIMELINE DEL VIDEOCLIP (segundos de la canción)
    // Ajusta start y end según las secciones reales de tu tema
    // =========================================================
    this.timeline = [
      { sceneId: "night-runner", start: 0, end: 12, label: "Intro / Verso 1" },
      { sceneId: "back-vista",   start: 12, end: 27.5, label: "Precoro / Puente" },
      { sceneId: "night-runner", start: 27.5, end: 39, label: "Verso 2" },
      { sceneId: "back-vista",   start: 39, end: 54, label: "Precoro / Puente" },
      { sceneId: "moon-surf",   start: 54, end: 66.1, label: "Coro 1 / Coro 1" },
      { sceneId: "orbital-leap",   start: 66.1, end: 78, label: "Coro 1 / Coro 1" }
      
    ];

    this.directorMode = "auto"; // "auto" | "night-runner" | "back-vista"
    this.activeScene = null;
    this.activeSceneId = null;
    this.showRigGuides = false;

    // Estado de Audio y Web Audio API
    this.audioCtx = null;
    this.analyser = null;
    this.freqData = null;
    this.sourceConnected = false;
    this.prevBass = 0;
    this.beatDecay = 0;

    // Loop de animación
    this.rafId = null;
    this.lastFrameTime = 0;

    // Pista por defecto (cámbiala por la ruta real de tu canción)
    this.defaultTrack = "./assets/audio/luna-rota.mp3";
  }

  connectedCallback() {
    if (super.connectedCallback) super.connectedCallback();
    if (!this.shadowRoot.querySelector(".clip-shell")) {
      this.shadowRoot.innerHTML = this.template();
    }

    this.elStage = this.shadowRoot.querySelector("#rc-stage");
    this.elCurtain = this.shadowRoot.querySelector("#rc-curtain");
    this.elSceneTitle = this.shadowRoot.querySelector("#rc-scene-title");
    this.elPlayBtn = this.shadowRoot.querySelector("#rc-play-btn");
    this.elSeek = this.shadowRoot.querySelector("#rc-seek");
    this.elTime = this.shadowRoot.querySelector("#rc-time");
    this.elGuidesBtn = this.shadowRoot.querySelector("#rc-guides-btn");
    this.elFile = this.shadowRoot.querySelector("#rc-file");
    this.audioEl = this.shadowRoot.querySelector("#rc-audio");
    const volSlider = this.shadowRoot.querySelector("#rc-volume");
    volSlider?.addEventListener("input", (e) => {
      if (this.audioEl) {
        this.audioEl.volume = parseFloat(e.target.value);
      }
    });
    this.modeButtons = Array.from(this.shadowRoot.querySelectorAll("[data-mode]"));

    this.bindEvents();
    this.switchScene("night-runner");
    this.startLoop();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.activeScene) this.activeScene.unmount();
    if (this.audioCtx && this.audioCtx.state !== "closed") {
      this.audioCtx.close().catch(() => {});
    }
  }

  get cssPath() {
    return "./css/components/arte/sec-rincon-creativo.css";
  }
   template() {
    const cssUrl = new URL("../../../css/components/arte/sec-rincon-creativo.css", import.meta.url).href;
    return `
      <link rel="stylesheet" href="${cssUrl}" />
      <div class="clip-shell">
        <div class="director-bar">
          <div class="scene-badge">
            <span class="live-dot"></span>
            <span id="rc-scene-title">Set 01 · Carrera Nocturna</span>
          </div>

          <div class="director-controls">
            <button class="chip-btn is-active" data-mode="auto">🎬 Auto (Video)</button>
            <button class="chip-btn" data-mode="night-runner">Set 01 · Carrera</button>
            <button class="chip-btn" data-mode="back-vista">Set 02 · Mirador 3/4</button>
            <button class="chip-btn" data-mode="moon-surf">Set 03 · Aurora</button>
            <button class="chip-btn" data-mode="orbital-leap">Set 04 · Salto Orbital</button>
            <button class="chip-btn" id="rc-guides-btn">🎯 Guías de Rig</button>
          </div>
        </div>

        <div class="stage-viewport" id="rc-stage">
          <div class="scene-curtain" id="rc-curtain"></div>
        </div>

        <div class="player-bar">
          <button class="play-btn" id="rc-play-btn">▶ Reproducir</button>

          <div class="timeline-wrap">
            <input type="range" class="seek-slider" id="rc-seek" min="0" max="100" step="0.1" value="0" />
            <span class="time-label" id="rc-time">0:00 / 0:00</span>
          </div>
          <input type="range" id="rc-volume" min="0" max="1" step="0.05" value="0.75">
          <label class="upload-label">
            🎵 Subir audio
            <input type="file" class="upload-input" id="rc-file" accept="audio/*" />
          </label>
        </div>

        <audio id="rc-audio" preload="none" crossorigin="anonymous" src="${this.defaultTrack}"></audio>
      </div>
    `;
  }

  bindEvents() {
    // Botones de modo Director (Auto / Set 01 / Set 02)
    this.modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.mode;
        this.directorMode = mode;
        this.modeButtons.forEach((b) => b.classList.toggle("is-active", b === btn));

        if (mode !== "auto") {
          this.switchScene(mode);
        } else {
          this.evaluateTimeline(this.audioEl.currentTime || 0);
        }
      });
    });

    // Botón de Guías de Rig
    this.elGuidesBtn.addEventListener("click", () => {
      this.showRigGuides = !this.showRigGuides;
      this.elGuidesBtn.classList.toggle("is-guides-active", this.showRigGuides);
      if (this.activeScene && typeof this.activeScene.setRigGuides === "function") {
        this.activeScene.setRigGuides(this.showRigGuides);
      }
    });

    // Play / Pause
    this.elPlayBtn.addEventListener("click", async () => {
      this.initAudioGraph();
      if (this.audioCtx && this.audioCtx.state === "suspended") {
        await this.audioCtx.resume();
      }

      if (this.audioEl.paused) {
        this.audioEl.play().catch(() => {});
      } else {
        this.audioEl.pause();
      }
    });

    this.audioEl.addEventListener("play", () => {
      this.elPlayBtn.textContent = "⏸ Pausar";
    });

    this.audioEl.addEventListener("pause", () => {
      this.elPlayBtn.textContent = "▶ Reproducir";
    });

    this.audioEl.addEventListener("ended", () => {
      this.elPlayBtn.textContent = "▶ Reproducir";
      if (this.directorMode === "auto") {
        this.switchScene(this.timeline[0].sceneId);
      }
    });

    // Barra de progreso / Scrubbing
    this.elSeek.addEventListener("input", () => {
      if (Number.isFinite(this.audioEl.duration)) {
        const targetTime = (Number(this.elSeek.value) / 100) * this.audioEl.duration;
        this.audioEl.currentTime = targetTime;
        if (this.directorMode === "auto") {
          this.evaluateTimeline(targetTime);
        }
      }
    });

    // Subir archivo de audio propio
    this.elFile.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      this.audioEl.src = url;
      this.initAudioGraph();
      this.audioEl.play().catch(() => {});
    });
  }

  initAudioGraph() {
    if (this.sourceConnected) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.audioCtx = new AudioContextClass();
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;

    const source = this.audioCtx.createMediaElementSource(this.audioEl);
    source.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);

    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    this.sourceConnected = true;
  }

  // Evalúa qué Set corresponde al segundo actual de la canción
  evaluateTimeline(currentTime) {
    if (this.directorMode !== "auto") return;
    
    const slot =
      this.timeline.find((item) => currentTime >= item.start && currentTime < item.end) ||
      this.timeline[this.timeline.length - 1];

    if (slot && slot.sceneId !== this.activeSceneId) {
      this.switchScene(slot.sceneId, slot.label);
    }
    console.log(`Evaluating timeline at ${currentTime.toFixed(2)}s: switching to scene "${slot.sceneId}" (${slot.label})`);
  }

  //Agregar función para cambiar de escena, con transición suave y actualización de versos
  switchScene(sceneId, sectionLabel = "") {
    const nextScene = this.sceneMap[sceneId];
    if (!nextScene || this.activeSceneId === sceneId) return;

    this.activeSceneId = sceneId;

    // Transición suave con cortinilla
    if (this.elCurtain) this.elCurtain.classList.add("is-fading");

    setTimeout(() => {
      if (this.activeScene) {
        this.activeScene.unmount();
      }

      this.activeScene = nextScene;
      this.activeScene.mount(this.elStage, {
        showRigGuides: this.showRigGuides        
      });

      const lang = document.documentElement.lang === "en" ? "en" : "es";
      const baseName = nextScene.name[lang] || nextScene.name.es;
      if (this.elSceneTitle) {
        this.elSceneTitle.textContent = sectionLabel ? `${baseName} · ${sectionLabel}` : baseName;
      }

      if (this.elCurtain) this.elCurtain.classList.remove("is-fading");
    }, 180);
  }

  getAudioMetrics() {
    const isPlaying = this.audioEl && !this.audioEl.paused && !this.audioEl.ended;

    if (!isPlaying || !this.analyser || !this.freqData) {
      return { bass: 0, mid: 0, high: 0, beat: 0, energy: 0, isPlaying: false };
    }

    this.analyser.getByteFrequencyData(this.freqData);
    const len = this.freqData.length;

    const avgRange = (startRatio, endRatio) => {
      const start = Math.floor(len * startRatio);
      const end = Math.max(start + 1, Math.floor(len * endRatio));
      let sum = 0;
      for (let i = start; i < end; i++) sum += this.freqData[i];
      return sum / ((end - start) * 255);
    };

    const bass = avgRange(0.0, 0.14);
    const mid = avgRange(0.14, 0.48);
    const high = avgRange(0.48, 0.88);
    const energy = bass * 2.2 + mid * 1.3 + high * 1.5;

    // Detección de golpe (beat) por pico repentino en graves
    const deltaBass = bass - this.prevBass;
    this.prevBass = bass;
    if (deltaBass > 0.08 && bass > 0.38) {
      this.beatDecay = 1;
    } else {
      this.beatDecay *= 0.86;
    }

    return {
      bass,
      mid,
      high,
      beat: this.beatDecay,
      energy,
      isPlaying: true
    };
  }

  formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  startLoop() {
    this.lastFrameTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;

      const cur = this.audioEl ? this.audioEl.currentTime : 0;
      const dur = this.audioEl ? this.audioEl.duration : 0;

      if (Number.isFinite(dur) && dur > 0) {
        if (this.elSeek) this.elSeek.value = ((cur / dur) * 100).toFixed(2);
        if (this.elTime) this.elTime.textContent = `${this.formatTime(cur)} / ${this.formatTime(dur)}`;
      }

      if (this.directorMode === "auto" && this.audioEl && !this.audioEl.paused) {
        this.evaluateTimeline(cur);
      }

      const audioMetrics = this.getAudioMetrics();
      if (this.activeScene && typeof this.activeScene.update === "function") {
        this.activeScene.update(audioMetrics, dt);
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }
}

customElements.define("sec-rincon-creativo", SecRinconCreativo);
