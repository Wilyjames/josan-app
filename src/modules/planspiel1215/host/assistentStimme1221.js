// ============================================================
//  L10 P-V2-ASSISTENT-STIMME · 21.12.2026 (compte 3, ordre n°138, carte K-PLANSPIEL-CARTE §15.3) — le lieu « Stimme » de la
//  ville (org.stimme) ouvre aussi le Josan-Assistent V2 : on y pose une question (six types du concept 15.3, « Personal
//  einstellen? », une demande de geste) et la réponse vient du lecteur EXISTANT de l'Assistent, en amont de l'écran épinglé
//  AssistentFrage* : le domaine V2 de lib/assistent (v2/anschluss/assistent.js V2_DOMAENE.leser = v2Antworten avec son cadre).
//  Josan n'exécute rien (« Nur lesen »), une demande de geste reçoit le contrôle de l'écran métier (anwendungPruefen).
//  Clé planspiel:v2_assistent_stimme_1221, livrée AUS (absente, illisible, ≠ « an ») : `assistentStimmeWas` rend null, le clic ouvre
//  l'intérieur d'hier (Kommunikation, fils), rien n'est chargé — la ville à l'octet.
//  AN : « Stimme » = l'intérieur d'hier, puis le bloc « Josan-Assistent fragen » (bouton dans la barre du haut). Profils : ceux qui
//  ouvrent ce lieu aujourd'hui ; la réponse applique les droits du profil (sans droit Plan : « kein Recht »).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ASSISTENT_STIMME_SCHALTER = "planspiel:v2_assistent_stimme_1221";
export const ASSISTENT_STIMME_DOMAENE = "assistent_stimme";
export const ASSISTENT_STIMME_EINGANG = Object.freeze(["org.stimme"]);

const txt = (v) => (v == null ? "" : String(v).trim());

export function assistentStimmeAn(an = schalterAn) {
  try { return an(ASSISTENT_STIMME_SCHALTER) === true; } catch { return false; }
}

/** Ce qu'un clic sur `id` ouvre ; null = pas « Stimme », ou clé AUS (l'intérieur d'hier). */
export function assistentStimmeWas(id, { an = schalterAn } = {}) {
  if (!ASSISTENT_STIMME_EINGANG.includes(txt(id)) || !assistentStimmeAn(an)) return null;
  return { art: "innen", ref: { domaene: ASSISTENT_STIMME_DOMAENE, ziel: txt(id) } };
}

/**
 * La lecture du lieu : l'intérieur d'hier (`basisLesen(id)` = innen.js#innenLesen sur l'id du lieu, la table telle quelle), gardé
 * tel quel ; tombé ou refusé : il est rendu tel quel (« verweigert », « aus », « fehler ») — l'Assistent n'ouvre pas plus que le lieu.
 */
export async function assistentStimmeLesen(ref, { profil = null, basisLesen = null } = {}) {
  const ziel = txt(ref && ref.ziel) || ASSISTENT_STIMME_EINGANG[0];
  let b = null;
  try { b = typeof basisLesen === "function" ? await basisLesen(ziel) : null; } catch { b = null; }
  if (!b || typeof b !== "object") return { art: "fehler", domaene: ASSISTENT_STIMME_DOMAENE };
  if (b.art !== "innen" || !b.modell || typeof b.modell !== "object") return b;
  return { ...b, domaene: ASSISTENT_STIMME_DOMAENE, modell: { ...b.modell, v2Assistent: { profil: txt(profil) || null } } };
}
