// ============================================================
//  06.12.2026 · M10-P (mission 21, point 8 ; défaut transmis par B5, audit des
//  circuits du 04.12, GRAND-CHANTIER/B/echtzeit-nav.md ligne 4) —
//  LA VÉRIFICATION DU WORKER SURVIT AU BFCACHE.
//
//  main.jsx (l.137-140) : l'écouteur `pagehide` ({ once: true }) coupait la
//  vérification `reg.update()` (toutes les 60 s et au retour au premier plan)
//  à CHAQUE pagehide, y compris quand la page entre au bfcache
//  (`e.persisted === true`). Restaurée du bfcache (iOS surtout), la page vit
//  sans plus jamais redemander le worker : le chemin « neue-version » ne sert
//  plus (rattrapé seulement par la Versionswache, toutes les 5 min).
//  Prouvé par src/modules/pwa/__tests__/m10p-bfcache-update-pruefung-1206.test.js,
//  qui exécute les VRAIES lignes de main.jsx contre une page simulée.
//
//  AN : un pagehide `persisted` (entrée au bfcache) ne coupe rien — la page
//  gelée ne tourne pas, ses minuteurs reprennent avec elle — et un pageshow
//  `persisted` (restauration) vérifie tout de suite. Un pagehide qui n'est pas
//  `persisted` (vraie fermeture) coupe tout, comme hier.
//  AUS (défaut, carte illisible comprise) : { once: true } et rien d'autre =
//  l'app d'hier, octet pour octet.
//  INTERRUPTEUR : `read_from["pwa:update_pruefung_bfcache_1206"] = "an"`, lu
//  une fois au chargement (main.jsx, `schalterAn`).
//  Fiche : docs/schalter/pwa-update-pruefung-bfcache-1206.md
//  Aucun import : main.jsx passe le lecteur, le banc passe sa page simulée.
// ============================================================

export const PWA_BFCACHE_SCHALTER = "pwa:update_pruefung_bfcache_1206";

/**
 * @param {{fenster?: EventTarget, pruefen?: () => unknown, an?: boolean}} p
 * @returns {{optionen: AddEventListenerOptions | undefined, behalten: (e: unknown) => boolean}}
 *   `optionen` : les options de l'écouteur `pagehide` ; `behalten(e)` : vrai si
 *   ce pagehide ne doit RIEN couper (entrée au bfcache, sous AN).
 */
export function pagehideWache({ fenster, pruefen, an = false } = {}) {
  if (an !== true) return { optionen: { once: true }, behalten: () => false };
  if (fenster && typeof fenster.addEventListener === "function" && typeof pruefen === "function")
    fenster.addEventListener("pageshow", (e) => { if (e && e.persisted === true) pruefen(); });
  return { optionen: undefined, behalten: (e) => !!(e && e.persisted === true) };
}
