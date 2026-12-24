# Le compte complet des lots du compte 4 · état du 24.12.2026, 06:00 (LOTS-RESTES)

Comparé avec : **production** 8e8b22d0e34 (c2/h102-1224) · **h102c** 5252a476ae6 (en route chez COORD2) · **prochaine** c4/h98-naechste-1224 @ 9f5733db22f · **tête B** c4/next-tout-1223 @ b9dbc30d6a8 · **page** c4/seite-1223.
État de la base : registre, lu le 24.12. à 04:59. Ce tableau est refait à chaque version.
Preuve pour chaque branche : ancêtre git ; sinon même correctif, sha nommé dans une réunion, ou lignes présentes.

## 1. Les branches c4/* : 548

| Où est la tête | 04:35 (521) | 05:25 (543) | 06:00 (548) |
|---|---|---|---|
| En production | 282 | 333 | 322 (*) |
| Dans h102c, en route | | | 17 |
| Dans la prochaine seulement | 40 | 22 | 13 |
| Dans la tête B seulement | 77 | 84 | 83 |
| Dans la source de la page de la ville | 6 | 10 | 8 |
| Nommée dans une réunion | | | 4 |
| Pas contenue telle quelle | 116 | 94 | **101** |

(*) Compté cette fois par ancêtre git seulement, plus sévère qu'à 05:25 : rien n'est sorti de la production. Les 101 : 86 n'ont pas bougé depuis 04:35, leur jugement des § 2 à § 4 reste ; 15 sont neuves ou ont bougé, jugées ici.

### Le sort des 20 branches de 05:25

| Branche | Sort |
|---|---|
| h98-nachtjobs 0eea2e37543 · h98-panne-ruhig 3f10979277e | **Dans h102c**, donc dans la prochaine pose |
| h98-betrag-frage 778d39ef3d0 · h98-erste-oeffnung eff561c1c73 · h98-ja-erst-server e3c609748b7 · h98-karte-ruhig 2d3c9e473f1 · h98-ma-stand 23580ae1ba2 · h98-worte-bericht 90a52b59994 · naechste-releves-2 8b8e70ba365 | **Dans la prochaine** |
| seite-app 737af3e7174 | **Dans la tête B** |
| direkt-abnahme3 e28f0001b4e · ma-recette f5b369a799b | **Bancs seulement**, 0 fichier de l'app : à garder, pas à poser |
| naechste-releves c88c719790b | **Remplacée** par naechste-releves-2, qui contient les mêmes corrections de bancs. Rien à prendre |
| **josan-neu-ma-el 8aff9a40c97** | **OUBLIÉE, à prendre.** Trois commits de S1 ne sont dans aucune tête : 9550e349057 (une question sans réponse en reçoit une ; un nom inconnu n'est plus remplacé par une autre Schicht), b9d966188d4 (factures ouvertes, en retard, manquantes : même nombre pour tous), 8aff9a40c97 (vingt questions parlées par profil). **À réunir dans la tête B** : aucun conflit ; dans la prochaine, conflits nombreux |
| **h98-paie-alles 11ca8bb883f** | À prendre dans la prochaine : un commit de plus que d3954f25cb3 (« Annehmen » d'un LN pendant une panne repart seule). 1 fichier, sans conflit. Paie : après la relecture d'A6 |
| **h98-stunden-boden 6cbbf414bcf** | À prendre dans la prochaine : le motif sous 8 heures se juge sur le jour payé. 2 fichiers, sans conflit. Paie : après la relecture d'A6 |
| h98-ma-abend 3d446cada5a | **Dans la prochaine** depuis cd722aa4e0a (05:55) |
| **h98-listen-telefon 87acb7dc8b3** | À prendre dans la prochaine : « + 68 weitere » au Fuhrpark. 1 fichier, sans conflit |
| **h98-lohn-entscheidungen 11e74e01f62** | À prendre dans la prochaine : un cas, une seule décision, même à deux personnes. 6 fichiers, un conflit dans GesteEmpfang.jsx ; à demander à sa fenêtre si c'est fini |
| **rouges-p1 089a9abc62a** | **Seule la migration 20261223680000** manque partout (l'interrupteur de la Plansperre vu tout de suite). Annoncée par COORD4 « avec la tête B », mais son fichier **n'est pas dans la tête B**. Conflits seulement dans des listes calculées |

### Les autres branches neuves ou en mouvement

| Branche | Sort |
|---|---|
| **h98-listen 57c1d65fac7** (CSS-BUERO) | Pas réunie : 93795560b24 et e95daf79192, dix écrans de plus au téléphone. 14 fichiers ; dans la prochaine, conflits dans PlansperreJeFunktion.jsx, VerwaltungBereich.jsx et des listes. Pas encore dite PRÊTE dans le bus |
| **h98-josan-tag 9ff6a46c93a** | Pas réunie : une réponse perdue ne dit plus « Nichts wurde geändert ». 6 fichiers, un conflit dans handgriffe/plan.js. Pas encore dite PRÊTE |
| **h98-listen-ressourcen 93448ab07b5** (A4) | Pas réunie : un commit après 797d7dc5737, trois lectures tombées qui ne partent plus. 3 fichiers, sans conflit |
| **h98-ma-schnell 6c8fba86eab** (SRV2) | Pas réunie : migration 20261224001000 (relais des mails, 76 → 18 ms). FAIT au banc selon SRV2 ; un conflit dans une liste de banc |
| **h98-nachtrag-stufe 32c70a42069** (LOTS-RESTES) | PRÊTE : plus d'ordre demandé au-dessus de la Stufe du serveur. Sans clé, sans migration, sans conflit avec la prochaine |

h98-frist-kunde-1224 (§ 2) est en production. fakten-wieder-offen-1224 (684000) : inutile, COORD2 a compté 0 partout ; ne pas poser. Les § 2 à § 6 ci-dessous datent de 04:35, sauf les lignes datées autrement ; où ils contredisent ce § 1, ce § 1 vaut.

## 2. Ce qui n'est nulle part et sert

| État | Branches |
|---|---|
| **Dans la prochaine** depuis 9f5733db22f (vérifié par ancêtre git, 06:02) | la paie : lohn-rouges-1224 274cb01913b · zwilling-lohn-1223 83b5ef33cf5, reprises dans h98-paie-alles-1224. **c4/h98-oublies-1224 @ 61a1b0dba1d ne se pose pas** : comparaison seulement ; en cas de conflit, la version de la prochaine vaut |
| **PRÊT, à prendre** | **c4/h98-frist-kunde-1224 @ 074f23d5682** (sur 99464d27f90) : une Frist pour un client, clé éteinte, 20261224000200 |
| **PRÊT selon LOTS-VILLE (05:00), à prendre ensemble** | **La page c4/seite-1223 @ c5c1ebc40b7 et l'app c4/seite-app-1223 @ 737af3e7174** (tête B, la page rebâtie, zwilling-lohn-1223 c785c57b130). Vérifié ici : elle contient tête B, seite-eins ba963bcfc7c et la correction 8e71a27816c que `planspiel:neuer_auftrag_1223` attendait (dans la source). Leurs 17 branches « qui ne servent plus » : 9 y sont par ancêtre ou même correctif, les 8 autres sont remplacées (§ 3 ; lots-ville-h97b : lignes comparées par LOTS-VILLE, moi seulement « Ausgesetzt » et des bancs vus). La tête B a avancé depuis (@ f407fe438af) : cette app est à remettre dessus. Détail : LOTS-VILLE-SEITE.md |
| **Attend la lecture du Chef** | srv2-dateien-zeiger-1223 4db4ce33b8c : 637000 et 664000 ajoutent des règles d'accès aux fichiers |
| Repris depuis 03:30 dans la prochaine | h98-lohnmonat-telefon, h98-erklaerung-unten, h98-plan-medizin, h98-k7, oeffnen-schreibt, h98-listen, h98-listen-stamm, h98-listen-ma, h98-ohne-akte, h98-ueberblick, h98-lohn-entscheidungen (ab0a14c494f), srv2-platz, seite-eins, rouges-ganz-2 |
| Repris depuis 03:30 dans la tête B | k7-next-aussetzen d87ecf7f6e2, smart-josan-fragen c2126a22656, rouges-56 252a83ac0e6 |
| Remplacée | a6-freigabe-gefallen : 9844c5790fa fait la même chose |
| En cours, a bougé dans la dernière heure : pas jugé ici | fakten-wieder-offen, feuilleter-tete, h98-chats-zahl, h98-ein-block, h98-eine-zahl, h98-erste-oeffnung, h98-erste-oeffnung-app, h98-josan-ja, h98-ma-gelesen, h98-ma-optionen, h98-panne-ruhig, zwilling-lohn-1224, lauf4-tete-b, et la suite de h98-k7, h98-lohn-entscheidungen 9acfde41585, smart-josan-fragen b9d966188d4, rouges-56, rouges-p1 |

### « Oublié au compte 2 » : ce que le Chef y gagnerait aujourd'hui

| Lot | Aujourd'hui dans l'app | Gain | Avis |
|---|---|---|---|
| **fix-frist-kunde** (AU-9.6) | Une Frist vaut pour la Firma, une Baustelle ou un profil. Un client avec cinq Baustellen : cinq saisies, et la sixième est oubliée | Une seule saisie par client, les Baustellen neuves suivent | **Écrit** : le geste « Kunde » dans Zwilling-Steuerung, « Fristen ». À allumer après 20261224000200 |
| **planspiel-team-ansicht** (« Im Team zeigen », AU-8.9) | Rien : sur un grand écran, la ville montre les noms, les clients et « krank » | Montrer la ville à l'équipe sans aucun nom ni motif | **Pour la fin (COORD4)**. Pas réunie : son bouton vit dans l'ancienne ville, la nouvelle est une page à part, et son masque emploie un « lookbehind » que les vieux iPhone refusent. À refaire dans la page |
| **planspiel-tempo** (« Zeit und Tempo ») | La nouvelle page a déjà « Abspielen » avec vitesse, « Was kommt », le calendrier et « vorhergesagt … eingetroffen » | Il ne manque que la proposition d'un Gesamt-Ziel tirée des mois clos | Rien à porter maintenant |

fix-neuladen-nur-fehlende-datei n'est plus oublié : `istDateiFehler` est dans lib/neuladung.js. 20261222181000 est remplacée par 20261224000200 : l'ancienne réécrivait la fonction entière et aurait effacé la garde des droits de 661000. **Ne jamais la poser.**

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

## 5. Les migrations écrites et pas posées en production : avec quelle version

| Migration | Version |
|---|---|
| 667000, 668000, 669000 (la ville plus vite) | **La prochaine**, 99464d27f90 |
| 20261224000200 (Frist pour un client) | **La prochaine ou la suivante**, avec c4/h98-frist-kunde-1224 |
| 684000 (rouvrir les faits fermés à tort, A4) | **Juste après** la version qui contient 03dd8c42dbb, jamais avant, et seulement si la lecture d'A4 en trouve |
| 307000, 530000, 635000 | **Tête B**, avec elle |
| 20261224000100 (adresses) | Pas maintenant : deux services refusent notre serveur, Z5 refait le chemin |
| 520400, 540100, 550000 | La version qui suit **la lecture du Chef** |
| 637000, 664000 | La version qui suit **la lecture du Chef** (règles d'accès) |
| 20261221090000, 1900000, 1950000, 20261222100000, 110000, 120000, 122000, 123000 | Aucune : posées à la main selon COORD2. Il manque seulement leur ligne au registre de la base, à confirmer par COORD2 |
| 160000, 160100, 160200 | **Jamais** : remplacées par 661000, 661100, 661200, posées |
| 630000, 666000, 674000, 420000, 20261222181000, 20261223030000 | **Jamais** : remplacées, annulées ou abandonnées |
| 150700 (droit Sakra) | **Jamais** : refusée par le Chef. Encore marquée posée dans la base d'essai, à vérifier par COORD2 |

Posées depuis 03:30 : 500000, 678000, 679000.

## 6. Les clés du code qui ne sont pas « an » en production

**Remplacé par `COMPTE-CLES-1224.md`** (une ligne par clé, trois listes). css:info_unten_1223 est allumée depuis. Le tableau ci-dessous date de 04:35.

| Groupe | Clés |
|---|---|
| Allumées depuis 03:30 | antraege:ersatz_oben_1223 · baustelle:karte_1223 · koordination:wiederkehr_melden_1223 |
| « an » en essai, décision de COORD2 | sicherung:ohne_dateien_1223 · verlauf:personendaten_ohne_wert_1223 · planspiel:neuer_auftrag_1223 (RECETTE) |
| En production, encore à l'épreuve | ma:krank_heute_1223 · css:info_unten_1223 · zwilling:ja_nur_zustaendige_1223 · lohn:vorschuss_neue_faelligkeit_1223 · vernetzung:wirkung_lohn_1217 · ma:entwurf_bleibt_1224 |
| Avec la prochaine | perf:ma_heute_sofort_1223 · ma:start_ohne_akte_1224 · ma:schrift_folgt_1224 · planspiel:vorbereiten_1224 (RECETTE la regarde) · fix:adressen_server_1224 (**reste éteinte**) |
| Avec la tête B | ln:kopf_alle_baustellen_1223 (BON de K7 ; son code n'est **que** dans B) · ma:platz_1223 · ressourcen:platz_1223 · perf:geraete_versetzt_1223 · zwilling:kontingent_einmal_1223 · zwilling:rechte_geliehen_1223 (corrigée : d87ecf7f6e2 est dans B) |
| **Attendent le Chef** | lohn:vertrag_anteilig_1223 (avant la clôture de janvier) · fix:rollen_recht_1219 · planung:vertrag_kontingent_sperre_1119 · zwilling:entscheidungen_einsatzleitung_1223 · notifications:purge_gelesen_1216 · planspiel:rechte_pult_1223 |
| Éteintes exprès | autopilot:geld_1214 · concept:v2_erstes_bild_1219 · concept:v2_events_factures_1219 · fix:ma_suche_ersatz_1218 · hotfix:entlasten_1215 · nav:audit_probe_1223 · nav:mitte_je_profil_1223 · netz:qe_saisie_1202 · netz:testmodus_1201 · planspiel:direkt_vorrat_aus_1223 · rechte:gesundheit_lesen_katalog_1122 |
| Réglages de construction, pas dans la base | perf:brotli_1221 · css_datei_1223 · css_entfalten_1223 · css_kritisch_1221 · huelle_leitstand_1123 · ma_leicht_1223 · vendor_export_1216 |
| Pas des interrupteurs, ou anciens noms | josan:lese_stufen_1223 et josan:zwilling_katalog_1223 (**pas de fiche à écrire** : ce sont des noms de mémoire sur l'appareil, rien à allumer ; la première suit la clé zwilling:nach_planspiel_1223) · autopilot:kommunikation_1214 et :planung_1214 (renommées) · planspiel:innen_1218 et zwilling:zustand_1213 (seulement cités) · concept:geplant_im_band_1214 · projekte:nachtrag_teilbetrag_1204 · zwilling:material_klassement_1213 · pose:c2_draehte_ja_1221 · lohn:zb_team_nur_sakra_1119 · planung:vertrag_kontingent_basis_1122 et _toleranz_1120 (valeurs) · zwilling:aussetzen_1222 (retirée) |
| Fiche dont le code n'est nulle part | dateien:zeiger_1223 (Chef) · planspiel:personalkosten_summe_1223 (Chef) · fix:frist_kunde_1222 (PRÊT, § 2) |

## Pas vérifié
- Les bases elles-mêmes : j'ai lu le registre de COORD2, pas la base.
- Les branches « en cours » du § 2, et tout ce qui a bougé après 04:35.
- Sur c4/h98-frist-kunde-1224 : la série entière. Joués : le geste dans un vrai navigateur, la migration avec son inverse, et les bancs voisins.

## LOTS-RESTES, 24.12., 12:20 (prêts, dans cet ordre, sans clé ni migration)
369099f699f (heure du Wochenplan, LN d'Offenbach) · 1771faa644f (« Annehmen » visible) · b553a9053b0 (« Zeile aufnehmen » emporte la Schicht)
