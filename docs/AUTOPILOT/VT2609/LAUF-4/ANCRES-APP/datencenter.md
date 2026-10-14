# Paquet « datencenter » — le Bearbeitungsstand d'un document

> **CORRIGÉ le 14.10** — les recettes de cette page qui s'arrêtent au clic sont
> incomplètes : plusieurs boutons ouvrent une boîte `frage` et n'appellent la porte
> qu'après. Les recettes à jour, porte par porte, et la règle des boîtes :
> **`01-CORRECTIF-LES-RECETTES-VONT-JUSQU-A-L-ECRITURE.md`**.

Fenêtre « Ancres d'app » (LAUF 4), branche `lauf4-ancres-app`, base `v2-socle` 93e776a0f.
Posé le 14.10.2026. Fichier : `src/modules/datencenter/components/DatencenterView.jsx`.
Diff : 2 lignes ajoutées, 2 retirées — aucun décalage de ligne.

## REDATAGE : deux des trois portes ne sont PAS sans ancre

Même cause qu'au paquet « dateien » (voir sa section REDATAGE pour la mesure des
62 attributs invisibles au relevé) : la ligne d'un document porte déjà trois
`data-testid` clés par `d.id`, que le joueur résout et que `code-anker.mjs` ne voit pas.

| Porte | Cause (iv) ? | Écriture déjà présente |
|---|---|---|
| `datencenterRepository.unterlageAnfordern` | **non — faux (iv)** | `data-testid={"pruefen-" + d.id}` l.652 — **le registre le cite lui-même** dans son relevé, puis classe la porte (iv) |
| `dateienRepository.statusEntfernen` | **non — faux (iv)** | `data-testid={"stand-weg-" + d.id}` l.667 |
| `dateienRepository.statusSetzen` | **oui** | aucune sur la `JosanWahl` du Bearbeitungsstand |

Rien n'a été posé sur les deux premières.

## L'ancre posée

| Porte | Fautes | Ancre posée | fichier:ligne |
|---|---|---|---|
| `dateienRepository.statusSetzen` | 6 | `datencenter.stand.<dateiId>` | DatencenterView.jsx:600 |

Ancre d'appui : `datencenter.dokument.<dateiId>` sur la ligne du tableau (l.586).
Nommage : famille `datencenter.` déjà présente (l.400, 466, 484, 495, 594, 617).

## Recettes qui s'appliquent désormais

- **statusSetzen** — `[{"geh":"datencenter"},{"waehle":"datencenter.stand.${eingabe.dateiId}","wert":"$eingabe.status"}]`
  (`JosanWahl` : feuille `…blatt`, options `data-wert`, cf. `ecran/seite.mjs:9-11`).
- **statusEntfernen** (aucune pose nécessaire) — `[{"klick":"stand-weg-${eingabe.dateiId}"},{"bestaetige":true}]`
  (motif obligatoire, l.303).
- **unterlageAnfordern** (aucune pose nécessaire) — `[{"klick":"pruefen-${eingabe.dokId}"}, …le dialogue `DokumentPruefDialog.jsx`, qui porte `data-testid={"pruef-anfordern-" + dok.id}` l.144…]`

## Preuves

- `npx vitest run src/modules/lohn/ src/modules/dateien/ src/modules/datencenter/`
  → **EXIT 0**, 223 fichiers, 2 484 essais.
