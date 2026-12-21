// « Mein Zwilling premium » (hotfix 05.12) : la date du jour en toutes lettres, à partir du jour ISO du serveur.
import { tt } from "../../i18n.js";

const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MONAT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** « Mittwoch, 9. Dezember 2026 » à partir du jour ISO du serveur (déjà Berlin) : calcul sur le calendrier, sans fuseau. */
export function tagLang(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!m) return "";
  const j = +m[1], mo = +m[2], t = +m[3];
  const wt = new Date(Date.UTC(j, mo - 1, t)).getUTCDay();
  return `${tt(WOCHENTAG[wt])}, ${t}. ${tt(MONAT[mo - 1])} ${j}`;
}
/** M3-DF (08.12) : « · über Profil » / « · Teil k/n » pour une étape reçue par un profil ou une partie (clé
 *  zwilling:mein_profil_schritte_1208 ; AUS : le serveur ne rend jamais `via`, la chaîne est vide). */
export const viaText = (z) => (z && z.via === "teil" ? ` · ${tt("Teil")} ${z.teil}/${z.teile_anzahl}` : z && z.via === "profil" ? ` · ${tt("über Profil")}` : "");
