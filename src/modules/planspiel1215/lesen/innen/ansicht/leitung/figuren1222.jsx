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

/** La scène d'une Schicht, sur la voie : ses personnes (4 au plus, le reste est écrit), son véhicule, son logement, le ciel. */
export function SchichtBild({ s, fahrzeugRot = false }) {
  const n = s.leute.length, plaetze = s.soll && s.soll > n ? s.soll - n : n ? 0 : 2;
  const leute = s.storniert ? [] : [...s.leute.map((l) => (l.abwesend ? "weg" : l.bestaetigt === false ? "offen" : "da")), ...Array.from({ length: plaetze }, () => "leer")].slice(0, 4);
  return (
    <svg className="el-bild" viewBox="0 0 128 46" aria-hidden="true" focusable="false">
      {s.nacht ? <><path d="M116 6a6 6 0 1 0 6 8a5 5 0 0 1-6-8z" fill={C.gold} /><g fill="#B9CEDC"><circle cx="98" cy="8" r=".9" /><circle cx="84" cy="5" r=".7" /><circle cx="60" cy="7" r=".8" /></g></> : <circle cx="117" cy="9" r="5" fill={C.gold} />}
      <g transform="translate(0 45)">
        {!s.storniert && s.haeuser.length > 0 && <Haus x={106} s={0.95} betten={2} belegt={2} />}
        {!s.storniert && s.fahrzeuge.length > 0 && <Wagen x={69} rot={fahrzeugRot} />}
        {leute.map((a, i) => <Mensch key={i} x={12 + i * 15} art={a} />)}
        {s.storniert && <path d="M6 0V-16M34 0V-16M2 -16H38V-9H2z" stroke="#8FA6B8" strokeWidth="1.6" fill="#13283A" />}
      </g>
    </svg>
  );
}
