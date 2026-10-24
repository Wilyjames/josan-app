# RENDU · KORREKTUR-LOHN · RE-MESURE 24.10.2026

**Tête** : branche `sim5-korrektur-lohn`, base `53391eae` (`origin/sim5-remesure-s2`,
elle-même sur `pose-deux-lignees` `6cea6e7b5`). J'ai pris la tête de S2 comme base
pour avoir sous la main l'instrument qu'elle a posé (`scripts/s3/porte-s3.mjs`) et
ses fichiers de preuve, que ma contre-épreuve et ma re-mesure citent ligne à ligne ;
la fonte ne verra que mes trois commits en plus des siens, déjà poussés.

**Compte** : `p-rolle-lohn`, **et aucun autre** — transféré de S2 par la
coordination (S2 a terminé et est archivée). Aucun autre compte n'a été ouvert, à
aucun moment.

**Staging mesuré** : `https://josan-app-staging.josan-cockpit.workers.dev`,
**build_servi `index-Cj1OXjO1.js`** lu sur la page à CHACUNE des trois passes
(contre-épreuve, geste, re-mesure) — le même que celui de S2, donc aucune mesure
prise à cheval sur deux codes.

**Les deux écarts reçus sont fermés, tous les deux par correction de la DONNÉE
d'exercice, par l'écran.** Aucun SOLL corrigé, aucun défaut de code déclaré,
aucune ligne de code touchée, aucun SQL.

| | ① catalogue `100 SI` | ② Elena (M05) `150 SA` |
|---|---|---|
| Écart (S2) | `ABW-LOHN-CATALOGUE-100SI-01` | `ABW-LOHN-MO5-ZUSATZ-INDIVIDUEL-FEST-01` |
| Contre-épreuve | reproduit | reproduit |
| SOLL | **en vigueur**, pas périmé | **en vigueur**, pas périmé |
| Diagnostic | donnée mal semée | donnée mal semée |
| Verdict | **corrigé-donnée** | **corrigé-donnée** |

## ① Catalogue `FUNKTIONSZUSATZ`, colonne « 100 SI » : +0 € au lieu de +1 €

**Contre-épreuve (`01-contre-epreuve.json`).** Reproduit à l'identique, autre
session, autre code, même build : la première table `.tbl.loehne` de `/loehne`
rend `100 SI = "0"` ; `150 SA = "2"` est bien là. En conséquence directe, lues sur
la même page : Benoit Muster (M02) `18 €/h · 18 € geerbt` et Daria Muster (M04)
`17 €/h · 17 € geerbt` — le `title` de la cellule ne nomme AUCUN Zusatz, ce qui
dit mieux qu'un chiffre que le barème est à zéro et non simplement mal additionné.
L'écran n'était pas en lecture seule (`loehne-nur-lesen` absent, aucun input
désactivé) : le profil Lohn a bien le droit `lohnsaetzeSetzen` ici.

**Diagnostic — le SOLL n'est pas périmé.** Le document d'origine le dit mot pour
mot, `paket/03-FIXTURE-5-MA.json#payment_parameters.function_bonus_sources` :
« global 150 SA +2 EUR et 100 SI +1 EUR ; M05 surcharge individuelle 150 SA
+3 EUR ; aucun taux explicite de fonction ne doit masquer cette composition ».
Et `employees[M02].function_bonus_cents = 100`, `[M04] = 100`, en `mode: "global"`.
Rien, dans aucune clause postérieure, ne remplace ce +1 €. Le SOLL 19/18 €/h
tient : ce n'est pas lui qu'il faut corriger.

**Diagnostic — le code n'est pas en cause, et c'est MESURÉ, pas supposé.** La
règle de composition est bien celle du SOLL (`src/lib/lohn.js:1023` `zusatzFuer`,
`:994` `rateFor`, `:1056` `satzHerkunft` : Grundlohn + Zusatz du code, le barème
individuel d'abord, le global ensuite). Et surtout : une saisie de `1` dans cette
case, par l'écran, A TENU au rechargement du premier coup
(`02-geste.json#pas[0]`), sans toast, sans erreur de console, sans requête en
échec. Une écriture qui persiste n'est pas un défaut d'écriture. Le `0` était donc
une **valeur semée, fausse** — pas un calcul faux.

**Geste.** Écran `/loehne`, table `FUNKTIONSZUSATZ`, colonne « 100 SI » : `0 → 1`.
Un seul champ, sous `p-rolle-lohn`, comme le ferait un Lohn-Manager.

**Re-mesure (`03-re-mesure.json`).** `100 SI` lu `"1"`. Benoit Muster
`19 €/h · 18 € geerbt + 1 € Ausgangswert` — **PASS**. Daria Muster
`18 €/h · 17 € geerbt + 1 € Ausgangswert` — **PASS**.

**Blanc fermé dans le même geste** (consignes §0) :
`BLANC-LOHN-CATALOGUE-FUNKTION-01`, nommé par le train Lohn les 22-23.10 et
reconfirmé négatif par S2 le 24.10 — la cause qu'il nomme n'existe plus à l'écran.
Je ne touche pas à `RUN/BLANCS.jsonl` : c'est un fichier partagé par les douze
lignes, et deux lots n'écrivent jamais le même fichier. La coordination y portera
la fermeture ; mon `VERDICTS.jsonl` la nomme avec sa preuve.

## ② Elena Beispiel (M05), `150 SA` : « 3 €/h · fest » au lieu de « 23 €/h »

**Contre-épreuve (`01-contre-epreuve.json`).** Reproduit à l'identique, et plus
précisément que le constat d'origine : la cellule `150 SA` d'Elena porte une
**valeur explicite `"3"`**, son `title` dit `3 €/h · fest`, et — la lecture qui
tranche — sa ligne « ± Zusätze dieses Mitarbeiters », dépliée par le bouton de sa
propre ligne, est **VIDE** sur la colonne `150 SA` (placeholder `2`, c'est-à-dire
le seul Ausgangswert global). Le +3 € n'est donc pas « mal additionné » : il est
**dans l'autre champ**, celui du taux fixe, qui par construction écrase toute
composition (`src/lib/lohn.js:987` `explizitFuer`, appelé en tête de `rateFor`).
Elle serait payée 3 €/h.

**Diagnostic — le SOLL n'est pas périmé, et la fixture le dit.** Comme le posait
mon ordre de mission : si la fixture d'origine dit 20+3, la donnée est fautive,
pas le SOLL. Elle le dit — `employees[M05]` : `grundlohn_cents: 2000`,
`function_bonus_cents: 300`, `function_bonus_mode: "individual"` — et
`payment_parameters` ajoute la phrase qui interdit exactement l'état trouvé :
« aucun taux explicite de fonction ne doit masquer cette composition ». 20 + 3
= 23 €/h, avec la provenance `eigen`.

**Diagnostic — le code n'est pas en cause.** L'écran faisait précisément son
travail : il AFFICHAIT `fest`, le mot qui dit qu'un taux explicite est en place
(`src/legacy/App.jsx:14214-14219`, `satzHerkunft`). C'est le dispositif posé le
05.09 pour que « le +1,50 posé sur un homme ne ressemble plus à un 16,50 saisi en
dur » : il a fonctionné, et c'est lui qui a rendu l'écart visible. La donnée
était dans le mauvais champ ; rien à corriger dans le code.

**Geste, deux champs, par l'écran.**
(a) cellule de taux FIXE « 150 SA » d'Elena : `3 → vide` — un champ vide HÉRITE ;
(b) sa ligne « ± Zusätze », colonne « 150 SA » : `vide → 3`.
Chacun saisi seul, quitté (le `onBlur` écrit la ligne de Verlauf), puis relu par
rechargement avant de passer au suivant (`02-geste.json#pas[1]`, `#pas[2]`).

**Re-mesure (`03-re-mesure.json`).** Elena Beispiel :
`title = "23 €/h · 20 € geerbt + 3 € eigen"`, cellule explicite vide, chip `±1`
sur sa ligne, et `1× eigen` apparu sous la colonne `150 SA` du catalogue global —
trois témoins indépendants que le +3 vit maintenant dans la table INDIVIDUELLE.
**PASS**, avec la provenance `eigen` exigée par la fixture.

## Avant / après, les cinq sujets du jeu

| Sujet | Avant (contre-épreuve) | Après (re-mesure) | SOLL |
|---|---|---|---|
| Alice Muster (M01) | `22 €/h · 20 € geerbt + 2 € Ausgangswert` ✅ | identique ✅ | 22 |
| Benoit Muster (M02) | `18 €/h · 18 € geerbt` ❌ | `19 €/h · 18 € geerbt + 1 € Ausgangswert` ✅ | 19 |
| Cem Muster (M03) | `21 €/h · 19 € geerbt + 2 € Ausgangswert` ✅ | identique ✅ | 21 |
| Daria Muster (M04) | `17 €/h · 17 € geerbt` ❌ | `18 €/h · 17 € geerbt + 1 € Ausgangswert` ✅ | 18 |
| Elena Beispiel (M05) | `3 €/h · fest` ❌ | `23 €/h · 20 € geerbt + 3 € eigen` ✅ | 23 |

`03-re-mesure.json#verdict_global` : **PASS** — les 5 sujets et les 2 colonnes du
SOLL sont conformes à l'écran. Les deux colonnes du SOLL : `100 SI` = 1,
`150 SA` = 2.

## Ce que j'ai touché, et rien de plus

**Trois champs, nommés un par un**, tous par l'écran `/loehne` sous
`p-rolle-lohn` : `funktionsZusaetze[100]` 0 → 1 ; `loehne[M05]["150 SA"]`
(taux fixe) 3 → vide ; `loehne[M05].zusaetze[150]` absent → 3.

**Et c'est vérifié, pas affirmé.** La comparaison champ par champ de
`01-contre-epreuve.json` et `03-re-mesure.json` donne : une seule colonne changée
dans le catalogue (`100 SI`), les douze autres intactes — **y compris les valeurs
héritées d'une campagne antérieure** (`175 SA W` 1.2, `225 ARB W` 0.8, `250 BAE`
1.2, `275 MO LF` 2.4, …), auxquelles je n'ai pas touché : mon périmètre est
l'écart, pas le ménage, et une bascule globale est interdite. Grundlohn des cinq
sujets inchangé (20/18/19/17/20). Aucun taux fixe ailleurs, aucun Zusatz
individuel ailleurs. Aucune ligne d'un tiers n'entre dans mes fichiers de preuve
(le lecteur ne lit que les cinq sujets, nommés).

**Zéro** : SQL, écriture directe au magasin, purge, bascule globale, ligne de code
modifiée, artefact LAUF-4 commis, autre compte ouvert. `App.jsx` et `styles.js`
sont intouchés (`git diff` ne porte que mes fichiers sous
`REMESURE-24-10/KORREKTUR-LOHN/` et `etat/KORREKTUR-LOHN.json`).

**Journal de la page pendant les trois écritures** : 0 erreur de console,
0 requête en échec, 0 toast, 0 abandon de la garde réseau du jeu
(`02-geste.json#journal_page`). Le `.env` dont la garde réseau a besoin a été posé
hors dépôt (il est dans `.gitignore`) et ne porte que les deux **noms d'hôte**
Supabase, déjà publics dans `docs/STAGING.md` — aucune clé, aucun mot de passe,
nulle part.

## Une piste que je NOMME et que je ne déclare PAS

S2 a relevé une chose qui mérite d'être écrite : « `150 SA` est bien passé à +2 €
depuis la dernière mesure — la moitié du correctif a tenu, l'autre non ». La
moitié d'une correction est la signature exacte du défaut déjà porté par la
campagne sous `ABW-PLAN-CHAMPS-PERDUS-01` (consignes, 22.10 12 h 40, ligne O3) :
`setZusatz` construit son écriture sur le `sd` du DERNIER RENDU
(`src/legacy/App.jsx:14047`), `setStammdaten` dépose un INSTANTANÉ ENTIER
(`src/legacy/App.jsx:2445-2448`), et `letzteSchreibfolge#plane` remplace ce qui
attend par la valeur la plus récente (`src/lib/letzteSchreibfolge.js:55-57`) : deux
saisies rapprochées issues du même rendu périmé se marchent dessus, et la seconde
efface la première en silence. C'est pour cela que j'ai saisi **un champ par
chargement de page, avec un rechargement entre chaque** — et mes trois écritures
ont toutes tenu.

**Je ne le déclare pas pour le train, et je dis pourquoi** : je ne l'ai pas
reproduit. Le faire demanderait deux écritures de plus sur le staging, pour un
défaut qui n'est pas celui de mes deux écarts et qui a déjà sa ligne de correction
ouverte ailleurs. Les consignes §0 écartent les suspicions que personne n'a vues ;
celle-ci est une **piste pour O3**, avec son `path:line`, pas un constat de ma
ligne. Si la coordination la veut prouvée, elle est à deux saisies — et je m'en
charge sur demande.

## Fichiers

- `01-contre-epreuve.json` — contre-épreuve des deux écarts, `BROWSER_STAGING`,
  lecture seule, `ecritures = 0`.
- `02-geste.json` — les trois gestes, un par un : valeur d'avant, valeur saisie,
  toasts, attente, **valeur relue après rechargement**, verdict par pas.
- `03-re-mesure.json` — re-mesure finale, avant/après lu dans `01-…` et non
  recopié à la main, verdict global.
- `VERDICTS.jsonl` — une ligne par écart, lisible par machine.
- `lire-loehne.mjs` — le lecteur d'écran, un seul pour les trois passes ; porte le
  SOLL et le juge. `contre-epreuve.mjs`, `geste-correctif.mjs`, `re-mesure.mjs`.
- `../../etat/KORREKTUR-LOHN.json` — ma ligne d'état.

**Livré.** Les deux écarts de mon compte sont fermés et re-mesurés à l'écran.
Rien d'autre dans mon périmètre : je m'arrête ici, sans chercher de travail.
