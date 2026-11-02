// ============================================================
//  BAUSTELLEN-POSTFACH · DIE ORDNUNG : Baustelle → Kalenderwoche.
//
//  Inhaber, 31.10.2026 (~09:30Z, laut Auftrag des Koordinators, diktiert) :
//  « Même le Kraftstoff, on doit avoir dans le Baustelle postfach, tout doit
//  être classé. … je veux un système d'ordre dans les modules. … Tout doit
//  être bien sortiert. »
//
//  Das Postfach öffnet einen KASTEN (eine Baustelle in einer Woche). Die
//  Auswahl war eine Liste nach Datum, in der dieselbe Baustelle Woche für
//  Woche zwischen anderen verstreut lag. Hier wird sie geordnet : je Baustelle
//  (derselbe Schlüssel wie die Ordnungsleiste, `baustelleSchluessel`), darin
//  nach KW ; und für einen gewählten Kasten : die vorige und die nächste KW
//  DERSELBEN Baustelle, und der Kasten der laufenden KW.
//  KW nur über `kwVon`/`kwLabel`/`kwSchluessel` der gemeinsamen Navigation.
//  Rein : keine I/O, keine Uhr (`jetzt` kommt vom Aufrufer).
// ============================================================
import { kwVon, kwLabel, kwSchluessel, kwGleich } from "../gemeinsam/modulNavigation.js";
import { baustelleSchluessel } from "../gemeinsam/ordnung.js";

const DE = new Intl.Collator("de-DE", { sensitivity: "base", numeric: true });
const zeit = (d) => (d instanceof Date ? d.getTime() : Date.parse(d || "") || 0);

/** Die Kästen in der Ordnung Baustelle → KW, jeder mit seiner KW und ihrem Etikett. */
export function postfachGeordnet(baustellen = []) {
  return (Array.isArray(baustellen) ? baustellen : []).filter(Boolean).map((b) => {
    const k = kwVon(b.von);
    return { ...b, gruppe: baustelleSchluessel(b.title), kw: k, kwSchluessel: k ? kwSchluessel(k) : "", kwText: k ? kwLabel(k) : "" };
  }).sort((a, b) => DE.compare(a.title || "", b.title || "") || zeit(a.von) - zeit(b.von));
}

/** Für den gewählten Kasten : vorige/nächste KW derselben Baustelle und der
 *  Kasten dieser Baustelle in der laufenden KW (oder null). */
export function postfachNachbarn(baustellen = [], key, jetzt = new Date()) {
  const alle = postfachGeordnet(baustellen);
  const hier = alle.find((b) => b.key === key) || null;
  if (!hier) return { hier: null, vorige: null, naechste: null, dieseKw: null, anzahl: 0 };
  const reihe = alle.filter((b) => b.gruppe === hier.gruppe);
  const i = reihe.findIndex((b) => b.key === key);
  const heute = kwVon(jetzt);
  return {
    hier, anzahl: reihe.length,
    vorige: i > 0 ? reihe[i - 1] : null,
    naechste: i >= 0 && i < reihe.length - 1 ? reihe[i + 1] : null,
    dieseKw: reihe.find((b) => b.kw && heute && kwGleich(b.kw, heute)) || null,
  };
}
