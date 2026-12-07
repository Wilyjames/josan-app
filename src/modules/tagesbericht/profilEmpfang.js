// ============================================================
//  PROFIL-DEV (06.12) — LOT 1 « DESTINATAIRES PAR PROFIL COCKPIT » : LA CLÉ ET LA LISTE FERMÉE, CÔTÉ CLIENT.
//  Clé netz:profil_empfang_1206 (read_from ; absente = AUS). Serveur : 20261206120500 (mêmes profils, même liste).
//  Décision de la propriétaire (Q1, 06.12) : la partie d'une étape attribuée à un profil Cockpit va à TOUS les comptes actifs
//  de ce profil. Ici : une étape qui porte `profil` devient une tâche du PROFIL (`besitzerRolle`, sans personne) — chaque
//  membre la voit dans « Meine Ablauf-Schritte », le premier qui la fait la clôt pour tous. Profil sans membre actif : la
//  tâche va à la Geschäftsführung (Leitung), jamais perdue.
//  Clé AUS : profilEmpfangAn() est faux et AUCUNE forme ne change (ablauf.js, ablaufKette.js, écrans : l'app d'hier).
//  Aucun nom de personne : le serveur ne rend qu'un nombre de membres.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const PROFIL_SCHALTER = "netz:profil_empfang_1206";

/** La clé du lot. Carte illisible : faux (AUS). */
export function profilEmpfangAn() {
  try { return schalterAn(PROFIL_SCHALTER) === true; } catch { return false; }
}

/** Les profils Cockpit qui exécutent une étape (drole) — la liste du serveur (netz_profil_liste). GF : décide, n'exécute pas. */
export const ABLAUF_PROFILE = Object.freeze(["einsatzleiter", "teamleiter", "lnb", "kraftstoff", "unterkunft", "fahrgemeinschaft",
  "fuhrpark", "material", "verwaltung", "lohn", "projektmanager", "qm", "statistiker", "master"]);

/** Le rôle qui reçoit une étape dont le profil n'a aucun membre actif : la Leitung (Geschäftsführung). */
export const LEITUNG_ROLLE = "chefin";

export const istAblaufProfil = (p) => typeof p === "string" && ABLAUF_PROFILE.includes(p);

/** Les rôles d'un compte, tels que l'écran les connaît : la liste fournie, sinon le profil courant. */
export function rollenVon(ich) {
  const r = ich && Array.isArray(ich.rollen) ? ich.rollen : [ich && ich.drole];
  return [...new Set(r.map((x) => (x == null ? "" : String(x).trim())).filter(Boolean))];
}

// ============================================================
//  M3-P2 (07.12) — LOT 2 « PARTIES PARALLÈLES » : clé netz:profil_teile_1206 (read_from ; absente = AUS). Serveur : 20261207070500.
//  Décision de la propriétaire (Q2) : une étape peut se partager en 2 à 4 PARTIES parallèles, chacune à un profil Cockpit ;
//  l'étape suivante ne démarre que quand TOUTES sont faites. Elle n'agit que si la clé du lot 1 est AN aussi.
//  Clé AUS : profilTeileAn() est faux et AUCUNE forme ne change.
// ============================================================
export const TEILE_SCHALTER = "netz:profil_teile_1206";
export const TEILE_MIN = 2;
export const TEILE_MAX = 4;

/** La clé du lot 2 (ET celle du lot 1). Carte illisible : faux (AUS). */
export function profilTeileAn() {
  try { return profilEmpfangAn() && schalterAn(TEILE_SCHALTER) === true; } catch { return false; }
}
