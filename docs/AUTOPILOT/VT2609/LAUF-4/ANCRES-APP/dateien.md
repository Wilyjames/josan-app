# Paquet « dateien » — les photos du Baustellen-Postfach

> **CORRIGÉ le 14.10** — les recettes de cette page qui s'arrêtent au clic sont
> incomplètes : plusieurs boutons ouvrent une boîte `frage` et n'appellent la porte
> qu'après. Les recettes à jour, porte par porte, et la règle des boîtes :
> **`01-CORRECTIF-LES-RECETTES-VONT-JUSQU-A-L-ECRITURE.md`**.

Fenêtre « Ancres d'app » (LAUF 4), branche `lauf4-ancres-app`, base `v2-socle` 93e776a0f.
Posé le 14.10.2026. Fichier : `src/modules/dateien/components/BaustellenPostfach.jsx`.
Diff : 5 lignes ajoutées, 5 retirées — aucun décalage de ligne.

## REDATAGE : deux des quatre portes ne sont PAS sans ancre

Le joueur cherche une ancre sous **quatre** écritures — `data-anker`, `data-testid`,
`id`, `data-geste` (`ecran/seite.mjs:5` et :52, décision de la coordination du 13.10
sur la trouvaille de K16V : « une ancre que l'APP POSE elle-même et que l'exécuteur
ignore fabrique des “sans ancre” FAUX »). Le RELEVÉ (`code-anker.mjs`) en lit moins :
l'attribut littéral, le littéral dans une expression `data-anker={…}`, et le prop
`anker` prouvé localement. **Un `data-testid={"x-" + id}` est donc jouable et
invisible au relevé.**

Mesure du 14.10 sur `src/` (hors `__tests__`) : **62 attributs** de ce genre, sur
**17 fichiers** (52 `data-testid` interpolés, 9 `data-geste` littéraux, 1 interpolé).

Dans ce fichier, la galerie de photos en porte quatre, tous clés par `f.id` :

| Porte | Cause (iv) ? | Écriture déjà présente |
|---|---|---|
| `dateienRepository.fotoVerschieben` | **non — faux (iv)** | `data-testid={"foto-verschieben-" + f.id}` l.1331, `"foto-ziel-"` l.1338, `"foto-umzug-ok-"` l.1346 |
| `dateienRepository.fotoWiederherstellen` | **non — faux (iv)** | `data-testid={"foto-zurueck-" + f.id}` l.1373 |
| `dateienRepository.fotoLoeschen` | **oui** | aucune — le seul geste de la galerie sans écriture |
| `dateienRepository.fotoHinzufuegen` | **oui** (pour l'ancre) | aucune sur le champ, la note et le bouton |

Rien n'a été posé sur les deux premières : l'app les porte déjà, et dupliquer
l'attribut dirait faussement qu'elles manquaient. CET peut les citer telles quelles —
`selektorVon` résout un `data-testid` par sa VALEUR, donc
`foto-verschieben-${eingabe.fotoId}` joue.

## Les ancres posées

| Porte | Fautes | Ancre posée | fichier:ligne |
|---|---|---|---|
| `dateienRepository.fotoLoeschen` | 6 | `bau-postfach.foto-entfernen.<fotoId>` | BaustellenPostfach.jsx:1326 |
| `dateienRepository.fotoHinzufuegen` | 5 | `bau-postfach.foto-datei`, `bau-postfach.foto-notiz`, `bau-postfach.foto-hochladen` | :528, :525, :530 |

Ancre d'appui : `bau-postfach.foto.<fotoId>` (la vignette, l.1316) pour un `warte`/`lies`.
Nommage : famille `bau-postfach.` déjà présente dans le fichier (l.1115-1121).

## Recettes qui s'appliquent désormais

- **fotoLoeschen** — `[{"klick":"bau-postfach.foto-entfernen.${eingabe.fotoId}"},{"bestaetige":true}]`
  (la boîte exige un motif, `eingabe.grund`, l.804).
- **fotoVerschieben** (aucune pose nécessaire) —
  `[{"klick":"foto-verschieben-${eingabe.fotoId}"},{"waehle":"foto-ziel-${eingabe.fotoId}","wert":"$eingabe.nachKey"},{"klick":"foto-umzug-ok-${eingabe.fotoId}"},{"bestaetige":true}]`
- **fotoWiederherstellen** (aucune pose nécessaire) —
  `[{"klick":"foto-zurueck-${eingabe.fotoId}"},{"bestaetige":true}]`, le Papierkorb étant
  un `<details>` à ouvrir d'abord (l.1360).

## Ce qui reste, et n'est pas une ancre

- `eingabe.fotoId` vaut `"foto-{fileId du fichier téléversé}"` — une valeur de
  REMPLACEMENT (règle 4), pas un id réel : les recettes ci-dessus ne jouent qu'une fois
  cette valeur résolue par le téléversement. C'est (i)/(ii), pas (iv).
- **fotoHinzufuegen** garde un second obstacle que l'ancre ne lève pas : `SCHRITT_ARTEN`
  (`ecran/schritte.mjs:29`) n'a pas de pas de téléversement — `lade` existe dans la
  liste mais `eingabe.foto.fileId` suppose un fichier déjà déposé. L'ancre
  `bau-postfach.foto-datei` est posée sur le `<input type="file">` pour le jour où ce
  pas existera ; d'ici là la porte reste non jouable pour une raison qui n'est pas
  l'ancre. Dit au registre de livraison, pas corrigé ici.

## Preuves

- `npx vitest run src/modules/lohn/ src/modules/dateien/ src/modules/datencenter/`
  → **EXIT 0**, 223 fichiers, 2 484 essais.
- `npm run build` → **EXIT 0**.
