// ============================================================
//  LAUF 3 · 08.10.2026 — LE RECOURS DU QUALITATSMANAGER, SEIZIEME PROFIL.
//
//  Le profil `qm` est ne apres la table `FREI_REZEPTE` : ses 12 gestes du
//  Drehbuch v3 (la chaine T7 entiere, dix maillons, plus la QM-Ubersicht et
//  l'Audit-Mappe) sortaient « frei » sans aucun pas.
//
//  CE QUI RESTE A LA MAIN DE LE PROPRIÉTAIRE, ET QUE CETTE RECETTE NE CONTOURNE PAS :
//  le compte de test `p-rolle-qm` et son profil Chrome n'existent pas encore
//  (concept §11). Sans eux, la session ne s'ouvre pas et chaque geste sort
//  BLOCKED en NOMMANT la session absente — jamais FAIL, parce que ce n'est pas
//  l'app qui manque. C'est exactement ce que le Drehbuch annonce pour les
//  gestes de compte.
//
//  Un verdict de lecture, et il le dit : voir _vt2609-l3-anker.mjs.
// ============================================================
import { recoursParAnker } from "./_vt2609-l3-anker.mjs";

export const probe = recoursParAnker({
  nom: "rz-frei-qm",
  origine: "LAUF 3 · recours du profil qm (concept §6 chaine T7, §9 phase 0 point 5)",
});
