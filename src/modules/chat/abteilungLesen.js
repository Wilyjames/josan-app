// ============================================================
//  HOTFIX « TOUS VOIENT » (17.11.2026, décision de M6 à 12:00Z) — la LECTURE du Postfach par profil.
//  Clé `komm:alle_sehen` (carte read_from, AUS ; fiche docs/schalter/komm-alle-sehen.md).
//  AUS : chatAbteilungenLesen = chatAbteilungenFuer, mot pour mot.
//  EIN : en plus des siennes, chaque profil LIT les Abteilungen de POST_OFFEN. Lohn, Verwaltung et
//  Geschäftsführung n'y sont pas (paie, pièces, personnel).
//  Lire n'est pas répondre : l'écriture reste `darfAbteilungChat` / `abteilungChatRolleFehler`
//  (logic.js), qui ne lisent PAS cette règle. La réparation d'index du Posteingang
//  (repository.js) reste gardée par `abteilungChatRolleFehler` : un lecteur n'écrit rien.
//  Le chemin passe par le PROFIL, jamais par des Abteilungen choisies à la main (TRAIN-3 §5).
// ============================================================
import { CHAT_ABTEILUNGEN, chatAbteilungenFuer } from "./logic.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const ALLE_SEHEN_SCHALTER = "komm:alle_sehen";
/** Abteilungen du Postfach ouvertes en lecture à tous (clé EIN). */
export const POST_OFFEN = Object.freeze(["einsatzleitung", "kraftstoff", "material", "fuhrpark", "ln", "unterkunft", "fahrgemeinschaft"]);

/** Les Abteilungen dont ce profil LIT le Postfach. `an` : l'état de la clé (lu à la carte par défaut). */
export function chatAbteilungenLesen(drole, an = schalterAn(ALLE_SEHEN_SCHALTER)) {
  const eigene = chatAbteilungenFuer(drole);
  if (!an || !eigene || !String(drole || "").trim()) return eigene;
  const ids = new Set([...eigene.map((a) => a.id), ...POST_OFFEN]);
  return CHAT_ABTEILUNGEN.filter((a) => ids.has(a.id));
}

/** Ce fil d'Abteilung est-il seulement LU par ce profil (pas une des siennes) ? */
export const nurGelesenVon = (drole, abteilungId) => !chatAbteilungenFuer(drole).some((a) => a.id === abteilungId);
