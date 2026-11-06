# PREUVE-P2B · contre-relecture adverse rappels-push (LAUF 4)

- B : coord/rappels-p2, tête **8c7144316** (contre-relecture du REJET de 821fdfab7, PREUVE-P2).
- A : coord/rappels-push, tête **80aeabc47** (delta au-dessus de c55aa58c4, mineurs n1 à n4).
- Aucune connexion prod ni staging. Worktrees jetables dans le scratchpad, node_modules en lien symbolique, TZ=Europe/Berlin, PGlite seulement.

## VERDICTS
- **B 8c7144316 : ACCEPTÉ.** 0 bloquant, 0 majeur, 1 mineur (administratif).
- **A 80aeabc47 : ACCEPTÉ.** 0 bloquant, 0 majeur, 0 mineur.

## patch-id --stable
- B : 2a486eac4..8c7144316 = **c274eafd11fc520c** = l'annonce. Sur la base annoncée par C (003a1fde8..8c7144316), on obtient 87330bef99c17b1a. Ce diff contient en plus la fusion A 2a486eac4.
- A : fc98f57dc..80aeabc47 = **fc62972819c5b762** = l'annonce. Depuis c55aa58c4, on obtient 623ce039269a0379. Ce diff contient en plus fc98f57dc, qui n'ajoute que `lecture-m3-aktivitaet.json` (docs).
- Mineur n9 : les annonces de patch-id portent sur le dernier commit seul, pas sur la base que nomme la demande. Le contenu est le même.

## Fermeture des constats de PREUVE-P2 (rouge avant → vert après)
- **M1** : union `sichtbar = !(ruheTage > 0) && (ios || art === "einladung")`, union.jsx.txt:138, sha256 6cd60b92f03bfb7c = l'annonce.
  - Banc vivant push-einladung-team-m1 : 1/2 rouge sur B seul (attendu), 2/2 sur l'union.
  - Mutant U1 (retrait de `!(ruheTage>0)`) : TUÉ (2 rouges). FERMÉ.
- **n5** : D5 ne note plus que `ios || art === "einladung"`. La ligne « bloqué » prend le jour (plafond) mais ne compte pas de pas.
  - Mutant B1 (`ios || !!art`) : TUÉ. FERMÉ.
- **n6** : `schrittMerken` compte un pas par jour de Berlin, que l'invite soit montrée ou reçoive « Später ».
  - Sonde `sondes-P2B/sonde-n6.test.js`, 60 jours, invites montrées les jours 0,1,2,9,16,23,53, à l'identique pour une invite ignorée, refusée ou rechargée 4×/jour. Cela fait **6 invites sur les 30 premiers jours** (≤ 7).
  - Mutants B2 (deux pas le même jour) et B8 (seuil 6 → 7) : TUÉS. FERMÉ.
- **n7** : `einladungEntscheid` est pure.
  - E3 (B3 `bereit = true`), E7 (B4 sans `verweigertMerken`), E9 (B7 iPhone qui ignore `frei`) et P6 (B6 ancienne marque = 0) : TOUS TUÉS. FERMÉ.
- **n8** : `blockiertHilfe` distingue navigateur, PWA Android et PWA iPhone ; le lien `/download/` est retiré de la ligne « bloqué ». Il reste sur l'astuce d'installation iPhone, et c'est voulu.
  - Mutant B5 (branche Android rendue inatteignable) : TUÉ. FERMÉ.
- **A n1, n2 et n3** : les survivants S6, S8, S9, S10 et R5 sont désormais TUÉS (5 sur 5, `sondes-P2B/mut-A.mjs`). **n4** : la note sur le fuseau est au PLAN §11. FERMÉ.

## Chiffres
| Contrôle | Résultat |
|---|---|
| B seul : rappels-push/ + hotfix-0311/push-einladung + ma-erreichbarkeit | 17 rouges = 9 intégration + 7 fusion + 1 team-m1, tous ATTENDUS (passation §3) |
| Union (union.jsx.txt à la place de PushEinladung.jsx) : fusion + team-m1 + einladung-rhythmus + aufs-handy + hotfix-0311 | **59/59** |
| A : push-abdeckung-pglite | **18/18** |
| Mutants B (sur l'union, `mut-B.mjs`) | **9/9 tués** |
| Mutants A (`mut-A.mjs`) | **5/5 tués** |
| liens.mjs --plan --controle / refus-motif-leer | 0 / 0 (7487 gestes) |
| ESLint (fichiers du diff, B et A) | 0 / 0 |
| vite build (B) | 0 |
| Invariants App.jsx / roles.js / styles.js | 22520 / 1901 / 21440 |
| merge-tree vs a1f95e4a4 | 0 conflit (B et A) |
| merge-tree vs coord/* qui touchent PushEinladung (ma-erreichbarkeit, dispoteam-*, mae-*, hotfix-schicht-*) | conflit sur PushEinladung.jsx (et audit-schirm-rendu pour mae / ma-erreichbarkeit). Ce sont **les mêmes qu'avec 821fdfab7**, l'union du train réglée par union.jsx.txt (passation §4) ; rien de nouveau. |
