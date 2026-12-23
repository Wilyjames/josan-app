// ============================================================
//  r3638 · K1-BAU-MATUX (Inhaber 01.11.2026) — DIE KACHEL, DIE SICH ÖFFNET.
//
//  Die App hatte sieben Abschriften derselben Kachel (`function Kpi`, eine je
//  Schirm) ; nur die von App.jsx kannte `onOpen` (C-2, 04.09.2026). Diese
//  Komponente ist dieselbe Kachel, für die Module :
//   · `onOpen` fehlt → genau die Kachel von heute (kein Zeiger, keine Rolle) ;
//   · `onOpen` da   → `kpi klickbar`, role="button", tabIndex 0, Enter und
//     Leertaste öffnen ; Zeiger, Hover und Fokusring kommen aus der
//     bestehenden Regel `.kpi.klickbar` (styles.js) ;
//   · `sub` : ein kurzer Untertitel unter dem Wort (`.kpi-sub`, besteht).
//  Klassen : nur bestehende (kpi, ka, kpi-row, kv, kl, kpi-sub, kic).
// ============================================================
import { zahlOderStrich } from "../lib/planUngelesen.js"; import { tt } from "../i18n.js";

/** Die Zusatz-Eigenschaften einer öffnenden Kachel ; {} ohne Ziel. */
function kpiKlick(onOpen, titel = "Öffnen") {
  if (typeof onOpen !== "function") return {};
  return {
    role: "button", tabIndex: 0, title: tt(titel), onClick: onOpen,
    onKeyDown: (ev) => { if (ev && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault && ev.preventDefault(); onOpen(); } },
  };
}

export default function KpiKachel({ l, v, c, ic = null, sub = null, onOpen = null, titel = "Öffnen", anker = undefined }) {
  const auf = kpiKlick(onOpen, titel);
  return (
    <div className={onOpen ? "kpi klickbar" : "kpi"} data-anker={anker} {...auf}>
      {/* ============================================================
          12.11.2026 · W9-CONTRASTE, famille 5 (160 cas, 5 audits).
          Le CHIFFRE ne prend plus la teinte de `c`. `c` est une couleur de la
          palette CLAIRE (src/styles/tokens.js), et `lesbar()` la rend lisible
          SUR DU CLAIR : posée en ligne, elle battait [data-theme=dark] et le
          chiffre tombait à 2,36:1 sur la surface sombre (mesuré, 56 nœuds).
          La feuille de la refonte dit déjà ce que doit être ce chiffre —
          `.kpi .kv{color:var(--tinte)}` (styles/refonte/dispo.js) — et c'est le
          style en ligne qui l'empêchait de s'appliquer. On le retire : le
          chiffre se lit à l'encre du thème, dans les deux thèmes.
          LA TEINTE N'EST PAS PERDUE : elle reste sur la barre `.ka`, à côté,
          qui est précisément le repère de couleur de la tuile.
          ============================================================ */}
      <div className="ka" style={{ background: c || "var(--tinte)" }} />
      <div className="kpi-row"><div className={"kv" + (String(v ?? "").length > 10 ? " long" : "")}>{zahlOderStrich(v)}</div>
        {ic ? <span className="kic" style={{ color: "var(--tx-muted)" }}>{ic}</span> : null}</div>
      <div className="kl">{tt(l)}</div>
      {sub ? <span className="kpi-sub">{tt(sub)}</span> : null}
    </div>
  );
}
