// ============================================================
//  NAVIGATION · LA CIBLE D'ONGLET (W3f, 27.10.2026).
//
//  Un lien peut nommer l'onglet de l'écran qu'il ouvre (`{ tab }`), par
//  exemple « Zu den Konditionen » des Stammdaten en lecture seule, qui ouvre
//  Lohn (automatisch) sur l'onglet Konditionen.
//
//  PAS DE RACCOURCI DE MENU. Un premier jet (n°60 « Raccourcis ») faisait
//  ouvrir Material-QR comme un onglet de Material. Décision du propriétaire
//  (27.10.2026) : Material et Material-QR sont deux choses différentes,
//  Material-QR reste SON écran. Aucune vue n'est donc redirigée ici.
// ============================================================

/** La cible d'onglet d'une navigation, horodatée (`t`) pour qu'un second clic
 *  y ramène même après un changement d'onglet ; `null` sans onglet nommé. */
export function tabZielFuer(v, ziel, allow = [], t = Date.now()) {
  if (ziel && ziel.tab && allow.includes(v)) return { view: v, tab: ziel.tab, t, ...(ziel.monat ? { monat: ziel.monat } : {}) };   // 27.10.2026 (liste n°5) : le mois voyage avec l'onglet
  return null;
}

/** La cible d'onglet si elle vise CET écran, sinon `null`. */
export const tabFuer = (ziel, view) => (ziel && ziel.view === view ? ziel : null);
