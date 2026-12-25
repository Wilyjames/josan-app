# Ce qui part tout seul après 24 h (clé `vernetzung:alle_tueren_1225`) — FONCTIONS-1, 25.12.2026

**Pour le Chef, en court**

Huit Abläufe agissent seuls si personne ne dit « Einspruch » pendant 24 heures :

| Ablauf | Ce que l'app écrit |
|---|---|
| Fahrzeug zuteilen | le véhicule proposé pour un jour à venir |
| Fahrgemeinschaft anpassen | enlève du trajet une personne qui n'est plus au plan ce jour-là |
| Anfrage als Aufgabe | la question d'une personne devient une tâche du bureau |
| Nachweis läuft ab | ouvre la chaîne de renouvellement, avec ses tâches |
| TÜV läuft ab | ouvre la chaîne de renouvellement, avec ses tâches |
| Führerschein läuft ab | ouvre la chaîne de renouvellement, avec ses tâches |
| Material-Prüfung läuft ab | ouvre la chaîne de renouvellement, avec ses tâches |
| Ersatz für die Schichten | ouvre la chaîne « Ersatz » pour les Schichten touchées |

**Combien le premier jour ?** Zéro vieux cas. L'app note d'abord ce qui est déjà ouvert et n'y touche pas : ces cas restent à leur écran, comme avant. Seul ce qui naît après l'allumage est annoncé, et rien n'est écrit avant 24 heures. Dans la maison inventée : 125 cas étaient déjà ouverts, 0 pris ; deux cas nouveaux ensuite, tous les deux annoncés, écrits après le délai, puis repris par « Rückgängig ».

**Où appuyer sur « Einspruch » ?** Un seul appui, sur la ligne « Angekündigt » : dans la Lage (sous « Bei dir »), en tête de « Zwilling-Steuerung », dans la cloche ouverte (clé `zwilling:angekuendigt_1225`, train 52). Ce qui est déjà fait : « Heute passiert », bouton « Rückgängig ».

**Attendent toujours un oui, jamais seuls** : Projekt anlegen, Projekt-Dokumentation, Schicht abgelehnt, Arbeitszeiten gesammelt feststellen, Erinnerung an einen Aushang.

**Ne partent pas seuls aujourd'hui, seulement si le Chef règle ce niveau** : Fakt für die Bewertung, Projekt archivieren, Nachtrag ohne Nachweis (réglé à « Vorschlag »).

**Technique** : la migration `20261224019700_tueren_nur_neues_1225.sql` est posée avec la clé, avant l'app. Sans elle, les portes qui agissent seules ne prennent rien.
