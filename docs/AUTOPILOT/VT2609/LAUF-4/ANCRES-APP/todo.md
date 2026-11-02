# Paquet « todo » — trois portes, et deux gestes de plus dans un sous-composant

Fenêtre « Ancres d'app », 14.10.2026, base `v2-socle` **201fc8557** (train 65).
Brief : `ANCRES-APP-IV.md` (CET), section `TodoEcke.jsx` — 3 portes, 36 fautes.
Noms de CET, schéma K16. Diff : 5/5 — aucune ligne ajoutée ni retirée.

## Les ancres posées

| Porte | Ancre | Identité | fichier:ligne |
|---|---|---|---|
| `todoNachricht` (6) | `todo.koordination.todo-nachricht` (le champ) et `…-senden` (le bouton) | `data-koordination-key={t.id}` | :397, :400 |
| `todoOrganisation` (6) | `todo.koordination.todo-organisation` (le bouton) et `…-frist` (la date) | idem | :591, :590 |
| `todoLoeschen` (6) | `todo.koordination.todo-loeschen` | idem | :618 |

**Le champ ET le bouton** pour `todoNachricht` : le message part aussi bien par `Enter`
(`onKeyDown`, :399) que par « Senden » (:400). Une recette peut prendre l'un ou l'autre.
Même raison pour `todoOrganisation` : la date se remplit, puis le bouton l'envoie.

## Encore un geste rendu dans un SOUS-COMPOSANT

`todoNachricht` est servie par le sous-composant `Nachrichten` (:380), que **deux**
appelants nourrissent par le prop `onSend` (:503 et :621). L'ancre est posée là où le
champ et le bouton sont **rendus** — et `t` y est en portée, donc l'identité aussi.

C'est la troisième fois en deux paquets (après `BerichtLeser.jsx` et
`StellungnahmeBereich.jsx`) : **le brief donne le bon fichier, pas toujours le bon
niveau.** Un geste passé en prop n'a pas d'ancre à l'endroit où il est passé.

## Preuves

- `npx vitest run src/modules/todo/ src/modules/koordination/` → **EXIT 0**,
  49 fichiers, 934 essais — les deux bancs qui citent ces gestes compris
  (`agenten-todo-die-tonne-fragte-nicht`, `agenten-bau-organisation-und-pruefung-zurueck`).
- `npm run build` → **EXIT 0**.
- Relevé : 2 461 → 2 466. Fenêtre de `n467` : **3 hors fenêtre, les trois pré-existants**.
  Équilibre : **0 déséquilibre**.
