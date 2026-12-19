# I154f — garde de paie : `scripts/zwilling-fichen-index.mjs` ne lit plus les fiches lohn* (patch pour le compte 1)

**Défaut (signalé par I154d).** `scripts/zwilling-fichen-index.mjs`, l.14-15 (tête 6e42c42c54) :
`for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort())`, puis
`const t = fs.readFileSync(path.join(dir, f), "utf8");`. Aucune exclusion : les **105** fiches `docs/schalter/lohn*` (comptées
par leur NOM) sont lues en entier par le script, et aussi par chaque banc qui appelle `fichenIndex()`
(`src/modules/zwillingRegler/leitstand/__tests__/f2b-leitstand-1213.test.jsx` l.22/54).

**Pourquoi on ne les retire pas simplement.** Comptage par nom de clé, sans afficher aucune entrée :
- l'index committé a 1610 clés, dont 126 ont « lohn » dans leur nom ;
- sans les fiches lohn*, 102 clés disparaîtraient, et 2 clés passeraient de « retour = true » à false ;
- `fichenIndex.json` est lu par l'app : `src/modules/zwillingRegler/leitstand/laden.js` l.134 (`schalter_fiche` :
  les clés allumées de `read_from` contre l'index) et `schnell.js` l.27 (préchargement). Une clé lohn allumée y deviendrait
  « ohne Fiche » : le Leitstand changerait. Les bancs de paie (non ouverts) peuvent aussi exiger ces entrées.

**Variante retenue, la plus sûre : on garde la clé, et le texte n'est plus lu.**
- `NIE_LESEN = /^lohn/i` : une fiche `lohn-*` ou `lohnsaetze*` est sautée **avant** toute lecture.
- Les entrées qu'elles apportaient viennent de `scripts/zwilling-fichen-index.gesperrt.json`, un instantané **figé**. Il a été
  tiré une fois de l'index committé, par **différence** avec les fiches non-lohn (104 entrées) : aucune fiche lohn n'a été
  ouverte pour le faire. Il contient aussi la liste des 105 **noms** de fiches lohn*.
- L'index généré reste **identique à l'octet** : le Leitstand et tous les bancs voient la même chose.
- Si la liste des fiches lohn* change (un nom ajouté ou retiré), le script s'arrête. Message : « la liste des fiches lohn* a
  changé (105 → 106) — instantané à renouveler par le compte 1 ». Le compte 1 décide alors : nouvelle entrée à la main dans
  l'instantané, ou fiche renommée hors `lohn*`.
- Appel avec un autre dossier (`fichenIndex(dir)`) : l'instantané n'est pas mêlé, et les fiches lohn* restent sautées.
- Limite : pour une clé venue d'une fiche lohn*, « retour » est figé. Une fiche lohn* modifiée n'est plus suivie, par construction.

La garde est **renforcée** ; aucune n'est affaiblie. Aucun fichier de l'app n'est touché ; seuls le script et son instantané changent.

**Preuve dans un arbre jetable** (git worktree détaché, têtes 9cceb27ef3 puis 6e42c42c54, patch appliqué, index régénéré par son script) :
- `git apply --check` : OK sur 6e42c42c54 ;
- surveillant `fs.readFileSync` (`node --import`, il lève une erreur sur tout nom `lohn*`) :
  - avec le patch : 1389 fiches lues, **0 fiche lohn*** ;
  - avec le script de la tête : « PAIE LUE » ;
- `node scripts/zwilling-fichen-index.mjs` : `fichenIndex.json` **identique à l'octet** (`cmp`) ; `--pruefen` : OK ;
- contre-épreuve : une fiche factice vide `lohn-zz-faux-1219.md` (nom seul) → le script s'arrête, « (105 → 106) ».

Bancs qui lisent `fichenIndex`, fichier seul, `--maxWorkers=1`, en UTC **et** en Europe/Berlin (avec le patch) :

| Banc | UTC | Berlin |
|---|---|---|
| f2b-leitstand-1213 (appelle `fichenIndex()`) | 16/16 | 16/16 (aussi sur 6e42c42c54) |
| chiffres-einsatz-1215 | 20/20 | 20/20 |
| einsatz-ruhig-1215 | 9/9 | 9/9 |
| gewohnheit-ruhig-1215 | 10/10 | 10/10 |
| hotfix-wochenplan-1215 | 15/15 | 15/15 |
| lager-zuordnen-1215 | 26/26 | 26/26 |
| uhrzeit-lesen-1215 | 13/13 | 13/13 |
| planspiel1215 puls-1218 | 17/17 | 17/17 |
| rueckweg-16-6-1219 | 16/16 | 16/16 (aussi sur 6e42c42c54) |
| ecrans-172-1217 | 25/25 | 25/25 |
| krise-selbst-1217 | 22/22 | 22/22 |
| vergleich-1217 | 15/15 | 15/15 |
| pilot-ecran-1219 | 21/21 | 21/21 |
| selbst-faelle-1217 | 32/32 | 32/32 |
| stadt-1217 | 10/10 | 10/10 |
| a17-auftrag-ein-fakt-1219 | 8/8 | 8/8 |
| stammqualitaet-1219 | 18/18 | 18/18 |
| c2-fichen/pruefen | 7/8 | 7/8 — rouge DÉJÀ sur la tête (4 fiches -1216 sans Rückweg, pris par I163), sans lien |
| c2-cles-2bis-1219 | 136/137 | 136/137 — rouge DÉJÀ sur la tête (ligne ma-sicht-nur-ich, I157c/I163), sans lien |

Ces deux rouges ne dépendent pas du patch : ils lisent `fichenIndex.json`, identique à l'octet, ou n'appellent pas le script.

**Appliquer (compte 1) :** `git apply docs/plan-1217/compte2/besoins/I154f/fichen-index-lohn.patch`, puis
`node scripts/zwilling-fichen-index.mjs --pruefen` (doit rester OK sans régénérer).
