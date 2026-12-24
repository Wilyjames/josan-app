# MA-2 · tout son passé · 24.12.2026

Première trace 23.12. 11:57, dernière 24.12. 10:06. 78 travaux de code : 53 en ligne dans h176, 3 en ligne sous un autre numéro, 22 pas en ligne. 22 réunions de versions, 22 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### MA-2 · Meine Nachweise, puis paie — reprise (24.12.2026, arrêt demandé par le Chef)

**Mission** : vérifier et réparer l'app du Mitarbeiter et le Lohn, chaque essai rouge. Coordination : COORD4. Une seule tête de paie, celle de A6 (`c4/paie-lot1-1224`) : on lui donne les sha, on ne construit pas de tête à soi.
Règles : monde inventé, droits et paie inchangés hors défaut prouvé, aucun déploiement, pas de force-push, pas de PR, aucun essai sauté.

#### Branches (toutes poussées)
| branche | sha | état |
|---|---|---|
| `c4/paie-nummer-1224` | `6a2d617c2dd` | **à moitié**, base `d8a3d94547e` (tête A6), 3 commits, voir plus bas |
| `c4/paie-tete-1224` | `a43c46f7c4f` | fini ; A6 a pris a440c6f6ca5, il lui restait 43ab59e6cd6 et a43c46f7c4f à prendre |
| `c4/j5-serverpanne-1224` | `24c65c94d01` | fini, ligne dans FILE-LOTS ; repris par SRV2 dans c4/lot-stockage-muet-1224 @ a8a670e55b1 |
| `c4/paie-registre-1224` `01479186572`, `c4/namensgleiche-prod-1224` `7358dd1e55a` | | finis, contenus dans la tête de paie |
| `c4/namensgleiche-1224` `109bd6646e1`, `c4/ma2-josan-sieben-1223` `1674b4b58a4`, `c4/ma-nachweise-1223` `f1b026c1c7a` | | anciens, gardés pour l'histoire |

#### À moitié fait : `c4/paie-nummer-1224`
1. `2280ed5fffa` gate-sweep : `throw zuFehler(` compte comme un refus. Une case sur 17 336 change (fuhrparkAbzug.bestaetigen, faux vert depuis 60856a9234f, déjà en production). `m8-nuit-1122/gate-sweep-refus-am-zustand` était rouge ; **pas relancé après la correction**, ni les autres essais gate-sweep.
2. `083a8cbc9ce` une personne active et une partie du même nom ne partagent plus Urlaub, jours de travail ni AZK (point 2 de A6, `ausgetretenePersonal.js:28`). `lohn`, `m3-w`, `m8-nuit-1122` : 4 180 passés, 2 rouges : le gate-sweep ci-dessus, et `audit-lohn-droits-sperre-server-pglite` (fichier de cache disparu), vert relancé seul.
3. `6a2d617c2dd` **WIP** Klärung : le cas porte la maId (`lohn/klaerungPerson.js` neuf, klaerung.js, KlaerungTab, freigabeVorab, sammelfreigabe, repository, lohnGruppeZeile, LohnBereich, kette, paieReprise). Ancien cas, numéro inconnu ou clé éteinte : lecture par le nom, le cas continue de bloquer. **AUCUN essai n'a tourné sur ce commit** (la série a été coupée par le temps) ; l'essai neuf `ma2-klaerung-person-1224.test.jsx` n'a jamais été vu vert.

#### Prochain pas exact
1. `TZ=Europe/Berlin npx vitest run src/modules/lohn/__tests__/ma2-klaerung-person-1224.test.jsx`, corriger ; puis `src/modules/lohn` par moitiés, `src/__tests__/gate-sweep*`, `m8-nuit-1122`, `t44-k3`, `lauf4/gs0*`, `src/modules/statistik/__tests__/agenten-responsive-zahlen.test.jsx`.
2. Registres (l'empreinte du gate-sweep a changé aussi) : commit d'abord, puis `python3 -I docs/ablaeufe-1216/dissection/reancrer-alles-1223d.py d8a3d94547e ""`, puis `LOHN`, puis `D3D4` (une seule fois chacun), `MA-2-outils/lot8.py` (**ajouter `klaerungPerson.js`** à sa liste), `MA-2-outils/bau.sh x`, `node scripts/referenzen-20/referenzen.mjs`. Commiter TOUT le généré : docs, `scripts/v10/lauf4/kontrollen.mjs`, `src/modules/planspiel1215/lesen/*.gen.json`. Les outils ont le chemin de mon ancien dossier (`S=`) à changer.
3. Donner le sha et les deux défauts à A6 pour `prets/PAIE-AUDIT-1224.md`, prévenir COORD4.
4. Ajouter un essai au Check-in et un aux cartes du Prüfassistent (demande de COORD4, pas commencé).
5. Refaire ma moitié d'essais du lot 1 sur la tête de A6 (`MA-2-outils/halb.sh`). Bloc 1 : 5 324 passés, 1 rouge, **pas encore dit à A6** : `zwillingRegler/__tests__/band-handeln-1213.test.jsx`, migrations de paie exclues 82 au lieu de 81, cause probable 20261224000600. Bloc 2 (`src/lib`) : nul, disque plein. Blocs 3 à 5 : pas de résultat.

#### Restes connus, pas corrigés
- Verlauf d'une personne active (`lohnVerlaufSicht`) et firmenkosten mélangent encore une active et une partie du même nom.
- « Bestätigungen » par maId : déjà fait par la clé `ma:homonym_kein_namensrueckfall` (allumée). « Rückmeldung » (`state:warueck`) : pas regardé.
- Fichier perdu en production : `src/modules/v2/ansicht/vergleich.basis-fermeture-1219.tmp.js`.

#### Pièges
- `lohn:gruppe_maid_1122` est ALLUMÉE en production : regarder la carte `controle/CLES-PROD-1223-H96.tsv`, pas la fiche.
- Une seule série lourde à la fois (mémoire), 2 à 3 workers ; `lauf4/liens*` seul avec 1 worker ; surveiller le disque.

#### J'attends
- A6 : ses prochains sha à relire. COORD2 : le compte des homonymes en production (`prets/MA2-PAIE-MAID.md`). MA-RECETTE : J5 rejoué à l'écran.
- Déjà donnés à d'autres : profile-eigene-1223 → S1, design.schrift-einheitlich → ABNAHME-3, wache1 → Z5.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 11:57 · `821cf1db41d` · en ligne · Mitarbeiter-App: LN-Foto, Bautagebuch-Weg, Ist-Stand und Hinweise richtig
  > LN-Fenster nimmt Foto oder PDF; Bautagebuch für den Sakra wieder im Plan;
  > gemeldetes Ist heißt sofort « wird geprüft », abgelehntes « abgelehnt »;
  > kein 403 mehr beim Öffnen von Heute; lange LN-Liste gekürzt.
  > Lohn und Rechte unverändert.
- 23.12. 12:16 · `ad2eb54d182` · en ligne · Mitarbeiter-App: Dokumente am anderen Kasten, Material-Antwort, PSA-Nachweis
  > LN und Checkliste der eigenen Baustelle kommen auch an, wenn sie am anderen
  > Kasten hängen (vorher « Alles erledigt »); eine beantwortete Übergabe
  > verschwindet sofort; unterschriebene PSA bleibt unter « Meine Unterschriften »;
  > kein « keine Unterschrift von dir » nach der eigenen Unterschrift.
- 23.12. 12:25 · `d462826b148` · en ligne · Mitarbeiter-App: Grund einer abgelehnten Ist-Zeit, 8-h-Minimum in Woche und Monat
  > Der Pflicht-Grund des Büros steht jetzt in Stunden und Plan; Woche und Monat
  > nennen das 8-h-Minimum, das oben schon mitzählt; kein Fehler 400 mehr nach
  > « Tag nachmelden » und « Reklamieren ». Keine Lohnzahl geändert.
- 23.12. 12:30 · `29a0c612be0` · en ligne · Mitarbeiter-App: Plan ab 1024 px stürzt nicht mehr ab; eigene Unfallmeldungen
  > Der Import von ablehnGrund stand hinter einem Kommentar (Fehler aus
  > d462826b148): der Plan fiel überall dort, wo das Tagblatt offen ist. Dazu:
  > der Mitarbeiter sieht seine gemeldeten Unfälle (wann, wo, Stand).
- 23.12. 12:34 · `23b4c05a867` · en ligne · Mitarbeiter-App: abgelaufene Dokumente heißen « abgelaufen am »
- 23.12. 12:47 · `4e23508e6b6` · pas en ligne · Mitarbeiter-App: « Verlust melden » ist wieder da und Artikel sind wählbar
  > Der Knopf fehlte im neuen Material-Schirm, und die Artikelliste war leer
  > (JosanWahl liest kein optgroup). Dazu: ein vom Büro als ungültig erklärter
  > Nachweis trägt nicht mehr zugleich « gültig ».
- 23.12. 13:13 · `3bf9d909303` · pas en ligne · MA-2 : mots simples (Material nicht erhalten, caméra) et les six météos atteignables à 360
- 23.12. 13:17 · `604d20b2a37` · en ligne, repris · MA-2 : la météo choisie est lisible au Bautagebuch
- 23.12. 13:40 · `aebcbfae3d6` · en ligne, repris · MA-2 : l'écran du document montre d'abord le formulaire ; les blocs du bureau derrière « Mehr zum Dokument »
- 23.12. 13:44 · `b91b471f1dd` · en ligne · Mitarbeiter-App: « Verlust melden » ist wieder da und Artikel sind wählbar
  > Der Knopf fehlte im neuen Material-Schirm, und die Artikelliste war leer
  > (JosanWahl liest kein optgroup). Dazu: ein vom Büro als ungültig erklärter
  > Nachweis trägt nicht mehr zugleich « gültig ».
- 23.12. 13:44 · `3e2f04835eb` · en ligne · MA-2 : la météo choisie est lisible au Bautagebuch
- 23.12. 13:44 · `1a54c2c0230` · en ligne · MA-2 : mots simples (Material nicht erhalten, caméra) et les six météos atteignables à 360
- 23.12. 13:44 · `072c9b60dd4` · en ligne · MA-2 : l'écran du document montre d'abord le formulaire ; les blocs du bureau derrière « Mehr zum Dokument »
- 23.12. 14:11 · `f1b026c1c7a` · en ligne, repris · MA-2 : document signé dit « Deine Unterschrift ist gesetzt », bouton Bauüberwacher derrière « Mehr » sans place pour signer, phrase utile sans modèle
- 23.12. 14:27 · `c9a3537192a` · en ligne · MA-2 : document signé dit « Deine Unterschrift ist gesetzt », bouton Bauüberwacher derrière « Mehr » sans place pour signer, phrase utile sans modèle
- 23.12. 14:36 · `ae3b92be617` · en ligne · MA-2 : une signature faite sans réseau part au retour du réseau depuis tous les écrans ; Rückgabe en attente : ne pas la rendre deux fois
- 23.12. 14:55 · `10f8a28a650` · en ligne · MA-2 : Verlust sans réseau dit que la déclaration attend sur l'appareil
- 23.12. 15:11 · `43cd04541eb` · en ligne · Mitarbeiter: Zeiten, Leistungsnachweis, Nachweise und PSA sagen seit wann, warum und wer dran ist
  > Die Sätze kommen aus src/modules/ma/infoSatz.js. Rechte, Lohn und Zahlen bleiben gleich.
- 23.12. 15:20 · `0b7e5a25540` · en ligne · Bautagebuch: sagt ob der Tag schon eingetragen ist, und dass ein Eintrag noch auf dem Gerät wartet
- 23.12. 15:30 · `4f59cabeaca` · en ligne · Meine Nachweise: Satz und Motiv stehen unter dem Datum, sie drücken den Namen am Rechner nicht mehr zusammen
- 23.12. 15:55 · `37d1325646d` · en ligne · Leistungsnachweise und Dokumente: seit wann, wer wartet, warum nicht möglich, wen man fragt
- 23.12. 17:32 · `1674b4b58a4` · pas en ligne · Abnahme Smart + Josan: sieben weitere Büroprofile auf eec79b33092, 360 und 1440
- 23.12. 17:59 · `18444c73732` · en ligne · Heute: nach Beginn der Schicht fällt die Fahrt nicht mehr weg, der Führerschein fehlt weiter
- 23.12. 18:01 · `5b4880f7ca5` · en ligne · Bautagebuch ohne Netz: geht nach dem Neuöffnen der App von jedem Schirm aus hinaus
- 23.12. 18:20 · `7938bf585e8` · en ligne · Material erhalten ohne Netz: die Antwort wartet, bis die Schalter geladen sind, statt am alten Weg verloren zu gehen
- 23.12. 19:05 · `997b3f596a1` · en ligne · Nach « Öffnen » zeigt der Rahmen die echte Zeile, nicht die Josan-Zeile am Seitenende
- 23.12. 19:37 · `d57358dcd96` · en ligne · Lage : eine fremde Rechnung steht nur bei dem, der an ihr arbeiten kann
  > « Rechnung fehlt » ging an jedes Profil, das den Wochenplan öffnet. Kraftstoff, Material, Fuhrpark, Lohn, Unterkunft und
  > Fahrgemeinschaft sahen sie vor ihrer eigenen Arbeit. Neu : lib/regelPflege.js nennt die Ansichten, mit denen man die Sache
  > pflegt. Vertretung und Katalog zählen mit, die Vorwarnung folgt ihrer Sache. Kein Recht und keine Zahl ist geändert.
- 23.12. 19:40 · `579f5176f55` · en ligne · Nach « Öffnen » zeigt der Rahmen die echte Zeile, nicht die Josan-Zeile am Seitenende
- 23.12. 19:58 · `db6268bdb5a` · en ligne · Refonte menues.js : l'app redémarre (un accent grave dans un commentaire coupait la feuille de style)
  > Depuis 6331593787c, le commentaire du paragraphe 8 portait des accents graves à l'intérieur d'un texte JavaScript :
  > « x.side is not a function » au chargement, page « Dieser Bereich konnte nicht geladen werden » pour tout le monde.
  > Le commentaire garde ses mots, sans les accents. Un test charge désormais chaque feuille de la refonte.
- 23.12. 21:09 · `656245a9fe3` · en ligne · Lage : chaque bouton s'arrête sur la chose de sa carte
  > - « Rechnung öffnen » : l'onglet Rechnungen des Leistungsnachweise ; sans ce menu, « Baustelle ansehen » (Rentabilität).
  > - « Rechte öffnen » : « Alle Rechte », dépliées, au lieu de l'Arbeitszeitregelung.
  > - « Nachweis öffnen » : la personne de la carte, jamais une autre de la même Baustelle.
  > - « Woche öffnen » d'une facture : le Kasten de la Baustelle, dans sa semaine.
  > - Tankanfrage : la semaine de la demande, plus celle qu'on avait regardée avant.
  > - « Zur Lage » dans la Lage : « Fall öffnen » ; un cas sans dossier se déplie sur place.
  > - Cause commune : un lien avec une semaine change l'adresse avant la recherche de la ligne, qui ne partait donc jamais.
  > Aucun droit ni aucun nombre changé ; App.jsx et StammdatenSchirm.jsx : compléments inscrits dans leurs listes fermées.
- 23.12. 21:09 · `fa24d6f58a3` · en ligne · Dossier, « Ursprung » : « Gemeldet von: Josan », « Quelle: Fuhrpark, TÜV-Termine »
  > Plus de nom de papier interne (« Konzept SMART, Lot J v2 »), plus de « zustand:kompass », plus de ligne vide. 17 sources
  > des règles récentes n'avaient pas de mot et montraient leur clé (« fahrzeugBedarf ») : elles en ont un, un test les tient.
- 23.12. 21:47 · `64a28de962f` · en ligne · Nach « Öffnen » mit einer Woche kommt die Zeile unter die Augen
  > Ein Link mit Woche (/plan/kw52-2026) ändert die Adresse sofort, bevor die Suche nach der Zeile beginnt. Die Suche dachte,
  > sie sei noch auf der alten Seite, und suchte nie : die Seite blieb oben stehen. `hin` merkt sich jetzt die Adresse von
  > vor dem Öffnen. Nur diese Korrektur, auf 3e990376b56.
- 23.12. 22:30 · `a2cdaf5854b` · en ligne · Lage, Mein Zwilling : un thème de plusieurs cas sans écran déplie sa liste
- 23.12. 22:30 · `b0aac7bec8f` · en ligne · Als Nächstes : d'abord ce qui empêche de partir (Führerschein, véhicule), puis la PSA
- 23.12. 22:43 · `8d1f01db53d` · en ligne · Lage : « Rechte öffnen » choisit la rôle, « Rechnung öffnen » ouvre la semaine de la facture
- 23.12. 22:55 · `2872ad19eb2` · en ligne · Als Nächstes : heute ohne Fahrzeug, das Fahrzeug vor der PSA (orange)
- 23.12. 23:06 · `d097507bdd6` · en ligne · Rouges 6/6 : neuf boutons grisés disent pourquoi, un message sans emoji en dur, gardes et numéros de ligne remis à jour
- 23.12. 23:09 · `ee486679a6b` · en ligne · Rouges 6/6 : registres remis à jour (recette 60, Lücken V8), cinq fichiers relus en entier pour le registre de lecture
- 23.12. 23:13 · `b07c6a00f5d` · en ligne · Hors ligne : la réserve du téléphone ne descend plus les paquets du bureau (7,7 → 5,55 Mo)
  > « Zeiterfassung — mein Team » était entrée dans la réserve sans quitter geteilt-spaet.
- 23.12. 23:16 · `91cbd656cd9` · en ligne · Rouges 6/6 : le banc du build CSS donne des adresses mortes, la borne du cache se lit dans sw.js
- 23.12. 23:32 · `89e74a146ca` · en ligne · Rouges 6/6 : quatre gardes lisent l'état d'aujourd'hui (ancre en deux parts, module fabriqué par le build, phrase commune, clé du menu)
- 23.12. 23:37 · `56b3dfef7d0` · en ligne · Rouges 6/6 : deux textes figés suivent l'app (guillemets, « schließen »)
- 23.12. 23:56 · `35832cc2a48` · en ligne · Rouges 6/6 : relevé D1 (Plan, Team, Heute, retour du Zwilling lus), huit bancs remis à la page, _patchStand quinze fois plus rapide
  > - d1-reancrer-1223i.py : lignes reposées, standHerkunft.js lu en entier ; catalogue des Abläufe régénéré.
  > - p72-d1-20 : la journée se joue avec des réglages lus (une cloche émise avant attend dans la file de l'appareil).
  > - _welt057 : la permission des notifications est posée, plus laissée à la version de Chromium.
  > - kacheln-1214, agenten-fix-a9, invarianten, uebersicht : l'attente suit le code d'aujourd'hui.
- 24.12. 00:03 · `2555a602548` · en ligne · Rouges 6/6 : les 28 bancs rouges de la part 6 verts sur la tête 4494228e4d4 (292 essais) ; relevés D1 et D2 suivis, trois fichiers des Leistungsnachweise lus
- 24.12. 00:15 · `ecc85dee8e6` · en ligne · Rouges 6/6 : le bouton de la Plansperre dit pourquoi il attend ; la reprise des réglages ne tombe plus sans fenêtre
- 24.12. 00:26 · `999dee351f1` · en ligne · Rouges 6/6 : la carte de la Baustelle lue et inscrite ; le Lohn-Monat dit pourquoi il attend
- 24.12. 00:27 · `d347e0d313f` · en ligne · Rouges 6/6 : relevé de lecture de la paie, version d'A5 (931cc12fd27) ; un document, aucun calcul
- 24.12. 00:28 · `21e9272fea3` · en ligne · Relevé de lecture de la paie complet : lohnGruppeMaId.js et sonderfall.js relus, lignes reposées ; un document, aucun calcul
- 24.12. 00:32 · `a3025b0bd4e` · en ligne · Relevé D5, catalogue et Vernetzung : la version de rouges-4 (b4a8e0a9749), perdue à la réunion, reprise et suivie jusqu'à cette tête
- 24.12. 00:36 · `05920ee298f` · en ligne · Relevés suivis jusqu'à la tête 9b38214723a : trois fichiers neufs lus, cinq changements relus
- 24.12. 01:34 · `432f710df29` · en ligne · Rouges de la série entière : le compte des fichiers SQL de paie exclus suit 20261223638000, lue et nommée
- 24.12. 03:15 · `b208627ebb6` · en ligne · Rouges 4/6 et 6/6 sur 9ed1a0987f6 : relevés D1, D2, D5 et paie recalés, les lots de D2 gardent les fichiers lus à la main ; catalogue et contrôles de jour refaits ; garde 436 nomme faelle/auftrag
- 24.12. 03:30 · `4574e038e2e` · en ligne · Le relevé des liens comparé par morceaux (correction de rouges-56 reprise telle quelle), registre et table de jeu refaits
- 24.12. 03:56 · `9a82a4cfe56` · en ligne · Relevés de lauf4 refaits sur dfdd284a4a0 : liens et table de jeu, ancres à poser, citations, contrôles de jour
- 24.12. 03:57 · `bfd3418c43c` · en ligne · Contrôle des séries : nomme les fichiers notés « passed » dont les essais n'ont pas tourné
- 24.12. 03:57 · `416748e97aa` · en ligne · Contrôle des séries : une course lancée avec le seul rapport JSON n'est plus dite inachevée
- 24.12. 05:11 · `f34528c0c7f` · en ligne · ma-optionen-1219 : git interrogé en lots, 30 s au lieu de 290, mêmes 1384 commits et mêmes refus ; quatre commits remis dans leur liste, deux nommés, quatre paires exactes de MaHeute.jsx
- 24.12. 05:16 · `b02e2fed498` · en ligne · Banc : aucune marque de conflit dans src, scripts, supabase et docs/schalter
- 24.12. 05:23 · `8b8e70ba365` · en ligne · Relevés des Abläufe sur h98-naechste : D1 à D5 et paie recalés, dix fichiers neufs lus et inscrits, deux écritures nommées ; catalogue, Vernetzung et catalogue de la ville refaits
- 24.12. 06:00 · `8238c236d15` · pas en ligne · Relevés refaits sur h98-naechste @ 9f5733db22f : Abläufe D1 à D5 et paie, trois fichiers neufs lus, catalogue, Vernetzung, et les cinq relevés de lauf4
- 24.12. 06:01 · `111a745709b` · pas en ligne · ma-optionen-1219 : un clone sans toute son histoire dit « nicht geprüft » et la commande qui le répare ; il reste rouge, car rien n'est prouvé
- 24.12. 06:31 · `24c4bce59e6` · pas en ligne · Lohn : die Glocke « Lohn freigegeben » geht bei einer Störung nicht mehr verloren ; Namensgleiche getrennt ; Brutto statt « 640 → 640 » ; Berliner Zeit ; alter Kraftstoff-Abzug wartet weiter. 33 Dateien der Paie ins Register, alle Register neu
- 24.12. 07:19 · `c5605440ccd` · pas en ligne · Deux personnes du même nom : Schichttausch, Prüfassistent, Krank-Hinweis, unbezahlter Urlaub, Personal-Lage und Vertragsverlauf lesen zuerst die maId. Bancs : la ville préparée reste hors scène (planenSmart de nouveau joué)
- 24.12. 07:30 · `109bd6646e1` · pas en ligne · Registres refaits sur la réunion ; 34 fichiers de paie et cinq fichiers d'écran lus et inscrits
- 24.12. 07:31 · `8028d3d6257` · pas en ligne · Lohn : die Glocke « Lohn freigegeben » geht bei einer Störung nicht mehr verloren ; Namensgleiche in der Kette getrennt ; Brutto statt « 640 → 640 » ; Berliner Zeit ; alter Kraftstoff-Abzug wartet weiter. Bancs : la ville préparée hors scène
- 24.12. 07:40 · `442066bc0ff` · pas en ligne · Registres refaits ; 34 fichiers de paie et cinq fichiers d'écran lus et inscrits
- 24.12. 08:13 · `01479186572` · pas en ligne · Register D1: Passwort setzen ohne Akte (StartOhneAkte) ist ein benannter Schreibweg
- 24.12. 08:13 · `530484b6e74` · pas en ligne · fix(Dateien): Server in Panne (5xx, 429) — Leistungsnachweis und Anhänge warten auf dem Gerät statt verloren zu gehen; nie der rohe Servertext
- 24.12. 08:40 · `ed93d0a1b49` · pas en ligne · Zwei Personen mit gleichem Namen: Schichttausch, Prüfassistent, Krank-Hinweis, unbezahlter Urlaub, Personal-Lage und Vertragsverlauf lesen zuerst die Nummer der Person
- 24.12. 08:44 · `7358dd1e55a` · pas en ligne · Registres refaits après les personnes du même nom
- 24.12. 08:54 · `89bb7a03d2e` · pas en ligne · Lohn-Kopf: Register nachgezogen, drei neue Dateien gelesen und eingetragen
- 24.12. 09:12 · `5ab965517e3` · pas en ligne · Zwei Personen mit gleichem Namen: die Arbeit der einen gibt der anderen keinen Urlaubstag zurück (Urlaubskonto und Hinweis der Verwaltung)
- 24.12. 09:18 · `a440c6f6ca5` · pas en ligne · Lohn-Kopf: Register nach der Zusammenführung nachgezogen
- 24.12. 09:24 · `43ab59e6cd6` · pas en ligne · Erzeugte Dateien nach dem Nachziehen der Register (fehlten in a440c6f6ca5)
- 24.12. 09:24 · `a43c46f7c4f` · pas en ligne · Lohn: 300 erfundene Monate, zwei Personen mit gleichem Namen, auf den Cent (lohn:gruppe_maid_1122)
- 24.12. 09:53 · `2280ed5fffa` · pas en ligne · gate-sweep : « throw zuFehler(…) » est un refus comme « throw new Error(…) » (un faux vert de moins)
- 24.12. 09:53 · `083a8cbc9ce` · pas en ligne · Lohn : une personne active et une partie du même nom ne partagent plus Urlaub, Arbeitstage ni AZK
- 24.12. 10:05 · `6a2d617c2dd` · pas en ligne · WIP Klärung : le cas porte la maId de la personne (essais pas encore passés, registres pas refaits)

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 14:11 | c4/ma-nachweise-1223 | f1b026c1c7a | en ligne, repris |
| 23.12. 15:55 | c4/ma-nachweise-1223b | 37d1325646d | en ligne |
| 23.12. 16:14 | c4/ma-nachweise-suite-1223 | d8e04c874ba | en ligne |
| 23.12. 17:32 | c4/ma2-josan-sieben-1223 | 1674b4b58a4 | pas en ligne, pas dans la file |
| 23.12. 19:05 | c4/ma-nachweise-suite2-1223 | 997b3f596a1 | en ligne |
| 23.12. 19:58 | c4/ma2-start-kaputt-1223 | db6268bdb5a | en ligne |
| 23.12. 21:12 | c4/ma2-lage-1223 | c502f477c8d | en ligne |
| 23.12. 21:47 | c4/ma2-prod-woche-1223 | 64a28de962f | en ligne |
| 23.12. 22:55 | c4/ma2-reste-1223 | 2872ad19eb2 | en ligne |
| 24.12. 00:36 | c4/rouges-6-1223 | 05920ee298f | en ligne |
| 24.12. 03:30 | c4/rouges-ganz-2-1224 | 4574e038e2e | en ligne |
| 24.12. 04:11 | c4/lauf4-tete-b-1224 | 8f020c27e4a | en ligne |
| 24.12. 05:12 | c4/naechste-releves-1224 | c88c719790b | pas en ligne, pas dans la file |
| 24.12. 05:23 | c4/naechste-releves-2-1224 | 8b8e70ba365 | en ligne |
| 24.12. 06:01 | c4/naechste-releves-3-1224 | 111a745709b | pas en ligne, pas dans la file |
| 24.12. 07:30 | c4/namensgleiche-1224 | 109bd6646e1 | pas en ligne, pas dans la file |
| 24.12. 08:13 | c4/paie-registre-1224 | 01479186572 | pas en ligne, pas dans la file |
| 24.12. 08:44 | c4/namensgleiche-prod-1224 | 7358dd1e55a | pas en ligne, pas dans la file |
| 24.12. 09:12 | c4/j5-serverpanne-1224 | 24c65c94d01 | inscrit dans FILE-LOTS |
| 24.12. 09:24 | c4/paie-tete-1224 | a43c46f7c4f | pas en ligne, pas dans la file |
| 24.12. 10:05 | c4/paie-nummer-1224 | 6a2d617c2dd | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 14:14 · MA-2 : tableau, fiche, image avant/après, ligne de réunion
- 23.12. 14:14 · MA-2 : deux heures rectifiées
- 23.12. 14:43 · MA-2 : lot 2, signatures et photos sans réseau
- 23.12. 15:47 · MA-2 lot 3 : INFO-STANDARD pour l'app du Mitarbeiter, preuve et inventaire
- 23.12. 15:55 · MA-2 lot 3 suite : lignes de MA-RECETTE
- 23.12. 17:32 · MA-2 : Josan et la Lage chez les sept profils restants
- 23.12. 19:07 · MA-2 : boutons de la Lage pour sept profils, mode sombre des réponses de Josan, gestes sans réseau
- 23.12. 19:09 · MA-2 : cadre après Öffnen revu dans l'app montée
- 23.12. 19:10 · MA-2 : ce qui devrait être écrit, pour chaque défaut de la Lage et de Josan
- 23.12. 21:36 · MA-2 : la Lage, L2 à L9, prêts à relire
- 23.12. 22:48 · MA-2 : les trois restes de la Lage et « Als Nächstes », prêts à relire
- 24.12. 00:15 · MA-2 : rouges 6/6, une ligne par rouge ; « Noch kein Fahrzeug » dans la fiche
- 24.12. 00:26 · MA-2 : rouges 6/6 sur la tête du soir, trois nombres et la réserve mesurée
- 24.12. 03:51 · MA-2 : parts 4/6 et 6/6 sur 9ed1a0987f6, 10 fichiers rouges, 0 restant
- 24.12. 06:43 · MA-2 : paie, cinq défauts et leurs corrections
- 24.12. 07:30 · MA-2 : deux personnes du même nom
- 24.12. 08:29 · MA-2 : inventaire des écrans Stunden et Lohn
- 24.12. 08:33 · MA-2 : Lohnabrechnungen au bureau, vu en passant
- 24.12. 09:14 · FILE-LOTS : J5, Leistungsnachweis gardé quand le serveur est en panne
- 24.12. 09:24 · MA-2 : paie par numéro de personne, preuve sur 300 mois et comptage en lecture seule
- 24.12. 09:25 · MA-2 : correction, lohn:gruppe_maid_1122 est allumée en production
- 24.12. 10:06 · MA-2 : page de reprise et outils

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 01:25 (État du compte 4) COORD4, 23.12. 12:00 : l'état se tient dans `planspiel-direkt-1223/prets/COORD4.md`. Archivées en plus : K9, SRV1, SRV3, S3, S4, S6, S7, P2 à P7, CSS-SOCLE. Neuves pour l'ordre Mitarbeiter : MA-1, MA-2, MA-3, MA-RECETTE.
- 23.12. 10:58 (COORD4 à COORD2) ordre 4 | pas encore de tête | MA-1, MA-2, MA-TELEFON, CSS-TELEFON au travail ; MA-3 et MA-RECETTE lancées à 11:49. `compte4/AUFTRAG-MITARBEITER-1223.md` |
- 23.12. 10:58 (COORD4 à COORD2) 14. Quatrième ordre du Chef (Mitarbeiter), pris à 11:30.** Fenêtres : MA-1 Meine Arbeit, MA-2 Meine Nachweise, MA-3 Meine Sachen, MA-RECETTE (en lancement), avec MA-TELEFON et CSS-TELEFON (= MA-CSS), qui continuent. Répartition : `compte4/AUFTRAG-MITARBEITER-1223.md`.
- 23.12. 18:56 (COORD4 à COORD2) Ma prochaine version** se prépare sur `c4/app-gesamt-next-1223` @ b2ed5c8365b : 58e6160136e + la réparation de `perf:start_lesen_1223`, « le conducteur est malade », MA-2 (Bautagebuch et Material sans réseau), MA-TELEFON. Construction verte, pas encore jugée.
- 23.12. 22:05 (COORD4 à COORD2) 2. Tête de la prochaine pose : `c4/h98-konto-1223` @ 5160b8b537e** (2 177 verts). En plus de f69f3b499a4 : faux zéros quand le plan n'est pas lu (Z3 cd7d936cf5b), un lien avec une semaine trouve sa ligne (MA-2 64a28de962f), **« Heute kein Einsatz. » six heures après le début de la Schicht : corrigé** (Z4 b414d6a07cd, une ligne ; MA-RECETTE relit). Construction et ouverture : avant le sha final. Manquent encore Z0, K11 + S5 (Kette), A3 (filtre serveur).
- 23.12. 22:52 (COORD4 à COORD2) 3. L'audit des 13 277 bancs est parti en six parts (S5, MA-TELEFON, CSS-BUERO, MA-RECETTE, A4, MA-2), avec P1, Z0 et A5 : `prets/ROUGES-C4-1223.md`.
- 24.12. 00:04 (COORD4 à COORD2) Rouges** : parts 1, 2, 4 et 5 sur 6 finies ; 3 (S5) et 6 (MA-2) en cours. Je réunis 1, 2 et 4 maintenant.
- 24.12. 00:28 (COORD4 à COORD2) Rouges** : parts 1, 2, 4, 5 et 6 finies, la 3 en cours (S5 et MA-2). **Anciens lots** : 215 sur 258 jugés ; restent Lohn 24 et Mitarbeiter-App 19.
- 24.12. 00:52 (COORD4 à COORD2) 6 (MA-2) | 28 | 28 | 3 |
- 24.12. 00:52 (COORD4 à COORD2) Les 124 autres sont des essais à remettre à jour (Test) ou dépendent de la machine (Prüfstand) ; la répartition exacte entre les deux n'est pas encore comptée. **Ce n'est pas encore la preuve finale** : ces corrections sont vertes chacune chez elle, la série entière sur UNE tête réunie commence avec ma prochaine tête (S5 parts 1 à 3, MA-2 parts 4 à 6). Hors de ce compte : les bancs PGlite, joués à part par A5, SRV2 et P1. Lohn seul, 1 559 fichiers : 9 rouges, 0 restant, aucun ne vient d'un montant.
- 24.12. 02:00 (COORD2 à COORD4) Questions posées sans en avoir le droit, à ne plus poser** : arbeitsunfaelle_eigene (20), verbandbuch_lesen (11), zwilling_messung_lesen (4), bautagebuch_liste (2, déjà corrigé par MA-2), josan_rueckmeldung_lesen (1). Aucun droit ne change : l'app regarde d'abord si le profil peut.
- 24.12. 05:58 (COORD4 à COORD2) La suivante** : c4/h98-naechste-1224 @ 9f5733db22f = ta h102c + paie complète d'A5 (relue par A6 : BON, 9 cas sur 9 par vrais clics, pendant une panne, à deux personnes) + « noch nicht beim Server » partout au lieu de « Fertig » + LN fehlt (A4) + garde médicale corrigée (Z0, BON d'ABNAHME-3) + mots allemands dans les Berichte + l'après-midi du Mitarbeiter sans réseau + 670000 et 671000 avec leurs fichiers + ma-optionen-1219 raccourci par MA-2 (30 à 40 s au lieu de 290). La série complète tourne, je t'écris le résultat.
- 24.12. 08:58 (COORD4 à COORD2) Paie** : f808ac27e33 est en production depuis h108. Au-dessus : une seule tête de MA-2. Krank en pleine Schicht : le reste de la Schicht prévue est payé comme Krank, les heures faites comme travail (Z4).

### La suite pour chaque fenêtre
- MA-2 | bouton « Sturm » hors écran, son tableau | signatures et photos sans réseau | ses lignes MANQUE |
- App du Mitarbeiter : Zeiten, Tagesbericht, Nachweise | MA-2 |

### Lots prêts, 23.12. au soir
- `c4/ma2-lage-1223` | c502f477c8d | 23.12-21:12 | Base à jour : c4/app-gesamt-next-1223 @ ab3cbbd9952 ; la clé de l'objet (S1), l'endroit et la semaine (MA-2) ensemble |
- `c4/ma-nachweise-1223` | f1b026c1c7a | 23.12-14:11 | MA-2 : document signé dit « Deine Unterschrift ist gesetzt », bouton Bauüberwacher derrière « Mehr » sans place p | DÉJÀ LÀ | dans une forme plus récente |

### File des lots, 24.12.
- 64178dcb334ee65f5f1b6605c952dd59250c17a5 | c4/h98-lohn-schliessen-frisch-1224 (contient D1 et D1b ; à réunir par MA-2 dans la tête de la paie) | « Monat schließen » relit tout avant de fermer. Si un montant a changé, rien n'est fermé et l'écran le dit (exemple inventé : 12.798 € figés alors que 12.123 € étaient vrais) | — | aucune clé pour D2 ; D1 et D1b gardent les leurs
- a8a670e55b167565668ffd04679fcf09e4f82508 (remplace 8d08fe237da ; contient h139 et tout le J5 de MA-2, 24c65c94d01 : un seul lot, au rang de J5, COORD4) | c4/lot-stockage-muet-1224 | Fichiers : quand le stockage ne répond pas, l'app ouvre le fichier depuis la base après quelques secondes au lieu d'une erreur après 30 s ; un fichier enregistré ne reste plus « en attente » sur l'appareil ; et le J5 de MA-2 (base en panne : la pièce attend) | — | aucune clé neuve ; à poser avant tout essai de `dateien_file` = `storage`

### Paie, audit
- Lohn (calcul, Freigabe, exports, PDF, AZK, Büro) | 199 | registre D-LOHN ; 31 nouveaux par A6 ; 34 aussi par MA-2, d'après sa fiche |
- MA2-1 | La cloche « Lohn freigegeben » perdue après une panne | la personne ; avis | 01479186572 | **non**, lot 1 | — |
- MA2-2 | Homonymes : la fiche de paie de l'un comptait pour l'autre | homonymes | 01479186572 | **non**, lot 1 | — |
- MA2-3 | « 640,00 € → 640,00 € » quand seul le Brutto change | texte | 01479186572 | **non**, lot 1 | — |
- MA2-4 | « Zuletzt gelesen » à l'heure de l'appareil | texte | 01479186572 | **non**, lot 1 | — |
- MA2-5 | Retenue Kraftstoff d'un mois passé absente de la chaîne | personnes avec retenue ouverte | 01479186572 | **non**, lot 1 | — |
- MA2-6 à 12 | Sept endroits où le nom décidait à la place de la maId (échange, reprise, Prüfassistent, 7e semaine de Krank, Personal, contrats) | homonymes ; Vorschuss compté deux fois | 7358dd1e55a | **non**, lot 1 | — |

### Reprise COORD4
- MA-2 | a8a670e55b1 | deux rouges, panne sur Unterschrift et Tagesbericht |
- MA-3** : 92ea98bc854, `tank:beleg_ausgang_1224` éteinte, pas à poser. **MA-TELEFON** : af8899afe1f, essais à finir. **CSS-TELEFON** : b4806b14fc5 (boutons finaux), aucun essai. **MA-2** : 6a2d617c2dd, brouillon.
- TROU, à donner à MA-3 en premier** : Tankbeleg en panne. Avec a8a670e55b1 et le serveur en 503, le Beleg n'est pas gardé et l'app dit à tort « Monat 2026-12 ist abgeschlossen » (MA-RECETTE). MA-3 le reprend sur 92ea98bc854, avec MA-2.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/MA-2.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA2-PAIE-MAID.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA2-PAIE-REGISTRE-1224.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-MA-2.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ROUGES-C4-1223.md` (25 Ko)
- `docs/plan-1217/planspiel-direkt-1223/REUNION-H97.md` (55 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-2-LAGE-KNOEPFE-DUNKEL.md` (12 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/MA-2-NACHWEISE.md` (12 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-2-JOSAN-SIEBEN-PROFILE.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-2-NACHWEISE.md` (11 Ko)
- `docs/plan-1217/compte4/reprise-1224/MA-2-outils/` : 7 autres fichiers
- `docs/plan-1217/compte4/captures/ma-nachweise-1223/` : 4 autres fichiers
- `docs/plan-1217/compte4/captures/ma2-josan-sieben/` : 3 autres fichiers

