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

## QUESTION OUVERTE AU MOMENT DE (b) — fermée depuis par (d)

Les 13 noms ci-dessus ne prendront leur valeur qu'à l'appel :
`VerwaltungBereich.jsx` (11 appels de `RueckwegKnopf`), `LeitstandBelege.jsx` (4 appels de
`RevisionKnopf`) et `LeitstandRueckzahlungen.jsx` (1 appel). Ces trois fichiers sont des
**endroits à part** dans l'extraction de K7 (§ ③ : 17, 4 et 3 ancres), donc peut-être du
paquet d'ANC2 ou d'ANC3. Je ne les touche pas sans attribution.

**Réponse de le propriétaire : les trois fichiers sont à moi.** La pose est en section (d).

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
## (d) Les trois fichiers d'appel — les 13 noms prennent leur valeur

Attribution donnée par le propriétaire. C'est le **second temps** de la pose décrite par K7
(« …PUIS `anker="…"` à l'appel »). Chaque appel reçoit son nom stable et l'identité de
sa ligne, sur la ligne de l'appel : **13 + / 13 −**, aucune ligne n'entre ni ne sort des
trois fichiers.

### `LeitstandBelege.jsx` et `LeitstandRueckzahlungen.jsx` — 5 appels, 5 noms, 1 pour 1

| fichier:ligne | `anker=` | `datenId=` | la porte du Drehbuch |
|---|---|---|---|
| `LeitstandBelege.jsx:290` | `kraftstoff-belegverlust-zuruecknehmen` | `verlust.id` | `belegverlustZuruecknehmen` |
| `LeitstandBelege.jsx:307` | `kraftstoff-buchung-zuruecknehmen` | `fehlBuchung.id` | `bewegungStornieren` |
| `LeitstandBelege.jsx:355` | `kraftstoff-pruefung-wieder-oeffnen` | `a.beleg.id` | `pruefungWiederOeffnen` |
| `LeitstandBelege.jsx:439` | `kraftstoff-tankbeleg-papierkorb` | `b.id` | `tankbelegWiederherstellen` |
| `LeitstandRueckzahlungen.jsx:227` | `kraftstoff-rueckzahlung-wieder-oeffnen` | `r.id` | `rueckzahlungWiederOeffnen` |

### `VerwaltungBereich.jsx` — 11 appels, mais 8 noms : la paire se tranche

Les 11 appels ne sont pas 11 gestes. **Quatre d'entre eux vont par paires** — le retour et
la suppression définitive, côte à côte dans le même panneau de corbeille :

| ligne | ce que l'appel appelle vraiment | nom ? |
|---|---|---|
| `:840` | `dokumentTypWiederherstellen` | **oui** — c'est le RÜCKWEG de `dokumentTypLoeschen` |
| `:849` | `dokumentTypEndgueltigLoeschen` | non — autre porte, aucun nom chez K7 |
| `:1316` | `dokumentWiederherstellen` | **oui** — RÜCKWEG de `dokumentLoeschen` |
| `:1334` | `dokumentEndgueltigLoeschen` | non — autre porte, aucun nom chez K7 |
| `:1761` | le retrait de la Vorlage d'Urlaubsantrag | non — aucun nom chez K7 |

**Comment la paire s'est tranchée, et pourquoi pas par le nom.** Un nom en
`…-loeschen-retour` tenté sur les DEUX boutons d'une paire donnerait une cible ambiguë :
contrairement à `RevisionKnopf`, les deux boutons d'une corbeille coexistent dans le DOM.
Le juge est la kontrolle, pas le nom : `kontrollen.mjs` nomme pour chaque porte UNE ancre
et l'écran qui la porte (`verwaltungRepository.dokumentTypLoeschen` → ancre
`verwaltung-dokumenttyp-loeschen-retour`), et l'`onGrund` de chaque appel dit quelle
porte il appelle vraiment. Le nom va donc sur le bouton de RETOUR, celui que la kontrolle
rejoue — exactement la logique de la décision ⑤.

Les trois appels sans nom restent nus. Aucun des 17 noms du § ③ de K7 pour ce fichier ne
les couvre, et je n'invente pas de nom.

| fichier:ligne | `anker=` | `datenId=` | la porte du Drehbuch |
|---|---|---|---|
| `:840` | `verwaltung-dokumenttyp-loeschen-retour` | `t.id` | `dokumentTypLoeschen` |
| `:1316` | `verwaltung-dokument-entfernen-retour` | `d.id` | `dokumentLoeschen` |
| `:1548` | `verwaltung-schulung-loeschen-retour` | `s.id` | `schulungLoeschen` |
| `:1986` | `verwaltung-verfall-aufheben` | `now.getFullYear()` | `uebertragVerfallAufheben` |
| `:2257` | `verwaltung-kosten-loeschen-retour` | `p.id` | `kostenLoeschen` |
| `:2709` | `verwaltung-psa-livraison` | `b.id` | `psaBestellungLiefern` |
| `:2737` | `verwaltung-psa-artikel` | `a.id` | `psaArtikelSpeichern` |
| `:2761` | `verwaltung-psa-bestellung-loeschen-retour` | `b.id` | `psaBestellungLoeschen` |

`:1986` est le seul dont l'identité n'est pas une ligne : le Verfall porte sur TOUS les
comptes de congés d'une année, donc son identité est l'année, comme son `testId` le
disait déjà.

## Preuves de (d)

- Diff : **13 + / 13 −** sur les trois fichiers. Aucune ligne décalée.
- `npx vitest run src/modules/verwaltung/ src/modules/kraftstoff/` → **EXIT 0**,
  139 fichiers, 1 692 essais.
- `npm run build` → **EXIT 0**.
- `leser-anker --lots kontrolle --pruefen` → **EXIT 0**, 0 faute, 3 dérives
  pré-existantes. `--lots v3 --pruefen` → **EXIT 0**, **0 faute, 0 dérive**.
- **La mesure qui prouve que les 13 ancres sont réelles** : `liens.mjs --plan` fait
  tomber `ancresIntrouvables` de **754 à 740**. Les 14 noms qui sortent de la liste des
  introuvables sont mes 13, plus `kraftstoff-belegverlust` qui se résout sur le même
  endroit.

## Un angle mort d'INSTRUMENT, à dire à K7 — ce n'est pas un rouge

`code-anker.mjs` ne comptera PAS ces 13 noms, et ce n'est pas un défaut de la pose. Sa
troisième voie lit bien `anker="…"` passé en prop, mais elle exige la preuve
`data-anker={anker…}` **dans le même fichier** (`RE_RENDERT_PROP`, l.67). Ici la preuve
est dans le composant (`RueckwegKnopf.jsx:72`, `RevisionKnopf.jsx:43` et `:55`) et le nom
à l'appel, dans un autre fichier : c'est la nature même d'un composant partagé.

Mesuré : les trois noms cherchés (`verwaltung-psa-artikel`,
`kraftstoff-tankbeleg-papierkorb`, `verwaltung-verfall-aufheben`) sont **absents** du
relevé, tandis que `liens.mjs` les trouve tous. **Le joueur et le juge les jouent ; seul
le relevé est aveugle** — c'est la SIXIÈME écriture de la famille déjà documentée au
`00-LE-RELEVE-EST-PLUS-AVEUGLE-QUE-LE-JOUEUR.md` (après `ankerName` de
`GeduldigesFeld`), et la plus importante, puisqu'elle porte sur les 7 composants partagés.

La règle qui manque, pour K7 ou qui tient `code-anker.mjs` : quand un fichier rend
`data-anker={anker}`, les `anker="…"` de **ses appelants** comptent pour lui. Je ne touche
pas l'instrument : ce n'est pas mon fichier.
