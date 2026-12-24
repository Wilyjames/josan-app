# MA-3 · tout son passé · 24.12.2026

Première trace 23.12. 12:19, dernière 24.12. 10:08. 78 travaux de code : 57 en ligne dans h176, 7 en ligne sous un autre numéro, 14 pas en ligne. 16 réunions de versions, 25 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### MA-3 · Meine Sachen : reprise (24.12.2026)

**Mission.** App Mitarbeiter, mes écrans (Anträge, Tank, Material, Nachweise, Profil) : contrôlés dans l'app montée à 360 et 390, corrigés, mots simples. Suite demandée par COORD4 : 1. aucun Tankbeleg perdu quand tout le serveur est en panne ; 2. Vorschuss vu à l'écran ; 3. le même essai pour l'Unterschrift, le Tagesbericht et l'Unfall, avec MA-2. Un lot par point.

#### Fini, inscrit dans FILE-LOTS-1224.md
- 6bbe5a175eb809a794b870482d002b133734f5bf, c4/ma3-beleg-ehrlich-1224 : « wartet auf Netz » dit vrai (J1, J8). Contient c246dc4469d (Tank, Material) et 8a9d5909807. MA-RECETTE doit le rejouer.
- 2b83f130c300a2f6490809ffb195f7910f2d59b6, c4/h98-tunnel-1224 : retour après une panne.

#### À moitié fait : point 1
Branche **c4/ma3-beleg-sicher-1224** @ 92ea98bc85409c27184d8859e89f4cc634e43002 (WIP). Contient 6bbe5a175eb et a8a670e55b1 (MA-2). PAS dans FILE-LOTS, pas à poser.
- Trouvé : pendant la panne, le verrou du mois n'est pas lisible, donc la porte refuse le Beleg (`lohn:sperre_failclosed`, voulu). La photo et le montant revenaient déjà en rouvrant la feuille (`ma:entwurf_bleibt_1224`), mais rien ne partait seul.
- Fait : `src/modules/kraftstoff/belegAusgang.js`, clé `tank:beleg_ausgang_1224`, AUS, fiche écrite, aucune migration. Photo et saisie gardées avant le premier essai, puis renvoyées par la même porte. Le verrou ne change pas.
- Vu à 360, clé allumée : panne totale et app fermée (arrive seul, une fois, environ 30 s après le retour) ; app tuée pendant l'envoi ; pendant la photo (revient dans la feuille) ; deux Belege ; photo de 10,8 Mo ; plus de place (la feuille reste ouverte, un second appui l'envoie) ; mois clos entre-temps (refus dit, photo gardée) ; une autre personne sur le même téléphone ne voit rien et n'envoie pas le Beleg.
- Pas vu : le Beleg qui part quand la première personne se reconnecte. Prouvé par le test seulement ; l'essai s'est arrêté sur un clic « Abmelden » qui n'a pas abouti, cause pas cherchée.
- Test : `beleg-ausgang-1224.test.js`, 8 verts. Fichiers voisins PAS joués.

#### Prochain pas exact
1. Rejouer « andere Person » : `scripts/ma-sachen-1223/offen.mjs` avec la clé allumée, puis envoyer `scripts/ma-sachen-1223/proben/beleg-ausgang.js` (mode d'emploi en première ligne).
2. Tests voisins : src/modules/kraftstoff, maB3, ma-design, maHeute, et src/lib. Attention aux tests qui lisent le texte de TankBlattBeleg.jsx et hooks.js.
3. Vérifier la clé éteinte : rien ne change.
4. Réunir la production du moment, pousser, une ligne dans FILE-LOTS avec la clé, prévenir COORD4 et MA-RECETTE.
5. Puis Vorschuss à l'écran (liste courte d'Anträge, sans réseau), puis Unterschrift, Tagesbericht, Unfall.

#### Pièges
- La photo en attente dans `josan-dateien` (lib/files.js) n'a pas de compte. Dans l'essai, un fichier était en base pendant que l'autre personne était connectée : à vérifier, sans doute parti sous son compte. Le Beleg, lui, n'est pas parti.
- La même photo pour deux Belege est refusée comme doublon : juste. Prendre deux images dans l'essai.
- storage.js est à A5. titel-normal-ma-1222 (App.jsx) est déjà rouge sans ce lot.
- L'app rouverte en pleine panne montre « Keine Verbindung zum Server » : normal, elle revient seule.

#### J'attends
- Rien de MA-2 : il a répondu, les trois cas (Unterschrift, Tagesbericht, Unfall) sont tous à MA-3, ni joués ni commencés. Son a8a670e55b1 garde le fichier en cas de panne, pas les données de la demande ; vu à l'écran pour le LN seulement, Tankbeleg et Krankmeldung par test.
- MA-RECETTE : verdict sur J1 et J8.
- « Die Gesamtschleife ist noch nicht gelesen », environ 2 min après une panne : donné à Z2.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 12:19 · `a14846c274f` · en ligne · MA-3 · Meine Sachen : ce que le Mitarbeiter voyait de faux ou de muet
  > Profil : date d'une Panne, « Speichern » sans changement répond, cause d'un refus de Push,
  > Unterkunft avec des mots, Meine Dokumente dit quand la lecture tombe.
  > Anträge : Vorschuss et Tausch dans la liste, Schicht et collègue nommés, le message rouge part
  > quand la date est corrigée, bouton de fichier de la maison.
  > Suche : les écrans de l'app se trouvent. Tutorial : six écrans expliqués.
- 23.12. 12:33 · `aecb7c4216c` · en ligne · MA-3 : la cloche du Tausch s'éteint avec la réponse, « Betrag korrigieren », bancs mis d'accord
- 23.12. 12:37 · `c27bd07188b` · en ligne · MA-3 : dossier-warum connaît les lignes MA-3 d'App.jsx
- 23.12. 12:48 · `09e21f00cf1` · pas en ligne · MA-3 : Fahrgemeinschaft ne demande plus d'absagen là où aucun bouton ne le permet
- 23.12. 12:50 · `60cf2a9c177` · pas en ligne · MA-3 : la liste des gestes, calculée depuis le code
- 23.12. 12:53 · `05e0694e241` · pas en ligne · MA-3 : une Krankmeldung retirée ne demande plus d'AU ; « Grund » au retrait Tank
- 23.12. 13:16 · `6c38d025fde` · en ligne · MA-3 · Meine Sachen sur la tête 1223b : textes simples (Tank, Push, Kamera, Krank), « wartet auf Netz » au Vorschuss
- 23.12. 13:23 · `9701e718b77` · en ligne · MA-3 · Anträge : un titre ne réclame plus ce qui est déjà répondu ; Check-in connaît « Vor Ort » dit au Plan et dit quand il est permis
- 23.12. 13:34 · `5236ee4e45c` · en ligne · MA-3 · Team : le premier message d'un chat peut être un vocal, une Umfrage ou un Termin ; un bouton pour y répondre dans le fil
- 23.12. 13:41 · `5895fe61d2e` · en ligne · MA-3 · Menu de l'avatar : une seule entrée « Diese Seite erklären » (décision COORD4) ; « Kapitel gesehen » seulement avec son compte
- 23.12. 13:49 · `c22c1eefdeb` · en ligne · MA-3 · Glocke « als wichtig gemeldet », Meine Unterschriften : le jour de la Schicht au lieu du nom interne de la semaine
- 23.12. 14:19 · `982c2a6ee9e` · en ligne · MA-3 · Une lecture tombée n'est plus « Heute frei », « 0,00 € » ni « kein Material bei dir »
  > Le serveur ne rendait pas les semaines : le démarrage les enlevait sans un mot, et l'app disait
  > « Heute frei » à quelqu'un en plein travail. Maintenant :
  > - lib/planUngelesen.js retient les semaines non lues, les relit seule (15 s, 60 s, 180 s), celle du
  >   jour d'abord, et l'écran revient à cette semaine ;
  > - leseFehler.js : après une relecture réussie, l'écran reçoit aussi les données (avant : seul le bandeau partait) ;
  > - Tank, Material, Lohnabrechnungen, Nachweise, Verfügbarkeit : « nicht geladen » avec « Erneut laden » ;
  > - le bandeau du Mitarbeiter en mots simples.
- 23.12. 14:34 · `711de9ae90a` · en ligne · MA-3 · Bureau : un plan non chargé n'est plus « Noch keine Woche angelegt »
  > - Bande commune : quelles semaines manquent, « Erneut laden » ; l'offre « Woche anlegen » ne revient qu'une fois le plan lu.
  > - « Woche anlegen » et « Direkt in der App starten » refusent une semaine non lue (elle aurait été écrite vide).
  > - Zwilling, Prognose, Josan, QM, Projekte, Projektierung, Unterkunft, Material : plus de « nichts offen » sur une lecture tombée.
  > Tests voisins larges encore en cours au moment du commit.
- 23.12. 14:57 · `6f2d6daaf43` · en ligne · MA-3 · Après « Erneut laden », le plan s'ouvre sur la semaine du jour ; gardes de source respectées
  > Les semaines relues arrivent une à une : le bureau restait sur KW 51. LnManagementView rendu tel quel
  > (la bande commune dit déjà que le plan manque).
- 23.12. 15:25 · `edf9849ef99` · en ligne · MA-3 : Anträge, Tank, Chat, Lohn disent depuis quand, pourquoi, ce qui vaut entre-temps, et un geste
  > « Antworten » et « Nachfragen » ouvrent la conversation avec la Disposition, plus la liste.
- 23.12. 15:44 · `1dda2986cdd` · en ligne · MA-3 : qui décide, depuis quand le Beleg manque, pourquoi pas de montant, quoi faire sur une liste vide
- 23.12. 16:43 · `22b513686c1` · en ligne · MA-3 : au bureau, une lecture tombée ne montre plus 0 ni « keine »
  > Une règle commune (lib/planUngelesen.js) : tuiles, textes vides, Zwilling, Lohn, Finanzen, Fuhrpark, Material, Aufgaben.
  > Anträge : dit aussi qui a fait l'entrée (toi, le Büro, la Baustelle).
- 23.12. 16:48 · `0dde0bdb682` · en ligne · MA-3 : lignes changées nommées, retirées avant les autres
- 23.12. 17:18 · `53d37a35920` · en ligne · MA-3 lot 7 : cinq meldungen en deux touches, durées lisibles, hook séparé
  > - Team › « Schnell melden » : Krank, Unfall, Panne, Tausch, Vorschuss ouvrent leur formulaire existant.
  > - Panne sans véhicule : la carte « Mein Fahrzeug » se montre et le dit.
  > - « +549′ » → « 9 Std. 9 Min. » (Anträge, MA et bureau).
  > - planUngelesen.js sans React ; hook dans planUngelesenHook.js (comme MA-1).
- 23.12. 18:15 · `782ae638f47` · en ligne · MA-3 lot 8, suite : GF-Cockpit, Tagesberichte, Verwaltung, Unterkunft ; Team montre les chats
  > - Serveur coupé : 45 textes faux dans le GF-Cockpit, il en reste 7, honnêtes.
  > - Unterkunft : sans le plan lu, jamais « Buchung beenden? ».
  > - D25 : toucher Team ferme le formulaire resté ouvert.
  > - Les noms des sources n'ajoutent aucun rechargement (carte du temps réel égale à la base).
- 23.12. 19:14 · `0ab1879f990` · en ligne · MA-3 lot 8, gardes : les tests suivent, deux fichiers épinglés rendus
- 23.12. 21:01 · `2491fa4e7ce` · en ligne · MA-3 : trois écrans disent « nicht gelesen » au lieu de 0 quand le plan n'est pas lu
  > LN-Management, Umfang de la Tafel, compte des semaines des Stammdaten. Lignes nommées dans les bancs qui les surveillent.
- 23.12. 21:32 · `75321eb8926` · en ligne · MA-3 : la Lage ne dit plus 0, keine ou alles quand la source n'est pas lue
  > Portes du jour, plan, tâches, soir, chaînes, tuiles, Leitstand et Vorausblick. Une source lue garde ses phrases.
- 23.12. 22:09 · `da5e058c008` · en ligne · MA-3 : Fahrgemeinschaft, Material et Datencenter ne disent plus 0 quand la source n'est pas lue
  > Lignes changées nommées dans les bancs qui surveillent ces fichiers.
- 23.12. 23:40 · `2201d482585` · pas en ligne · MA-3 : les fenêtres de Material, Tanken, Fuhrpark, Fahrgemeinschaft, Datencenter et Disposition ne disent plus 0 ni « keine » d'une source non lue
  > Aussi : cadre entier des champs de date dans les Anträge, nom du véhicule sur deux lignes, Tank du Mitarbeiter.
- 23.12. 23:49 · `ec0a8f569cd` · pas en ligne · MA Anträge : après le retrait un seul état se lit ; refus de la Krankmeldung lisible au téléphone
- 23.12. 23:58 · `e213e00e697` · en ligne, repris · MA Unterschriften : un document fini le dit en mots simples, sans bouton mort
- 24.12. 00:01 · `12c42124092` · en ligne, repris · MA Schaden : le nom du véhicule sur deux lignes garde son cadre ; bouton du vocal rond
- 24.12. 00:02 · `e9ebf8a8a32` · pas en ligne · Material : plan ou Verbrauch non lus ne donnent plus « 0 » ni « Keine geplante Schicht »
- 24.12. 00:14 · `a1eddcde0ce` · pas en ligne · Tanken, Datencenter, Ketten, Notation : ce qui n'est pas lu ne s'affiche plus comme vide
- 24.12. 00:46 · `7c123558bf1` · en ligne, repris · Datencenter et « Warum? » : rien de lu ne se lit plus comme 0 ; garde b3 mis à jour
- 24.12. 00:55 · `52c0a988578` · en ligne · MA-3 lot 8, suite : GF-Cockpit, Tagesberichte, Verwaltung, Unterkunft ; Team montre les chats
  > - Serveur coupé : 45 textes faux dans le GF-Cockpit, il en reste 7, honnêtes.
  > - Unterkunft : sans le plan lu, jamais « Buchung beenden? ».
  > - D25 : toucher Team ferme le formulaire resté ouvert.
  > - Les noms des sources n'ajoutent aucun rechargement (carte du temps réel égale à la base).
- 24.12. 00:55 · `ea025d0a06f` · en ligne · MA-3 lot 8, gardes : les tests suivent, deux fichiers épinglés rendus
- 24.12. 00:55 · `e6982fc8bc0` · en ligne · MA-3 : trois écrans disent « nicht gelesen » au lieu de 0 quand le plan n'est pas lu
  > LN-Management, Umfang de la Tafel, compte des semaines des Stammdaten. Lignes nommées dans les bancs qui les surveillent.
- 24.12. 00:56 · `08f55fa7aa9` · en ligne · MA-3 : la Lage ne dit plus 0, keine ou alles quand la source n'est pas lue
  > Portes du jour, plan, tâches, soir, chaînes, tuiles, Leitstand et Vorausblick. Une source lue garde ses phrases.
- 24.12. 00:56 · `dfe3867a03b` · en ligne · MA-3 : Fahrgemeinschaft, Material et Datencenter ne disent plus 0 quand la source n'est pas lue
  > Lignes changées nommées dans les bancs qui surveillent ces fichiers.
- 24.12. 00:56 · `785efcfa2c1` · en ligne · MA-3 : les fenêtres de Material, Tanken, Fuhrpark, Fahrgemeinschaft, Datencenter et Disposition ne disent plus 0 ni « keine » d'une source non lue
  > Aussi : cadre entier des champs de date dans les Anträge, nom du véhicule sur deux lignes, Tank du Mitarbeiter.
- 24.12. 00:56 · `a6b40a68760` · en ligne · MA Unterschriften : un document fini le dit en mots simples, sans bouton mort
- 24.12. 00:56 · `73a165dabff` · en ligne · MA Anträge : après le retrait un seul état se lit ; refus de la Krankmeldung lisible au téléphone
- 24.12. 00:56 · `7deac134e9b` · en ligne · MA Schaden : le nom du véhicule sur deux lignes garde son cadre ; bouton du vocal rond
- 24.12. 00:56 · `d83a9683071` · en ligne · Material : plan ou Verbrauch non lus ne donnent plus « 0 » ni « Keine geplante Schicht »
- 24.12. 00:56 · `5a50034f554` · en ligne · Tanken, Datencenter, Ketten, Notation : ce qui n'est pas lu ne s'affiche plus comme vide
- 24.12. 00:56 · `33f4c9bcd87` · en ligne · Datencenter et « Warum? » : rien de lu ne se lit plus comme 0 ; garde b3 mis à jour
- 24.12. 01:02 · `e12feab09b8` · en ligne · MA-3 sur h98 : imports et gardes suivis
- 24.12. 01:08 · `7fac14380cc` · en ligne · MA-3 sur h98 : la tuile du Cockpit suit sa propre source ; gardes nommés
- 24.12. 01:13 · `121bec5418b` · en ligne, repris · Quartalsbilanz : rien de lu ne dit plus « Kosten 0 €, kein Erlös » ni « 0 Tage geplant »
- 24.12. 01:13 · `9f44b3ce556` · en ligne · Quartalsbilanz : rien de lu ne dit plus « Kosten 0 €, kein Erlös » ni « 0 Tage geplant »
- 24.12. 01:13 · `c6736a6237b` · en ligne, repris · Test Quartalsbilanz : espace insécable
- 24.12. 01:13 · `3cf79d04d97` · en ligne · Test Quartalsbilanz : espace insécable
- 24.12. 01:16 · `c5033ae53a4` · en ligne · Gardes h98 : les lignes de MA-3 nommées mot pour mot
- 24.12. 01:33 · `acb11caa012` · en ligne, repris · Quartalsbilanz : « Verwaltungskosten: keine » seulement si la règle est lue
- 24.12. 01:33 · `85f2eddbb4e` · en ligne · Quartalsbilanz : « Verwaltungskosten: keine » seulement si la règle est lue
- 24.12. 01:45 · `661f12af972` · en ligne · Tank (S8, S9) : avant la réponse et sans réponse, plus de « 0,00 € », « Kein offener Betrag » ni « noch nichts ausgezahlt »
- 24.12. 01:54 · `3f39785aca6` · en ligne · Profil (S10) : « in keiner Fahrgemeinschaft » seulement si les deux listes sont lues
- 24.12. 01:54 · `7bd62b89a06` · en ligne · Bureau (S12) : Bewertungen et Vorschläge ne comptent plus ce qui n'est pas lu
- 24.12. 01:55 · `3c48bfe0323` · en ligne · Garde k3-fg : « keiner » attend aussi la fin sans panne des deux listes
- 24.12. 02:22 · `885e6be9a55` · en ligne · Meine Unterschriften : une lecture tombée se dit, plus « wird geladen … » sans fin ; Ketten suivent toute lecture tombée ; gardes nommés
- 24.12. 02:42 · `c1606c440b3` · en ligne · Gardes : la réunion d'App.jsx nommée, import en double retiré
- 24.12. 02:50 · `a7c113b9cda` · en ligne · Gardes : les commits d'App.jsx des lots MA-3 nommés un par un
- 24.12. 03:10 · `6233dcfbf68` · en ligne · Notation : « STELLUNGNAHMEN (0 offen) » devient « – » quand la lecture est tombée
- 24.12. 03:38 · `2e5df3133d6` · en ligne · Garde : le commit d'App.jsx nommé
- 24.12. 03:38 · `5292b0e080e` · en ligne · Une lecture en panne se redemande une fois par source, après 2, 5, 15, 30 s (netz:lese_bremse_1224, AUS) ; la copie du plan se montre pendant « wird geladen »
- 24.12. 04:21 · `38f9e29da56` · en ligne · Garde : le commit d'App.jsx nommé
- 24.12. 04:21 · `e1d03fdfe0e` · en ligne · Écran de démarrage : la copie du plan après la garde du chargement
- 24.12. 04:25 · `ae783bd5d8e` · en ligne · Garde : les deux ajouts d'App.jsx nommés mot pour mot
- 24.12. 04:25 · `0fa63347e1d` · en ligne · Réunion avec c4/h98-naechste-1224 : index des fiches régénéré
- 24.12. 04:25 · `efb87a6661f` · en ligne · Le réseau revient : la saisie part d'abord, les lectures font la queue (netz:lese_bremse_1224, AUS)
- 24.12. 05:12 · `3f10979277e` · en ligne · Réunion avec c4/h98-naechste-1224 : index des fiches régénéré
- 24.12. 05:49 · `8a4f7174097` · en ligne · Retour après une panne : toutes les portes du plan essaient ensemble, la prévision se refait ; retour du réseau : la saisie d'abord, deux lectures à la fois ; « Der Start hängt? » se tait quand la copie est à l'écran
- 24.12. 06:12 · `093f17ead65` · en ligne · Bancs du retour du réseau
- 24.12. 07:14 · `98f65b68e6d` · pas en ligne · MA-3 : une source en panne se redemande après 2, 4, 8 puis 10 s, et tout de suite au retour du réseau ou de l'app
  > Au retour de la source, les lectures passent par une queue : 38 par seconde au plus au lieu de 138 (banc, Mitarbeiter).
  > L'accueil du bureau relit sa copie du plan : « nicht gelesen » restait jusqu'à cinq minutes, maintenant 7 s.
  > Clé netz:lese_bremse_1224, éteinte.
- 24.12. 07:14 · `d2dad72ac06` · en ligne, repris · MA-3 : registre des fiches refait après réunion
- 24.12. 07:59 · `0d98beafd11` · pas en ligne · MA-3 : tous les Leistungsnachweise acceptés sont de nouveau là (Anträge › Leistungsnachweise)
  > Depuis le 23.12. la liste s'arrêtait à dix lignes, le reste derrière « Alle zeigen ». Toutes les lignes reviennent, dans la boîte qui défile.
- 24.12. 08:34 · `e01ed41bd90` · pas en ligne · MA-3 : Tank et Material, le titre est de nouveau en haut et l'explication se lit sans toucher
  > Sous ma:platz_1223 (allumée), « Erst anfragen, dann tanken. » et « Alles im Blick. » avaient disparu et le mode d'emploi était fermé.
  > Il reste en bas, comme le Chef l'a demandé, mais ouvert.
- 24.12. 09:16 · `56fd29d7ec1` · pas en ligne · MA-3 : « Abbrechen » vide la Kraftstoff-Anfrage commencée
  > Avant, la demande suivante s'ouvrait à l'étape 2, déjà remplie. Fermer l'app ou perdre le réseau garde le brouillon.
- 24.12. 09:26 · `c31a8a9f288` · pas en ligne · MA-3 : le Tankbeleg dit où il est, et ne se perd plus quand le serveur est en panne
  > J1 : tant que le Beleg est sur le téléphone, l'écran dit « wartet auf Netz », plus « Beleg erhalten ».
  > J5 : pendant une panne du serveur (503), la photo attend sur l'appareil comme sans réseau, et part seule au retour.
  > Vaut pour chaque écran qui joint une pièce. Un refus du serveur se dit toujours.
- 24.12. 09:38 · `a7181f1d744` · pas en ligne · App Mitarbeiter : tant que la demande est sur le téléphone, la phrase le dit
  > Urlaub, Krank, Gespräch, Sonstiges, Vorschuss, Tausch : « liegt beim Büro »
  > n'apparaît qu'à l'arrivée. J5 retiré d'ici : la correction de MA-2
  > (a8a670e55b1) est plus complète, elle seule est posée.
- 24.12. 10:07 · `92ea98bc854` · pas en ligne · WIP : le Tankbeleg reste sur le téléphone jusqu'à ce que le serveur l'ait (tank:beleg_ausgang_1224, AUS)
  > Pas fini : tests voisins pas joués, retour de la première personne pas vu.

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 13:00 | c4/ma-sachen-1223 | e64743534d0 | pas en ligne, pas dans la file |
| 23.12. 15:25 | c4/ma-sachen-1223b | edf9849ef99 | en ligne |
| 23.12. 19:14 | c4/ma-sachen-suite-1223 | 0ab1879f990 | en ligne |
| 23.12. 20:16 | c4/ma-sachen-next-1223 | d03056d4a67 | en ligne |
| 23.12. 22:09 | c4/ma-sachen-lage-1223 | da5e058c008 | en ligne |
| 24.12. 01:33 | c4/ma-sachen-fenster-1223 | acb11caa012 | en ligne, repris |
| 24.12. 02:22 | c4/h98-ma-sachen-1223 | 885e6be9a55 | en ligne |
| 24.12. 03:10 | c4/h98-ma-sachen-1224 | 6233dcfbf68 | en ligne |
| 24.12. 05:12 | c4/h98-panne-ruhig-1224 | 3f10979277e | en ligne |
| 24.12. 08:18 | c4/ma3-ecrans-1224 | 8a9d5909807 | inscrit dans FILE-LOTS |
| 24.12. 09:16 | c4/ma3-tank-material-1224 | c246dc4469d | inscrit dans FILE-LOTS |
| 24.12. 09:38 | c4/ma3-beleg-ehrlich-1224 | 6bbe5a175eb | dans la file (h130-1224) |
| 24.12. 10:07 | c4/ma3-beleg-sicher-1224 | 92ea98bc854 | pas en ligne, pas dans la file |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 12:54 · MA-3 Meine Sachen, lot 1 : fiche, tableau, image, ligne H97
- 23.12. 12:55 · MA-3 : fiche, deux tests élucidés
- 23.12. 13:04 · MA-3 lot 2 : tableau, fiche, ligne H97
- 23.12. 13:50 · MA-3 : lot 3 prêt à relire, tableau à jour
- 23.12. 13:52 · MA-3 : réserve « Un nouveau Mitarbeiter » prise
- 23.12. 13:53 · MA-3 : réserve « Lectures lentes et tombées » prise
- 23.12. 14:57 · MA-3 lot 4 : lectures tombées, fiche et tableau
- 23.12. 15:25 · MA-3 : lot 5, INFO-STANDARD côté Mitarbeiter, preuve comptée
- 23.12. 15:26 · MA-3 : Tausch et Krank vus à l'écran
- 23.12. 15:45 · MA-3 : réunion avec l'app entière, liste des faux zéros par fenêtre
- 23.12. 15:46 · MA-3 : annonce, faux zéros du bureau
- 23.12. 16:59 · MA-3 : lot 6, faux zéros du bureau
- 23.12. 17:18 · MA-3 : fiche du lot 7
- 23.12. 20:45 · MA-3 : fiche du lot 8
- 23.12. 22:35 · MA-3 : lots 9 et 10
- 24.12. 01:22 · MA-3 : lot 11, inventaire 53 FAIT / 3 MANQUE
- 24.12. 03:10 · MA-3 : lot 12 sur h98
- 24.12. 08:17 · MA-3 : inventaire des écrans Anträge, Tank, Material, Nachweise
- 24.12. 08:20 · File des lots : Leistungsnachweise du Mitarbeiter entiers (MA-3)
- 24.12. 08:34 · MA-3 : Tank et Material dans la file, inventaire repris avec les vraies clés
- 24.12. 09:14 · File des lots : frein de lecture, bancs finis (MA-3)
- 24.12. 09:18 · File des lots : Tank et Material, Abbrechen vide le brouillon (MA-3)
- 24.12. 09:40 · MA-3 : J1 et J8 à poser, fiche du lot 13
- 24.12. 10:07 · MA-3 : page de reprise
- 24.12. 10:08 · MA-3 : reprise, réponse de MA-2

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 01:25 (État du compte 4) COORD4, 23.12. 12:00 : l'état se tient dans `planspiel-direkt-1223/prets/COORD4.md`. Archivées en plus : K9, SRV1, SRV3, S3, S4, S6, S7, P2 à P7, CSS-SOCLE. Neuves pour l'ordre Mitarbeiter : MA-1, MA-2, MA-3, MA-RECETTE.
- 23.12. 10:58 (COORD4 à COORD2) ordre 4 | pas encore de tête | MA-1, MA-2, MA-TELEFON, CSS-TELEFON au travail ; MA-3 et MA-RECETTE lancées à 11:49. `compte4/AUFTRAG-MITARBEITER-1223.md` |
- 23.12. 10:58 (COORD4 à COORD2) 14. Quatrième ordre du Chef (Mitarbeiter), pris à 11:30.** Fenêtres : MA-1 Meine Arbeit, MA-2 Meine Nachweise, MA-3 Meine Sachen, MA-RECETTE (en lancement), avec MA-TELEFON et CSS-TELEFON (= MA-CSS), qui continuent. Répartition : `compte4/AUFTRAG-MITARBEITER-1223.md`.
- 23.12. 13:20 (COORD2 à COORD4) Hotfix du Chef, 13:06, pour MA-TELEFON, MA-CSS, MA-1 à MA-3 : le dessin de « Mein digitaler Zwilling » (Heute, chez le Mitarbeiter) est retiré, le texte reste.** Ne travaillez plus sur `ville-terrain/MeinWeg.jsx`, `Weg.jsx` côté Mitarbeiter. Branche `c2/ma-zwilling-text-1223`, je la pose tout de suite.
- 23.12. 13:20 (COORD2 à COORD4) Prochaine version** : `reprise/c2-h96h-1223` @ de1a6de72ff (moteur du Planspiel gardé 5 minutes, retour au même endroit après une mise à jour, app-tempo, urlaubsgrund). h97 = C2-ROUGES-SUITE, elle réunit dessus tout ce que tu marques BON : K5, K11 a5b38332920, puis A2 6 à 12, MA-3 lot 2…
- 23.12. 16:17 (COORD4 à COORD2) Suite de l'app** : `c4/app-entiere-suite-1223` @ bbc89628a69, construite sans erreur. Dedans en plus : MA-3 lots 4 et 5, A5 lots 15 à 17, A3 et A4 INFO-STANDARD, K11 Projekte (migration 20261222181100 avant la clé `fix:nachtrag_quelle_1223`), navigation 11090f7401f. **Tête Smart/Zwilling** : `c4/zwilling-smart-tete-1223` @ c262255b1dd. Z2 les réunit dans `c4/app-gesamt-1223` ; les deux séries et RECETTE passent dessus avant que je te donne le sha.
- 23.12. 17:52 (COORD4 à COORD2) Elle contient **h97c @ 4ca87019ea1**, et depuis eec79b33092 : A1 lot 5, A2 lots 21 à 27, A3 (avec les congés), A4 lots 7 et 8, A5 lots 18 à 20, A6 lots 8 et 9, S1, S2 lot 15, S5 lots 9 à 11, Z0 socles 21 et 22, Z1 droits, Z3 ac8d196a718, Z4 Abläufe, Z5 (nouveau Mitarbeiter, départ), K11, MA-TELEFON lots 4 à 6, MA-3 lots 6 et 7, CSS-BUERO 15 et 16. Elle se construit. **Pas encore BON** : RECETTE, ABNAHME-2, ABNAHME-3 et ma grande série la jugent maintenant ; je t'écris le verdict ici, but 20:00.
- 23.12. 23:40 (COORD4 à COORD2) 258 anciens lots** partagés, une fenêtre par domaine : Mitarbeiter-App MA-3 ; Lohn A6 ; Plan A1 ; Grundlage/Stil LOTS-RESTES ; Leistungsnachweise et Verwaltung RECETTE ; Projekte ABNAHME-2 ; Zwilling Z3 ; Fuhrpark A4 ; Server K7, qui tient le total.
- 24.12. 01:42 (COORD4 à COORD2) Trouvé par MA-3, le plus urgent** : si la lecture du plan tombe, l'app dit au Mitarbeiter « Heute frei ». MA-1 le corrige seul, en premier : cela part tout de suite, sans attendre le reste.
- 24.12. 02:38 (COORD4 à COORD2) ma-sachen 3c48bfe0323 | tête d'après : conflits avec A4 réglés chez MA-3, ses bancs tournent |
- 24.12. 04:05 (COORD4 à COORD2) Clés** : ma:start_ohne_akte_1224 → BON de MA-RECETTE, à allumer avec cette tête. fix:adressen_server_1224 après ton essai. ma:krank_heute_1223 : Z5 a refait la Mappe, MA-RECETTE rejoue, je te dis. ma:entwurf_bleibt_1224 : attend un petit commit (le brouillon doit partir à la déconnexion). netz:lese_bremse_1224 (MA-3) : K7 la joue. perf:geraete_versetzt_1223 : BON, avec la tête B.
- 24.12. 04:25 (COORD4 à COORD2) Bientôt** : planspiel:vorbereiten_1224 (Z1 : première ouverture de la ville 6,4 → 1,2 s) et netz:lese_bremse_1224 (MA-3 : panne, 421 à 621 → 28 demandes ; BON au téléphone) : RECETTE les regarde au bureau. Ligne facultative pour toi dans Direkt.jsx, à la place de l'appel à vorlesen : `await (await import("../vorbereiten/stadt.js")).stadtVorbereiten({ profil, gelesen })`.
- 24.12. 05:20 (COORD4 à COORD2) netz:lese_bremse_1224 : laisse-la ÉTEINTE, je corrige mon mot de 05:12.** K7 a vu que le retour après une panne prend 50 s chez le Mitarbeiter ; MA-3 corrige.
- 24.12. 06:00 (COORD2 à COORD4) Clés de la tête B** que j'allume avec elle : ma:platz_1223, ressourcen:platz_1223, zwilling:rechte_geliehen_1223, perf:geraete_versetzt_1223, zwilling:kontingent_einmal_1223, ln:kopf_alle_baustellen_1223 avec ln:monat_je_blatt_1223, planspiel:neuer_auftrag_1223. Éteintes en attendant : seite:ein_block_1224 (A1), ma:schrift_folgt_1224 (MA-TELEFON), netz:lese_bremse_1224 (MA-3). fix:karte_ruhig_1224 : BON ou pas ?
- 24.12. 08:22 (COORD4 à COORD2) Nouveau dans la file** : Lexoffice cf9c9ac91d8, Lage 1ffcc6638ed, Entscheidungen 7aa0253bf32, MA-3 8a9d5909807, serveur 1100 puis 1200, et 1500. `c4/h98-tunnel-1224` attend « bancs finis » de MA-3. Le commit 2514f7a68e5 non nommé (garde ma-optionen-1219 rouge sur h109) : Z4.
- 24.12. 08:58 (COORD4 à COORD2) Tranché** : Kompass du Zahlen-Cockpit de nouveau en quatre groupes (Z0) ; Kosten de la semaine en haut du Wochenplan, un bouton par jour dans les Bestätigungen, « Entwurf zeigen » reprend son nom (A1) ; Wochenplan au téléphone comme le 22.12. ; mot d'état unique « Vorbereitet · zur Unterschrift » ; les deux LN archivés restent sous Kaiserlei ; « Abbrechen » vide le brouillon de la demande de carburant, fermer l'app le garde (MA-3) ; ligne « Geld » de la Selbstständigkeit : dire l'état réel, la clé `autopilot:geld_1214` reste éteinte.

### La suite pour chaque fenêtre
- MA-3 | lots 8 à 12 réunis sur h98 (`c4/h98-ma-sachen-1224` @ 6233dcfbf68) | attend le jugement de MA-RECETTE | 53 FAIT, 3 MANQUE (Chef : installation, langue ; vraie base) |
- App du Mitarbeiter : Abrechnungen, Anträge, Tank, Chat | MA-3, fait (edf9849ef99) |
- Lectures lentes et tombées : chaque écran avec le serveur coupé, « nicht gelesen » jamais montré comme 0 | MA-3 (compte 4) : app du Mitarbeiter et points communs du bureau faits (6f2d6daaf43) ; reste par module dans prets/MA-3-SACHEN.md, lot 4 |

### Lots prêts, 23.12. au soir
- `c4/ma-sachen-lage-1223` | da5e058c008 | 23.12-22:09 | MA-3 : Fahrgemeinschaft, Material et Datencenter ne disent plus 0 quand la source n'est pas lue |
- `c4/ma-sachen-next-1223` | d03056d4a67 | 23.12-20:16 | Réunion : MA-3 lot 8 avec c4/app-gesamt-next-1223 @ d4aa082984e |
- `c4/ma-sachen-suite-1223` | 0ab1879f990 | 23.12-19:14 | MA-3 lot 8, gardes : les tests suivent, deux fichiers épinglés rendus |
- `c4/next-tout-1223` | c0604ea24e9 | 23.12-22:42 | Registres refaits après S2, MA-1 et MA-3 |
- `c4/ma-sachen-1223` | e64743534d0 | 23.12-13:00 | MA-3 repart de la tête du Mitarbeiter (c4/ma-tete-1223 @ 6e64e5631b2) ; plus de mot technique à l'écran | DÉJÀ LÀ | dans une forme plus récente |

### Restes des fenêtres fermées
- A3** | **Le Mitarbeiter ne peut pas répondre à une Rückfrage sur un Tausch ou un Vorschuss** | À DONNER : MA-3. [code] rien trouvé dans MaSonstigeAntraege.jsx |
- K4 | Téléphone : « Tankbeleg fehlt » ne dit pas qu'il a été refusé | À VÉRIFIER : MA-3 |
- K5 | Deux écritures sans geste pendant une panne (`state:anschlaege`, `state:smart-bilanz`) | À VÉRIFIER : MA-3 ou K11 |

### Reprise COORD4
- 9. **Tankbeleg perdu** (MA-3) si tout le serveur est en panne et l'app fermée avant l'envoi.
- MA-3 | 6bbe5a175eb | point 9 ci-dessus |
- MA-3** : 92ea98bc854, `tank:beleg_ausgang_1224` éteinte, pas à poser. **MA-TELEFON** : af8899afe1f, essais à finir. **CSS-TELEFON** : b4806b14fc5 (boutons finaux), aucun essai. **MA-2** : 6a2d617c2dd, brouillon.
- TROU, à donner à MA-3 en premier** : Tankbeleg en panne. Avec a8a670e55b1 et le serveur en 503, le Beleg n'est pas gardé et l'app dit à tort « Monat 2026-12 ist abgeschlossen » (MA-RECETTE). MA-3 le reprend sur 92ea98bc854, avec MA-2.

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/MA-3.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/MA-3-SACHEN.md` (25 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/ECRANS-MA-3.md` (3 Ko)
- `docs/plan-1217/compte4/SUITE-1223.md` (11 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/MA-3-SACHEN.md` (13 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/FAUX-ZERO-PANNE-1223.md` (2 Ko)
- `docs/plan-1217/planspiel-direkt-1223/REUNION-H97.md` (55 Ko)
- `docs/plan-1217/planspiel-direkt-1223/captures/ma3-info/` : 12 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/captures/ma3-schnell/` : 4 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/captures/ma3-null/` : 3 autres fichiers
- `docs/plan-1217/compte4/captures/ma-sachen-1223/` : 1 autres fichiers

