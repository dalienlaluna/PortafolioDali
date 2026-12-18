import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";

// Micro-sintetizador ligero compartido (un único AudioContext perezoso)
const LayerSynth = (() => {
  let ctx = null;

  const isMuted = () =>
    localStorage.getItem("portfolio:muted") === "true" ||
    document.body.dataset.muted === "true";

  const getContext = () => {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  return {
    playLayerTone(layerIndex) {
      if (isMuted()) return;
      const audio = getContext();
      if (!audio) return;

      const freqs = [660, 580, 500, 420, 340, 260, 140];
      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.type = layerIndex >= 5 ? "sawtooth" : "sine";
      osc.frequency.setValueAtTime(freqs[layerIndex] || 320, audio.currentTime);

      gain.gain.setValueAtTime(0.04, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + 0.15);
    },

    playPatchSuccess() {
      if (isMuted()) return;
      const audio = getContext();
      if (!audio) return;

      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, i) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        const start = audio.currentTime + i * 0.065;

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.05, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25);

        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(start);
        osc.stop(start + 0.26);
      });
    }
  };
})();

class IlPatchInspector extends BaseSectionComponent {
  constructor() {
    super();
    this.activeLayer = 0;
    this.isPatched = false;
    this.isSimulating = false;
  }

  get cssPath() {
    return "./css/components/sistemas/il-patch-inspector.css";
  }

  get translations() {
    return {
      es: {
        il_title: "Visor de Rescate de Software Legacy (C# / MSIL)",
        il_subtitle:
          'Caso práctico: El servidor de sincronización cambió de dominio, pero la dirección quedó escrita "en piedra" dentro de un programa sin código fuente.',
        il_status_broken: "FALLO CRÍTICO: DOMINIO OBSOLETO",
        il_status_fixed: "RESCATADO: BINARIO PARCHADO (MSIL)",
        il_btn_rescue: "⚡ Simular Rescate",
        il_btn_rescuing: "⏳ Inspeccionando...",
        il_btn_done: "✓ Sistema Rescatado",
        il_btn_reset: "Restaurar fallo",
        il_human_badge: "¿Qué está pasando aquí? (Explicación clara)",
        il_hint_footer:
          "Haz clic en cualquiera de las 7 capas para inspeccionar desde la pantalla hasta el Kernel."
      },
      en: {
        il_title: "Legacy Software Rescue Inspector (C# / MSIL)",
        il_subtitle:
          "Case study: A sync server changed its domain, but the old URL was hardcoded inside an application whose source code was lost.",
        il_status_broken: "CRITICAL ERROR: OBSOLETE DOMAIN",
        il_status_fixed: "RESCUED: BINARY PATCHED (MSIL)",
        il_btn_rescue: "⚡ Simulate Rescue",
        il_btn_rescuing: "⏳ Inspecting...",
        il_btn_done: "✓ System Rescued",
        il_btn_reset: "Reset fault",
        il_human_badge: "What is happening here? (Plain explanation)",
        il_hint_footer:
          "Click any of the 7 layers to inspect from the user screen down to the OS Kernel."
      }
    };
  }

  getLayersData(lang = "es") {
    const es = lang === "es";
    const domain = this.isPatched
      ? '<span class="hl-ok">https://nuevodominio.gov</span>'
      : '<span class="hl-err">https://viejodominio.local</span>';

    return [
      {
        id: "ui",
        num: "01",
        name: es ? "Pantalla de la Aplicación" : "Application Screen (UI)",
        sub: "WinForms / WPF View",
        pill: "VISIBLE",
        target: false,
        artifactTitle: "TelemetriaPlantas.exe — Interfaz de Usuario",
        human: es
          ? 'Es lo único que ve el operador: presiona "Sincronizar" y aparece un error rojo. El usuario no sabe por qué falla, solo que la operación está detenida.'
          : 'This is all the operator sees: they click "Sync" and a red error pops up. The user cannot see why it fails, only that work is halted.',
        isHtml: true,
        code: this.isPatched
          ? `<div class="mock-desktop-app">
               <div class="mock-win-bar"><span>Sistema Industrial v2.4 (Sin código fuente)</span><span>— □ ×</span></div>
               <div class="mock-win-content">
                 <div>Destino activo: ${domain}</div>
                 <div class="mock-alert success"><strong>✓ 200 OK:</strong> Sincronización completada. 1,420 registros enviados correctamente.</div>
               </div>
             </div>`
          : `<div class="mock-desktop-app">
               <div class="mock-win-bar"><span>Sistema Industrial v2.4 (Sin código fuente)</span><span>— □ ×</span></div>
               <div class="mock-win-content">
                 <div>Intentando conectar a: ${domain}</div>
                 <div class="mock-alert error"><strong>✖ Error de Red:</strong> No se pudo resolver el nombre del servidor remoto.</div>
               </div>
             </div>`
      },
      {
        id: "ram",
        num: "02",
        name: es ? "Memoria RAM (Proceso)" : "Process RAM (Heap)",
        sub: "0x04A210F8 (String Object)",
        pill: es ? "EN VIVO" : "LIVE",
        target: false,
        artifactTitle: "Volcado de Memoria RAM — Proceso PID 4812",
        human: es
          ? "Mientras el programa está abierto, guarda temporalmente en la RAM los textos que va a usar. Aquí vemos que la dirección vieja ya está cargada en memoria lista para enviarse."
          : "While running, the app holds active text strings in RAM. Here we see the obsolete URL already loaded in memory ready to be used.",
        isHtml: false,
        code:
          `<span class="hl-addr">0x04A210F0</span>  00 00 00 00  48 00 00 00  <span class="hl-cm">// Header System.String (.NET)</span>\n` +
          `<span class="hl-addr">0x04A210F8</span>  21 00 00 00  <span class="hl-cm">// Longitud: 33 caracteres UTF-16</span>\n` +
          `<span class="hl-addr">0x04A210FC</span>  ${domain}`
      },
      {
        id: "env",
        num: "03",
        name: es ? "Variables y Configuración" : "Env Vars & Config Files",
        sub: "App.config / %PATH%",
        pill: es ? "SIN RASTRO" : "NOT FOUND",
        target: false,
        artifactTitle: "TelemetriaPlantas.exe.config & Variables de Entorno",
        human: es
          ? "Normalmente las direcciones se guardan en archivos de configuración para cambiarlas fácil. Al revisarlos, descubrimos que el programador original NO la puso aquí."
          : "Normally server URLs live in config files so they can be edited easily. Inspecting them reveals the original author did NOT put it here.",
        isHtml: false,
        code:
          `<span class="hl-cm">&lt;!-- Archivo de configuración revisado por soporte --&gt;</span>\n` +
          `&lt;appSettings&gt;\n` +
          `  &lt;add key="TiempoEsperaSegundos" value="30" /&gt;\n` +
          `  &lt;add key="ModoDiagnostico" value="true" /&gt;\n` +
          `  <span class="hl-cm">&lt;!-- No existe ninguna clave para la URL del servidor --&gt;</span>\n` +
          `&lt;/appSettings&gt;`
      },
      {
        id: "bin",
        num: "04",
        name: es ? "Binario Físico en Disco" : "Physical Binary on Disk",
        sub: "CoreSync.dll (PE / Hex)",
        pill: es ? "ENCONTRADO" : "FOUND",
        target: true,
        artifactTitle: "CoreSync.dll — Stream #US (User Strings en disco)",
        human: es
          ? "Abrimos el archivo compilado (.dll) que vive en el disco duro. En su interior binario encontramos el texto incrustado físicamente como bytes."
          : "We open the compiled binary (.dll) on the hard drive. Inside its raw bytes, we find the URL physically embedded in the User Strings table.",
        isHtml: false,
        code:
          `<span class="hl-addr">000018A0:</span> 00 43 68 00 74 00 74 00 70 00 73 00 3A 00 2F 00  <span class="hl-cm">| .C.h.t.t.p.s.:./.</span>\n` +
          `<span class="hl-addr">000018B0:</span> 2F 00 ${domain}\n` +
          `<span class="hl-addr">000018C0:</span> 00 00 2A 53 79 6E 63 44 61 74 61 00 00 00 00 00  <span class="hl-cm">| ..*SyncData.....</span>`
      },
      {
        id: "cs",
        num: "05",
        name: es ? "Código Original Reconstruido" : "Decompiled C# Source",
        sub: "SyncService.cs (Decompilado)",
        pill: es ? "CÓDIGO DURO" : "HARDCODED",
        target: true,
        artifactTitle: "Reconstrucción C# — Clase SyncService",
        human: es
          ? 'Traducimos el binario de vuelta a C# legible. Confirmamos el problema: la dirección estaba escrita "en código duro" (constante interna) y no tenemos el proyecto original para recompilar.'
          : "We decompile the binary back into readable C#. This confirms the root cause: the URL was hardcoded as a constant and we lack the original project to recompile.",
        isHtml: false,
        code:
          `<span class="hl-kw">public class</span> SyncService {\n` +
          `    <span class="hl-cm">// Escrito en código duro por el proveedor hace 10 años:</span>\n` +
          `    <span class="hl-kw">private const string</span> API_URL = "${domain}";\n\n` +
          `    <span class="hl-kw">public void</span> EnviarLote(byte[] payload) {\n` +
          `        <span class="hl-kw">using var</span> client = <span class="hl-kw">new</span> HttpClient();\n` +
          `        client.PostAsync(API_URL, <span class="hl-kw">new</span> ByteArrayContent(payload));\n` +
          `    }\n` +
          `}`
      },
      {
        id: "msil",
        num: "06",
        name: es ? "Lenguaje Intermedio (MSIL)" : "Intermediate Language (MSIL)",
        sub: "IL_0001: ldstr (Parche quirúrgico)",
        pill: this.isPatched ? (es ? "PARCHADO" : "PATCHED") : (es ? "OBJETIVO" : "TARGET"),
        target: true,
        artifactTitle: "Instrucciones MSIL del CLR (.NET Runtime)",
        human: es
          ? 'Aquí ocurre el rescate: C# se convierte en instrucciones MSIL. Editamos directamente la instrucción "ldstr" (cargar texto) para apuntar al nuevo dominio sin romper el resto del programa.'
          : 'Here is where the rescue happens: C# compiles to MSIL instructions. We surgically patch the "ldstr" (load string) instruction to point to the new domain without breaking the assembly.',
        isHtml: false,
        code:
          `.method <span class="hl-kw">public hidebysig</span> instance <span class="hl-kw">void</span> EnviarLote(uint8[] payload) cil managed {\n` +
          `  .maxstack 3\n` +
          `  IL_0000: nop\n` +
          `  <span class="hl-kw">IL_0001: ldstr</span>      "${domain}"\n` +
          `  IL_0006: ldarg.1\n` +
          `  IL_0007: newobj     instance void HttpClient::.ctor()\n` +
          `  IL_000C: callvirt   instance Task HttpClient::PostAsync(string, HttpContent)\n` +
          `  IL_0011: ret\n` +
          `}`
      },
      {
        id: "kernel",
        num: "07",
        name: es ? "Sistema Operativo y Kernel" : "OS & Kernel Network Stack",
        sub: "WinHTTP / tcpip.sys / DNS",
        pill: this.isPatched ? "200 OK" : "NXDOMAIN",
        target: false,
        artifactTitle: "Traza del Kernel de Windows (tcpip.sys / DNS Client)",
        human: es
          ? "Al final, toda aplicación le pide permiso al Sistema Operativo para hablar con la tarjeta de red. El Kernel recibe la petición con la nueva dirección y logra conectar con éxito."
          : "Ultimately, every app asks the OS Kernel to talk to the network card. The Kernel receives the syscall with the patched domain and establishes a valid TCP connection.",
        isHtml: false,
        code: this.isPatched
          ? `[KERNEL] Syscall NtDeviceIoControlFile -> \\Device\\Tcp\n` +
            `[DNS]    Query: ${domain} -> 187.141.42.19 (Resuelto en 11ms)\n` +
            `[TCP]    SYN -> SYN-ACK -> ACK (TLS 1.3 Handshake OK)\n` +
            `[STATUS] Paquete entregado al hardware de red sin errores.`
          : `[KERNEL] Syscall NtDeviceIoControlFile -> \\Device\\Tcp\n` +
            `[DNS]    Query: ${domain} -> <span class="hl-err">ERROR_NAME_NOT_RESOLVED (NXDOMAIN)</span>\n` +
            `[TCP]    Conexión abortada por el subsistema de red del Kernel.`
      }
    ];
  }

  template() {
    return `<div id="inspector-root"></div>`;
  }

  onReady() {
    this.renderInspector();
    window.addEventListener("portfolio:lang-change", () => this.renderInspector());
  }

  renderInspector() {
    const root = this.shadowRoot.getElementById("inspector-root");
    if (!root) return;

    const lang = document.documentElement.lang?.startsWith("en") ? "en" : "es";
    const t = this.translations[lang];
    const layers = this.getLayersData(lang);
    const current = layers[this.activeLayer] || layers[0];

    let btnText = t.il_btn_rescue;
    if (this.isSimulating) btnText = t.il_btn_rescuing;
    else if (this.isPatched) btnText = t.il_btn_done;

    root.innerHTML = `
      <article class="inspector-card ${this.isPatched ? "patched" : ""}">
        <div class="card-topbar">
          <div class="card-title-group">
            <span class="case-badge">
              <span class="status-dot"></span>
              <span>${this.isPatched ? t.il_status_fixed : t.il_status_broken}</span>
            </span>
            <h3>${t.il_title}</h3>
            <p>${t.il_subtitle}</p>
          </div>

          <div class="action-controls">
            <button type="button" class="btn-rescue" id="btn-rescue" ${this.isSimulating ? "disabled" : ""}>
              ${btnText}
            </button>
            ${this.isPatched ? `<button type="button" class="btn-reset" id="btn-reset">${t.il_btn_reset}</button>` : ""}
          </div>
        </div>

        <div class="xray-grid">
          <div class="layers-stack" role="tablist">
            ${layers
              .map(
                (layer, idx) => `
              <button
                type="button"
                class="layer-node ${idx === this.activeLayer ? "active" : ""}"
                data-idx="${idx}"
                data-target="${layer.target}"
                role="tab"
                aria-selected="${idx === this.activeLayer}"
              >
                <span class="layer-index">${layer.num}</span>
                <span class="layer-meta">
                  <span class="layer-name">${layer.name}</span>
                  <span class="layer-sub">${layer.sub}</span>
                </span>
                <span class="layer-pill">${layer.pill}</span>
              </button>
            `
              )
              .join("")}
          </div>

          <div class="detail-viewport" role="tabpanel">
            <div class="human-explanation">
              <span class="human-label">${t.il_human_badge}</span>
              <p class="human-text">${current.human}</p>
            </div>

            <div class="artifact-box">
              <div class="artifact-header">
                <span>${current.artifactTitle}</span>
                <span>CAPA ${current.num} / 07</span>
              </div>
              ${
                current.isHtml
                  ? `<div class="artifact-body">${current.code}</div>`
                  : `<pre class="artifact-body"><code>${current.code}</code></pre>`
              }
            </div>

            <div class="narrative-footer">
              
              <span>.NET CLR / MSIL</span>
            </div>
          </div>
          
        </div>
        <div class="narrative-footer">
              <span>${t.il_hint_footer}</span>
          </div>
      </article>
    `;

    this.bindEvents();
  }

  bindEvents() {
    this.shadowRoot.querySelectorAll(".layer-node").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this.isSimulating) return;
        const idx = Number(btn.dataset.idx);
        this.activeLayer = idx;
        LayerSynth.playLayerTone(idx);
        this.renderInspector();
      });
    });

    const rescueBtn = this.shadowRoot.getElementById("btn-rescue");
    if (rescueBtn) {
      rescueBtn.addEventListener("click", () => this.runRescueSequence());
    }

    const resetBtn = this.shadowRoot.getElementById("btn-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this.isPatched = false;
        this.activeLayer = 0;
        LayerSynth.playLayerTone(0);
        this.renderInspector();
      });
    }
  }

  async runRescueSequence() {
    if (this.isSimulating) return;
    if (this.isPatched) {
      this.activeLayer = 5;
      LayerSynth.playLayerTone(5);
      this.renderInspector();
      return;
    }

    this.isSimulating = true;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    for (const step of [0, 1, 2, 3, 4, 5]) {
      this.activeLayer = step;
      LayerSynth.playLayerTone(step);
      this.renderInspector();

      const node = this.shadowRoot.querySelector(`.layer-node[data-idx="${step}"]`);
      if (node) node.classList.add("scanning");
      await wait(480);
    }

    this.isPatched = true;
    LayerSynth.playPatchSuccess();
    this.renderInspector();
    await wait(900);

    this.activeLayer = 6;
    LayerSynth.playLayerTone(6);
    this.renderInspector();
    await wait(750);

    this.activeLayer = 0;
    this.isSimulating = false;
    this.renderInspector();
  }
}

customElements.define("il-patch-inspector", IlPatchInspector);
