# Paquet « büro » — les cinq portes du Büro, et des citations qui montraient un champ de mois

Fenêtre « Ancres d'app », 14.10.2026, base `v2-socle` **560baa328** (train 63).
Brief : `ANCRES-APP-IV.md` (CET), section `BueroTab.jsx` — 5 portes, 62 fautes.
Noms de CET, schéma K16. Diff : 5/5 — aucune ligne ajoutée ni retirée.

## Les ancres posées

| Porte | Ancre (nom de CET) | fichier:ligne |
|---|---|---|
| `bueroRepository.pruefungAufheben` (8) | `lohn.buero.pruefung-aufheben` | BueroTab.jsx:638 |
| `bueroRepository.bearbeiten` (7) | `lohn.buero.bearbeiten` | :717 |
| `bueroRepository.loeschen` (6) | `lohn.buero.loeschen` | :670 |
| `bueroRepository.pruefen` (5) | `lohn.buero.pruefen` | :649 |
| `bueroRepository.wiederherstellen` (5) | `lohn.buero.wiederherstellen` | :759 |

Chaque bouton porte son ancre **et** son identité (`data-buero-key={e.id}`).

**Pourquoi l'identité est sur le bouton et non sur la rangée** : la rangée des Büro-Einträge
est un `<Fragment key={e.id}><tr>` (:603), et la leçon du paquet `verwaltung` vient de
montrer qu'un banc peut RENDRE le composant et exiger une balise de rangée nue
(`agenten-format-kosten:265`). Le couple ancre+identité sur le bouton est complet, et la
rangée rendue ne bouge pas.

## Les citations de CET montraient toutes le même champ, et ce n'était aucun des gestes

Les cinq lignes du brief pour ce fichier pointent **la même ligne 478** :
`<input className="inp no-print" type="month" value={monat} …>` — le sélecteur de mois,
qui n'est aucune des cinq portes. Tout a été retrouvé par le NOM du geste
(`bueroRepository.<porte>(`), puis en remontant au `<button>` qui ouvre son `onClick`.

C'est la même leçon que pour `berichtLoeschen` : **le nom du geste est le seul repère**.

## Preuves

- `npx vitest run src/modules/lohn/ src/modules/abschluss/ src/modules/durchfuehrung/`
  → **EXIT 0**, 222 fichiers, 2 480 essais — **vert du premier coup**, les quatre bancs
  qui citent ces gestes compris (`n-buero-papierkorb-efface-par-ecriture-suivante`,
  `agenten-bau-buero-pruefung-aufheben`, `agenten-bau7-buero-korrektur-und-papierkorb`,
  `agenten-nachspiel-sain-r05-bueroabschluss`).
- `npm run build` → **EXIT 0**.
- Relevé : 2 390 → 2 395. Équilibre : **0 déséquilibre**.
