// ============================================================
//  AUD-D07-G2-008 (04.11.2026) — L'AUTEUR D'UN AVIS N'EST JAMAIS UNE ADRESSE.
//  Constat (g2, app MA › Chat › Schwarzes Brett) : « Geändert am 30.10.2026 ·
//  p-rolle-teamleiter@… » et un auteur en adresse de connexion : le profil sans
//  nom renvoyait l'e-mail de la session comme « nom ». L'écran dit le nom, ou à
//  défaut le PROFIL (DROLE_LABEL), jamais l'adresse — y compris pour les avis
//  déjà écrits ainsi.  Banc : __tests__/aud-d07-g2-008-autor-ohne-email.test.js
// ============================================================
import { DROLE_LABEL } from "../../lib/roles.js";

const istAdresse = (x) => /\S+@\S+/.test(String(x || ""));

/** Le nom d'auteur à afficher (ou à écrire) : `von` s'il n'est pas une adresse,
 *  sinon le libellé du profil `rolle`, sinon « Disposition ». */
export function autorAnzeige(von, rolle = null) {
  const v = String(von || "").trim();
  if (v && !istAdresse(v)) return v;
  if (!v) return "";
  return (rolle && DROLE_LABEL[rolle]) || "Disposition";
}
