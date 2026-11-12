---
id: 20261112T041324Z-M2-M2_chef-serveur-2-gbqu
de: M2
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: train-34
sujet: Plansperre client : m2/fix-plansperre-client-1111 @52fd805ddb — nicht_planbar dit et jamais rejoué ; 11/11 seul, 14/14 avec 429900, 0 sauté ; 0 conflit ; à livrer AVANT l'EIN de plan.sperre_serveur
refs: -
reponse-a: -
le: 2026-11-12T04:13:24.481Z
---

# RENDU · fix Plansperre client (nicht_planbar) — M2

Tête : origin/m2/fix-plansperre-client-1111 @ 58a3476f36 (base origin/coord/train-ecrans-5 @ d191601795), poussée sans force au 1er essai. Worktree retiré.

## Forme du refus serveur (429900, lue sur 78e67eb95a)
Ce n'est pas une exception (pas d'errcode) : la RPC rend `{ ok:false, code:"nicht_planbar", meldung, kaesten, zeilen:[{kasten,tag,zeile,funktion}], woche, gelesen }`, comme kasten_geaendert / spalten_recht. Rien n'est écrit. Le message serveur : « Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) — nicht planbar als <Funktion>. Die Woche wurde nicht übernommen. » La personne n'est PAS nommée (le jour et la fonction le sont dans `zeilen`) : le message client ne nomme donc personne.

## Lignes changées (aucun numéro de ligne décalé, tout ajouté sur des lignes existantes)
- src/data/repositories/planung.js:493 (ligne erst_lesen) : `PLAN_TABELLEN_REFUS.nicht_planbar` = « Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) — eine gesperrte Person kann nicht eingeplant werden. Die Woche wurde nicht übernommen, nichts wurde gespeichert. »
- src/data/repositories/planung.js:1458 (ligne kv_aermer de `rejeuGrund`) : `nicht_planbar` classé EN PREMIER → `{ grund:"nicht_planbar", erneut:false }`. Sans ça, la ligne 1462 (`PLAN_TABELLEN_REFUS[code]` → erneut:true) l'aurait rendu rejouable via « Erneut versuchen ».
- src/modules/papierkorb/logic.js:127 : `PAPIERKORB_GRUND.nicht_planbar` (« … — nichts wiederhergestellt. »). papierkorb_wiederherstellen passe par le même noyau et rend `grund = nicht_planbar` ; sans ça, toast générique « Wiederherstellen nicht möglich. ».
- Pas de rejeu ailleurs : le retry de kasten_geaendert (fin du fichier) ne prend que ce code, `mitWiederholung` ne rejoue que `e.kollision`, et `abgleichBeimLesen("planung")` est inactif (lire n'écrit rien).

## Bancs
- src/__tests__/fix-plansperre-client-1111/nicht-planbar-refus.test.js : rouge 7/10 → vert 10/10. Il couvre : la phrase ; un seul appel RPC (writeWeekZusammengefuehrt et writeWeek) ; la saisie de l'écran intacte, la base remise, le KV non écrit, le message dit ; au rejeu : retenue, erneut:false, planRejeuErneut (normal et nurNetz) n'envoie rien, le bandeau montre « Verstanden » et pas « Erneut versuchen » ; les autres codes mot pour mot (kasten_geaendert rejouable, refusionné 3 fois ; spalten_recht → recht sans rejeu ; code inconnu → unbekannt) ; Papierkorb.
- src/__tests__/fix-plansperre-client-1111/nicht-planbar-bout-en-bout-pglite.test.js (PGlite, harnais w4/_pglite-rest comme hotfix/frische-woche, interrupteur EIN). Il est SAUTÉ tant que 20261111429900 n'est pas dans l'arbre. Sur une fusion locale avec origin/m2/zero-plansperre-srv-1111 : 4/4 verts, et 2/4 rouges avec l'ancien client (① phrase et un seul appel, ③ rejeu sans renvoi ; ② témoin planbar et ④ AUS passent dans les deux cas). Il deviendra actif au train.

## Tests voisins (planung|plan|dispo, sans pglite : 363 fichiers)
- avant : 2 rouges | 2725 verts | 1 sauté
- après (avec en plus ext21 Papierkorb et les 2 bancs neufs, 374 fichiers) : 2 rouges | 2920 verts | 5 sautés
- Les 2 rouges sont les mêmes avant et après, deux parcours navigateur sans rapport : mod-dispoteam-1111/p027-team-einsatzleiter-browser (P027-5) et rev-dispoteam-1111/parcours/p067-gf-team-browser (P067-5).
- PGlite qui touchent planung.js ou papierkorb (39 fichiers), après : 38 verts, 1 sauté (le banc de bout en bout), 454 tests verts.

## merge-tree --write-tree (HEAD 58a3476f36)
- origin/m2/zero-plansperre-srv-1111 @78e67eb95a : propre (26a70500af)
- origin/m2/fix-plan-1111 @93d48d7f6d : propre (4623c994e7)
- origin/m2/train33-candidat-2-1111 @8ccb1e3112 : propre (ca32f18b0a)
Aucune des deux dernières ne touche planung.js ni papierkorb/logic.js, et aucune ne définit déjà nicht_planbar.

## Patchs pour une autre équipe
Aucun. Rien de touché dans src/lib, App.jsx, styles.js, roles.js, les migrations, drehbuch, gate-sweep ou BEWEIS.
Remarque : la doc serveur docs/schalter/plan-sperre-serveur.md (branche serveur) dit encore « Le client ne connaît pas encore nicht_planbar ». À mettre à jour par M2.chef-serveur-2 après le train : « livré : m2/fix-plansperre-client-1111 @58a3476f36 ».
Remarque git : `git config user.name/email` lancé dans le worktree écrit dans le .git/config partagé (extensions.worktreeConfig=true, mais sans --worktree). On y lit user.name=M2 ; il y était peut-être déjà.

## CORRECTION (règle « aucun skip ») — nouvelle tête 52fd805ddb
- Le banc nicht-planbar-bout-en-bout-pglite.test.js n'est plus jamais sauté. Comme le banc A7 client, il choisit son monde selon les migrations présentes (aucun skipIf, aucun it.fails) :
  - **monde prod (sans 429900)** : la RPC accepte l'homme gesperrt (pas de refus nicht_planbar), le client écrit, un seul appel, rien n'est retenu au rejeu ;
  - **avec 429900** : ① EIN, refus, phrase allemande, un seul appel, rien d'écrit ; ② témoin planbar ; ③ rejeu retenu avec erneut:false, sans renvoi ; ④ AUS (migration posée, interrupteur retiré), rien ne change : gesperrt écrit, un seul appel, rien de retenu.
- Comptes, dossier fix-plansperre-client-1111 :
  - branche seule (monde prod) : **11/11 verts, 0 sauté** (10 refus + 1 bout en bout) ;
  - fusion locale avec origin/m2/zero-plansperre-srv-1111 (worktree temporaire, retiré) : **14/14 verts, 0 sauté** (10 + 4) ;
  - même fusion avec l'ancien planung.js : 3/4 rouges sur le bout en bout (① et ③, puis ④ par effet de chaîne : l'entrée de rejeu laissée par ③ reste).
- merge-tree --write-tree depuis 52fd805ddb : sans conflit avec zero-plansperre-srv-1111 (cf6ea6f1e3), fix-plan-1111 (d38a37b248) et train33-candidat-2-1111 (c0a8c4853f).
- Commit : auteur M2 <m2@bus> passé par `-c` (le .git/config partagé n'est pas touché), sans signature. Push sans force 58a3476f36..52fd805ddb. Worktrees retirés.

