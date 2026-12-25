# `zwilling:dossier_1225` — un dossier, du problème à la preuve

**État livré : AUS** (ordre du Chef du 25.12.2026, 01:48 et 01:56 ; concept : `docs/plan-1217/compte4/reprise-1224/DOSSIER-SMART-1225.md`). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : tout reste comme avant, dans la ville comme dans l'app.
- **AN, dans la ville** (`host/buehne.js` envoie `ZUSATZ.dossier1225` avec chaque lecture, la dernière gardée comprise ; `seite/ruhe-grund.js`, `DOS.an`) :
  - la bande des neuf moteurs garde sa place et sa hauteur, en trois groupes repliables : Verstehen, Entscheiden, Kontrollieren (`seite/motoren-vorn.js`) ;
  - chaque moteur dit d'abord ce qu'il pense du cas ouvert ; sans réponse, il ne dit rien ;
  - « Jetzt | Danach » : la même carte, une touche, les lieux qui changent s'allument (`seite/dossier-stadt.js`) ; jaune tant qu'une Zusage manque, vert seulement quand rien ne manque ;
  - rien ne bouge sans événement ; mouvement réduit = état final.
- **AN, dans « Smart »** (`src/modules/wilyPlattform1224/`) :
  - « Im Zwilling ansehen » et « Probe starten » emportent le dossier (`daten/smartDossier.js`, `dossierWeg.js`) ; au retour, la liste ouverte, les cases décochées et la hauteur de la page sont là ; le plan a changé entre-temps : une phrase le dit, rien n'est repris en silence ;
  - « Noch 3, dann ist deine Woche fertig » (`WegZurNull.jsx`) : trois étapes au plus, une ouverte avec les boutons du registre ; réglée, la suivante s'ouvre seule, le résultat reste avec « Rückgängig ». La liste n'est pas entièrement lue : pas de nombre, et ce qui manque est nommé.
- D'autres fenêtres lisent la même clé pour leur part (voir le concept).

**Migration** : `20261224017300_gedaechtnis_loesungen_1225.sql` (la mémoire du compte reçoit la liste « loesungen » ; inverse dans `supabase/rollback`). Sans elle, tout marche et les choix restent sur l'appareil. **Droits** : aucun nouveau ; la relecture lit ce que le profil peut déjà lire.

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/dossier-schalter-1225.test.js`, `src/modules/planspielFassung/host/__tests__/host.test.js`.

**AN, « Ein Ziel, drei Pläne »** (`src/modules/zielPlan1224/nachJa.js`) : « Was passiert nach dem Ja? » en cinq lignes (Wochenplan, Material, Unterkunft, Fahrten, Team informieren) ; « Einsetzen und alles mitregeln » fait les cinq en un appui, message au Team compris ; un seul « Rückgängig ». Plan changé entre-temps : rien n'est écrit, la semaine se relit et les trois plans se refont. Essai : `src/modules/zielPlan1224/__tests__/nach-ja-1225.test.js`.

**AN, le dossier en main donne le but des trois plans** (`src/modules/zielPlan1224/dossierZiel.js`) : seules les Schichten cochées sont cherchées ; lieu, heure et places ouvertes se relisent dans le Wochenplan ; la variante choisie et la preuve (« eingetragen », « gesendet », jamais « geprüft ») retournent dans le dossier ; une Probe n'écrit rien. Dans la ville, « Neue Baustelle » ouvre toujours une Baustelle neuve ; avec `dossier: true` dans la demande, la page s'ouvre sur le dossier.

**AN, la voiture déjà inscrite** (`src/modules/zielPlan1224/fahrten.js` `zusteigen`) : qui complète une équipe monte dans la Fahrt déjà inscrite s'il y reste une place, dans le même « Ja » (règle et porte de ZWILLING-SMART-2) ; place prise entre-temps : le plan reste, la ligne dit qui et pourquoi ; « Rückgängig » fait redescendre. Une Fahrgemeinschaft se complète par son service : la carte le dit.

**Ne change pas** : les droits, le calcul, les portes d'écriture, l'envoi (celui de « Plan senden »).

## Côté ville (LOTS-VILLE)
- AN : `zielLegen({ dossier })` ouvre dans la ville le panneau du dossier : lieu, jour, mode ; Ausgangslage · Prüfen · Ergebnis ; les choses cochées ou non ; Machbarkeit ; le bouton qui règle et ses voisins ; Wily. Naviguer ailleurs ne le perd pas : « Dein Fall wartet hier · Fall wiederfinden ».
- Le but ne s'éteint plus en silence après 90 s : après dix minutes la ville ouvre la vue entière et propose de le retrouver.
- Retour : le dossier va dans la mémoire partagée (`src/lib/zwilling/dossierSpeicher1225.js`), puis événement `josan-dossier-zurueck` (detail = le dossier avec les choix faits dans la ville) ; `preventDefault()` par l'écran qui le reprend, sinon l'app va à `zurueck.view`.
- AUS : `zielLegen({ dossier })` rend false, rien ne part vers la ville.

Code : `src/modules/planspielFassung/josan/dossierPost.js`, page `seite/dossier.js`. Rien n'est écrit en base par le panneau ; les boutons sont ceux de `src/lib/zwilling/loesen`.

## La preuve après l'appui (ZWILLING-SMART-3 ; `src/lib/zwilling/loesen/beweis*.js`)

1. Après l'appui, l'app relit la source toute seule, avec la même règle que celle qui a montré le problème : le plan et les absences, les Zusagen, les Tankanfragen et Tankbelege, les Anträge, les Leistungsnachweise, le TÜV et les Führerscheine, le Mindestbestand.
2. Le problème est parti : « Gelöst um 14:05 · geprüft ».
3. Quelqu'un doit encore répondre : « Die Zusage von … fehlt noch. » ; « Eingetragen », « Gesendet », « Zusage fehlt », « Geprüft » sont dits chacun pour soi.
4. Le problème est encore là, ou revient dans la demi-heure : « Wieder offen: … », et les boutons de solution reviennent.
5. La lecture tombe : « Noch nicht nachgelesen » avec « Neu lesen ». Jamais un succès.

Fuhrpark, Material, Unterkunft et Fahrgemeinschaft (`beweis-ressourcen.js`) : jugés par le modèle qui a montré le problème, sur des sources relues. Une chose disparue ne compte comme réglée que si la source la connaît.

Rechnung, Zahlung, Lohn, Stunden, Durchführung, Nachweis et Schulung (`beweis-geld.js`) : jugés par le calcul des portes, sur des sources relues. Une Aufgabe donnée, ou un Termin de Schulung posé, dit ce qui manque encore, jamais « geprüft ».

Pour une cause sans lecteur (Kosten ohne Baustelle, Defizit, Projekt …), rien n'est affirmé : la ligne reste comme hier. La liste est dans `beweis-leser.js`.

6. Une ligne « wieder offen » passe en tête de la liste, chez « Mein digitaler Zwilling » et dans Smart (`zwillingNeu/kern/wiederOben.js`) ; sous « Alle zeigen », en tête de son groupe. Aucun nombre ne change.

**La personne est placée, son trajet ou son lit manque** (`beweis-rest.js`) : la phrase n'est pas « Gelöst » mais « Person eingeteilt · geprüft. Fahrt fehlt noch. ». Trajet : la règle de la maison Fahrgemeinschaft (Fahrt inscrite, ou « Auto » au plan). Lit : le besoin de la maison Unterkunft. Une source pas lue est dite « nicht gelesen ».

## Le lendemain (ZWILLING-SMART-3 ; `src/lib/zwilling/loesen/geprueft*.js`, `src/components/loesen/Geloest.jsx`)

1. Une chose réglée puis relue « geprüft » est notée dans une petite table du serveur (`zwilling_geprueft`, migration 20261224017800) : sa cause, son numéro, l'écran qu'il faut avoir et l'heure. Jamais un nom (il part en empreinte), un montant, ni une raison d'absence. Qui a l'écran la voit, le collègue aussi ; qui ne l'a pas ne la lit pas et n'y écrit pas. Après sept jours, elle est effacée. Sans la migration : seulement sur l'appareil.
2. Sous la liste, « Zuletzt gelöst » le montre avec l'heure, aussi le lendemain et sur un autre appareil.
3. Elle revient dans la liste : la source est relue d'abord. Seulement si le problème y est, la ligne dit « Wieder offen: war am … gelöst » et passe en tête.
4. « Rückgängig » l'enlève, pour tous.

## Il apprend des choix (ZWILLING-SMART-3 ; `src/lib/zwilling/loesen/gelernt*.js`)

1. Une personne prend souvent un autre bouton que le premier : la fois suivante, il est devant, et la feuille dit « Du nimmst hier meist die zweite Lösung. » avec « Vergessen ».
2. La règle : au moins trois fois (le seuil de `josan.lernen`), et plus souvent que tous les autres choix réunis. Reprendre la première solution la ramène.
3. Seul l'ordre change : aucun bouton ne part, aucun n'est appuyé tout seul. « Aufgabe an … » n'est pas compté, ni un « Ja » à Wily, ni un bouton de ligne (les autres solutions ne s'y voient pas), ni une première solution qui n'était pas possible.
4. « Rückgängig » reprend aussi le choix.
5. C'est à la personne et à son profil : gardé dans la mémoire du compte (`josan_gedaechtnis`), des noms de solutions et un nombre, jamais une chose ni un nom.
6. « Das habe ich gelernt » (clé `zwilling:ein_gedaechtnis_1224`) le montre et le compte avec le reste, avec « Vergessen ».
7. La ville : l'ordre appris n'est envoyé qu'à une page qui le demande (`lernt: true`), parce qu'elle doit montrer la raison.

## Material laut Sicherungsplan (A4, 25.12.2026)

- `planbedarf:<Dossier>` a maintenant sa relecture (`beweis-ressourcen.js`) : tant qu'un article n'est dans aucune Schicht, la fenêtre dit « Noch offen: Im Wochenplan fehlt noch … » et rend ses boutons, aussi après « Bestellung vormerken ».
- La commande est une tâche à part : réserver le reste ne la ferme plus. Une commande déjà ouverte chez le Material n'est pas notée une deuxième fois, qui que ce soit qui appuie (`bestellt.js`).
- Le profil Material ne lit pas la liste des Sicherungspläne (`schreiben.plan`) : il voit le besoin dès que les articles sont réservés dans le Wochenplan, ou par la tâche de commande.

## Dans « Heute » du Mitarbeiter (MA-TELEFON)
Après l'appui, la ligne réglée garde un « Rückgängig » (`src/modules/maHeute/knopfTun1224.js`, `components/LoesKnopf.jsx`) : PSA, Mitfahrt, Ist-Zeiten, Krankenschein. Seulement là où l'état d'avant revient exactement, par la porte de Wily ; une Schicht confirmée passerait à « unsicher », elle n'a donc pas ce mot. Trop tard ou refusé : la raison est écrite. AUS : comme hier.

## Retour de la ville (MA-TELEFON)
Au retour, « Mehr zur Lage » se rouvre et le cas d'où l'on vient est sous les yeux, « Mehr dazu » ouvert (`src/lib/zwilling/rueckStelle1225.js`).
