// PLANSPIEL 1222 · ville-passation (K5) — reprendre un résultat arrêté (concept V2 §14.4), par la porte EXISTANTE des tâches
// (koordinationRepository.todoStatus) et sa règle (todo/aufgabe.js). Rien d'autre n'est écrit : ce qui est fait reste fait, ce qui
// attendait repart quand ce résultat est là. L'écran ne propose le geste qu'à celui qui porte la tâche, ou à son relais du moment.
import { aufgabeStatusFehler } from "../../../../todo/aufgabe.js";

const ZIEL = "in_arbeit";
/** → { darf, grund } */
export function wiederPruefen(raum, { ich = null, regler = null } = {}) {
  const a = raum && raum.aufgabe;
  if (!a || raum.stand !== "hakt") return { darf: false, grund: "" };
  const m = regler && Array.isArray(regler.matrix) ? regler.matrix.find((x) => x && x.profil === raum.profil) : null;
  const ist = !!ich && !!raum.profil && (ich === raum.profil || (!!m && m.abwesend === true && m.vertretung === ich));
  if (!ist) return { darf: false, grund: raum.profil ? "Weitermachen kann nur das verantwortliche Profil." : "Kein Profil trägt diesen Schritt." };
  const nein = aufgabeStatusFehler(a, { status: ZIEL, rolle: ich });
  return nein ? { darf: false, grund: `${nein}.` } : { darf: true, grund: "" };
}
/** → { ok, text } */
export async function wiederAufnehmen(raum, wer, { todoStatus = null } = {}) {
  if (!wiederPruefen(raum, wer).darf) return { ok: false, text: "Nicht erlaubt." };
  try {
    const repo = todoStatus ? { todoStatus } : (await import("../../../../koordination/repository.js")).koordinationRepository;
    const r = await repo.todoStatus({ id: raum.aufgabe.id, status: ZIEL, rolle: wer.ich });
    return r && r.status === ZIEL ? { ok: true, text: "Weiter geht es hier. Was fertig war, bleibt fertig." } : { ok: false, text: "Nicht gespeichert. Bitte noch einmal versuchen." };
  } catch (e) { return { ok: false, text: e && e.message ? `Nicht gespeichert: ${e.message}` : "Nicht gespeichert. Bitte noch einmal versuchen." }; }
}
