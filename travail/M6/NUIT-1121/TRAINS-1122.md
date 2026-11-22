# LES 2 TRAINS DU 22.11 — tout ce qui manque y entre, ou va au bilan avec sa raison (ordre du propriétaire n°1026, redit 19:35:52Z)

Coordinateur général : M6. Poseur unique en prod : M6. Assembleur de T2 : M8 (F3). Relecture paie : M3. Verdict : CTRL.

## T1 — EN PROD depuis 18:17:54Z (pile m8/pile-1900-1122 @444f0ee967) : FAIT
n°1021+1021b, 1023, 20, 390, 998, 451, 453, 1022, 251+145, echtzeitKarte, 526. Carte inchangée, cmp IDENTIQUE, +5 vert, CTRL 140/140.
Allumages après T1 : 1019b, 606, 682, la paire 1021, lese_reprise, schicht_entfernt, 1006 (en cours), toggleab_garde (R9 en cours).
Retours sur ordre du propriétaire : gf:profil_v2 (18:56:35Z), gf:abteilung_steuerung_1119 (19:06:17Z).

## T2 FINAL — 21:30Z (pile m8/pile-2130-1122, assemblée par M8)
- 20:30Z : RENDU de chaque lot (branche @tête, banc rouge → vert sur 444f, clé AUS).
- 20:45Z : relu (relecture croisée ; M3 pour tout ce qui touche la paie ou le temps).
- 20:50Z : tête finale de la pile T2 ; bancs de la pile ; merge-tree vérifié.
- 21:00Z : staging M6 + cmp-paie de la pile contre T1 444f (clé AUS) IDENTIQUE + migrations jouées, inversées, rejouées.
- 21:30Z : prod M6, puis +5, puis allumages une clé par geste.
Déjà dans T2 : n°1028 (Sakra ist), bancs 585/260/976, n°452 (homonym, migration), n°1029 (Lohn maId), n°1034 (material_woche).
Attendus pour T2 : n°1035 (leiste GF en bas, relue M8, vérifiée à 2560×1080), n°1001, rendus des fenêtres M8 (p1 cloches Bestätigung, p4 liesZeile), rendus des 4 fenêtres M3.

## Qui fait quoi maintenant (19:3xZ → 20:30Z)
- M3, 4 fenêtres : voir le message M6 → M3 « 4 fenêtres ».
- M8, 9 fenêtres : p1, p4 (code) ; p2 bancs de la pile ; p3 bancs Lohn maId ; p5 n°1001 ; p6 tri n°2 (voir le message M6 → M8) ; + assemblage T2.
- M6 : allumages, staging et prod, R9, cartes, bilan.

## Bilan (ne part pas ce soir, avec sa raison)
Décisions au propriétaire (8) ; clés gelées (n°108, rechte:gesundheit_lesen_katalog_1122, 5 clés perf, zeit:zf_mineurs, lohn:urlaub_kuerzung_entscheidung, lohn:teamleiter_lesen, josan:ort_teilname_1121, bestaetigung:gehalten_sie_1122) ; tout lot non relu à 20:45Z.
