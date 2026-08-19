PROTOCOL=v6
PHASE=P1 → **mode RETEST** (3 lignes `OPEN` : `P2` l.98 bundle, `P2` l.99 `material_geplant`, `P3` l.81)
CURSOR=**RETEST `P2` l.98 — la garde de bundle, à re-cibler sur `index-rX2WSb4-.js`** (la l.96 est FERMÉE ce tick)
STATUS=✅ **TICK_CLOSED — la ligne `P2` l.96 est `CLOSED` : les quatre mesures d'écran manquantes sont lues, plus une cinquième en prime. Aucun code touché, aucune écriture métier.**
  ① **LES QUATRE MESURES QUE LE NAVIGATEUR FIGÉ AVAIT VOLÉES AU TICK PRÉCÉDENT** (chunk `index-rX2WSb4-.js` relu au `script[src]` AVANT le premier geste ET après le dernier) : cloche **T14-MA-C** `6 → 4` · **témoin Alex Nguefack** intact · cloche **Materialwirtschaft** sans seuil · console/réseau propres.
  ② **`T14-MA-C`** : filtre `Alle` **vérifié à `aria-selected`** (le panneau s'ouvre sur `Woche` — piège consigné), **0 groupe replié**, badge `aria-label="Benachrichtigungen (4)"`, `ZU ERLEDIGEN 4`. `Material übernommen` = **0 occurrence**. Les 4 survivants sont les 4 non-matériels du relevé du 19.08 04:36, **ligne pour ligne** (`3× Neue Schicht zugewiesen` + `1× Schicht als NICHT durchgeführt erfasst`).
  ③ **LE TÉMOIN, VU DE SES PROPRES YEUX** : `Alex Nguefack` badge **12** = `ZU ERLEDIGEN 8` + `INFOS 4`, groupe **déplié**, les **8× `Material übernommen`** lus un par un (`P-TEST40-Kegel · 1/1/1/2/10/2/2/4 Stück · T12-C`). Il porte encore 6 Kegel sur `T12-C` → le ménage retire l'obsolète, **il ne balaie pas la famille**. C'est la mesure qui sépare « la règle a jugé » de « le ménage a passé ».
  ④ **CLOCHE `Materialwirtschaft`** (`🔀 Profil wechseln ▸ 📦 Materialwirtschaft`) : badge **9** = `ZU ERLEDIGEN 8` + `INFOS 1`, filtre `Alle`, déplié — **`Mindestbestand unterschritten` = 0**, `nachbestellen` = 0. Restent `3× Übergabe abgelehnt`, **`4× Material geplant`**, `1× teilweise angenommen`, `1× bestaetigt`.
  ⑤ **BONUS — 5ᵉ cloche, la Disposition** : **77 → 75**, `ZU ERLEDIGEN` **40 → 38**, `Mindestbestand unterschritten` **2 → 0**. Le **−2** referme l'arithmétique du seuil sur une surface indépendante de celle qui l'a nommé.
  ⑥ **CONSOLE `error` = 0** (toute la session, 1 message en tout) · **réseau 480 requêtes `/rest/v1/app_state` toutes `[200]`**, Resource Timing **187 entrées toutes `200`**, **250 ressources zéro ≥400**.
  ⑦ **UNE SEULE ÉCRITURE DE TOUT LE TICK, NOMMÉE** : `[PATCH] state:dispoprofiles` = l'effet `legacy/App.jsx` l.1272-1275 qui enregistre le `drole` courant, conséquence mécanique de mon propre changement de profil. **Zéro écriture métier** (`state:notifv2`, `state:material`, `state:fuelreq` : aucun verbe). **Sol rendu** : profil ramené à `Administrator`, aucun objet `P-*` créé.
  ⑧ **RÉPARATION DE PERSISTANCE, dans le même tick (contrat §6b)** : l'INDEX DES VERDICTS mentait une **troisième** fois — la ligne « 55..100 non entamés » avalait **cinq TESTs joués et clos** (55 n°242, 56 n°243, 57 n°246, 58 n°248, 59 n°257 — ce dernier porte `VERDICT : PASS-JOUE` écrit noir sur blanc l. 17269). Les cinq lignes sont écrites **depuis les corps**, avec leurs réserves. **Et ce qui n'est pas déguisé** : le **TEST 60 n'a AUCUN corps** alors que 4 défauts (n258..n261) ont été nommés sur son terrain — il n'est ni clos ni sautable, c'est le prochain arrêt du curseur dès que la file RETEST sera vide.
LAST_CLOSED=**RETEST `P2` l.96 — `CLOSED`, PASS-JOUE** · registres écrits : SZENARIEN (§ ⑩ des 4 mesures + INDEX réparé, 5 lignes + la note du TEST 60), RETEST-QUEUE (l.96 `CLOSED` ; l.98 re-ciblée sur le bundle neuf), PASS-REGISTRY (ligne `n°268`, `FRESH`), INVARIANTS (§ STATUS tenu **dans les deux sens**, le tableau des 5 cloches), STATE-DIFFS (§ diff de fermeture, BEFORE/ACTION/AFTER + l'écriture unique nommée + la leçon du filtre `Woche`)
NEXT_DEFECT=**n269** (aucun code touché ce tick : ni lint, ni banc, ni déploiement)
LAST_COMMIT=*(voir git — commit de fermeture du n°268)* · LAST_BUILD=**`index-rX2WSb4-.js`** · Version ID `abc1b79d-5d55-46ab-bea6-4db9511c9823`
  · AUTH_STATE=**authentifié** (onglet `about:blank` au boot après relance du serveur, session retrouvée sur disque, AUCUN re-login ; Administrator)
OPEN_RESERVES=inchangées : 2ᵉ écran Bertan/Chris · `materialOffen` l. 3238 · `P0` paie hors Lohn ·
  `state:lohnabschluss` · écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58·59④ ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠
  · garde STRICTE du préfixe (côté « id non déterministe chez un homme qui ne porte plus rien » : le cas
    a DISPARU du produit avec le n°268, plus aucun écran ne peut le fabriquer — tenu au banc)
  · 2 coquilles KV vides (`file:6owuwvx`, `file:g7rt4y6`)
  · axe de mois du carburant = `createdAt` (décision de Wilfrid, pas correction)
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · FLAKY_BLOCKERS=**aucun**
STALE_PASSES=**aucun requis** — aucun code touché ce tick.
OPEN_RETESTS=**3 lignes** — `P2` l.98 (garde de bundle, cible **`index-rX2WSb4-.js`**) ; `P2` l.99 (`material_geplant`, 3ᵉ occurrence du motif) ; `P3` l.81 (`planNachricht.js`).
NEXT_ACTION=**RETEST `P2` l.98** : relire sur `index-rX2WSb4-.js` ce que la ligne n'a pas encore couvert — `Material-QR ▸ Übersicht`, `Lohn-Monat` (**les DEUX portes** du n°241 : le piège d'homonymie de menu est consigné), `Kraftstoff` (comptes MA + la prévision du n°267), `Projekte & Nachträge`, `Baustellen-Postfach`. Les **cinq cloches** et `Bestand & Radar` y sont **déjà relus** ce tick — ne pas les rejouer.
  ⚠ Nettoyages en attente : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ; `FINALTEST Funkgerät` ; coquilles KV vides `file:6owuwvx` et `file:g7rt4y6`.
  ⚠ Arbre : `package*.json` + `capacitor.config.json` = Capacitor/iOS de Wilfrid, **intacts, jamais commités par la campagne**.
