PROTOCOL=v6
PHASE=P1 → **mode RETEST** (4 lignes `OPEN` : `P1` neuve, `P2` du n°266 encore due, `P2` bundle, `P3` ancienne)
CURSOR=**RETEST `P2` — finir le n°266 : la cloche de T14-MA-C** (RETEST-QUEUE, ligne 91)
STATUS=⚠ **TRANSIENT_FAILURE — le navigateur s'est figé APRÈS le déploiement, avant le 3ᵉ écran.**
  Défaut `n°266` mesuré, corrigé, déployé, prouvé **aux deux tiers**. ① **SOL AVANT**
  (`index-B0HKIlEv.js`) : `FINALTEST Funkgerät` est INTÉGRALEMENT rentré — `1 · 1 · 6 · 0`
  (**ÜBERFÄLLIG 0**), la position a quitté `RÜCKGABEN OFFEN (1)` où ne reste que le témoin
  `P-TEST40-Kegel · T12-C · 6` — et **les TROIS cloches disent le contraire** : Dispo (78)
  « Einsatz beendet, **Material noch draußen** », T14-MA-B (13) « · 2 · », T14-MA-C (7) « · 1 · ».
  ② **FAMILLE (iii), CÔTÉ SORTIE** : la sentinelle savait ENTRER (id déterministe, `sende`
  remplace) et pas SORTIR ; pire, `if (!notifs.length) return` sortait AVANT tout, précisément
  quand il y avait à retirer, et le cache partait de `""` = la signature vide. ③ **DÉCISION** :
  la relance vit **tant que la règle la rééméttrait** — le message affirme DEUX faits (« beendet »
  ET « noch draußen »), aucune des deux branches proposées ne suffit ; une seule autorité pour
  l'émission ET la survie. ④ **BALAYAGE DE FAMILLE : ELLES ÉTAIENT QUATRE** — Material, Kraftstoff
  (Beleg arrivé), Fuhrpark (TÜV repoussée), Abwesenheit (AU fournie) ; le geste de sortie vit en
  **UN** endroit, `notificationsRepository.raeumeAuf`. ⑤ **LE GARDE QUI COMPTE AUTANT QUE LA
  RÈGLE** : une source pas encore chargée est indiscernable d'un problème résolu → aucune
  sentinelle ne balaie sans sa source (banc ⑨/⑮). ⑥ **VERDICT ÉCRAN** (`index-BnEeSyBk.js`, relu
  au `script[src]`) : Dispo **78 → 77**, filtre `Alle` = **0×** relance, **0×** « noch draußen »,
  voisines intactes (`3× Übergabe abgelehnt`, `2× Mindestbestand`, `4× Material geplant`,
  `ZU ERLEDIGEN 40`) ; T14-MA-B **13 → 12**, **0×** relance et **`Material übernommen` toujours
  là** — le balayage n'a pris que ce qu'il a écrit. ⑦ **MANQUE** : T14-MA-C (7 → 6 attendu) +
  console/réseau — 3 timeouts sur 3 outils, drapeau `BROWSER-WEDGED` posé pour le superviseur.
LAST_CLOSED=**aucune ligne fermée ce tick** (la `P2` reste ouverte pour un écran) · banc `n266`
  **15/15** à deux étages · rouge-avant **11/15** par MUTATION de la règle de sortie · suite
  **524 fichiers / 8 092 verts** (2ᵉ passe ; 1 timeout de charge, cf. FLAKY) · `eslint` 0 · NEXT_DEFECT=**n267**
LAST_COMMIT=`fecbee7` (poussé) · LAST_BUILD=**`index-BnEeSyBk.js`** · Version `5b9975e2-02e1-4877-bdc5-6de26f90bc0a`
  · AUTH_STATE=**authentifié** (session retrouvée sur disque, AUCUN re-login ; profil Administrator)
OPEN_RESERVES=inchangées : 2ᵉ écran Bertan/Chris · `materialOffen` l. 3238 · `P0` paie hors Lohn ·
  `state:lohnabschluss` · écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58 ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · FLAKY_BLOCKERS=**aucun** (9ᵉ contention, EXPLIQUÉ)
STALE_PASSES=**`n°265` côté T14-MA-C** (sa cloche n'a pas été rouverte après le déploiement)
OPEN_RETESTS=**4** — `P2` n°266 : la cloche de T14-MA-C ; `P1` : la SORTIE des 3 autres sentinelles
  (déployée, jamais rencontrée par l'écran) ; `P2` : le bundle `index-BnEeSyBk.js` doit rendre
  Material-QR, Lohn-Monat, Kraftstoff, Projekte, Postfach ; `P3` : `planNachricht.js`.
NEXT_ACTION=rouvrir la cloche de **T14-MA-C** (Administrator → MITARBEITER-ANSICHT → T14-MA-C →
  cloche, filtre `Alle`) : badge **7 → 6** et **0×** « Material-Rückgabe fällig » ; puis console
  (error) + réseau sur la fenêtre. Alors seulement la `P2` ferme. ⚠ Nettoyages : `P-N260-PROJEKT`
  + `N-001` ; blob photo orphelin du 19.08 01:33 ; `FINALTEST Funkgerät`. ⚠ Arbre : `package*.json`
  + `capacitor.config.json` = Capacitor/iOS de Wilfrid, jamais touchés.
