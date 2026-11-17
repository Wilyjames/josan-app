# `kraftstoff:tage_vor_annehmen` — le choix des jours se voit avant « Annehmen »

**État livré : AUS.** T44, lot HF3.b. Demande du propriétaire du 16.11.2026
(16:20Z), ordre M3 `20261116T163507Z-M3-M3_ma-b-0z5z`.

## Le constat

Le Kraftstoff-Manager peut n'accorder **qu'une partie** d'une Tank-Anfrage —
tel jour oui, tel autre non, tant de trajets — **depuis le 09.11** (cs4n,
`FreigabeFahrten`, en prod sans clé). Mais ce choix n'apparaît qu'**après** le
clic « Annehmen ». Qui ne clique pas ne sait pas qu'il peut n'accorder qu'une
partie.

## Ce que la clé commande

| | La carte de la Tank-Anfrage |
|---|---|
| **AUS** | celle d'aujourd'hui, **octet pour octet** : le choix ne paraît qu'après le clic |
| **AN** | le **même** `FreigabeFahrten`, avec le **même** état, rendu sur la carte, **avant** les deux boutons |

C'est **l'interface seule**. Aucune règle de montant ne change, aucune porte
non plus : `annehmen` juge comme avant et refuse de toute façon un jour non
demandé.

**Une seule source.** La carte et le formulaire portent la **même ligne**
(`wahl={fahrtWahl}`, même `onChange`) : ce qui est coché sur la carte est ce
que « Annehmen » reprend. Deux choix ne peuvent pas diverger, parce qu'il n'y
en a qu'un. Le banc le vérifie en comptant la ligne — exactement deux fois.

## Fichiers

- `src/modules/kraftstoff/tageVorAnnehmenSchalter.js` — la clé et sa garde.
- `src/modules/kraftstoff/components/LeitstandAnfragen.jsx` — le montage,
  gardé, dans le bloc d'avant le clic.
- `src/modules/kraftstoff/components/FreigabeFahrten.jsx` — **non touché**.

## Banc

`src/modules/kraftstoff/__tests__/hf3b-tage-vor-annehmen.test.jsx` : la garde
fermée par défaut ; le montage sur la carte et sa garde ; sa place **avant**
le bouton « Annehmen » ; la même ligne aux deux endroits ; ce que le chooser
rend vraiment (un jour par ligne, le compte, le demandé) ; et rien du tout
quand il n'y a rien à choisir.

## Ce qui n'est PAS fait, et pourquoi

L'ordre proposait, **en option et seulement si elle restait petite**, un vrai
**refus par jour, avec motif**. Elle ne l'est pas : un refus par jour n'est pas
une affaire d'écran. Il faudrait un champ par jour dans ce que `annehmen`
écrit, une décision sur ce que le Mitarbeiter lit (un motif par jour, ou un
seul pour l'ensemble), et la porte serveur devrait juger ces motifs — donc une
migration et un banc PGlite. C'est un lot à part. **Écrit ici pour plus tard,
comme l'ordre le demande.**

## Allumage

La clé ne change que ce qui est montré ; son allumage se voit au premier coup
d'œil sur une Anfrage multi-jours (contrôle visuel NAV37).

## Retour arrière

Retirer la clé de `app_config.read_from`, ou la mettre à autre chose que `an`.
Aucune migration, aucune donnée.
