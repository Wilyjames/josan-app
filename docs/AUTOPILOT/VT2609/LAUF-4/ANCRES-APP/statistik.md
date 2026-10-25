# Paquet « statistik » — les gestes de la carte d'Entscheidung

> **CORRIGÉ le 14.10** — les recettes de cette page qui s'arrêtent au clic sont
> incomplètes : plusieurs boutons ouvrent une boîte `frage` et n'appellent la porte
> qu'après. Les recettes à jour, porte par porte, et la règle des boîtes :
> **`01-CORRECTIF-LES-RECETTES-VONT-JUSQU-A-L-ECRITURE.md`**.

Fenêtre « Ancres d'app » (LAUF 4), branche `lauf4-ancres-app`, base `v2-socle` 93e776a0f.
Posé le 14.10.2026. Fichier : `src/modules/statistik/components/WirtschaftCockpit.jsx`.
Diff : 5 lignes ajoutées, 5 retirées — aucun décalage de ligne.

## REDATAGE : la carte EST ancrée, ce sont ses gestes qui ne l'étaient pas

Le registre écrit, pour `entscheidungRepository.statusSetzen` :
« carte div.uk-karte sans ancre ni id (WirtschaftCockpit.jsx:718) ».

**Mesuré le 14.10 : la carte porte `data-anker={"entscheidung." + e.id}` à la ligne 718
même** — clé par `e.id`, c'est-à-dire par ce que `eingabe.id` nomme. La note du registre
est DATÉE, comme l'était celle de `rechte.schreibrechtSetzen` (posée par K14,
`src/legacy/App.jsx:19157`, vérifiée aussi ce jour).

Ce qui manquait vraiment : **les boutons** de la carte, tous sans ancre.

## Les ancres posées

| Porte | Fautes | Ancre posée | fichier:ligne |
|---|---|---|---|
| `entscheidungRepository.statusSetzen` | 6 | `entscheidung.status-weiter` (+ `data-wert={nextStatus(e.status)}`), `entscheidung.ablehnen` (`data-wert="Abgelehnt"`), `entscheidung.ablehnung-aufheben` (`data-wert="In Prüfung"`) | :756, :761, :764 |
| `entscheidungRepository.wirkungErfassen` | 5 | `entscheidung.wirkung`, `entscheidung.wirkung-korrigieren` | :760, :767 |

Toutes portent `data-id={e.id}`.

**Pourquoi `data-wert`** : un SEUL bouton pose les quatre statuts successifs
(`→ {nextStatus(e.status)}`, l.756) ; sans le statut écrit sur le bouton, une recette ne
peut pas vérifier qu'elle pose celui que `eingabe.status` demande. `data-wert` est
l'attribut de valeur de la maison (`ecran/schritte.mjs:17`). C'est un attribut, rien d'autre.

## Recettes qui s'appliquent désormais

- **statusSetzen** (avancement) — `[{"lies":"[data-anker=\"entscheidung.status-weiter\"][data-id=\"${eingabe.id}\"]","wert":"$eingabe.status"},{"klick":"[data-anker=\"entscheidung.status-weiter\"][data-id=\"${eingabe.id}\"]"},{"bestaetige":true}]`
- **statusSetzen** (refus / levée du refus) — `entscheidung.ablehnen` ou
  `entscheidung.ablehnung-aufheben`, mêmes clefs, motif obligatoire.
- **wirkungErfassen** — `[{"klick":"[data-anker=\"entscheidung.wirkung\"][data-id=\"${eingabe.id}\"]"}, …le formulaire de mesure…]`,
  et `entscheidung.wirkung-korrigieren` pour la variante `ohne-r2` (✏ Messung korrigieren),
  que le registre nommait déjà.

**Reste, et n'est pas une ancre** : le registre note pour `statusSetzen` que la variante
`ohne-r2` « demande un statut qu'aucun bouton ne pose ». `data-wert` rend ce fait
LISIBLE à l'écran (une recette peut constater que le statut visé n'est pas offert), mais
ne le corrige pas : ajouter un bouton serait un écran à restructurer. Voir BLOQUÉ-2.

## Preuves

- `npx vitest run src/modules/statistik/` → **EXIT 0**, 55 fichiers, 724 essais.
