# fahrgemeinschaft:keine_schreibung_ohne_lesung_1122

- **Clé** : `app_config.read_from["fahrgemeinschaft:keine_schreibung_ohne_lesung_1122"]`, allumée par `"an"` (`schalterAn`). Absente ou toute autre valeur : AUS.
- **Lecteurs** :
  - `src/modules/fahrgemeinschaft/keineSchreibungOhneLesung1122.js` (`fgOhneLesungHalt`), appelé par `repository.js` en tête de `stornoKaskade` et `aktualitaetPruefen` ;
  - `src/lib/backup.js` `h3OhneRueckweg` (le refus « sans filet » de `backupWiederherstellen`).
- **État à la livraison** : AUS (clé neuve, nuit du 22.11.2026, lot `m8/nuit-h3-fg-ecrasement-1122`, audit E2 n°700/701/707/708). Aucune migration.

## Constat
`stornoKaskade` (annulation d'un poste) et `aktualitaetPruefen` (ouverture de l'écran FG) écrivent sans personne devant et réécrivent toute la clé `state:fahrgemeinschaften` depuis leur propre lecture. Ils le font même quand cette lecture est tombée.
- **Mode équipe : pas exposé à l'écrasement.** La réécriture part sous le CAS de `lib/storage.js` : la version garée (`zuletztBekannt`) ou la version datée du miroir, et jamais d'upsert aveugle. Si un autre poste a écrit entre-temps, c'est une collision et rien n'est effacé. Sans mémoire ni miroir, la liste lue est vide et rien n'est tenté. Preuve : `src/__tests__/m8-nuit-1122/fg-team-lecture-tombee-cas.test.js`, vert sur 1b24a72e31, avec une morsure ⑤ : un hôte sans CAS efface bien la FG de l'autre.
- **Mode démo** : une lecture n'y tombe jamais (`sGet` sert la mémoire). Le défaut ne s'y voit que si l'on pose un `leseFehler` à la main, comme dans le banc d'E2.

## AUS (défaut)
Comportement d'aujourd'hui, octet pour octet : la clé est réécrite comme avant (sous CAS en équipe), et le refus sans filet ne laisse aucune ligne au Verlauf.

## AN
- La lecture de `state:fahrgemeinschaften` n'est pas sûre (`frischGelesen` faux ou `leseFehlerFuer` posé) : `stornoKaskade` et `aktualitaetPruefen` n'écrivent rien et ne tentent rien. Ils le signalent par un `console.warn` et rendent une liste vide qui porte `abgebrochen` (la phrase `FG_LISTE_UNLESBAR`). C'est la même règle que `h3ListeSicher` pour `mitarbeiterEntfernt`.
- Le refus « sans filet » de `backupWiederherstellen` (sans `ohneRueckweg`) écrit sa ligne `backup_wiederherstellung_abgelehnt` avec `backupAbgelehnt`, la fonction déjà prévue pour les refus de restauration, avant toute écriture. Si l'on confirme ensuite (`ohneRueckweg: true`), cette ligne peut repartir avec le journal de la photo (doctrine S94). La perte reste alors nommée par la ligne de la restauration.

## Ce qui ne change pas
Une lecture saine : les deux écrivains font la même chose qu'avant. Restent inchangés aussi les gestes humains, les refus, les textes, les cloches et les droits.

## Preuve
- `src/__tests__/m8-nuit-1122/fg-keine-schreibung-ohne-lesung.test.js` : AUS sous 4 valeurs, octet pour octet ; AN en démo ; un témoin à lecture saine ; le mode équipe en AUS (tentative sous CAS v1) et en AN (aucune tentative).
- `src/__tests__/m8-nuit-1122/backup-ohne-filet-verlauf.test.js` : AUS sous 3 valeurs, sans ligne ; AN avec une ligne et aucune clé de la maison ; un témoin `ohneRueckweg`.

## Retour arrière
Retirer la valeur.
