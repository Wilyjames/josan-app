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

const TEILE = [["fahrzeuge", "Fahrzeuge", "Kein Fahrzeug in der Werkstatt."], ["material", "Material zurück", "Kein Material draußen mit Rückgabe."], ["kapazitaet", "Material je Zeitraum", "Kein Material in dieser Woche geplant."]];

/** Le bloc (AUS : null ; copie ou simulation : null ; rien de lu : « nicht gelesen »). */
export function rueckkehrBlock(q) {
  if (!rueckkehrEcranAn() || !q || q.kopie !== false) return null;
  const r = q.rueckkehr;
  return <><h3>{tt("Rückkehr und Kapazität")}</h3><div data-v2l-rueckkehr="">{TEILE.map(([k, name, leer]) => {
    const t = r && r[k];
    return <div key={k} data-v2l-rk={k}><p className="v2e-leise">{tt(name)}</p>{!t || !t.gelesen ? <p className="v2l-leer">{tt("nicht gelesen")}</p>
      : t.zeilen.length ? <ul>{t.zeilen.map((z, i) => <li key={i}>{tt(z.text)}</li>)}</ul> : <p className="v2l-leer">{tt(leer)}</p>}</div>;
  })}</div></>;
}
