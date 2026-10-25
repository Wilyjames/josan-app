# La cause du zéro A17, sur pièces — sujet par sujet

## Le mois que l'écran montrait : OCTOBRE 2026

Pièce : `ist/paie-uez-a17-clause143-creneau-lohn-3.json` (9982955d7) —
« Les 5/5 sujets affichent EXACTEMENT 0,00 € de Lohnkosten-Gesamt **pour
octobre 2026** sur /lohnauto ».

## Lohn a raison sur le mois — je confirme, et je l'avais mesuré d'abord

L'oracle décrit **novembre**, pas octobre. Confirmé, avec les citations de la
fixture (`paket/03-FIXTURE-5-MA.json`) :

- `calendar.financial_month` = **`"2026-11"`**, gelé ;
- les cinq `financial_shifts` : **02, 03 et 04 novembre** ;
- formation M03 (05.11), Büro M05 (06.11), extension C (05.11) ;
- les seules lignes d'**octobre** : les cinq missions `DAY-*` du **21.10**,
  chacune `"not_in_financial_ledger": true` ; checkpoint DAY0 : « ne fait pas
  partie du total FIN » ;
- le checkpoint `BASE`, d'où viennent les 144–184 €, est « 5 missions FIN,
  formation M03 et Büro M05 » — donc novembre.

C'était déjà le verdict de mon commit `0c0cbd4a4`.

## Une correction du MÉCANISME invoqué par Lohn

`ist/a17-sur-pieces-lohn.json` dit : « AUCUNE Istzeit saisie signifie qu'il
n'existe aucune heure réelle (einsatzStd=0 côté Istzeiten) à agréger dans
grundStunden pour octobre ».

**C'est faux, et c'est mesuré.** `istEinsatz` (`lib/lohn.js` l.753-761) rend
`{e, ist:false}` quand il n'a pas de relevé utilisable, et la paie reprend alors
`e.net` — **les minutes du PLAN**. Mesure au banc : sans aucune Istzeit, le
Nachweis paie **160,00 €** pour 8 h à 20,00 €/h, pour tous les statuts sauf
`storniert`.

La **conclusion** de Lohn tient (DONNÉE ABSENTE, aucun écart centime à poser) ;
c'est son **mécanisme** qui ne tient pas. La différence compte : si l'on croit
qu'une Istzeit absente met à zéro, on cherchera un remède là où il n'y a rien.

## Une correction de MON propre rapport

Dans `fix/A17-NULL-EURO-OCTOBRE.md` j'ai écrit que Lohn avait rapporté les cinq
sujets « sans mentionner cette phrase [l'avertissement n°138] », et j'en ai tiré
que c'était le cas « mois vide ». **L'inférence était trop forte.** Lohn écrit
que la recherche du texte du hint est « actuellement absente du script » : il ne
l'a pas cherchée. Absence de mention ≠ absence de phrase. Je retire cette
inférence ; elle ne change pas le verdict du mois, mais elle n'était pas une
preuve.

## Ce qui est ÉCARTÉ pour les cinq sujets

| cause | statut | pourquoi |
|---|---|---|
| **CALCUL FAUX** | **écarté** | banc : données complètes → 17 600 ct, exactement `SHIFT-GROSS-M01` et `expected_gross_cents`. Au centime. |
| **Istzeit absente** | **écarté comme cause du zéro** | mesuré : elle fait payer le plan, elle ne retire pas un centime. |

## Ce qui RESTE, et pourquoi les pièces ne le tranchent pas

Lohn a capturé `lignes_lues = 1` pour chacun des cinq — une seule ligne
journalière visible en octobre — et `0,00 €`. Or une ligne `einsatz` visible qui
porte des minutes **et** un taux **paie** (boucle `nachweis.js` l.484-490, sans
porte de confirmation). Donc, pour chacun des cinq, cette ligne unique **ne
paie pas**, et il n'y a que trois façons :

1. **ligne sans minutes** (`netMin = 0`) — ma cause ④ ;
2. **statut non payant** (`w.lohn === false`, p. ex. `storniert`) — ma cause ② ;
3. **ce n'est pas une ligne `einsatz`** mais une ligne de catégorie.

**Les pièces ne permettent pas de choisir**, et Lohn le dit lui-même :
« Le contenu BRUT (Std., Baustelle, als) de l'unique ligne de chacun — mon
script du créneau précédent ne conservait QUE le filtre >8h ». Le seul indice
disponible, `jours_payes_sans_baustelle = []` pour les cinq, est compatible avec
les trois.

Je ne choisis donc pas à leur place : **verdict par sujet = l'une de ces trois,
identique pour les cinq, non discriminable sur les pièces existantes.**

## Le champ unique qui tranche, et il est gratuit

Une seule lecture, à la prochaine connexion, sur le panneau déjà ouvert :

- **la ligne d'octobre porte-t-elle des `Std.` ?** à 0 → cause 1 ;
- **son statut ?** `storniert`/non payant → cause 2 ;
- **sa colonne `als` ?** une catégorie (UP/Krank/Urlaub/Feiertag/Büro) → cause 3.

Et, pour lever l'inférence que j'ai retirée : **chercher le texte
« Kein Stundensatz hinterlegt … » sur le panneau.** S'il est là, `Std. > 0` et
le taux manque — ce serait alors un quatrième cas, et un vrai candidat d'écart.

## Le message : mesuré, prêt, NON POSÉ

J'avais posé « Istzeit fehlt » (commit `3c627ae95`) comme avertissement de
**provenance** — l'euro repose sur le plan, pas sur des heures constatées. La
principale a retiré l'ABW et posé : « aucun message n'est posé tant que la cause
du zéro n'est pas lue ». Son message était en file **avant** mon push, et je ne
l'avais pas encore lu. **J'ai donc retiré le correctif** (`nachweis.js` revenu à
ses 1373 lignes d'origine, les cinq clés retirées, l'écran intact).

Ce qui reste au dépôt : la **mesure**, dans deux bancs verts, et le correctif
prêt à reposer tel quel — deux lignes remplacées sur place et une clé en cinq
langues — le jour où la cause sera lue et où la principale le dira.

## Une troisième correction, de la même famille, faite dans la minute

En retirant le correctif j'ai d'abord écrit que **ma** clé roumaine avait fait
rougir n°337 ⑧ (`ro` passé de 6 à 7). Puis j'ai joué le contrefactuel : clé
retirée, i18n revenu à l'état d'avant, **`ro` vaut encore 7 et ⑧ rougit
encore**. Le rouge est celui de la lignée Istzeiten, déjà attribué, déjà au
ROUTAGE, remède mesuré 25/25 vert et non posé.

C'est le même défaut de raisonnement que celui que je retire ci-dessus chez
Lohn (« pas d'Istzeit, donc pas d'heures ») et chez moi (« phrase non
mentionnée, donc phrase absente ») : **une corrélation n'est pas une cause tant
que le contrefactuel n'est pas joué.** Trois fois dans le même dossier. Ici il
coûtait onze secondes. Détail dans
`evidence/NULL-OHNE-IST/LIRE-D-ABORD.md`.
