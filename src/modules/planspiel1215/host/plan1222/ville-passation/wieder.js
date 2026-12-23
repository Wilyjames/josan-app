// PLANSPIEL 1222 · ville-passation (K5) — reprendre un résultat arrêté (concept V2 §14.4), par la porte EXISTANTE des tâches
// (koordinationRepository.todoStatus) et sa règle (todo/aufgabe.js). Rien d'autre n'est écrit : ce qui est fait reste fait, ce qui
// attendait repart quand ce résultat est là. L'écran ne propose le geste qu'à celui qui porte la tâche, ou à son relais du moment.
import { aufgabeStatusFehler } from "../../../../todo/aufgabe.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";

const ZIEL = "in_arbeit";
/** → { darf, grund, fuer } ; `fuer` : le profil absent que `ich` remplace (sinon null). `vertritt` : ce que le serveur dit au relais
 *  lui-même (la matrice n'est lue que par la Leitung). */
export function wiederPruefen(raum, { ich = null, regler = null, vertritt = null } = {}) {
  const a = raum && raum.aufgabe;
  if (!a || raum.stand !== "hakt") return { darf: false, grund: "", fuer: null };
  const m = regler && Array.isArray(regler.matrix) ? regler.matrix.find((x) => x && x.profil === raum.profil) : null;
  const relais = !!ich && !!raum.profil && raum.profil !== "lohn" && ich !== raum.profil && ((!!m && m.abwesend === true && m.vertretung === ich) || (Array.isArray(vertritt) && vertritt.includes(raum.profil)));
  if (!relais && !(ich && ich === raum.profil)) return { darf: false, fuer: null, grund: raum.profil ? "Weitermachen kann nur das verantwortliche Profil." : "Kein Profil trägt diesen Schritt." };
  const nein = aufgabeStatusFehler(a, { status: ZIEL, rolle: raum.profil });
  return nein ? { darf: false, grund: `${nein}.`, fuer: null } : { darf: true, grund: "", fuer: relais ? raum.profil : null };
}
/** Le relais : le SERVEUR dit s'il tient ce pas aujourd'hui (zwilling_darf_schliessen : Vertretung du jour ; jamais paie ni argent). */
const richterEcht = async (kette, nr) => (await import("../../../../zwillingRegler/schliessen.js")).katalogDarfSchliessen(kette, nr);
/** → { ok, text }. La tâche garde son titulaire ; le relais est nommé dans son histoire (`wer`). */
export async function wiederAufnehmen(raum, wer, { todoStatus = null, richter = richterEcht } = {}) {
  const p = wiederPruefen(raum, wer); if (!p.darf) return { ok: false, text: "Nicht erlaubt." };
  try {
    if (p.fuer) { const d = await richter(raum.aufgabe.refId, raum.nr); if (!d || d.darf !== true) return { ok: false, text: d && d.grund === "nicht_gelesen" ? "Nicht gespeichert: dein Recht als Vertretung konnte nicht geprüft werden. Bitte noch einmal versuchen." : "Diesen Schritt darf die Vertretung hier nicht bewegen." }; }
    const repo = todoStatus ? { todoStatus } : (await import("../../../../koordination/repository.js")).koordinationRepository;
    const r = await repo.todoStatus({ id: raum.aufgabe.id, status: ZIEL, rolle: raum.profil, ...(p.fuer ? { wer: `${DROLE_LABEL[wer.ich] || "Vertretung"} (Vertretung)` } : null) });
    return r && r.status === ZIEL ? { ok: true, text: "Weiter geht es hier. Was fertig war, bleibt fertig." } : { ok: false, text: "Nicht gespeichert. Bitte noch einmal versuchen." };
  } catch (e) { return { ok: false, text: e && e.message ? `Nicht gespeichert: ${e.message}` : "Nicht gespeichert. Bitte noch einmal versuchen." }; }
}
