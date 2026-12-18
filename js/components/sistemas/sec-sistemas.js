import { BaseSectionComponent } from '../../core/BaseSectionComponent.js';
import './il-patch-inspector.js';
import "./serial-telemetry-sim.js";
// Próximamente: import './serial-telemetry-sim.js';

 class SecSistemas extends BaseSectionComponent {

   get translations() {
    return {es: {
          tag: '01 // SISTEMAS, HARDWARE E INGENIERÍA INVERSA',
          title: 'Bajo Nivel y Rescate de Software Crítico',
          lead: 'Cuando el código fuente desaparece pero la operación no puede detenerse: inspección de memoria, modificación de ensamblados .NET (MSIL) y comunicación directa con hardware.'
        },
        en: {
          tag: '01 // SYSTEMS, HARDWARE & REVERSE ENGINEERING',
          title: 'Low-Level & Legacy Software Rescue',
          lead: 'When source code is lost yet operations cannot stop: memory inspection, .NET assembly patching (MSIL), and direct hardware telemetry.'
        }
   }
  }

  get cssPath() {
    return "./css/components/sistemas/sec-sistemas.css";
  }

  template() {
    return `
      <div class="section-wrapper">
        <header class="sistemas-header">
          <span class="section-tag" data-i18n="tag">01 // SISTEMAS, HARDWARE E INGENIERÍA INVERSA</span>
          <h2 class="section-title" data-i18n="title">Bajo Nivel y Rescate de Software Crítico</h2>
          <p class="section-lead" data-i18n="lead">
            Cuando el código fuente desaparece pero la operación no puede detenerse: inspección de memoria, modificación de ensamblados .NET (MSIL) y comunicación directa con hardware.
          </p>
        </header>

        <div class="stack-container">
          <!-- Módulo 1: Visor de Rescate Legacy (Rayos X de 7 capas) -->
          <div class="module-slot">
            <il-patch-inspector></il-patch-inspector>
          </div>

          <!-- Módulo 2: Simulador de Verificación y Telemetría -->
          <div class="module-slot" id="telemetry-slot">
            <serial-telemetry-sim></serial-telemetry-sim>
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('sec-sistemas', SecSistemas);
