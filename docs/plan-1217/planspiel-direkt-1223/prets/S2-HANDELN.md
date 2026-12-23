# PRÊT · S2-HANDELN · suite, lots 6 à 10 (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `a8c743910a8`. S6 (`5c4be68b391`) et S7 (`b5d402101da`) y sont réunis.
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée.
- Une migration de plus : `20261223304000`, après 303000, avec son retour.

## Pour COORD2 : pg_cron toutes les 5 minutes
Un passage à vide de `josan_wachen_pruefen` prend 1,1 ms (au plus 1,3). Avec 40 veilles ouvertes et rien de neuf : 1,5 ms (au plus 2,7). Mesuré sur PGlite, pas sur la base de production.

## Ce que la personne voit
1. Dix-huit gestes du bureau. Avant le oui, la carte montre les noms et le texte.
   - Écrits par la porte du module, avec un retour : Ist-Zeiten, Tankbelege, Leistungsnachweise, Dokument, Aufgabe zuweisen, verschieben, ablehnen, Abteilung fragen, Fahrzeug zuweisen, Werkstatt-Termin.
   - Une nouvelle à la personne, le retour propose une seconde nouvelle : Rückgabe, Besatzung, Übergabe-Protokoll.
   - Abweichung : entre au registre de la Qualität. Pas de retour, et la carte le dit avant le oui.
   - Josan montre les faits et ouvre l'écran, la personne décide là : Tankanfrage, Urlaub, Krankmeldung, Material nicht erhalten.
2. « Kopiere die Woche », « Fülle die offenen Posten », « Such Ersatz » : la phrase passe au Planungsassistent de S6. Pas de second moteur.
3. Ces ordres, les rappels et les veilles se comprennent en allemand, français, anglais, turc, polonais et roumain. Josan répond en allemand.
4. Un nom que l'app ne connaît pas arrête l'ordre. Avant, la demande partait à toutes les personnes concernées, aussi en allemand.
5. « Sag mir, wenn … » veille aussi sur une Bestätigung, un Nachweis qui expire, un TÜV et le Mindestbestand.
6. Un ordre exécuté par Josan, et son retour, entrent dans ENTSCHIEDEN. Avant ce lot, la réponse était non.

Sous la Stufe 3, rien ne change : Josan prépare, la personne envoie.

## Joué, sur ce sha
- `josan-handeln-1223` + `modules/assistent` + `lib/assistent` + `lib/smart` : 2287/2287.
- `planspielFassung` + `planenSmart` : 1087/1087.
- `smart` + `notifications` + `einsatzsteuerung` : 2414/2414.
- En UTC, les bancs des gestes, des langues, des veilles, d'ENTSCHIEDEN et du Verlauf : 431/431.
- Ajoutée après ces passages : la scène Chromium de l'Abweichung, 360 sombre et 768, verte. Le code n'a plus changé.

## Pas joué, à savoir
- La suite entière ; l'app complète (App.jsx) avec la clé allumée ; pg_cron réel.
- Dans le navigateur : Ist-Zeiten en quatre langues, le nom inconnu, la Woche et l'Abweichung. Les autres gestes sont essayés sur les vraies portes, sans navigateur.
- L'entrée dans ENTSCHIEDEN est essayée sur le Teil et la réponse de Josan, pas dans la ville ouverte.
- Le Werkstatt-Termin ne bloque pas le véhicule ce jour-là ; la carte le dit.
- Une demande de tâche partie des écrans de S6 (`RelaisKnopf`, `PlanungsPanel`) n'entre pas encore dans ENTSCHIEDEN.
- La liste d'exclusion des bancs PGlite reste à régénérer par COORD4 (ajouter `wachen-fakten-pglite`).

## Fichiers d'autres fenêtres touchés, très petit
- S7 : `direkt/teile/entschieden.js` (deux actions lues dans le Verlauf). Aussi `modules/verlauf/aktionen.js` (un libellé).

## Trouvé chez d'autres
- S6 : `IstLuecken` dans `legacy/App.jsx` reçoit `weekEinsaetze(week)` sans `date`. Chaque Schicht y compte donc comme « ohne lesbare Uhrzeit ».
- S6 : six fichiers `.basis-entlasten-24618-*.jsx` sont commités par erreur. Je n'y ai pas touché.

---

# PRÊT · S2-HANDELN · lots 1 à 5 (23.12.2026)

- Branche `c4/smart-josan-handeln-1223`, sha `f6876a553de`. Base `c8df5beecde` + S7 `e783488af57`.
- Clé `josan:zwilling_eins_1223`, livrée AUS. Rien n'est posé, aucune clé n'est allumée.
- Migrations avec retour, à poser **avant la clé**, dans l'ordre : `20261223300000`, `20261223301000`, `20261223302000`, `20261223303000`. Retour : de 303000 à 300000. 303000 ajoute une tâche pg_cron, `josan-wachen`, toutes les 5 minutes.

## Ce que la personne voit
1. « Jeden Freitag um 15 Uhr: … » : un ordre permanent du compte, préparé au serveur, avec une cloche et son résultat.
2. Deux appareils disent oui ensemble : un seul envoi. Le serveur se tait : rien ne part.
3. Une question à un autre profil : une seule réponse gagne, elle revient dans la Lage de qui demandait.
4. Avant le oui, la carte montre les noms et le texte exact de la nouvelle. « Erinnere alle, die noch nicht bestätigt haben » trouve les personnes.
5. « Tausche A und B am … » : les deux lignes ou aucune, chaque personne jugée sur sa nouvelle place, avec le retour.
6. « Erinnere mich morgen um 8 an … », « Sag mir, wenn der LN Hanau da ist » : le serveur sonne une fois, même app fermée.
7. Après un retour en arrière, la seconde nouvelle attend son propre oui.

À savoir : tant que « Erinnern / Nachricht senden » et « Im Plan schreiben » sont sous la Stufe 3 dans le Regler, Josan prépare et ouvre l'écran ; il n'envoie pas.

## Joué
- Essai Chromium, deux appareils, vrai Postgres (PGlite), clés de production H96 : 8/8. 360, 768 et 1440, dont une vue sombre.
- `josan-handeln-1223` à Berlin : 71/72, le rouge était l'attente d'un de mes bancs ; corrigée, ce banc est vert seul (6/6). Deux tests ajoutés ensuite, verts.
- `modules/assistent` + `lib/assistent` : 1745/1745 (UTC). À Berlin 1744/1745 avant la correction ; `modules/assistent` rejoué ensuite 411/411.
- `smart` + `notifications` + `bestaetigung` + `smart-srv` : UTC 1564/1564 ; Berlin 1563/1564, `lage-schnell2-1220` a dépassé 20 s, vert seul (12/12). `smart` rejoué après le dernier changement : 377/377.
- `einsatzsteuerung` : 1333/1333 (UTC sur l'état d'avant le dernier changement, Berlin sur les lots 1 à 3).

## Pas joué, à savoir
- La suite entière ; l'app complète (App.jsx) avec la clé allumée ; pg_cron réel.
- La cloche ouvre l'assistant sur « Unterhaltung », pas directement sur « Heute ».
- L'échange dans le plan est essayé par ses tests, pas dans le navigateur.
- La liste d'exclusion des bancs PGlite n'est pas régénérée : son script demande `paie-garde.wache.mjs`, absent de ma machine. À lancer par COORD4 pour `dauer-`, `lauf-`, `relais-`, `wachen-pglite` et `handeln-browser`.

## Fichiers d'autres fenêtres touchés, très petit
- S7 : `lib/assistent/` (`auftragAusSatz`, `auftragLauf`, `planTuer`, `planZurueck`), `AssistentFrage`, `AuftragKarte`, `AuftraegeListe`, `HeuteReiter`, `handelnTueren`.
- S5 : `smart/components/Lage.jsx`. Aussi `PlanungsPanel.jsx` et `NotificationBell.jsx`.

Captures : `docs/plan-1217/compte4/captures/zwilling-1223/s2-*.png` (noms inventés).
