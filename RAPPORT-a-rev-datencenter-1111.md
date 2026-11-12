# RAPPORT — a/rev-datencenter-1111 (revue 10, datencenter)

Audit fusionné : a/mod-datencenter-1111 @0a71dd393e — 9 commits, tous BON (n°4 complété par R2, banc ④ réécrit aussi strict).

## Corrigé (banc de comportement chacun, src/__tests__/rev-datencenter-1111/)
- R4 1b49ac4ebb · R5 1bc248fdc6 · R6 (rev 3) · R1 TRANCHÉ 91b1a38345 · R2 TRANCHÉ 1845ce4025 · R3 : décision n°13 de le propriétaire, INCHANGÉ (rien de caché)
- 066-F1 (rev 5) · 066-F1 bis (rev 6) · 066-F2 db03b913fe
- P086-2 6b6826077b · P086-1 part datencenter 11b5610b5d (part App.jsx → lot C, voir HORS-PERIMETRE H5)
- P056-2 996824a32a (le voile suit la catégorie SOURCE ; ferme aussi une fuite : Lohnabrechnung reclassée « Sonstiges » vue du Material)
- P030-4 7761429599 · P020-F13 3d2796291b + 3439eab82e
- Audit propre : A1 76b66a1277 (échéance « 05.10.2026 ») · A2 e613d98dfe (double tap Speichern) · A3 909fbd9772 · A4 113883d209 (hors ligne) · A5 4b2877a96c
- Bancs existants réécrits aussi stricts : mod ④ lohnexport, r33-regards-tragen-den-schleier, szenario.16-gleichzeitig ⑤.

## Bancs
Dernière série : datencenter + mod/rev-1111 + bugs947/l08 + szenario.16 → 766/766 verts ; eslint 0 ; build 133 fichiers.
Passe large finale (80 lecteurs) interrompue par l'arrêt ; la précédente : seuls rouges = les deux bancs réécrits depuis + H4 (déjà rouge sur la base).
Invariants App.jsx/styles.js/roles.js intacts ; aucune migration.

## Reste (hors périmètre, détail dans src/__tests__/rev-datencenter-1111/HORS-PERIMETRE.md)
H1 lib/pflichten/deckung.js:676 · H2 lib/dates.js:471 berlinDatum · H3 formulaire Verwaltung sans fichier · H4 buecher.test.js (horloge) · H5 App.jsx part P086-1 ·
H6 (non encore écrit) lib/dokument/leser.js:257 : passer `quellKategorie: dok.quellKategorie` dans l'entrée (aujourd'hui contourné dans la vue par `dz.quellKategorien`).

## Reprise M1.r30a (11.11, 04:45Z → arrêt de sauvegarde 09:00Z)
- Tête reprise a34ed32b80 ; `git merge origin/coord/train-ecrans-5` @ac82d59cc9 (propre, aucun conflit) → 4c0c089f3.
- Bancs rejoués sur la tête fusionnée (TZ=Europe/Berlin) : `npx vitest run src/modules/datencenter src/__tests__/rev-datencenter-1111 src/__tests__/mod-datencenter-1111 src/modules/dokumentation/__tests__/buecher.test.js` → 74 fichiers / 600 tests, EXIT=0 (buecher vert par 78a8e01ea3 du train). `npx eslint src/modules/datencenter src/__tests__/rev-datencenter-1111` → EXIT=0.
- Banc ENTIER : lancé, NON TERMINÉ (tué à la limite de temps du fond, aucun verdict) → à rejouer par tranches (`--shard=i/6`). Le « 2243/2244 » d'avant n'est donc PAS reconfirmé sur 4c0c089f3.
- Revue CSS 390/820/1440 (Playwright local) : temps jusqu'à l'écran 552 / 464 / 414 ms ; aucun défilement en largeur de la page aux trois tailles ; une faute tablette H7 (styles.js → A.u-styles), banc rouge écrit, FAUTE PAS ENCORE ENVOYÉE sur le bus.
- Aucune ligne de src/modules/datencenter modifiée dans cette reprise ; aucune migration.
- §7 : les 33 commits de la branche antérieurs à cette reprise (f8c20fd82 … a34ed32b8) portent une ligne « Co-Authored-By » avec un nom de modèle ; laissés tels quels (aucune réécriture, aucun force-push). Les commits de la reprise n'en portent pas.

## Reprise 2 M1.r30a (11.11, 09:20Z → arrêt de transmission à M2 09:56Z)
- `git merge origin/coord/train-ecrans-5` @fddbebab1e (train 30 + express 30b ; propre, aucun conflit) → ac84bca89. Périmètre rejoué : 74 fichiers / 600 tests EXIT=0.
- CORRIGÉ PR-gf-c-13 (M2.p-gf-c, SENSIBLE collision) 2afea9230 : `bearbeitungPatch(b)` (logic.js:989, même ligne que la fin de `bearbeitungGeaendert`) n'envoie que les champs changés ; DatencenterView.jsx:419 `schichtSetzen(bearbeiten.id, bearbeitungPatch(bearbeiten))`. La porte `dokumentSetzen` fusionne sur la couche relue → le reclassement d'un collègue survit. Banc `rev-datencenter-1111/gf-c-13-bearbeiten-nur-geaendertes.test.js` : 3 rouges → 3 verts (dont deux utilisateurs par la porte réelle) ; banc de M2 `profils-1111/gf-c-13-…rouge.test.js` joué copié : 2/2 verts.
- CORRIGÉ P026-3 (M1.r15a) 2afea9230 : DatencenterPlan.jsx l.9 (import DROLE_LABEL, même ligne), l.21 « Verantwortlich: <profil> » depuis `plan.anlass.loesbarDurch`, l.32 pas de « Nicht umkehrbar. » pour `neuBerechnen` ; planSchritt.js:56 idem dans la question. Banc `rev-datencenter-1111/p026-3-plan-neuberechnen-umkehrbar.test.jsx` (repris de a/parcours-026-1111) : 3 rouges + 1 témoin → 4/4 verts.
- P040-06 (M1.r16a) : déjà corrigée = P030-4 7761429599 (DatencenterView.jsx:681 « Entfernt von ») ; ack.
- F22b (A.q-f22b) : la ligne lauf4/gs0-d3…test.js:105 teste koordination → renvoyée à A.q-f22b (bus 20261111T094035Z-M1_r30a-A_q-f22b-edz3) ; eslint datencenter + rev + mod = 0.
- H7 ENVOYÉE à A.u-styles (bus 20261111T094032Z-M1_r30a-A_u-styles-45yb).
- Après correction : périmètre 76 fichiers / 607 tests EXIT=0 ; eslint 0.
- Serveur : aucune table propre au module ; `state:datencenter` est un blob KV miroité (kvs_datencenter, security definer, revoke public/anon/authenticated) — infra de A, rien à corriger ici. N+1 : `vorschlagLauf.js:72` pose les Zeiger un par un (lecture+écriture+trace+cloche chacun) — VOULU (une cloche par proposition ; `zeigerSetzenViele` ne sonne pas), laissé. Temps réel : `state:datencenter` n'est pas dans QUELL_KEYS mais, clé inconnue d'`echtzeitAbgleich`, elle relance toutes les requêtes → DATENCENTER_QK relu ; pas de défaut.
- Aucune migration.

## Bancs — banc ENTIER par tranches (`TZ=Europe/Berlin npx vitest run --shard=i/6 --maxWorkers=4`)
- Tranche 1/6 : 962 fichiers, 9393 passed | 1 expected fail | 1 skipped, EXIT=0 (jouée pendant les corrections 2afea9230 : état mixte ac84bca89/2afea9230).
- Tranches 2–6 : NON jouées (arrêtées par l'ordre de transmission). Commande : `npx vitest run --shard=2/6 --maxWorkers=4` … `--shard=6/6`. Rouges connus à ne pas signaler : k1676 « erneut_abgelehnt », v10.be-recettes-310, r34-kraftstoff ×2, josan-v2-001 ⑥, sceaux-morts ②, s01-quellen-register, rollen-inventar-wache:44.

## Reprise 3 M1.r30a (11.11, 13:05Z — poste repris sur le compte A, adresse de bus inchangée)
- PIÈGE DU REVERT vérifié AVANT de fusionner : `git log origin/coord/train-ecrans-5 --grep datencenter` ne montre que
  la fonte `19ef1764b train 31 : fonte de a/rev-datencenter-1111 @992228966b` et le hotfix écrans `80abbc126` ;
  AUCUN « rev-datencenter EXCLU », aucun `Revert` de la fonte. `git merge-base --is-ancestor 992228966b
  origin/coord/train-ecrans-5` = vrai : le wagon est DANS le 31 et n'en a pas été retiré. La fusion était donc sûre.
- `git merge-tree --write-tree origin/coord/train-ecrans-5 666f8dd46c` → `31d571bf5eb5` (un seul arbre, aucun conflit),
  puis `git merge origin/coord/train-ecrans-5` @e7cd763130 (trains 31 + 31b + 31c) → b7116764e, propre.
- Le train n'a touché mon module NULLE PART depuis la fonte : entre 992228966b et e7cd763130, sous
  `src/modules/datencenter` et `src/lib/dokument`, seuls `lib/dokument/ablage.js`, `maKatalog.js`, `maKatalogSeit.js`
  et deux de leurs bancs ont bougé — le module ne les IMPORTE pas (trois mentions, toutes en commentaire :
  `registerRepository.js:37`, `repository.js:223`, `logic.js:84`). Aucune interaction à juger.
- Périmètre rejoué sur la tête fusionnée (TZ=Europe/Berlin,
  `npx vitest run src/modules/datencenter src/__tests__/rev-datencenter-1111 src/__tests__/mod-datencenter-1111 src/modules/dokumentation/__tests__/buecher.test.js --maxWorkers=4`)
  → 76 fichiers / 607 tests, EXIT=0.
- H7 FERMÉE sans rien refaire : A l'a reprise mot pour mot dans `src/styles/bueroEcrans.js` l.60-61
  (`@media (min-width:621px){[data-anker=datencenter] .dz-tabelle td:last-child>.kf-lt-akt{min-width:232px}}`),
  express 31b, EN PROD ; son banc est `src/__tests__/hotfix-ecrans-bureau-1111/h7-datencenter-tablette.test.js`.
  `fautes/h7-tablette-aktionen-spalte.rouge.js` est périmé, gardé comme trace, toujours non joué.
- H6 TRANCHÉE par la fenêtre (§5), RIEN envoyé à A : `leseDatencenter` (leser.js:530-536) applique bien
  `wendeOverlayAn`, donc les documents portent `kategorie` (re-classée) et `quellKategorie` (la source), mais
  `rohEintrag` (l.258) laisse tomber `quellKategorie`. Les DEUX seuls chemins qui voilent par catégorie sont
  couverts : (1) `DatencenterView.jsx:129` contourne par `mitQuellKategorie(…, dz.quellKategorien)`, banqué ligne
  pour ligne par `r33-regards-tragen-den-schleier.test.js:24` ; (2) `nachweisPaketVorbereiten.js:73`
  `kastenDeckungLesen` appelle `leseDatencenter` SANS `einstellungen`, donc sans overlay du tout — les entrées y
  portent déjà la catégorie d'origine. Aucune fuite vue par qui que ce soit, donc aucun banc `.rouge` ne peut la
  prouver, et le §3 exige ce banc pour un RENDU « FAUTE » : on ne fait pas porter un jeton `src/lib` à A pour une
  dette de forme. La dette tient en une ligne, écrite dans HORS-PERIMETRE.md. (rev-datencenter 20, 9a3e3af70)
- Collisions hors ligne AU-DELÀ d'A4 : CLOS, rien à corriger dans le module. Les écritures du centre passent par
  `seriellesRepository(DATENCENTER_KEY, …)` (repository.js:364), donc par `sSeriell`/`mitWiederholung`
  (lib/storage.js:1691-1746) : file d'un geste à la fois par magasin, relecture puis rejeu sur collision, et la
  coupure réseau est tenue par la file d'attente de `lib/storage.js` (`ausstehendeSchreibungen()` l.1393, bancs
  `speicher-warteschlange` ③⑨⑪, `r35-offline-teil-nachsenden`). C'est l'infra de A ; les collisions PROPRES au
  module sont toutes corrigées (A2 double tap Speichern, A5, « Zurückholen » deux fois, PR-gf-c-13 deux
  utilisateurs). Aucune perte de donnée restante à nommer ici.
- Lenteur : AUCUNE ligne de `src/modules/datencenter` modifiée dans cette reprise (seul HORS-PERIMETRE.md a bougé),
  donc pas d'avant/après à chiffrer pour ce wagon ; le seul relevé reste celui de la reprise 1 (temps jusqu'à
  l'écran 552 / 464 / 414 ms à 390 / 820 / 1440 px, Playwright local).
- Aucune migration. Invariants intacts : App.jsx, styles.js, roles.js non touchés ; aucun fichier de `src/lib/**`
  ni `src/legacy/**` modifié.

## Bancs — banc ENTIER par tranches sur la tête fusionnée (TZ=Europe/Berlin, `npx vitest run --shard=i/6 --maxWorkers=4`)
- Tranche 1/6 : **1014 fichiers, 9617 passed | 1 failed | 1 expected fail | 1 skipped, EXIT=1**.
  Le SEUL rouge : `src/modules/maB3/__tests__/rev-mab3-1111-tasten.test.jsx:92` — **pas mon module, pas mon wagon**,
  et **déjà rouge sur la tête du train NUE** : vérifié dans un arbre de travail séparé sur
  `origin/coord/train-ecrans-5` @e7cd763130 (`npx vitest run …/rev-mab3-1111-tasten.test.jsx --maxWorkers=1`
  → 1 failed | 3 passed, même assertion). Cause trouvée : `corr-g3 2` (43c485e9b, `kraftstoff/tankHeld.js:52-58`)
  a mis le repli DANS `zurAnfrageScrollen`, qui rend `true` ; le repli de `maB3/TankMa.jsx:60` est devenu du code
  mort et le banc épingle SA chaîne (`[data-a=tkDet]`, sans guillemets) au lieu de celle de `tankHeld.js`
  (`[data-a="tkDet"]`, avec). Rien de cassé en prod : les vraies cartes portent `data-a="tkDet" data-v`
  (`TankMa.jsx:139`, `:213`) dans `#tk-liste` (`:199`), le second sélecteur les trouve, le défilement marche.
  ENVOYÉ à A pour routage (bus 20261111T123111Z-M1_r30a-A-nu5c, INFO) ; je n'y touche pas.
- Tranche 2/6 : 1014 fichiers, **10393 passed | 5 skipped, EXIT=0** — zéro rouge.
- Tranche 3/6 : 1014 fichiers, **9966 passed | 2 skipped, EXIT=0** — zéro rouge.
- Tranche 4/6 : 1013 fichiers, **9746 passed | 2 failed | 1 expected fail | 1 skipped, EXIT=1**.
  Les DEUX rouges — `src/__tests__/audit-knopf-ohne-grund.test.js:234` (S38, 4 boutons sans motif) et
  `src/__tests__/w2-datenschicht.test.js:191` (une queryKey dont la racine n'a pas pu être lue) — sont des gardiens
  qui balaient tout le dépôt, et **tous deux déjà rouges sur la tête du train NUE** @e7cd763130 : rejoués dans un
  arbre de travail séparé, les sorties d'échec sont IDENTIQUES AU CARACTÈRE PRÈS à celles de ma tranche (seule la
  ligne « Test Files » diffère, 2 fichiers joués contre 1013). Aucun coupable de plus chez moi.
  Cause unique des deux, hors de mon module : `src/modules/papierkorb/components/PapierkorbAnsicht.jsx` — le
  ternaire de queryKey l.32 (racine non littérale, illisible pour `scripts/echtzeit-karte.mjs`) et les 4 `disabled=`
  sans `title` (l.105, 122, 128, 132), posés par le tour « AUDIT 11.11 ④ » / `rev-papierkorb`.
  ENVOYÉ à A pour routage avec le remède (bus 20261111T132658Z-M1_r30a-A-iknw, INFO) ; je n'y touche pas.
- Tranche 5/6 : 1013 fichiers, **10463 passed | 4 failed | 1 skipped, EXIT=1**. Les 4 rouges : `audit-schirm-rendu`
  ×3 (gardien du poison : écran-parapluie, `papierkorb/PapierkorbAnsicht`, `verwaltung/VerwaltungBereich`) — pas mon
  module — et `josan-v2-001` ⑥, rouge CONNU de la liste.
- Tranche 6/6 : 1013 fichiers, **10575 passed | 2 expected fail | 4 skipped, EXIT=0** — zéro rouge.
  (Le lanceur de fond est mort au redémarrage du worker après la tranche 4 ; relancé détaché par `setsid` pour 5
  et 6, mêmes commandes, même tête, rien de perdu.)
- Base du balayage des 6 tranches : @e7cd763130 (31c) + wagon. Le 31d est arrivé pendant (annoncé par A).

## Fusion de l'express 31d et verdict final des rouges
- PIÈGE DU REVERT refait sur la NOUVELLE tête @eadc4e6a19 avant tout geste : aucun « rev-datencenter EXCLU »,
  aucun `Revert` de la fonte `19ef1764b`, et `git merge-base --is-ancestor 992228966b origin/coord/train-ecrans-5`
  = vrai. Le wagon y est toujours.
- Le 31d NE TOUCHE AUCUN fichier de mon périmètre : `git diff --name-only e7cd76313 eadc4e6a19` filtré sur
  `datencenter|lib/dokument` = vide. Les verdicts des 6 tranches valent donc pour le code du wagon.
- `git merge-tree --write-tree` → `190bfbbd544e` (propre), puis `git merge` @eadc4e6a19 → 92aee72fe.
- Périmètre rejoué sur la tête fusionnée : **76 fichiers / 607 tests, EXIT=0** ; eslint **EXIT=0**.
- LES 5 FICHIERS QUI PORTAIENT TOUS LES ROUGES DU BALAYAGE, rejoués sur MA tête fusionnée :
  **5 fichiers / 351 tests, EXIT=0**. Donc zéro rouge sur la tête rendue.
  Vérifié aussi sur la tête NUE du 31d avant la fusion (4 fichiers / 339 tests verts), pour ne pas confondre
  « corrigé par le 31d » et « masqué par ma fusion ».
- Les trois constats envoyés à A sont CLOS par le 31d (`…nu5c` rev-mab3 ; `…iknw` audit-knopf-ohne-grund +
  w2-datenschicht) ; `audit-schirm-rendu` ×3 est clos aussi, sans message, le fix31 l'a emporté avec le Papierkorb
  — à noter que `verwaltung/VerwaltungBereich` y était rouge et que personne ne l'avait relevé.
- **`josan-v2-001` ⑥ est VERT sur cette tête** alors qu'il est donné pour « rouge connu » dans la liste transmise :
  la liste est périmée sur ce point. Signalé à A.
- Bilan : **zéro rouge imputable à ce wagon sur les 6 tranches (60 760 tests verts)**. Les rouges rencontrés
  étaient tous dans d'autres modules et tous déjà rouges sur la tête du train nue (sorties comparées ligne à
  ligne pour les gardiens) ; tous verts après le 31d.
- Rouges connus à ne pas signaler : k1676 « erneut_abgelehnt », v10.be-recettes-310, r34-kraftstoff ×2,
  josan-v2-001 ⑥, sceaux-morts ②, s01-quellen-register, rollen-inventar-wache:44.


## POINT D'ARRÊT (11.11, après le RENDU du wagon r30a)
**FINI. Poste terminé, wagon rendu à A.** Branche `a/rev-datencenter-1111` @92aee72fe poussée, fusionnée sur
l'express 31d @eadc4e6a19 : 0 derrière / 17 devant, `merge-tree --write-tree` = `190bfbbd544e` (propre), AUCUNE
migration. Banc entier 6/6 joué, zéro rouge imputable au wagon ; les 5 fichiers qui portaient les rouges du
balayage sont verts sur la tête rendue (351 tests). Périmètre 607 verts, eslint 0. RENDU envoyé à A sur le bus avec
l'ack des 3 INFO de M2 (P020-F13, P056-2, P030-4). Rien en attente, aucun patch non commité, rien à demander.
Si A veut le balayage des 6 tranches rejoué sur la base du 31d (et non du 31c), c'est ~1 h 30 de machine, à sa
demande. Reste hors périmètre, décrit et non livré : H1, H2, H3, H4, H5, H6 (voir HORS-PERIMETRE.md) ; H7 fermée.

## POINT D'ARRÊT précédent (09:56Z, transmission à M2) — historique
1. Rejouer tranche 1/6 (sur la tête, propre) puis 2/6 → 6/6 ; vert hors rouges connus → RENDU wagon r30a au chef (bus + send_message : branche, tête, devant/derrière sur origin/coord/train-ecrans-5 après fetch, `git merge-tree --write-tree`, bancs, aucune migration).
2. Avec le wagon : ack des 3 INFO non traitées « dans le wagon r30a @<tête> » : 20261111T040134Z-M2_v04-M1_r30a-tm5g (P020-F13), 20261111T040656Z-M2_v12-M1_r30a-m6rs (P056-2), 20261111T042100Z-M2_v06-M1_r30a-34l7 (P030-4) — bancs verts dans le périmètre.
3. Reste de la méthode : lenteur avant/après chiffrée (seul relevé : temps jusqu'à l'écran 552/464/414 ms à 390/820/1440) ; collisions hors ligne au-delà de A4.
4. Aucun patch en attente (tout est commité).
