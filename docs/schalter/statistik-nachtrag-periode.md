# `statistik:nachtrag_periode` — le bandeau des Nachträge suit la période choisie

**État livré : AUS.** T44, lot 42 PN-18.

## Le constat

`NachtragErloesStreifen` (`StatistikBereich.jsx:922`, monté l.1307) sommait
**tous** les Nachträge `genehmigt`/`abgerechnet`, sans période, et il était
monté **sans props**. L'écran le disait en bas — « alle Zeiträume, nicht auf die
gewählte Periode begrenzt » — donc il ne mentait pas ; mais à côté de colonnes
qui, elles, suivent la période, le chiffre se lit comme celui de la période.
**Deux périodes voisines donnaient le même total.**

## Ce que la clé commande

| | Le bandeau « Nachträge (genehmigt) » |
|---|---|
| **AUS** | tous les Zeiträume, et la phrase du bas qui le dit — le bandeau d'aujourd'hui, **octet pour octet** |
| **AN** | les Nachträge de la **période choisie**, et la phrase du bas dit « nur die gewählte Periode » |

Le juge de période est **le même** que celui des colonnes : `inPeriode(d,
periode, anker)`. Une seule source — sinon le bandeau et les colonnes
finiraient par ne pas dire la même période.

## Quelle date fait foi

Un Nachtrag porte `ts` (sa saisie) et un `verlauf` de changements de statut.
Pour un **Erlös**, c'est la date de l'**accord** qui compte, pas celle de la
saisie : la dernière entrée du verlauf qui mène à `genehmigt` ou
`abgerechnet`. À défaut de verlauf lisible, `ts` tient lieu de date — un
Nachtrag ancien sans trace n'est pas jeté hors de **toute** période, il reste à
sa saisie.

Un Nachtrag sans **aucune** date est hors période sous AN, mais il reste visible
sous AUS : la clé ne doit pas faire disparaître ce qu'on voyait.

## Fichiers

- `src/modules/statistik/nachtragPeriode.js` — la clé, la date qui fait foi,
  le filtre. **Pur.**
- `src/modules/statistik/components/StatistikBereich.jsx` — le composant prend
  `periode` et `anker` (des **valeurs**, pas une lambda neuve à chaque rendu,
  qui relancerait le calcul à chaque rendu), et le montage les passe.

## Banc

`src/__tests__/t44-pn18/pn18-nachtrag-streifen-folgt-der-periode.test.jsx` : la
garde fermée par défaut ; **AUS en témoin** — deux périodes voisines, le même
total, le défaut d'aujourd'hui figé ; AN — deux sommes ; la date de l'accord et
non de la saisie ; la saisie en secours ; les statuts qui comptent ; et l'écran
(le montage, les deux phrases, les dépendances du `useMemo`).

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Aucune migration, aucune donnée.
