// C2-PS-INTERIEURS-3 · 22.12.2026 — LES DESSINS de la Einsatzleitung : une personne en gilet, un véhicule, une maison, une voie. Chaque
// objet se reconnaît à sa forme ; l'état change le dessin (gilet plein, vide, pointillé), jamais la couleur seule. Purs, sans texte lu
// par la machine (aria-hidden) : le mot est toujours écrit à côté.

const C = { weste: "#FF8A3D", streifen: "#F4F7D9", helm: "#F2F7FA", haut: "#E8B48F", hose: "#33526B", rot: "#FF6B5E", gold: "#FFD27A", wand: "#C9D8E2", glas: "#1A3549", reifen: "#050D14" };

/** `art` : da (gilet plein) | offen (Zusage fehlt : gilet vide) | weg (abwesend) | leer (personne eingeteilt). Pieds à y = 0. */
export function Mensch({ x = 0, art = "da", s = 1 }) {
  if (art === "leer" || art === "weg") {
    return (
      <g transform={`translate(${x} 0) scale(${s})`} fill="none" stroke={C.rot} strokeWidth="1.5" strokeDasharray="2.5 2" strokeLinejoin="round">
        <circle cx="0" cy="-30" r="4.5" /><path d="M-6 -23h12v13h-3v10h-6v-10h-3z" />
        {art === "weg" && <path d="M-7 -26l14 18M7 -26l-14 18" strokeDasharray="none" strokeWidth="2" />}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      <path d="M-4 -11h8l.6 11h-3.4l-1.2-7-1.2 7h-3.4z" fill={C.hose} />
      <path d="M-6.5 -20q0-3.5 3.5-3.5h6q3.5 0 3.5 3.5v8.5h-2.5v1.5h-8v-1.5h-2.5z" fill={art === "offen" ? "none" : C.weste} stroke={C.weste} strokeWidth="1.3" />
      {art !== "offen" && <path d="M-4 -14.5h8M-2.6 -23v8M2.6 -23v8" stroke={C.streifen} strokeWidth="1.3" fill="none" />}
      <circle cx="0" cy="-28" r="3.9" fill={C.haut} />
      <path d="M-5 -29a5 5 0 0 1 10 0z" fill={C.helm} /><path d="M-6 -28.9h12" stroke={C.helm} strokeWidth="1.3" />
    </g>
  );
}

/** Le véhicule, roues à y = 0 ; `rot` : il n'est pas en état. */
export function Wagen({ x = 0, rot = false, s = 1 }) {
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      <path d="M0 -4v-13q0-2 2-2h18.5l7.5 7.5q3 .5 3 3.5v4z" fill={C.wand} stroke={rot ? C.rot : "none"} strokeWidth="1.8" />
      <path d="M19 -16.5l5.5 5.5h-5.5z" fill={C.glas} /><path d="M3 -15.5h6v4.5h-6zM11 -15.5h6v4.5h-6z" fill={C.glas} />
      <circle cx="7" cy="-3.4" r="3.4" fill={C.reifen} stroke={C.wand} /><circle cx="24" cy="-3.4" r="3.4" fill={C.reifen} stroke={C.wand} />
    </g>
  );
}

/** La maison avec ses fenêtres : allumée = lit pris. `betten` null : le nombre n'est pas connu (une seule fenêtre, neutre). */
export function Haus({ x = 0, s = 1, betten = null, belegt = 0, rot = false }) {
  const n = betten == null ? 1 : Math.min(8, Math.max(1, betten));
  const reihe = n > 4 ? 4 : n, zeilen = Math.ceil(n / 4), b = Math.max(16, reihe * 7 + 3), h = 5 + zeilen * 8;
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      <path d={`M-1.5 ${-h}L${b / 2} ${-h - 9}L${b + 1.5} ${-h}z`} fill="#7F5A4A" stroke={rot ? C.rot : "none"} strokeWidth="1.5" />
      <path d={`M0 0V${-h}H${b}V0z`} fill="#2C4A60" stroke={rot ? C.rot : "none"} strokeWidth="1.5" />
      {Array.from({ length: n }, (_, i) => <rect key={i} x={(b - reihe * 7 + 2) / 2 + (i % 4) * 7} y={-h + 3 + Math.floor(i / 4) * 8} width="5" height="5" fill={i < belegt ? C.gold : "#0B1722"} stroke="#7E98AB" strokeWidth=".6" />)}
    </g>
  );
}

/** Une rangée de cases au-dessous de l'objet : une par place ou par jour, pleine = prise, vide = libre, rouge = de trop. */
const VOLL = new Set(["belegt", "vergeben", "fahrer", "zugesagt", "wartet"]);
const Punkte = ({ werte }) => <g>{werte.slice(0, 9).map((w, i) => <rect key={i} x={(i - Math.min(9, werte.length) / 2) * 7.5 + 1} y="8" width="5.5" height="5.5" rx="1" fill={w === "zuviel" ? C.rot : VOLL.has(w) ? C.gold : "#0B1722"} stroke={w === "wartet" ? "#FFB547" : "#C9D8E2"} strokeWidth=".8" fillOpacity={w === "wartet" ? 0.35 : 1} />)}</g>;

const ZETTEL = { beleg: "#FFE3AE", dokument: "#DCE7EE", antrag: "#BFE3F5", rechnung: "#C9F0DF", pruefung: "#E3D6FF", projekt: "#FFD9A0" };
/** Un objet du contrat, debout au point (0, 0) du sol : sa forme dit ce qu'il est ; son état est dit par le cercle et l'étiquette. */
export function Figur({ o }) {
  const b = o.bild || {}, rot = o.zustand === "blockiert";
  if (o.art === "person") return <Mensch art={b.art || (rot ? "weg" : "da")} />;
  if (o.art === "fahrzeug") return <g><Wagen x={-23} s={1.5} rot={rot} />{(b.sitze || b.tage) && <Punkte werte={b.sitze || b.tage} />}</g>;
  if (o.art === "bett" && b.naechte) return <g><path d="M-26 -3L2 11V5L-26 -9z" fill="#46637A" /><path d="M2 11L26 -1V-7L2 5z" fill="#33526B" /><path d="M-26 -9L-2 -21L26 -7L2 5z" fill="#DCE7EE" /><path d="M-23 -10L-10 -16.5L-3 -13L-16 -6.500z" fill="#fff" /><path d="M-26 -9V-20L-2 -32V-21z" fill="#8A6A4C" /><Punkte werte={b.naechte.map((x) => (x ? "belegt" : "frei"))} /></g>;
  if (o.art === "bett") return <Haus x={-14} s={1.15} betten={b.plaetze == null ? null : b.plaetze} belegt={b.belegt || 0} rot={rot} />;
  if (o.art === "schicht" || o.art === "baustelle") {
    const l = (b.leute || []).slice(0, 4);
    return <g><path d="M-33 -1L0 -17.5L33 -1L0 15.5z" fill="#31424C" /><path d="M-24 -9L14 10M-16 -13L22 6" stroke="#9FB3C2" strokeWidth="1.8" /><path d="M-23 -3l10 -5M-13 2l10 -5M-3 7l10 -5M7 12l10 -5" stroke="#6B5039" strokeWidth="2.4" />
      {b.steht ? <path d="M-15 2V-15M15 2V-15M-19 -15H19V-7H-19z" stroke="#8FA6B8" strokeWidth="1.8" fill="#1A3549" /> : l.length ? l.map((a, i) => <Mensch key={i} x={(i - (l.length - 1) / 2) * 15} art={a} />)
        : <g><path d="M-9 1L0 -24L9 1z" fill="#FFB547" /><path d="M-5.6 -9h11.2" stroke="#fff" strokeWidth="3.4" /></g>}
      {b.nacht && <path d="M27 -30a6 6 0 1 0 6 8a5 5 0 0 1-6-8z" fill={C.gold} />}</g>;
  }
  if (o.art === "material") return <g><path d="M-14 -4L0 3V-13L-14 -20z" fill="#8A6A4C" /><path d="M0 3L14 -4V-20L0 -13z" fill="#6B5039" /><path d="M-14 -20L0 -27L14 -20L0 -13z" fill="#C79A6B" /><path d="M-7 -23.500L7 -16.500" stroke="#F4E3C8" strokeWidth="2.6" /></g>;
  if (o.art === "signal") return <g><path d="M0 2V-22" stroke="#C9D4DC" strokeWidth="2.4" /><circle cx="0" cy="-27" r="7" fill={rot ? C.rot : "#FFB547"} /><circle cx="0" cy="-27" r="12" fill="none" stroke={rot ? C.rot : "#FFB547"} strokeOpacity=".5" strokeWidth="1.6" /></g>;
  if (o.art === "nachricht") return <g><path d="M-15 -26h30v18h-18l-6 7v-7h-6z" fill="#DCE7EE" /><path d="M-9 -20h18M-9 -14h11" stroke="#33526B" strokeWidth="2" /></g>;
  return <g><path d="M-10 2V-28h14l7 7V2z" fill={ZETTEL[o.art] || "#DCE7EE"} stroke="#33526B" /><path d="M4 -28v7h7" fill="none" stroke="#33526B" /><path d="M-6 -16h12M-6 -11h12M-6 -6h8" stroke="#33526B" strokeWidth="1.6" />{o.art === "pruefung" && <path d="M-5 -21l2.500 2.500 4-5" fill="none" stroke="#1F7A55" strokeWidth="2" />}</g>;
}
