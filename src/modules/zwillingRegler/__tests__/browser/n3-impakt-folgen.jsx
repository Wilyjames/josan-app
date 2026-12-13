// ============================================================
//  Z1 · N3 « reste Q2 », 6.P1 (13.12.2026) — SCÈNE « l'aperçu d'impact dit lit, Einweisung, matériel » (captures).
//  DONNÉES INVENTÉES, aucun réseau. Le VRAI aperçu (ImpaktVorschau), ouvert, sous trois gestes de la maison : Schichttausch,
//  Plan senden, Rückmeldung (Bestätigung). Les conséquences sont calculées par la vraie règle (impaktFolgen.js) sur une
//  semaine et des Unterkünfte inventées. ?dark=1 · ?alt=1 (habit ziv- d'hier au lieu du premium) · ?aus=1 (clé N3 éteinte)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import ImpaktVorschau from "../../etape5/ImpaktVorschau.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank({ "entscheidungen:tausch_offen": "an", "zwilling:modul_band_1213": "an", ...(q.get("alt") === "1" ? {} : { "zwilling:premium_ueberall_1213": "an" }),
  ...(q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" }) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const reihe = (tage, name, maId) => ({ perDay: Array.from({ length: 7 }, (_, t) => (tage.includes(t) ? { funktion: "300 SAS", gemeldet: name, abgerechnet: "", auto: "", maId, abMaId: "" } : leer())) });
const WOCHE = { tag: "KW51", monday: "2026-12-14", blocks: [
  { titles: ["", "", "Bf Talheim", "Bf Talheim", "", "", ""], addr: "Bahnhofstr. 1, 74388 Talheim",
    days: [{}, {}, { uhrzeit: "06:00-14:00", z: { einweisung: { pflicht: true } } }, { uhrzeit: "06:00-14:00", z: { einweisung: { pflicht: true, status: "erfolgt", akteur: "EL", zeit: "2026-12-15T07:00", quelle: "hand" } } }, {}, {}, {}],
    pers: [reihe([2, 3], "Lio Fenn", "t-lio"), reihe([2, 3], "Ina Kessler", "t-ina")],
    mat: [{ tag: 2, name: "Handfunkgerät", menge: "1", status: "", standort: "", empfaenger: "Lio Fenn", empfaengerId: "t-lio", einheit: "Stk" },
      { tag: 3, name: "Warnweste", menge: "2", status: "", standort: "", empfaenger: "Tom Achterberg", empfaengerId: "t-tom", einheit: "Stk" }] },
] };
const UK = [
  { id: "u1", name: "Pension Talblick", baustelle: "Bf Talheim", belegungen: [{ id: "b1", maId: "t-lio", name: "Lio Fenn", von: "2026-12-14", bis: "2026-12-18" }] },
  { id: "u2", name: "Haus am Ring", baustelle: "Bf Neckarau", belegungen: [{ id: "b2", maId: "t-ole", name: "Ole Brandt", von: "2026-12-14", bis: "2026-12-18" }, { id: "b3", maId: "t-ina", name: "Ina Kessler", von: "2026-12-14", bis: "2026-12-18" }] },
];
const DATEN = { wochen: new Map([["KW51", WOCHE]]), unterkuenfte: UK };
const WELT = { jetzt: "2026-12-13T08:00:00.000Z", tauschOffen: [{ id: "t1", tag: "2026-12-12" }], bestaetigungOffen: 2, problemSchichten: [] };
const T = { id: "t1", typ: "tausch", status: "beantragt", name: "Lio Fenn", mitarbeiterId: "t-lio", zielMitarbeiterId: "t-ole", zielName: "Ole Brandt",
  schichtRef: { weekTag: "KW51", block: 0, tag: 2, pi: 0, baustelle: "Bf Talheim", uhrzeit: "06:00-14:00" } };
const E = [{ id: "KW51_0_2_0", name: "Lio Fenn", maId: "t-lio", baustelle: "Bf Talheim", uhrzeit: "06:00-14:00", weekTag: "KW51" },
  { id: "KW51_0_2_1", name: "Ina Kessler", maId: "t-ina", baustelle: "Bf Talheim", uhrzeit: "06:00-14:00", weekTag: "KW51" },
  { id: "KW51_0_3_1", name: "Ina Kessler", maId: "t-ina", baustelle: "Bf Talheim", uhrzeit: "06:00-14:00", weekTag: "KW51" }];
const L = { zuSenden: ["Lio Fenn", "Ina Kessler"], einsaetze: E };
const gemein = { welt: WELT, profil: "einsatzleiter", lektionen: [], an: true, folgenDaten: DATEN };

const karte = ({ titel, zeile, knoepfe, children }) => (
  <section className="sec"><div className="sec-b"><div className="kf-item orange" style={{ marginTop: 8 }}>
    <div><b>{titel}</b> · {zeile}</div><div className="fakt" style={{ marginTop: 8 }}>{knoepfe}</div>{children}
  </div></div></section>
);
createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content" data-szene="n3-impakt-folgen">
    {karte({ titel: "🔄 Schichttausch", zeile: "Lio Fenn · mit Ole Brandt · Mi 16.12. · Bf Talheim",
      knoepfe: <><button className="btn-ghost sm">👁 In Prüfung nehmen</button><button className="btn-prim sm">✓ Genehmigen</button><button className="btn-ghost sm">✕ Ablehnen</button></>,
      children: <ImpaktVorschau geste="tausch" antrag={T} {...gemein} /> })}
    <section className="sec"><div className="sec-b">
      <div className="geld-banner no-print reihe"><b>📨 Plan senden</b><span className="fns">2 / 2 haben den Plan noch nicht erhalten</span><button className="linkbtn">Plan an alle senden (2)</button></div>
      <ImpaktVorschau geste="plan_senden" lage={L} {...gemein} /></div></section>
    <section className="sec"><div className="sec-b"><div className="ub-erf">
      <div className="ub-erf-h">Antwort des Mitarbeiters übernehmen · Ina Kessler</div>
      <div className="ub-erf-row"><button className="bst-ok">✓ Ganze Woche bestätigt</button><button className="bst-nein solid">✕ Ganze Woche abgelehnt</button></div>
      <ImpaktVorschau geste="bestaetigung" einsaetze={E.slice(1)} {...gemein} /></div></div></section>
  </div></main></div>,
);
setTimeout(() => { for (const d of document.querySelectorAll(".ziv, .zp-impakt")) d.open = true; }, 80);
