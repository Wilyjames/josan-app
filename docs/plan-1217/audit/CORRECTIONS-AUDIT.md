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
| A13 | DOSSIER 12-05/12-18 | « Ausfall » et « schwere Warnung » adressés au profil chefin en dur (ereignisse.js:31-32, benachrichtigung.js:58) : l'escalade ne part jamais → destinataires depuis le catalogue/role_permissions | P (après H6 : AVANT H6) | donné 00:56 |
| A14 | DOSSIER 14-40/14-50 | Projekte : zulaessigkeit.js:38-40 « für alle Bereiche » contredit niveau4.js et le plafond 2 (600000). Projets = jamais automatiques | B | donné 00:56 |
| A15 | DOSSIER 12-33 | L3 520000 : réponse sur version dépassée compte comme répondue (limite connue, clé AUS, même juge que le tick existant → PAS une régression, ne bloque pas la pose m) | TERRAIN (après A4) | file |
| A16 | DOSSIER 13-21 | source périmée → décision « attend » au lieu d'être invalidée ; schluesseNachQuellen sans appelant | QUELLEN | donné 00:56 |
| A17 | DOSSIER 12-04 | id auftrag_geaendert ≠ serveur sperrpause (double compte) ; geldAuftrag.js sans importeur (Geld = paie ? lire la fiche, NE PAS toucher la paie) | P | donné 00:56 |
| A18 | DOSSIER 12-27 | notification « was » = ids internes (benachrichtigung.js:69) → libellés allemands | P | donné 00:56 |
| A19 | DOSSIER T6 | 21 clés de correction absentes des allumage-pose-*.md + ETAT chat_ereignis_1219 | C | donné 00:56 |
| A20 | DOSSIER 13-22 | aucun détecteur de sources contradictoires | QUELLEN (après A16) | donné 00:56 |
| A21 | DOSSIER | Vernetzung plafonne à 4 (ausfuehren.js:49, niveau 5 = 4) | B | donné 00:56 |
| A22 | DOSSIER | anschluss/signale.js:45 force domaene "personal" (véhicule/lit/matériel/bureau jamais) | P | donné 00:56 |
| A23 | DOSSIER | selbst.js:44-45 « 661/104/765 » périmé après AUTO-MAX → compter, pas écrire en dur | SELBST (après VITESSE 4) | donné 00:56 |
| A24 | DOSSIER | 4 LANGUE d'AUDIT-14-15 (« Tür », « Geste ») | C (avec LANGUE) | donné 00:56 |
