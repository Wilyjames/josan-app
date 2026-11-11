# RAPPORT — a/train-32b-assemblage-1111 (A.t32, assembleur du 32b)

Base : origin/coord/train-ecrans-5 @3ec56f5625 (32a en prod). Ordre d'A.chef-train (14:12Z) : les wagons propres SANS migration, dans l'ordre d'A.file §45–§48.

## Fondus (devant/derrière + merge-tree propres avant chaque fonte ; banc ciblé = fichiers de test du wagon ; invariants 22520/21440/1901 après chaque fonte ; 0 migration)
1. cueillette 970706d356, par cherry-pick -x → a66e7d633b. Bancs kostenmodell-* : 5 fichiers / 26 tests, code 0. ÉCART §7 : le cherry-pick a recopié les lignes Co-Authored-By et Claude-Session du commit d'origine. Le commit est déjà poussé, et le force-push est interdit : il reste en l'état. Pour les prochaines cueillettes : cherry-pick -n, puis un message propre.
2. rev-bestaetigung 084eef741a (41/41) · rev-ketten a463de00aa (56/56) · rev-abschluss 61c791bdf9 (37/37) · c-zeit w6 1840d4e856 (53/53) · c-dokumentation 83e89a1ad2 (115/115) · c-antraege 2 8f2c193b22 (49/49) · c-components 04b09ef22d (149/149) · l-revue-c 40c55fa8a4 (76/76) · c-lohn1 735d19d661 (183/183) · l-woche c59d957629 (1 commit, aucun banc à lui).

## Ajouts d'A (14:13Z–14:18Z)
- rev-datencenter 7d509df3fa : fondu, banc ciblé 30/30, code 0. l-revue-c, tête finale 1f3023d850 (lots 1 à 5) fondue par-dessus 40c55fa8a4 : 76/76, code 0. 0 migration.
- 424000 : dans l'arbre et « ausstehend » au manifeste. Elle se pose avec 424010 (mig32-pret, pas encore fondue), en ordre dur 424000 → 424010 et dans la même pose.
- Ne sont PLUS des rouges connus : bugs947/l15/josan-v2-001 ⑥ et audit-schirm-rendu, verts depuis 31d. Sur la tête, ces deux fichiers donnent 323/323, code 0. Un retour au rouge est donc un rouge neuf.
- Hotfix nav, Team Vollbild, Kraftstoff Leitstand, express-flotte : HORS 32b.

## Remesure A.file §49 (14:20Z)
- lot-j doku N+1 e37da43c46 : seul conflit, le registre (union) ; aucune migration neuve. Banc ciblé : 6 fichiers / 139 tests, code 0.
- rev-verlauf a1b35206fd : revert de 0a7e40a0e2, puis revert de 9e38f117b9, puis merge ; migrations 304000–304300 ; NACH_32 + 304000–304300. w4 + m02 + hygiene-base + 17 bancs verlauf : 24 fichiers / 222 tests, code 0. A.mig rejoue ensuite.
- ORDRE B pour plus tard (non commencé) : mig32-pret → git revert c17c9097a4 → tête de lot L ; c-eventlog ⑤ n: 76 avec l'union des cinq noms, jamais --ours ni --theirs. NON : lot D, lot G, lot-c-sid.

## Sortis
- rev-durchfuehrung 74b50e79c4 : mod-durchfuehrung-1111-uhrzeit-schreibweise ① rouge (1/68). C'est un témoin qui attend « 7:00 » alors que l'arbre écrit « 07:00 » : le défaut qu'il constate est déjà corrigé ailleurs. Retenté après c-zeit w6 : toujours rouge (1/7). Propriétaire : rev-durchfuehrung (le témoin est à faire suivre).

## Contrôles sur la tête
Chaîne : 0 partout (kontrollen 2 passages) · porte liens --plan --controle 0 · porte refus-motif-leer 0 · build 0 · imports relatifs absents : 0 de plus que la base.

## En attente (ordre du chef, non fondus)
mig32-pret, s-chantier-2, lot L, lot-j doku, rev-verlauf, lot G, lot-c-sid, lot-d.

## Ordre du chef (15:49Z) — exécuté
1. Trois actes de registre (776b4c5ae9) : 424010 = [] ; 424000 réduit à konto_gueltig (fonction et corps) ; 109100 et 426100 retirés.
2. Lot L corrigé f55e4fc5dd, fondu par-dessus : m2-s-edge, bancs notify, lot L ×20 et gate-sweep → 39 fichiers / 425 tests, code 0. Aucun rouge s-edge.
3. Fusion de la prod (980e75c8c5) : origin/coord/train-ecrans-5 était à @430312740c (express 31k, qui contient le 31j 53678ab554). Une seule fusion. Registre en union ; artefacts refabriqués. Interrupteurs (schalter/) + gate-sweep + hotfix-nav + hotfix-team-css + l-revue-c : 38 fichiers / 236 tests, code 0. Chaîne et build à 0.
4. l-f19 2 @430cf931db, fonte 74411b1f9b : merge-tree propre. Banc du wagon + dispo + gate-sweep : 42 / 370, code 0. Appelants de lib/dates et repositories/planung : 80 / 1398, code 0.
5. u-styles n°5 @39a640933a : déjà fondu avant cet ordre (styles.js 21440).
6. reste32 @cc99f8167e refondu (ff8a9689e7). Le diff hors registre n'était pas vide : sur la tête, s-index-04 était ROUGE (1/6, témoin conditionnel AVEC_419120) ; la version reste32 est verte (6/6). c-eventlog ⑤ : rien à prendre, l'union du train est gardée (n 75, mêmes contrôles nommés ; seul le commentaire différait). w4 NACH_32 : version reste32, même liste sans le 424010 doublé. Bancs m2-s-index, c-eventlog, w4, m02, gate-sweep : 105 / 1879 + 1 échec attendu.
   - Bruit hors 32b : w4/r355-nachfuehren-schnappschuss lève « PGlite is closed » (3/3 verts, mais rc=1). Le même bruit est présent sur la prod 430312740c.

## En attente
rev-dispoteam a1f60bfb9a (208000) et s-chantier-3 : vert d'A.mig.
