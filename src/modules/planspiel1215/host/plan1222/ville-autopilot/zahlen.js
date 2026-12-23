// ============================================================
//  PLANSPIEL 1222 · K7 — « AUTOMATISCH ERLEDIGT » EN QUATRE NOMBRES (AU-3.5). PUR. Aussi pour l'indicateur de tête : zahlenAus(q, o).
//   abgeschlossen : exécuté, et le résultat est là ;   wartet : proposé, délai en cours, ou exécuté sans résultat ;
//   korrigiert : arrêté pendant le délai, ou repris après ; blockiert : essayé, pas réussi.
//  Une proposition refusée n'a rien fait : elle n'est dans aucun nombre, les exceptions la disent.
//  Une action est dans UN seul nombre. Des ACTIONS, jamais des heures. Une source manquante : null ou « mindestens », jamais 0.
// ============================================================
import { zeitDe, mehrzahl } from "../motor/_form.js";
import { spurenVon, TAGE } from "./spuren.js";

export const ZAHLEN = Object.freeze([
  { k: "abgeschlossen", name: "Abgeschlossen", regel: "Er hat es ausgeführt, und das Ergebnis liegt vor.", leer: "Noch nichts abgeschlossen." },
  { k: "wartet", name: "Wartet", regel: "Er braucht ein Ja, die Zeit zum Widersprechen läuft oder ist gerade vorbei, oder das Ergebnis steht noch aus.", leer: "Nichts wartet." },
  { k: "korrigiert", name: "Korrigiert", regel: "Ein Mensch hat widersprochen oder es zurückgenommen.", leer: "Nichts wurde korrigiert." },
  { k: "blockiert", name: "Blockiert", regel: "Er hat es versucht, und es ging nicht. Es zählt nicht als erledigt.", leer: "Nichts ist blockiert." },
]);
export const artVon = (s) => (s.art === "getan" ? (s.ergebnis.offen ? "wartet" : "abgeschlossen") : s.art === "offen" || s.art === "wartet" ? "wartet" : s.art === "korrigiert" ? "korrigiert" : s.art === "steckt" || s.art === "fehler" ? "blockiert" : null);
const stand = (s) => (s.ergebnis ? s.ergebnis.wort : s.grund ? s.grund.replace(/\.$/, "") : "Die Zeit zum Widersprechen läuft");

/** → { gelesen, teil, zahlen: [{ k, name, regel, leer, anzahl, liste }], ausnahmen } */
export function zahlenVon(S, { bereich = null } = {}) {
  const teil = !!S.spuren && S.nichtGelesen.length > 0;
  const zahlen = ZAHLEN.map((z) => { const l = S.spuren ? S.spuren.filter((s) => artVon(s) === z.k) : null;
    return { ...z, anzahl: !l || (teil && !l.length) ? null : l.length, liste: (l || []).map((s) => ({ id: s.id, name: s.name, was: `${s.was}${s.schritt ? `, ${s.schritt}` : ""}`, wann: s.zeit == null ? "Zeit nicht gelesen" : zeitDe(s.zeit), stand: stand(s), warum: s.warum })) }; });
  const nein = (S.spuren || []).filter((s) => s.art === "abgelehnt").length;
  const ausnahmen = [
    nein ? `${mehrzahl(nein, "Vorschlag wurde", "Vorschläge wurden")} abgelehnt. Er hatte dabei nichts ausgeführt.` : null,
    S.lohn ? `${mehrzahl(S.lohn, "Schritt", "Schritte")} zum Lohn sind nicht dabei.` : null,
    bereich == null || bereich === "geld" ? "Geld: Belege gehen nur nach deiner Prüfung an Lexoffice." : null,
    "Was hinfällig wurde oder nur eine Probe war, zählt nicht.",
    S.gekuerzt ? "Von den Aufträgen sind nur die letzten 200 gelesen." : null,
    ...S.nichtGelesen.map((x) => `Nicht gelesen: ${x.name}.`),
  ].filter(Boolean);
  return { gelesen: !!S.spuren, teil, tage: TAGE, zahlen, ausnahmen };
}
/** Pour une autre place de la ville (indicateur de tête) : les mêmes nombres, depuis les lectures du moteur. */
export const zahlenAus = (q, { jetzt, bereich = null } = {}) => zahlenVon(spurenVon(q, { jetzt, bereich }), { bereich });
