# Paquet « lohn » — la ligne d'un homme, les réglages, la VMA, le storno d'un Vorschuss

> **CORRIGÉ le 14.10** — les recettes de cette page qui s'arrêtent au clic sont
> incomplètes : plusieurs boutons ouvrent une boîte `frage` et n'appellent la porte
> qu'après. Les recettes à jour, porte par porte, et la règle des boîtes :
> **`01-CORRECTIF-LES-RECETTES-VONT-JUSQU-A-L-ECRITURE.md`**.

Fenêtre « Ancres d'app » (LAUF 4), branche `lauf4-ancres-app`, base `v2-socle` 93e776a0f.
Posé le 14.10.2026. Fichiers : `src/modules/lohn/components/LohnBereich.jsx`,
`src/modules/lohn/components/LohnabzuegeTab.jsx`.
Diff : 11 + 4 lignes ajoutées, 11 + 4 retirées — aucun décalage de ligne.

## L'obstacle réel : une ancre qui existe mais ne dit pas DE QUI

Deux des quatre portes ont leur bouton ANCRÉ depuis longtemps
(`lohn-freigeben` l.1197, `lohn-freigabe-zurueck` l.1204 — le registre cite le second).
Mais l'ancre est la MÊME sur chaque ligne de Mitarbeiter : rien ne dit laquelle viser.
C'est bien (iv) — « l'objet n'a ni ancre ni id » — mais pour la LIGNE, pas pour le bouton.

La maison a déjà l'idiome pour ça, et le DSL le sait lire
(`ecran/schritte.mjs:207` : `[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]`,
rendu par `WoerterbuchSchirm.jsx:56-64`). **`data-id` est donc posé à côté des ancres
existantes, qui ne bougent pas** : aucune citation ne se périme.

## Les ancres posées

| Porte | Fautes | Posé | fichier:ligne |
|---|---|---|---|
| `lohnRepository.freigabeZuruecknehmen` | 6 | `data-id={lohnMaId(sd, A.name)}` sur `lohn-freigabe-zurueck` (et sur `lohn-freigeben`, même ligne de mois) | LohnBereich.jsx:1204, :1197 |
| `lohnRepository.konfigSetzen` | 6 | `lohn.konfig.ausfallBezahltZuschlaege`, `lohn.konfig.nurBestaetigt`, `lohn.konfig.rundung` | :1929, :1932, :1936 |
| `lohnRepository.vmaRegelSetzen` | 6 | `lohn.vma.modus`, `.satz`, `.schwelle`, `.gueltigAb`, `.speichern` | :2089, :2096, :2100, :2104, :2118 |
| `sonstigeAntraegeRepository.abzugStornieren` | 6 | `data-antrag-id={a.id}` **(le nom que la recette du registre exige)** + `lohn-abzuege.vorschuss.<id>`, `lohn-abzuege.storno-oeffnen.<id>.<abzugIndex>`, `lohn-abzuege.storno-grund`, `lohn-abzuege.storno-bestaetigen` | LohnabzuegeTab.jsx:460, :567, :575, :577 |

Ancre d'appui : `lohn.monat-zeile` + `data-id` sur la rangée du mois (LohnBereich.jsx:1124).

**Les noms des réglages sont ceux de `eingabe.patch` / `eingabe.regel`** —
`patch:{ausfallBezahltZuschlaege:true}` et `regel:{modus,satz,schwelle,gueltigAb}`,
mesurés sur le Drehbuch — pour qu'une recette dise QUEL réglage elle pose.

**`lohnMaId(sd, A.name)`** est sûr : `lohnFreigabeId` (lohn/logic.js:1422-1425) fait
`sd || {}` et retombe sur `namensSchluessel(name)` ; il rend donc toujours une valeur,
et `sd` est déjà un prop de `FragmentRow` — aucun prop n'a été ajouté, aucune structure
touchée.

## Recettes qui s'appliquent désormais

- **freigabeZuruecknehmen** — `[{"geh":"lohnauto"},{"klick":"[data-anker=\"lohn-freigabe-zurueck\"][data-id=\"${eingabe.mitarbeiterId}\"]"},{"bestaetige":true}]`
- **konfigSetzen** — `[{"geh":"lohnauto"},{"klick":"lohn.konfig.ausfallBezahltZuschlaege"}]`
  (une case : le clic INVERSE l'état ; `lies` l'état avant, comme la Rechte-Matrix).
- **vmaRegelSetzen** — `[{"waehle":"lohn.vma.modus","wert":"$eingabe.regel.modus"},{"fuelle":"lohn.vma.satz","wert":"$eingabe.regel.satz"},{"fuelle":"lohn.vma.schwelle","wert":"$eingabe.regel.schwelle"},{"fuelle":"lohn.vma.gueltigAb","wert":"$eingabe.regel.gueltigAb"},{"klick":"lohn.vma.speichern"}]`
- **abzugStornieren** — la recette du registre joue maintenant VERBATIM, `data-antrag-id`
  étant posé. Plus sûre encore, sans le `>> nth=` :
  `[{"geh":"lohnauto"},{"klick":".seg2 button:has-text(\"Abzüge\")","nav":true},{"klick":"lohn-abzuege.storno-oeffnen.${eingabe.id}.${eingabe.abzugIndex}","nav":true},{"fuelle":"lohn-abzuege.storno-grund","wert":"$eingabe.grund"},{"klick":"lohn-abzuege.storno-bestaetigen"}]`
  (le formulaire n'est ouvert que pour UN couple à la fois — `stoFuer`/`stoIndex`,
  l.566 — donc ses deux ancres n'ont pas de clef à porter.)

## Preuves

- `npx vitest run src/modules/lohn/ src/modules/dateien/ src/modules/datencenter/`
  → **EXIT 0**, 223 fichiers, 2 484 essais.
