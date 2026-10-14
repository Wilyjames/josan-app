# Paquet « koordination » — cinq portes, et une citation qui montrait le mauvais fichier

Fenêtre « Ancres d'app », 14.10.2026, base `v2-socle` **560baa328** (train 63).
Brief : `ANCRES-APP-IV.md` (CET), section `TeamleiterBereich.jsx` — 8 portes, 64 fautes.
Noms de CET, schéma K16. Diff : 7/7 et 1/1 — aucune ligne ajoutée ni retirée.

## Les ancres posées

| Porte | Ancre (nom de CET) | Identité | fichier:ligne |
|---|---|---|---|
| `berichtAlsGelesen` (3) | `koordination.koordination.bericht-als-gelesen` | carte `data-koordination-key={b.id}` | TeamleiterBereich.jsx:320 **et :358** |
| `berichtStatusSetzen` (6) | `koordination.koordination.bericht-status-setzen` | idem | :322 |
| `todoPruefungAufheben` (6) | `koordination.koordination.todo-pruefung-aufheben` | — (panneau unique) | :821 |
| `todoNachricht` (6) | `koordination.koordination.todo-nachricht` | `data-koordination-key={t.id}` | :864 |
| `berichtLoeschen` (6) | `koordination.koordination.bericht-loeschen` | `data-koordination-key={b.id}` | **GfCockpit.jsx:934** |

**Le bouton « Lesen » existe dans les DEUX listes** (celle du jour et l'archive) : même
geste, même ancre, les deux la portent — et les deux cartes portent leur identité.

**`todoNachricht` n'a pas de bouton** : le commentaire part à l'ENTRÉE dans le champ
(`onKeyDown`, :866). L'ancre est donc sur le CHAMP, et une recette l'écrit par
`{"fuelle": …}` puis `{"taste": "Enter"}`.

## DIVERGENCE — `berichtLoeschen` n'est pas dans le fichier que CET cite

CET la place dans `TeamleiterBereich.jsx:180` (citation ⚠, périmée). Mesure du 14.10 :
**elle n'est pas dans ce fichier du tout.** Son seul appelant d'écran est
`GfCockpit.jsx:934` (`loeschenFragen(b)` → `ko.berichtLoeschen(b.id, a.text)`, :795).
Posée là.

C'est la troisième citation de CET qui montre le mauvais fichier, après
`lnb-rechnung-abgleich` et `mitarbeiter-kraftstoff-beleg` chez K7 : quand la citation est
⚠, **le FICHIER aussi peut être faux**, pas seulement la ligne. Le nom du geste reste le
seul repère sûr.

## `berichtAnlageNachreichen` — SUIVIE JUSQU'À SON RENDU : FAUX (iv), rien à poser

Elle est passée en PROP (`onAnlageNachreichen`) par **deux** appelants —
`TeamleiterBereich.jsx:269-270` ET `GfCockpit.jsx:847` — et rendue par un **troisième**
fichier, `src/modules/koordination/components/BerichtLeser.jsx`, qui appelle
`onAnlageNachreichen(b, {dateiId, …})` à sa ligne 255.

**Ce fichier porte déjà 36 ancres**, dont tout le bloc de la pièce jointe :

- `bericht-leser-anlage-neu` (:423) — le bloc ;
- `bericht-leser-anlage-waehlen` (:426) — « Dateien wählen » ;
- **`bericht-leser-anlage-senden` (:456) — le bouton qui APPELLE la porte** ;
- `bericht-leser-anlage` (:387), `…-nachgereicht` (:391), `…-entfernen` (:401).

Donc **FAUX (iv)**, et rien n'est posé : décision ④, l'ancre existante l'emporte. CET doit
écrire son gabarit sur `bericht-leser-anlage-waehlen` puis `bericht-leser-anlage-senden`.

C'est le cas d'école de l'avertissement d'instrument de K7 : un geste passé en prop à
travers deux appelants et rendu dans un troisième fichier paraît « sans ancre » à qui
s'arrête au fichier cité.

## Une place de plus pour l'attribut

`agenten-gf-berichte-lesen.test.js:188` exige
`onClick={(e) => { e.stopPropagation(); loeschenFragen(b); }}>🗑</button>` **d'un seul
tenant** — deuxième façon de lire (le gestionnaire collé à son `>`) : l'ancre du 🗑 de
GfCockpit est donc posée **avant** le gestionnaire. Au même fichier, la ligne 191
n'exige PAS le `>` collé pour `lesen(b)` : les ancres de `TeamleiterBereich` peuvent,
elles, se poser après. **Deux boutons voisins, deux places différentes, dans le même
module.**

## Preuves

- `npx vitest run src/modules/koordination/` → **EXIT 0**, 41 fichiers, 789 essais.
  (Avant le déplacement de l'ancre du 🗑 : 1 rouge.)
- `npm run build` → **EXIT 0**.
- Relevé : 2 385 → 2 390. Équilibre : **0 déséquilibre**.
