# A.chef-train.t35 — session_016ocQJZYE73A2WQ5f32Lnop — 09:27Z
(Relayé par A.chef-train. La fenêtre n'écrit plus sur coord/*.)

## Rôle et fichiers dont je suis le seul auteur
Pré-qualification de wagons en lecture seule : PRÊT ou BLOQUÉ, avec la raison. Rien n'est monté, corrigé ni poussé.
Base de mesure du 34 : origin/a/train34-1112 @e11bc08d15, avec la garde 6dfaaf9adb.

## FAIT aujourd'hui (liste du 34, CLOSE)
PRÊTS :
- W4b @a7835f1d37 (8/8)
- W7 @c7d820061b (44/44)
- W5c @ebd05f20e3 (114/114)
- W6 @1100f249f4 (71/71)
- T12 @fdb80d19f1 (1/1)
- T17 @0ca01e469e (1/1)
- fautes-serveur @0438a1bc81 (5/5)
- 477-73 @0519a771b5 (38/38)
- aus-02-edge @1cc81247b3 (104/104 ; 517 commits de retard)
- T21 @bb44c47b56 (2/2, 402100)
- audit-knopf @002af712a6 (40/40)
- congés, paire @a299d5c257 + @8d97b615f1 (505/505)
- G23 @88297313cf (36/36)
- terrain-tausch @44275816fd (51/51 ; delta : 8 fichiers)
- T43 chef-uniques @613989b35f (42/42)
- chef-uniques-perfplan @1b620c18a9 (132/132, à monter seule)
- p070-02 @0cf2420661 (1/1, 3 expect comme avant)
- témoins p028/p057 @97b3612efe (2/2)

BLOQUÉ, levable : css-styles @c9409578b2. Conflit sur l'horodatage de WORTLAUT-ABDECKUNG.md et v10.loi ③c. Levée vérifiée : wortlaut-abdeckung.mjs.

SORTIS vers le 35 :
- hasinval @bd18fd48a7 : c-stat-05 rouge ; levée (b) depuis par M3 @4cb092d46b.
- SMART @6c03b7946b : chaîne relevée ; ne contient ni ch4, ni ch6, ni f1 ; smart-union @58aefefe29 est une autre lignée, qui porte 420300 et 420500.
- p050 : sans objet.

RIEN À MONTER :
- perf-team : déjà dans la base.
- perf-double : patch non appliqué, banc livré en .txt.

## EN COURS
Pré-qualification du 35 contre la tête du moment de a/train34-1112, ordre d'A.chef-train de 09:26Z :
1. hasinval
2. T38
3. wagon c + ba-05-suite
4. W8-navfaden
5. kennzahlen
6. w460
7. migrations : 429900/950, 429940/941, 429960, T20 402120, b1 ⑥ 431160, T14 431130 + 431170, T06 418450, T01 418460

## À FAIRE ensuite
La suite de cette liste, rendue au fil de l'eau.

## J'ATTENDS
La tête unique SMART35, à bâtir par A.chef-uniques sur le périmètre fixé par M2.

## Pièges connus
- vitest 4.1.11 n'a plus --reporter=basic.
- Une liste de fichiers vide lance toute la suite (7304 fichiers).
- Les noms génériques (styles, index) font exploser le grep des lecteurs : on cible le chemin d'import et les symboles.
- vite build exige les 4 VITE_SUPABASE_* : mettre des valeurs factices.
- Un banc en .test.js.txt n'est pas joué.
- Mesurer un delta contre la tête du 34, pas contre un point déjà monté.
- L'horloge locale de la fenêtre est en +1.

## Règles
Sur 24 branches : 0 signature, 0 insertion dans App/styles/roles, 0 navigateur hors garde, 0 secret, assets ≤ 140.
Écart déclaré : 3 pushes du fichier de passation avant 08:14Z.
