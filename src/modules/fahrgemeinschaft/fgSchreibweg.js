// ============================================================
//  K3 DISPO-REST · 30.10.2026 — Audit 07-B-03, B-04, B-10, B-11.
//  La logique pure des quatre corrections de l'écran Fahrgemeinschaft ;
//  l'écran l'appelle, le banc la joue.
//
//   B-03 : un lecteur (Teamleiter, Unterkunft) ne voit plus les gestes qui
//          écrivent — il lit `FG_NUR_LESEN` à la place du formulaire.
//   B-04 : la cloche Kraftstoff part seulement d'une session qui écrit, et
//          une seule fois par contenu (un nouveau rendu n'est pas un conflit).
//   B-10 : « Fahrt anlegen » depuis un Vorschlag nomme qui est monté et qui
//          ne l'est pas quand un Einsteigen est refusé en route.
//   B-11 : un jour hors des semaines chargées n'est pas « personne à deux ».
// ============================================================
import { berlinTag, dayDate } from "../../lib/dates.js";

export const FG_NUR_LESEN = "Nur lesen — für Fahrgemeinschaften fehlt das Schreibrecht.";
export const FG_PLAN_NICHT_GELADEN = "Plan für diesen Tag nicht geladen — die Woche im Wochenplan öffnen.";

const schluessel = (k) => `fg-kstoff:${k.datum}:${String(k.baustelle).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/** B-04 : faut-il envoyer le lot, et quelle signature retenir ? L'écran garde
 *  la forme des cloches (id déterministe, `prioritaet: "warnung"`). */
export function konfliktGlocken(konflikte, { darf, zuletzt = "" } = {}) {
  const liste = konflikte || [];
  if (!darf || !liste.length) return { senden: false, signatur: zuletzt };
  const signatur = JSON.stringify(liste.map((k) => [schluessel(k), k.text]));
  return { senden: signatur !== zuletzt, signatur };
}

/** B-10 : les passagers montent un à un ; un refus s'arrête et dit où. */
export async function mitfahrerEinsetzen(passen, einsteigen) {
  const gesetzt = [];
  for (const p of passen || []) {
    try { await einsteigen(p); gesetzt.push(p); }
    catch (e) {
      return { gesetzt, fehler: { name: p.name || p.maId, grund: (e && e.message) || "" },
        offen: passen.slice(gesetzt.length + 1) };
    }
  }
  return { gesetzt, fehler: null, offen: [] };
}

/** B-10 : la phrase du refus partiel. */
export function teilErfolgSatz({ gesetzt, fehler, offen }, tt = (s) => s) {
  const namen = (xs) => xs.map((p) => p.name || p.maId).join(", ");
  return tt("Fahrt angelegt, aber nicht vollständig besetzt") + ": "
    + (gesetzt.length ? tt("eingestiegen") + " " + namen(gesetzt) + " · " : "")
    + tt("nicht eingestiegen") + " " + fehler.name + (fehler.grund ? " — " + fehler.grund : "")
    + (offen.length ? " · " + tt("noch offen") + " " + namen(offen) : "");
}

/** B-11 : une des semaines chargées couvre-t-elle ce jour ? */
export function tagImPlanGeladen(weeks, datum) {
  if (!datum) return false;
  return (weeks || []).some((w) => {
    for (let t = 0; t < 7; t++) { const d = dayDate(w && w.monday, t); if (d && berlinTag(d) === datum) return true; }
    return false;
  });
}
