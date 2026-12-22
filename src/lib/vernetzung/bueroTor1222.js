// ============================================================
//  22.12.2026 (C2-PLAN-MOTOR, demande COORD2) — ≈ 1000 refus 42501 par semaine sur zwilling_auftrag_anlegen.
//  CAUSE (lue dans le code) : le passage des Abläufe (laufTakt1221.js) part à la carte des clés dans CHAQUE session, donc aussi
//  dans l'app des Mitarbeiter ; un fait de leur session appelle stufeHandeln, et le serveur réserve l'ordre au bureau
//  (zwilling_regler_garde : « Nur für das Büro »). Le refus est juste ; l'appel est de trop. Même règle et même porte que C25
//  (leserRpc.js#bueroKonto = zwilling_konto_profile du serveur). AUCUN droit n'est élargi.
//  Clé fix:auftrag_nur_buero_1222, livrée AUS : comme hier. AN : hors bureau, ni passage ni appel ; acteur pas encore connu : le
//  passage attend la carte suivante. Les faits restent : la prochaine session du bureau les trouve (Auslöser#finden).
//  FEUILLE : leserRpc.js y dépose le lecteur du compte.
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const AUFTRAG_BUERO_SCHALTER = "fix:auftrag_nur_buero_1222";
let konto = () => null;
/** `() => true | false | null` (bureau, pas bureau, inconnu). */
export function bueroTorSetzen(f) { konto = typeof f === "function" ? f : () => null; }
const an = () => { try { return schalterAn(AUFTRAG_BUERO_SCHALTER) === true; } catch { return false; } };
const buero = () => { try { return konto(); } catch { return null; } };
/** Le compte n'est PAS du bureau, c'est sûr : le serveur refuserait. Clé AUS ou compte inconnu : false (le serveur juge). */
export const sicherNichtBuero = () => an() && buero() === false;
/** Le passage automatique peut partir : clé AUS, ou compte du bureau connu. */
export const taktDarf = () => !an() || buero() === true;
