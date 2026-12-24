// ============================================================
//  n°189 (M8 · NUIT 21.11.2026, tranché par F3) — L'ÉCRAN NE PROMET PLUS CE QUE LE SERVEUR N'A PAS VU.
//  Constat (banc fuelreq-portes-mesure @0307ae6ee0, n°191) : sans réseau, une porte du Mitarbeiter sur
//  state:fuelreq rend la main (la saisie part en file) et l'écran dit le succès — « Anfrage zurückgezogen »,
//  « Anfrage korrigiert — die Disposition sieht die neue Fassung », « Beleg nachgereicht — danke! »,
//  « Offline gespeichert — wird gesendet … » — alors que la Disposition a changé l'entrée entre-temps et que
//  le serveur REFUSE au retour du réseau. 7 cas sur 4 portes : belegErgaenzen, maNachtraeglich.anfrageZurueckziehen
//  (×2), einreichen après refus (×2), anfrageKorrigieren (×2).
//  Ce qui est fait : quand l'écriture de state:fuelreq ATTEND encore dans la file du poste (storage
//  `ausstehendeSchreibungen`), le texte de succès garde ce qu'il dit et ajoute la réserve : le serveur n'a
//  rien vu, il juge au retour du réseau, un refus se verra ici. Aucune garde, aucun geste retiré, aucun
//  changement serveur.
//  Clé NEUVE, ÉTEINTE : read_from["kraftstoff:offline_vorbehalt_1121"] — seul "an" allume.
//   AUS : chaque texte à l'octet comme aujourd'hui.  AN : réserve ajoutée seulement si la file attend.
//  Fiche : docs/schalter/kraftstoff-offline-vorbehalt-1121.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { ausstehendeSchreibungen } from "../../lib/storage.js";
import { tt } from "../../i18n.js"; import { OFFLINE_QUITTUNG } from "./offlineWartend.js";

export const OFFLINE_VORBEHALT_SCHALTER = "kraftstoff:offline_vorbehalt_1121";
export const OFFLINE_VORBEHALT = "noch nicht beim Server: er prüft, sobald wieder Netz da ist — eine Ablehnung siehst du dann hier";
const KEY = "state:fuelreq";
// MA-TELEFON 23.12.2026 : la quittance hors ligne dit déjà « wird gesendet, sobald Netz da ist » ; on n'ajoute que ce qui manque.
const KURZ = "Eine Ablehnung siehst du dann hier.";

export function offlineVorbehaltAn() {
  try { return schalterAn(OFFLINE_VORBEHALT_SCHALTER) === true; } catch { return false; }
}
// MA-3 24.12.2026 (J1) : « Beleg gesendet — danke! — noch nicht beim Server » se contredisait. Tant que rien n'est parti, le bandeau dit où c'est.
const NOCH_HIER = [
  ["Beleg gesendet — danke!", "Beleg gesendet", "Beleg nachgereicht — danke!"],
  ["Anfrage korrigiert — die Disposition sieht die neue Fassung", "Anfrage korrigiert", "Anfrage zurückgezogen"]];
const HIER_TEXT = ["Dein Beleg ist noch auf deinem Telefon. Er geht raus, sobald du Netz hast.", "Noch auf deinem Telefon. Geht raus, sobald du Netz hast."];
function nochHier(text) {
  for (let i = 0; i < NOCH_HIER.length; i++) {
    const kopf = NOCH_HIER[i].map((k) => tt(k)).find((k) => text === k || text.startsWith(k + " — ") || text.startsWith(k + " · "));
    if (kopf) { const rest = text.slice(kopf.length + 3); return `${tt(HIER_TEXT[i])}${rest ? ` ${rest}.` : ""} ${tt(KURZ)}`; }   // la différence d'argent reste dite
  }
  return null;
}

/** L'écriture de state:fuelreq attend-elle encore dans la file du poste ? */
export function fuelreqWartet() {
  try { return (ausstehendeSchreibungen() || []).some((x) => x && x.key === KEY); } catch { return false; }
}
/** Le texte de succès d'une porte du Mitarbeiter sur state:fuelreq ; AUS ou file vide : le texte tel quel. */
export function mitVorbehalt(text) {
  try { return offlineVorbehaltAn() && fuelreqWartet() ? (text === tt(OFFLINE_QUITTUNG) ? `${text}. ${tt(KURZ)}` : nochHier(text) || `${text} — ${tt(OFFLINE_VORBEHALT)}`) : text; } catch { return text; }
}
