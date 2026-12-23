# C2-UEBUNG : l'exercice complet sur un chantier d'essai (audit 11.6)

Fenêtre C2-JAHRESWECHSEL. **Fait.** Tête à poser : `c2/jahreswechsel-1223` @ 547fee037e4 (contient 3529a75a22f, réunie avec h97c @ 4ca87019ea1). L'exercice a tourné sur la base h97 @ 0fad5020b90, avant cette réunion.

## L'exercice en dix lignes
1. Monde inventé sur le banc (vraie app, base jetable, clés de la production H96) : chantier « Übungsheim Abzweig », client « Kunde Übung », jour J et lendemain, 08:00 à 16:00, deux personnes.
2. 05:00 : l'Anfrage urgente du client arrive. 05:15 : elle devient Projekt.
3. 05:30 : la Schicht est planifiée pour J et J+1, et envoyée à l'équipe. 05:50 : les deux disent oui.
4. 06:10 : une personne annule pour J. 06:20 : l'Einsatzleitung met un Ersatz. 06:30 : il dit oui, la Fahrt est prête.
5. 08:00 : Check-in des deux. 12:00 : milieu de journée, rien à faire ne doit s'afficher à tort.
6. 16:00 : fin. 16:15 : Tagesbericht envoyé. 16:40 : LN signé et déposé. 17:00 : LN accepté.
7. 18:00 : la Rechnung est prête à écrire. 20:00 : rien ne doit rester ouvert pour J.
8. J+1, 05:00 et 08:00 : la personne qui avait annulé pour J est toujours prévue ; rien de J ne revient comme urgent.
9. À chaque heure, deux lectures de la même base : l'app (Chefin, Einsatzleitung, et le téléphone de la personne) et le Planspiel (ville, maison, cas, qui est dran, délai). Même chose dite : oui ou non.
10. Un écart = un défaut : je le corrige, ou je le donne à la fenêtre qui a la partie. Chaque ligne du tableau dit si le geste est cliqué dans l'app ou posé dans la base.

## Heure par heure
Cliqué = dans l'app montée ; posé = écrit dans la base du banc. Les lignes du 12.01. disent ce qui a été vu AVANT correction.

| Heure | Geste | L'app | Le Planspiel | Même chose ? | Images |
|---|---|---|---|---|---|
| 12.01. 05:00 | Anfrage arrivée (posé) | Projektmanager : « Angebot erstellen und Auftrag bestätigen », 12.01. | Ablauf, Schritt 1 von 7, même délai | oui ; aucun des deux ne nomme le chantier (M5) |  |
| 05:15 | Projekt (posé) | Projekt Übungsheim, ouvert | Projekt Übungsheim, vert | oui | [app](bilder-C2-UEBUNG/J-0515-chefin-0.jpg) |
| 05:30 | Schicht planifiée (posé), envoyée | « offen », deux personnes attendues | « Bestätigt: 0 von 2 », Einsatzleitung, 12.01. | oui, sauf « KW 3 » (E1) | [ville](bilder-C2-UEBUNG/J-0530-stadt.jpg) |
| 05:50 | deux Zusagen (cliqué) | bestätigt | « Ja, mit … », la Baustelle est verte | oui | [téléphone](bilder-C2-UEBUNG/J-0550-A.jpg) [ville](bilder-C2-UEBUNG/J-0550-stadt.jpg) |
| 06:10 | « Kann nicht » (cliqué) | téléphone « Absage gemeldet 06:10 » ; trois sonneries à la même personne ; Lage « bestätigt » | cas « Absage gemeldet, noch nicht im Plan », 08:00 ; Schicht et Baustelle vertes | **NON** (E2, E3 corrigés ; M1 à donner) | [téléphone](bilder-C2-UEBUNG/J-0610-B.jpg) [sonnerie](bilder-C2-UEBUNG/J-0610-el-glocke.jpg) [ville](bilder-C2-UEBUNG/J-0610-stadt.jpg) |
| 06:20 | Ersatz (posé) | l'ancien : « nicht mehr für dich eingeplant » ; Lage : 1 unbestätigt | « Bestätigt: 1 von 2 », le cas est parti | oui | [ville](bilder-C2-UEBUNG/J-0620-stadt.jpg) |
| 06:30 | l'Ersatz dit oui (cliqué) | bestätigt | « Ja, mit … » | oui | [téléphone](bilder-C2-UEBUNG/J-0630-E.jpg) |
| 06:45 à 07:14 | Fahrt avec un véhicule au TÜV expiré (posé) | passager : « Fahrt bereit » | Schicht rouge « TÜV abgelaufen », Baustelle « Ja » | **NON** (E4 corrigé ; M2 à donner) | [téléphone](bilder-C2-UEBUNG/J-0710-E.jpg) [ville](bilder-C2-UEBUNG/J-0710-stadt.jpg) |
| 07:16, 07:20 | autre véhicule (posé), « Unterwegs » (cliqué) | Unterwegs 07:20 | véhicule vert | oui |  |
| 07:55 à 08:05 | « Ich bin vor Ort » ×2 (cliqué) | « Vor Ort seit 07:55 » | « Einsatz: kommt noch » | **NON** (E5 corrigé, revu le 13.01.) | [téléphone](bilder-C2-UEBUNG/J-0755-A.jpg) [ville](bilder-C2-UEBUNG/J-0805-stadt.jpg) |
| 12:00 | aucun | la Schicht court | rien de neuf d'ouvert | oui, sauf une phrase au téléphone (M6) | [ville](bilder-C2-UEBUNG/J-1200-stadt.jpg) |
| 16:01 à 16:15 | Feierabend, Ist-Zeiten (cliqué) | « wird geprüft » | « Durchgeführt: 0 von 2 », LN manque | oui | [ville](bilder-C2-UEBUNG/J-1605-stadt.jpg) |
| 16:40 à 16:50 | LN déposé, « ✓ Durchgeführt » ×2 (cliqué) | hochgeladen ✓ ; LN « Zu prüfen » | « eingereicht, noch nicht geprüft », LN-Management | oui | [téléphone](bilder-C2-UEBUNG/J-1640-A.jpg) |
| 17:00 à 17:10 | LN ouvert et accepté (cliqué) | « ✓ geprüft » | vert | oui | [app](bilder-C2-UEBUNG/J-1700-ln3.jpg) [ville](bilder-C2-UEBUNG/J-1705-stadt.jpg) |
| 18:00 | « RE setzen » (cliqué) | Abrechnung : 4 jours prêts, puis 3 | « Für 7 Baustellen-Wochen fehlt die Rechnung » | **NON** (E6 : 7 → 4 ; reste 1 de trop, M3) | [app](bilder-C2-UEBUNG/J-1820-ln.jpg) [ville](bilder-C2-UEBUNG/J-1800-stadt.jpg) |
| 20:00 | aucun | téléphones : Feierabend, Heute frei, prochaine Schicht | rien d'ouvert pour le 12.01., sauf cette facture | **NON**, M3 seul | [téléphone](bilder-C2-UEBUNG/J-2000-B.jpg) [ville](bilder-C2-UEBUNG/J-2000-stadt.jpg) |
| 13.01. 05:00 | aucun | la personne qui avait annulé hier est prévue, bestätigt | pareil | oui | [ville](bilder-C2-UEBUNG/J1-0500-stadt.jpg) |
| 05:10 | « Kann nicht », conductrice (cliqué, app corrigée) | téléphone « Absage gemeldet 05:10 » ; **une** sonnerie | Schicht et Baustelle attendent : « Noch nicht sicher … » | oui | [téléphone](bilder-C2-UEBUNG/J1-0510-A.jpg) [ville](bilder-C2-UEBUNG/J1-0510-stadt.jpg) |
| 07:58 | « Ich kann doch kommen » (cliqué) | l'Absage est retirée | l'Absage restait (vu dans le code et par le test rouge) | **NON** → oui à 08:05 (E7 corrigé) | [téléphone](bilder-C2-UEBUNG/J1-0758-A-doch.jpg) |
| 08:01, 08:05 | « Vor Ort » au Plan, une personne sur deux (cliqué) | Vor Ort 08:01 | « läuft, vor Ort gemeldet: 1 von 2 », Baustelle « Ja, mit … » | oui (E5 et E7 prouvés dans l'app) | [téléphone](bilder-C2-UEBUNG/J1-0801-A-vorort.jpg) [ville](bilder-C2-UEBUNG/J1-0805-stadt.jpg) |

## Corrigé (test rouge d'abord, puis vert)
| N° | Défaut | Correction | Vu dans l'app montée ? |
|---|---|---|---|
| E1 | La ville écrit « KW 3 » le 12.01.2027 (c'est KW 2) : 362 jours faux en 2027 | `seite/direkt-bauen.py`, sur ce bus (08f66d79e18) ; test `seite/abnahme/test-38-kw.mjs` | non : **la page est à reconstruire**, avant le 04.01. |
| E2 | Une Absage sonne trois fois chez la même personne | ab95df3a385 et la migration `20261223144000` (inverse écrite) | oui, 13.01. 05:10 : une sonnerie. Migration jouée sur PGlite, pas en production |
| E3 | Absage annoncée, Schicht et Baustelle vertes | f9a2b346add | oui, 13.01. 05:10 |
| E4 | Schicht rouge (TÜV), Baustelle verte | 7acb0eacd25 | oui, 12.01. 07:14 |
| E5 | « vor Ort » invisible dans la ville, d'abord depuis Heute, puis depuis le Plan et le Sakra | 6e10f1d8ded, 3ddc8056a87 | oui pour le Plan, 13.01. 08:05 ; pour Heute et le Sakra, par test |
| E6 | La ville réclame une facture sans LN accepté, semaine en cours | 6e10f1d8ded | oui : 7 → 4 |
| E7 | « Ich kann doch kommen » n'éteint pas l'Absage dans la ville | ee61358d9da | oui, 13.01. 08:05 |

## À donner (pas corrigé ici)
| N° | Défaut | Preuve | Pour |
|---|---|---|---|
| M1 | La Lage (« Heute im Einsatz ») dit « bestätigt » pendant une Absage annoncée | `src/modules/smart/components/Lage.jsx`, vers l. 232 ; 12.01. 06:10 | S5-LAGE / A6-LEITUNG |
| M2 | Le téléphone du passager dit « Fahrt bereit » avec un véhicule au TÜV expiré | `src/modules/maHeute/maKette.js` ; 12.01. 07:10 | fenêtre MA |
| M3 | Après « RE setzen », le fait `rechnung_fehlt` reste ouvert : il se ferme seulement quand chaque session qui l'a signalé relit. Une session fermée le garde ouvert | `zwilling_fakten_melden` (`melder`, `array_remove`) ; seul melder restant : une session fermée depuis 18:01 | SRV / C2-BLOCKADEN |
| M4 | L'app elle-même compte 7 factures manquantes sans LN accepté (Lage de la Chefin), alors que la règle écrite est « 1 Werktag nach dem akzeptierten LN » | `useC2Quellen.js` l. 128-130, `rechnungOffenListe` | LN / Rechnung |
| M5 | « Angebot erstellen … » ne nomme ni client ni chantier, dans l'app et dans la ville | 12.01. 05:00 | Ablauf |
| M6 | À 12:00 le téléphone dit encore « sonst fällt deine Fahrt … weg », la Fahrt est finie | 12.01. 12:00 | fenêtre MA |
| M7 | « vollständig gelesen » s'affiche avant la dernière vague : 165,5 Std. et 18 cas, puis 233 et 19 | 12.01. 16:50 | Planspiel, wellen |

Mon avis : M3 et M4 d'abord, ils tiennent un rouge faux tous les jours.

## Second passage : la même journée, tout cliqué, lue par sept profils
Tête de branche : **26a4bfb901d**. Profils : Chefin, Einsatzleitung, Projektmanager, Fuhrpark, Lohn, QM, LN. L'Anfrage n'a pas de formulaire dans l'app : l'entrée est « Neues Projekt ».

| Heure | Geste cliqué | L'app | La ville | Même chose ? |
|---|---|---|---|---|
| 12.01. 05:10 | Projektmanager : « Neues Projekt » | Projektmanager et Fuhrpark : « Neuer Auftrag, Baustelle vorbereiten » | seulement « Was folgt » chez le Projektmanager, rien au Fuhrpark | **NON** (O1) |
| 05:22, 05:35 | Einsatzleitung : Baustelle, deux personnes, deux jours, puis « Senden » | 17 sur 17 envoyés, deux Schichten attendent au téléphone | « Bestätigt: 0 von 2 » chez tous | oui (avant l'envoi, la Lage ne dit pas « nicht gesendet ») |
| 05:50 | deux « Wochenplan bestätigen » | bestätigt | vert | oui |
| 06:14 | « Kann nicht » | une sonnerie ; la Lage reste « bestätigt » (M1) | cas à l'Einsatzleitung, 08:00 ; Lohn et LN ne le voient pas (pas le droit de lire les messages) | **NON** (M1) |
| 06:24 | Ersatz au Wochenplan, renvoyé | l'ancien : « nicht mehr für dich eingeplant » ; le nouveau : « 1 Schicht wartet » [image](bilder-C2-UEBUNG/R2-0624-ersatz.jpg) | « Bestätigt: 1 von 2 » partout | oui ; mais le dialogue dit « hat diese Schicht bestätigt » d'une personne qui vient d'annuler (O2) |
| 06:36 | l'Ersatz confirme | bestätigt ; Lage de la Chefin : « zu bestätigen » [avant](bilder-C2-UEBUNG/R2-lage-vorher.jpg) | vert | **NON**, puis oui (E10) [après](bilder-C2-UEBUNG/R2-lage-nachher.jpg) |
| 06:45, 06:48 | Fahrt sans permis au dossier : refusée ; permis saisi, Fahrt créée, passagère montée | Fahrt au bureau [image](bilder-C2-UEBUNG/R2-0648-fahrt.jpg) ; **téléphones : « Keine Mitfahrt eingetragen »** [image](bilder-C2-UEBUNG/R2-0702-telefon.jpg) | rien de rouge | **NON**, l'app se contredit elle-même (O3) |
| 07:55, 08:05 | « Ich bin vor Ort » ×2 | Vor Ort seit 07:55 | vert chez les sept | oui |
| 16:01 à 16:20 | Feierabend, Ist-Zeiten | « wird geprüft », LN manque | « Durchgeführt festgestellt: 0 von 2 », LN manque [image](bilder-C2-UEBUNG/R2-1620-stadt-pm.jpg) | oui |
| 16:32 | Einsatzleitung : Tagesbericht écrit, « Tag fertig » | « Gespeichert 16:32 » [image](bilder-C2-UEBUNG/R2-1632-tagesbericht.jpg) | pas regardé | non jugé |
| 16:40 à 17:10 | LN déposé, « ✓ Durchgeführt » ×2, LN accepté | « geprüft » [image](bilder-C2-UEBUNG/R2-1700-ln.jpg) | Schicht et LN verts chez les sept | oui |
| 18:00 | « RE setzen » | le jour quitte la liste [image](bilder-C2-UEBUNG/R2-1800-re.jpg) | aucune facture réclamée | oui |
| 20:00 | aucun | Chefin : 13.01. « bereit » [image](bilder-C2-UEBUNG/R2-2000-chefin.jpg) | vert chez les sept | oui |
| 13.01. 05:00 | aucun | prévu, bereit | vert chez les sept | oui |

### Corrigé depuis le premier passage
| N° | Défaut | Avant | Après | Commit |
|---|---|---|---|---|
| E8 (M4) | L'app réclame des factures sans LN accepté | 7 dans la Lage de la Chefin ; republiées pour tous par les profils sans droit LN | 0 fait faux après lecture par six profils. Règle unique : 1 Werktag après l'ACCEPTATION du LN | 6ab8edd3d03, 5a22c057097 |
| E9 | Une Absage du 12.01. touchait aussi le 13.01. ; la Baustelle restait verte ailleurs | deux jours en attente | seulement le jour annoncé, Baustelle en attente partout | dd8e43b3cee |
| E10 | « zu bestätigen » à 20:00 alors que tout le monde a confirmé | « Verfügbarkeit nicht erklärt », « 3 · Bestätigt: nicht gelesen » | « bereit », « 2 von 2 bestätigt » | 26a4bfb901d |

Cause d'E10 : la Lage ne lisait que l'écran Verfügbarkeit, jamais la confirmation. Une Zusage vaut maintenant pour cette Schicht, à cette heure, pour cette personne ; un « nein » reste un « nein ». Relu à l'ouverture, puis au plus toutes les 5 minutes.

M3 : la migration 20261223146000 ferme la facture dans le cas signalé (60 min, PGlite). Elle ne ferme pas si toutes les sessions qui l'ont signalée sont fermées avant qu'une relise ; `quelle='assistent'` n'est pas couvert. M7 : corrigé par C2-PLAN-BILD (9ba9c91682a).

### Ce qui reste ouvert
- **O3, le plus important** : une Fahrt créée par « Neue Fahrt » n'arrive pas au téléphone. Le bureau écrit `state:fahrgemeinschaft`, le téléphone lit `state:fahrgemeinschaften` (`src/modules/maHeute/maKette.js` l. 85, `aufgabenQuellen.js` l. 78).
- O1 : le fait `neuer_auftrag` n'est pas un cas dans la ville pour le Fuhrpark et le Projektmanager, alors que l'app le met en premier.
- O2 : le dialogue « Bestätigte Schicht ändern? » et la Lage ignorent l'Absage annoncée (même famille que M1).
- O4 (M8) : `/wa` propose « jetzt erinnern » pour deux personnes à qui le plan n'est pas encore envoyé.
- O5 : l'app compte personne × Schicht (« Schicht nicht bestätigt (10) »), la ville compte des Schichten (7).
- O6 : la phrase « Alle Fahrgemeinschaften … passen zum aktuellen Plan » reste verte avec un véhicule au TÜV expiré ce jour-là ; le Fuhrpark, lui, le signale.
- O7 : à la Führerschein-Datenbank, un nom passe par-dessus l'en-tête collant « Mitarbeiter » au défilement.
- M1, M2, M5, M6 : donnés au compte 4.

### Ce qui n'est pas prouvé
- Le Tagesbericht est écrit et enregistré ; sa lecture par la Geschäftsführung et dans la ville n'est pas vérifiée.
- La clôture du 13.01. après 08:05 n'est pas jouée.
- Le banc n'a pas de temps réel : les écrans sont lus dans des sessions fraîches.
- La suite entière n'est pas lancée.

## Tests
Après la réunion avec h97c : 95 fichiers, 970 verts, 0 rouge, en UTC et à Berlin (`planspielFassung/direkt/__tests__`, `uebung-1223`, voisins de la sonnerie). Avant la réunion, 8 rouges, les mêmes que h97 seule. La suite entière n'est pas lancée. `eslint` sur `ueberall.js` : 4 erreurs, sur des lignes que je n'ai pas touchées.

Pour 26a4bfb901d : `src/modules/v2`, `src/lib`, `uebung-1223`, `planspielFassung/direkt` en UTC : 16 rouges dans 11 fichiers, les mêmes 16 sans mon commit. À Berlin (V2 anschluss, personal, lage, uebung-1223) : 1 524 verts, 1 rouge, `src/modules/tagesbericht/repository.js`, dans les 16.

## Pose
Migration `supabase/migrations/20261223144000_absage_einmal_je_person_1223.sql` (inverse dans `supabase/rollback/`), puis l'app, puis la page reconstruite depuis ce bus. Aucune clé.
