// js/components/site-footer.js
import { BaseSectionComponent } from "../core/BaseSectionComponent.js";

const CONSOLE_EASTER_EGG = `
No encontró el huevo de pascua :c, si alguien está leyendo esto aquí tienes otro:

..................................................
..................................................
......................:-+*+-......................
................:.-@*:::::----+%@::...............
................#:::::::::::------#%:.............
..............*-:::::::::::::-------=@.:..........
...........:+=--::::::::::::::--------*#..........
...........#=---:::::::::#...%--------==@.........
.........:++----::::::::%.....*--------=+@.:......
.......::++=-----::::::=:......-+-------++@.......
.......:+==--=*...@-::%:..*.%....@----%-%==@......
.......*+++-%.............-%.......-=....:.:#::...
......%+=+=*....::@.........................%::...
....:=*++#.......-==:...........--#-.........@....
.....+:....................-......@-%.......:#:...
....=:::.................*:#............+#:..:*...
....%:::......@*@%......@%.............+=%....@:..
...:=:::#=:....:*%-............=+......%#....=@.:.
...--:::%=@....................%:+...:....-%=:%...
...=:::.:-@.........@===%.......:.....+#-:::%=%...
...+*%-.:....:::......:.:......:*#-:::::=#=++#@...
...==-----::::------::::::::::::::::*%+==++%::@...
..:-*+++%#+::::::::::::::::::-*%*+++=+++*+:::-%...
..:.@%++++++==++++++++++==+=++===+++=#+:::::-*-...
....%---+%++++++++++++++++++++==+%+::::::::--@....
....:@---:---:+@%*+====++*%%+::::::::::::---@:....
....:#+----------::::::::::::::::::::::----+#.....
......@---------------:::::::::::::::--:--=%......
.....:.@=---------------*##*******#+-:---+@.......
........##=------:#*++++++++++++++++++++@*::......
.........:@-=-=#++*%@*=======++++=+*%%*@.:........
...........-@**@*++++++++++++++++++++@-...........
..............@%++++++++++++++++++@%:.............
.............::::*@%*++++++++*%@*:::::::::........
...........:::::::::--::::-::::::::::::::::.......
...................::.:::::::::::::::.............
..................................................
`;

class SiteFooter extends BaseSectionComponent {
  constructor() {
    super();
    this._eggRevealed = false;
    this._onScrollBottomCheck = () => this._checkBottomReach();
  }

  get cssPath() {
    return "./css/components/site-footer.css";
  }

  get translations() {
    return {
      es: {
        author_role: "Diseñado, ilustrado y arquitecturado por Tu Nombre · PortafolioDali",
        btn_repo: "Repositorio GitHub ↗",
        btn_email: "Copiar correo",
        btn_copied: "¡Copiado!",
        btn_top: "↑ Volver arriba",
        ai_note_title: "Transparencia de Desarrollo (Humano + IA):",
        ai_note_body:
          "La arquitectura cero-dependencias, algoritmos matemáticos, simulaciones y arte fueron dirigidos y diseñados por el autor; se utilizó IA como copiloto técnico para estructurar Web Components, depurar estilos y acelerar iteraciones.",
        build_specs: "VANILLA JS · WEB COMPONENTS · 0 FRAMEWORKS"
      },
      en: {
        author_role: "Designed, illustrated, and architected by Your Name · PortafolioDali",
        btn_repo: "GitHub Repository ↗",
        btn_email: "Copy email",
        btn_copied: "Copied!",
        btn_top: "↑ Back to top",
        ai_note_title: "Development Transparency (Human + AI):",
        ai_note_body:
          "The zero-dependency architecture, mathematical algorithms, simulations, and artwork were directed and designed by the author; AI was used as a technical copilot to scaffold Web Components, debug styles, and speed up iterations.",
        build_specs: "VANILLA JS · WEB COMPONENTS · 0 FRAMEWORKS"
      }
    };
  }

  template() {
    return `
      <!-- Huevo físico escondido detrás del borde del footer -->
      <div class="easter-egg-peek" id="easter-egg-peek" aria-hidden="true">
        <svg viewBox="0 0 64 80" fill="none">
          <path d="M32 4C18 4 8 26 8 46C8 64 18.5 76 32 76C45.5 76 56 64 56 46C56 26 46 4 32 4Z" fill="#1e293b" stroke="#38bdf8" stroke-width="3"/>
          <path d="M11 38L21 44L32 36L43 44L53 38" stroke="#facc15" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M10 52L21 58L32 50L43 58L54 52" stroke="#a78bfa" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="24" cy="24" r="3" fill="#34d399"/>
          <circle cx="40" cy="24" r="3" fill="#f472b6"/>
        </svg>
      </div>

      <footer class="footer-card">
        <div class="footer-inner">
          <div class="footer-top">
            <div class="brand-block">
              <div class="brand-title mono">Portafolio<span>Dali</span> // v1.0</div>
              <div class="brand-author" data-i18n="author_role"></div>
            </div>

            <div class="footer-links mono">
              <a href="https://github.com" target="_blank" rel="noopener" class="f-btn" data-i18n="btn_repo"></a>
              <button type="button" id="footer-email" class="f-btn" data-email="tuCorreo@hotmail.com">
                <span data-i18n="btn_email"></span>
              </button>
              <button type="button" id="footer-top" class="f-btn top-btn" data-i18n="btn_top"></button>
            </div>
          </div>

          <div class="transparency-bar">
            <div>
              <strong data-i18n="ai_note_title"></strong>
              <span data-i18n="ai_note_body"></span>
            </div>
            <span class="build-specs mono" data-i18n="build_specs"></span>
          </div>
        </div>
      </footer>
    `;
  }

  onReady() {
    this._eggEl = this.shadowRoot.getElementById("easter-egg-peek");

    // Imprimir huevo ASCII en la consola del inspector una sola vez
    if (!window.__PORTFOLIO_EGG_LOGGED__) {
      window.__PORTFOLIO_EGG_LOGGED__ = true;
      console.log(`%c${CONSOLE_EASTER_EGG}`, "color: #38bdf8; font-family: monospace; line-height: 1.1;");
    }

    // Botón copiar correo
    const emailBtn = this.shadowRoot.getElementById("footer-email");
    emailBtn.addEventListener("click", async () => {
      const email = emailBtn.getAttribute("data-email");
      const label = emailBtn.querySelector("span");
      const lang = document.documentElement.lang || "es";
      try {
        await navigator.clipboard.writeText(email);
        label.textContent = this.translations[lang].btn_copied;
        setTimeout(() => {
          label.textContent = this.translations[lang].btn_email;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });

    // Botón volver arriba
    this.shadowRoot.getElementById("footer-top").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", this._onScrollBottomCheck, { passive: true });
    window.addEventListener("resize", this._onScrollBottomCheck, { passive: true });
    this._checkBottomReach();
  }

  onDestroy() {
    window.removeEventListener("scroll", this._onScrollBottomCheck);
    window.removeEventListener("resize", this._onScrollBottomCheck);
  }

  _checkBottomReach() {
    if (!this._eggEl) return;
    const scrollBottom = Math.ceil(window.innerHeight + window.scrollY);
    const docHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    );

    // 35px de tolerancia para barras dinámicas en navegadores móviles
    const atVeryBottom = scrollBottom >= docHeight - 35;

    this._eggEl.classList.toggle("is-visible", atVeryBottom);

    if (atVeryBottom && !this._eggRevealed) {
      this._eggRevealed = true;
      window.dispatchEvent(new CustomEvent("portfolio:easter-egg-found"));
    }
  }

}

customElements.define("site-footer", SiteFooter);
