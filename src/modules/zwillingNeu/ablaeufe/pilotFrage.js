// ============================================================
//  JUMEAU-3 (24.12.2026) · zwilling:pilot_ja_1224 — UN ABLAUF HÄNGT : QUI DEMANDER, POURQUOI, CE QUI ATTEND DERRIÈRE. Pur.
//  Le moteur du chapitre 11 (szenario, « pilot ») disait ce qui n'est pas attesté et n'avait aucun écran : personne ne lui donnait de faits. Ils existent :
//  l'Ablauf de cette feuille et l'état réel de ses étapes (sicht.js). Lohn reste dehors ; on ne se demande rien à soi-même ; une étape qui n'est pas
//  encore passée à quelqu'un a déjà son geste (« Weitergeben ») et une étape préparée le sien (« Ja »).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { berlinDatum } from "../../../lib/dates.js";
import { relaisId } from "../../../lib/assistent/staffelstab.js";
import { textOhne } from "../entscheidung/privat.js";
import { pilot } from "../../v2/szenario/arbeit11Tor.js";

export const PILOT_JA_SCHALTER = "zwilling:pilot_ja_1224";
export const pilotJaAn = (an = schalterAn) => { try { return an(PILOT_JA_SCHALTER) === true; } catch { return false; } };

/** `e` : une ligne de sicht.js ; `ich` : { drole, rollen }. → { an, wer, grund, rest, frage, id } ou null. */
export function pilotFrage(e, { heute, ich = null } = {}) {
  if (!e || e.zustand === "gruen" || e.beiMir || e.lohn || e.wartet || e.wartetJa || !["offen", "blockiert"].includes(e.stand)) return null;
  const meine = [ich && ich.drole, ...((ich && ich.rollen) || [])], an = (e.profile || []).find((p) => DROLE_LABEL[p] && p !== "lohn" && !meine.includes(p)); if (!an || (e.profile || []).includes("lohn")) return null;
  // Le tableau du pilote : ce qui n'est pas attesté. Clé du chapitre 11 éteinte : null, rien n'est proposé.
  const sicht = pilot({ pilot: null, beitraege: e.schritte.map((s) => ({ ergebnis: s.nr, art: null, erledigt: s.stand === "fertig", gelesen: s.stand === "jetzt" })) }, null, {}); if (!sicht) return null;
  const i = e.schritte.findIndex((s) => s.stand === "jetzt"), rest = sicht.zeilen.slice(i + 1).filter((z) => z.status !== "erledigt").length;
  const blockiert = e.stand === "blockiert", faellig = e.fristTag && e.fristTag < heute ? berlinDatum(e.fristTag) : null;
  // La phrase part chez un autre profil : sa règle à lui pour ce qui touche la santé, pas celle de la personne qui demande.
  const frage = textOhne(`${e.name}${e.anlass ? `, ${e.anlass}` : ""}: „${e.jetzt}“ ${blockiert ? "ist blockiert" : faellig ? `war fällig am ${faellig}` : "hängt"}. Wann geht es weiter, und was fehlt?`, an);
  return { an, wer: DROLE_LABEL[an], grund: blockiert ? "der Schritt ist blockiert" : faellig ? `der Schritt war am ${faellig} fällig` : "der Schritt hängt", rest, frage, id: relaisId(ich && ich.drole, an, frage) };
}
