# Ce qui part tout seul après 24 h (clé `vernetzung:alle_tueren_1225`) — FONCTIONS-1, 25.12.2026

**Pour le Chef, en court** (à jour avec ta correction du 25.12. à 14:55 : planification et salaire = par standard une question, et tout se règle, automatique compris)

**Par standard, un seul Ablauf agit seul** si personne ne dit « Einspruch » pendant 24 heures :

| Ablauf | Ce que l'app écrit |
|---|---|
| Anfrage als Aufgabe | la question d'une personne devient une tâche du bureau |

**Par standard, la planification et le salaire attendent un « Ja »**, sans délai. Rien n'est écrit avant. Chaque métier dit Ja pour son propre travail, avec ses boutons d'avant :

| Ablauf | Qui dit Ja |
|---|---|
| Freies Fahrzeug zuteilen | Fuhrpark, ou Einsatzleitung |
| Fahrgemeinschaft anpassen | Fahrgemeinschaft, ou Einsatzleitung |
| Ersatz für die Schichten, nächste freie Person | qui peut écrire le plan |
| Schicht abgelehnt, Material-Prüfung läuft ab | le métier qui les fait aujourd'hui |
| Arbeitszeiten, Nachweis, TÜV, Führerschein | le métier qui les fait aujourd'hui |
| Projekt anlegen, Dokumentation, Aushang | le métier qui les fait aujourd'hui |

**Si tu règles un Ablauf sur automatique (4)**, il est annoncé, attend 24 heures, puis s'exécute ; « Einspruch » l'arrête et « Rückgängig » le défait. Cela vaut aussi pour la planification.

**Salaire** : trois Abläufe peuvent maintenant partir seuls si tu les règles à 4, parce qu'ils ont un Rückgängig : geklärten Fall für den Lohn freigeben, Lohnabzug des Kraftstoffs bestätigen, genehmigten Vorschuss abziehen. Un geste sans Rückgängig reste à 3 au plus (Sammel-Freigabe, Monatsabschluss, Konditionen). « Büro-Stunden prüfen » reste à deux personnes. **Lexoffice n'est jamais automatique.**

**Combien le premier jour ?** Zéro vieux cas. L'app note d'abord ce qui est déjà ouvert et n'y touche pas. Dans la maison inventée : 125 cas étaient déjà ouverts, 0 pris.

**Où appuyer sur « Einspruch » ?** Un seul appui, sur la ligne « Angekündigt » : dans la Lage (sous « Bei dir »), en tête de « Zwilling-Steuerung », dans la cloche ouverte (clé `zwilling:angekuendigt_1225`, train 52). Ce qui est déjà fait : « Heute passiert », bouton « Rückgängig ».

**Ne partent pas seuls aujourd'hui, seulement si le Chef règle ce niveau** : Fakt für die Bewertung, Projekt archivieren, Nachtrag ohne Nachweis (réglé à « Vorschlag »).

**Technique** : le serveur porte `20261224019700` (seulement les nouveaux cas), `20261224020400` (un ordre déjà annoncé redevient une question tant que l'automatique n'est pas choisi), `20261224020700` (automatique seulement si c'est voulu) et `20261224020800` (le Ja revient aux métiers). La clé `planung:nur_einsatzleitung_1225` ne règle plus que ce qui part seul.
