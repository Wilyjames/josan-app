# Les gabarits PRÊTS qui attendent les clefs de K4

Écrits par CET le 14.10.2026. **CE DOSSIER N'EST PAS LE CATALOGUE** — le juge ne lit que
`scripts/v10/lauf4/ecran/rezepte/`. C'est le second sas, jumeau de `PRETS-ANCRES/`, et pour la même
raison : **un gabarit entre au catalogue le jour où ce dont il dépend est au socle, pas le jour où
c'est annoncé.**

Ici la dépendance n'est pas une ancre mais une CLEF : les paquets 1 et 2 du groupe II de K4
(`lauf4-k4-reprise`, `3a9e8b4a5` puis `e6dcf7217`), qui ne sont pas au socle `271759dd9`.

## Ce que j'ai mesuré moi-même avant d'écrire

La coordination annonçait « 0 → 6 portes ». Je l'ai rejoué avec mon propre instrument
(`_outils/fakten-manque.mjs`, socle `--contre` la branche de K4) : **6 portes voient une clef
s'ajouter**, exactement celles nommées et exactement ces clefs —
`anschlaegeRepository.loeschen` (`titel`), `dokumentTypEndgueltigLoeschen` et
`dokumentTypWiederherstellen` (`name`), `kostenWiederherstellen` (`bezeichnung`),
`dokumentEndgueltigLoeschen` et `dokumentWiederherstellen` (`typName` + `mitarbeiterId`).

## QUATRE SONT ÉCRITES ICI, DEUX NE LE SONT PAS — ET C'EST LA MESURE QUI TRANCHE

**Les quatre, mesurées ensemble sur la branche de K4 : jouables 3 853 → 3 872, +19, 0 DEVENU FAUTIF.**

| Gabarit | Porte | La valeur qui vise la ligne |
|---|---|---|
| `tor-anschlaegeRepository-loeschen.json` | `anschlaegeRepository.loeschen` | `titel`, rendu par `.an-item-titel` |
| `tor-verwaltungRepository-dokumentTypWiederherstellen.json` | …`dokumentTypWiederherstellen` | `name`, rendu par la rangée du Papierkorb |
| `tor-verwaltungRepository-dokumentTypEndgueltigLoeschen.json` | …`dokumentTypEndgueltigLoeschen` | `name`, même rangée, autre bouton |
| `tor-verwaltungRepository-kostenWiederherstellen.json` | …`kostenWiederherstellen` | `bezeichnung`, rendu par `.kf-item-t` |

**LES DEUX AUTRES NE SONT PAS ÉCRIVABLES, ET `mitarbeiterId` EST LA RAISON.** `dokumentWiederherstellen`
et `dokumentEndgueltigLoeschen` visent la liste `archiviert` de `VerwaltungBereich.jsx:890-893`, qui est
**filtrée par le Mitarbeiter SÉLECTIONNÉ** (`.filter((d) => d.mitarbeiterId === maId && d.deletedAt)`).
Il faut donc d'abord choisir l'homme — et c'est exactement pour cela que K4 a ajouté `mitarbeiterId`.
Mais la rangée qui le choisit (`:560`) porte `data-anker="verwaltung.uebersicht.zeile"`, **la même sur
chaque rangée, sans `data-id`**, et ce qu'elle REND est le NOM : `👤 {ma.name}` (:569). Un
`mitarbeiterId` (« m15 ») ne désigne donc rien à l'écran.

**DEUX LEVÉES POSSIBLES, UNE SEULE SUFFIT**, et je ne choisis pas à la place de ceux dont c'est le métier :
- **à K4** — que le geste porte aussi `mitarbeiterName`, la valeur que l'écran rend. C'est le même
  correctif qu'il vient de faire pour les quatre autres, et le gabarit s'écrit le jour même ;
- **à l'app** — un `data-id={ma.id}` à côté de `verwaltung.uebersicht.zeile`
  (`VerwaltungBereich.jsx:560`). C'est exactement l'idiome que la fenêtre « Ancres d'app » a retenu
  pour ses sept paquets, et la recette devient `[data-anker="verwaltung.uebersicht.zeile"][data-id="${eingabe.mitarbeiterId}"]`.

## Pourquoi `braucht` n'a d'`id` nulle part, alors que l'eingabe en porte un

Parce que l'id reste une valeur de remplacement **et que c'est voulu** : `RueckwegKnopf` prend l'id
**sur la ligne** (`onGrund={(g) => vw.<porte>({ id: <objet>.id, … })}`, VerwaltungBereich.jsx:847,
:1324, :2265), jamais depuis l'eingabe. Le gabarit n'a donc qu'à trouver la bonne LIGNE par la valeur
que l'écran REND, et l'id suit tout seul. C'est le montage de
`tor-lnPostfachRepository-erwartungBestaetigen`, et c'est la note que K4 a jointe à son paquet.

## Les refus gagnés, et ce qui les prouve

Des 19 gestes gagnés, 8 attendent « ok » et 11 un refus. Je nomme leur preuve pour qu'un vert se lise
contre la bonne :
- **`monat-zu`** : refus VRAI de la porte — elle refuse sur un mois clos, et le commentaire de
  `RueckwegKnopf` le dit en toutes lettres (« la porte l'exige, et refuse sur un mois clos »).
- **`ohne-grund` / `ohne-g0`** : le bouton OK de la boîte reste ÉTEINT tant que le motif est vide
  (`pflicht: true`). L'app refuse bien le motif manquant, mais la preuve est celle de l'ÉCRAN.
- **`recht-entzogen` / `falscher-akteur`** : `RueckwegKnopf` rend `null` si `!darf`
  (RueckwegKnopf.jsx:47) — le bouton n'est pas rendu du tout. C'est la classe WRONG ACTOR, que le
  brief me dit de laisser.

## Le jour J

```
git fetch origin v2-socle
git merge-base --is-ancestor e6dcf7217 origin/v2-socle   # 0 = les clefs sont au socle
cp docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/PRETS-K4/tor-*.json scripts/v10/lauf4/ecran/rezepte/
node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/regress.mjs <catalogue avant> scripts/v10/lauf4/ecran/rezepte
```

Et on ne copie que si l'ancêtre est vrai.
