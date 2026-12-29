// js/components/sec-analitica-datos.js
import { BaseSectionComponent } from "../../core/BaseSectionComponent.js";

const SHELVES = [
  { id: "tech", nameEs: "Electrónica", nameEn: "Electronics", color: "#38bdf8", price: 420, margin: 0.28, weight: 0.18 },
  { id: "fresh", nameEs: "Perecederos", nameEn: "Fresh Food", color: "#34d399", price: 95, margin: 0.22, weight: 0.36 },
  { id: "home", nameEs: "Hogar", nameEn: "Home Goods", color: "#a78bfa", price: 210, margin: 0.35, weight: 0.22 },
  { id: "snacks", nameEs: "Bebidas & Snacks", nameEn: "Drinks & Snacks", color: "#fbbf24", price: 55, margin: 0.42, weight: 0.24 }
];

const REGISTERS = [
  { id: "C1", nameEs: "Caja 1 · Rápida", nameEn: "Lane 1 · Express", serviceRate: 0.55, color: "#34d399" },
  { id: "C2", nameEs: "Caja 2 · Estándar", nameEn: "Lane 2 · Standard", serviceRate: 0.38, color: "#38bdf8" },
  { id: "C3", nameEs: "Caja 3 · Autocobro", nameEn: "Lane 3 · Self-Check", serviceRate: 0.46, color: "#c084fc" }
];

class SecAnaliticaDatos extends BaseSectionComponent {
  constructor() {
    super();
    this._activeTab = "sim";
    this._speed = 1; // 0 = pausa, 1 = 1x, 3 = 3x
    this._rushHour = false;
    this._rafId = null;
    this._lastTime = performance.now();

    // Estado de simulación
    this._simClock = 0;
    this._spawnTimer = 0;
    this._ticketCounter = 1000;
    this._agents = [];
    this._transactions = []; // Máx 200 registros recientes en memoria
    this._stats = {
      totalTickets: 0,
      totalRevenue: 0,
      totalMargin: 0,
      waitTimes: [],
      byCategory: {
        tech: { units: 0, revenue: 0, margin: 0 },
        fresh: { units: 0, revenue: 0, margin: 0 },
        home: { units: 0, revenue: 0, margin: 0 },
        snacks: { units: 0, revenue: 0, margin: 0 }
      },
      byRegister: {
        C1: { tickets: 0, totalService: 0, totalWait: 0 },
        C2: { tickets: 0, totalService: 0, totalWait: 0 },
        C3: { tickets: 0, totalService: 0, totalWait: 0 }
      }
    };
  }

  get cssPath() {
    return "./css/components/analitica/sec-analitica-datos.css";
  }

  get translations() {
    return {
      es: {
        tag: "// INVESTIGACIÓN DE OPERACIONES & BI",
        title: "IV. Analítica & Simulación de Punto de Venta",
        desc: "Simulación estocástica en tiempo real con llegadas tipo Poisson, selección de anaqueles y teoría de colas en 3 cajas. Cada cliente genera registros que alimentan la vista tabular y los KPIs estadísticos.",
        tab_sim: "1. Modelo Espacial",
        tab_table: "2. Registro Tabular (SQL)",
        tab_dash: "3. Dashboard & Metodología",
        btn_pause: "Pausa",
        btn_rush: "⚡ Hora Pico",
        btn_reset: "Reiniciar",
        btn_csv: "Exportar CSV",
        tk_tickets: "Tickets Procesados",
        tk_rev: "Ingresos Acumulados",
        tk_avg_ticket: "Ticket Promedio",
        tk_p90_wait: "Espera P90 (Cola)",
        legend_shelves: "Anaqueles (Demanda ponderada)",
        legend_lanes: "Cajas (Teoría de colas M/M/3)",
        table_hint: "Últimas transacciones emitidas por el motor de eventos:",
        th_id: "Ticket",
        th_cat: "Categoría",
        th_items: "Arts.",
        th_total: "Total ($)",
        th_lane: "Caja",
        th_wait: "Espera (s)",
        kpi_star_vol: "Producto Estrella (Volumen)",
        kpi_star_margin: "Más Rentable (Margen)",
        kpi_best_lane: "Caja Más Rápida",
        kpi_rho: "Utilización del Sistema (ρ)",
        chart_cat_title: "Ingresos por Categoría de Anaquel",
        chart_lane_title: "Tiempo Promedio de Espera por Caja (s)",
        meth_title: "Metodología Estadística Aplicada",
        meth_1_t: "1. Proceso de Llegadas (Poisson)",
        meth_1_d: "Los arribos siguen intervalos exponenciales con tasa λ. Activar 'Hora Pico' duplica λ para observar saturación.",
        meth_2_t: "2. Percentil 90 vs. Media",
        meth_2_d: "El promedio oculta picos de congestión; el P90 muestra el tiempo máximo que espera el 90% de los clientes.",
        meth_3_t: "3. Eficiencia de Cajas (μ)",
        meth_3_d: "Cada caja tiene distinta tasa de servicio μ. La utilización ρ = λ / Σμ alerta cuando el sistema entra en cuello de botella."
      },
      en: {
        tag: "// OPERATIONS RESEARCH & BI",
        title: "IV. Point-of-Sale Analytics & Simulation",
        desc: "Real-time stochastic simulation with Poisson arrivals, weighted shelf selection, and 3-lane queuing theory. Every customer emits events that feed the tabular log and statistical KPIs.",
        tab_sim: "1. Spatial Model",
        tab_table: "2. Tabular Log (SQL)",
        tab_dash: "3. Dashboard & Methodology",
        btn_pause: "Pause",
        btn_rush: "⚡ Rush Hour",
        btn_reset: "Reset",
        btn_csv: "Export CSV",
        tk_tickets: "Processed Tickets",
        tk_rev: "Total Revenue",
        tk_avg_ticket: "Average Ticket",
        tk_p90_wait: "P90 Queue Wait",
        legend_shelves: "Shelves (Weighted demand)",
        legend_lanes: "Checkout Lanes (M/M/3 Queuing)",
        table_hint: "Latest transactions emitted by the event engine:",
        th_id: "Ticket",
        th_cat: "Category",
        th_items: "Items",
        th_total: "Total ($)",
        th_lane: "Lane",
        th_wait: "Wait (s)",
        kpi_star_vol: "Star Product (Volume)",
        kpi_star_margin: "Highest Margin",
        kpi_best_lane: "Fastest Checkout Lane",
        kpi_rho: "System Utilization (ρ)",
        chart_cat_title: "Revenue by Shelf Category",
        chart_lane_title: "Average Queue Wait by Lane (s)",
        meth_title: "Applied Statistical Methodology",
        meth_1_t: "1. Arrival Process (Poisson)",
        meth_1_d: "Arrivals follow exponential inter-arrival times with rate λ. 'Rush Hour' doubles λ to observe queue buildup.",
        meth_2_t: "2. 90th Percentile vs. Mean",
        meth_2_d: "Simple averages hide congestion spikes; P90 measures the maximum wait experienced by 90% of customers.",
        meth_3_t: "3. Lane Service Rate (μ)",
        meth_3_d: "Each lane operates at a distinct service rate μ. Utilization ρ = λ / Σμ flags approaching bottlenecks."
      }
    };
  }

  template() {
    return `
      <div class="section-shell">
        <div class="section-header">
          <span class="section-tag mono" data-i18n="tag"></span>
          <h2 data-i18n="title"></h2>
          <p class="section-desc" data-i18n="desc"></p>
        </div>

        <!-- Barra de pestañas y controles -->
        <div class="toolbar">
          <div class="tabs" role="tablist">
            <button type="button" class="tab-btn active" data-tab="sim" data-i18n="tab_sim"></button>
            <button type="button" class="tab-btn" data-tab="table" data-i18n="tab_table"></button>
            <button type="button" class="tab-btn" data-tab="dash" data-i18n="tab_dash"></button>
          </div>

          <div class="sim-controls mono">
            <button type="button" class="ctrl-btn" data-speed="0" data-i18n="btn_pause"></button>
            <button type="button" class="ctrl-btn active" data-speed="1">1x</button>
            <button type="button" class="ctrl-btn" data-speed="3">3x</button>
            <button type="button" class="ctrl-btn rush" id="btn-rush" data-i18n="btn_rush"></button>
            <button type="button" class="ctrl-btn" id="btn-reset" data-i18n="btn_reset"></button>
          </div>
        </div>

        <!-- Cinta de métricas en vivo -->
        <div class="live-ticker mono">
          <div class="ticker-item">
            <span class="ticker-label" data-i18n="tk_tickets"></span>
            <span class="ticker-val" id="tk-tickets">0</span>
          </div>
          <div class="ticker-item">
            <span class="ticker-label" data-i18n="tk_rev"></span>
            <span class="ticker-val" id="tk-rev">$0</span>
          </div>
          <div class="ticker-item">
            <span class="ticker-label" data-i18n="tk_avg_ticket"></span>
            <span class="ticker-val" id="tk-avg">$0</span>
          </div>
          <div class="ticker-item">
            <span class="ticker-label" data-i18n="tk_p90_wait"></span>
            <span class="ticker-val" id="tk-p90">0.0s</span>
          </div>
        </div>

        <!-- PESTAÑA 1: SIMULACIÓN ESPACIAL -->
        <div class="tab-panel active" id="panel-sim">
          <div class="canvas-wrap">
            <canvas id="pos-canvas"></canvas>
          </div>
          <div class="legend-bar mono">
            <div class="legend-group" id="legend-shelves"></div>
            <div class="legend-group" id="legend-lanes"></div>
          </div>
        </div>

        <!-- PESTAÑA 2: REGISTRO TABULAR -->
        <div class="tab-panel" id="panel-table">
          <div class="table-header-actions">
            <span class="mono" style="font-size:0.8rem; color:var(--text-secondary)" data-i18n="table_hint"></span>
            <button type="button" class="ctrl-btn mono" id="btn-csv" data-i18n="btn_csv"></button>
          </div>
          <div class="table-scroll">
            <table class="mono">
              <thead>
                <tr>
                  <th data-i18n="th_id"></th>
                  <th data-i18n="th_cat"></th>
                  <th data-i18n="th_items"></th>
                  <th data-i18n="th_total"></th>
                  <th data-i18n="th_lane"></th>
                  <th data-i18n="th_wait"></th>
                </tr>
              </thead>
              <tbody id="tx-tbody"></tbody>
            </table>
          </div>
        </div>

        <!-- PESTAÑA 3: DASHBOARD BI & METODOLOGÍA -->
        <div class="tab-panel" id="panel-dash">
          <div class="dash-grid mono">
            <div class="kpi-card">
              <span class="kpi-title" data-i18n="kpi_star_vol"></span>
              <span class="kpi-main" id="kpi-star-vol">—</span>
              <span class="kpi-sub" id="kpi-star-vol-sub">0 uds</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-title" data-i18n="kpi_star_margin"></span>
              <span class="kpi-main" id="kpi-star-margin">—</span>
              <span class="kpi-sub" id="kpi-star-margin-sub">$0</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-title" data-i18n="kpi_best_lane"></span>
              <span class="kpi-main" id="kpi-best-lane">—</span>
              <span class="kpi-sub" id="kpi-best-lane-sub">0.0s avg</span>
            </div>
            <div class="kpi-card">
              <span class="kpi-title" data-i18n="kpi_rho"></span>
              <span class="kpi-main" id="kpi-rho">0%</span>
              <span class="kpi-sub" id="kpi-rho-sub">M/M/3</span>
            </div>
          </div>

          <div class="charts-row">
            <div class="chart-box">
              <h4 data-i18n="chart_cat_title"></h4>
              <div id="chart-cats" class="mono"></div>
            </div>
            <div class="chart-box">
              <h4 data-i18n="chart_lane_title"></h4>
              <div id="chart-lanes" class="mono"></div>
            </div>
          </div>

          <div class="methodology-box">
            <h4 class="mono" data-i18n="meth_title"></h4>
            <div class="methodology-grid">
              <div class="methodology-item">
                <strong data-i18n="meth_1_t"></strong>
                <span data-i18n="meth_1_d"></span>
              </div>
              <div class="methodology-item">
                <strong data-i18n="meth_2_t"></strong>
                <span data-i18n="meth_2_d"></span>
              </div>
              <div class="methodology-item">
                <strong data-i18n="meth_3_t"></strong>
                <span data-i18n="meth_3_d"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  onReady() {
    this._canvas = this.shadowRoot.getElementById("pos-canvas");
    this._ctx = this._canvas.getContext("2d");

    // Cambio de pestañas
    this.shadowRoot.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._activeTab = btn.dataset.tab;
        this.shadowRoot.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        this.shadowRoot.querySelectorAll(".tab-panel").forEach((p) => {
          p.classList.toggle("active", p.id === `panel-${this._activeTab}`);
        });
        this._refreshViews();
      });
    });

    // Controles de velocidad
    this.shadowRoot.querySelectorAll("[data-speed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._speed = Number(btn.dataset.speed);
        this.shadowRoot.querySelectorAll("[data-speed]").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    // Hora pico
    const rushBtn = this.shadowRoot.getElementById("btn-rush");
    rushBtn.addEventListener("click", () => {
      this._rushHour = !this._rushHour;
      rushBtn.classList.toggle("active", this._rushHour);
    });

    // Reiniciar
    this.shadowRoot.getElementById("btn-reset").addEventListener("click", () => this._resetSimulation());

    // Exportar CSV
    this.shadowRoot.getElementById("btn-csv").addEventListener("click", () => this._exportCSV());

    // Pre-poblar con 18 transacciones iniciales para que tabla y dashboard tengan datos inmediatos
    this._seedInitialData(18);
    this._renderLegends();
    this._refreshViews();

    // Bucle principal
    this._lastTime = performance.now();
    const loop = (now) => {
      const rawDt = Math.min(0.05, (now - this._lastTime) * 0.001);
      this._lastTime = now;

      if (this._speed > 0) {
        this._updateSimulation(rawDt * this._speed);
      }
      if (this._activeTab === "sim") {
        this._renderCanvas();
      }
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  onDestroy() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }

  onLanguageChanged() {
    this._renderLegends();
    this._refreshViews();
  }

  _resetSimulation() {
    this._agents = [];
    this._transactions = [];
    this._ticketCounter = 1000;
    this._stats = {
      totalTickets: 0,
      totalRevenue: 0,
      totalMargin: 0,
      waitTimes: [],
      byCategory: {
        tech: { units: 0, revenue: 0, margin: 0 },
        fresh: { units: 0, revenue: 0, margin: 0 },
        home: { units: 0, revenue: 0, margin: 0 },
        snacks: { units: 0, revenue: 0, margin: 0 }
      },
      byRegister: {
        C1: { tickets: 0, totalService: 0, totalWait: 0 },
        C2: { tickets: 0, totalService: 0, totalWait: 0 },
        C3: { tickets: 0, totalService: 0, totalWait: 0 }
      }
    };
    this._refreshViews();
  }

  _seedInitialData(count) {
    for (let i = 0; i < count; i++) {
      const shelf = this._pickWeightedShelf();
      const lane = REGISTERS[Math.floor(Math.random() * REGISTERS.length)];
      const items = 1 + Math.floor(Math.random() * 5);
      const waitSec = Number((1.5 + Math.random() * 6.5).toFixed(1));
      const serviceSec = Number((items / lane.serviceRate * 0.45).toFixed(1));
      this._recordTransaction(shelf, lane, items, waitSec, serviceSec);
    }
  }

  _pickWeightedShelf() {
    const r = Math.random();
    let acc = 0;
    for (const s of SHELVES) {
      acc += s.weight;
      if (r <= acc) return s;
    }
    return SHELVES[0];
  }

  _updateSimulation(dt) {
    this._simClock += dt;

    // 1. Generación de llegadas de Poisson (intervalos exponenciales)
    const arrivalRate = this._rushHour ? 1.35 : 0.65; // clientes/seg
    this._spawnTimer -= dt;
    if (this._spawnTimer <= 0 && this._agents.length < 28) {
      this._spawnTimer = -Math.log(1 - Math.random()) / arrivalRate;
      this._spawnAgent();
    }

    // 2. Actualizar movimiento y estados de agentes
    const laneQueues = { C1: [], C2: [], C3: [] };
    for (const a of this._agents) {
      if (a.state === "queue" || a.state === "checkout") {
        laneQueues[a.laneId].push(a);
      }
    }

    for (let i = this._agents.length - 1; i >= 0; i--) {
      const a = this._agents[i];

      if (a.state === "to_shelf") {
        if (this._moveTowards(a, a.shelfX, a.shelfY, 115 * dt)) {
          a.state = "shopping";
          a.timer = 0.7 + Math.random() * 0.9;
        }
      } else if (a.state === "shopping") {
        a.timer -= dt;
        if (a.timer <= 0) {
          // Elegir caja con menor cola actual
          let bestLane = REGISTERS[0];
          let minLen = Infinity;
          for (const reg of REGISTERS) {
            const len = laneQueues[reg.id].length;
            if (len < minLen) {
              minLen = len;
              bestLane = reg;
            }
          }
          a.laneId = bestLane.id;
          a.lane = bestLane;
          a.state = "queue";
          a.queueEnterTime = this._simClock;
          laneQueues[bestLane.id].push(a);
        }
      } else if (a.state === "queue") {
        const q = laneQueues[a.laneId];
        const idx = q.indexOf(a);
        const laneIdx = REGISTERS.findIndex((r) => r.id === a.laneId);
        const targetX = 0.76;
        const targetY = 0.22 + laneIdx * 0.28;
        const slotX = targetX - idx * 0.048;

        this._moveTowards(a, slotX, targetY, 130 * dt);

        if (idx === 0 && Math.hypot(a.x - targetX, a.y - targetY) < 0.02) {
          a.state = "checkout";
          a.waitDuration = Math.max(0.4, this._simClock - a.queueEnterTime);
          a.serviceDuration = (a.items / a.lane.serviceRate) * 0.42;
          a.timer = a.serviceDuration;
        }
      } else if (a.state === "checkout") {
        a.timer -= dt;
        if (a.timer <= 0) {
          this._recordTransaction(
            a.shelf,
            a.lane,
            a.items,
            Number(a.waitDuration.toFixed(1)),
            Number(a.serviceDuration.toFixed(1))
          );
          a.state = "exit";
        }
      } else if (a.state === "exit") {
        if (this._moveTowards(a, 0.97, a.y, 150 * dt)) {
          this._agents.splice(i, 1);
        }
      }
    }
  }

  _spawnAgent() {
    const shelf = this._pickWeightedShelf();
    const shelfIdx = SHELVES.indexOf(shelf);
    const col = shelfIdx % 2;
    const row = Math.floor(shelfIdx / 2);

    this._agents.push({
      x: 0.04,
      y: 0.2 + Math.random() * 0.6,
      shelf,
      shelfX: 0.22 + col * 0.22 + (Math.random() - 0.5) * 0.04,
      shelfY: 0.28 + row * 0.42 + (Math.random() - 0.5) * 0.05,
      items: 1 + Math.floor(Math.random() * 5),
      state: "to_shelf",
      timer: 0,
      laneId: null,
      lane: null,
      queueEnterTime: 0,
      waitDuration: 0,
      serviceDuration: 0
    });
  }

  _moveTowards(agent, tx, ty, stepPx) {
    const w = this._canvas?.clientWidth || 700;
    const h = this._canvas?.clientHeight || 360;
    const dx = (tx - agent.x) * w;
    const dy = (ty - agent.y) * h;
    const dist = Math.hypot(dx, dy);
    if (dist <= stepPx || dist < 1) {
      agent.x = tx;
      agent.y = ty;
      return true;
    }
    agent.x += (dx / dist) * (stepPx / w);
    agent.y += (dy / dist) * (stepPx / h);
    return false;
  }

  _recordTransaction(shelf, lane, items, waitSec, serviceSec) {
    this._ticketCounter += 1;
    const total = items * shelf.price;
    const margin = total * shelf.margin;

    this._stats.totalTickets += 1;
    this._stats.totalRevenue += total;
    this._stats.totalMargin += margin;
    this._stats.waitTimes.push(waitSec);
    if (this._stats.waitTimes.length > 300) this._stats.waitTimes.shift();

    const catStat = this._stats.byCategory[shelf.id];
    catStat.units += items;
    catStat.revenue += total;
    catStat.margin += margin;

    const laneStat = this._stats.byRegister[lane.id];
    laneStat.tickets += 1;
    laneStat.totalWait += waitSec;
    laneStat.totalService += serviceSec;

    this._transactions.unshift({
      id: `#${this._ticketCounter}`,
      shelf,
      items,
      total,
      lane,
      waitSec
    });
    if (this._transactions.length > 40) this._transactions.pop();

    this._refreshViews();
  }

  _renderLegends() {
    const lang = document.documentElement.lang || "es";
    const shelvesEl = this.shadowRoot.getElementById("legend-shelves");
    const lanesEl = this.shadowRoot.getElementById("legend-lanes");

    shelvesEl.innerHTML = SHELVES.map(
      (s) => `<span><i class="dot" style="background:${s.color}"></i>${lang === "en" ? s.nameEn : s.nameEs}</span>`
    ).join("");

    lanesEl.innerHTML = REGISTERS.map(
      (r) => `<span><i class="dot" style="background:${r.color}"></i>${r.id} (μ=${r.serviceRate})</span>`
    ).join("");
  }

  _refreshViews() {
    const lang = document.documentElement.lang || "es";
    const s = this._stats;

    // 1. Actualizar cinta superior
    this.shadowRoot.getElementById("tk-tickets").textContent = s.totalTickets;
    this.shadowRoot.getElementById("tk-rev").textContent = `$${s.totalRevenue.toLocaleString()}`;
    const avgTicket = s.totalTickets ? s.totalRevenue / s.totalTickets : 0;
    this.shadowRoot.getElementById("tk-avg").textContent = `$${avgTicket.toFixed(0)}`;

    // Percentil 90 de espera
    let p90 = 0;
    if (s.waitTimes.length > 0) {
      const sorted = [...s.waitTimes].sort((a, b) => a - b);
      const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9));
      p90 = sorted[idx];
    }
    this.shadowRoot.getElementById("tk-p90").textContent = `${p90.toFixed(1)}s`;

    // 2. Actualizar Tabla SQL si está activa
    if (this._activeTab === "table") {
      const tbody = this.shadowRoot.getElementById("tx-tbody");
      tbody.innerHTML = this._transactions
        .slice(0, 15)
        .map(
          (tx) => `
          <tr>
            <td>${tx.id}</td>
            <td><span class="badge-cat" style="color:${tx.shelf.color}">${lang === "en" ? tx.shelf.nameEn : tx.shelf.nameEs}</span></td>
            <td>${tx.items}</td>
            <td>$${tx.total.toLocaleString()}</td>
            <td>${tx.lane.id}</td>
            <td>${tx.waitSec.toFixed(1)}s</td>
          </tr>
        `
        )
        .join("");
    }

    // 3. Actualizar Dashboard BI si está activo
    if (this._activeTab === "dash") {
      // Producto estrella por volumen y por margen
      let starVol = SHELVES[0];
      let starMargin = SHELVES[0];
      let maxRev = 1;

      for (const sh of SHELVES) {
        const st = s.byCategory[sh.id];
        if (st.units > s.byCategory[starVol.id].units) starVol = sh;
        if (st.margin > s.byCategory[starMargin.id].margin) starMargin = sh;
        if (st.revenue > maxRev) maxRev = st.revenue;
      }

      this.shadowRoot.getElementById("kpi-star-vol").textContent = lang === "en" ? starVol.nameEn : starVol.nameEs;
      this.shadowRoot.getElementById("kpi-star-vol-sub").textContent = `${s.byCategory[starVol.id].units} uds`;

      this.shadowRoot.getElementById("kpi-star-margin").textContent = lang === "en" ? starMargin.nameEn : starMargin.nameEs;
      this.shadowRoot.getElementById("kpi-star-margin-sub").textContent = `$${Math.round(s.byCategory[starMargin.id].margin).toLocaleString()} margin`;

      // Caja más rápida (menor espera promedio)
      let fastest = REGISTERS[0];
      let minAvgWait = Infinity;
      let maxAvgWait = 1;

      const laneAvgs = REGISTERS.map((reg) => {
        const lst = s.byRegister[reg.id];
        const avg = lst.tickets ? lst.totalWait / lst.tickets : 0;
        if (lst.tickets > 0 && avg < minAvgWait) {
          minAvgWait = avg;
          fastest = reg;
        }
        if (avg > maxAvgWait) maxAvgWait = avg;
        return { reg, avg };
      });

      this.shadowRoot.getElementById("kpi-best-lane").textContent = fastest.id;
      this.shadowRoot.getElementById("kpi-best-lane-sub").textContent =
        minAvgWait === Infinity ? "—" : `${minAvgWait.toFixed(1)}s avg`;

      // Utilización rho = lambda / sum(mu)
      const lambda = this._rushHour ? 1.35 : 0.65;
      const sumMu = REGISTERS.reduce((acc, r) => acc + r.serviceRate, 0);
      const rho = Math.min(99, Math.round((lambda / sumMu) * 100));
      this.shadowRoot.getElementById("kpi-rho").textContent = `${rho}%`;
      this.shadowRoot.getElementById("kpi-rho-sub").textContent = `λ=${lambda.toFixed(2)} / Σμ=${sumMu.toFixed(2)}`;

      // Barras por categoría
      this.shadowRoot.getElementById("chart-cats").innerHTML = SHELVES.map((sh) => {
        const rev = s.byCategory[sh.id].revenue;
        const pct = Math.round((rev / maxRev) * 100);
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <span>${lang === "en" ? sh.nameEn : sh.nameEs}</span>
              <span>$${rev.toLocaleString()}</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${pct}%; background:${sh.color}"></div>
            </div>
          </div>
        `;
      }).join("");

      // Barras por caja
      this.shadowRoot.getElementById("chart-lanes").innerHTML = laneAvgs
        .map(({ reg, avg }) => {
          const pct = Math.round((avg / maxAvgWait) * 100);
          return `
            <div class="bar-row">
              <div class="bar-meta">
                <span>${lang === "en" ? reg.nameEn : reg.nameEs}</span>
                <span>${avg.toFixed(1)}s</span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${pct}%; background:${reg.color}"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  _renderCanvas() {
    const canvas = this._canvas;
    const ctx = this._ctx;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, rect.width || 700);
    const h = Math.max(260, rect.height || 360);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const lang = document.documentElement.lang || "es";

    // Rejilla sutil de plano
    ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
    ctx.lineWidth = 1;
    for (let gx = 40; gx < w; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 40; gy < h; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Zona de Entrada (Izquierda) y Salida (Derecha)
    ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
    ctx.font = "600 10px ui-monospace, monospace";
    ctx.fillText(lang === "en" ? "ENTRANCE" : "ENTRADA", 12, 20);
    ctx.fillText(lang === "en" ? "EXIT" : "SALIDA", w - 52, 20);

    // Dibujar 4 Anaqueles
    SHELVES.forEach((sh, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = w * (0.22 + col * 0.22);
      const sy = h * (0.28 + row * 0.42);
      const sw = Math.min(115, w * 0.16);
      const shH = 44;

      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = sh.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(sx - sw / 2, sy - shH / 2, sw, shH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = sh.color;
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(lang === "en" ? sh.nameEn : sh.nameEs, sx, sy - 2);

      ctx.fillStyle = "rgba(226, 232, 240, 0.65)";
      ctx.font = "10px ui-monospace, monospace";
      ctx.fillText(`$${sh.price}`, sx, sy + 12);
    });

    // Dibujar 3 Cajas de Cobro
    REGISTERS.forEach((reg, idx) => {
      const rx = w * 0.82;
      const ry = h * (0.22 + idx * 0.28);

      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = reg.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(rx - 28, ry - 18, 56, 36, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = reg.color;
      ctx.font = "700 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(reg.id, rx, ry + 4);
    });

    // Dibujar Clientes (Agentes)
    for (const a of this._agents) {
      const ax = a.x * w;
      const ay = a.y * h;

      ctx.save();
      ctx.fillStyle = a.shelf.color;
      ctx.shadowColor = a.shelf.color;
      ctx.shadowBlur = a.state === "checkout" ? 10 : 4;
      ctx.beginPath();
      ctx.arc(ax, ay, a.state === "checkout" ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Indicador de artículos
      ctx.fillStyle = "#090d16";
      ctx.font = "700 8px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(a.items), ax, ay);
      ctx.restore();
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  _exportCSV() {
    const headers = ["Ticket,Category,Items,Total,Lane,WaitSeconds"];
    const rows = this._transactions.map(
      (tx) => `${tx.id},${tx.shelf.id},${tx.items},${tx.total},${tx.lane.id},${tx.waitSec}`
    );
    const blob = new Blob([headers.concat(rows).join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pos_simulation_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
}

customElements.define("sec-analitica-datos", SecAnaliticaDatos);
