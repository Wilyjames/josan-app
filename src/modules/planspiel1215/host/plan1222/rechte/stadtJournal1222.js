// C2-KONZEPT-RECHTE · 22.12.2026 (AU-8.9) — ouvrir un bâtiment sensible DANS la ville se note comme l'écran d'où viennent ses données
// (Finanzen, Anträge, Dokumente, Rentabilität, Stammdaten, Personalakte). Clé concept:v2_lesejournal_1222 ; AUS : rien, le même objet passe.
// Jamais un nom ni un contenu : le code de l'écran et, pour une personne, son empreinte. Un intérieur refusé n'est pas une lecture.
import { lesejournalNotieren } from "../../../../../lib/lesejournal1222.js";
import { empreinte } from "../../../../../lib/navigation/adresse.js";

const ORTE = Object.freeze({ finanzen: "finanzen", antraege: "antr", verwaltung: "dokumente" });
const PROFILE = Object.freeze({ chefin: "finanzen", statistiker: "rentab", master: "stamm", verwaltung: "dokumente" });
/** Le résultat d'une ouverture (host/innen.js) → la ligne du journal, ou null. PUR. */
export function stadtEintrag(r) {
  if (!r || r.art !== "innen") return null;
  if (r.domaene === "mitarbeiter") return r.ziel ? { ansicht: "stamm", art: "person", objekt: empreinte(String(r.ziel)) } : null;
  const ansicht = r.domaene === "profil" ? PROFILE[r.ziel] : ORTE[r.domaene];
  return ansicht ? { ansicht, art: null, objekt: null } : null;
}
/** Note l'ouverture et rend `r` tel quel ; jamais d'exception (le journal n'arrête aucun bâtiment). */
export function stadtNotieren(r) { try { const e = stadtEintrag(r); if (e) lesejournalNotieren(e); } catch { /* la vue d'abord */ } return r; }
