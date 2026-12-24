// ============================================================
//  A4 · 24.12.2026 — fix:aufgabe_wer_kann_1223, CÔTÉ LECTURE.
//  Le serveur additionne les porteurs d'un fait (zwilling_fakten.inhaber) et n'en retire jamais : « Rechnung fehlt », ouvert avant l'allumage, restait
//  chez les 15 profils. Ici, à la lecture : une règle de cette liste ne sort que pour un profil qui porte un de ses droits. Personne n'y gagne un fait.
//  AUS : la même liste, le même objet. La liste est celle de `werKann` dans src/lib/entscheidungen.js (le test compare). PUR, sauf clé et droits.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

const SCHALTER = "fix:aufgabe_wer_kann_1223";
export const WER_KANN = Object.freeze({
  rechnung_fehlt: Object.freeze({ rechte: ["schreiben.ln", "schreiben.erloes_zuordnung"], fuer: ["master", "chefin", "einsatzleiter", "lnb", "statistiker"] }),
});
/** A1 24.12 : ces faits sont pour des profils nommés (la source le dit : `fuer`), et le serveur refuse la lecture aux autres. Un fait publié par la Geschäftsführung arrivait
 *  quand même chez la Einsatzleitung, QM, Verwaltung… : tous ceux qui ouvrent l'écran « Stammdaten ». Ici ils ne sortent que pour ces profils-là. */
export const NUR_PROFILE = Object.freeze({ traeger_ohne_recht: Object.freeze(["master", "chefin"]) });
const an = () => { try { return schalterAn(SCHALTER) === true; } catch { return false; } };
/** Cette règle est-elle pour l'un de ces profils ? Règle hors liste ou clé AUS : oui, comme hier. */
export function regelFuer(profile, regel) {
  const nur = Object.hasOwn(NUR_PROFILE, String(regel)) ? NUR_PROFILE[regel] : null; if (nur) return !an() || [].concat(profile).some((p) => nur.includes(p));
  const w = Object.hasOwn(WER_KANN, String(regel)) ? WER_KANN[regel] : null;
  return !w || !an() || [].concat(profile).some((p) => w.rechte.some((r) => rechtOderStandard(r, p, w.fuer)));
}
/** Le préavis d'un tel fait (« Frist heute: Rechnung fehlt ») suit la règle du fait qu'il annonce. */
const regelVon = (f) => [f && f.regel, f && f.daten && f.daten.quelle_regel].find((r) => Object.hasOwn(WER_KANN, String(r)) || Object.hasOwn(NUR_PROFILE, String(r))) || null;
/** À l'écriture : un fait qui nomme ses profils (`fuer`) n'est porté que par eux. */
export const inhaberFuer = (e, inhaber) => (an() && Array.isArray(e.fuer) && Array.isArray(inhaber) ? inhaber.filter((p) => e.fuer.includes(p)) : inhaber);
export function nurWerKann(profile, fakten) {
  if (!Array.isArray(fakten) || !fakten.some(regelVon)) return fakten;
  const raus = fakten.filter((f) => { const r = regelVon(f); return !r || regelFuer(profile, r); });
  return raus.length === fakten.length ? fakten : raus;
}
