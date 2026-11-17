// ============================================================
//  e19b · CLIENT (17.11.2026, DIAG, décision de M6) — les GESTES dans un fil d'Abteilung
//  restent à l'Abteilung, comme l'envoi (`darfAbteilungChat`, repository.dispoSenden).
//  « L'ordre du propriétaire du 17.11 prime sur K1E-03 pour la lecture » : e19 reste éteint ;
//  la LECTURE ne change pas ici. Ce module ne garde que trois écritures qui, aujourd'hui,
//  ne regardent que `nurLesen` : archiver, rouvrir (à la main), la quittance « lu ».
//
//  Clé `chat:abteilung_gesten_eigene` (carte read_from, AUS par défaut ;
//  fiche docs/schalter/chat-abteilung-gesten-eigene.md).
//   · AUS : rien ne change (aucun geste refusé).
//   · EIN (`"an"`) : dans un fil `a_<abteilung>_…` qui n'est pas de SES Abteilungen
//     (chatAbteilungenFuer : master et chefin ont les 10), le bouton est désactivé avec la raison,
//     la quittance n'est pas posée, et le dépôt n'écrit rien (`{ nurAnsicht: true }`, pas d'erreur).
//   · Sans profil (session MA, appel interne) ou hors fil d'Abteilung : jamais refusé.
// ============================================================
import { abteilungAusKonvId, darfAbteilungChat } from "./logic.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const GESTEN_SCHALTER = "chat:abteilung_gesten_eigene";

/** Ce profil est-il RETENU de toucher ce fil (archiver, rouvrir, marquer lu) ? */
export function abteilungGesteVerboten(drole, konvId, an = schalterAn(GESTEN_SCHALTER)) {
  if (!an || !String(drole || "").trim()) return false;
  const t = abteilungAusKonvId(konvId);
  if (!t || !t.abteilungId) return false;
  return !darfAbteilungChat(drole, t.abteilungId);
}

/** La raison dite à côté du bouton désactivé. */
export function abteilungGesteGrund(konvId) {
  const t = abteilungAusKonvId(konvId);
  return "Nur Ansicht — das kann nur " + (t && t.abteilung ? t.abteilung.label : "die Abteilung");
}
