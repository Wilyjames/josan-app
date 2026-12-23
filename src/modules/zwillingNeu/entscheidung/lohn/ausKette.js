// ZWILLING NACH PLANSPIEL 1223 · Z3 — LA CHAÎNE DU LOHN (Z4, modules/lohn/kette1223) → LES DÉCISIONS. PUR. Un Schritt ouvert ou bloqué est une décision ; un Schritt qui
// attend un autre n'en est pas une, un Schritt fini non plus ; un Schritt non lu est nommé, jamais compté 0. Le nombre, la raison, le bouton et son endroit sont ceux de
// la chaîne ; ici seulement la proposition et l'effet. La même forme que lohnFaelle(…) : le même écran montre les deux.
import { monatLaeuftNoch } from "../../../abschluss/logic.js";
import { monatName } from "./faelle.js";

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim();
/** Schritt → [la proposition, l'effet]. */
export const SCHRITT = Object.freeze({
  stunden: ["Die offenen Stunden prüfen und freigeben.", "Der Lohn rechnet mit geprüften Stunden."],
  abwesenheit: ["Die offenen Abwesenheiten entscheiden.", "Die Tage zählen im Lohn richtig."],
  abzuege: ["Jeden Abzug bestätigen oder ablehnen.", "Die Auszahlung enthält nur entschiedene Abzüge."],
  vorschuss: ["Den Vorschuss abziehen, höchstens bis zum Lohn des Monats.", "Was nicht abgezogen wird, bleibt für einen späteren Monat offen."],
  azk: ["Über das Arbeitszeitkonto entscheiden.", "Die Stunden sind ausgezahlt oder bleiben im Konto."],
  pruefung: ["Die gemeldeten Punkte ansehen und berichtigen.", "Der Lohn ist ohne schwere Auffälligkeit."],
  freigabe: ["Den Lohn je Person ansehen und freigeben.", "Der freigegebene Lohn ist für die Abrechnung bereit."],
  abschluss: ["Den Monat ansehen und abschließen.", "Der Stand wird festgehalten. Danach ist jede Änderung sichtbar."],
  datev: ["Die Datei für die Lohnabrechnung erstellen.", "Die Zahlen des Monats gehen an die Lohnabrechnung."],
  abrechnung: ["Die Abrechnungen bereitstellen.", "Jede Person kann ihre Abrechnung ansehen."],
});
const OFFEN = new Set(["offen", "haengt"]), UNGELESEN = "nicht_gelesen";
const namen = (l) => { const n = [...new Set(L(l).map((p) => s(p && typeof p === "object" ? p.name : p)).filter(Boolean))]; return n.length > 3 ? `${n.slice(0, 3).join(", ")} und ${n.length - 3} weitere` : n.length > 1 ? `${n.slice(0, -1).join(", ")} und ${n[n.length - 1]}` : n[0] || ""; };
const punkt = (t) => (!t || /[.!?…]$/.test(t) ? t : `${t}.`);

/**
 * @param kette lohnKette(…) ; `{ darf: false }` = kein Recht → null (nichts, auch keine Zahl) ; null = nicht gelesen → null im Schirm « nicht gelesen »
 * @param o { heute, mehr: Fälle aus lohnFaelle(…), die die Kette nicht hat (Export neu, Wechsel im Monat) }
 */
export function ausKette(kette, { heute, mehr = [] } = {}) {
  if (!kette || kette.darf === false) return null;
  const monat = s(kette.monat), name = monatName(monat), schritte = L(kette.schritte), ab = schritte.find((x) => x && x.id === "abschluss"), faelle = [];
  if (!name) return null;
  const nicht = [...new Set([...schritte.filter((x) => x && x.stand === UNGELESEN).map((x) => s(x.name)), ...L(kette.nichtGelesen).map((x) => s(x && typeof x === "object" ? x.name : x))].filter(Boolean))];
  const laeuft = monatLaeuftNoch(monat, heute);
  for (const x of schritte) {
    if (!x || !OFFEN.has(x.stand)) continue; const w = SCHRITT[x.id]; if (!w || (laeuft && x.id === "abschluss")) continue;   // un mois qui court ne se ferme pas
    const zahl = typeof x.zahl === "number" && x.zahl > 0 ? x.zahl : null, wer = namen(x.personen), grund = s(x.grund), g = x.geste || null;
    faelle.push({ id: `lohn:${monat}:${x.id}`, monat, art: x.id, wer, anzahl: zahl || 1, blockiert: x.stand === "haengt" || !!x.blockiert, titel: `${s(x.name)}${zahl ? `: ${zahl} offen` : x.stand === "haengt" ? ": hängt" : ": offen"}`, geschehen: punkt(grund) || `${name}: ${s(x.name)} ist noch offen.`,
      vorschlag: w[0], wirkung: w[1], sonst: x.id !== "abschluss" && ab && ab.stand !== "fertig" ? `${name} bleibt offen.` : "", geste: g && s(g.view) ? { name: s(g.text) || "Öffnen", ziel: { view: s(g.view), ...(s(g.anker) ? { anker: s(g.anker) } : {}), monat } } : null });
  }
  const da = new Set(faelle.map((f) => f.id)); for (const f of L(mehr)) if (f && !da.has(f.id)) faelle.push(f);
  const stand = !ab || ab.stand === UNGELESEN ? null : ab.stand === "fertig" ? "geschlossen" : laeuft ? "offen" : ab.stand === "offen" && !ab.blockiert ? (nicht.length ? null : "bereit") : "blockiert";
  return { monat, name, stand, ab: "", faelle: faelle.sort((a, b) => Number(b.blockiert) - Number(a.blockiert)), nichtGelesen: nicht };
}
