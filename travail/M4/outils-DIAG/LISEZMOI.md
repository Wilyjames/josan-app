# Outils de la fenêtre DIAG (sortante)

Les outils de travail de ce couloir, poussés AVANT le gel parce qu'ils vivaient
dans un scratchpad de session, qui meurt avec elle. Aucun n'écrit dans le dépôt
tout seul ; aucun ne porte de nom de personne, d'adresse ni de jeton (vérifié
avec la liste dérivée du monde, 28 personnes, 81 formes).

Les chemins supposent la racine du dépôt comme répertoire courant.

| outil | ce qu'il fait | le piège |
|---|---|---|
| `patch-uk.py` | pose un bloc dans UNE fiche de `scripts/v10/lauf4/kontrollen.mjs` ; vérifie ses ancres, REFUSE si la clé existe déjà, re-sérialise en séparateurs compacts `":"` / `","` | la fiche est **une longue ligne** : confronter la sortie à l'octet à une ligne de la maison AVANT d'écrire |
| `clause7.mjs` | réplique exacte de la clause ⑦ de `konversion-1-7` hors vitest, pour voir QUELLES cellules tombent | ⑦ lit les **jours committés**, pas le générateur : un recalage de citation ne la verdit pas |
| `sonde-generateur.mjs` | appelle `erzeugeKontrollen()` et imprime tout le `bericht` (fehlendeFakten, ankerNichtImCode, codeWiderspruch, refusOhneMotif…) | une seule porte écrivante gardée sans fiche → `{tage:{}}` → **tous** les bancs qui lisent les jours tombent |
| `sonde-g0.mjs` | pour une porte, dit si le Sweep voit son validateur et pourquoi il déclare `ohne G0` | le défaut de portée : le validateur peut être **un cran plus profond** que là où le Sweep regarde |
| `ecart.mjs` | compare deux ensembles de rouges (avant/après) et sort les entrées qui n'existent que d'un côté | comparer des **ensembles**, jamais des comptes : deux rouges qui s'échangent donnent le même total |
| `compte-passages.mjs` | compte les passages d'un plan engendré (ancre de documents) | ce compte n'a **aucun** effet d'écran ni de donnée |
| `bisection-5.sh` | rejoue une liste de bancs sur une suite de shas, pour attribuer un rouge à un commit | borner `git log -S` par une plage **et** un chemin, sinon il expire |
| `bisecte-leseplan.sh` | la même chose pour la divergence du LESEPLAN | — |
| `cause-5-bancs.sh` | lance 5 bancs tels quels PUIS avec le registre amputé des portes sans fiche | le registre amputé est une **mesure jetable** : jamais commise, et toute conclusion se revérifie fichier par fichier |
| `mutants.sh <worktree>` | banc de mutation : applique 5 mutants au correctif du bac à sable, relance le banc après chacun, restaure | à lancer dans un **worktree séparé** ; il ne commet rien et vérifie qu'il rend l'arbre propre |
| `sonde-postfach-128-carte.mjs <mode>` | la meme mesure par la VRAIE porte : elle pose la carte read_from (modes `aus`, `an-carte`, `an-opts`) au lieu de passer une option — un vert par l option ne prouve que l option | comparer avec `diff -b` (sans `-b`, 64 fausses differences de padding) ; et pour un AUTRE interrupteur, verifier que le code lit bien par `schalterAn`, sinon la carte ne decide rien et la sonde dit 0 pour une mauvaise raison |
| `sonde-postfach-128.mjs` | balaye `aktionenFuer` sur 16 types x 4 etats de ziel x 2 modes = 128 lignes ; deux passes et un `diff` donnent le PERIMETRE exact d'une retouche (c'est ainsi qu'on a montre que 619a22dccf ne touchait que 4 lignes sur 128) | la liste des types est ecrite a la main, ce n'est PAS le registre : un type absent n'est pas mesure. Pour une cle AUS/AN : deux passes sous AUS (le diff doit etre VIDE) puis deux sous AN |
| `mutants-f8.sh <worktree>` | banc de mutation du correctif F8 (photo d avant cascade) : 5 mutants, relance le banc apres chacun, restaure | DEUX mutants passent VERTS et ce n est pas le banc qui a tort : le refus reconstruit (inobservable en (B), a verrouiller en (A)) et l acteur passe en role (le journal l ecrase, regle 159, verlauf.js:507). Un mutant qui ne mord pas se LIT, il ne se range pas |
| `acte-a5.py` | pose un acte daté au-dessus d'une clause nommée d'un banc (ancre unique vérifiée) | le JSON du Drehbuch n'accepte pas de commentaire : la raison va dans le banc **et** dans le message de commit |
| `RECALAGE-102.md` | le BROUILLON du tableau des 101 recalages + 1 résidu (2 A / 42 B / 58 C), répétition à blanc : 124 → 48 échecs distincts | **à reconstruire** avec `scripts/v10/lauf4/recalage-par-motif.mjs` sur la tête du moment ; ce brouillon date de 17:41Z |
| `ancien.mjs` | la version d'avant d'une sonde, gardée pour comparer | — |

L'outil principal du couloir est dans le dépôt, pas ici :
`scripts/v10/lauf4/recalage-par-motif.mjs` — il ne recale une citation que si son
motif a **exactement une** occurrence dans le corps de SA porte, il imprime tout
`plan` mais seulement `aTrancher.slice(0, 12)`, et il ne tranche jamais à la
place de l'humain.
