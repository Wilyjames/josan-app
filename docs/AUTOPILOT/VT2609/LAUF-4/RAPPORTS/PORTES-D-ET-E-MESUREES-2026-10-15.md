# LAUF 4 · les portes des phases D et E, mesurées contre leur texte

Écrit le 15.10.2026 sur la tête du socle **`b450252e0`** (train 88), dans
`Temp/josan-phases`, branche `phases-bcde`. Tout ce qui suit est mesuré par les
commandes citées. Rien n'a été écrit sur une base, la production n'a pas été
lue, et aucun mot de passe n'a touché une ligne de commande.

Les deux portes sont celles du concept
`docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md` §8, mot pour mot.

---

## 1. Ce que je corrige de mon propre document de passation

La passation du 15.10 (`PASSATION-COORDINATION-2026-10-15.md` §6) portait, pour
la phase E : « **NON VERIFIEE PAR MOI** — `PHASE-E/RAPPORT-E1..E3` existent ».

**Ces rapports ne sont pas ceux de la phase E du LAUF 4.** Mesure :
`docs/AUTOPILOT/PHASE-E/RAPPORT-E1..E4.md` portent tous la même origine en
tête, « livré le **30.09.2026**, workflow `wf_e0befa73-c6d` », et leur seul
commit est `0f6e7e4ac` du 30.09, dont le sujet dit « les six rapports des
agents E1–E4 et F1–F2 (**phases E et F du concept**) » — le concept de la
professionnalisation, pas le LAUF 4, qui n'était pas encore écrit (son concept
est daté du 11.10). Leurs sujets le confirment : Wirtschaft, Lohn,
LN-Dossier, Lohn-Manager.

**Citer ce dossier donnait à la phase E un crédit qu'elle n'avait pas.** Une
phase dont on dit « des rapports existent » se lit comme à moitié faite ; la
vérité est qu'aucun document ne portait sa porte. C'est un sur-crédit, et un
sur-crédit circule plus facilement parce que personne n'a envie de le refuser.

Le seul document du LAUF 4 sur la phase E est
`RAPPORTS/M2-PHASE-E.md` (11.10, commit `db1ba8aed`). Il est bon et il est
honnête, mais il couvre les **décisions 2 et 3 du §12** (la copie figée, le D0
chiffré, les tables du lot 532, le reliquat du jour 1 du LAUF 3). **Il ne
mesure pas la porte**, et il ne le prétend pas.

---

## 2. La porte de la phase E, mesurée pour la première fois

La porte, mot pour mot : « **Le staging égale l'instantané du banc au J0** ».

L'instrument existe, il est pur et il ne touche aucune base :

```
node scripts/v10/lauf4/schnappschuss.mjs --mit-banc \
  SCHNAPPSCHUSS-STAGING-2026-10-12.json SCHNAPPSCHUSS-BANC-2026-11-25.json
```

Résultat, le 15.10 :

| Mesure | Valeur |
|---|---|
| clefs égales | **1** (`state:lohnkonfig`) |
| clefs présentes des deux côtés, contenu **différent** | **16** |
| clefs seulement au banc | 1 (`state:eventlog_stand`) |
| clefs seulement au staging | **105** |
| total des clefs de l'instantané du banc au J0 | 18 |
| total des clefs du staging | 122 |
| avis (`meldungen`) | banc **57**, staging **2 280** |

Les 16 qui diffèrent : `app:stammdaten`, `plan:index`,
`plan:week:23.11-29.11.26`, `state:eventlog`, `state:finanzen`,
`state:fuhrpark`, `state:ist`, `state:lohnsaetze`, `state:material`,
`state:nachweis`, `state:personalakte`, `state:rechnreg`, `state:statistik`,
`state:unterkunft`, `state:unterkunft_zuordnungen`, `state:verwaltung`.

**Ce que ça dit, et ce que ça ne dit pas.** Les 105 clefs du seul staging ne
sont pas un défaut : le monde MEM du banc est semé, il ne bâtit pas la maison
entière, et l'outil le dit lui-même en tête de sa sortie (le banc lit le
planning par le KV, le staging par les tables). Le chiffre qui porte la porte
est le couple **1 égale / 16 différentes** : sur les 18 clefs que l'instantané
du J0 possède, **une seule s'accorde avec le staging**.

**Et une limite qu'il faut dire avant que quelqu'un s'en serve.** Le seul
instantané de staging qui existe porte le tag `2026-10-12` : il n'a pas été
pris AU J0, il a été pris comme référence. **Il n'existe aucun instantané de
staging tagué au J0 (`--tag 2026-11-25`).** La mesure ci-dessus donne donc la
distance d'aujourd'hui, pas le verdict du J0. Pour fermer la porte il faut
`schnappschuss.mjs --welt staging --tag 2026-11-25`, qui lit la base du staging
et demande un arbre portant `.env` ; la production y est refusée par la garde
du fichier et aucune option ne la rouvre.

**La conséquence pour la phase F, et elle n'est pas petite.** La phase F joue
jour par jour et compare après chaque jour. Elle a déjà joué deux gestes. Tant
que la porte E n'est pas fermée, chaque jour se compare depuis un monde de
départ dont personne n'a mesuré l'écart avec celui que le banc croit. C'est le
§8 (« la suivante ne commence pas avant ») rendu concret, en chiffres.

---

## 3. La porte de la phase D, remesurée

La porte : « **Zéro ancre manquante, zéro recette sans geste** », jugée **par
jour** depuis la décision de coordination du 15.10.

```
node scripts/v10/lauf4/ecran/jours-murs.mjs
```

**13 jours mûrs sur 28.** Blocs retenus : **2026-11-26 → 2026-12-09 (14 j)**
et **2027-01-07**. Mûrs : 2026-12-10 → 12-16 (7 j), 12-24 → 12-26 (3 j),
12-31, 2027-01-04, 2027-01-06.

Et les causes, totalisées sur les jours retenus — c'est ce que la carte apporte
de neuf, parce qu'elle nomme le lot qui ferme chaque ligne :

| Cause | Fautes | Chez |
|---|---|---|
| recette à écrire | **774** | CET |
| essai interdit sans ancre | **436** | CET / ANC |
| essai par la base incomplet | **49** | Drehbuch |
| pas illisible (chemin cité absent) | **19** | Drehbuch |

**1 278 fautes, et 1 210 d'entre elles (94,7 %) sont du volume de gabarits et
d'ancres.** La phase D ne se débloque donc pas par un raisonnement : elle se
débloque par des lots qui écrivent des recettes et posent des ancres. Les 68
qui restent sont du Drehbuch, et les 49 « essai par la base » sont traitées
dans le même train que ce document (voir `BASIS-KANDIDATEN.json`).

---

## 4. Le bilan des sept portes après ce train

| Phase | Porte, mot pour mot | État mesuré le 15.10 sur `b450252e0` |
|---|---|---|
| A. Le socle | suite complète verte | **ouverte** — son rouge connu (`imports-pass`) est corrigé sur `origin/phase-a` `168664819`, non fondu ; la suite des 105 fichiers ne finit pas, donc la porte n'est pas jugeable |
| B. Le Drehbuch | zéro élément sans geste, zéro fonction sans ses liens, liste des exclusions remise à le propriétaire | **FERMÉE** — `--porte-b` OUVERT 0 ; liste **591 lignes**, **signée par le propriétaire le 15.10** (« je resigne  pour la phase B ») |
| C. Le banc des 21 jours | 100 % au banc, oracle fermé, 5 522 contrôles joués | **ouverte** — 4 216/7 283 jouables (57,9 %), 0 faute de schéma, 0 faute d'ordre ; obstacles : aucune recette 1 066, sans ancre 552, basis 62 |
| D. L'écran à blanc | zéro ancre manquante, zéro recette sans geste | **fermée pour 13 jours sur 28** (§3) |
| E. Le J0 relu | le staging égale l'instantané du banc au J0 | **ouverte, et mesurée ici pour la première fois** : 1 égale, 16 différentes ; aucun instantané de staging au J0 (§2) |
| F. Les 21 jours | comparateur sans écart ouvert pour le jour | 2 gestes d'écran joués, avant la fermeture de A, C, D et E |
| G. La fin | les critères du §11 | non commencée |

---

## 5. Ce que je n'ai pas fait, et pourquoi

- **Je n'ai pas pris d'instantané du staging au J0.** Il lit une base vivante et
  change la référence de la campagne ; ce n'est pas une mesure à improviser
  depuis une fenêtre de correction.
- **Je n'ai pas écrit les `basis` manquants dans le Drehbuch.** Les 62 gestes
  sont tous des `#kontrolle`, et le lot K4 écrivait au moment de cette mesure.
  Deux lots n'écrivent jamais le même fichier.
- **Je n'ai pas rempli les 14 portes sans sujet.** Elles se complètent au
  registre des liens, pas au Drehbuch, et le registre a son propriétaire.
- **Je n'ai pas joué la suite complète de la phase A.** Elle ne finit pas, et
  c'est l'objet d'une tâche à part.
