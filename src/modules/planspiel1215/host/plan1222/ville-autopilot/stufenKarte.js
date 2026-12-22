// ============================================================
//  PLANSPIEL 1222 · K7 — LES CINQ NIVEAUX, CHACUN EXPLIQUÉ (AU-9.8) : une phrase, des exemples RÉELS, le délai d'opposition, les limites,
//  la dernière erreur, les corrections, l'arrêt ; monter est une décision. PUR. Phrases : celles de la page Selbstständigkeit.
//  Échelle du Netz (0–3) → niveau de la page : 1 propose → 2 ; 2 attend l'opposition et 3 fait seul → 4.
// ============================================================
import { obj, ganz, zeitDe, mehrzahl } from "../motor/_form.js";
import { STUFE_WORT } from "./aufstieg.js";

const NETZ = { 1: 2, 2: 4, 3: 4 };
export const stufeDerSpur = (s) => (s.von === "netz" ? NETZ[s.stufe] ?? null : ganz(s.stufe));
const FRIST = (n, std) => (n === 1 || n === 2 ? "Nicht nötig: Ohne dich passiert nichts." : n === 3 ? "Nicht nötig: Er wartet auf dein Ja." : std == null ? "nicht gelesen" : `${mehrzahl(std, "Stunde", "Stunden")}${n === 5 ? ", wie bei Stufe 4" : ""}`);

export function stufenKarten(T, S, q) {
  const w = obj(q.netzVerlauf) && obj(q.netzVerlauf.einstellungen) && obj(q.netzVerlauf.einstellungen.werte) ? ganz(q.netzVerlauf.einstellungen.werte.einspruch_stunden) : null;
  return [1, 2, 3, 4, 5].map((n) => {
    const t = T.stufen.find((x) => x.n === n), l = S.spuren ? S.spuren.filter((s) => stufeDerSpur(s) === n) : null, teil = S.nichtGelesen.length > 0;
    const fehler = l ? l.find((s) => s.art === "fehler" || s.art === "steckt") : null, k = l ? l.filter((s) => s.art === "korrigiert").length : null;
    const leer = (wort) => (!l || teil ? "nicht gelesen" : wort);
    return { n, satz: `${STUFE_WORT[n]}.`, beispiele: !T.gelesen ? "nicht gelesen" : t.aktionen.length ? t.aktionen.slice(0, 2).map((a) => a.titel).join("; ") : "Zurzeit hat keine Aktion diese Stufe.",
      zeilen: [
        ["Zeit zum Widersprechen", FRIST(n, w)],
        ["Grenzen", n >= 3 ? "Lohn und Geld werden hier nie höher gestellt. Schritte mit Schutz bleiben beim Vorschlag." : "Er ändert nichts von allein."],
        ["Letzter Fehler", fehler ? `${fehler.name}, ${fehler.zeit == null ? "Zeit nicht gelesen" : zeitDe(fehler.zeit)}: ${fehler.grund.replace(/\.$/, "")}` : leer("Keiner in 28 Tagen")],
        ["Korrekturen", k ? `${teil ? "mindestens " : ""}${k} in 28 Tagen` : leer("Keine in 28 Tagen")],
        ["Anhalten", n === 1 ? "Das ist schon die niedrigste Stufe." : "Wer die Selbstständigkeit einstellen darf, stellt den Bereich auf Stufe 1. Danach schlägt er dort nur noch vor."],
        ["Höher stellen", n >= 4 ? "Mehr wird hier nicht vorgeschlagen." : "Nur, wenn die Geschäftsführung es entscheidet. Von allein steigt er nie."],
      ] };
  });
}
