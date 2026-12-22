// ============================================================
//  P-INNEN-UNIVERS · 20.12.2026 — LE DESSIN D'UN INTÉRIEUR (ordre n°92 : « L'intérieur, c'est toujours la liste »).
//  Même style que la ville (docs/planspiel-1215/plan/p3-karte.js) : nuit ps1215, sol en losange, bâtiments isométriques (deux
//  façades, un toit, des fenêtres allumées), rues sombres, couleurs MINT / GELB / ROT / STAHL / GLAS de la ville.
//  L'élément au centre (la tour de verre, son nom, son Stand) ; autour, un quartier par sorte d'objet lu, une maison par objet,
//  le toit à la couleur de son état + l'icône de l'état (jamais la couleur seule) ; les Abläufe en cours = tours ; les Signale
//  actifs = balises. Rien n'est inventé : le dessin vient du modèle (universModell.js), lui-même lu dans l'intérieur.
//  Deux dessins dans le DOM : large (≥ 48em) et téléphone (en colonnes) ; le CSS n'en montre qu'un. Pas de hook, pas d'état.
//  Chaque maison est un bouton (role, tabindex, Entrée/Espace) → onWahl({ art, item }) ; « +n weitere » → onWahl({ art: "liste" }).
// ============================================================
import React from "react";
import { kwText, datumText } from "../InnenAnsicht.jsx";

// palette de la ville (p3-karte.js l.32 et quader)
export const FARBE = Object.freeze({ MINT: "#3FE0B0", GELB: "#FFB547", ROT: "#FF5A4E", STAHL: "#7FA0B8", GLAS: "#9FEAFF", BLAU: "#7CC0FF", GOLD: "#FFD27A" });
export const TON_FARBE = Object.freeze({ gefahr: FARBE.ROT, warn: FARBE.GELB, ok: FARBE.MINT, neutral: FARBE.STAHL });
export const TON_ICON = Object.freeze({ gefahr: "!", warn: "◷", ok: "✓", neutral: "·" });
export const TON_WORT = Object.freeze({ gefahr: "Achtung", warn: "Offen", ok: "In Ordnung", neutral: "Ohne Zustand" });

export const UNIVERS_BILD_CSS = `
.pu-bild{display:block;margin:0 0 .75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:radial-gradient(ellipse at 50% 40%,#0E2232 0%,#08121B 70%);overflow:hidden}
.pu-bild svg{display:block;width:100%;height:auto}
.pu-bild .pu-schmal{display:none}
@media (max-width:47.99em){.pu-bild .pu-breit{display:none}.pu-bild .pu-schmal{display:block}}
.pu-bild text{font-family:var(--jf);fill:#DDEBF3}
.pu-bild .pu-mt{font-size:var(--fs-2xl,1.375rem);font-weight:700;fill:#F2F7FA}
.pu-bild .pu-ms{font-size:var(--fs-sm,.8125rem);fill:#8FA6B8}
.pu-bild .pu-leer{font-size:var(--fs-xl,1.125rem);font-weight:650;fill:#F2F7FA}
.pu-bild .pu-q{font-size:var(--fs-md,.875rem);font-weight:650;fill:#DDEBF3}
.pu-bild .pu-i{font-size:var(--fs-sm,.8125rem);font-weight:700}
.pu-bild .pu-m{font-size:var(--fs-sm,.8125rem);fill:#9FEAFF;text-decoration:underline}
.pu-bild [role=button]{cursor:pointer;outline:none}
.pu-bild [role=button]:hover .pu-dach,.pu-bild [role=button]:focus-visible .pu-dach{stroke:#FFFFFF;stroke-width:1.5}
.pu-bild [role=button]:focus-visible .pu-fokus{stroke:#9FEAFF;stroke-width:2;fill:none}
.pu-bild .pu-fokus{fill:none;stroke:none}
`;

const QUELLEN_CSS = `.pu-bild .pu-quellen{padding:.5rem 1rem .75rem;font-size:var(--fs-sm,.8125rem);color:#DDEBF3}
.pu-bild .pu-quellen summary{cursor:pointer;min-height:2.75rem;display:flex;align-items:center;font-weight:650}
.pu-bild .pu-quellen summary::before{content:"▸";margin-right:.5rem}.pu-bild .pu-quellen[open] summary::before{content:"▾"}
.pu-bild .pu-quellen summary:focus-visible{outline:.125rem solid #9FEAFF;outline-offset:.125rem}
.pu-bild .pu-quellen ul{margin:0;padding:0 0 0 1.25rem;display:grid;gap:.375rem;line-height:1.45}`;   // C2-PLAN-QUELLEN 1222

const f1 = (n) => (Math.round(n * 10) / 10).toString();
const hash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

/** Un bâtiment isométrique (géométrie de quader, p3-karte.js) : empreinte en losange de demi-largeur w, hauteur h. */
export function Quader({ x, y, w, h, l = "#1F3D52", r = "#132A3B", t = "#2F5870", saat = 1, licht = 0.55, kante = null }) {
  const b = w / 2;
  const P1 = [x - w, y], P2 = [x, y + b], P3 = [x + w, y], P4 = [x, y - b];
  const fen = [];
  if (h > 12) {
    for (let k = 6, z = 0; k < h - 4; k += 7, z += 1) {
      for (let c = 0; c < 2; c += 1) {
        const tt = (c + 0.5) / 2;
        if (hash(c, z, saat) < licht) fen.push(<path key={`l${z}${c}`} d={`M${f1(P1[0] + tt * w - 1.6)} ${f1(P1[1] + tt * b - k - 0.8)}l3.2 1.6v-3l-3.2 -1.6z`} fill="#FFE3AE" fillOpacity={(0.55 + hash(c, z, saat) * 0.4).toFixed(2)} />);
        if (hash(c, z, saat + 9) < licht * 0.8) fen.push(<path key={`r${z}${c}`} d={`M${f1(P2[0] + tt * w - 1.6)} ${f1(P2[1] - tt * b - k + 0.8)}l3.2 -1.6v-3l-3.2 1.6z`} fill="#DDF3FF" fillOpacity={(0.35 + hash(c, z, saat + 9) * 0.5).toFixed(2)} />);
      }
    }
  }
  return (
    <g>
      <path d={`M${f1(P1[0])} ${f1(P1[1])}L${f1(P2[0])} ${f1(P2[1])}V${f1(P2[1] - h)}L${f1(P1[0])} ${f1(P1[1] - h)}z`} fill={l} />
      <path d={`M${f1(P2[0])} ${f1(P2[1])}L${f1(P3[0])} ${f1(P3[1])}V${f1(P3[1] - h)}L${f1(P2[0])} ${f1(P2[1] - h)}z`} fill={r} />
      {fen}
      <path className="pu-dach" d={`M${f1(P1[0])} ${f1(P1[1] - h)}L${f1(P4[0])} ${f1(P4[1] - h)}L${f1(P3[0])} ${f1(P3[1] - h)}L${f1(P2[0])} ${f1(P2[1] - h)}z`} fill={t} />
      {kante && <path d={`M${f1(P1[0])} ${f1(P1[1] - h)}L${f1(P2[0])} ${f1(P2[1] - h)}L${f1(P3[0])} ${f1(P3[1] - h)}`} fill="none" stroke={kante} strokeWidth="1.4" strokeLinejoin="round" />}
    </g>
  );
}

/** Le sol d'un quartier : deux losanges (comme les places de la ville). */
export const Sol = ({ x, y, la, lb }) => (
  <g>
    <path d={`M${x - la} ${y}L${x} ${y - lb}L${x + la} ${y}L${x} ${y + lb}z`} fill="#1B2A33" />
    <path d={`M${x - la + 8} ${y}L${x} ${y - lb + 4}L${x + la - 8} ${y}L${x} ${y + lb - 4}z`} fill="#24343D" />
  </g>
);

export function Knopf({ label, onWahl, wahl, children }) {
  const los = () => { if (typeof onWahl === "function") onWahl(wahl); };
  return (
    <g role="button" tabIndex={0} aria-label={label} onClick={los}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); los(); } }}>
      <title>{label}</title>
      {children}
    </g>
  );
}

/** Une maison (objet), une tour (Ablauf en cours) ou une balise (Signal actif). */
export function Haus({ x, y, art, item, saat, onWahl }) {
  if (art === "ablauf") {
    const label = `Ablauf: ${item.titel} · ${item.laufend.toLocaleString("de-DE")} laufend`;
    return (
      <Knopf label={label} onWahl={onWahl} wahl={{ art, item }}>
        <Quader x={x} y={y} w={10} h={34} t={FARBE.BLAU} l="#22323F" r="#16242F" saat={saat} licht={0.7} kante="#9FB6C6" />
        <rect className="pu-fokus" x={x - 13} y={y - 44} width="26" height="52" rx="4" />
      </Knopf>
    );
  }
  if (art === "signal") {
    const label = `Signal: ${item.titel} · ${item.anzahl.toLocaleString("de-DE")}`;
    return (
      <Knopf label={label} onWahl={onWahl} wahl={{ art, item }}>
        <ellipse cx={x} cy={y} rx="9" ry="4.5" fill="#02080D" fillOpacity=".5" />
        <path d={`M${x} ${y}V${y - 22}`} stroke="#C9D4DC" strokeWidth="1.4" />
        <circle className="pu-dach" cx={x} cy={y - 25} r="5" fill={FARBE.GELB} />
        <text className="pu-i" x={x} y={y - 33} textAnchor="middle" style={{ fill: FARBE.GELB }}>{TON_ICON.warn}</text>
        <rect className="pu-fokus" x={x - 11} y={y - 46} width="22" height="52" rx="4" />
      </Knopf>
    );
  }
  const f = TON_FARBE[item.ton] || FARBE.STAHL;
  const label = `${item.titel} · ${item.zustandText}`;
  return (
    <Knopf label={label} onWahl={onWahl} wahl={{ art: "objekt", item }}>
      <ellipse cx={x + 1} cy={y + 2} rx="13" ry="6.5" fill="#02080D" fillOpacity=".45" />
      <Quader x={x} y={y} w={11} h={17} t={f} saat={saat} licht={0.6} />
      <text className="pu-i" x={x} y={y - 26} textAnchor="middle" style={{ fill: f }} aria-hidden="true">{TON_ICON[item.ton] || TON_ICON.neutral}</text>
      <rect className="pu-fokus" x={x - 12} y={y - 34} width="24" height="42" rx="4" />
    </Knopf>
  );
}

/** Les quartiers à dessiner : une sorte d'objet chacun, puis les Abläufe en cours, puis les Signale actifs (seulement s'il y en a). */
export function quartiere(modell) {
  if (!modell) return [];
  const q = modell.gruppen.map((g) => ({ art: "objekt", schluessel: `objekte:${g.art}`, titel: g.titel, anzahl: g.anzahl, haeuser: g.objekte, mehr: g.mehr }));
  if (modell.ablaeufe.length) q.push({ art: "ablauf", schluessel: "ablaeufe", titel: "Abläufe laufen", anzahl: modell.ablaeufe.length + modell.ablaeufeMehr, haeuser: modell.ablaeufe, mehr: modell.ablaeufeMehr });
  if (modell.signale.length) q.push({ art: "signal", schluessel: "signale", titel: "Signale", anzahl: modell.signale.length + modell.signaleMehr, haeuser: modell.signale, mehr: modell.signaleMehr });
  return q;
}

function Quartier({ q, x, y, qi, onWahl, nurBild = false }) {
  const pos = q.haeuser.map((item, i) => {
    const c = i % 4, r = Math.floor(i / 4);
    return { item, i, x: x + (c - 1.5 - (r - 1)) * 23, y: y + (c - 1.5 + (r - 1)) * 11.5 };
  }).sort((a, b) => a.y - b.y || a.x - b.x);
  return (
    <g data-quartier={q.schluessel}>
      {nurBild ? (
        // P-INNEN-NUR-BILD : le sol du quartier l'ouvre aussi (au clic ; au clavier, c'est son nom, plus bas)
        <g onClick={() => { if (typeof onWahl === "function") onWahl({ art: "quartier", schluessel: q.schluessel, seite: 0 }); }} style={{ cursor: "pointer" }} aria-hidden="true">
          <Sol x={x} y={y} la={100} lb={50} />
        </g>
      ) : <Sol x={x} y={y} la={100} lb={50} />}
      {pos.map((p) => <Haus key={`${q.schluessel}-${p.i}`} x={p.x} y={p.y} art={q.art} item={p.item} saat={qi * 31 + p.i} onWahl={onWahl} />)}
      {nurBild ? (
        <Knopf label={`Quartier öffnen: ${q.titel} · ${q.anzahl.toLocaleString("de-DE")}`} onWahl={onWahl} wahl={{ art: "quartier", schluessel: q.schluessel, seite: 0 }}>
          <text className="pu-q" x={x} y={y + 74} textAnchor="middle">{`${q.titel} · ${q.anzahl.toLocaleString("de-DE")}`}</text>
          <rect className="pu-fokus" x={x - 90} y={y + 60} width="180" height="20" rx="4" />
        </Knopf>
      ) : <text className="pu-q" x={x} y={y + 74} textAnchor="middle">{`${q.titel} · ${q.anzahl.toLocaleString("de-DE")}`}</text>}
      {q.mehr > 0 && nurBild && (
        <Knopf label={`${q.titel}: ${q.mehr.toLocaleString("de-DE")} weitere im Bild zeigen`} onWahl={onWahl} wahl={{ art: "quartier", schluessel: q.schluessel, seite: 0 }}>
          <text className="pu-m" x={x} y={y + 94} textAnchor="middle">{`+${q.mehr.toLocaleString("de-DE")} weitere`}</text>
          <rect className="pu-fokus" x={x - 50} y={y + 80} width="100" height="20" rx="4" />
        </Knopf>
      )}
      {q.mehr > 0 && !nurBild && (
        <Knopf label={`${q.titel}: ${q.mehr.toLocaleString("de-DE")} weitere in der Liste`} onWahl={onWahl} wahl={{ art: "liste", schluessel: q.schluessel }}>
          <text className="pu-m" x={x} y={y + 94} textAnchor="middle">{`+${q.mehr.toLocaleString("de-DE")} weitere`}</text>
          <rect className="pu-fokus" x={x - 50} y={y + 80} width="100" height="20" rx="4" />
        </Knopf>
      )}
    </g>
  );
}

function Mitte({ modell, x, y }) {
  const stand = `Stand ${modell.heute !== "nicht gelesen" ? datumText(modell.heute) : "nicht gelesen"} · ${kwText(modell.kw)}`;
  return (
    <g data-mitte="">
      <ellipse cx={x} cy={y} rx="118" ry="59" fill={FARBE.GLAS} fillOpacity=".06" stroke={FARBE.GLAS} strokeOpacity=".22" strokeWidth="1.5" />
      <ellipse cx={x} cy={y} rx="84" ry="42" fill="none" stroke={FARBE.GLAS} strokeOpacity=".3" />
      <Sol x={x} y={y} la={62} lb={31} />
      <Quader x={x} y={y} w={34} h={88} l="#2A5670" r="#1A3B52" t="#9FEAFF" saat={7} licht={0.7} kante="#DDF6FF" />
      <text className="pu-mt" x={x} y={y + 66} textAnchor="middle">{modell.titel}</text>
      <text className="pu-ms" x={x} y={y + 86} textAnchor="middle">{stand}</text>
      {modell.leer && <text className="pu-leer" x={x} y={y + 116} textAnchor="middle" role="status">{modell.leer}</text>}
    </g>
  );
}

const Strasse = ({ von, nach }) => {
  const d = `M${f1(von[0])} ${f1(von[1])}L${f1(nach[0])} ${f1(nach[1])}`;
  return <g><path d={d} stroke="#071620" strokeOpacity=".88" strokeWidth="14" strokeLinecap="round" /><path d={d} stroke={FARBE.GLAS} strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="6 8" /></g>;
};

/** Positions : large = un anneau autour du centre ; téléphone = le centre en haut, deux quartiers par rangée. */
export function lage(n, breit) {
  if (breit) {
    const W = 1200, H = 720, cx = 600, cy = 320;
    const pos = Array.from({ length: n }, (_, i) => { const w = ((-150 + (i * 360) / Math.max(n, 1)) * Math.PI) / 180; return [cx + Math.cos(w) * 410, cy + Math.sin(w) * 215]; });
    return { W, H, mitte: [cx, cy], pos };
  }
  const W = 400, cx = 200, cy = 170, rows = Math.ceil(n / 2);
  const pos = Array.from({ length: n }, (_, i) => [n === 1 ? 200 : i % 2 === 0 ? 101 : 299, 395 + Math.floor(i / 2) * 190]);
  return { W, H: rows ? 395 + rows * 190 - 60 : 340, mitte: [cx, cy], pos };
}

function Szene({ modell, breit, onWahl, nurBild = false }) {
  const qs = quartiere(modell);
  const { W, H, mitte, pos } = lage(qs.length, breit);
  return (
    <svg className={breit ? "pu-breit" : "pu-schmal"} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Bild: ${modell.titel}`}>
      {qs.map((q, i) => <Strasse key={`s${q.schluessel}`} von={mitte} nach={pos[i]} />)}
      <Mitte modell={modell} x={mitte[0]} y={mitte[1]} />
      {qs.map((q, i) => <Quartier key={q.schluessel} q={q} x={pos[i][0]} y={pos[i][1]} qi={i} onWahl={onWahl} nurBild={nurBild} />)}
    </svg>
  );
}

/** `nurBild` (clé fix:planspiel_innen_nur_bild_1220) : le nom de chaque quartier et son sol l'ouvrent (→ onWahl({ art: "quartier" })),
 *  « +n weitere » aussi ; sans `nurBild`, le dessin d'hier à l'octet. */
export default function UniversBild({ modell, onWahl, nurBild = false }) {
  if (!modell) return null;
  return (
    <div className="pu-bild" data-objekte={modell.objekteZahl}>
      <style>{UNIVERS_BILD_CSS}</style>
      <Szene modell={modell} breit onWahl={onWahl} nurBild={nurBild} />
      <Szene modell={modell} breit={false} onWahl={onWahl} nurBild={nurBild} />
      {Array.isArray(modell.belege1222) && <details className="pu-quellen"><style>{QUELLEN_CSS}</style><summary>{`Belege, Fotos und Dokumente (${modell.belege1222.length.toLocaleString("de-DE")})`}</summary><ul>{modell.belege1222.map((w) => <li key={w.id}><b>{w.name}</b>{`: ${w.zahlText}. ${w.satz}`}</li>)}</ul></details>}
      {Array.isArray(modell.quellenTexte) && <details className="pu-quellen"><style>{QUELLEN_CSS}</style><summary>{`Hinweise zu den Daten (${modell.quellenTexte.length.toLocaleString("de-DE")})`}</summary><ul>{modell.quellenTexte.map((t) => <li key={t}>{t}</li>)}</ul></details>}
    </div>
  );
}
