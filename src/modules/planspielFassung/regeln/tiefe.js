// RECHTE-1223 · « tief » oder « einfach » je Einstellung (Vertrag RECHTE-PLANSPIEL-1223.md) : die Tabelle steht in tiefe.json, die Seite liest dieselbe.
import TAFEL from "./tiefe.json";
export const RECHTE_1223 = "planspiel:rechte_1223";   // der Schalter ; AUS : jede Stelle urteilt wie gestern
export const TIEFE_SATZ = Object.freeze({ ...TAFEL.saetze });
/** "soll.gesamt" → "tief" ; "frist.objektiv.ln_3t" → "einfach" ; unbekannt → "tief" (lieber zu als falsch offen). */
export const tiefeVon = (id) => { const k = String(id ?? "").split(".")[0]; return Object.prototype.hasOwnProperty.call(TAFEL.arten, k) ? TAFEL.arten[k] : "tief"; };
/** Darf diese Person die Einstellung ändern ? `rechte` : { einstellen, tief } aus planspiel_rechte(). → { ja, warum } */
export function darfEinstellen(id, rechte) {
  const t = tiefeVon(id), ja = !!rechte && (t === "tief" ? rechte.tief === true : rechte.einstellen === true);
  return ja ? { ja: true, warum: "" } : { ja: false, warum: TIEFE_SATZ[t] };
}
