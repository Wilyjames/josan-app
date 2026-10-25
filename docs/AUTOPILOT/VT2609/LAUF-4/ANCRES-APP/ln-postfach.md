# Paquet « ln-postfach » — la clef de la rangée d'Erwartung et de la tâche

> **CORRIGÉ le 14.10** — les recettes de cette page qui s'arrêtent au clic sont
> incomplètes : plusieurs boutons ouvrent une boîte `frage` et n'appellent la porte
> qu'après. Les recettes à jour, porte par porte, et la règle des boîtes :
> **`01-CORRECTIF-LES-RECETTES-VONT-JUSQU-A-L-ECRITURE.md`**.

Fenêtre « Ancres d'app » (LAUF 4), branche `lauf4-ancres-app`, base `v2-socle` 93e776a0f.
Posé le 14.10.2026. Fichier : `src/modules/ln/components/LnPostfach.jsx`.
Diff : 4 lignes ajoutées, 4 retirées — aucun décalage de ligne.

## L'obstacle réel, et ce que le registre dit déjà

Les trois portes ont **tous** leurs gestes ancrés depuis longtemps :
`ln-postfach.ausnahme-setzen` (l.1041), `ln-postfach.ausnahme-zuruecknehmen` (l.1046),
`ln-postfach.prio` (l.561), `.prio-form`, `.prio-stufe`, `.prio-grund`, `.prio-speichern`.
Les recettes du registre le reconnaissent et s'arrêtent au même mot :
« **une fois sur la bonne ligne** », « **une fois la bonne ligne trouvée** ».

C'est exactement ce qui manquait : l'ancre est la même sur chaque rangée. Posé donc,
avec l'idiome de la maison (`ecran/schritte.mjs:207`), le `data-id` qui porte la clef
que chaque porte prend — **les ancres existantes ne bougent pas**.

## Les ancres posées

| Porte | Fautes | Posé | fichier:ligne |
|---|---|---|---|
| `lnPostfachRepository.ausnahmeSetzen` | 6 | `data-id={e.sid}` sur `ln-postfach.ausnahme-setzen` | LnPostfach.jsx:1041 |
| `lnPostfachRepository.ausnahmeZuruecknehmen` | 7 | `data-id={e.sid}` sur `ln-postfach.ausnahme-zuruecknehmen` | :1046 |
| `lnPostfachRepository.prioritaetSetzen` | 7 | `data-id={a.id}` sur `ln-postfach.prio` | :561 |

Appui : `data-id={e.sid}` sur la rangée `ln-postfach.erwartung` (l.1012).
`e.sid` est exactement `eingabe.sid` des deux portes d'Ausnahme ; `a.id` est
`eingabe.aufgabeId` de la priorité.

## Recettes qui s'appliquent désormais

Les recettes du registre, complétées de leur première ligne :

- **ausnahmeSetzen** — `[{"fuelle":"ln-postfach.erw-grund","wert":"$eingabe.grund"},{"klick":"[data-anker=\"ln-postfach.ausnahme-setzen\"][data-id=\"${eingabe.sid}\"]"}]`
- **ausnahmeZuruecknehmen** — idem avec `ln-postfach.ausnahme-zuruecknehmen`.
- **prioritaetSetzen** — `[{"klick":"[data-anker=\"ln-postfach.prio\"][data-id=\"${eingabe.aufgabeId}\"]"},{"waehle":"ln-postfach.prio-stufe","wert":"$eingabe.stufe"},{"fuelle":"ln-postfach.prio-grund","wert":"$eingabe.grund"},{"klick":"ln-postfach.prio-speichern"}]`

`ln-postfach.erw-grund` (l.1001) est un champ UNIQUE au-dessus de la liste, pas un par
rangée : il se remplit sans clef. Le formulaire de priorité n'est ouvert que pour une
tâche à la fois (`prioFuer === a.id`, l.567) : ses trois ancres n'ont pas de clef à porter.

## Preuves

- `npx vitest run src/modules/ln/` → **EXIT 0**, 62 fichiers, 985 essais.
