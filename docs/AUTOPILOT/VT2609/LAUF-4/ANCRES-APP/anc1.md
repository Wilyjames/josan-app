# Paquet ANC1 — les ancres d'app, premier paquet

Fenêtre « ANC1 », 14.10.2026, base `v2-socle` **4f70dd84c** (train 74).
Brief : décision ② du §1 de `LANCEMENT-CLOUD-LAUF-4.md`, puis les deux composants
**partagés** de l'extraction de K7 (`ANKER-APP-A-POSER.md`, § ①, version
`origin/lauf4-k7-reprise`). Schéma **K16** : `data-anker` stable, l'identité à côté.

## (a) Décision ② — les deux portes de Bericht se lèvent par l'identité de la rangée

Les deux portes ne manquaient pas d'ancre : elles manquaient de **l'identité de la
rangée** que leur RÜCKWEG relit après le geste (décision ⑤ : « le RÜCKWEG vise l'id que
l'écran a fabriqué, relu après le geste »). La pose est donc un `data-id={b.id}` sur la
rangée de Bericht, **sur la même ligne**, et rien d'autre.

| Porte | Identité posée | fichier:ligne | citation du Drehbuch qui la consomme |
|---|---|---|---|
| `koordinationRepository.berichtAnlageEntfernen` | `data-id={b.id}` à côté de `data-koordination-key={b.id}` | `TeamleiterBereich.jsx:307` | `DREHBUCH-14-TAGE.md:549` — le 29.11, « Une pièce se joint, se relit et se retire — et l'état le dit » **[bl-r2]** ; et `:589` — « Ziele & Bericht — lire ses objectifs, signaler un fait accompli, rendre compte » **[einsatzleiter-todos-ziele-bericht]**, l'ancre que la kontrolle nomme (`kontrollen.mjs:1276`) |
| `koordinationRepository.berichtAnlageNachreichen` | `data-id={b.id}` | `GfCockpit.jsx:909` | `DREHBUCH-14-TAGE.md:549` — le 29.11 le Teamleiter joue **[bl-r2]** dans le Bericht-Leser (`kontrollen.mjs:1277`) |

**Pourquoi `data-id` et pas `data-koordination-key`.** `data-koordination-key` est la clef
de ce module seul ; `data-id` est la forme K16, celle que le lecteur vise à côté de
l'ancre (`[data-anker="…"][data-id="…"]`) et qu'un sélecteur nu
(`[data-id="vt2609-bericht-einsatzleiter-02"]`) retrouve aussi — `selektorVon`
(`scripts/v10/schirm/proben/_hauswahl.mjs:76`) passe tel quel tout ce qui commence par
`[`. Les deux cohabitent sur la rangée du Teamleiter : l'ancienne clef n'est pas défaite.

**La rangée de GfCockpit n'avait aucune identité.** Celle du Teamleiter portait déjà sa
clef de module ; côté GF, seul le 🗑 (l.934) la portait. Les deux rangées sont maintenant
nommées de la même façon.

## Preuves de (a)

- Diff : `git diff -U0` → **2 lignes +, 2 lignes −**. Aucune ligne n'entre ni ne sort
  d'aucun des deux fichiers : aucun `fichier:ligne` du registre ne se décale.
- `npx vitest run src/modules/koordination/` → **EXIT 0**, 41 fichiers, 789 essais.
- `node scripts/v10/lauf4/leser-anker.mjs --lots kontrolle --pruefen` → **EXIT 0**,
  **0 faute**, 3 dérives non bloquantes — les trois pré-existantes et chez d'autres lots
  (`objekt` chez K7, `einsatzleiter-fg-fahrer-fehlt`, `master-mois-reouvrir`).
