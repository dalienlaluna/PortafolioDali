export class BackdropController {
  constructor() {
    this.container = document.getElementById("math-backdrop");
    this.gearMain = document.getElementById("gear-main");
    this.gearSecondary = document.getElementById("gear-secondary");
    this.currentScrollAngle = 0;
    this.particles = [];
    this.initParticles();
  }

  initParticles() {
    const symbols = ["∑", "∫", "λ", "∂", "0xFF", "sin(θ)", "Δ", "π", "→", "∀"];
    for (let i = 0; i < 16; i++) {
      const span = document.createElement("span");
      span.className = "math-glyph";
      span.textContent = symbols[i % symbols.length];
      span.style.fontSize = `${12 + (i % 4) * 4}px`;
      this.container.appendChild(span);

      this.particles.push({
        el: span,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.15 - Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  update(time) {
    // 1. Engranes acoplados al scroll
    const targetAngle = window.scrollY * 0.25;
    this.currentScrollAngle += (targetAngle - this.currentScrollAngle) * 0.14;

    if (Math.abs(targetAngle - this.currentScrollAngle) > 0.02) {
      this.gearMain.style.transform = `rotate(${this.currentScrollAngle.toFixed(2)}deg)`;
      this.gearSecondary.style.transform = `rotate(${(-this.currentScrollAngle * 1.6 + 14).toFixed(2)}deg)`;
    }

    // 2. Partículas matemáticas
    for (const p of this.particles) {
      p.x += p.vx + Math.sin(time * 0.001 + p.phase) * 0.12;
      p.y += p.vy;

      if (p.y < -30) {
        p.y = window.innerHeight + 20;
        p.x = Math.random() * window.innerWidth;
      }
      p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
    }
  }
}
