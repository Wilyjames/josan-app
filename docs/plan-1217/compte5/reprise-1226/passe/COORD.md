# COORD

Écrit le 26.12.2026, 12:00 à 12:30. Fenêtre « session_01UVC4Srg8TShc5YeVUNWr2w ». Coordinateur général : seul à mettre en ligne, à poser les migrations, les fonctions du serveur et les clés ; donne le travail aux fenêtres et tranche leurs questions. Tout ce que le Chef m'a écrit, mot pour mot : `../CHEF-MOT-POUR-MOT.md`. Ce qui ne se fait pas : `../INTERDITS.md`. Mes outils : `../outils/COORD/`.

## 1. Qui je suis, ce que le Chef a ordonné (les ordres qui valent toujours)
- « U n accumule rien… » ; « continue, mets en prod dès que c'est vert » ; « test puis production, un lot après l'autre. C'est mon ordre, valable pour toute la file » ; plusieurs lots peuvent partir ensemble (24.12., 15:47).
- « NE me demabde pkus rien. Ce qui doit aller en prod u mets en prod… n'oublie pas d'allumer les clé… Je ne veux pas de lots oublier. » ; « ttes les qzestions nn zranchée u dois tranché ».
- « Quand tu mets en production, ça doit être avec les clés allumées », après essais et avec un écran premium.
- « Toutes les migrations doivent être faites. Toutes les clés allumées… sauf celles dont j'ai interdit. »
- Tour des fenêtres toutes les 20 minutes : répondre, trancher, donner le prochain pas, aucune fenêtre sans travail.
- « Cest toi qui doit faire lentrainemnt », en continu, « jusqu'à arriver à 95% » ; sans IA aussi.
- 26.12., 11:19 : « Les 7 dimensions du smart doivent etre optmisées urgemment .meme wily et son motwur doivent etre optimisée ».
- 26.12., 11:30 : « Le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage » → **PRIORITÉ 1**.
- 26.12., 11:48 : tout s'arrête, passation à un autre compte.

## 2. Fait et EN PRODUCTION
**Trains du 24.12. au 26.12.** : un par un avec leurs lots dans `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (« Posés ») et `docs/plan-1217/compte4/reprise-1224/DEMANDES-CHEF-1225.md`. Bande brute avec les heures : `../outils/COORD/lots/band.txt`.

| Train | Heure (26.12.) | Version servie | Tête de source | Dedans |
|---|---|---|---|---|
| 64 | 09:09 | 52570866075 | 633c099b7fe | S5, SMART-2 lot 74, JUMEAU-2, A4, Z4 |
| 65 | 10:59 | 89850813a96 | 3cb4b551cd93e0d7eca294cb726680821d648cc8 (c4/zug65-stand-0940) | A4 6aee4bdb8bf, FONCTIONS-2 1cce288451a, CSS-BUERO 2a14d3eda11 + 40b17ccf22c réparé, MA-3 4c6402d774f, JUMEAU-2 30208f21bab, Z4 c03089acffe, SMART-4 437a6962296, S2 375988324cb, K7 15236bc6184, Z2 d825c2fd2e0, A1 327d760dbed, MA-1 7e54ac2f9ec, LOTS-RESTES 23241b65ecd (avec SMART-1 4ee53b53d35) |
| **66, en ligne** | 11:36:35 | **ccdc2727b50aa05a9c27abbada00564ba1064821** (branche c2/zug66-1226) | **be458bc4b7d9c1874a76a69e8b310fe7c03f16e4** (c4/zug66-stand-1050) = **la base de tous les lots suivants** | S1 1f26faf1283, LOTS-RESTES de524b6a2f1, MA-TELEFON 096bcc0690f, JUMEAU-2 ea7a28527c6, SMART-4 3604c1c337b, MA-3 0d447bdf11f, A5 111cd79d961 + ad110d14711, Z3 ae3b29b2349 |

- Contrôle du 66 : 254 écrans (11 profils, bureau et téléphone), 0 faute au second passage (267 s, seul sur la machine) ; au premier passage un rouge « lecture trop lente », machine chargée. Démarrage propre à 1500 et 390.
- Clés allumées aujourd'hui test + production : planung:plan_ungeprueft_1226, planung:zusage_folgt_1226, echtzeit:tabellen_1226, zwilling:stadt_stimme_1225, chat:sprache_als_text_1226, netz:nicht_warten_1226, perf:buero_vorlesen_1226, josan:wily_aushang_1226, lohn:konstat_monat_1226, team:wily_alles_1226, josan:wily_ohne_netz_1225, dateien:nacht_1226, lohn:vertrag_anteilig_1223, ln:sakra_schreibt_1226, durchfuehrung:absage_bleibt_1226 ; en production dateien:auslagern_1225, zwilling:ersatz_server_1224. Carte entière lue à 11:05, 2 648 clés : `docs/plan-1217/compte4/reprise-1224/PROD-CLES-1226-1105.tsv`.
- Migrations posées aujourd'hui test + production : 20261226010000 à 011000 (toutes), 20261219506321, 20261223030100, 20261223631100, 20261224001300, 20261224016200, 016800, 017100, 023000, 023200. **Réservée : 20261226011100 (MA-TELEFON). Prochain numéro libre : 20261226011200.**
- Fonctions du serveur du 66 posées test + production (sans clé : 401) : lohnkosten-rechnen, zwilling-nacht, zwilling-ersatz. Nuit rejouée au TEST avec le 66 : 7 jours sur 7 « fertig ».
- KW 53 importée depuis le classeur du Chef (15 Kästen, 105 Schichten, 0 écart), 3 fiches créées sur son ordre.
- 280 pièces sorties de la base en production, 15 gardées, 0 écart.

## 3. Fait, PAS encore en ligne
Rien de fini chez moi. Les lots finis des fenêtres : tableau du PROMPT, partie 5.

## 4. À MOITIÉ FAIT
### Train 67 : branche `c4/zug67-halb-1148`, tête 7e0a3c55edb18e3d3614bc91ef11da3d7af8447e
= base du 66 + Z3 1585f780c55 + SMART-4 056b9262312 + Z0 85e8f3a9218 (clé `josan:wily_leser_vorn_1226`, éteinte) + MA-3 90f642626e5 + Z1 4585b5b9a62 + S2 8c93a9b5e0d + K7 6a13899bde9 (clé `fehler:lese_tuer_1226`, TEST d'abord).
- Ce qui marche : tout est réuni, aucun conflit ouvert.
- Ce qui manque : la réparation de SMART-4 pour les 2 rouges Material/PSA de 056b9262312 ; `ukn-bedarf` ⑧ rouge (l'essai est vieux : le code utilise `useState(() => … || "entscheidung")`, adapter l'essai) ; `a4-fragen` réparé par moi (projektmanager « fertig zum Abrechnen » → nb-f17), à rejouer ; refaire le Katalog (`WILY_KATALOG=bauen npx vitest run katalog-liste-1224`), les listes, les quatre paquets, les essais ; puis poser.
- Pas suivant : partir de cette branche, y réunir les lots finis du tableau (PROMPT, partie 5), puis la chaîne du point 8.
- Le 66 porte un rouge ancien : `motor-id-1217` ③. Le pas « Files: Lauf » (lib_files nr 4) n'est plus dans le code, mais la migration posée l'a encore. S5 propose une ligne « zeilen » dans `deltas-1218.mjs` et une petite migration. À donner à LOTS-RESTES, numéro 20261226011200.

### Entraînement de Wily (voir `../outils/COORD/train/`)
- Le maître (« lehrer ») est un modèle multilingual-e5-base que j'entraîne ici, sans service extérieur ; l'élève (« schüler ») est petit et tourne dans l'app. En ligne : l'élève tiré de lehrerC (`josan:wily_trainiert_1225` = an).
- lehrerD (juste en premier / dans les trois premiers) : série 1 93,4/98,4 · série 2 93,0/98,6 · questions 71,6/87,8. lehrerC : 93,4/98,0 · 93,5/98,7 · 71,4/86,9.
- **lehrerE** : départ lehrerD, l5.tsv = 97 415 phrases, 1 164 classes, 2 tours de 1 523 pas. Fin du tour 1 : 91,0/97,1 · 90,9/97,8 · 71,4/86,8. État final et endroit des poids : `../outils/COORD/train/STAND.md`.
- Ces séries sont connues du dossier : la vraie note, c'est Z0 avec des phrases jamais vues : **40 justes sur 80** à son examen 13. Le but du Chef est 95 %.
- Pas encore pris dans l5 : SAETZE-TRAIN-K7, celles de Z3 et MA-1, SAETZE-TRAIN-Z2b, SAETZE-DOSSIER-Z1, KORREKTUR-Z1 mise à jour, le fichier de S1 « ce qui change dans une suite ». Classes inconnues de l'app : x:angebot-schreiben, x:diagramm-stunden, x:geraet-abmelden, qm-f23, pers-f40, plan-f49.
- Séries secrètes, **jamais dans l'entraînement** : Z1-GEHEIM-1226.tar.gz.b64 (150 questions), la série Z0 (208), les 40 phrases d'A1, S5-GEHEIM.
- S1 et MA-1 proposent : apprendre au lecteur « ce qui change » dans une suite de conversation (jour, personne, lieu, annuler, rien), une petite fonction réécrit alors la phrase entière, toujours avec « Ja ». Raison : huit séries de règles n'ont pas fait monter les suites jamais vues (26 à 40 %). **Je tranche : oui.** MA-1 écrit la fonction, S1 le fichier d'exemples avec un cinquième gardé à part, COORD entraîne.

### Les deux grands ordres du 26.12.
- Poste de pilotage : `docs/plan-1217/compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md` (parties A, B, E : JUMEAU-3 ; C, G : SMART-3 ; vérité des nombres : SMART-2 ; D : JUMEAU-1 ; F : JUMEAU-2 ; aspect : CSS-BUERO ; réunion : LOTS-VILLE ; clé `zwilling:leitstand_1226`). Base posée par JUMEAU-1 : app f4c063d754bdee2322cd9e906d48a7f3c20c8769, page bba7a2ce63b.
- Sept dimensions : `…/SMART-7-DRINGEND-1226.md` (Kompass A6, Vorschau K7, Zwilling SMART-2, Assistent SMART-1, Kette JUMEAU-2, Radar Z4, Erfahrung FONCTIONS-1, aspect CSS-BUERO) ; moteur de Wily : Z0 lecteur, S5 une seule voie de choix, Z2 vitesse, S2 vérité, COORD entraînement.

## 5. À FAIRE ENSUITE, dans l'ordre
1. Train 67 : fini, test, 254 écrans, production. Dedans d'abord la faute connue en ligne depuis le 65 : au bureau (Verwaltung), « Erinnere mich in 3 Tagen um 8 an den TÜV » ouvre « Einstellung ändern » (MA-TELEFON l'a réparée ou presque : son passé).
2. Le train de la ville (LOTS-VILLE 6323843515, après ses derniers essais), puis `zwilling:zeitfilm_1225` dès que la mesure avec gestes tient : le Chef l'a ordonné (« allume l'animation dès qu'elle ne saccade plus au téléphone »).
3. Poste de pilotage, en petits trains.
4. Les sept dimensions, chaque lot dès qu'il est vert.
5. lehrerE → élève → jugement de Z0 → en ligne seulement s'il est meilleur ; puis l6 avec les phrases neuves.
6. Champ de Wily utilisable à 63 s au lieu de 258 s à 400 kbit/s (A5).
Fin de chaque point : en production, clé allumée, contrôlée, dite au Chef en une phrase.

## 6. Décisions prises, à ne pas rouvrir
- Wily : une question reçoit d'abord sa réponse ; un ordre donné à Wily EST la demande ; un appui exécute, confirmation seulement pour l'argent et la suppression définitive ; sans droit → « Aufgabe an <service> » ; dans le doute danger → 112 ; G25 interdit à Wily ; Wily dit ce que l'écran de la personne montre déjà ; « als ob », « nur zum Gucken » n'ouvrent jamais une carte qui écrit ; règle pas grave → s'ouvre avec l'autre choix en bouton, grave → demander ; un tiers sur le toit n'est pas un danger.
- « Freitag » dit un vendredi : pour un Auftrag deux boutons ; pour une question, aujourd'hui et un bouton.
- « Pension bis wann gemietet » → unt-f20 (fin et délai, version A4) ; « Schulungen dieses Jahr gekostet? » → la somme n'est pas calculée, où la voir, bouton (koo-f7) ; Teamleiter et Schulung/Schein/Unterweisung → pas d'écran, « Aufgabe an QM » ; « Wer ist auf Schulung? » ouvert ; « fertig zum Abrechnen » : projektmanager → nb-f17, direction → ln-f12.
- « Unbeantwortet » (Schicht-Bestätigung, Tankbeleg, Leistungsnachweis) aussi à l'Einsatzleitung (migration 20261226011100).
- Une proposition porte l'étiquette « Vorschlag » et « könnte/würde » avant le Ja.
- Un seul « Frag Wily » dans Team ; « Tout le reste derrière Mehr, fermé ».
- Materialverwalter ne voit pas les prix ; QM n'écrit pas de Lektion ; Arbeitgeberanteile 21,15 % ; LN-Zeitraum speichern pour LN-Management ; le bureau avec sa fiche meldet SES Arbeitsunfälle ; Sakra écrit dans son Sakra-Kanal.
- Le oui suit la personne si jour, heure et Baustelle sont identiques ; avis de perte de Schicht seulement avec « Plan senden ».
- Les pièces neuves sortent de la base la nuit ; pas de « run_worker_first » tant que Cloudflare est gratuit.
- Seules des phrases jamais vues comptent comme résultat. Ne plus ajouter des règles, entraîner. Lecteur avant la règle, seuil 0,90 (Z0 : 283 gagnées, 14 perdues).
- Mots du Leitstand dans un seul module. 3 est un standard, pas un plafond.
- **Essayé, ne marche pas** : rejouer une nuit déjà « fertig » ne prouve rien (il faut la rouvrir, point 8) ; lancer mes essais pendant une pose de production tue la pose (mémoire) ; S5 et A4 qui réparent la même question : une seule fenêtre par question.

## 7. Pièges
- Mémoire 15 Go : **un seul travail lourd à la fois**. Pas d'essais pendant une pose.
- Lookbehind `(?<!` et `(?<=` : écran blanc sur les vieux iPhone ; la chaîne s'arrête.
- Une réunion peut être vide sans le dire : `merge2.sh` écrit maintenant « MERGE NICHT BEGONNEN ». Contrôler avec `git merge-base --is-ancestor <sha> HEAD`.
- `git branch -r --contains` et `git log -S` sur ce clone partiel : très lents. Utiliser `merge-base --is-ancestor`.
- Cloudflare code 971 (trop de demandes) : `pose-los.sh` attend et recommence.
- Les quatre paquets du serveur doivent être refaits avant chaque pose, sinon la fonction en ligne est vieille.
- Quota de la voix : 10 000 neurones par jour, gratuits, partagés test et production ; 60 enregistrements par 10 min et personne, 30 s au plus, environ 46,6 neurones par minute. Quota IA au TEST : 200 demandes par jour. Remise à zéro 00:00 UTC.
- Disque : quota de la session ; le bus pèse 1,3 Go, chaque arbre de l'app 0,3 à 1 Go, node_modules 2,3 Go.

## 8. Outils : la chaîne d'une mise en ligne
Refaire le poste : `bash docs/plan-1217/compte5/reprise-1226/outils/COORD/poste.sh <scratchpad>` (S = ce dossier). Puis, dans `$S/wt-zug2` :
1. `bash $S/reihe53.sh <sha complet…>` réunit. Conflit : `$S/kzeig.py` le montre, `$S/beide.py` garde les deux côtés, éditer, `git add`, `bash $S/reihe53.sh weiter <sha> "(note)"`. Listes calculées : garder les nôtres.
2. `WILY_KATALOG=bauen npx vitest run katalog-liste-1224`.
3. `for p in lohn-server zwilling-nacht zwilling-ersatz ks-waechter; do node scripts/$p-buendel-1224.mjs; node scripts/$p-buendel-1224.mjs --pruefen; done`, puis charger chaque `rechner.gen.js` une fois.
4. `bash $S/noundef.sh . <base>` : noms jamais définis, 0 attendu.
5. Essais (vitest, trois ouvriers), comparés aux rouges connus.
6. Copier `$S/listen66kette.sh`, `$S/cm66.txt`, `$S/pose66.sh` vers le nouveau numéro et y changer numéro, branche et version d'avant ; lancer la kette (elle refait les listes, commet, pousse), puis `pose67.sh zug67-1226 <tête>` : elle met au TEST et crée `WARTE-PROD`.
7. `cd $S/wt-h94 && node scripts/vor-der-pose/alle-schirme.mjs $S/karte-66.tsv` : 254 écrans, 0 faute.
8. Migrations : copier le fichier dans `$S/migq/`, le lire en entier, `bash $S/prod/migs-reihe.sh <ref> $S/migq <version>` au test puis en production, AVANT l'app si elle en a besoin.
9. `rm $S/prod/lots/WARTE-PROD` → production. Bon seulement avec « IN PRODUKTION » dans `$S/prod/lots/band.txt`, puis `timeout 200 node $S/start43.cjs https://josan-cockpit.de p67`.
10. Fonctions : `bash $S/prod/edge-neu.sh <ref> <arbre> <nom>` (test puis production, 401 attendu). Clés : `bash $S/prod/cles-an.sh staging|prod <clé…>`, inverse `cles-aus.sh`.
11. `bash $S/prod/poses.sh` écrit la ligne « Posés » sur le bus.
- Relancer une production coupée : `START_N=<nom> START_W=$S/wt-h94 START_S=<sha court> bash $S/prod/lots-band3.sh $(git -C $S/wt-h94 rev-parse HEAD) 1`.
- Lire une base : `bash $S/prod/sql.sh <ref> "<sql>"`. Production `uvtruhrykxkvjutbzkup` (https://josan-cockpit.de), test `sbiwnyrmfroabvnbjslj` (https://josan-app-staging.josan-cockpit.workers.dev).
- Bus : `$S/bus`, commit, `bash $S/prod/bus-schieben.sh`.
- Rejouer la nuit au TEST : `update zwilling_nacht_lauf set stand='offen',teile='[]',marke=null,genommen_bis=null,eingang=null,fertig_am=null where tag>=<demain>` ; plusieurs fois `select zwilling_nacht_ticken(timestamptz '<demain> 01:30+00')` ; à la fin `versatz=interval '0'` dans `zwilling_nacht_uhr`.

## 9. À dire au Chef dans un bilan (sans question) et non vérifié
- Offre payante Cloudflare, environ 5 $ par mois : environ 10 s gagnées au démarrage lent.
- 648 Mo d'anciennes sauvegardes sur 1 405 Mo en production ; K7 lui a posé la question dans SA fenêtre (garder ou effacer).
- Réglages chez l'hébergeur : `KI_MODELL` en production ; « Email OTP Expiration » 3600 s.
- L'app du téléphone (CSP) reste à essayer sur un vrai téléphone ; **le micro réparé n'a jamais été essayé sur un vrai téléphone**.
- Lohn : l'Administrator appuie une fois « Vorbereiten lassen » ; personnes sans Stundensatz (oct. 8, nov. 6, déc. 9, et 3 fiches neuves) ; 28 LN attendent un contrôle ; 314 Zusagen sur 388 manquent ; 16 oui d'octobre et 8 de décembre attendent « Übernehmen » ; VMA à l'Ausfall seulement si sur place ; « überwiesen » pas noté pour Tankgeld ; Funktionscode 275 de Mühlberg à la main ; Teamleiter n'a plus Hochladen/DATEV/CSV/calendrier dans Lohn ; Störung Geld 5 → 10 jours ouvrés.
- Le premier vrai envoi à Lexoffice est à lui. Deux fiches vides « Neuer Mitarbeiter » du 18.12. (e81mxi1, noylesq). Durées de conservation.
- A4 lui demande : taux par kilomètre d'un vrai Fahrgeld, payé avec le salaire ou à part ? FONCTIONS-2 : « Est-ce que j'agrandis cette liste ? » (les mots que la voix connaît).

## 10. Rendez-vous à recréer dans l'autre compte
- **Toutes les 20 minutes** : tour des fenêtres (répondre, trancher, prochain pas, lots prêts → production).
- **26.12., 22:30 UTC (23:30 à Berlin)** : `vacuum full public.app_state` en production, exactement selon `docs/plan-1217/compte4/reprise-1224/K7-VACUUM-1226.md`. Si l'heure est passée : la nuit suivante, hors de 0 à 2 h UTC et de 03:53 UTC.
- **27.12., 00:00 UTC** : lire que lohnkosten-rechnen n'a aucun 546. **vers 02:20 UTC** : la nuit du Zwilling, 7 jours « fertig ». **03:53 UTC** dateien-nacht, relire à 06:10 UTC (texte dans le passé de K7).
- **Chaque soir 21:38, Berlin** : compte de Wily (texte complet dans le passé de K7).
- **Chaque matin 06:41** : rapport de nuit de l'autopilote.
- **28.12.** : 08:00 premier mail LN ; 11:00 contrôle SRV2.
- Mon tour de 20 minutes est supprimé dans ce compte.
