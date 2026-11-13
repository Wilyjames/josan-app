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
import { tt } from "../i18n.js";
import { C } from "../styles.js";
import { lesbar, lesbarTinte } from "../lib/farbeLesbar.js";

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
  // M3.css-divers 11.11 : l'or clair (C.prim) n'a que 2,36:1 sur blanc pour le chiffre ; comme la Kpi de App.jsx
  // (C.prim → C.primDeep pour le texte), le chiffre et l'icône prennent l'or profond ; le liseré garde C.prim.
  const tinte = c === C.prim ? C.primDeep : c;
  return (
    <div className={onOpen ? "kpi klickbar" : "kpi"} data-anker={anker} {...auf}>
      <div className="ka" style={{ background: c || C.ink }} />
      <div className="kpi-row"><div className={"kv" + (String(v ?? "").length > 10 ? " long" : "")} style={{ color: tinte ? lesbar(tinte) : lesbarTinte(C.ink) }}>{v}</div>
        {ic ? <span className="kic" style={{ color: lesbar(tinte || C.slate) }}>{ic}</span> : null}</div>
      <div className="kl">{tt(l)}</div>
      {sub ? <span className="kpi-sub">{tt(sub)}</span> : null}
    </div>
  );
}
