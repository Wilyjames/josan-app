// ============================================================
//  PLANSPIEL · RUNDGANG (C2-KONZEPT, 22.12.2026) — clé fix:rundgang_prueflauf_1222, livrée AUS (fiche docs/schalter/fix-rundgang-prueflauf-1222.md).
//  Recette des 60 cas, D17 : « 60 Fälle » montrait le Prüflauf du 18.12, qui ne juge que les moteurs V2 — R04, R07, R11, R40, R41 et R49
//  y étaient verts alors que l'app rendait un résultat faux. Ici le lauf du 22.12 : l'APP et la STADT, cas par cas.
//  Source : docs/v2-1216/RECETTE-60-1222.md et src/__tests__/recette-60-1222/tabelle.js (branche c2/recette-60-1222 @ 60516f2b900).
//  C'est un lauf DATÉ : un défaut corrigé depuis reste rouge ici jusqu'au prochain lauf. Rien n'est recalculé ni deviné.
//  app   : p = grün · r = rot (résultat faux) · m = nur die Regel (aucun écran ne montre le résultat) · n = nicht prüfbar
//  stadt : j = spielbar · f = spielbar, falsches Ergebnis · x = nicht spielbar
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const RUNDGANG_LAUF_SCHALTER = "fix:rundgang_prueflauf_1222";
export const rundgangLaufAn = () => { try { return schalterAn(RUNDGANG_LAUF_SCHALTER) === true; } catch { return false; } };
export const LAUF_1222 = Object.freeze({ datum: "22.12.2026", fassung: "9be12620e6" });

const K = {
  r04: "Karte „Neue Baustelle“: die Ruhezeit nach der Nacht wird nicht geprüft.",
  r07: "Unterkunft: 90 Nächte verlangt, nur 62 gezählt, ohne Hinweis.",
  r11: "Zwei Personen mit gleichem Namen: die zweite gilt als „anderweitig eingeplant“.",
  r40: "Karte „Neue Baustelle“: die gemeldeten Verfügbarkeiten werden nicht gelesen.",
  r49: "Material: Rückgabe und Weg zwischen zwei Schichten zählen nicht.",
  preis: "Preis, Angebot oder Obergrenze lassen sich in der Stadt nicht eingeben.",
  vorfall: "Diese Panne lässt sich in der Stadt nicht spielen, ohne echte Daten anzufassen.",
};
/** [app, stadt, grund] */
export const RECETTE_1222 = Object.freeze({
  R01: ["p", "f", "Krise: eine kranke Person zählt als Reserve; Qualifikationen werden nicht gelesen."], R02: ["p", "x", "Ein Bedarf lässt sich in der Stadt nicht eingeben."],
  R03: ["p", "j"], R04: ["r", "f", K.r04], R05: ["p", "f", "Nacht der Zeitumstellung: ein offener Posten zählt andere Stunden als ein besetzter."], R06: ["p", "j"],
  R07: ["r", "x", K.r07], R08: ["p", "j"], R09: ["p", "f", "„Jemand fällt aus“: nichts zum Fahrzeug und zu den Mitfahrern."], R10: ["p", "j"],
  R11: ["r", "f", K.r11], R12: ["m", "x", K.preis], R13: ["m", "x", K.preis], R14: ["p", "j"], R15: ["p", "x", K.vorfall], R16: ["p", "x", K.vorfall],
  R17: ["p", "x", K.vorfall], R18: ["p", "x", K.vorfall], R19: ["m", "x", K.preis], R20: ["p", "j"], R21: ["p", "j"], R22: ["p", "j"],
  R23: ["p", "f", "Eine sechs Wochen alte Quelle bleibt „gelesen“."], R24: ["p", "j"], R25: ["p", "x", "Die Gutschrift zur Rechnung fehlt in der Stadt."], R26: ["p", "j"],
  R27: ["p", "j"], R28: ["p", "j"], R29: ["p", "j"], R30: ["p", "x", "Die Vertretung hat kein Enddatum."], R31: ["p", "j"], R32: ["p", "j"],
  R33: ["p", "x", "Einen Schalter ausmachen trifft die echte App."], R34: ["p", "x", "Die Stadt hat nur ein dunkles Aussehen."], R35: ["n", "x", "Die Stadt ist selbst ein offener Browser."],
  R36: ["p", "x", "In „Krise“ und „Ziel suchen“ fehlt „Abbrechen“."], R37: ["p", "j"], R38: ["p", "f", "Krise: eine freie, qualifizierte Person fehlt in der Reserve."],
  R39: ["p", "f", "Machbarkeit: immer „nicht beurteilbar“, und die Zahl der fehlenden Posten geht verloren."], R40: ["r", "f", K.r40], R41: ["r", "f", K.r40],
  R42: ["p", "j"], R43: ["p", "j"], R44: ["p", "j"], R45: ["p", "x", "Eine Ursache deckt in der Stadt immer den ganzen Posten."], R46: ["p", "j"], R47: ["p", "j"], R48: ["p", "j"],
  R49: ["r", "f", K.r49], R50: ["p", "f", "Machbarkeit: immer „nicht beurteilbar“, auch wenn alles gelesen ist."], R51: ["p", "j"], R52: ["p", "j"],
  R53: ["p", "x", "Tagesberichte und ihre Zahl stehen nicht in der Stadt."], R54: ["p", "x", "Keine Zwischensumme bei Kraftstoff und Finanzen."], R55: ["p", "j"], R56: ["p", "j"], R57: ["p", "j"],
  R58: ["p", "x", "Der Vorschlag wird gelesen, aber nicht neu gerechnet."], R59: ["p", "j"], R60: ["m", "x", K.preis],
});

const APP = { p: "grün", r: "rot", m: "nur die Regel stimmt, kein Bildschirm zeigt es", n: "nicht geprüft" };
const STADT = { j: "spielbar", f: "falsches Ergebnis", x: "nicht spielbar" };

/** Le lauf du 22.12 d'un cas R → { text, grund, gruen } ; un autre cas (E1–E6, H1, H2) → null (son lauf d'hier reste). */
export function lauf1222(id) {
  const f = Object.prototype.hasOwnProperty.call(RECETTE_1222, id) ? RECETTE_1222[id] : null;
  if (!f) return null;
  return { text: `Prüflauf vom ${LAUF_1222.datum} · Fassung ${LAUF_1222.fassung} · App: ${APP[f[0]]} · Stadt: ${STADT[f[1]]}`, grund: f[2] || "",
    gruen: f[0] === "n" ? null : f[0] === "p" && f[1] !== "f" };
}
/** Les nombres du lauf, comptés sur la table. */
export function zahlen1222() {
  const v = Object.values(RECETTE_1222), n = (i, k) => v.filter((x) => x[i] === k).length;
  return `Von ${v.length} Fällen: App ${n(0, "p")} grün, ${n(0, "r")} rot, ${n(0, "m")} nur in der Regel, ${n(0, "n")} nicht prüfbar. In der Stadt ${n(1, "j")} spielbar, ${n(1, "f")} mit falschem Ergebnis, ${n(1, "x")} nicht spielbar. Ein seither behobener Fehler bleibt hier rot bis zum nächsten Prüflauf.`;
}
