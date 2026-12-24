# Le compte complet des lots du compte 4 · 24.12.2026, 03:30 (LOTS-RESTES)

Comparé avec : **production** b0fc4a154d0 · **prochaine** c4/h98-naechste-1224 @ 71b7b52f441 (elle contient b57a84fab94, la suite abad7f0c93c et da38884a32d) · **tête B** c4/next-tout-1223 @ fbac7ba922f.
État de la base : registre, lu le 24.12. à 03:10. Preuve pour chaque branche : ancêtre git ; sinon même correctif, sha nommé dans une réunion, ou lignes présentes.

## 1. Les branches c4/* : 492

| Où est la tête | Combien |
|---|---|
| En production | 282 |
| Dans la prochaine | 17 |
| Dans la tête B seulement | 77 |
| Dans la source de la page de la ville (3dda4480cec, bâtie en seite-eins 76f942813e7) | 6 |
| Pas contenue telle quelle | 110 |

Les 110 : la plupart sont déjà là sous une autre forme, remplacées, ou des bancs (§ 3 et § 4). **20 branches utiles, plus la page, n’étaient nulle part à 03:20 : leur état d’aujourd’hui est au § 2.**

## 2. Ce qui n'était NULLE PART et était utile · état à 04:10

COORD4 a repris la plupart dans c4/h98-naechste-1224 @ d50031850de. Le reste : **c4/h98-oublies-1224 @ 61a1b0dba1d**, bâtie sur cette tête (donc aussi sur abad7f0c93c), sans conflit avec elle.

| État | Branches |
|---|---|
| **Dans c4/h98-oublies-1224, à prendre** | **lohn-rouges-1224** 274cb01913b (paie : serveur en panne pendant le « Ja », plus de faux « freigegeben ») · **zwilling-lohn-1223** 83b5ef33cf5 (paie : Personal pas lu n'est plus « ohne Satz 0,00 € » ; Stufe manquante dite) · **h98-lohn-entscheidungen-1223** ab0a14c494f (les boutons du Lohn ouvrent la personne) |
| Déjà reprises dans la prochaine | h98-lohnmonat-telefon, h98-erklaerung-unten, h98-plan-medizin, h98-k7, oeffnen-schreibt, h98-listen, h98-listen-stamm, h98-listen-ma, h98-ohne-akte, h98-ueberblick, srv2-platz (sans 666000), seite-eins |
| Remplacée | a6-freigabe-gefallen : 9844c5790fa fait la même chose |
| Pour la tête B (bâties sur elle) | **k7-next-aussetzen-1224** d87ecf7f6e2 (corrige zwilling:rechte_geliehen_1223) · **smart-josan-fragen-1223** c2126a22656 (Josan, 6 commits) · rouges-56-1224 252a83ac0e6 (3 bancs) |
| À recalculer, pas à réunir | rouges-ganz-2-1224 b208627ebb6 (catalogues calculés sur une autre tête) |
| **Attend la lecture du Chef** | **srv2-dateien-zeiger-1223** 4db4ce33b8c : 637000 et 664000 ajoutent des règles d'accès aux fichiers |

**Vérifié sur 61a1b0dba1d** : construction bonne ; 521 fichiers de tests du Lohn, de l'Abschluss, du Zwilling et des gardes : 5 323 verts, 0 rouge, 16 sautés ; 1 fichier pas joué (zeigen.test.js, il manque son navigateur ici).

**Aussi oublié, au compte 2** (registre) : planspiel-team-ansicht et planspiel-tempo (écrits pour l'ancienne ville, à refaire dans la page) ; fix-frist-kunde avec 20261222181000 (serveur écrit, le geste manque). fix-neuladen-nur-fehlende-datei n'est plus oublié : `istDateiFehler` est dans lib/neuladung.js.

## 3. Pas contenues, mais remplacées

| Branche | Remplacée par |
|---|---|
| fix-neuladung-nur-chunk, abnahme-profile | `istDateiFehler`, lib/neuladung.js |
| fix-ersatzkette-horaire | 95c68090306 |
| fix-glocken-ohne-schalterkarte | ce0817a7884, bc3e603810f |
| wirtschaft-fix1, wirtschaft-frisch, h96-wirtschaft | h96c-wirtschaft 3e8b3f59d59 |
| wenn-frisch-h96 | e7dc6ba6085 |
| direkt-stopp, -stopp-h96plus, -rueckkehr-h96plus | a8aa3b917ed |
| direkt-seite-h96, -h96b, -faelle-h96, s2-seite-app, seite-app | anciennes pages bâties ; seite-eins 76f942813e7 |
| direkt-naht, direkt-k5-eilig, direkt-k5-rueckkehr | hôte de C2-VITESSE (reste chez lui : lire après le premier dessin) |
| fix-lohn-plan-ungelesen | 2928c45179b (« semaine non lue ») |
| h98-ma-seite | h98-pflichten 456e411ea9b |
| app-start-tete | réunie ; son dernier point (le menu recompte) dépend maintenant de zwilling:ein_zustand_1213 |
| ma-info, ma-tete-1223b, app-lage, ma-nachweise | réunies sous une autre forme. D22 (« Antwort nicht geladen ») n'est que dans la tête B |
| h98-zeile, lohn-rouges-1223 | 674000 annulée ; b51b378babc est à 93 % dans B |
| fix-abgang-plan, fix-plan-serverpanne, css-tout, h98-lage-wahr, -wahr2, klare-saetze, klare-saetze-h98, qm-ville, k11-qm-schnell, ville-und-app, ville-h98, pont-h98-h99, z1-next-essai | contenu réuni ; il ne manque que des bancs, des lignes réécrites ou des fichiers calculés |
| essai-ensemble, k1-reste | correction de l'ancienne ville, en production autrement |
| s2-kalender, seite-erst, seite-1223, s2-seite-eins | contenu dans la source 3dda4480cec ; restent un réglage de test et un fichier de travail retiré |

Déjà là par le même correctif, sous un autre sha : 24 autres branches (« h98-krank-rest », « h98-plan-fehlt-prod », « lots-ville », « anciens-plan », « erstes-oeffnen », « ma-sachen-fenster », etc.).

## 4. Seulement des bancs et des outils, rien pour l'app
direkt-abnahme2 (15 commits), direkt-abnahme3 (77), ma-recette (29), app-recette (11), direkt-k11 (6), ma2-josan-sieben et smart-josan-abnahme (29), direkt-h96-tempo, direkt-sofort-h96b, fix-autopilot-bank-h96. À garder, pas à poser.

## 5. Les migrations écrites et pas posées en production

| Migration | État |
|---|---|
| **679000** tag_vorbei_nachholen | Dans la prochaine. À poser avant la nuit (01:23 UTC) |
| **678000** fix_403_zwei_lesungen | Dans la prochaine. Remplace 666000 |
| 307000, 530000, 635000 | Tête B : avec elle |
| 637000, 664000 | Nulle part. **Règles d’accès : attendent la lecture du Chef** (srv2-dateien-zeiger) |
| 520400, 540100, 550000 | **Attendent la lecture du Chef** |
| 160000, 160100, 160200 | Remplacées par 661000, 661100, 661200, posées |
| 630000, 666000, 674000, 420000 | Remplacées, annulée (674000), abandonnée (420000) |
| 20261223030000 | À ne pas poser |
| 150700 (droit Sakra) | **Refusée par le Chef. Encore marquée posée en essai** |
| 20261221090000, 1900000, 1950000, 20261222100000, 110000, 120000, 122000, 123000 | Posées à la main selon COORD2, mais sans ligne au registre de la base : à confirmer |

160000 à 160200 et 150700 figurent dans la base d'essai : à vérifier par COORD2.

## 6. Les clés : 57 du code ne sont pas « an » en production

| Groupe | Clés |
|---|---|
| **BON pour allumer** (code en production) | antraege:ersatz_oben_1223 · baustelle:karte_1223 · koordination:wiederkehr_melden_1223 (toutes trois déjà « an » en essai) |
| « an » en essai, décision de COORD2 | sicherung:ohne_dateien_1223 · verlauf:personendaten_ohne_wert_1223 · planspiel:neuer_auftrag_1223 (RECETTE) |
| En production, encore à l'épreuve | ma:krank_heute_1223 · css:info_unten_1223 · zwilling:ja_nur_zustaendige_1223 · lohn:vorschuss_neue_faelligkeit_1223 · vernetzung:wirkung_lohn_1217 · ma:entwurf_bleibt_1224 |
| Avec la prochaine | perf:ma_heute_sofort_1223 · josan:lese_stufen_1223 et josan:zwilling_katalog_1223 (**sans fiche**) · ma:start_ohne_akte_1224 |
| Avec la tête B | ln:kopf_alle_baustellen_1223 (BON de K7, mais son code n'est **que** dans B : l'allumer avant ne fait rien) · ma:platz_1223 · ressourcen:platz_1223 · perf:geraete_versetzt_1223 · zwilling:kontingent_einmal_1223 · zwilling:rechte_geliehen_1223 (d'abord d87ecf7f6e2) |
| **Attendent le Chef** | lohn:vertrag_anteilig_1223 (avant la clôture de janvier) · fix:rollen_recht_1219 · planung:vertrag_kontingent_sperre_1119 · zwilling:entscheidungen_einsatzleitung_1223 · notifications:purge_gelesen_1216 · planspiel:rechte_pult_1223 |
| Éteintes exprès | autopilot:geld_1214 · concept:v2_erstes_bild_1219 · concept:v2_events_factures_1219 · fix:ma_suche_ersatz_1218 · hotfix:entlasten_1215 · nav:audit_probe_1223 · nav:mitte_je_profil_1223 · netz:qe_saisie_1202 · netz:testmodus_1201 · planspiel:direkt_vorrat_aus_1223 · rechte:gesundheit_lesen_katalog_1122 |
| Réglages de construction, pas dans la base | perf:brotli_1221 · css_datei_1223 · css_entfalten_1223 · css_kritisch_1221 · huelle_leitstand_1123 · ma_leicht_1223 · vendor_export_1216 |
| Pas des interrupteurs, ou anciens noms | autopilot:kommunikation_1214 et :planung_1214 (renommées) · planspiel:innen_1218 et zwilling:zustand_1213 (seulement cités) · concept:geplant_im_band_1214 · projekte:nachtrag_teilbetrag_1204 · zwilling:material_klassement_1213 · pose:c2_draehte_ja_1221 · lohn:zb_team_nur_sakra_1119 · planung:vertrag_kontingent_basis_1122 et _toleranz_1120 (valeurs) · zwilling:aussetzen_1222 (retirée) |
| Fiches dont le code n'est nulle part ailleurs | dateien:zeiger_1223 (§ 2) · planspiel:personalkosten_summe_1223 (Chef) |

## Pas vérifié
- L'app ouverte à la main sur c4/h98-oublies-1224, et sa série entière.
- Les bases elles-mêmes : j'ai lu le registre de COORD2, pas la base.
- Les branches qui ont bougé après 03:20.
