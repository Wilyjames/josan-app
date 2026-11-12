# SIM5 lot A — SCHULUNG côté Verwaltung : les cinq trous, bouchés

**23.10.2026** · intégrateur lot A · branche `sim5/provenance-1a1`
Décision déléguée, suite à ma mesure en lecture seule `e8e323d2d`
(`fix/SCHULUNG-COTE-VERWALTUNG-MESUREE.md`).
Banc : `src/modules/verwaltung/__tests__/sim5-schulung-avis-ort-und-datum.test.js`
(14 cas — **rouge d'abord**, 10 rouges / 3 verts avant le correctif).

---

## 0. L'ordre, et ce que la mesure avait trouvé

Ordre de le propriétaire §0 bis (`780b40e76`) : « quand un schulung est pris pour un
mitarbeiter il doit etre benacherichtigt.. et le jour du schulung il ne doit
paspouvoir etre planifier ».

Ma mesure avait séparé ce qui MANQUAIT de ce qui existait déjà. **Ce qui
existait déjà et n'a donc pas bougé d'une ligne** : l'avis d'annonce à la
création ET à la modification (`schulungAngekuendigtNotif`), le miroir push
(`pushSpiegeln`), le verrou du jour de Schulung côté planification, et la
Gruppenschulung « `*` » déjà couverte dans quatre lecteurs. Les cas ⑪ du banc
gardent ces acquis : si quelqu'un les casse en passant, le banc rougit.

Les cinq trous, et leur correctif :

| # | Trou mesuré | Correctif |
|---|---|---|
| ① | `schulungLoeschen` ne prévenait **personne** — alors que l'ordre nomme l'annulation | `schulungAbgesagtNotif` ; la porte rend `avis` |
| ② | `schulungWiederherstellen` prévenait `dispo:verwaltung` et **pas l'homme** | `schulungZurueckNotif` ; **le bureau garde son avis** (cas ②) |
| ③ | ni **lieu** ni heure dans le modèle, alors que l'avis doit porter « la date, le lieu et l'intitulé » | champ `ort` facultatif, porté jusqu'à l'avis |
| ④ | l'émetteur ne voyait **jamais** si l'avis était parti : `melde` avalait l'erreur dans un `console.warn` | `melde` rend `{ ok, grund }` ; l'écran le dit |
| ⑤ | une Schulung **sans date** s'enregistrait : aucun verrou, aucun avis, aucun push — mais elle s'affichait et elle coûtait | `schulungFehler` la refuse, avec le motif qui dit la conséquence |

---

## 1. Où vit le neuf, et pourquoi là

`src/modules/verwaltung/repository.js` est cité **2605 fois par numéro de ligne**
dans `docs/`, `VerwaltungBereich.jsx` **6291 fois**, `logic.js` **85**,
`notifications/ereignisse.js` **67**. Une insertion y périme ces citations
en silence — et `ANKER-LECTEUR-V3-TABLE.json` porte le numéro de ligne
**dans la clé même** de ses ancres.

Donc : **tout ce qui est neuf vit dans des fichiers neufs**, et dans les
fichiers cités, **seules des fins de ligne existantes s'allongent**.

| Fichier | Avant | Après | Nature |
|---|---|---|---|
| `verwaltung/schulungAvis.js` | — | 119 l. | **NEUF** — les trois avis et leurs jetons |
| `verwaltung/components/SchulungOrtFeld.jsx` | — | 32 l. | **NEUF** — le champ lieu |
| `verwaltung/__tests__/sim5-schulung-avis-ort-und-datum.test.js` | — | 14 cas | **NEUF** — le banc |
| `verwaltung/repository.js` | 3900 | **3900** | 7 emplacements, **10 lignes remplacées sur place, 0 insérée** |
| `verwaltung/logic.js` | 1472 | **1472** | 1 fin de ligne (l.696) |
| `verwaltung/components/VerwaltungBereich.jsx` | 3113 | **3113** | 4 lignes remplacées (l.22, 1522, 1529, 1598) |
| `notifications/ereignisse.js` | 2081 | **2081** | **PAS TOUCHÉ** — `schulungAngekuendigtMitOrt` l'enveloppe |
| `i18n.auto.js` | 69046 | **69071** (+25, 0 retirée) | 5 libellés × 5 langues — **13274 clés dans chacune des cinq** |

Le cas ⑫ du banc **mesure** ces quatre nombres : il rougit à la ligne près.

`schulungAngekuendigtMitOrt` enveloppe `schulungAngekuendigtNotif` au lieu de
la réécrire : l'annonce existante garde son texte, son `an`, son `typ` et ses
67 citations ; le lieu s'ajoute en morceaux derrière.

---

## 2. Le lieu : facultatif veut dire facultatif

Un lieu vide ne pose **rien** — ni dans le magasin (`clean(s.ort) || null`), ni
dans l'avis (`ortTeile` rend `[]`). Une formation chez le client, dont le lieu
se décide la veille, ne doit pas obliger à inventer une adresse. Cas ⑤.

Le mot « Ort » voyage comme **jeton traduisible** (`{t:"Ort"}`), jamais comme
texte allemand figé : `textAusTeilen` le passe par `tr()`. Il était déjà
traduit 5/5 — le jeton de l'avis n'a rien coûté en i18n (cas ⑬).

**L'heure n'a pas été ajoutée.** La mesure l'avait trouvée manquante elle
aussi, mais l'ordre ne la nomme pas (« la date, le lieu et l'intitulé ») et un
champ de plus est un champ de plus à valider, à traduire et à afficher. Ce
trou reste **ouvert et écrit**, il n'est pas refermé en silence.

---

## 3. Trou ④ — l'émetteur voit enfin si l'avis est parti

`melde` rendait `undefined` dans tous les cas, erreur comprise. Désormais :

- `{ ok: true, grund: null }` quand l'avis part ;
- `{ ok: false, grund: <message> }` quand il tombe — **et l'écriture tient
  quand même** (cas ⑦ : la Schulung est dans le magasin, seule la cloche a
  échoué). Un avis perdu ne doit pas annuler un enregistrement valide ;
- `null` quand il n'y avait rien à envoyer.

Les trois portes (`schulungSpeichern`, `schulungLoeschen`,
`schulungWiederherstellen`) rendent cet `avis` à leur appelant (cas ⑥, ⑧).

Côté écran, le `✓ Schulung gespeichert` muet devient, quand l'avis est tombé :
`⚠ Schulung gespeichert — Hinweis an den Mitarbeiter ist nicht rausgegangen`,
au niveau **`warn` et non `err`** : la Schulung **est** écrite, c'est le
message à l'homme qui manque. Un `err` mentirait dans l'autre sens.

Et quand la porte ne rend **pas** d'avis (le rappel idempotent
`clientRequestId`, qui ne réécrit rien et ne resonne donc pas) : **rien à
dire**, le `✓` reste. Un « avis non parti » sur un doublon serait une fausse
alarme.

---

## 4. Trou ⑤ — le refus d'une Schulung sans date, et son motif

```
Datum ist Pflicht — ohne Datum sperrt die Schulung keinen Tag und niemand wird benachrichtigt
```

Le motif **dit la conséquence**, il ne récite pas la règle : c'est ce que
l'utilisateur perd. Les deux graphies sont acceptées (`von` **ou** l'ancienne
`datum`) : on exige une **date**, pas un champ (cas ⑩).

---

## 5. Les fixtures que ce refus a cassées — nommées une par une

Ajouter une date à une fixture n'est pas affaiblir une assertion : c'est la
rendre atteignable. Dans les trois cas ci-dessous, le nom du cas dit ce qu'il
prouve, et aucun ne prouve « une Schulung sans date est acceptée » — ce qui est
désormais faux, et prouvé faux par mes cas ⑨ et ⑩.

| Fixture | Ce que le cas nomme | Pourquoi il rougissait |
|---|---|---|
| `agenten-axe-r07-a11-…:53` | « un coût **négatif** est refusé aux deux portes » | le refus de date sortait **avant** celui du coût |
| `logic.test.js:259` | une Schulung **bien formée** n'a pas d'erreur | elle n'est plus bien formée sans date |
| `logic.test.js:261` | le **coût négatif** est refusé | même devancement que A11 |
| `repository.test.js:118` | ajout/édition/suppression | la scène entière levait |
| `repository.test.js:120` | « **kosten par défaut 0** » | idem |

Chaque ligne porte un commentaire daté qui dit pourquoi la date est là.
`repository.test.js:56-69` portaient **déjà** une date et n'ont pas bougé.

Un `grep` m'avait fait craindre une dizaine de fixtures (dont les bancs
`agenten-axe-r07-a12` et `r07-a15-a14`) : la **mesure** en a trouvé trois
fichiers, cinq lignes. Le grep comptait des appels qui portaient déjà leur
date. Je l'écris plutôt que de laisser croire à une liste plus large.

---

## 6. Ce que j'ai cassé en route, et qui était de moi

**Mon banc fuyait entre ses propres cas.** Le cas ③ voyait **3** annulations
là où il en attendait 1, le cas ④ **4** annonces pour 1. Vider `MEM` ne
suffit pas : `notifications/repository.js` garde son backend démo dans un
`let demoStore` **de module** (l.71), hors de `MEM`. Les avis des cas ① et ②
comptaient dans les suivants.

Erreur de **mon instrument**, pas de la maison : elle exporte `_resetDemo()`
pour exactement cela, et mon `beforeEach` ne l'appelait pas. Corrigé, avec le
pourquoi écrit sur place.

Deux reds de forme, aussi de moi, pris avant le commit : un `\n` dans un
remplacement Python avait ajouté une ligne à `repository.js` (3900 → 3901) —
exactement ce que le 1:1 interdit — et ma correction de ce `\n` a d'abord
échoué sur sa propre assertion parce que je comparais une chaîne `.strip()`
à une chaîne qui gardait son espace de tête. Les deux attrapés en comparant
`wc -l` à la base, pas à l'œil.

---

## 7. Hypothèse de moi que la mesure a réfutée

J'avais tenu pour acquis que `"Thema ist Pflicht"` — le motif voisin du mien
dans la même fonction — était traduit. Il l'est **0 fois sur 5**. C'est un
trou **antérieur** à ce lot et je ne l'ai pas bouché ici (mon lot est la
Schulung côté Verwaltung, pas l'i18n des motifs de `logic.js`), mais le
cas ⑬ du banc ne l'affirme pas vert pour autant : il mesure mes cinq
libellés, et je laisse celui-là écrit ici pour qui prendra l'i18n.

---

## 8. Ce qui reste ouvert, et n'est pas de ce lot

- **L'heure d'une Schulung** (trou ③ partiel) : le modèle ne la porte toujours
  pas. Ordre non couvert → non construit, mais écrit.
- `"Thema ist Pflicht"` non traduit, 0/5 (§7).
- Les **sept constats** de `fix/RELECTURE-TOLERANCE-KRAFTSTOFF.md`.
- La cause du zéro d'octobre d'A17, **illisible sur les pièces existantes**
  (`fix/CAUSE-DU-ZERO-SUR-PIECES.md`).
