// A1 (23.12.2026) — ARRIVER, ET Y RESTER. Un saut vers un champ se fait dès l'ouverture ; les blocs au-dessus se
// remplissent ensuite et poussent le champ hors de l'écran. On y revient tant que la page bouge, 3 s au plus,
// et on s'arrête au premier geste de la personne. Rend l'arrêt.
const GESTE = ["wheel", "touchstart", "pointerdown", "keydown"];

export function inSichtHalten(element, { dauer = 3000, takt = 150, fenster = typeof window === "undefined" ? null : window } = {}) {
  if (!fenster || !fenster.setInterval) return () => {};
  const ende = Date.now() + dauer;
  let uhr = null;
  const halt = () => { if (uhr != null) { fenster.clearInterval(uhr); uhr = null; } GESTE.forEach((g) => fenster.removeEventListener(g, halt, true)); };
  uhr = fenster.setInterval(() => {
    if (Date.now() > ende) { halt(); return; }
    const el = element();
    if (!el || !el.getBoundingClientRect || !el.scrollIntoView) return;
    const r = el.getBoundingClientRect(), rand = 80;
    if (r.top < rand || r.bottom > fenster.innerHeight - rand) el.scrollIntoView({ behavior: "instant", block: "center" });
  }, takt);
  GESTE.forEach((g) => fenster.addEventListener(g, halt, true));
  return halt;
}
