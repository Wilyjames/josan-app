# ÉTAT FINAL DES FENÊTRES D'A — 12.11 12:00Z — REMISE TOTALE À M2 (ordre du propriétaire)

Le propriétaire a ordonné : « enregistre tout l'état de tes fenêtres actuelles et passe tout à M2 ». À partir de maintenant, A (session_016ocQJbH7Ku9QmZL6sSaMP1) ne décide plus rien et ne pose plus rien. M2 est le coordinateur en chef de A et de M3 depuis 10:12Z.
Les fiches détaillées sont dans fenetres/<adresse>.md (7 sections, mises à jour de 10:10 à 10:29Z). Ce tableau donne l'état VIVANT à 12:00Z (get_session ; résumé tel qu'écrit par chaque fenêtre).

## Prod à 12:00Z
- coord/train-ecrans-5 @5c0d490e0d (M2, 11:40Z) : icône FINALE « JC Aurore », choisie par le propriétaire : JC blanc sur dégradé cyan-bleu-violet. Badge et monochrome en JC blanc, icône Windows refaite. Bundle index-_OnAG91x (inchangé : public/ seulement).
- desktop/LOGO-1112-AUF-DEM-PC.md : vérifier qu'il vise bien les fichiers JC Aurore (M2 a refait l'icône Windows). L'exe 1.0.1 et l'APK v3 se compilent sur le PC du propriétaire seulement.

## Fenêtres vivantes (compte A) — joignables par le BUS uniquement depuis M2
| adresse | session | état 12:00Z | résumé de la fenêtre | branche courante |
|---|---|---|---|---|
| A.chef-train | session_016ocQJabyNK7VJgjiDwn7Wz | au repos (review_ready) | « T38 prêt ; compte c-eventlog (83) posé au montage, t35 en mesure » | — |
| A.chef-train.t34 | session_016ocQJaXNnuj8Ymns78qDrB | au travail | « lot-01 vert 400/400 ; 17 lots restants, ~1h » (suite entière du 34 avant le GO) | a/train34-1112 @35505011a9 (FIGÉ) |
| A.chef-train.t35 | session_016ocQJZYE73A2WQ5f32Lnop | au travail | « union v2, hasinval prêts ; w460 bloqué (régénération de carte) ; SMART en banc » ; suppression de dist/ bloquée par une garde, en évaluation | — |
| A.chef-lib | session_016ocQJb7jWixiJbn1AGmK8s | au repos | « attend le OUI de M2 sur le correctif role-guard ; prochaine passe 12:03Z ». notif-anon : a/notif-anon-lib-1112 @fb10a623dd (express 34b) | — |
| A.chef-uniques | session_016ocQJbAK3xyVBTf2pLvKnF | au travail | battements réguliers ; T36 + FAUTES (dont T51 W1 F1–F6) | — |
| A.u-app1 | session_016ocQJbBto8E16FLqaSqETL | au travail | « suite T36 relancée en 3 tranches (--shard) » | a/t36-1112 @c1979c3b8d |
| A.u-app3 | session_016ocQJZpkXUU1GqQqbfaoRX | au repos | « off-l-03 part 2 : attend la branche de M2 ; banc prêt, patch ensuite » | a/u-app3-1111 @b3bcb45c76 |
| A.mig | session_016ocQJZK4r6Y2NegHutHNZx | au repos | « attend le GO de M2, la clé 431140, la liste du 35 ; nouvelle vérification 12:03Z ». Notes a/mig-1111 @031174b609 | a/mig-1111 |

## Archivées (travail fini) — leur chef répond pour elles
A.chef-train.zero (zéro rouge FINI, a/zero-rouge-1112 @33f0f6ea57), A.t18, A.t20, A.t21 (@ecc2f8daef), A.t23, A.t24 (a/t24-1112 @c7645b0644, m02 passe, 75/75), A.t26, A.t37 (a/t37-1112 @146762e693), A.t37b, A.t40, A.t41 (a/t41-1112 @c44cbf8dfd), A.t44.

## Ce qui attend M2 (repris des fenêtres)
1. GO du 34 : il vient d'A.chef-train quand t34 a rendu la suite entière (kontrollen 10/10 avec les 2 portes de H-MAT-VERLUST). Ensuite on pose les 28 migrations (fiche A.mig : ordre, md5, commandes, sonde docs/a-mig-34/sondes-34.sql), staging puis prod, puis deploy:beide, curl et err24.
2. Express 34b notif-anon (A.chef-lib @fb10a623dd), après le 34.
3. OUI de M2 au correctif role-guard (A.chef-lib).
4. 431140 : clé verwaltung:pruefung_nach_aenderung à ajouter dans docs/schalter/ETAT-CIBLE.json (sinon le rouge t12 reste).
5. Train 35 : liste dans la fiche A.chef-train.t35 et dans ETAT.md §3.2. conf2 R2 BLOQUANT. c-eventlog jusqu'à 89 (431160). 429930 avant ou avec AUS-06.
6. Décisions du propriétaire (DECISIONS.md) : T51 E1–E17 (E13 : libellés 25 % FIXES) ; T47 FZ SANS retrait de pause ; le MA déclare aussi une perte (H-MAT) ; IA de Josan GARDÉE (smart.kein_modell reste AUS).
7. Infractions navigateur (HISTORIQUE.md) : A.chef-uniques 1re, A.mig 1re, audit-buero (M3) 1re ; à la 2e, la fenêtre est arrêtée.
