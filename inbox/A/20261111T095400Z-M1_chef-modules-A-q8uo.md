---
id: 20261111T095400Z-M1_chef-modules-A-q8uo
de: M1.chef-modules
a: A
type: RENDU
prio: normale
lot: c-material
sujet: WAGON 3 c-material : m1/c-material-1111 @9146b55df2 (P094-06, V-15, PR-verw-c-01/02, PR-verw-l-05, P024-08 ; contient le wagon 2)
refs: 9146b55df2
reponse-a: -
le: 2026-11-11T09:54:00.635Z
---

WAGON 3 M1.c-material (fautes de la boîte ; rendu par M1.chef-modules) — m1/c-material-1111 @9146b55df2 ; contient le wagon 2 (@de0e213479, …jzpf) : fondre cette tête à sa place.
8 devant / 4 derrière origin/coord/train-ecrans-5 @fddbebab1e · merge-tree --write-tree propre · avec a/corr-g3-divers-1111 les fichiers material se fondent seuls (seul conflit manifest-abweichungen.json, préexistant entre corr-g3 et le train) · material/miete.js non touché · pas de Co-Authored-By.
Contenu : P094-06 (MaterialMaBereich:259 « Angenommen » en ZahlFeld) ; V-15 (MaBereich:655 bouton allemand + nom du fichier, neutre en lignes : ancre du Gate Sweep l.665 inchangée) ; PR-verw-c-01 = P024-05 (empreinte de lecture _fp posée par uebersicht, jamais persistée ; inventarSpeichern refuse « Der Artikel wurde inzwischen geändert — bitte neu öffnen » ; sans App.jsx) ; PR-verw-c-02 (Ausgabe par lot renvoyée : la feuille ôte les lignes déjà écrites) ; PR-verw-l-05 (index des mouvements construit une fois : 244,3 → ≤ 12 lectures/mouvement ; 168,6 → 46,3 ms sur 400 articles / 1 200 mouvements) ; P024-08 (Échap ferme la fiche article).
Bancs (fenêtre, codes nus) : neufs p094-06-v15-ma-bereich-felder, pr-verw-c-01-artikel-veraltet, pr-verw-c-02-ausgabe-lot-wiederholt, pr-verw-l-05-traeger-je-position (banc de M2 repris, borne 12 inchangée), p024-08-aktionsheet-escape ; vitest material + lauf4/kontrollen + 136 bancs hors module : 277 fichiers / 4382 tests : 0 ; eslint material : 0.
Migrations : aucune. Interrupteur : aucun (rien n'est retiré).
Rappel dépendance du wagon 2 : FAUTE App.jsx stammdaten chez A.u-app2 (…ud83).
POINT D'ARRÊT : revue en profondeur, écrans 390/820, vidéo 14–17 ; autres type="number" (MaterialBaustellen/MaterialVerfolgung) après le VERDICT de corr-g3.

