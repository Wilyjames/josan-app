# C2-INFO-FAELLE · ce que le direct donne à la page pour chaque cas (session C2-STUFE4)

PRÊT, lot 1 · branche `c2/stufe4-1223` @ 91863d10559 (réunie avec h96j @ 2be00040a3f)

## Lot 1 : `lage`, sept réponses par cas

Champs : `CONTRAT-DIRECT-1223.md`, dernière section. Ni migration, ni clé, ni lecture de plus : tout vient de ce que le passage avait déjà. Rien ne se voit tant que la page ne l'affiche pas.

**Avant 134 réponses sur 182, après 170.** Compté sur une semaine inventée où chaque sorte existe (26 cas ; Lohn n'est pas compté, il est fermé). Les 12 qui restent n'existent pas dans ce monde : la Lage le dit, avec le geste qui complète.
« Avant » est compté large : un champ rempli vaut une réponse, même vague. « Zeit » demande le début ET la limite.

| Sorte | Avant (/7) | Manquait | Après (/7) | Dit « nicht eingetragen » |
|---|---|---|---|---|
| Niemand eingeteilt | 5 | wen, quelle | 7 | – |
| Stelle unbesetzt | 4 | wen, zeit, quelle | 6 | zeit |
| Stelle unbesetzt | 5 | wen, quelle | 5 | zeit, warum |
| Kein passendes Fahrzeug | 5 | wen, quelle | 6 | zeit |
| Pflicht vor dem Einsatz | 5 | folge, quelle | 7 | – |
| Zusage fehlt | 5 | folge, quelle | 7 | – |
| Zusage abgelehnt | 4 | zeit, folge, quelle | 6 | zeit |
| Absage gemeldet | 5 | folge, quelle | 7 | – |
| TÜV abgelaufen | 3 | zeit, folge, tun, quelle | 7 | – |
| Leistungsnachweis fehlt | 6 | quelle | 7 | – |
| Nachweis abgelaufen | 5 | folge, quelle | 7 | – |
| Antrag offen | 4 | warum, folge, quelle | 7 | – |
| Unterkunft | 6 | quelle | 7 | – |
| Material nicht bereit | 6 | quelle | 7 | – |
| Fahrzeug benötigt | 6 | quelle | 7 | – |
| Panne oder Schaden | 3 | wen, zeit, folge, quelle | 6 | zeit |
| Schicht nicht beendet | 6 | quelle | 7 | – |
| Leistungsnachweis zu prüfen | 6 | quelle | 7 | – |
| Planänderung | 6 | quelle | 7 | – |
| Tankbeleg fehlt | 6 | quelle | 7 | – |
| Tankanfrage offen | 6 | quelle | 7 | – |
| Rechnung fehlt | 6 | quelle | 7 | – |
| Aufgabe überfällig | 6 | quelle | 7 | – |
| Stunden ohne LV-Position | 5 | warum, quelle | 5 | zeit, warum |
| Dokument-Auffälligkeit | 5 | warum, quelle | 5 | zeit, warum |
| Rolle ohne Recht | 5 | warum, quelle | 5 | zeit, warum |

## Ce qui se perdait en route, et passe maintenant
- L'heure et la raison d'une place vide (personne retirée du plan), pour « Niemand eingeteilt » : l'historique l'avait, le cas ne le disait pas.
- La vraie date d'une demande (Antrag, Tankanfrage) : on montrait la première mesure du Zwilling.
- La date de déclaration d'un fait (`gemeldet_am`).
- La vraie limite d'un papier expiré : le début de la prochaine Schicht, pas la date déjà passée.
- Schicht en cours : dit « läuft seit », rang 1.
- Le nombre de personnes eingeteilt dans les Schichten touchées, les relances déjà parties, le meilleur remplaçant et ce qui reste à clarifier pour lui.
- La raison notée sur une tâche bloquée, et le profil qui la porte.

## Un défaut de sens corrigé pour la Lage seulement
Pour une place vide, le champ ancien `seit` prend le dernier événement de la Schicht, même sans rapport (une Zusage). La Lage n'accepte qu'un retrait ou un refus ; sinon « Beginn nicht eingetragen ». L'ancien champ n'est pas touché : **la page doit afficher `lage.seit`**.

## Ce qui n'existe nulle part
- Une Frist pour : Panne sans délai, Stunden ohne LV, Dokument, Rolle ohne Recht.
- L'heure à laquelle une absence a été inscrite au plan, quand la Schicht n'a pas d'événement.
- Pour la paie : rien, voulu.

## Preuve
- `lage.test.js` 13/13 en UTC et à Berlin : chaque sorte, deux dates dont une autre année, droits, montants, motifs, même résultat vingt minutes plus tard, panne dite.
- Temps ajouté au calcul des cas : 1,5 à 3 ms par passage (médiane de 60, avec 3 500 objets et 3 000 faits). Taille : 19 ko pour 26 cas.
- Tout le Planspiel (98 fichiers) : 1 026 tests sur 1 027, en UTC et à Berlin. Le rouge, `kern-seite.test.js`, venait de la réunion avec h96j ; avec le fichier de h97-tete il est vert, rejoué avec les cinq bancs des cas.
- Pas vérifié : les vraies données, et l'affichage (fenêtres C2-UEBERBLICK et C2-PREMIUM-GRUND).

## Lot 2 : `lage.vorort` · PRÊT · `c2/stufe4-1223` @ 90b1270f5b3

Le point de rendez-vous et l'interlocuteur du poste, que `ANSCHLUSS-1223.md` dit perdus à 100 %, arrivent dans les cas de Schicht. 258 tests sur 258 (cas, forme de la page, hôte), UTC et Berlin.

Décisions prises :
- L'Ansprechpartner est un contact du client : son nom va à la Geschäftsführung, à l'Administrator, à l'Einsatzleitung et au Leistungsnachweis-Büro. Son téléphone et son e-mail ne partent jamais vers la page.
- Les notes libres du plan ne passent **pas** : elles peuvent porter un motif privé, et rien dans la donnée ne permet de le savoir.

Hors de ce lot : les 121 postes dans les maisons de la ville (`form/haeuser.js`). Ici, seulement les cas.

## Lot 3 : contradictions, ordre, gestes · PRÊT · `c2/stufe4-1223` @ 505578108da

Liste de travail : `ABNAHME-INFO-1223.md`, section 5.
- **Lit** : des personnes distinctes ; le total de la semaine est dit à part (« Mit den anderen Baustellen dieser Woche sind es N Personen »). Fini « 2 Personen » puis « 3 Personen ».
- **Heures** : un geste ne « rettet » que les heures du cas. Celles qui étaient déjà ouvertes avant l'événement sont nommées à part (« … Std. davon waren schon vorher offen »). C'était l'origine de 51 / 80 et de 60 / 75.
- **Ordre** : `dringend`, puis les heures (plus grand d'abord), puis la limite. `rang` suit.
- **Fahrzeug fehlt** : dit s'il manque la voiture, si elle est bloquée, ou si personne n'a de permis valable.
- **Gestes** : Antrag → décider la demande ; Zusage → rappeler les personnes ; Planänderung → le geste du changement lui-même.
- **Woher** : `lage.quelle` répond dans toutes les sortes du tableau ci-dessus.
- **Mindestbestand** (constat de COORD4) : comparé à ce qui est au dépôt, plus au stock total.

Preuve : 217 tests sur 217 sur les 11 bancs concernés, UTC et Berlin. La série complète du Planspiel n'a pas été rejouée après la dernière retouche.

**À faire par qui construit la page** : relancer `scripts/planspiel-fassung/kern-bauen.mjs`. Sans cela, le calcul fait dans la page garde les anciennes heures, sans la phrase « schon vorher offen ».
Reste ailleurs dans l'app, non touché : `material/materialPostfach.js:41`, `material/repository.js:146` et le repli de `matBereiche.js:48` comparent encore le stock total au Mindestbestand.

## Lot 4 : ce que les moteurs livrent · PRÊT · `c2/stufe4-1223` @ 36f4b60d61b

**Pourquoi les Vorgänge n'avaient ni lieu ni heures.** Exprès, les écrans n'envoient au serveur qu'une référence hachée (aucun nom ne part). Personne ne la relisait. Le direct hache de nouveau ce que le lecteur a déjà sous les yeux et compare. Aucune lecture de plus, rien d'envoyé.

| Vorgang | Lieu et heures |
|---|---|
| Neuer Auftrag, Baustellenende, Aufnahme, Nachweis läuft ab, LN abgelehnt, Sperrpause d'une Schicht | retrouvés, avec les heures à venir |
| Fahrer fällt aus | les Schichten de cette personne ce jour-là, sans son nom |
| Planänderung | les Baustellen de la semaine ; heures : « Die Meldung nennt nur die Woche … » |
| Référence non reconnue | « Ort nicht eingetragen: … », rien n'est deviné |

L'ordre met la semaine en cours d'abord. Sans le droit de voir le plan : pas de lieu.

**Champs pour la page** (ajoutés à la fin, aucun indice ne bouge) :
- `RE.m.folgen.e.li[i]` : [8] début de la prochaine Schicht, [9] raison si lieu ou heures manquent, [10] signalé le.
- `RE.m.folgen.e.w[i]` : [7] lieu, [8] heures, [9] raison si heures absentes, [10] depuis.

Aussi dans ce lot :
- « Engpass: 275. » devient « Engpass: Monteur / Lokführer. », pareil pour les lignes par métier.
- Unterkunft sans aucune maison : plus jamais « erfüllt ». La condition vaut `null`, avec `hinweis` « Es ist noch keine Unterkunft angelegt. ». **La page doit afficher `hinweis`, et le kern doit être reconstruit.**
- Stunden ohne LV : Projektleitung, geste « Nachtrag erfassen ».
- Niemand eingeteilt : une personne retirée un jour, puis « Änderung übertragen » : la cause vaut pour chaque jour du même bloc.

Preuve : tout le Planspiel 1 049 sur 1 049, moteurs et recette 573 passés plus 11 échecs attendus d'avance, UTC et Berlin.
Coût : **le passage s'allonge un peu**, environ 28 ms au pire sur un plan inventé (4 semaines, 60 personnes, 45 Vorgänge), dont 18 seulement s'il y a des Nachweise.
Pas vérifié : combien des 45 vrais Vorgänge sont retrouvés, et l'affichage.

Pas fait ici :
- Lit à 400 km / 180 Min. : le code dit déjà 400 km, c'est la valeur enregistrée en production (1 500 km / 18 000 Min.) qui le remplace. À COORD2 de la changer.
- Mandat du moteur 1, crise du moteur 4 : déjà livrés (`ziel.w.ma`, `plan.p.kr`), à montrer par C2-MOTOREN-VORNE.

## Lots 5 à 8 · PRÊTS · `c2/stufe4-1223` @ bb005a2101b (contient tout)

| Lot | Sha | Contenu |
|---|---|---|
| 5 | a0a25a7fd8d | **L'adresse de compte d'une personne ne s'affiche plus**, ni dans un cas, ni dans l'historique : « durch das Büro ». Fahrzeug fehlt : la vraie raison (Werkstatt, stillgelegt, TÜV, Ausfall) |
| 6 | 05d6835803f | Point A, une cause = une ligne |
| 7 | 5450ccde0a0 | Point B, la personne visée et la taille de l'équipe |
| 8 | bb005a2101b | Point C, crise et mandat avec les sept réponses |

**Point A.** Dans les maisons Statistiker et Störungen, ce qui a la même cause, la même étape et le même état fait une ligne : `D1.o[i].m` = la liste entière `[[Name, Grund, Frist], …]`, à ouvrir par la page. Les anciens liens mènent à la ligne.
- Semaine inventée : 80 cartes de coûts identiques → 1 ligne ; une carte d'une autre cause reste seule.
- Une Meldung sans délai dit pourquoi : « Für diese Art Meldung ist keine Frist festgelegt. »
- Vrais nombres des Störungen : `prets/C2-INFO-FAELLE-zaehlen.sql` (lecture seule, essayé sur PGlite avec des données inventées), à jouer par COORD2. Les coûts ne se comptent pas en SQL, l'app les calcule.
- 66 des 117 signaux du plan n'ont pas de délai : c'est là qu'il faut en fixer, si le Chef en veut.

**Point B.** `RE.m.folgen.e.li[i]` : [11] personne visée, [12] personnes dans l'équipe. Jamais le titre du papier ni un motif. Pour une « Schicht ohne Besetzung », aucun nom : ce serait dire qui est absent.

**Point C.** `ziel.w.lage` et `plan.p.kr.lage` : was, wen, seit, bis, warum, folge, tun, wer, quelle, dringend. Pas de crise → `null`, le titre le dit.

« Dran: Materiallager (für Fuhrpark) » : ce texte vient de la suppléance du jour (DRAN). Je n'ai pas trouvé de faute de calcul ; le monde inventé donne sans doute cette suppléance. À confirmer sur la vraie lecture.

Preuve : tout le Planspiel, 1 056 sur 1 056, UTC et Berlin. Pas vérifié : vraies données et affichage.

## Lot 9 : relevé du lot 4 par C2-PLAN-ABNAHME · PRÊT · `c2/stufe4-1223` @ e3f17424119 (contient tout)

- Adresse de compte dans `versucht` : réglée au lot 5, plus aucun « @ » dans un cas (test).
- `lage` dit le métier (« 1 × Helfer »), plus le code.
- Remplaçants : quand aucun plan complet n'existe, la Lage le dit et ne compte plus « 12 möglich ». Ces 12 peuvent tenir une place, mais l'équipe ne devient pas complète. **La page devrait dire la même chose au lieu de « keine passt »** (`seite/klar.js:115`).
- Antrag : seulement les Schichten à venir pendant l'absence demandée. Avant : toute la semaine de la personne, la Schicht en cours comprise.
- Fahrzeug fehlt : les heures de toute l'équipe (c'était la durée de la Schicht, d'où 8 contre 22,5). Un geste ne « rettet » jamais plus que le cas.
- Porteur : la réglette dit que le Fuhrpark est absent et que le Material le remplace. Écrit plus clairement : « Materiallager (vertritt heute: Fuhrpark) ».

Preuve : tout le Planspiel, 1 059 sur 1 059, UTC et Berlin. Pas vérifié : vraies données et affichage.

## Lots 10 à 12 : les Störungen · PRÊTS · `c2/stufe4-1223` @ 030d5c89b2a (contient tout)

| Lot | Sha | Contenu |
|---|---|---|
| 10 | 71edc296a54 | **Un nom, une maison, un geste** pour chaque type que la cloche peut écrire |
| 11 | fe7734228dd | **Une Auskunft n'est pas une Störung** : sa pièce, une seule ligne repliée, avec son nombre |
| 12 | 030d5c89b2a | **Les délais standard**, à un seul endroit, réglables par l'Administrator |

**Noms.** Pas huit, mais 217 types sans nom, trouvés dans le code et les migrations. La liste : `prets/C2-INFO-FAELLE-namen.md`. Un banc relit le code à chaque passage : un type neuf sans nom le rend rouge. Si un type échappe quand même, la ligne dit « Meldung zum Material », jamais un code. La paie n'y est pas, exprès.

**Auskunft.** « 600 Auskünfte · Nur zur Kenntnis. Niemand muss etwas tun. » s'ouvre sur une ligne par sorte. Elles ne sont plus chez l'Administrator, au Teamleiter ni chez le Zwilling. La maison a une cinquième pièce, « Ablage » : la page doit l'accepter.

**Attention au nombre.** Tu attendais 924 Auskünfte sur 954. Avec ta propre règle de délais, c'est moins : un Antrag, une Nachricht et une donnée manquante attendent quelqu'un. Restent donc des Störungen : 137 « Daten für die Statistik unvollständig » (7 jours), 82 « Neuer Antrag » et 42 « Neue Nachricht » (1 jour ouvré), 25 Absagen, 5 Notfälle. Les 599 « Tankfreigabe erteilt » passent en Auskunft. Les 64 autres lignes de ton comptage, je ne les connais pas.

**Beaucoup sortiront « überfällig »** le premier jour : une Meldung reste ouverte tant que personne ne l'a confirmée, même si l'Antrag est décidé depuis longtemps. C'est la différence n° 2 plus bas.

**Délais.** `src/modules/signale1216/signalStandard.js`, `KLASSEN`. Chaque délai est marqué « (Standard) » avec sa raison. Je n'ai pas écrit dans `signalPlan.js` : ses délais font partir les rappels et l'escalade, de vraies personnes auraient reçu des messages. Deux délais du plan changent à l'affichage, selon ta règle : Absage 4 h → 2 h, Notfall 1 h → tout de suite. Les 49 autres délais du plan restent.

- **Administrator** : clé `zwilling:signal_fristen_1223` (AUS, fiche `docs/schalter/`), sept lignes de plus dans l'onglet « Fristen ». Il faut aussi `zwilling:fristen_wirken_1213`. Ma proposition : allumer. « sofort », 16:00, 10:00 et les paliers 60/30/14/7 ne s'y règlent pas.
- **Papier qui expire** : la Meldung ne porte presque jamais la date d'expiration. Sans elle, la ligne est due 7 jours après l'arrivée.
- **La veille 16:00 et les 3 jours du LN** se comptent depuis le jour de la Schicht quand la Meldung le porte, sinon depuis l'arrivée. La ligne change de pièce au jour près, pas à l'heure près.

Preuve : Planspiel direct 976 sur 976, UTC et Berlin. Suites larges (Planspiel, Regler, Signale) : restent 5 bancs rouges, déjà rouges sur e3f17424119 (catalogues générés `ablaeufe-v2`, `katalog1217` et l'index des fiches). À l'assemblage : `node scripts/zwilling-fichen-index.mjs`. Pas vérifié : vraies données, affichage, kern reconstruit.

### Signal, Frist, Grund (les 66, plus Absage et Notfall)

| Signal | Frist | Grund |
|---|---|---|
| Notfall eines Mitarbeiters | sofort | Es geht um die Sicherheit von Menschen oder um einen Ausfall der App |
| Erinnerung: Check-in | sofort | Es geht um die Sicherheit von Menschen oder um einen Ausfall der App |
| Technischer Fehler im Speicher-Spiegel | sofort | Es geht um die Sicherheit von Menschen oder um einen Ausfall der App |
| Absage eines Mitarbeiters | innerhalb von 2 Stunden | Je früher wir es wissen, desto eher finden wir Ersatz |
| Erinnerung: Schicht bestätigen | am Vortag bis 16:00 Uhr | Danach kann niemand die Schicht von morgen noch retten |
| Neue Schicht | am Vortag bis 16:00 Uhr | Danach kann niemand die Schicht von morgen noch retten |
| Planungsfall offen | am Vortag bis 16:00 Uhr | Danach kann niemand die Schicht von morgen noch retten |
| Material geplant | am Vortag bis 16:00 Uhr | Danach kann niemand die Schicht von morgen noch retten |
| Freigabe neu prüfen | am Vortag bis 16:00 Uhr | Danach kann niemand die Schicht von morgen noch retten |
| Nachricht zum Tankbeleg | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Rückmeldung zu deinem Tankbeleg | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Stellungnahme offen | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Aufgabe blockiert | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Anforderung: Antwort fehlt | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| PSA-Ausgabe unterschreiben | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Ein Schritt wartet auf dich | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Erinnerung des Zwillings | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Weitergegebene Frage | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Dauerauftrag fällig | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Neue Nachricht | innerhalb von 1 Arbeitstag | Jemand hat gefragt und wartet auf eine Antwort |
| Tagesbericht braucht die GF | am nächsten Tag bis 10:00 Uhr | Der Bericht von gestern steuert die Arbeit von heute |
| Tagesbericht offen | am nächsten Tag bis 10:00 Uhr | Der Bericht von gestern steuert die Arbeit von heute |
| LN-Unterschrift fehlt | 3 Arbeitstage nach dem Einsatz | Ohne Nachweis gibt es keine Rechnung |
| LN-Freigabe ohne Empfänger | 3 Arbeitstage nach dem Einsatz | Ohne Nachweis gibt es keine Rechnung |
| TÜV wird fällig | 60, 30, 14 und 7 Tage vor dem Ablauf | Ein neues Papier braucht Zeit |
| Führerschein läuft ab | 60, 30, 14 und 7 Tage vor dem Ablauf | Ein neues Papier braucht Zeit |
| ADAC-Schutz läuft ab | 60, 30, 14 und 7 Tage vor dem Ablauf | Ein neues Papier braucht Zeit |
| Frist eines Unterkunftsvertrags | 60, 30, 14 und 7 Tage vor dem Ablauf | Ein neues Papier braucht Zeit |
| Nachweis läuft ab | 60, 30, 14 und 7 Tage vor dem Ablauf | Ein neues Papier braucht Zeit |
| Unterweisung fällig | 60, 30, 14 und 7 Tage vor dem Ablauf | Ein neues Papier braucht Zeit |
| Mietmaterial: Ende naht | 60, 30, 14 und 7 Tage vor dem Ablauf | Ein neues Papier braucht Zeit |
| Unterkunft zu prüfen | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Bewertung offen | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Leistungsverzeichnis im Plan | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Stunden ohne LV-Position | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Daten für die Statistik unvollständig | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Kette der Woche nicht festgehalten | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Träger ohne Recht | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Auffälligkeit in einem Dokument | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| AU-Bescheinigung fehlt | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Baustellenkontrolle offen | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Bestand niedrig | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Quelle veraltet | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Push ist nicht eingerichtet | innerhalb von 7 Tagen | Es hält heute niemanden auf, aber die Zahlen bleiben unvollständig |
| Möglicher Doppelbeleg | innerhalb von 5 Arbeitstagen | Es geht um eine Zahlung oder eine Rechnung |
| Freigabe für Lexoffice | innerhalb von 5 Arbeitstagen | Es geht um eine Zahlung oder eine Rechnung |
| LN abrechenbar | innerhalb von 5 Arbeitstagen | Es geht um eine Zahlung oder eine Rechnung |
| Rechnung überfällig | innerhalb von 5 Arbeitstagen | Es geht um eine Zahlung oder eine Rechnung |
| Leistungsverzeichnis fast aufgebraucht | innerhalb von 5 Arbeitstagen | Es geht um eine Zahlung oder eine Rechnung |
| Kaution offen | innerhalb von 5 Arbeitstagen | Es geht um eine Zahlung oder eine Rechnung |
| Tankfreigabe erteilt | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Tankbeleg ergänzt | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Tankanfrage entschieden | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Tankbeleg geprüft | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Startpunkt geändert | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Fahrzeug zugeordnet oder entzogen | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Unterkunft abgewählt | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Unterkunft zugewiesen | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Antworten auf den Wochenplan | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Deine Schicht hat sich geändert | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Schicht erfasst | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Fahrgemeinschaft: Neuigkeit | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Aufgabe: Neuigkeit | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Nachtrag entschieden | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Antrag entschieden | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Material: Neuigkeit | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Materialvorschlag entschieden | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |
| Vertretung übernimmt | ohne Frist, nur zur Kenntnis | Es ist schon geschehen. Niemand muss etwas tun |

### Point 4 : Lage, cloche et Tageszettel. Ce qui diffère, rien n'est corrigé

« Tageszettel » n'existe pas dans le code. J'ai pris la Sammelmeldung du matin (`signale_v2_digest_zustellen`). Dis-moi si tu penses à autre chose.

| N° | Ce qui diffère | Exemple | Ma proposition |
|---|---|---|---|
| 1 | **Les mots.** La Lage et le plan des signaux nomment 42 causes communes (hors paie) ; 4 seulement portent le même nom | « Unterkunft nicht gebucht » / « Unterkunft zur Entscheidung » ; « Schicht nicht bestätigt » / « Bestätigung noch offen » | Le nom du plan partout ; la phrase longue de la Lage reste dessous comme explication |
| 2 | **La fin.** La Lage enlève un cas quand il est réglé. La cloche l'enlève des « Zu erledigen » dès qu'il est lu (`wichtig`) ou confirmé (`kritisch`). Les Störungen gardent tout ce qui n'est pas confirmé | un Antrag décidé peut rester une Störung | Un cas finit quand il est réglé. Lu ne veut pas dire réglé. C'est le plus important |
| 3 | **Les codes.** La Sammelmeldung écrit le code technique | « 3 × bestaetigung_offen, 1 × fz_tuev » | Le nom allemand (une migration, dans ma plage) |
| 4 | **L'unité.** La Lage compte des cas, la cloche et la Sammelmeldung comptent des messages | 3 rappels pour une Schicht : 1 / 3 / 3 | Une cause = une ligne, « 3 Meldungen dazu » dessous |
| 5 | **Le regroupement.** La cloche groupe par type, titre et jour. Un titre qui porte un nom de personne reste seul ; `kritisch` n'est jamais groupé | 5 Absagen = 5 lignes | Grouper par cause ; `kritisch` reste seul, c'est voulu |
| 6 | **La période.** La Sammelmeldung ne prend que les messages non lus des dernières 24 heures | un cas vieux de 2 jours n'y est plus | Tout ce qui est encore ouvert, avec son âge |
| 7 | **Le délai.** La Lage range par jour de la Schicht, la cloche par `deadline` (souvent vide), les Störungen par le délai standard | | `signalStandard.js` pour les trois |
| 8 | **Auskunft.** La cloche dit « Infos » selon la priorité, pas selon ce qu'il y a à faire | « Tankfreigabe erteilt » en `wichtig` est dans « Zu erledigen » | La même liste d'Auskünfte partout |

Ordre proposé : 3 (petit), puis 1 et 8 (sous une clé), puis 2, 4 et 5 ensemble, 6 et 7 à la fin.

Lu dans le code seulement ; je n'ai pas comparé les trois sur de vraies données.

## De Z0-SOCLE (23.12.2026) : le champ dont ma carte a besoin

La carte de « Mein Zwilling » lit `FAELLE.faelle[i].lage`, sans rien recalculer : **`lage.seit`** d'abord (le début qui manquait), puis `bis`, `wen`, `warum`, `folge`, `quelle`, et `dringend`.
- Une réponse nommée dans `lage.fehlt` (`frage: 'seit'` …) est traitée comme absente : la carte dit « nicht eingetragen », jamais « Beginn nicht eingetragen » comme une valeur. **Merci de garder ces quatre mots exacts : `seit`, `bis`, `warum`, `tun`.**
- « seit » et « bis » en tête de phrase sont retirés, la carte porte déjà le mot. Lohn : `lage` n'est pas lue.
- `lage` absente ou `null` : la carte garde ses réponses d'aujourd'hui. Rien à attendre de votre côté : le champ existe déjà chez vous, il manque seulement la réunion de `c2/stufe4-1223` avec la tête.
- Pas vérifié : les deux ensemble sur l'écran, car votre branche n'est pas encore dans la mienne.

## Lot 13 : relevé du lot 9 par C2-PLAN-ABNAHME · PRÊT · `c2/stufe4-1223` @ f1df9034ab9 (contient tout)

- **Urgence** : ce qui empêche une Schicht qui commence avant demain 12:00 passe à `dringend` 2, à toute heure. Un papier garde son rang (3 s'il est dû cette semaine).
- **Une seule date** : quand la prochaine Schicht est la limite, `frist` et `fristIso` du cas disent la même heure que la Lage.
- **« Keine Schicht genannt »** : la Schicht était dans la semaine suivante, absente des maisons de cette semaine. Elle est maintenant nommée, avec son équipe et son heure.
- **« 1 Fahrzeug kommt dazu »** : faute chez moi. L'option comptait aussi un véhicule que l'équipe a déjà. Un tel véhicule ne compte plus ; un nouveau est nommé, avec ce qui reste à clarifier. Sans autre véhicule ni autre personne, le cas ne propose plus rien.

Preuve : tout le Planspiel, 1 065 sur 1 065, UTC et Berlin. Pas vérifié : si c'est bien la cause sur le cas vu dans l'app montée.

## Lots 14 et 15 : point 4 · `c2/stufe4-1223` @ 040daefcb7c (contient tout, et `c2/blockaden-1223` @ 67687e4151f)

**Lot 14, sans clé (défaut).** La Sammelmeldung du matin écrit des noms : « 2 × Antworten auf den Wochenplan », plus « 2 × zuweisung_status ». Un type sans nom : « Weitere Meldung ». Migration `20261223147300`.

**Lot 15, « réglé ».** Une seule règle, `signale1216/signalErledigt.js` ; le serveur porte la même (banc : 288 cas comparés). Accord écrit de C2-BLOCKADEN.
- Une Meldung est réglée quand l'affaire l'est dans les données. La lire ne la règle pas.
- Une Auskunft et une « info » s'en vont une fois lues. Une « info » n'est jamais « überfällig ».
- Une Meldung qui préparait une Schicht passée n'a plus d'objet : elle ne devient plus « überfällig » (27 sortes).
- 29 sortes n'ont aucune donnée qui dise quand c'est réglé (relevé A5). Pour elles seules, lue = réglée ; le fait reste dans la Lage.
- Le serveur ferme seul, chaque heure : la Schicht passée, l'Antrag tranché, la tâche finie (`20261223147400`, sous `zwilling:meldungen_ablegen_1223`). Trace : « Erledigt, von selbst, um 14:27 Uhr, weil die Schicht vorbei ist ».

**Lot 15, clé `signale:ein_name_1223` (AUS)** : mêmes noms dans la Lage et la cloche, Auskunft à part dans les trois, la trace dans « Störungen ». Fiche : `docs/schalter/signale-ein-name-1223.md`. Je propose OUI, après la pose de 147400 et un premier passage.

**Les nombres** : `prets/C2-INFO-FAELLE-zahlen-2.sql`, lecture seule, à jouer par COORD2, même avant la pose. Il donne : überfällig, in der Zeit, ohne Frist, déjà réglé, Auskünfte. Contrôlé contre le calcul de la page sur 900 Meldungen inventées : mêmes nombres. Les vrais nombres ne sont pas encore connus.

**Les quatre manques de C2-PREMIUM-TELEFON**
| Manque | Fait |
|---|---|
| Règle par ligne | `ZUSATZ.einst.kat`, colonne 12 : la règle (1 à 10) de chaque profil, dans l'ordre de la colonne 7. Le serveur ne garde pas la règle ; elle est déduite du code du profil et de la maison. La règle 11 dépend du jour |
| « Unbekanntes Profil », 284 lignes | « Mitarbeiter », « Sakra », « Alle Büroprofile ». Vérifié sur les 1 535 lignes : aucune sans nom |
| Assistants sans nom | « Planungsassistent: Sakra fehlt im Team », « Planungsassistent: Funktion ohne Person », « LN-Prüfscore: Nachweis weicht vom Plan ab » |
| Lohn-Prüfung | Pas ouverte. Elle est déjà branchée dans l'app (`zwilling:lohn_pruefung_1213`), mais le serveur écarte la paie de ce que lit le Planspiel. La page garde la liste des sortes |

**À reprendre par la page** : `seite/empfang.js` peut lire la colonne 12 au lieu de deviner la règle.
**Relevé de C2-PLAN-ABNAHME, corrigé** : « TÜV wird fällig » nomme son véhicule. La marque « (Standard) » manque exprès quand le plan des signaux avait déjà son délai.
**Pas fait** : la Sammelmeldung ne prend toujours que les dernières 24 heures, et l'unité (cas ou messages) reste différente entre la Lage et la cloche.
**Pas vérifié** : l'écran, les vraies données.

**Lot 16, les deux corrections de 16:36 (b1e4f896ecc).** Sans clé : le défaut est en production.
- Un véhicule est toujours nommé : « TÜV wird fällig – WI-AB 1, bis 30.01.2027 », puis « Gilt noch bis 30.01.2027. Bis Sonntag fährt damit: Muster A, Muster B. » Sans plan lu : « Wer damit fährt, ist nicht gelesen. » Une ligne groupée nomme les trois premiers.
- « TÜV abgelaufen » a son nom, son groupe, devant et en rouge : « 2 × TÜV abgelaufen: WI-AB 2, WI-AB 3 ». La date décide aussi : une Meldung envoyée avant l'échéance change de nom le lendemain.
- Même règle pour 18 sortes : TÜV, ADAC, Versicherung, Führerschein, Nachweis, Unterweisung, contrat et paiement d'une Unterkunft, matériel loué (`signale1216/signalAblauf.js`). Un banc refuse une sorte à échéance oubliée.
- La Frist d'une telle ligne est la vraie date d'échéance, plus « arrivée + 7 jours ». Les paliers 30, 7 et 0 d'un même véhicule ne font qu'une ligne.
- Où l'app ne connaît que la sorte (le compte par sorte de `kom.js`), le nom dit les deux : « TÜV läuft ab oder ist abgelaufen ».
- Sammelmeldung : migration `20261223147500`, après 147400, avec inverse. Aucune clé, aucune donnée touchée. Le banc compare serveur et app cas par cas.
- Réunion avec `c2/leere-raeume-1223` @ 50a043c9ade, accord écrit de C2-NICHT-GELESEN.
- Limite : « qui y roule » va jusqu'à dimanche, car le Fuhrpark ne lit que la semaine en cours.
- `C2-INFO-FAELLE-zahlen-2.sql` suit la nouvelle règle (contrôlé contre la page sur 600 Meldungen inventées).
- Bancs, deux horloges : restent rouges 4 bancs de fichiers générés et « modul-verhalten-f5b », rouge aussi sur `c2/leere-raeume-1223`. « bau-luecke » a été rouge une fois sous charge, puis vert trois fois seul. Pas vérifié : l'écran, les vraies données, le kern reconstruit.

**Lot 17, « moins de 15 choses le matin » (191f17300cb).** Demande de COORD2, 16:52.
- 178 Meldungen en retard et 110 sans Frist font 9 lignes regroupées, plus la ligne « Auskünfte ». Calcul sur les nombres de 16:48, pas vu à l'écran.
- Un message lu est réglé (chat, équipe, WhatsApp). C'était l'intention de l'app ; le lot 15 était trop strict.
- « Unterschrift zurückgenommen » était un nom faux. C'est « Unterschriebenes Dokument ist zurück », une Auskunft.
- Absage et Notfall sont devant : « Absage eines Mitarbeiters – chantier, date ». La raison de l'Absage n'est jamais lue ni montrée. Un Notfall nomme la personne et sa Schicht du jour, si le Wochenplan de la semaine l'a.
- Migration `20261223147600`, sous `zwilling:meldungen_ablegen_1223`, chaque heure (minute 28). Elle ferme avec la raison : Gespräch où le destinataire de la Meldung a répondu lui-même (la relance de l'auteur ou la réponse d'un autre profil ne ferme rien ; corrigé après le relevé de C2-PLAN-ABNAHME), Ziel jugé, Notfall lu dont le jour est passé.
- **Décision prise** : un Notfall que personne n'a lu ne se ferme jamais seul.
- Les 108 « Daten für die Statistik unvollständig » : une ligne. Rôle prévu : Statistiker. L'app ne mesure pas la durée du travail : aucune minute n'est donnée. La clé `statistik:alarm_glocken_raeumen_1121` retire les cloches dont la cause a disparu ; à vérifier si elle est allumée.
- Requête de lecture : `prets/C2-INFO-FAELLE-offen-geregelt.sql`. `C2-INFO-FAELLE-zahlen-2.sql` suit les nouvelles listes ; elle ne lit pas la date des Absagen.
- Pas vérifié : l'écran, les vraies données. Les Anträge encore ouverts restent à trancher par une personne.

**Lot 18 (067276bab9a).** Demande de COORD2, 17:27.
- **Mon erreur, corrigée** : la cloche d'un Antrag s'appelle « antrag:<id>:gf » à la direction. 147400 comparait le nom entier et ne fermait rien hors de la Verwaltung. Migration `20261223147700`, après 147600. Le banc passe par la vraie fonction de l'app, pour chaque profil.
- Un Antrag mis à la corbeille ferme ses cloches. L'app le faisait déjà au geste ; le serveur le fait aussi, pour les anciennes.
- Un Antrag introuvable se ferme (« es den Antrag nicht mehr gibt ») seulement si les deux livres se lisent, ne sont pas vides, et après sept jours.
- Les 137 « Lohn vorläufig » : le texte entier dit « N Schichten nicht bestätigt — Lohn vorläufig ». Ma requête coupait le début. C'est donc une ligne « Schichten nicht bestätigt » avec le total, pour l'Einsatzleitung, qui ouvre « Offene Bestätigungen ». Pas de ligne Lohn.
- Ces Meldungen se ferment quand leur mois est plus ancien que le mois dernier. Les Schichten, elles, restent non confirmées dans leur écran.
- Un Notfall passé se ferme si un collègue du bureau l'a lu, ou si une personne du bureau a écrit à l'intéressé dans les trois jours. Un envoi automatique ne compte pas.
- Ziel gemeldet et Nachweis de l'E-Mail, après 30 jours : Auskunft. Messages : le plus récent d'abord.
- `C2-INFO-FAELLE-offen-geregelt.sql` corrigée : l'ancien résultat « in keinem Livre » (82) ne prouve rien.

**Lot 19 (aabbf41e7be).** Demande de COORD2, 17:40, et relevé de C2-PLAN-ABNAHME.
- **À poser avant la clé `zwilling:meldungen_ablegen_1223`** : `20261223147800`, puis `20261223147900`.
- 147800 : jusqu'au 11.11. la cloche d'un Antrag s'appelait « antrag:<id>:<profil> ». 147700 prenait ces Anträge pour disparus et les aurait fermés. L'Antrag est maintenant le premier segment, comme dans le balai de l'app.
- 147900 : un Notfall se ferme seulement si un destinataire du bureau l'a lu ou confirmé. Un mot du bureau à la même personne ne prouve rien. Remplace la règle du lot 18.
- « 26 Anträge warten auf eine Entscheidung » : les sortes (Urlaub, Krankmeldung, Schichttausch …), l'âge du plus ancien, bouton « Anträge öffnen ». Ni nom, ni motif. **Un Vorschuss n'est pas compté** : la maison Störungen ne montre aucun type de paie. Le nombre peut donc être plus petit que dans la lecture.
- « 37 ungelesene Nachrichten », la plus récente d'abord, bouton « Gespräche öffnen ».
- `C2-INFO-FAELLE-zurueckgeben.sql` rend une cloche fermée à tort, clé éteinte.

**Lot 20 (e2fbae40ca0). La semaine suivante.** Demande de COORD2, 17:40, avec C2-SIM-FREI. Pas de migration, pas de clé.
- Où : `direkt/bauer/kern.js` (`naechsteWoche`) et `direkt/kern/faelle.js` (`faelleDanach`, `ohneSchichten`).
- Champ nouveau : `Z_kern.naechste = { montag, sonntag, schichten, kern, grund }`.
- `kern` a la forme complète de `Z_kern` : `welt`, `schein`, `km`, `huellen`, `faelle`, `eo`, `p`, `f`, etc. Son `heute` est le lundi suivant ; `jetzt` reste l'heure réelle.
- Dans la page : `los({ kern: Z.naechste.kern, ma, bs })`. `rechner.js` trouve le dimanche tout seul, car il le tire de `kern.heute`. **Reste à faire dans la page (C2-SIM-FREI)** : le bouton « Nächste Woche » et cet appel.
- **Les identifiants courts ne sont pas ceux de la semaine en cours.** On retrouve la personne et le véhicule par `p` et `f`.
- Si `kern` est vide, la page montre `grund` : « Für die nächste Woche gibt es noch keinen Plan. » ou « Die nächste Woche ist nicht gelesen. » Jamais une semaine vide dite « en ordre ».
- `eo` est vide : ces Vorgänge parlent des Schichten de cette semaine. Dans `faelle` restent Pflicht, Nachweis et TÜV, qui valent encore la semaine suivante.
- Preuve : le vrai moteur de la page donne les mêmes chiffres que celui de l'app pour chaque personne absente ; la semaine en cours ne change pas. 1489 bancs verts, en UTC et à Berlin.
- Pas vérifié : l'écran, les vraies données, le poids du kern en plus. Il faut reconstruire le kern.

**FINI.** Rien d'autre commencé. Reste pour les autres :
- COORD2 : poser 147800 et 147900, relire `offen-geregelt.sql`, puis seulement allumer `zwilling:meldungen_ablegen_1223`. S'il reste des Anträge « in keinem Livre », regarder la table « form ».
- C2-PLAN-ABNAHME : juger 147700, 147800 et 147900 ensemble, le Ziel, la raison de l'Absage à l'écran, le TÜV, et ce lot.
- La série de numéros 147000 à 147900 est pleine.

**Dernier sha : fc7bd6aa7c0** (lot 20 plus un banc, aucun changement de l'app).
- Demande de C2-SIM-FREI : le repos de 11 heures entre dimanche et lundi. C'est déjà jugé : `naechste.kern.welt` contient les Schichten du dimanche d'avant et du lundi d'après. Le banc le prouve avec le moteur de la page.
- La page peut donc montrer une Schicht de ce dimanche. `naechste.schichten` ne compte que la semaine suivante.
- **La page n'a personne** : C2-SIM-FREI est fermé. Avec `los({ kern: Z.naechste.kern, … })`, les lignes 20, 54, 82 et 85 de `rechner.js` ne changent pas, car `heute` y est déjà le lundi suivant. Il reste le bouton et le choix d'une Schicht (`selbst-waehlen.js`, `taeglich.js`).
- Poids : `naechste.kern` est un second kern complet, donc à peu près le poids du premier. Pas mesuré sur les vraies données.
- C2-PLAN-ABNAHME, 17:51 : 147700, 147800 et 147900 ensemble, BON, 40 cas sur 42. Les deux rouges : un numéro d'Antrag qui contient « : ». L'app n'en fabrique pas. À corriger au prochain passage : compter tous les Anträge du même premier segment, pas seulement les tranchés. La série de numéros est pleine, donc pas fait ici.
