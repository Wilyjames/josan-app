# REPRISE — fenêtre SOCLE-RESEAU (couloir réseau / stockage)

Écrit le 14.11.2026 à 17:20Z par la fenêtre sortante, À PARTIR DES LIGNES DU REGISTRE
(`travail/M4/plan/registre/TRAIN-40..43.txt`) et des sha mesurés par `git ls-remote`,
pas de mémoire. Aucun nom de personne, aucun secret, aucune ligne d'attribution.

## 1. Le couloir

Fichiers exclusifs : `src/supabase.js`, `src/lib/storage.js`, `src/data/netzTot.js`,
`src/data/sessionMeldungen.js`, `src/lib/sitzungsmagazin.js`, `src/lib/frische.js`.
Feuilles créées par ce couloir (modules SANS import, lus par storage.js) :
`src/data/ausstandVerfall.js`, `src/data/blobAus.js`.
Travail SÉQUENTIEL ; `storage.js` est le cœur. Hors couloir : demander à la coordination.
Fichiers à jeton (`src/legacy/App.jsx`, `src/styles.js`, `src/lib/roles.js`,
`src/lib/backup.js`) : jamais sans jeton, on REMPLACE des lignes, on n'insère pas.
`echtzeitKarte.js` n'entre jamais dans un lot. Aucune migration : le SQL passe par A.mig.

## 2. Les items, ligne du registre par ligne du registre

| item | ligne du registre | train | état | prochaine étape | rouges connus |
|---|---|---|---|---|---|
| G4 | TRAIN-40 l.25 (porteur HORS-LIGNE ; interrupteur `start_wache_netz_tot`) | 40 | **FAIT** — `d3882d13ba` sur `m4/t40-socle-1114` | rien | — |
| H3 | TRAIN-40 l.27 (porteur SOCLE-RESEAU) | 40 | **FAIT** — `1aefd5ac07` sur `m4/t40-socle-1114` (1 ligne remplacée, `frische.js` l.108) | rien | — |
| C5 | TRAIN-41 l.44 | 41 | **FAIT** — `233a59e316`, repris au candidat 41 par le squash `ee5b7dcb3e` | rien | a cassé `fix-tank/demo-welt-netz` (garde TEXTUELLE sur les options de `createClient`) → réparé, voir §4 |
| G5 | TRAIN-41 l.56 (interrupteur `offline:ausstand_verfall`, AUS) | 41 | **FAIT** — `7db16d8c4b` + `ddab98f425` | rien | a cassé l'épingle littérale de `urgence-1410-echtzeit-ohne-ok-und-310-weg` (HALTEGRUENDE / BEKANNTE_GRUENDE) → réparé, voir §4 |
| G7 | TRAIN-41 l.57 | 41 | **DÉJÀ DANS LE GEL** (prouvé : le squash du train 33 le portait ; 119 tests verts) — rien à écrire | rien | — |
| I3 | TRAIN-41 l.63 | 41 | **FAIT** — `2c2f616e7b` + `083bf73cf3` + `3d39495021` | rien | `083bf73cf3` avait annulé par l'INDEX la part `storage.js` (piège E73, §5) ; réparé par `3d39495021`, diff vs `2c2f616e7b` = 0 |
| P40 (part `src/supabase.js`) | TRAIN-41 l.70 (porteur C-PLAN ; interrupteurs `plan.sperre_serveur`, `plansperre.je_funktion`) | 41 | **FAIT** — `24d92796d7`, au candidat 41 `src/supabase.js` **l.1061**, une seule fois | **NE RIEN REPOSER** : une seconde ligne serait un doublon (256 branches `m3/*`+`m5/*` grepées, 7 l'héritent du squash, 0 doublon) | banc témoin `m2-plansperre-client-2-1111/kv-nicht-planbar-bout-en-bout-pglite` **4/4** ; contre-épreuve sans la clause : 1 rouge/4 |
| E5 | TRAIN-41 l.52 (porteur LIGNES + jeton) | 41 | **DÉJÀ DANS LE GEL** — rien à écrire | rien | — |
| P029-3 | pas de ligne au registre (parcours 029) | 41 | **COUVERT SANS CODE** : l'écran a déménagé dans `src/modules/stammdaten/StammdatenSchirm.jsx` (règle à 4 endroits), les 6 lignes App.jsx du lot C étaient inapplicables ; en-tête du banc corrigé par `88d92cd6ed` | rien | — |
| E3 | TRAIN-42 l.41 (porteur LIGNES ; `read_from["<domaine>:blob"]`) | 42 | **FAIT, INERTE** — `e81bba008e` sur `m4/t42-socle-1114` ; inertie gardée par banc | allumage : jamais par cette fenêtre | — |
| E4 | TRAIN-42 l.42 (porteur LIGNES) | 42 | **FAIT** — part client `fbe11b76e0`, après le merge `baa55c8d35` de la migration **433680** ; la part client et la migration entrent ENSEMBLE | rien | mesures : banc e4 3/3, `s01-quellen-register` 7/7, `umzug/zeile-a-pglite` 11/11, les 39 bancs qui lisent ces registres 654/654 ; sens inverse (3 lignes retirées) : 7 rouges |
| E4 (acte de banc) | — | 42 | **FAIT** — `063ff0d2e8` : `umzug-d7/d7-schreib-zeile-pglite` passe sous la clé d'E4 (AUS = BLOB, AN = lignes) | rien | 87/87 ; mutations : miroir non aligné → 1 rouge, EIN à la place d'AUS → 7 rouges |
| H4 | TRAIN-41 l.59 (porteur **PERF**) | 41 | **PAS À CETTE FENÊTRE** : la ligne proposée importait un poseur absent de la base (il ne vit que sur la branche PERF) et aurait cassé le graphe de modules ; décision : l'assembleur la pose après PERF | rien | — |

## 3. Branches de la fenêtre (sha mesurés `git ls-remote`, 14.11 17:20Z)

| branche | sha | contenu |
|---|---|---|
| `m4/t40-socle-1114` | `d3882d13ba` | H3, G4 |
| `m4/t41-socle-1114` | `39c2b04a70` | C5, G5, P40, I3, fiches d'interrupteurs, GEMERKTE_SCHALTER |
| `m4/t41-socle-demo-1114` | `66d70d5597` | correctif `demo-welt-netz` (§4) |
| `m4/t41-urgence1410-epingle-1114` | `b6bd2b5038` | correctif `urgence-1410` (§4) |
| `m4/t42-socle-1114` | `063ff0d2e8` | E3 inerte, merge 433680 + part client E4, acte `d7-schreib-zeile` |

Candidats au moment de l'écriture : 41 `de9ab99c9b`, 42 `f4202bd99b`.
Règles de branche : `git push -u origin <branche>`, jamais de force-push, pas de PR,
pas de stash, on ne touche pas `main`, pas de commentaire GitHub.
Identité git de la fenêtre depuis le 14.11 : `-c user.name=SOCLE -c user.email=SOCLE@bus`.

## 4. Correctifs en cours / en attente de reprise

1. **`m4/t41-socle-demo-1114@66d70d5597`** — `src/__tests__/fix-tank/demo-welt-netz.test.js`.
   Le rouge était TEXTUEL : l'épreuve exigeait que `{ global: { fetch: … } }` soit le SEUL
   membre des options de `createClient`, et C5 y ajoute `auth: { storage: … }`. AUCUNE requête
   n'échappe à la garde (câblage du fetch inchangé ; l'adaptateur est une FEUILLE sans import,
   sur `window.localStorage`, 0 `fetch`). L'expression admet maintenant le seul membre `auth`,
   et DEUX mutants neufs gardent l'ouverture (second `global`, câblage déplacé). 12/12 ;
   `src/supabase.js` n'est pas touché. Le fichier appartient au lot fix-tank : la reprise par
   l'assembleur attend le OUI de la coordination.
2. **`m4/t41-urgence1410-epingle-1114@b6bd2b5038`** — l'épingle LIT les deux ensembles au lieu
   de les recopier au caractère, et affirme ce que dit son titre (« sitzung » absent de
   HALTEGRUENDE, présent dans BEKANNTE_GRUENDE) ; assertion AJOUTÉE : HALTEGRUENDE ⊆
   BEKANNTE_GRUENDE. 9/9 et `qcm/o3` 21/21 ; contre-épreuve (« sitzung » remis) : 2 rouges.
   Contrôlé par la coordination, donné à l'assembleur du 41-42.
3. **TROUS D7-BANC — porteur : cette fenêtre, APRÈS le train 43, rien avant.**
   (a) dans le cas (d) EXISTANT de `d7-schreib-zeile-pglite`, un `.catch(… grund:"aus")` avale
   n'importe quelle erreur de charge : ce cas ne distingue pas AUS d'AN ;
   (b) `antraege` et `sonstige_antraege` répondent « aus » même sous EIN — MESURÉ : ce n'est le
   défaut d'aucun item, c'est la garde Eigen du KERN v2i
   (`20261101565000_zeile_a_kern_v2i_waechter.sql` l.133-134 : `los in ('D9','ZEILE-A')` +
   clé à Eigen-Spec sans plein droit de lecture → `{ok:false, grund:'aus', eigen:true}`,
   APRÈS le test de l'interrupteur, AVANT celui de la charge) ;
   (c) deux conditions mortes l.373 et l.441 (boucles sur ZKEYS, la clé ne peut pas y apparaître) ;
   (d) le cas (d) neuf doit séparer le « aus » de l'interrupteur du « aus » de l'Eigen.
4. **Diagnostic `audit-schirm-rendu` (fait, AUCUN correctif : les trois rouges sont d'autres
   couloirs).** Mesuré : 4 rouges / 389, les MÊMES sur la tête 42 `f4202bd99b` et sur le
   candidat 41 — donc aucune régression du 42.
   ① `koordination/GfReiter` « Element type is invalid » (banc l.475) : `<Innen>` rendu sans hôte ;
   **le correctif existe et n'est cascadé nulle part** : `349bcba8d0` sur `m5/t41-c1a-gf04-1114`.
   ② `unterkunft/UnterkunftBereich` `.filter is not a function` (banc l.475) : le double `useQuery`
   du banc (l.74-84) rend la donnée BRUTE et n'applique jamais `select`, alors que l'écran lit la
   clé partagée avec `select` ; recommandation de la coordination : l'écran se défend en local.
   ③ `VIDE_PAR_DESSEIN` 118 ≠ 117 (banc l.785) : le composant neuf `projekte/NachtragZahlung`
   (`return null` sans sa prop) n'est pas inscrit dans la liste datée.
   ④ un QUATRIÈME rouge (banc l.846) est la CONSÉQUENCE de ① et ② : sa liste reçue est la liste
   attendue plus exactement ces deux écrans ; il reverdira seul.
   **Prochaine étape, sur feu de la coordination** : rejouer `audit-schirm-rendu` sur la nouvelle
   tête 41 dès que ① y est posé.

## 5. Les pièges de ce couloir (à lire avant d'écrire une ligne)

- **E73** (`travail/M4/fen/commun.txt` l.54) : `git checkout <commit> -- <fichier>` pour prouver un
  rouge met AUSSI cette version dans l'INDEX. Après une telle preuve : `git diff --cached` AVANT le
  commit suivant ; préférer `cp` d'une copie de côté. Un écart ouvert et fermé sur ce piège
  (`travail/M4/controle/ECARTS.md` l.93).
- Une ligne ajoutée à la FIN d'une ligne qui se termine par `//` est COMMENTÉE : dans
  `src/data/backendFlag.js` l.403 (403 lignes, compte INCHANGÉ), insérer AVANT le premier `//`.
- **TDZ** : un `let` en fin de `storage.js` lu pendant l'évaluation (cycle d'import, le poseur vient
  de `backendFlag.js`) donne « Cannot access … before initialization ». L'état d'un interrupteur va
  dans une FEUILLE (`src/data/<x>.js`, sans import) que `storage.js` ne fait que LIRE.
- Une vingtaine de bancs DOUBLENT `storage.js` : tout export neuf y devient
  « No <X> export is defined on the mock ». Même conclusion : l'état va dans une feuille.
- Lire un interrupteur peut déclencher un effet ASYNCHRONE (lecture de la carte) : poser d'abord la
  question pure, l'interrupteur ensuite, et ÉPINGLER cet ordre dans le banc.
- Les bancs `|zeitbaenke|` (pglite/perf) sont exclus de la configuration par défaut ; les bancs
  `*-perf-pglite` aussi. Un banc `*-pglite` qui n'est pas `-perf` tourne, lui, dans le groupe par défaut.
- Les commutateurs d'appareil se déclarent dans `GEMERKTE_SCHALTER` (`backendFlag.js` l.386) et un
  banc-garde épingle la liste EXACTE : un commutateur neuf = une entrée, sinon rouge.
- Jamais retirer une assertion, jamais sauter un banc pour obtenir du vert ; un banc-garde qu'on
  élargit se paie par un mutant neuf qui mesure l'élargissement.
- Un identifiant appelé se résout jusqu'à sa DÉCLARATION DANS LE FICHIER avant d'affirmer ce qu'il
  fait : un fichier peut redéfinir un helper (par ex. un `logEreignis` local qui impose son domaine)
  et le défaut de la bibliothèque n'est alors pas celui qui s'applique.

## FINAL 18:07Z — gel de la fenêtre

Écrit au « GEL SOCLE-RESEAU » (18:03Z). Rien de neuf n'a été codé après le gel ; les trois
relectures tierces en cours ont été TERMINÉES et rendues avant d'écrire cette section.
Tous les sha ci-dessous sont mesurés par `git ls-remote origin`, 14.11.2026 18:07Z.

### Branches de la fenêtre sur origin (inchangées depuis §3)

| branche | sha | état |
|---|---|---|
| `m4/t40-socle-1114` | `d3882d13ba` | poussée, rien en attente |
| `m4/t41-socle-1114` | `39c2b04a70` | poussée, rien en attente |
| `m4/t41-socle-demo-1114` | `66d70d5597` | poussée ; reprise par l'assembleur (§4.1) |
| `m4/t41-urgence1410-epingle-1114` | `b6bd2b5038` | poussée ; reprise par l'assembleur (§4.2) |
| `m4/t42-socle-1114` | `063ff0d2e8` | poussée ; arbre de travail propre, index vide, HEAD = ce sha |

Rien d'autre n'est local : aucun commit non poussé, aucun `stash`, aucun arbre détaché
(les deux `git worktree` ouverts pour les relectures du jour ont été retirés).

### Outils de la fenêtre, maintenant sur le bus

`travail/M4/outils-SOCLE-RESEAU/` — quatre outils + la méthode des relectures tierces
(`LISEZMOI.md` : arbre détaché, piège de l'index, discipline de mutation, mutation du MONDE
plutôt que d'une migration posée). Tous joués avant d'être écrits ; chemin d'arbre en argument.

### Relectures tierces — FAITES, verdicts rendus à la coordination

| sujet | branche@sha | base | verdict | rendu |
|---|---|---|---|---|
| B14, part serveur (banc) | `m4/t42-sql-b14-1114@68a748a8e6` | `89d92b94da` | **OUI** | 17:38Z, accusé 17:41Z |
| P48 + P94 (catalogue des droits) | `m4/t42-droits-p48-1114@c69231f4d5` | `9982329b92` | **OUI** | 17:57Z (+ complément 18:03Z), accusé 18:01Z |
| VW-04 (masque médical client) | `m4/t41-vw04-maske-1114@21791cbf0d` | `9602fc82b9` | **OUI** | 18:03Z |

Preuves derrière chaque OUI, pour qui reprend le dossier :
- **B14** : banc 10/10 ; droits de production chargés (1864 lignes) ; `dokumente.medizinisch.select`
  tenu par exactement administrator / geschaeftsfuehrung / verwaltung = la partition du banc ;
  mutation du MONDE ④ (garder `20261106120500` au lieu de l'ôter) → ④ seul rouge ; ① non muet
  puisque ③ passe pour les quatre mêmes profils.
- **P48/P94** : texte client = texte de la migration octet pour octet (outil
  `catalogue-vs-migration.py`, VERT sur 433310 et 433490) ; bloc W4 len 82627 / sha 8ac87d79…
  IDENTIQUE base et branche et `saatFehlt()` vide (outil `w4-bloc-empreinte.mjs`) ;
  `standardMatrix()` sur 16 profils **+3 / −0** (outils `standard-matrix-*`) ; 6 fichiers 30 verts
  puis 114 fichiers 1950 verts ; 4 mutations, chacune 1 rouge au bon endroit (dont « SERVER_GEPRUEFT
  retiré » → c15-e21 rouge, donc la liste est MESURÉE contre le serveur, pas déclarée).
- **VW-04** : inertie sous AUS prouvée à la RÉFÉRENCE (`maDokumente` est la même liste, sans carte,
  sur « ein / aus / true » et sur lecteur qui jette) ; porte du droit inchangée à l'entrée de
  `medizinSicht` (un seul `hatRecht`, repli 040770) ; `schalterAn` lecteur pur ; rien ne mute la
  liste derrière `DOK_CACHE` (toutes les écritures du dépôt refont le tableau ; le seul cas
  d'identité survivante est la moitié `typen` de la clé, que la clause ⑨ rejoue) ; 33 verts sur les
  3 bancs du masque, 1469 verts sur tout `verwaltung/__tests__` ; mutations : branche AUS retirée
  → les 3 clauses AUS rouges, clé du cache amputée → ⑨ rouge.

Deux remarques transmises avec le verdict VW-04, non bloquantes et HORS couloir :
`src/modules/dokumentation/buecher/verwaltung.js:98` lit `d.prueferName || d.pruefung.von ||
d.pruefung.wer` pour la colonne « Geprüft von » avec son propre masque de types, sans passer par
`medizinSicht` : même interrupteur AN, le nom du prüfer y reste lisible (fuite PRÉEXISTANTE, à
nommer si K09.15b doit être clos) ; et la fiche de l'interrupteur annonce encore une part serveur
à venir, périmée depuis la décision « B14 serveur = déjà couvert par 120500 ».

### Alerte laissée au train (ni mon couloir, ni VW-04)

`src/modules/verwaltung/__tests__/sim5-t6u-cascade-16-le-refus-se-propage.test.js:258` est **rouge
sur la base du 41** : `lignes("../../unterkunft/repository.js").length` attendu 2532, mesuré
**2643**. VW-04 ne touche pas `unterkunft/` (4 fichiers au diff), donc le fichier est identique à
sa base : un lot d'unterkunft a grossi le fichier sans remettre l'ancre.

### À faire après la reprise

1. **TROUS D7-BANC** (porteur : cette fenêtre, SEULEMENT après le train 43, rien avant) :
   (a) le `.catch` qui avale la réponse de la porte dans le cas (d) existant ;
   (b) `antraege` / `sonstige_antraege` répondent « aus » sous EIN — c'est la garde **Eigen** de
   KERN v2i (`20261101565000_zeile_a_kern_v2i_waechter.sql` l.133-134), DOCUMENTÉ, pas un défaut ;
   (c) deux conditions mortes l.373 et l.441 ;
   (d) le cas (d) que j'ai ajouté devrait séparer le « aus » de l'interrupteur du « aus » d'Eigen.
2. **Rejeu éventuel d'`audit-schirm-rendu`** quand les parts ② et ③ sont livrées, sur feu de la
   coordination (diagnostic des 4 rouges et le correctif déjà écrit `349bcba8d0` sont au §4).
3. Les deux correctifs §4.1 et §4.2 attendent la reprise par l'assembleur, pas une action d'ici.

### Messages non traités, attentes

AUCUN : la file de la fenêtre est vide au moment du gel (dernier message lu 18:04Z, répondu).
Aucune relecture n'est en cours ; aucune branche n'est attendue ; rien n'est demandé à personne,
sauf la relève du point « à faire » ci-dessus. La fenêtre n'allume, ne pose, ne déploie rien et
n'a jamais ouvert la production ni le staging.
