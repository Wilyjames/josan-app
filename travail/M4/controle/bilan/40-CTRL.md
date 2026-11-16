# Bilan 40 (CTRL) — gel 4672bbf22b — lignes P2+ (P1 = M5)

Lecture seule. Tous les sha cités sont des ancêtres de 4672bbf22b. Toutes les lignes fichier:ligne sont lues au gel. « Carte prod » = read-from-prod-20261116T0720Z.json (clé absente = éteinte). VAGUES-43 change pendant la lecture : je cite la vague, pas le numéro de ligne.

P2 B8 | LIVRÉ | cb82508a13 ; src/modules/einsatzsteuerung/nachVersandStreng.js:1 ; src/modules/einsatzsteuerung/planSenden.js ; schicht:nach_versand_streng = « an » sur la carte prod (VAGUES-43 V1 : DÉJÀ)
P2 C1 | LIVRÉ | f9ac0745bf ; src/AuthGate.jsx:604 (profiles lu seulement avec une session)
P2 C3 | LIVRÉ | 1a05a2e23b ; src/modules/stammdaten/StammdatenSchirm.jsx:557
P2 C7 | LIVRÉ | f11916fdce ; src/lib/kontenFehler.js:162 (part P100-11 ; la part 04-6 est prévue au 42)
P2 E1 | LIVRÉ ÉTEINT | 6dec298e86 ; supabase/migrations/20261113433090_d8_e6_zuweisungen_zu.sql:40 (d8:zuweisungen_zu : INVENTAIRE-CLES-43:233, VAGUES-43 V5) ; 20261113433100_d8_buero_tag_schicht_zeilen.sql:3 (d8:buero_zeilen : INVENTAIRE-CLES-43:231, VAGUES-43 V5) ; 433110 présente
P2 F2 | LIVRÉ | 6dec298e86 ; supabase/migrations/20261113433130_t38r16_s2_purge_siegel.sql:7 (la pose en base ne se voit pas dans git)
P2 F6 | ABANDONNÉ | plan/DECISIONS-PROPRIETAIRE.md:596 (archivage des semaines supprimé du code, 15.11 ; voir aussi :462) ; code entré par f820bc97a4, retiré par 44972ad970 ; src/data/repositories/planung.js:643 (ligne neutre)
P2 F10 | LIVRÉ | f820bc97a4 ; src/lib/duplikationSchreiben.js:20
P2 G1 | LIVRÉ | 2f8a6e37d8 ; public/sw.js:294
P2 G2 | LIVRÉ | 2f8a6e37d8 ; public/sw.js:112
P2 G3 | LIVRÉ | 2f8a6e37d8 ; scripts/lib/boot-wache-inline.mjs:2 ; vite.config.js:8
P2 G4 | LIVRÉ ÉTEINT | 31989079a5 ; src/data/netzTot.js:31 ; src/lib/storage.js:461 ; start_wache_netz_tot INVENTAIRE-CLES-43:181 HORS ; offline_leiste:halt_online INVENTAIRE-CLES-43:146 HORS
P2 H2 | LIVRÉ ÉTEINT | f820bc97a4 ; src/lib/verlaufTabelle.js:162 (verlauf.ein_lesen, absente carte prod) ; INVENTAIRE-CLES-43:211 HORS
P2 H3 | LIVRÉ | 31989079a5 ; src/lib/frische.js:108 ; lesen:frische_15s = « an » sur la carte prod
P2 H10 | LIVRÉ | ee16e2e686 ; scripts/perf/hygiene-lecture/README.md:1 (le kit ; les correctifs, migration 433460, sont prévus au 42)
P2 E52 | LIVRÉ | 20369455f7 ; scripts/profils-1111/lanceur-sur.sh et scripts/profils-1111/proxy-piege.mjs présents au gel
P2 J2 | LIVRÉ ÉTEINT | = P3 P14 du 39 : 0d5d3fa63d ; src/modules/gemeinsam/barrierefrei.js:19 (ui:barrierefrei, ui:zentrale_kopf) ; VAGUES-43 V1
P2 J3 | LIVRÉ | 16f79f256e, 52a0ddf0a8 ; src/modules/navigation/NavFaden.jsx:13 ; src/modules/navigation/navFadenCibles.css:8 ; src/styles/bueroEcrans.js:53
P2 J5 | LIVRÉ | e4e81dda84 (+ d740a4a03d) ; banc src/__tests__/tutorial-13-39-1113/treize-chapitres.test.js
P2 L6 | GESTE EN ATTENTE | code : 3ac6044c5e ; supabase/functions/push-dispatch/index.ts:91 ; banc src/__tests__/rappels-1114/l6-push-dispatch-tieflink-encode.test.js ; reste le redéploiement de l'Edge : plan/PLAN-3-PLAN-MA-LN.md:59 (par le propriétaire), TRANSFERT/LISEZMOI.md:287 ; aucune preuve de déploiement trouvée
P3 P18 | LIVRÉ ÉTEINT | 02e54cf5e4 (+ d56bfef1cc, 6528c7044b) ; src/modules/bestaetigung/maeClient.js:10 (mae:client) ; absente carte prod ; VAGUES-43 V1
P3 P19 | LIVRÉ ÉTEINT | 524888ee2f ; src/modules/ma-profil/ProfilMaquette.jsx:37 ; src/modules/ma-profil/meineDokumente.js:8 (ma:meine_dokumente) ; INVENTAIRE-CLES-43:245 ; VAGUES-43 V5 ; note : migrations 432970, 432980, 433010 entrées au 41 (1005e7ff5f, d2db6353a1), 432990 et 433050 au 40 (6dec298e86)
P3 P20 | LIVRÉ ÉTEINT | 41d7b36a7d ; src/modules/zeitMeldung/logic.js:25 (zeit:nachmeldung_reklamation ; le registre ne cite pas de clé) ; absente carte prod ; VAGUES-43 V3
P3 P21 | LIVRÉ ÉTEINT | 1f5dd1e91f ; src/lib/duplikatNeuZuordnen.js ; src/lib/duplikationFrisch.js:142 (planung:duplikat_neu_zuordnen) ; VAGUES-43 V1
P3 P22 | LIVRÉ | ee9d2e026d ; src/legacy/App.jsx:620
P3 P23 | LIVRÉ | cb82508a13 ; src/modules/einsatzsteuerung/planStille.js:72
P3 P24 | LIVRÉ ÉTEINT | d687035166 ; src/modules/koordination/quelleLabel.js:26 (entscheidungen:quelle_label ; le registre ne cite pas de clé) ; INVENTAIRE-CLES-43:62 ; VAGUES-43 V5
P3 P25 | LIVRÉ | cb82508a13 ; src/modules/einsatzsteuerung/nachVersandStreng.js:1 ; schicht:nach_versand_streng = « an » sur la carte prod
P3 P26 | LIVRÉ | 16f79f256e ; src/styles/bueroEcrans.js:53
P3 P27 | LIVRÉ ÉTEINT | = P2 H2 : f820bc97a4 ; src/lib/verlaufTabelle.js:162 ; INVENTAIRE-CLES-43:211 HORS
P3 P28 | LIVRÉ | ee9d2e026d ; src/legacy/App.jsx:15296 ; banc src/__tests__/rappels-1114/p28-texte-param-und-tag.test.js
P3 P29 | LIVRÉ | 4c60f3f0ca ; src/modules/antraege/repository.js:516
P3 P30 | LIVRÉ | d99b412503 ; banc src/__tests__/rev-dispoteam-1111/p077-2-team-retour-browser.test.js
P3 P31 | LIVRÉ | 8d89d9d126 ; banc src/__tests__/p31-sonde-1114/sonde-15-fils-390-820-1440.test.js
P3 P32 | LIVRÉ | 9e8c3547dc (arrivé au 41, pas au 40) ; src/modules/datencenter/components/DatencenterNachweisPaket.jsx:91 et :100 ; src/modules/datencenter/paketZeitraum.js:11 (la part B5 est la paie, hors bilan)
P3 P33 | LIVRÉ ÉTEINT | 439a88ec5d + ee9d2e026d ; src/legacy/App.jsx:9357 (plan:storno_grund_pflicht, VAGUES-43 V1) ; src/legacy/App.jsx:7530 ; src/modules/verlauf/aktionen.js:117
P3 P34 | GESTE EN ATTENTE | = P2 L6 : code 3ac6044c5e, supabase/functions/push-dispatch/index.ts:91 ; plan/PLAN-3-PLAN-MA-LN.md:59 (Edge à redéployer par le propriétaire) ; aucune preuve de déploiement trouvée
P3 P35 | LIVRÉ | 16f79f256e ; src/modules/navigation/NavFaden.jsx:13 ; src/modules/navigation/navFadenCibles.css:8
P3 P36 | LIVRÉ | 16f79f256e + 6e5d0f32a5 ; src/styles.js:14305 ; src/styles/refonte/dispo.js:252
P4 PN-14 | LIVRÉ | = P3 P22 : ee9d2e026d (+ 434fb353dd) ; src/legacy/App.jsx:620
P4 KS-09 | LIVRÉ | ee9d2e026d ; src/legacy/App.jsx:7530 ; src/modules/verlauf/aktionen.js:117 (la part Storno est P3 P33)
P4 FZ-06 | LIVRÉ ÉTEINT | a4a90bc902 ; src/modules/fuhrpark/bussgeld.js:31 (fuhrpark:bussgeld_abzug) ; INVENTAIRE-CLES-43:70 HORS ; plan/DECISIONS-PROPRIETAIRE.md:142 (pas sans la clé)
P4 UK-01 | LIVRÉ ÉTEINT | 8c110bc72a (+ 75de1338db, 72570d4d0d) ; src/modules/unterkunft/problemFall.js:8 (unterkunft:meldung_status) ; migration 20261113432590 présente ; INVENTAIRE-CLES-43:205 ; VAGUES-43 V5

## Total (43 lignes)
- LIVRÉ : 27
- LIVRÉ ÉTEINT : 13
- GESTE EN ATTENTE : 2 (P2 L6, P3 P34)
- MANQUANT : 0
- ABANDONNÉ : 1 (P2 F6)
- INCERTAIN : 0
