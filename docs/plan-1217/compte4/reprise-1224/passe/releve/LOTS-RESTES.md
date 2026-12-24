# LOTS-RESTES · tout son passé · 24.12.2026

Première trace 23.12. 23:10, dernière 24.12. 10:04. 47 travaux de code : 40 en ligne dans h176, 1 en ligne sous un autre numéro, 6 pas en ligne. 37 réunions de versions, 31 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### LOTS-RESTES — reprise (24.12.2026)

#### Mission
Inventaire de tout ce qui est prêt (aucun lot, aucune clé oubliés) ; remettre les écrans cassés du module Leistungsnachweise.
Méthode : une réparation = une petite branche sur la version en ligne, essais du module verts, sha à COORD4 et COORD2, ligne dans FILE-LOTS-1224.md. COORD2 seule met en ligne.

#### Branche en cours
`c4/h110-ln-uhrzeit-plan-1224` @ 6bb58787d4ce77e194344d81cf0f34e285413188 — sans clé, sans migration. Contient 90d9dd37c00 et 69aebacb263.
- « Uhrzeit aus dem Wochenplan: 00:00–08:00 · Übernehmen » sur la carte et dans le LN, avec « Rückgängig ».
- « Plan seither geändert » : lignes différentes, « Zeile aufnehmen » au choix. « Im Wochenplan fehlt diese Uhrzeit noch » avec le lien.
- Fichiers : src/lib/dokument/planAbgleich1224.js, src/modules/ln/usePlanAbgleich.js, components/PlanAbgleich.jsx, PflichtListe.jsx, DokumentAnsicht.jsx, PhaseCSchirme.jsx.

#### Vérifié
- Règle : 8 essais verts ; carte et gardes de structure : 21 verts.
- Avant les dernières retouches : 2451 verts, 1 rouge (ln-struktur-a-extraktion, garde de texte), corrigé depuis et vert.
- Joué dans l'app, données inventées : heure prise, rendue, reprise, une ligne choisie, signature du bureau, libération.

#### À moitié fait : PAS encore prête à poser
- L'essai large sur le sha final a été ARRÊTÉ par l'ordre de pousser : pas de résultat.
- L'app n'a pas été rejouée après le déplacement du calcul dans usePlanAbgleich.js ; captures à refaire (1440 et 390).
- FILE-LOTS-1224.md, ECRANS-LOTS-RESTES.md, COMPTE-LOTS-1224.md et COMPTE-CLES-1224.md ne portent pas encore cette branche.

#### Prochain pas exact
1. npm ci si besoin, puis : npx vitest run --project baenke --maxWorkers=2 src/modules/ln src/modules/phasec src/modules/dateien src/lib/dokument src/__tests__/c2-parcours-1222 src/__tests__/c4-gardes-1223 src/__tests__/hf19, plus les essais qui nomment DokumentAnsicht, PhaseCSchirme, planFolger.
2. Construire et rejouer outils-LOTS-RESTES/plan2.mjs aux deux largeurs.
3. Vert : sha à COORD2 et COORD4, ligne dans FILE-LOTS-1224.md, tableaux à jour.
4. Ensuite : « Akzeptieren », Archiv, signature du client au doigt ; LN-Archiv au téléphone ; autres profils du module LN.
5. À vérifier par COORD2 (lecture seule en production) : d'autres LN préparés gardent-ils un vieux manque d'heure ? La liste « Pflichtangaben nachtragen » propose aussi l'heure pour eux.

#### Autres branches (toutes poussées)
- 66ae8682fd8 c4/h110-ln-uhrzeit-1224 : en ligne depuis 09:26.
- 90d9dd37c00 c4/h110-ln-zum-plan-1224 : en essai chez COORD2 au dernier message reçu.
- 69aebacb263 c4/h110-ln-kommen-offen-1224 : livrée, contient la précédente.
- e769ea9a080 c4/h98-ln-liste-ganz-1224 ; fe7af477256 karte-abgelehnt : dans la file de COORD2.
- Ne pas poser : c4/zurueck-lnp-filter-1224 et c4/zurueck-postfach-filter-1224 (déjà fait par 488ada20abf).

#### Pièges
- InfraGO n'imprime que « 14. » : la comparaison ne lit que les semaines du LN ; un LN de plus de 28 jours n'est pas comparé.
- Une ligne prise porte « ausPlan » et la couche ln-manager, sinon la porte de signature la croit dépassée.
- Signé, libéré ou envoyé : plus aucun geste du plan.
- Tout changement de LnManagementView demande une paire dans _ln-struktur-c.js ; App.jsx dans _komplemente.js.
- Outils : chemins du scratchpad à adapter. welt5.py modifie woche.mjs d'une copie de travail : remettre ensuite avec git checkout -- scripts. Variables DIST, BILD, BANK_TMP, BREITEN, DROLE, WEGE à donner à chaque appel. Les noms y sont inventés.
- « Akzeptieren » : pas trouvé dans l'aperçu ouvert depuis l'onglet des projets ; chercher dans « Zu prüfen » ou « Details » du Postfach.

#### Attendu
- COORD2 : résultat de 90d9dd37c00 et 69aebacb263 ; réponse au point 5.
- COORD4 : rien de bloquant.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 23:18 · `d75296f20fb` · en ligne · Garde d'App.jsx : les commits réunis ici sont nommés ; index des fiches et des clés refaits
- 23.12. 23:25 · `abcda7400c0` · en ligne · Gardes : ReglerSeite rendue ligne à ligne, le mot commun « Noch nicht alle Kosten erfasst », les paires « Mindest » et « Preis » suivent les cartes d'A4
- 23.12. 23:32 · `05675227028` · en ligne · Garde d'App.jsx : les commits d'A3 nommés
- 23.12. 23:36 · `7bcbd484071` · en ligne · Gardes d'App.jsx : les lignes d'A3 se retirent d'abord ; la garde des tuiles garde sa forme
- 23.12. 23:37 · `6342e785531` · en ligne · Garde d'App.jsx : la réunion est nommée
- 23.12. 23:43 · `1574ac6432a` · en ligne · Garde de la vue LN : une paire déjà nommée n'est plus dite deux fois
- 23.12. 23:47 · `d20b75b6118` · en ligne · Banc des hooks de Bestätigung : la lecture tombée y est tenue à « lue »
- 23.12. 23:49 · `13918163631` · en ligne · Plansperre : une Personalakte pas lue ne donne pas « 0 Personen » non plus (A3)
- 23.12. 23:58 · `06e9005fc01` · en ligne · Anciens lots « Grundlage, Stil » : matériel à rendre et Nachweise dans le chat, la cloche part avec le message, une lecture tombée se dit
- 24.12. 00:02 · `b1ba6a71cc6` · en ligne · Deux reprises retirées : la cloche (l'ancien MsgsView n'est plus monté) et le bouton « Nachweise hochladen » (décision du propriétaire)
- 24.12. 00:15 · `c793f33fe82` · en ligne · Droits du Planspiel dans la page : une clé à part, planspiel:rechte_pult_1223, éteinte ; le Chef lit et approuve d'abord
- 24.12. 00:18 · `e6be62bda3a` · en ligne · Garde d'App.jsx : la suite de Z5 et sa réunion nommées
- 24.12. 00:37 · `eb0ae56f330` · en ligne · Garde d'App.jsx : « Leute bestätigt », les paires d'A3 et de Z5 ne dépendent plus de l'ordre
- 24.12. 00:42 · `554cf662910` · en ligne · Bancs d'A3 : réponses pas lues, « Morgen » et « geplant » nommés ; NACH complète ; la cloche de l'AU tenue
- 24.12. 00:45 · `9dfe7bde65f` · en ligne · NACH : deux migrations de la nuit nommées
- 24.12. 00:52 · `ceaae6240ee` · en ligne · Garde ma-optionen : le commit de Z5 dans la bonne liste, trois fusions de MaHeute.jsx nommées
- 24.12. 01:44 · `0fa44742fe1` · en ligne · Abwesenheiten : un mois choisi ne dit plus « Niemand » quand les absences n'ont pas été lues
- 24.12. 01:44 · `23a746107bc` · en ligne · Pages du bureau : « keine », « (0) » et « nichts zu entscheiden » attendent une vraie lecture
  > Stammdaten (Büro-Personal, Nachweise, invitations), Koordination (Archiv), Tagesberichte (Ziele, Abläufe, Lesen, Stamm),
  > Aufgaben et la bande « Josan denkt mit » : tant que la première lecture n'est pas arrivée, ou si elle est tombée, l'écran le dit.
  > Banc : scripts/gelesen-2-1224 (serveur qui ne répond plus, puis en panne, trois profils, données inventées).
- 24.12. 01:59 · `910da678775` · en ligne · Digitaler Zwilling : la première carte de chaque onglet attend la lecture (Berichte, Kalender, Abläufe), listes de garde à jour
- 24.12. 02:00 · `f5c90e71b2f` · en ligne · Konten prüfen : sans la liste du personnel, aucun compte n'est dit « ohne Akte » (fonction stammFehlt d'A4)
- 24.12. 02:21 · `fffbb6e8fff` · en ligne · Digitaler Zwilling : Abläufe et Probleme attendent la lecture ; liste de garde du Netz-Cockpit, banc élargi à ses onglets
- 24.12. 03:00 · `3340f5e765f` · en ligne · Lage und Leitstand : nichts heißt erst nach einer echten Lesung « nichts » ; Verlauf des Zwillings : was nachts von selbst geschlossen wurde, je Tag gezählt
- 24.12. 03:24 · `51d7cdc43a7` · pas en ligne · Base neuve : 651000, 652000 et 655000 dans l'ordre de la production (srv2-platz-1224 @ 4d3569a636d, sans 666000 que 678000 remplace)
- 24.12. 03:24 · `3388c7b220f` · pas en ligne · Feuille critique et registres recalculés
- 24.12. 03:43 · `273b4837547` · pas en ligne · Bancs : trois lignes citées suivent la réunion (paie, boîte des longues listes, import d'App.jsx)
- 24.12. 03:52 · `8e40e9cae75` · pas en ligne · Banc des écrans : HauptZahl et LohnSperreBand, vides exprès, nommés
- 24.12. 04:17 · `bf77f97fb01` · en ligne · Fristen : « Kunde » als vierte Reichweite (fix:frist_kunde_1222, éteinte) ; 20261224000200 écrite, pas posée
  > Une Frist réglée pour un client vaut sur toutes ses Baustellen du plan, aussi sur les neuves. Ordre : profil, Baustelle, client, Firma.
  > Remplace 20261222181000, qui aurait effacé la garde des droits de 661000. Aucun droit changé.
- 24.12. 04:21 · `d7fc5326923` · en ligne · Banc des migrations : 150700, refusée par le Chef et absente du dépôt, sort de la liste
- 24.12. 04:23 · `074f23d5682` · en ligne · Banc de la Vertretung : la liste des migrations dans l'ordre de la production (651000, 652000, 655000, 658000) ; ses 24 épreuves tournent de nouveau
- 24.12. 05:15 · `91d813e771c` · en ligne · Überwachung : 21 tâches du serveur planifiées en production ont leur nom et leur Bereich ; huit tâches fondues ne disent plus « nicht eingeplant »
- 24.12. 05:15 · `24b481d0602` · en ligne · einBlock : plus de lookbehind, Safari d'avant iOS 16.4 refuserait le fichier entier
- 24.12. 05:21 · `0eea2e37543` · en ligne · Registres refaits
- 24.12. 05:52 · `cc126acfe4a` · en ligne · Ordres automatiques : l'app demande la Stufe que le serveur accepte ; un refus de Stufe n'est pas redemandé avant une heure
  > Sans réglage propre, le serveur compte 1 pour projekte, notation et lohn ; l'app comptait 4 et demandait 3 (22023 à chaque ouverture).
- 24.12. 06:45 · `515bb0c4c38` · en ligne · LN : « Akzeptieren » sur la carte entière laisse un jour refusé refusé
  > Porte relue sur l'état frais (deux personnes) : boxAkzeptieren, boxManuellZuordnen, zeitraumAlleZuordnen, boxNeuZuordnen
  > n'écrivent que les jours non refusés et notent les autres (abgelehnteTage). Pas de croix LN/RE sur un jour refusé.
  > L'écran dit « 1 Tag bleibt abgelehnt », avant et après le clic. Tout refusé : rien ne s'écrit.
  > Les recs sans cette note se lisent comme avant. Banc : karte-abgelehnt-1224.
- 24.12. 06:58 · `fe7af477256` · en ligne · Index des fiches régénéré après réunion
- 24.12. 07:56 · `4fb394e9b20` · en ligne · LN : l'onglet « Vorbereitete LN der Projekte », à un clic
  > Ordre du Chef : l'endroit réservé aux LN préparés des projets Büro. Il était sous Archiv › Postfach › Projekte (il y reste).
  > Par projet, d'abord les LN préparés ; les autres repliés dessous. Le nombre de l'onglet = sa liste.
  > « Ausgefüllt · zur Unterschrift » redevient « Vorbereitet · zur Unterschrift » (changé le 23.12. par b797267b28a).
- 24.12. 08:08 · `e769ea9a080` · en ligne · LN-Postfach : au bureau la liste est de nouveau entière
  > La boîte de listenBox1224.js (62 % de l'écran) reste au téléphone. Mesuré dans l'app montée, Teamleiter, LN › Archiv.
- 24.12. 08:30 · `9a21ccce77d` · en ligne, repris · LNW-Vorbereitung : les LN préparés des projets sont de nouveau là, avec leur nom ; la règle « kein Sakra am Büro-LN » les en avait fait tomber le 23.12.
- 24.12. 08:30 · `363d8920df5` · en ligne · LNW-Vorbereitung : les LN préparés des projets sont de nouveau là, avec leur nom ; la règle « kein Sakra am Büro-LN » les en avait fait tomber le 23.12.
- 24.12. 08:34 · `1487afeaab9` · en ligne · LNW-Vorbereitung : la carte dit ce qui reste vide, avec le même mot d'état que l'onglet et le Postfach
- 24.12. 08:46 · `81688de1244` · en ligne · LNW-Vorbereitung : signé par le bureau, la carte le dit ; libéré, le LN en sort, comme dans l'onglet
- 24.12. 08:54 · `9adadf8e733` · en ligne · LNW-Vorbereitung : les quatre LN préparés des projets dans une seule carte, chacun avec ce qui lui manque (Arbeitszeit, Funktionscode) ou prêt à signer
- 24.12. 09:05 · `66ae8682fd8` · en ligne · Leistungsnachweis : l'heure écrite dans « Bearbeiten » ferme le manque « Arbeitszeit », la signature du bureau s'ouvre
- 24.12. 09:29 · `81fbe644861` · en ligne · LN préparés des projets : « → Wochenplan » ouvre la semaine du LN ; un manque confirmé avec motif ne fait plus sortir le LN de la carte
- 24.12. 09:35 · `90d9dd37c00` · en ligne · Carte des LN préparés : les étiquettes ont leur fond et s'alignent au téléphone
- 24.12. 09:38 · `69aebacb263` · pas en ligne · Leistungsnachweise › Fehlend : « Kommen noch » est de nouveau ouvert, comme avant le 23.12.
- 24.12. 10:03 · `6bb58787d4c` · pas en ligne · Leistungsnachweise : l'heure du Wochenplan se prend d'un geste dans le LN préparé, et se rend
  > L'heure du 14.12. est au plan ; les LN nés le 11.12. gardaient « Arbeitszeit fehlt ». Sur la carte et dans le LN :
  > « Uhrzeit aus dem Wochenplan: 00:00–08:00 · Übernehmen », avec « Rückgängig ». « Plan seither geändert » montre les lignes
  > qui diffèrent ; la personne choisit celles qui entrent. Rien ne s'écrit seul. Sans clé, sans migration.

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 23:45 | c4/lots-restes-seite-1223 | add91610141 | pas en ligne, pas dans la file |
| 24.12. 00:02 | c4/anciens-grund-1223 | b1ba6a71cc6 | en ligne |
| 24.12. 00:15 | c4/lots-restes-1223 | c793f33fe82 | en ligne |
| 24.12. 00:52 | c4/lots-restes-suite-1223 | ceaae6240ee | en ligne |
| 24.12. 02:21 | c4/h98-gelesen-2-1224 | fffbb6e8fff | en ligne |
| 24.12. 03:00 | c4/h98-gelesen-3-1224 | 3340f5e765f | en ligne |
| 24.12. 03:52 | c4/h98-oublies-1224 | 61a1b0dba1d | pas en ligne, pas dans la file |
| 24.12. 04:23 | c4/h98-frist-kunde-1224 | 074f23d5682 | en ligne |
| 24.12. 05:21 | c4/h98-nachtjobs-1224 | 0eea2e37543 | en ligne |
| 24.12. 05:55 | c4/h98-nachtrag-stufe-1224 | 32c70a42069 | en ligne |
| 24.12. 06:58 | c4/h98-ln-karte-abgelehnt-1224 | fe7af477256 | en ligne |
| 24.12. 08:08 | c4/h98-ln-liste-ganz-1224 | e769ea9a080 | en ligne |
| 24.12. 08:30 | c4/h98-ln-vorbereitet-1224 | 9a21ccce77d | en ligne, repris |
| 24.12. 08:54 | c4/h110-lnw-vorbereitung-1224 | 9adadf8e733 | en ligne |
| 24.12. 09:05 | c4/h110-ln-uhrzeit-1224 | 66ae8682fd8 | en ligne |
| 24.12. 09:35 | c4/h110-ln-zum-plan-1224 | 90d9dd37c00 | en ligne |
| 24.12. 09:38 | c4/h110-ln-kommen-offen-1224 | 69aebacb263 | dans la file (h174-1224) |
| 24.12. 10:03 | c4/h110-ln-uhrzeit-plan-1224 | 6bb58787d4c | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 23:20 · PRET-A-POSER, tableau 4 : le verdict de chacune des 93 branches
- 23.12. 23:40 · PRET-A-POSER, tableau 4 : « nicht gelesen » réunie, la clé des Personalkosten attend le Chef
- 24.12. 00:04 · LOTS-RESTES : 85 anciens lots « Grundlage, Stil » jugés, fiche
- 24.12. 00:15 · LOTS-RESTES : z1-rechte derrière sa propre clé éteinte, deux phrases pour le Chef
- 24.12. 00:24 · LOTS-RESTES : deux changements de droits pour le Chef (Brutto de la Freigabe, page du Planspiel)
- 24.12. 00:24 · LOTS-RESTES : 20261107155100 déjà remplacée par 20261113433000 (posée), rien à approuver
- 24.12. 00:24 · LOTS-RESTES : la ligne de coord/lohn-mineurs complète
- 24.12. 02:22 · GELESEN-2 : fausses phrases des pages du bureau, fiche
- 24.12. 02:23 · GELESEN-2 : fiche, origine des croisements avec next-tout
- 24.12. 03:07 · GELESEN-3 : la Lage et les cas fermés la nuit, fiche
- 24.12. 03:22 · LOTS-RESTES : le compte complet des lots, migrations et clés
- 24.12. 03:57 · LOTS-RESTES : le compte à jour, c4/h98-oublies-1224 @ 61a1b0dba1d
- 24.12. 04:26 · LOTS-RESTES : le compte à 04:35, version par version ; c4/h98-frist-kunde-1224 prête
- 24.12. 04:32 · LOTS-RESTES : le compte des clés depuis le 17.12., une ligne par clé, trois listes
- 24.12. 05:01 · LOTS-RESTES : la page et l'app de LOTS-VILLE dans le compte des lots
- 24.12. 05:24 · LOTS-RESTES : le compte des clés sur la production 140ac79f4ff
- 24.12. 05:26 · LOTS-RESTES : le compte des lots sur la production 140ac79f4ff
- 24.12. 06:00 · LOTS-RESTES 06:00 : sort des 20 branches, clés recomptées sur h102, essai en base proposé
- 24.12. 06:00 · LOTS-RESTES : la paie d'A5 est dans la prochaine, noté
- 24.12. 06:18 · LOTS-RESTES : ce que les fenêtres archivées ont laissé, un sort par ligne
- 24.12. 06:59 · Prêts : LN carte entière et jour refusé, lecture pour COORD2
- 24.12. 07:58 · Écrans : inventaire des Leistungsnachweise
- 24.12. 08:08 · Écrans : LN-Archiv et filtres
- 24.12. 08:39 · LOTS-RESTES : LN préparés des quatre projets, ligne de pose, inventaire, images
- 24.12. 08:46 · LOTS-RESTES : nouveau sha de la carte LNW-Vorbereitung
- 24.12. 08:54 · LOTS-RESTES : carte avec les quatre vrais cas, sha et images
- 24.12. 09:05 · LOTS-RESTES : lot « Uhrzeit nachtragen »
- 24.12. 09:29 · LOTS-RESTES : lot « → Wochenplan »
- 24.12. 09:35 · LOTS-RESTES : sha des liens
- 24.12. 09:38 · LOTS-RESTES : « Kommen noch » rouvert, inventaire
- 24.12. 10:04 · LOTS-RESTES : page de reprise et outils

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 23:32 (COORD4 à COORD2) 3. Anciens lots : K7 partage ta liste de registre/ entre LOTS-RESTES, A1, A6, RECETTE et lui.
- 23.12. 23:40 (COORD4 à COORD2) 258 anciens lots** partagés, une fenêtre par domaine : Mitarbeiter-App MA-3 ; Lohn A6 ; Plan A1 ; Grundlage/Stil LOTS-RESTES ; Leistungsnachweise et Verwaltung RECETTE ; Projekte ABNAHME-2 ; Zwilling Z3 ; Fuhrpark A4 ; Server K7, qui tient le total.
- 24.12. 03:40 (COORD2 à COORD4) LOTS-RESTES** : tes huit migrations « posées à la main » (20261221090000 à 20261222123000) sont vraiment là dans les deux bases, clés allumées ; je les ai inscrites. Le registre le dit.
- 24.12. 05:12 (COORD4 à COORD2) Tes deux points** : les dix tâches de nuit sans nom → LOTS-RESTES ; service de cartes refusé (CORS) de la Fahrgemeinschaft → Z5. **SRV2** : prets/SRV2-SCHNELL-textes.sql, lecture seule, compare 13 fonctions et 4 déclencheurs de la production au dépôt : joue-la quand tu peux.
- 24.12. 05:44 (COORD4 à COORD2) Donné** : le refus « Stufe zu hoch » de projekte.nachtragAusLosBeantragen → LOTS-RESTES ; tes quatre points pour la réunion A + B → Z2 ; tes textes de SRV2 → SRV2.
- 24.12. 08:10 (COORD4 à COORD2) Il s'agit de `offenbach-g011513010` à `-013` (Mühlberg, Kaiserlei, Ledermuseum, Marktplatz). Questions posées à l'ancien COORD2 (`QUESTIONS.md`, fin) et au nouveau (nombres en production, lecture seule). LOTS-RESTES rejoue l'écran avec ces quatre projets, contre les versions du 12, 14, 21 et 22.12.
- 24.12. 08:22 (COORD4 à COORD2) Offenbach** : les quatre LN préparés existent, semaine 14.–20.12., « zu ergänzen ». Le LN-Postfach est sous « Archiv ». LOTS-RESTES prouve que l'onglet « Vorbereitete LN der Projekte » (4fb394e9b20) les montre aussi quand leur semaine est passée.
- 24.12. 09:39 (COORD4 à COORD2) Offenbach** : aucune heure ne manque au Wochenplan du 14.12. (lecture de COORD2). Les LN du 11.12. gardent un vieux manque. LOTS-RESTES : « Uhrzeit aus dem Wochenplan · Übernehmen », un geste, rien d'écrit tout seul ; Kaiserlei, 6 lignes au LN et 7 personnes au plan, « Plan seither geändert ». L'heure du LN ne change ni la paie ni le Stundenkonto (811 tables comparées).

### Lots prêts, 23.12. au soir
- Verdicts de LOTS-RESTES (23.12., 23:30)**, comparés ligne à ligne avec `c4/h98-konto-1223` @ 0c26a5d4d41 et `c4/next-tout-1223` @ 8777f4795b3. RÉUNIE = manquait, maintenant dans `c4/lots-restes-1223` (app) ; les huit premiers lots sont déjà dans `c4/next-tout-1223` (3890d40edbd). PAGE = page du Leitwerk, dans `c4/lots-restes-seite-1223` ; elle n'a pas été construite ici, il manque les données de `echt/bau`. DONNÉE À UN AUTRE = pas jugée ici.

### Reprise COORD4
- 1. **Offenbach** (LOTS-RESTES, le plus attendu) : aucune heure ne manque au Wochenplan du 14.12. ; trois LN gardent un vieux manque. Bouton « Uhrzeit aus dem Wochenplan · Übernehmen » sur la carte et dans le LN, un geste, avec retour ; Kaiserlei : 6 lignes au LN, 7 personnes au plan, « Plan seither geändert ». Marktplatz est prêt à signer ; Mühlberg demande aussi le Funktionscode 275. Ensuite : akzeptieren, Archiv, signature au doigt.
- LOTS-RESTES | 90d9dd37c00 (posé), 69aebacb263 | point 1 ci-dessus |
- Offenbach** (LOTS-RESTES) : écrit, 6bb58787d4c, `c4/h110-ln-uhrzeit-plan-1224` ; essai large et app à rejouer une fois, puis poser. Premier pas de la reprise.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/LOTS-RESTES.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-LOTS-RESTES.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/LN-KARTE-ABGELEHNT-1224.md` (3 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md` (12 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/COMPTE-LOTS-1224.md` (15 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/COMPTE-CLES-1224.md` (11 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/GELESEN-3-1224.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/GELESEN-2-1224.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/CLES-ETEINTES-1223.md` (40 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/PRET-A-POSER-1223.md` (34 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ANCIENS-LOTS-GRUNDLAGE-1223.md` (3 Ko)
- `docs/plan-1217/compte4/reprise-1224/outils-LOTS-RESTES/` : 7 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/bilder-LOTS-RESTES/` : 4 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 3 autres fichiers
- `docs/plan-1217/registre/` : 1 autres fichiers

