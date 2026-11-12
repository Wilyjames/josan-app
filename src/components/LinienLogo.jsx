// ============================================================
//  06.11.2026 · Fenêtre DESIGN — LE LOGO AU TRAIT (maquettes validées par
//  le propriétaire : docs/DESIGN/logo-accueil/, artefact 5rdCAFH44wzBCsFYr8Pmnv).
//  Les seuls traits du train du logo Josan-Bahnbetrieb : nez, pare-brise,
//  lignes de vitesse, rails — sans texte, qui s'effacent vers l'arrière.
//  Un SVG EN LIGNE : aucune image, aucune requête au démarrage.
//   · farbe "weiss"     : tout blanc ;
//   · farbe "weissgold" : blanc, l'arc, le pare-brise et le rail du bas en or
//                         (barre verticale, demande de le propriétaire) ;
//   · farbe "gold"      : tout or (écran de chargement, porte d'accueil) ;
//   · mini              : quatre traits épais, lisibles à 48 px ;
//   · animiert          : le tracé se dessine une fois ; "schleife" : en boucle ;
//   · mitSchrift        : JOSAN COCKPIT sous le trait (barre verticale).
// ============================================================
import { useId } from "react";

const VB = "24 76 560 236";
const HOEHE = 236 / 560;
// [d, épaisseur pleine, épaisseur mini (0 = absent du mini), or en "weissgold"]
const ZUEGE = [
  ["M580 150 C 460 130, 330 120, 250 127 C 175 135, 118 167, 92 199 C 81 214, 92 227, 118 225 L 580 186", 8, 20, false],
  ["M206 106 C 290 86, 400 88, 490 112", 6, 16, true],
  ["M134 168 C 150 150, 172 142, 204 140 L 192 160 C 172 162, 152 166, 134 168 Z", 6, 0, true],
  ["M232 158 C 330 141, 450 143, 580 160", 5.5, 0, false],
  ["M188 190 C 300 167, 430 163, 580 174", 5.5, 16, false],
  ["M84 242 C 220 232, 400 214, 580 196", 7, 0, false],
  ["M36 264 L 330 227", 5.5, 0, false],
  ["M58 286 L 440 232", 5.5, 18, false],
  ["M180 302 L 580 214", 6.5, 0, true],
];

const WEISS = [[0, "#fff", .35], [.14, "#fff", 1], [.72, "#fff", 1], [1, "#fff", 0]];
const WEISS_MATT = [[0, "#B8995E", .3], [.14, "#CDB585", .9], [.72, "#BFA36E", .9], [1, "#A88B55", 0]];   // 06.11.2026, le propriétaire : la barre, moins éclatante, plus dorée
const GOLD = [[0, "#C29A4B", .4], [.14, "#F3E3B8", 1], [.42, "#D9B36A", 1], [.72, "#C29A4B", 1], [1, "#A9823D", 0]];

const ZEICHNEN_CSS = (schleife) => `
.linien-zeichnen path{stroke-dasharray:1;stroke-dashoffset:1;animation:${schleife
  ? "linienSchleife 3.6s cubic-bezier(.65,0,.35,1) infinite"
  : "linienZeichnen 2.8s cubic-bezier(.65,0,.35,1) forwards"}}
${[2, 3, 4, 5, 6, 7, 8, 9].map((n) => `.linien-zeichnen path:nth-child(${n}){animation-delay:${((n - 1) * .12).toFixed(2)}s}`).join("")}
@keyframes linienZeichnen{to{stroke-dashoffset:0}}
@keyframes linienSchleife{0%{stroke-dashoffset:1;opacity:1}38%{stroke-dashoffset:0;opacity:1}82%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
@media (prefers-reduced-motion:reduce){.linien-zeichnen path{animation:none;stroke-dashoffset:0}}`;

function Verlauf({ id, stops }) {
  return (<linearGradient id={id} gradientUnits="userSpaceOnUse" x1="24" y1="0" x2="584" y2="0">
    {stops.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}
  </linearGradient>);
}

export default function LinienLogo({ farbe = "weiss", mini = false, breite = 136, animiert = false, mitSchrift = false, className = "", style }) {
  const basis = "ll" + String(useId()).replace(/[^A-Za-z0-9]/g, "");
  const wId = basis + "-w", gId = basis + "-g";
  const grund = farbe === "gold" ? gId : wId;
  const zuege = ZUEGE.filter((z) => !mini || z[2] > 0);
  const zeichnen = !!animiert;
  const svg = (
    <svg viewBox={VB} width={breite} height={Math.round(breite * HOEHE)} fill="none" strokeLinecap="round" strokeLinejoin="round"
      role="img" aria-label="Josan-Bahnbetrieb" className={zeichnen ? "linien-zeichnen" : undefined} style={{ display: "block", overflow: "visible" }}>
      <defs>
        {farbe !== "gold" && <Verlauf id={wId} stops={farbe === "weissgold" ? WEISS_MATT : WEISS} />}
        {farbe !== "weiss" && <Verlauf id={gId} stops={GOLD} />}
      </defs>
      <g stroke={`url(#${grund})`}>
        {zuege.map(([d, voll, klein, gold]) => (
          <path key={d} d={d} strokeWidth={mini ? klein : voll} pathLength={zeichnen ? 1 : undefined}
            stroke={farbe === "weissgold" && gold ? `url(#${gId})` : undefined} />
        ))}
      </g>
    </svg>
  );
  return (
    <span className={("linien-logo " + className).trim()} style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", gap: 8, ...style }}>
      {zeichnen && <style>{ZEICHNEN_CSS(animiert === "schleife")}</style>}
      {svg}
      {mitSchrift && (
        <span className="linien-schrift" style={{ display: "flex", alignItems: "baseline", gap: 8, lineHeight: 1 }}>
          <b>JOSAN</b><i>COCKPIT</i>
        </span>
      )}
    </span>
  );
}
