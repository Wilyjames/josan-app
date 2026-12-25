# Ce qui part tout seul après 24 h (clé `vernetzung:alle_tueren_1225`) — FONCTIONS-1, 25.12.2026

**Pour le Chef, en court** (à jour avec ton ordre du 25.12. : planification et salaire = toujours des propositions)

**Un seul Ablauf agit encore seul** si personne ne dit « Einspruch » pendant 24 heures :

| Ablauf | Ce que l'app écrit |
|---|---|
| Anfrage als Aufgabe | la question d'une personne devient une tâche du bureau |

**Tout le reste attend un « Ja »**, sans délai, et rien n'est écrit avant :

| Ablauf | Qui dit Ja |
|---|---|
| Freies Fahrzeug zuteilen | Einsatzleitung |
| Fahrgemeinschaft anpassen | Einsatzleitung |
| Ersatz für die Schichten, nächste freie Person | Einsatzleitung |
| Schicht abgelehnt, Material-Prüfung läuft ab | Einsatzleitung |
| Arbeitszeiten gesammelt feststellen | le métier qui les fait aujourd'hui |
| Nachweis, TÜV, Führerschein laufen ab | le métier qui les fait aujourd'hui |
| Projekt anlegen, Projekt-Dokumentation, Erinnerung an einen Aushang | le métier qui les fait aujourd'hui |

Un autre compte lit la proposition et « Das entscheidet: Einsatzleitung. », sans bouton. Un échange de Schicht approuvé (« Tausch ») n'entre plus seul dans le plan non plus. Si l'Einsatzleitung dit Ja pour un véhicule, l'app garde son Ja et l'écrit dès que le Fuhrpark ouvre l'app ; elle le lit tout de suite.

**Combien le premier jour ?** Zéro vieux cas. L'app note d'abord ce qui est déjà ouvert et n'y touche pas. Dans la maison inventée : 125 cas étaient déjà ouverts, 0 pris.

**Où appuyer sur « Einspruch » ?** Un seul appui, sur la ligne « Angekündigt » : dans la Lage (sous « Bei dir »), en tête de « Zwilling-Steuerung », dans la cloche ouverte (clé `zwilling:angekuendigt_1225`, train 52). Ce qui est déjà fait : « Heute passiert », bouton « Rückgängig ».

**Ne partent pas seuls aujourd'hui, seulement si le Chef règle ce niveau** : Fakt für die Bewertung, Projekt archivieren, Nachtrag ohne Nachweis (réglé à « Vorschlag »).

**Technique** : deux migrations avant l'app. `20261224019700_tueren_nur_neues_1225.sql` (seulement les nouveaux cas) et `20261224020000_nur_vorschlag_haelt_1225.sql` (un ordre de planification ou de salaire déjà annoncé redevient une question ; suit la clé `planung:nur_einsatzleitung_1225`).
