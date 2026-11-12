# FENÊTRES (état de la synchro du 12.11 06:20-06:45Z + mises à jour). Compte d'A sauf mention.
Les sessions du compte A ne sont joignables QUE par le bus depuis M2.

| adresse | session | rôle | travail en cours |
|---|---|---|---|
| A (coordinateur) | session_016ocQJbH7Ku9QmZL6sSaMP1 | trains en prod, poses, interrupteurs, propriétaire | voir ETAT.md |
| A.chef-train | session_016ocQJabyNK7VJgjiDwn7Wz | montage des trains et des express, GO | express 33b (BA06-B2 ①), train 34 sur a/train34-1112 (sans migration d'abord, échéance 08:45Z) ; fenêtres : zero (2e passe zéro rouge), t34 |
| A.chef-train.zero | session_016ocQJcRGEocUcgPGHn1nWu | inventaire zéro rouge | docs/ZERO-ROUGE-1112.md sur a/zero-rouge-1112 @7292d84dca ; 2e passe sur la 33a |
| A.chef-lib | session_016ocQJb7jWixiJbn1AGmK8s | src/lib, instruments, garde navigateur | file : T18 (A.t18), T21 (A.t21), puis T43/T37/T20, + T19 T23 T24 T25 T26 T40 T41 T44 ; 34 : supabase-ohne-rueckfall @dcc84728e8, hook dist factice @bc2aee53ee, lauf4-zero @841920dc50, spiegel-inkrementell, demo-welt-netz |
| A.chef-uniques | session_016ocQJbAK3xyVBTf2pLvKnF | App.jsx, styles.js (jeton prêté à M3.chef-css), roles.js | T36 (sortir les gros écrans d'App.jsx) + toutes les FAUTES de ces 3 fichiers |
| A.u-app1 | session_016ocQJbBto8E16FLqaSqETL | App.jsx | P027-5, P067-5, p047 (navigateur, dans un arbre avec garde) |
| A.u-app3 | session_016ocQJZpkXUU1GqQqbfaoRX | App.jsx (2e fenêtre) | wagons f, g, h pour le 34 |
| A.mig | session_016ocQJZK4r6Y2NegHutHNZx | relecture des migrations, sondes, ordre de pose | ordre 34 (418400 SORTI 08:10Z, 429420 ENTRE, 429430 sous AUS ou hors) : 429000 → 429100 → 429200 → 429300 → 429320 → 429400–429440 → 429500 → 429520 → 429530 → 429700 → 429810 → 429820 → 429840 → 429850 → 429880(HORS, décision) → 429942 → 429944 → 431000 ; + RENDUS de la file |
| A.t37b | session_016ocQJcNQr9cCZ5oEYpWC82 | T37-bis (ArbZG : 3 correctifs avant EIN), extension 402180 | wagon du 35, chef : A.chef-lib |

## Autres comptes (bus seulement)
- M1 (coordinateur M1) : ba-01, ba-02, ba-04, ba-05, ba-11… ; file T01–T11, T42, T47, T48 ; H-MAT-VERLUST (M1.ba-05).
- M2 : SMART + Josan (fenêtres smart-f1…f4, reste-non-fait, reste-partiel), chef-serveur-2, chef-profils-2 (preuves des interrupteurs), chef-preuves, fautes-app, fautes-serveur, fenêtre sceaux ; file T12–T17, T22, T38.
- M3 : chef-css (jeton styles.js : m3/css-styles-1111), chef-perf ; file T27–T35, T39, T45, T46 ; 5 fenêtres d'audit CSS en attente de la garde (elle est en prod : elles peuvent reprendre dans un arbre @bcf6e6d236).
