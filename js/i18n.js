export const translations = {
  es: {
    nav_sys: "I. Sistemas",
    nav_math: "II. Matemáticas",
    nav_art: "III. Arte & Audio",
    nav_human: "IV. Rincón Humano",
    hero_tag: "// ARQUITECTURA SIN DEPENDENCIAS",
    hero_title: "Donde el rigor del bajo nivel se encuentra con la expresión artística.",
    hero_sub: "Maestro en Ciencias Computacionales y Matemáticas Aplicadas. Construyo desde sistemas de medición e ingeniería inversa hasta síntesis procedural de sonido e ilustración interactiva.",
    sec1_title: "Ingeniería de Sistemas y Bajo Nivel",
    sec1_c1_t: "Hardware & Medición",
    sec1_c1_d: "Comunicación directa con dispositivos, drivers en Windows y protocolos de adquisición de datos en tiempo real.",
    sec1_c2_t: "Ingeniería Inversa & IL",
    sec1_c2_d: "Análisis profundo de binarios, modificación de Intermediate Language y resolución de bloqueos críticos sin dependencias externas.",
    sec2_title: "Matemáticas Aplicadas e IA Clásica",
    sec2_c1_t: "Autómatas y Decisión",
    sec2_c1_d: "Modelos de estados finitos, generadores de código deterministas y abstracción de eventos complejos.",
    sec2_c2_t: "Composición Probabilística",
    sec2_c2_d: "Generación algorítmica de melodías y patrones rítmicos mediante cadenas de Markov sobre datos MIDI.",
    sec3_title: "Arte Técnico y Audio Procedural",
    sec3_c1_t: "Rigs 2D & Motores Ligeros",
    sec3_c1_d: "Cinemática directa en DOM/CSS, sprites en WebP dibujados a mano y videojuegos clásicos hechos desde cero.",
    sec3_c2_t: "Síntesis y Diseño Vectorial",
    sec3_c2_d: "Baterías procedurales, experimentación con VSTi, modelado en Blender e ilustración vectorial.",
    sec4_title: "El Rincón Humano (Arte y Poesía)",
    sec4_c1_t: "Música Original",
    sec4_c1_d: "Composiciones propias: desde grabaciones experimentales lo-fi hasta piezas instrumentales completas.",
    sec4_c2_t: "Ilustración y Versos",
    sec4_c2_d: "Dibujo tradicional, bocetos y poesía breve como contrapeso creativo al código.",
    comp_msg: "¡Hola! Haz clic en mí para ver enlaces de contacto y código en GitHub."
  },
  en: {
    nav_sys: "I. Systems",
    nav_math: "II. Math & AI",
    nav_art: "III. Tech Art",
    nav_human: "IV. Human Corner",
    hero_tag: "// ZERO-DEPENDENCY ARCHITECTURE",
    hero_title: "Where low-level rigor meets artistic expression.",
    hero_sub: "M.Sc. in Computer Science & Applied Mathematics. Building everything from measurement software and reverse engineering to procedural audio and interactive illustration.",
    sec1_title: "Systems Engineering & Low-Level",
    sec1_c1_t: "Hardware & Measurement",
    sec1_c1_d: "Direct device communication, Windows drivers, and real-time data acquisition protocols.",
    sec1_c2_t: "Reverse Engineering & IL",
    sec1_c2_d: "Deep binary analysis, Intermediate Language patching, and solving critical bottlenecks with zero third-party bloat.",
    sec2_title: "Applied Mathematics & Classical AI",
    sec2_c1_t: "Automata & Decision Models",
    sec2_c1_d: "Finite state machines, deterministic code generators, and complex event abstraction.",
    sec2_c2_t: "Probabilistic Composition",
    sec2_c2_d: "Algorithmic melody and rhythm generation driven by Markov chains trained on MIDI datasets.",
    sec3_title: "Technical Art & Procedural Audio",
    sec3_c1_t: "2D Rigs & Lightweight Engines",
    sec3_c1_d: "Forward kinematics in pure DOM/CSS, hand-drawn WebP sprites, and classic games built from scratch.",
    sec3_c2_t: "Synthesis & Vector Design",
    sec3_c2_d: "Procedural drum tracks, VSTi sound design, Blender 3D, and vector illustration.",
    sec4_title: "The Human Corner (Art & Poetry)",
    sec4_c1_t: "Original Music",
    sec4_c1_d: "Original compositions: from early experimental lo-fi recordings to full instrumental tracks.",
    sec4_c2_t: "Illustration & Verse",
    sec4_c2_d: "Traditional drawing, sketches, and short poetry as a creative counterbalance to code.",
    comp_msg: "Hi! Click me to toggle contact links and GitHub repository info."
  }
};

export function applyLanguage(lang) {
  const dict = translations[lang];
  if (!dict) return;

  document.documentElement.lang = lang;
  window.dispatchEvent(new CustomEvent("portfolio:lang-change", { detail: { lang } }));

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
}
