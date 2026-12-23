// ============================================================
//  V2 · LAGE · RueckkehrBlock.jsx (C3 n°70, lot 3, 20.12.2026) — concept 16.2 l. 1219, 16.3 l. 1234, 16.7 l. 1270 :
//  dans la carte « Kennzahlen » de la Lage, les ressources de retour (date de réemploi) et les capacités par intervalle.
//  Clé concept:v2_rueckkehr_ecran_1220 : AUS → {} et null (l'écran à l'octet). Données réelles seulement (anschluss/lage.js
//  `rueckkehr`, passé au filtre des droits) ; copie ou simulation : rien ; ce qui manque : « nicht gelesen ».
//  Aucun id, aucune personne, aucun motif. Classes existantes seulement.
// ============================================================
import { tt } from "../../../../i18n.js";
import { rueckkehrEcranAn } from "../../anschluss/rueckkehrEcht1220.js";

/** À étaler dans la source réelle de la Lage (AUS : rien). */
export function rueckkehrDazu(l) {
  if (!rueckkehrEcranAn()) return {};
  return { rueckkehr: l && l.rueckkehr ? l.rueckkehr : null };
}

/** Rien de lu : ce qui manque et où c'est, sans cause inventée ; dit une fois (aussi quand les trois sources manquent). */
const UNGELESEN = "Dazu liegt hier gerade kein Stand vor. Den aktuellen Stand zeigen Fuhrpark und Material.";
const FEHLT = { fahrzeuge: "Hier liegt gerade kein Stand der Fahrzeuge vor. Er steht im Fuhrpark.", material: "Hier liegt gerade kein Stand des Materials vor. Er steht im Material.", kapazitaet: "Dafür fehlt gerade der Stand des Materials." };
const TOR = { fahrzeuge: ["/fuhrpark", "Fuhrpark öffnen"], material: ["/material", "Material öffnen"] };
const TEILE = [["fahrzeuge", "Fahrzeuge", "Kein Fahrzeug in der Werkstatt."], ["material", "Material zurück", "Kein Material draußen mit Rückgabe."], ["kapazitaet", "Material je Zeitraum", "Kein Material in dieser Woche geplant."]];

const oeffnen = (z) => { try { window.history.pushState({ josanOrt: z }, "", z); window.dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: z } })); } catch { /* sans fenêtre : rien */ } };   // le chemin de l'app (legacy/App.jsx, popstate)
const Tor = ({ k }) => (TOR[k] ? <button type="button" className="v2e-knopf" data-geste="v2l-rk-oeffnen" onClick={() => oeffnen(TOR[k][0])}>{tt(TOR[k][1])}</button> : null);
/** Le bloc (AUS : null ; copie ou simulation : null ; rien de lu : « nicht gelesen »). */
export function rueckkehrBlock(q) {
  if (!rueckkehrEcranAn() || !q || q.kopie !== false) return null;
  const r = q.rueckkehr;
  if (!TEILE.some(([k]) => r && r[k] && r[k].gelesen)) return <><h3>{tt("Rückkehr und Kapazität")}</h3><p className="v2l-leer" data-v2l-rueckkehr-leer="">{tt(UNGELESEN)}</p></>;
  return <><h3>{tt("Rückkehr und Kapazität")}</h3><div data-v2l-rueckkehr="">{TEILE.map(([k, name, leer]) => {
    const t = r && r[k];
    return <div key={k} data-v2l-rk={k}><p className="v2e-leise">{tt(name)}</p>{!t || !t.gelesen ? <><p className="v2l-leer">{tt(FEHLT[k])}</p><Tor k={k} /></>
      : t.zeilen.length ? <ul>{t.zeilen.map((z, i) => <li key={i}>{tt(z.text)}</li>)}</ul> : t.offen ? null : <p className="v2l-leer">{tt(leer)}</p>}{t && t.gelesen && t.offen ? <div data-v2l-rk-offen={t.offen.zeilen.length}><p>{tt(t.offen.satz)}</p>
        <details><summary>{tt(t.offen.zeilen.length === 1 ? "Eintrag zeigen" : `Alle ${t.offen.zeilen.length} zeigen`)}</summary><ul>{t.offen.zeilen.map((z, i) => <li key={i}>{tt(z)}</li>)}</ul></details>
        <Tor k={k} /></div> : null}</div>;
  })}</div></>;
}
