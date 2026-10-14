# Paquet « bestaetigung » — les quatre portes du Unbestätigt-Board

Fenêtre « Ancres d'app » (LAUF 4), branche `lauf4-ancres-app`, base `v2-socle` 93e776a0f.
Posé le 14.10.2026. Fichier : `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx`.
Diff : 7 lignes ajoutées, 7 retirées — aucun décalage de ligne.

## L'état trouvé

Ce fichier ne portait **aucune** ancre — ni `data-anker`, ni `data-testid`, ni `id` :
c'est un vrai (iv), sans faux-semblant. Les quatre portes prennent toutes `eingabe.id`
(`verwerfen` 7/8, `validieren` 5/7, `zuruecknehmen` 5/5, `fallErledigt` 6/7), et les
trois listes de l'écran sont clés par cet id (`r.id`, `f.id`).

Le registre notait pour `verwerfen` et `fallErledigt` que `eingabe.id` est « un id réel,
pas une valeur de remplacement entre { } » : la clef est donc directement interpolable.

## Les ancres posées

| Porte | Fautes | Ancre posée (+ `data-id`) | fichier:ligne |
|---|---|---|---|
| `rueckRepository.validieren` | 5 | `bestaetigung.rueck-validieren` + `data-id={r.id}` | UnbestaetigtBoard.jsx:701 |
| `rueckRepository.verwerfen` | 7 | `bestaetigung.rueck-verwerfen` + `data-id={r.id}` | :702 |
| `rueckRepository.zuruecknehmen` | 5 | `bestaetigung.rueck-zuruecknehmen` + `data-id={r.id}` | :673 |
| `rueckRepository.fallErledigt` | 6 | `bestaetigung.fall-erledigt` + `data-id={f.id}` | :717 |

Appui, pour les `warte`/`lies` : `bestaetigung.rueckmeldung` (:690),
`bestaetigung.entschieden` (:662), `bestaetigung.fall` (:714), tous avec leur `data-id`.
Nommage : famille `bestaetigung.` déjà dans la maison (`bestaetigung.ja`, `.nein`, `.zeile`).

## Recettes — CORRIGÉES le 14.10 (mesure de CET, elle était juste)

**Ce que j'avais écrit était faux et produisait un VERT :** trois de ces quatre boutons
n'écrivent rien au clic — ils ouvrent une boîte, et la porte n'est appelée qu'après.
Le détail de la règle est dans `01-CORRECTIF-LES-RECETTES-VONT-JUSQU-A-L-ECRITURE.md`.

- **validieren** — la boîte (`:334`) n'a PAS de motif :
  `[{"klick":"[data-anker=\"bestaetigung.rueck-validieren\"][data-id=\"${eingabe.id}\"]"},{"bestaetige":true}]`
- **verwerfen** — la boîte (`:367`) exige un motif (`eingabe: {pflicht: true, mehrzeilig: true}`),
  et `bestaetige` NE LE REMPLIT PAS (il ne remplit que le mot à recopier, `spielen.mjs:272`) :
  `[{"klick":"[…rueck-verwerfen…]"},{"fuelle":".frage-box .frage-voll","wert":"$eingabe.grund"},{"bestaetige":true}]`
- **zuruecknehmen** — la boîte (`:395`) n'a PAS de motif :
  `[{"klick":"[…rueck-zuruecknehmen…]"},{"bestaetige":true}]`
- **fallErledigt** — **celle-ci était juste** : aucune boîte, l'écriture part au clic (l.717-718) :
  `[{"klick":"[data-anker=\"bestaetigung.fall-erledigt\"][data-id=\"${eingabe.id}\"]"}]`

Les quatre portes portent une valeur RÉELLE dans `eingabe` (pas un remplacement) :
elles sont écrivables dès ces ancres.

## Preuves

- `npx vitest run src/modules/bestaetigung/` → **EXIT 0**, 27 fichiers, 325 essais.
