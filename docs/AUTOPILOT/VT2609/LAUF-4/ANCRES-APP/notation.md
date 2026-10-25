# Paquet « notation » — sept portes, un fichier qui ne portait AUCUNE ancre

Fenêtre « Ancres d'app », 14.10.2026, base `v2-socle` **201fc8557** (train 65, fusionné).
Brief : `ANCRES-APP-IV.md` (CET), section `StellungnahmeBereich.jsx` — 7 portes, 42 fautes.
Noms de CET, schéma K16. Diff : 12/12 — aucune ligne ajoutée ni retirée.

`StellungnahmeBereich.jsx` ne portait **aucune** écriture d'ancre : un vrai (iv),
sans faux-semblant. Les sept portes y sont désormais.

## Les ancres posées

| Porte | Ancre (nom de CET) | `data-wert` | fichier:ligne |
|---|---|---|---|
| `bewertungLoeschen` (6) | `notation.notation.bewertung-loeschen` | — | :467 |
| `schuldEntscheiden` (6) | `notation.notation.schuld-entscheiden` | `verschuldet` / `kein_verschulden` | :377, :379 |
| `stellungnahmeAntworten` (6) | `notation.notation.stellungnahme-antworten` | — | :405 |
| `stellungnahmeLoeschen` (6) | `notation.notation.stellungnahme-loeschen` | — | :767 |
| `stellungnahmeStatus` (6) | `notation.notation.stellungnahme-status` | `erledigt` | :766 |
| `ereignisEntscheiden` (6) | `notation.notation.ereignis-entscheiden` | `angenommen` / `abgelehnt` | :561, :564 |
| `bewertungHinzufuegen` (6) | `notation.notation.bewertung-hinzufuegen` | — | :857 |

Identités sur les trois rangées, par leur `key` React : `data-notation-key={e.id}`
(:452), `{s.id}` (:750), `{m.id}` (:831).

**Trois portes posent plusieurs décisions par plusieurs boutons** — `schuldEntscheiden`,
`ereignisEntscheiden`, `stellungnahmeStatus`. Chacune garde UN nom d'ancre et se
distingue par `data-wert` : sans lui, une recette ne peut pas vérifier qu'elle tranche
dans le sens que `eingabe` demande.

## Les gestes vivent dans des SOUS-COMPOSANTS, pas dans le bloc cité

CET cite les rangées (:452, :750, :831). Les gestes, eux, sont rendus par des
sous-composants du même fichier qui reçoivent `onEntscheiden` / `onAntwort` en prop
(:377, :405, :561). L'ancre est posée **là où le bouton est rendu**, pas sur le prop —
sinon elle ne serait jamais dans le DOM. Même leçon que `berichtAnlageNachreichen`.

## Au passage : une ancre à moi rapprochée de son gestionnaire

`material.material.fehlschlag-verbuchen` (paquet `material`) sortait de la fenêtre de
220 de `n467` — son `title` fait deux lignes. Aucun banc ne la lit par fenêtre
(`n148` la découpe structurellement), mais la doctrine dit qu'aucune place n'est sûre
a priori : l'ancre est passée juste avant `onClick`. **Retour à 3 hors fenêtre, et les
trois sont les `ln-postfach` pré-existants** (vérifiés sur le train 62).

## Preuves

- `npx vitest run src/modules/notation/` → **EXIT 0**, 25 fichiers, 322 essais.
- `npx vitest run src/modules/material/ src/modules/notation/` → **EXIT 0**,
  107 fichiers, 1 413 essais.
- `npm run build` → **EXIT 0**.
- Relevé : 2 454 → 2 461. Équilibre : **0 déséquilibre**.
