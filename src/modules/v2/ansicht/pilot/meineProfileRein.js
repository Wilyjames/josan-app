// C2-PAIE-JSX (compte 2, I40) · `meineProfile`, voisin PUR de lib/fixProfileSicht1216.js#meineProfile (même corps), pour
// l'écran Pilot. fixProfileSicht1216.js tire lib/verlauf.js et lib/roles.js, dont la chaîne atteint la paie
// (roles.js → lohnKontoProfile.js). Ici l'acteur se lit par lib/akteurKarte.js (aucun import), où verlauf.js pose son lecteur
// à son chargement : dans l'app, même acteur, même instant. Banc d'égalité : __tests__/meine-profile-rein-1219.test.js.
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";

/** Tous les profils du compte connecté (l'union), à défaut le profil actif ; `ich` : banc. */
export function meineProfile(ich = undefined) {
  try {
    const a = ich !== undefined ? ich : verlaufAkteur();
    if (!a) return [];
    const l = Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : [];
    return [...new Set(l.map(String).filter(Boolean))];
  } catch { return []; }
}
