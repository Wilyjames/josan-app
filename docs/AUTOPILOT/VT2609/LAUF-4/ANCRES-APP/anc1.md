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

## (b) Les deux composants partagés — la MOITIÉ qui vit dans le composant

K7 décrit la pose d'un composant partagé en deux temps : « un prop `anker` rendu en
`data-anker={anker}` à côté du `data-testid={testId}` du bouton, **PUIS** `anker="…"` à
l'appel ». Le premier temps est dans mon paquet ; le second est à l'appel, dans trois
fichiers que l'extraction de K7 compte comme des **endroits à part**
(`VerwaltungBereich.jsx`, `LeitstandBelege.jsx`, `LeitstandRueckzahlungen.jsx`) — voir la
question ouverte en bas de page.

### `RueckwegKnopf` — la REPRISE : l'identité sort de `testId`

`src/modules/verwaltung/components/RueckwegKnopf.jsx` : deux props neufs, `anker` et
`datenId`, rendus l.72 **à côté** de `data-testid={testId}`, jamais à sa place.

```jsx
data-testid={testId} data-anker={anker} data-id={datenId}
```

**Pourquoi `testId` reste.** Dix de ses onze appels cuisent l'identité dans `testId`
(`testId={"verfall-zurueck-" + …}`) — la forme que K16 écarte. Mais `data-testid` est ce
que lisent les bancs de la maison, et trois d'entre eux l'exigent
(`agenten-bau7-die-rueckwege-am-schirm`, `agenten-bauB-papierkorb-und-freigabe-garde`,
`bau-die-urlaubsvorlage-hat-einen-rueckweg`). Doctrine K7 : « l'existant gagne là où il
est, il ne s'étend pas. » `testId` garde donc sa valeur cuite pour les bancs, et l'ancre
neuve naît **propre à côté** : `data-anker` stable, `data-id` séparé. Rien n'est défait.

Les 8 noms que cette seule ligne servira, et le geste du Drehbuch qui consomme chacun :

| nom cité (K7) | cit. | la porte que le Drehbuch joue |
|---|---|---|
| `verwaltung-psa-artikel` | 23 | `2026-11-26\|verwaltung\|passage\|verwaltungRepository.psaArtikelSpeichern#kontrolle` |
| `verwaltung-dokumenttyp-loeschen-retour` | 22 | `2026-11-26\|verwaltung\|passage\|verwaltungRepository.dokumentTypLoeschen#kontrolle` |
| `verwaltung-psa-livraison` | 19 | `2026-11-26\|verwaltung\|passage\|verwaltungRepository.psaBestellungLiefern#kontrolle` |
| `verwaltung-psa-bestellung-loeschen-retour` | 17 | `2026-11-26\|verwaltung\|passage\|verwaltungRepository.psaBestellungLoeschen#kontrolle` |
| `verwaltung-dokument-entfernen-retour` | 16 | `2026-11-26\|verwaltung\|passage\|verwaltungRepository.dokumentLoeschen#kontrolle` |
| `verwaltung-schulung-loeschen-retour` | 16 | `2026-11-27\|verwaltung\|passage\|verwaltungRepository.schulungLoeschen#kontrolle` |
| `verwaltung-kosten-loeschen-retour` | 14 | `2026-11-27\|verwaltung\|passage\|verwaltungRepository.kostenLoeschen#kontrolle` |
| `verwaltung-verfall-aufheben` | 8 | `2026-11-26\|verwaltung\|passage\|verwaltungRepository.uebertragVerfallAufheben#kontrolle` |

### `RevisionKnopf` — l'ancre sur les DEUX boutons, qui ne coexistent jamais

`src/modules/kraftstoff/components/RevisionKnopf.jsx` : mêmes deux props, rendus **deux
fois** — sur le bouton qui ouvre (l.43) et sur le `bst-ok` qui confirme (l.55).

Ce n'est pas une ancre en double : le composant rend `if (!offen) return <button …>`,
sinon le formulaire. **Les deux boutons sont exclusifs dans le DOM** — jamais présents
ensemble. Une recette joue donc le geste entier par un seul nom : cliquer l'ancre (le
formulaire s'ouvre), remplir le motif, cliquer l'ancre (elle désigne maintenant le
`bst-ok`). Le `textarea` du motif ne reçoit rien : lui donner le même nom rendrait la
cible ambiguë tant que le formulaire est ouvert.

| nom cité (K7) | cit. | la porte que le Drehbuch joue |
|---|---|---|
| `kraftstoff-belegverlust-zuruecknehmen` | 9 | `2026-11-26\|kraftstoff\|passage\|kraftstoffRepository.belegverlustZuruecknehmen#kontrolle` |
| `kraftstoff-rueckzahlung-wieder-oeffnen` | 9 | `2026-11-28\|kraftstoff\|passage\|kraftstoffRepository.rueckzahlungWiederOeffnen#kontrolle` |
| `kraftstoff-tankbeleg-papierkorb` | 9 | `2026-11-30\|kraftstoff\|passage\|kraftstoffRepository.tankbelegWiederherstellen#kontrolle` |
| `kraftstoff-buchung-zuruecknehmen` | 8 | `2026-11-28\|kraftstoff\|passage\|kraftstoffRepository.bewegungStornieren#kontrolle` |
| `kraftstoff-pruefung-wieder-oeffnen` | 8 | `2026-11-28\|kraftstoff\|passage\|kraftstoffRepository.pruefungWiederOeffnen#kontrolle` |

## Preuves de (b)

- Diff : `git diff -U0` → **5 lignes +, 5 lignes −** sur les deux fichiers. Aucune ligne
  n'entre ni ne sort : les citations `RueckwegKnopf (70-74)` et `RevisionKnopf (21-48)`
  de K7 restent exactes.
- `npx vitest run src/modules/verwaltung/ src/modules/kraftstoff/` → **EXIT 0**,
  139 fichiers, 1 692 essais — les quatre bancs qui lisent ces deux composants compris.
- Sans prop à l'appel, `anker` et `datenId` valent `undefined` et React n'écrit **aucun**
  attribut : la moitié posée ne change rien à l'écran d'aujourd'hui, elle l'ouvre.

## QUESTION OUVERTE — les 13 noms restent muets sans leurs appels

Les 13 noms ci-dessus ne prendront leur valeur qu'à l'appel :
`VerwaltungBereich.jsx` (11 appels de `RueckwegKnopf`), `LeitstandBelege.jsx` (4 appels de
`RevisionKnopf`) et `LeitstandRueckzahlungen.jsx` (1 appel). Ces trois fichiers sont des
**endroits à part** dans l'extraction de K7 (§ ③ : 17, 4 et 3 ancres), donc peut-être du
paquet d'ANC2 ou d'ANC3. Je ne les touche pas sans attribution.

## (c) `TodoEcke.jsx` + `BerichtEingang.jsx` — attribués le 15.10, posés le 15.10

Le détail, les précédents de nommage, les digues et les preuves sont dans
`TABLEAU/ANC1.md` (section « (c) »). En bref, trois poses sur leurs lignes existantes :

| pose | fichier:ligne | forme |
|---|---|---|
| le nom de fiche sur la ZONE d'écran | `TodoEcke.jsx:147` | `data-anker="einsatzleiter-todos-ziele-bericht"` sur la `<section className="sec">` « BERICHT AN DIE LEITUNG » |
| l'identité de la rangée de Bericht | `TodoEcke.jsx:161` | `data-id={b.id}` |
| l'ancre du ✕ qui retire la pièce | `BerichtEingang.jsx:140` | `data-anker="bericht-anlage-entfernen" data-id={a.id}` |

Ce que la pose ferme : les **cinq** citations de `koordinationRepository.berichtAnlageEntfernen`
— la porte que la décision ② visait et que les deux poses de (a) ne pouvaient pas lever,
parce que leurs citations nomment l'écran `koord` et celles-ci l'écran `todos`.

Ce que la pose gagne, au compteur de l'outil : **264 → 263** noms au tas côté `kontrolle`
(19 citations) et **602 → 601** côté `v3` (5 citations), « 1 décision PORTÉE et sortie du
tas » de chaque côté. **24 citations** que le code porte désormais.
