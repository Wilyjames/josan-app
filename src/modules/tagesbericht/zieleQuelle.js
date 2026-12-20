// ============================================================
//  RACCORD (19.12) · LA PORTE DES ZIELE DE « HEUTE ZUERST » (E-1/E-2, concept:v2_audit_10_4_1219).
//  Tagesbericht ne nomme pas le module des Ziele de la direction (Brandmauer ⑨ de ziele-pglite) : il expose cette
//  porte et lit la fonction qu'on y pose. Le module qui a déjà le droit de lire les Ziele pose la porte à son
//  chargement (il est chargé au démarrage par la coque, avant tout écran). Sans porte : `null` → l'écran dit
//  « nicht gelesen », jamais un chiffre inventé. Module pur : aucun import.
// ============================================================
let QUELLE = null;

/** Pose (ou retire, avec autre chose qu'une fonction) la source des Ziele : `(drole) => Promise<übersicht>`. */
export function zieleQuellePorteSetzen(fn) { QUELLE = typeof fn === "function" ? fn : null; }

/** Lit les Ziele par la porte ; sans porte, `null` (l'appelant affiche « nicht gelesen »). */
export function zieleQuelleLesen(drole) { return QUELLE ? Promise.resolve().then(() => QUELLE(drole)) : Promise.resolve(null); }

/** Vrai si une source est posée (bancs). */
export function zieleQuelleGesetzt() { return QUELLE !== null; }
