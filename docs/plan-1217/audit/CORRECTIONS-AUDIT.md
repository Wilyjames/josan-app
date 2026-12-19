# Corrections issues de l’audit final V2 — file COORD

Règle : chaque correction derrière une clé AUS (AUS = octet), un banc sur le chemin réel, PRÊT au COORD, entre dans la pose n suivante.

| id | source | correction | à qui | état |
|---|---|---|---|---|
| A1 | C §10.4 | E-1/E-2 « Heute zuerst » : mitAudit104 sans appelant → monter à l'écran | V2 | donné 00:53 |
| A2 | DOSSIER T2 (1) | aucun écran ne crée/décide un dossier (dossierSpeichern/entscheiden/vorpruefen sans appelant .jsx) | RACCORD (après raccord-js) | file |
| A3 | DOSSIER 16-38 | banc Rückweg 16.6 à mettre sur le chemin réel (pas ausfuehren.js isolé) | DOSSIER | file |
| A4 | DOSSIER 16-52 | exclusivité lit/véhicule/article entre deux demandes | TERRAIN (après preuve noms) | file |
| A5 | DOSSIER (4) | cadre de réponse Josan (rahmen) calculé jamais affiché — AssistentFrage.jsx ÉPINGLÉ : passer par un hôte hors épingle | RACCORD | file |
| A6 | DOSSIER (5) | « Personal einstellen? » : folgewochen null en dur assistent.js:88 → déficit réel | RACCORD | file |
| A7 | DOSSIER (6) | 5/6 questions 15.3 sans calcul (nachEntscheidungAntworten sans appelant) | RACCORD | file |
| A8 | DOSSIER (7) | Ergebniskontrolle sur copie seulement | V2 | file |
| A9 | DOSSIER (8) | rueckkehr.js / slotBelegung sans appelant | V2 | file |
| A10 | DOSSIER 16-49 | deux moteurs 16.8 divergents (vertraege.js:120 vs neuberechnen.js) — voir aussi C2 168-purete 1e0c4e75f3 | V2 | file |
| A11 | DOSSIER 15-26 | en-tête assistent.js annonce anwendungPruefen jamais appelé | RACCORD | file |
| A12 | DOSSIER T6 | audit_14_15_1219, audit16_1218, perf:lauf_worker_1218, g7_vorpruefung_1218, neuberechnen_1219 absentes des allumage-pose-*.md | C | donné 00:55 |
