# LOTS PERDUS — C2-LOTS-PERDUS-SCAN (I59), 2026-12-19

Source : `docs/plan-1217/compte2/PRETS.md` (reprise/plan-1217), relevé par script : 161 lignes, **178 couples branche @ sha10** (une ligne peut en nommer plusieurs). Lu aussi : `REPONSES.md`.

Têtes ACTUELLES utilisées (fetch du 2026-12-19) :
integ = reprise/c2-integration-1219 @ 0418cfbc29 · n-plus = reprise/c2-essai-n-plus-1219 @ d0fb2150d5 · m = reprise/pose-1218-m @ e1543740a3 · n-essai = reprise/pose-1218-n-essai @ 2dabda9b7e · l = reprise/pose-1217-l @ 975579de5c.
Branches en cours : c2-solveur-reprise @ 5a385863f5, c2-rouges-pose-n @ 85864e4dd9, c2-r10-503600 @ e5598fdc15, c2-stil-cle @ 3c916207e1, c2-garde-hotes @ 86f64c17fd, c2-preuves-lignes @ 7e1f4c007c, c2-rouges-base.

Méthode : `git merge-base --is-ancestor <sha> <tête>` pour chaque couple et chaque tête. Pour les sha qui ne sont dans aucune tête : fichiers propres au lot (`git log --no-merges <sha> --not <toutes les têtes>`), puis `git diff --quiet <sha> <tête> -- <fichier>` pour détecter une reprise par cherry-pick ou recopie, puis `git merge-tree --write-tree` contre integ.

Classes : **a** = dans une tête · **a (en cours)** = seulement dans une branche en cours · **b** = docs/patchs pour le compte 1 (paquet indexé) · **c** = remplacé par un sha plus récent classé a/b · **d** = PERDU · **d-R** = hors têtes, mais c'est une relecture remise au compte 1 (rapport + bancs posés sur une base du compte 1) : perdu au sens strict, et pas à fusionner dans integ.

## Bilan

| classe | nombre de couples |
|---|---|
| a | 133 |
| a (en cours) | 13 |
| b | 15 |
| c | 1 |
| d-R | 12 |
| **d** | **4** |

### Les 4 PERDUS (d)

1. **C2-MUTATION-BANCS (I44) @ 09c96b00c3**. Contenu : 62 mutations, 17 faiblesses de 11 bancs c2 renforcées par ajout de cas (aucun retiré, aucun code d'app) + scripts/c2-mutation + rapport MUTATION-BANCS.md. Base : integ 3fe2e0148c. Contenu repris ailleurs : 0/14 fichiers identiques dans une tête. merge-tree sur integ : **propre** (1 commit apporté).
   → **Reprise prête : reprise/c2-reprise-mutation-bancs-1219 @ c66cbd69e7** (= integ 0418cfbc29 + 09c96b00c3, fusion sans conflit). Les 11 bancs du lot + keine-paie + keine-paie-jsx tournent fichier par fichier en UTC et en Berlin : 26/26 verts, grep `failed|skipped|:: *$` vide. Build factice : 148 assets, 0 hôte réel (seul bank.supabase.co, l'hôte factice des bancs).
2. **C2-PROFIL-DOUBLE (F56) @ 54f7db240a**. Contenu : suppression de la 2e ligne **Profil** de docs/schalter/concept-v2-modell-1218.md. Base : n-essai 2dabda9b7e. La fiche a TOUJOURS 2 lignes Profil dans n-essai, n-plus ET integ, d'où registre-recette-1218 rouge. merge-tree direct : 446 commits apportés, 16 conflits (la base est la pose n), donc on ne fusionne pas : on cherry-pick.
   → **Reprise prête : reprise/c2-reprise-profil-double-1219 @ e6cbdb62ce** (= integ + cherry-pick -x, sans conflit ; fichenIndex régénéré, inchangé). registre-recette-1218 : le rouge « modell-1218 a 2 lignes Profil » disparaît (contre-épreuve sur integ seul : rouge). Le banc reste rouge sur un **rouge ANTÉRIEUR distinct** : concept-v2-zwilling-echt-1218.md, ligne Profil en français (« Büro = bureau seulement … »), hors périmètre de ce lot. keine-paie 315/315 UTC+Berlin. Pour la pose n, même correctif à appliquer sur n-essai/n-plus.
3. **C2-EINSTELLEN-A @ ca8427420b** (§2bis szenario/ziel/personal/modell : 4 voreinstellung.js + 4 bancs + 4 fiches). Base : merge de pose-1217-l (mb integ f86c91a069). Le compte 1 a écrit « je les reprends dans mon lot EINSTELLUNG » (REPONSES l.8), mais **aucun de ces fichiers** n'est dans reprise/v2-einstellung-1218 (qui a pris une autre voie : scripts/einstellung-1218), ni dans une tête. merge-tree sur integ : **propre** (2 commits apportés). Pas de reprise préparée : le lot a été arrêté pour doublon, c'est à la COORDINATION 2 de trancher (reprendre ou abandonner).
4. **C2-EINSTELLEN-B @ 1fe7773c69** (§2bis ausfuehrung/dossier/propagation/zeit). Même situation que A. merge-tree sur integ : **propre** (2 commits apportés). Pas de reprise préparée, même raison.

### Les 12 relectures hors têtes (d-R)

F39 5bc46b40ed, F40 339e7515dd, F45 92e63d7935, F49 0697a99276, F46 62c3588f92, F47 a1276853ce, F48 bc79c01fcf, F52 a6fad1bff8, I23 becdfdeb28, F42 a585afb311, F51 f43681aa06, I39 4131c4860a.
Ce sont des rapports `docs/plan-1217/audit/*.md` accompagnés de bancs (souvent it.fails = défaut du compte 1 prouvé), posés sur une pose du compte 1 (m cea0b203ea / e94a98fb28, n-essai, l 975579de5c). Le compte 1 en a accusé lecture et les a répartis (REPONSES l.30, 52–58, 70, 83). Leurs rapports ne sont dans **aucune** tête, ni dans plan-1217 : la preuve n'existe que sur leur branche.
merge-tree sur integ : F39 et F49 propres (1 commit) ; les 10 autres tirent 244 à 316 commits de pose (11 à 13 conflits), donc pas de fusion dans integ. Proposition à décider : recopier seulement les 12 rapports .md dans plan-1217 (docs seuls, sans conflit), pour que la preuve survive aux branches.

### a (en cours) : 13 couples présents seulement dans une branche en cours

F1 c2-solveur f7119f93f9 et fb0329a48d, F13 c2-solveur-schnell 059a6eb9b8, I52 5a385863f5 → seulement dans c2-solveur-reprise. I47 c2-audit-revue 3d5b0e770f → seulement dans solveur-reprise et preuves-lignes. F55 e5598fdc15 → r10-503600. F53 7a572aadc0 et 3c916207e1 → stil-cle. ROUGES-POSE-N 85864e4dd9 → rouges-pose-n. I53 c62acfac2c et 7e1f4c007c → preuves-lignes. I57 af98b42fdc et 86f64c17fd → garde-hotes.
Ils ne sont pas perdus, mais ils seront perdus si ces branches ne sont pas fusionnées.

### b : paquets docs/patchs, vérification du LISEZ-MOI

Avec LISEZ-MOI.md : sql-correctifs 9e19230f4c (remplace 1ed5362366, classe c), manifeste-v2 2cbe0c2900, nurselbst db6c35f13b, pose-m-bloquant c8d92e5e63 (tête 4932e2de99, suite 02–04), pose-n e038b136e6, js-correctifs 9822f93cfb, raccords-pose-n 9c68d4e0bc, fiches-pose-n b447f18723.
**Sans fichier nommé LISEZ-MOI**, mais avec un index : BESOINS 6416bc0060 (BESOINS.md), LANGUE-PATCHES d032535807 (LANGUE-PATCHES.md), PETITS-CORRECTIFS (C) b7684880d0 (zielUebung-sucheFuer.md). Rapports seuls : CONTROLE-POSE-N ef7fd5e623, PROD-L-CHAINE f6f35ce866, GETESTET 2bd66f277b, LIVRAISON 6d358f42dd (+ outil scripts/c2-livraison).

## Tableau de tous les PRÊTs

| l. | fenêtre | branche @ sha10 | classe | détail |
|---|---|---|---|---|
| 7 | C2-ZEIT | c2-zeit-1219 @ 9e51937e3d | a | dans integ, n-plus, n-essai |
| 8 | C2-KRISE | c2-krise-1219 @ 72fe69ad81 | a | dans integ, n-plus, n-essai |
| 9 | C2-LERNEN | c2-lernen-1219 @ 5923740ce6 | a | dans integ, n-plus, n-essai |
| 10 | C2-CHIFFRES | c2-chiffres-1219 @ e7b537b7e0 | a | dans integ, n-plus, n-essai |
| 11 | C2-NUTZEN | c2-nutzen-1219 @ ef229142d8 | a | dans integ, n-plus, n-essai |
| 12 | C2-INVERSE | c2-inverse-1219 @ d7fd94929d | a | dans integ, n-plus, n-essai |
| 13 | C2-MODELL | c2-modell-1219 @ f9482874d2 | a | dans integ, n-plus, n-essai |
| 14 | C2-EQUIPES | c2-equipes-1219 @ 345e14b598 | a | dans integ, n-plus, n-essai |
| 15 | C2-FAISABLE | c2-faisable-1219 @ 253a396eee | a | dans integ, n-plus, n-essai |
| 16 | C2-CHIFFRES (correctif) | c2-chiffres-1219 @ 5324b98867 | a | dans integ, n-plus, n-essai |
| 17 | C2-ARCHI | c2-archi-1219 @ 6027cc5578 | a | dans integ, n-plus, n-essai |
| 18 | C2-RESSOURCES (4a) | c2-ressources-1219 @ 5ffb41f08c | a | dans integ, n-plus, n-essai |
| 19 | C2-NIVEAU4 | c2-niveau4-1219 @ cf24e9244f | a | dans integ, n-plus, n-essai |
| 20 | C2-RUECKWEG | c2-rueckweg-1219 @ d7a1390b49 | a | dans integ, n-plus, n-essai |
| 22 | C2-RESSOURCES (4b, contient 4a) | c2-ressources-1219 @ bbe5c5d568 | a | dans integ, n-plus, n-essai |
| 24 | C2-EQUIPE | c2-equipe-1219 @ 2a8daad3a8 | a | dans integ, n-plus, n-essai |
| 25 | C2-PILOT | c2-pilot-1219 @ 74f401a856 | a | dans integ, n-plus, n-essai |
| 26 | C2-CITATIONS | c2-citations-1219 @ 8eea699907 | a | dans integ, n-plus, n-essai |
| 27 | C2-REPRISE4 | c2-reprise4-1219 @ 1b36ab2f71 | a | dans integ, n-plus, n-essai |
| 30 | C2-REFERENZEN | c2-referenzen-1219 @ b694b144bd | a | dans integ, n-plus, n-essai |
| 31 | C2-SIGNALE | c2-signale-1219 @ 49d89015b7 | a | dans integ, n-plus, n-essai |
| 32 | C2-MODES | c2-modes-1219 @ 7566af0c65 | a | dans integ, n-plus, n-essai |
| 33 | C2-ECRAN-TAFEL | c2-ecran-tafel-1219 @ 4cb488c0ca | a | dans integ, n-plus, n-essai |
| 34 | C2-ECRAN-NUTZEN | c2-ecran-nutzen-1219 @ 24083313f5 | a | dans integ, n-plus, n-essai |
| 35 | C2-EINSTELLEN-A (pour TON lot EINSTELLUNG) | c2-einstellen-a-1219 @ ca8427420b | d | voreinstellung szenario/ziel/personal/modell ; arrêté pour doublon, « je les reprends » (REPONSES l.8) mais absent de v2-einstellung-1218 et de toute tête |
| 36 | C2-EINSTELLEN-B (pour TON lot EINSTELLUNG) | c2-einstellen-b-1219 @ 1fe7773c69 | d | voreinstellung ausfuehrung/dossier/propagation/zeit ; idem EINSTELLEN-A |
| 38 | C2-ECRAN-CHOIX | c2-ecran-choix-1219 @ 4e8e9dddf3 | a | dans integ, n-plus, n-essai |
| 39 | C2-SIGNALE-CYCLE (F3) | c2-signale-cycle-1219 @ 63d843c1ca | a | dans integ, n-plus, n-essai |
| 40 | C2-CITATIONS (17b) | c2-verstehen-1219 @ 14185a0fbb | a | dans integ, n-plus, n-essai |
| 41 | C2-MAQUETTE (1er lot) | c2-maquette-1219 @ da9c958926 | a | dans integ, n-plus, n-essai |
| 42 | C2-VERGLEICH (F2 = R11) | c2-vergleich-1219 @ a2d5626186 | a | dans integ, n-plus, n-essai |
| 45 | C2-ECRAN-ZEIT | c2-ecran-zeit-1219 @ 1453d20683 | a | dans integ, n-plus, n-essai |
| 46 | C2-REGISTRE | c2-registre-1219 @ 3934b4ad63 | a | dans integ, n-plus, n-essai |
| 47 | C2-SOLVEUR (F1, lot 1) | c2-solveur-1219 @ f7119f93f9 | a (en cours) | seulement dans solveur-reprise — pas encore dans une tête de pose/intégration |
| 48 | C2-INTEGRATION (étape) | c2-integration-1219 @ 7b1bbf2281 | a | dans integ, n-plus, n-essai |
| 50 | C2-EVENTS-FACTURES (F8) | c2-events-factures-1219 @ 43224592b9 | a | dans integ, n-plus, n-essai |
| 51 | C2-ARBITRAGES (F7) | c2-arbitrages-1219 @ 95ceab5b66 | a | dans integ, n-plus, n-essai |
| 52 | C2-PILOT-PROFIL (F10) | c2-pilot-profil-1219 @ 6ac0003512 | a | dans integ, n-plus, n-essai |
| 53 | C2-MAQUETTE (3/…) | c2-maquette-1219 @ ee41fb10b1 | a | dans integ, n-plus, n-essai |
| 56 | C2-MAXALTER (F6) | c2-maxalter-1219 @ f48b35ae09 | a | dans integ, n-plus, n-essai |
| 57 | C2-SOLVEUR (F1, petit lot 2) | c2-solveur-1219 @ fb0329a48d | a (en cours) | seulement dans solveur-reprise — pas encore dans une tête de pose/intégration |
| 58 | C2-RECHTE (F4, E7) | c2-rechte-1219 @ 34045e5f0e | a | dans integ, n-plus, n-essai |
| 59 | C2-MA-OPTIONEN (F15) | c2-ma-optionen-1219 @ 30e53ca546 | a | dans integ, n-plus, n-essai |
| 60 | C2-STAMMDATEN-QUALITAET (F14) | c2-stammqualitaet-1219 @ 8a11ec2b68 | a | dans integ, n-plus, n-essai |
| 63 | C2-MAQUETTE (4, tous écrans) | c2-maquette-1219 @ f0a5626809 | a | dans integ, n-plus, n-essai |
| 64 | C2-MAQUETTE (5) | c2-maquette-1219 @ 099f06f1ed | a | dans integ, n-plus, n-essai |
| 65 | C2-CHAT-EREIGNIS (F16) | c2-chat-ereignis-1219 @ cc0e8ad3db | a | dans integ, n-plus, n-essai |
| 67 | C2-SOLVEUR-SCHNELL (F13) | c2-solveur-schnell-1219 @ 059a6eb9b8 | a (en cours) | seulement dans solveur-reprise — pas encore dans une tête de pose/intégration |
| 69 | C2-AUDIT-06 (F21) | c2-audit-06-1219 @ be9e018d42 | a | dans integ, n-plus, n-essai |
| 70 | C2-MAQUETTE (6, fin lot 29) | c2-maquette-1219 @ bd9505b61d | a | dans integ, n-plus, n-essai |
| 72 | C2-INTEGRATION (2) | c2-integration-1219 @ 593303e9fd | a | dans integ, n-plus, n-essai |
| 73 | C2-AUDIT-06 (2) | c2-audit-06-1219 @ 206b3d17ef | a | dans integ, n-plus, n-essai |
| 75 | C2-AUDIT-11 (F24) | c2-audit-11-1219 @ 86a73951d3 | a | dans integ, n-plus, n-essai |
| 76 | C2-AUDIT-00-01 (F18) | c2-audit-00-01-1219 @ c4f18454a4 | a | dans integ, n-plus, n-essai |
| 78 | C2-AUDIT-07 (F22) | c2-audit-07-1219 @ a4b2a8a97d | a | dans integ, n-plus, n-essai |
| 79 | C2-AUDIT-14-15 (F26) | c2-audit-14-15-1219 @ 7f773f1b30 | a | dans integ, n-plus, n-essai |
| 80 | C2-ZUGANG (F12) | c2-zugang-1219 @ d5ad28b54b | a | dans integ, n-plus, n-essai |
| 82 | C2-AUDIT-08 (F23) | c2-audit-08-1219 @ 494af229ab | a | dans integ, n-plus, n-essai |
| 83 | C2-GETESTET (I6) | c2-getestet-1219 @ 2bd66f277b | b | rapport GETESTET-C2.md seul (commit propre = 1 fichier docs) ; « d’accord » REPONSES l.9 |
| 85 | C2-AUDIT-13 (F25) | c2-audit-13-1219 @ 5563575f1d | a | dans integ, n-plus, n-essai |
| 86 | C2-AUDIT-04-05 (F20) | c2-audit-04-05-1219 @ eb93563eca | a | dans integ, n-plus, n-essai |
| 88 | C2-AUDIT-04-05 (F20, PRÊT 2) | c2-audit-04-05-1219 @ abadfc75f1 | a | dans integ, n-plus, n-essai |
| 90 | C2-AUDIT-02-03 (F19) | c2-audit-02-03-1219 @ 877d6372e5 | a | dans integ, n-plus, n-essai |
| 92 | C2-RELECTURE-ECRANS (I3) | c2-relecture-ecrans-1219 @ b4a242e36c | a | dans integ, n-plus, n-essai |
| 93 | C2-LANGSAM (F17) | c2-langsam-1219 @ ed9d8ce895 | a | dans integ, n-plus, n-essai |
| 95 | C2-RELECTURE-ECRANS (I3, PRÊT 2) | c2-relecture-ecrans-1219 @ a26280c9bc | a | dans integ, n-plus, n-essai |
| 97 | C2-FICHEN (I5) | c2-fichen-1219 @ dcd036ade5 | a | dans integ, n-plus, n-essai |
| 98 | C2-RELECTURE (I2) | c2-relecture-1219 @ 59c59b496a | a | dans integ, n-plus, n-essai |
| 100 | C2-168-APPELANT (F29) | c2-168-appelant-1219 @ 9b3f90e410 | a | dans n-plus |
| 102 | C2-RESSOURCE-RETOUR (F30) | c2-ressource-retour-1219 @ cc7122dbab | a | dans n-plus, n-essai |
| 103 | C2-ZWILLING-REEL (F28) | c2-zwilling-reel-1219 @ ba42524cac | a | dans integ, n-plus |
| 104 | C2-POPULATION (F31) | c2-population-1219 @ 5dc7987ade | a | dans integ, n-plus, n-essai |
| 106 | C2-RELECTURE (PRÊT 2) | c2-relecture-1219 @ 25eaa964ea | a | dans integ, n-plus, n-essai |
| 107 | C2-AUDIT-18-20 (F34) | c2-audit-18-20-1219 @ 54ec806598 | a | dans integ, n-plus, n-essai |
| 109 | C2-LISTE-KARTE (F32) | c2-liste-karte-1219 @ c1932b05d8 | a | dans integ, n-plus, n-essai |
| 110 | C2-LANGUE (I10) | c2-langue-1219 @ 6697356a37 | a | dans integ, n-plus |
| 111 | C2-PAIE-GARDE (I11) | c2-paie-garde-1219 @ 855d623a5d | a | dans integ, n-plus |
| 113 | C2-RELECTURE (PRÊT 3 — CORRECTIF PAIE) | c2-relecture-1219 @ 9e4af07e67 | a | dans integ, n-plus, n-essai |
| 114 | C2-AUDIT-RESTE (I8) | c2-audit-reste-1219 @ 6fc8265c8a | a | dans integ, n-plus |
| 116 | C2-MONTAGES-C2 (F33) | c2-montages-1219 @ 0b08af51ce | a | dans integ, n-plus, n-essai |
| 117 | C2-FRISTEN-FRAGIL (I7) | c2-fristen-fragil-1219 @ b10036fcbb | a | dans integ, n-plus |
| 119 | C2-BESOINS (I1) | c2-besoins-1219 @ 6416bc0060 | b | index BESOINS.md (pas de LISEZ-MOI au nom) ; 10 patchs + B1–B5 appliqués (REPONSES l.12, l.32) |
| 120 | C2-INVERSE-REEL (I9) | c2-inverse-reel-1219 @ 221143c4ed | a | dans integ, n-plus |
| 122 | C2-ZWILLING-GRAPHE (I13) | c2-zwilling-graphe-1219 @ 982d547d1b | a | dans integ, n-plus |
| 123 | C2-PILOT-BRANCHE (F36, lot K2) | c2-pilot-branche-1219 @ 00d2f3c3b2 | a | dans integ, n-plus |
| 125 | C2-LIVRAISON (I12) | c2-livraison-1219 @ 6d358f42dd | b | LIVRAISON-C2.md + outil scripts/c2-livraison ; « base de la pose n » REPONSES l.30 |
| 128 | C2-RELECTURE-C1-POSE-L (F39) | c2-relecture-c1-pose-l-1219 @ 5bc46b40ed | d-R | relecture F39 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 0/3 fichiers propres déjà identiques dans n-essai |
| 129 | C2-AUDIT-10-4 (F35) | c2-audit-10-4-1219 @ f1722ea7a4 | a | dans integ, n-plus |
| 131 | C2-AUDIT-10-4 (F35, PRÊT 2) | c2-audit-10-4-1219 @ f66f78b5fa | a | dans integ, n-plus |
| 132 | C2-BESTAETIGUNG-VERANTWORTLICH (F37) | c2-bestaetigung-verantwortlich-1219 @ 4b0bdb5411 | a | dans integ, n-plus |
| 134 | C2-ZIEL-HAUS (I17) | c2-ziel-haus-1219 @ 596e2e2bd6 | a | dans integ, n-plus |
| 136 | C2-RELECTURE-C1-POSE-M (F40) | c2-relecture-c1-pose-m-1219 @ 339e7515dd | d-R | relecture F40 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 0/3 fichiers propres déjà identiques dans n-essai |
| 138 | C2-BESTAETIGUNG-VERANTWORTLICH (F37, PRÊT 2) | c2-bestaetigung-verantwortlich-1219 @ ed3e45d052 | a | dans integ, n-plus |
| 139 | C2-AUDIT-12 (I16) | c2-audit-12-1219 @ 2dec4196a6 | a | dans integ, n-plus |
| 141 | C2-ABWAEGUNG-RANG (I19) | c2-abwaegung-rang-1219 @ 77bbaba382 | a | dans integ, n-plus |
| 142 | C2-KONTINUITAET-EXPERTE (F38, lot P-D) | c2-kontinuitaet-experte-1219 @ 552a36ae5a | a | dans n-plus |
| 144 | C2-RECETTE-AN (I4) | c2-recette-an-1219 @ a256184cca | a | dans n-plus |
| 145 | C2-RELECTURE-MIGRATIONS-M (F45) | c2-relecture-migrations-m-1219 @ 92e63d7935 | d-R | relecture F45 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 0/2 fichiers propres déjà identiques dans n-essai |
| 146 | C2-RELECTURE-POSE-N (F49) | c2-relecture-pose-n-1219 @ 0697a99276 | d-R | relecture F49 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 1/6 fichiers propres déjà identiques dans n-essai |
| 148 | C2-INTEGRATION (PRÊT 3, PARTIEL) | c2-integration-1219 @ 6f5dac7f27 | a | dans integ, n-plus |
| 149 | C2-403-SCAN (F46) | c2-403-scan-1219 @ 62c3588f92 | d-R | relecture F46 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 2/3 fichiers propres déjà identiques dans solveur-reprise |
| 150 | C2-RELECTURE-PLANSPIEL (F43) | c2-relecture-planspiel-1219 @ 8d21596ce2 | a | dans n-plus, n-essai |
| 153 | C2-PILOT-P3 (I21) | c2-pilot-p3-1219 @ cc7e048099 | a | dans n-plus |
| 155 | C2-ALLUMAGE-ORDRE (F47) | c2-allumage-ordre-1219 @ a1276853ce | d-R | relecture F47 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 0/5 fichiers propres déjà identiques dans n-essai |
| 157 | C2-ZWEI-TABS-C2 (F44) | c2-zwei-tabs-c2-1219 @ 3ad87d1cc7 | a | dans integ, n-plus |
| 159 | C2-ZUGANG-C1 (F41) | c2-zugang-c1-1219 @ 0e97524152 | a | dans n-plus |
| 159 | C2-ZUGANG-C1 (F41) | pose-1218-m @ cea0b203ea | a | dans n-plus, m, n-essai |
| 160 | C2-ZWEI-TABS-C1 (F48) | c2-zwei-tabs-c1-1219 @ bc79c01fcf | d-R | relecture F48 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 0/6 fichiers propres déjà identiques dans n-essai |
| 160 | C2-ZWEI-TABS-C1 (F48) | pose-1218-m @ cea0b203ea | a | dans n-plus, m, n-essai |
| 161 | C2-PETITS-CORRECTIFS (I22) | c2-montages-1219 @ b64f7bc5ef | a | dans integ, n-plus |
| 161 | C2-PETITS-CORRECTIFS (I22) | c2-fristen-fragil-1219 @ a6f77b358c | a | dans integ, n-plus |
| 161 | C2-PETITS-CORRECTIFS (I22) | c2-petits-correctifs-1219 @ b7684880d0 | b | zielUebung-sucheFuer.md (pas de LISEZ-MOI au nom) |
| 161 | C2-PETITS-CORRECTIFS (I22) | intégration @ a4fcb9a314 | a | dans integ, n-plus |
| 162 | C2-INTEGRATION (PRÊT 4) | c2-integration-1219 @ 1460a15aed | a | dans integ, n-plus |
| 162 | C2-INTEGRATION (PRÊT 4) | pose-1217-l @ 975579de5c | a | dans integ, n-plus, m, n-essai, l |
| 163 | C2-RELECTURE-C2-MOTEURS (I25) | c2-relecture-c2-moteurs-1219 @ 2714651643 | a | dans integ, n-plus |
| 164 | C2-SICHT-MA (I26 + F52) | c2-sicht-ma-1219 @ 242111f2e6 | a | dans n-plus, n-essai |
| 164 | C2-SICHT-MA (I26 + F52) | c2-sicht-ma-c2-1219 @ 6360975adf | a | dans integ, n-plus |
| 165 | C2-AUDIT-10-4-SUITE (I28) | c2-audit-10-4-1219 @ 4ba33dd918 | a | dans integ, n-plus |
| 166 | C2-403-C2 (I27) | c2-403-c2-1219 @ 2b5c9fdf2c | a | dans integ, n-plus |
| 167 | C2-RELECTURE-C2-ECRANS (I24) — PARTIEL, B-A1 RET | c2-relecture-c2-ecrans-1219 @ 8b4bae084a | a | dans integ, n-plus |
| 168 | C2-RELECTURE-C2-ECRANS (I24) — COMPLET, B-A1 lev | c2-relecture-c2-ecrans-1219 @ cb443739d7 | a | dans integ, n-plus |
| 168 | C2-RELECTURE-C2-ECRANS (I24) — COMPLET, B-A1 lev | c2-relecture-c2-ecrans-ba1-1219 @ 80dcd56a6f | a | dans integ, n-plus |
| 169 | C2-SICHT-MA-PLANSPIEL (F52) | c2-sicht-ma-planspiel-1219 @ a6fad1bff8 | d-R | relecture F52 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 0/3 fichiers propres déjà identiques dans n-essai |
| 169 | C2-SICHT-MA-PLANSPIEL (F52) | c2-sicht-ma-1219 @ 4532401f26 | a | dans n-plus, n-essai |
| 171 | C2-403-RELANCE (F50) | c2-403-c2-1219 @ 7d1e2cfca2 | a | dans integ, n-plus |
| 172 | C2-RECETTE-POSE-N (I23) | c2-recette-pose-n-1219 @ becdfdeb28 | d-R | relecture I23 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 1/3 fichiers propres déjà identiques dans n-plus |
| 173 | C2-ZYKLUS-PUR (I32) | c2-zyklus-pur-1219 @ 60c23b18fe | a | dans integ, n-plus |
| 174 | C2-INTEGRATION (PRÊT 5) | c2-integration-1219 @ e6ac2b4ef4 | a | dans integ, n-plus |
| 175 | C2-ZYKLUS-PUR (2) | c2-zyklus-pur-1219 @ 3e786ffbc1 | a | dans integ, n-plus |
| 178 | C2-LANGSAM-C1 (F42) | c2-langsam-c1-1219 @ a585afb311 | d-R | relecture F42 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 1/5 fichiers propres déjà identiques dans n-essai |
| 178 | C2-LANGSAM-C1 (F42) | pose-1218-m @ d25b2dccd9 | a | dans n-plus, m, n-essai |
| 179 | C2-LANGUE-PATCHES (I18) | c2-langue-patches-1219 @ d032535807 | b | index LANGUE-PATCHES.md (pas de LISEZ-MOI au nom) |
| 179 | C2-LANGUE-PATCHES (I18) | pose-1218-m @ cea0b203ea | a | dans n-plus, m, n-essai |
| 180 | ALERTE F51 — ROUGE BLOQUANT POSE M (prouvé) | pose-1218-m @ d25b2dccd9 | a | dans n-plus, m, n-essai |
| 181 | C2-PATCHS-SQL (I30) — PRÊT PARTIEL (a) pose m | c2-patchs-sql-1219 @ 1ed5362366 | c | c → 9e19230f4c (b) |
| 182 | C2-MANIFESTE-V2 (I29) | c2-manifeste-v2-1219 @ 2cbe0c2900 | b | manifeste-v2/LISEZ-MOI.md |
| 182 | C2-MANIFESTE-V2 (I29) | pose-1218-m @ e94a98fb28 | a | dans m |
| 183 | C2-RELECTURE-SQL-C2 (I35) | c2-relecture-sql-c2-1219 @ c7795625ac | a | dans integ, n-plus |
| 185 | C2-INTEGRATION (PRÊT 6) | c2-integration-1219 @ 3fe2e0148c | a | dans integ, n-plus |
| 186 | C2-RELECTURE-POSE-M-FINAL (F51) | c2-relecture-pose-m-final-1219 @ f43681aa06 | d-R | relecture F51 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 0/3 fichiers propres déjà identiques dans n-essai |
| 186 | C2-RELECTURE-POSE-M-FINAL (F51) | pose-1218-m @ e94a98fb28 | a | dans m |
| 188 | C2-WARUM-FAHRTEN (F54) | c2-rouges-pose-n-1219 @ 8642a057a3 | a | dans n-plus |
| 189 | C2-ROUGES-BASE (I15) | c2-rouges-base-1219 @ f7855771c0 | a | dans integ, n-plus |
| 191 | C2-BANC-CROISE (I37) | c2-banc-croise-1219 @ 0e63348f06 | a | dans integ |
| 192 | C2-PATCH-NURSELBST (I34) — PROPOSITION pour PLAN | c2-patch-nurselbst-1219 @ db6c35f13b | b | nurselbst/LISEZ-MOI.md ; appliqué par PLANSPIEL-2/3 (REPONSES l.82) |
| 193 | C2-CONTROLE-POSE-N (I33) | c2-controle-pose-n-1219 @ ef7fd5e623 | b | rapport + POSE-N-DELTA-C2.md, « B prend » (REPONSES l.82) |
| 193 | C2-CONTROLE-POSE-N (I33) | pose-1218-n-essai @ de296ca9b4 | a | dans n-plus, n-essai |
| 194 | C2-ALLUMAGE-POSE-N (I39) | c2-allumage-pose-n-1219 @ 4131c4860a | d-R | relecture I39 remise au compte 1 (rapport + bancs sur base C1, it.fails = défauts C1) ; 0/10 fichiers propres déjà identiques dans n-essai |
| 195 | C2-BANC-CROISE (2) | c2-banc-croise-1219 @ 43cd2fc7c9 | a | dans integ |
| 196 | C2-PATCH-BLOQUANT-M (a) PARTIEL | c2-patch-bloquant-m-1219 @ c8d92e5e63 | b | pose-m-bloquant/LISEZ-MOI.md (tête 4932e2de99 = suite 02–04) |
| 197 | C2-R10-503600 (F55) | c2-r10-503600-1219 @ e5598fdc15 | a (en cours) | seulement dans r10-503600 — pas encore dans une tête de pose/intégration |
| 199 | C2-PATCHS-POSE-N (I38) | c2-patchs-pose-n-1219 @ e038b136e6 | b | besoins/pose-n/LISEZ-MOI.md |
| 200 | C2-PATCHS-JS (I31) | c2-patchs-js-1219 @ 9822f93cfb | b | js-correctifs/LISEZ-MOI.md |
| 201 | C2-PATCHS-SQL (I30) final | c2-patchs-sql-1219 @ 9e19230f4c | b | sql-correctifs/LISEZ-MOI.md |
| 203 | C2-INTEGRATION PRÊT 7 | c2-integration-1219 @ 350bbf54a9 | a | dans integ |
| 204 | C2-ROUGES-POSE-N | c2-rouges-pose-n-1219 @ 1b0bcb74f4 | a | dans n-plus |
| 204 | C2-ROUGES-POSE-N | c2-rouges-base-1219 @ ad4ec5687a | a | dans integ, n-plus |
| 205 | C2-STIL-CLE (F53) | c2-stil-cle-1219 @ 7a572aadc0 | a (en cours) | seulement dans stil-cle — pas encore dans une tête de pose/intégration |
| 206 | C2-PAIE-JSX (I40) | c2-paie-jsx-1219 @ 69fdb2e0c1 | a | dans integ |
| 207 | C2-INTEGRATION PRÊT 8 | c2-integration-1219 @ fb60f911a4 | a | dans integ |
| 209 | C2-PROFIL-DOUBLE (F56) | c2-profil-double-1219 @ 54f7db240a | d | fiche concept-v2-modell-1218 : 2 lignes Profil encore dans n-essai, n-plus ET integ ; reprise prête : reprise/c2-reprise-profil-double-1219 @ e6cbdb62ce |
| 210 | C2-AUDIT-REVUE (I47) | c2-audit-revue-1219 @ 3d5b0e770f | a (en cours) | seulement dans solveur-reprise, preuves-lignes — pas encore dans une tête de pose/intégration |
| 211 | C2-STIL-CLE (F53) final | c2-stil-cle-1219 @ 3c916207e1 | a (en cours) | seulement dans stil-cle — pas encore dans une tête de pose/intégration |
| 212 | C2-RACCORDS-C1 (I46) | c2-raccords-c1-1219 @ 9c68d4e0bc | b | raccords-pose-n/LISEZ-MOI.md |
| 214 | C2-INTEGRATION PRÊT 9 (provisoire) | c2-integration-1219 @ 0b46020f32 | a | dans integ |
| 215 | C2-MUTATION-BANCS (I44) | c2-mutation-bancs-1219 @ 09c96b00c3 | d | bancs renforcés (11 bancs c2) ; reprise prête : reprise/c2-reprise-mutation-bancs-1219 @ c66cbd69e7 |
| 216 | C2-ROUGES-POSE-N final | c2-rouges-pose-n-1219 @ 85864e4dd9 | a (en cours) | seulement dans rouges-pose-n — pas encore dans une tête de pose/intégration |
| 216 | C2-ROUGES-POSE-N final | c2-rouges-base-1219 @ aaa9e835d5 | a | dans integ |
| 217 | C2-FAISABLE-ROUGE (I51) | c2-ecran-choix-1219 @ a12d5ca8f6 | a | dans integ |
| 217 | C2-FAISABLE-ROUGE (I51) | c2-maquette-1219 @ e0241b4161 | a | dans integ |
| 220 | C2-PREUVES-LIGNES (I53) | c2-preuves-lignes-1219 @ c62acfac2c | a (en cours) | seulement dans preuves-lignes — pas encore dans une tête de pose/intégration |
| 221 | C2-SOLVEUR-REPRISE (I52) | c2-solveur-reprise-1219 @ 5a385863f5 | a (en cours) | seulement dans solveur-reprise — pas encore dans une tête de pose/intégration |
| 222 | C2-GARDE-HOTES (I57) | c2-garde-hotes-1219 @ af98b42fdc | a (en cours) | seulement dans garde-hotes — pas encore dans une tête de pose/intégration |
| 223 | C2-FICHES-POSE-N (I42) PRÊT 2 | c2-fiches-pose-n-1219 @ b447f18723 | b | fiches-pose-n/LISEZ-MOI.md |
| 224 | C2-PROD-L-CHAINE (I50) | c2-prod-l-chaine-1219 @ f6f35ce866 | b | rapport PROD-L-CHAINE.md (pas de LISEZ-MOI) |
| 225 | C2-PREUVES-LIGNES (I53) PRÊT 2 | c2-preuves-lignes-1219 @ 7e1f4c007c | a (en cours) | seulement dans preuves-lignes — pas encore dans une tête de pose/intégration |
| 226 | C2-GARDE-HOTES (I57) PRÊT 2 | c2-garde-hotes-1219 @ 86f64c17fd | a (en cours) | seulement dans garde-hotes — pas encore dans une tête de pose/intégration |

## PRÊT 2 — rapports d-R recopiés et ligne Profil de zwilling-echt-1218

### Rapports recopiés à l'identique (sha256 vérifié contre `git show <sha>:<chemin>`)

| sha source | fichier (chemin d’origine conservé) | sha256 (16 premiers) · vérif |
|---|---|---|
| 5bc46b40ed | docs/plan-1217/audit/RELECTURE-C1-POSE-L.md | ca8a320ba6a43a2b OK |
| 339e7515dd | docs/plan-1217/audit/RELECTURE-C1-POSE-M.md | 1eaad806ca4ac2dd OK |
| 92e63d7935 | docs/plan-1217/audit/RELECTURE-MIGRATIONS-M.md | 60866947c1ddf66f OK |
| 0697a99276 | docs/plan-1217/audit/RELECTURE-POSE-N.md | 7b9a26dd255e37ce OK |
| 62c3588f92 | docs/plan-1217/audit/AUDIT-403.md | de97d49857ff90f3 OK |
| a1276853ce | docs/plan-1217/audit/ALLUMAGE-ORDRE.md | 6ea6b35f85179b0d OK |
| bc79c01fcf | docs/plan-1217/audit/ZWEI-TABS-C1.md | ef3c38883465f254 OK |
| a6fad1bff8 | docs/plan-1217/audit/SICHT-MA-PLANSPIEL.md | 94975fb7a6f84db1 OK |
| becdfdeb28 | docs/plan-1217/audit/RECETTE-POSE-N-ESSAI.md | 4a07cffa52afabcf OK |
| a585afb311 | docs/plan-1217/audit/LANGSAM-C1.md | 80c5d2683d510930 OK |
| f43681aa06 | docs/plan-1217/audit/RELECTURE-POSE-M-FINAL.md | 0ee2f8c5d8acad03 OK |
| 4131c4860a | docs/plan-1217/audit/ALLUMAGE-ORDRE.md | 6ea6b35f85179b0d OK |
| 4131c4860a | docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md | ffb2aa2ae04c2607 OK |

Lots : F39 5bc46b40ed · F40 339e7515dd · F45 92e63d7935 · F49 0697a99276 · F46 62c3588f92 · F47 a1276853ce · F48 bc79c01fcf · F52 a6fad1bff8 · I23 becdfdeb28 · F42 a585afb311 · F51 f43681aa06 · I39 4131c4860a (la tête de chaque branche = sha du PRÊT).
ALLUMAGE-ORDRE.md : F47 et I39 portent le même fichier, identique à l'octet (même sha256). I39 contient F47 : une seule copie.
Le rapport propre à I39 est `docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md`. Je l'ai gardé à son chemin d'origine plutôt que de le déplacer sous audit/, pour que le nom et le chemin cités ailleurs restent justes.
Seuls les rapports sont recopiés : les bancs restent sur leurs branches.

### zwilling-echt-1218 : la ligne Profil vient du COMPTE 1

- Ligne introduite par d07f096c67 (auteur REPRISE, 2026-12-18 22:11 +0100, « P Büro/Strategie B2+B3 », lot P du compte 1) : `**Profil** : Büro = bureau seulement (…)`.
- Elle est **déjà corrigée par le compte 1** dans d3716ab3db (« pose m : lignes « **Profil** : » des fiches V2 (registre-recette-1218 8/8) ») : `**Profil** : nur Büro-Profile (`zwilling_buero_garde`, sonst 42501); die Kontonamen sieht jedes Büro-Profil.` Cette version est présente dans pose-1218-m, pose-1218-n-essai et c2-essai-n-plus.
- c2-integration a l'ancienne ligne, parce que sa dernière base pose m est f2434b4a77, d'avant d3716ab3db.
- Essai à blanc, rien commité ni poussé : reprise/c2-reprise-profil-double-1219 + le seul hunk zwilling-echt de d3716ab3db → registre-recette-1218 **8/8 en UTC et en Berlin**, grep vide. Le cherry-pick complet de d3716ab3db, lui, entre en conflit sur 8 fiches absentes de c2-integration.
- **BESOIN COMPTE 1** : aucun travail nouveau. Ton correctif d3716ab3db existe ; c2-integration l'aura en refusionnant pose m. Sinon, la COORDINATION 2 peut prendre ce seul hunk d'une ligne : une fiche du compte 1, donc avec ton accord.
