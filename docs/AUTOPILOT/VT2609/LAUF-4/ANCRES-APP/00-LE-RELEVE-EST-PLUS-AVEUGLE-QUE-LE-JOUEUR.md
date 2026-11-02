# La cause (iv) est surestimée : le relevé est plus aveugle que le joueur

Fenêtre « Ancres d'app » (LAUF 4), 14.10.2026, branche `lauf4-ancres-app`,
base `v2-socle` 93e776a0f (train 60). Mesures exécutées ce jour, pas lues.

À l'usage de **CET** (qui écrit les gabarits) et de **K7** (qui groupe les noms de
lecteur relevant d'une ancre d'app). Rien ici n'écrit dans le catalogue ni dans le
registre : c'est une mesure, elle se lit.

## Le fait

**Le joueur cherche une ancre sous quatre écritures**, et le juge avec lui :
`data-anker`, `data-testid`, `#id`, `data-geste`
(`scripts/v10/lauf4/ecran/seite.mjs:5` et `:52` — `selektorVon` de la maison plus le
`data-geste` ajouté sur décision de la coordination du 13.10, trouvaille de K16V, avec
le motif exact : « une ancre que l'APP POSE elle-même et que l'exécuteur ignore fabrique
des “sans ancre” FAUX »).

**Le relevé (`scripts/v10/lauf4/code-anker.mjs`) en lit trois, et pas les mêmes** :
l'attribut littéral `data-anker=`/`data-testid=`, un littéral dans une expression
`data-anker={…}`, et le prop `anker` prouvé dans le même fichier.

L'écart n'est pas théorique. Ce que le relevé ne voit pas :

| Écriture | Dans `src/` hors `__tests__` | Jouable ? | Au relevé ? |
|---|---|---|---|
| `data-anker` littéral | 2 064 | oui | oui |
| `data-testid` littéral | 163 | oui | oui |
| `data-anker={…}` interpolé | 229 | oui | oui (le PRÉFIXE littéral) |
| **`data-testid={…}` interpolé** | **52** | **oui** | **non** |
| **`data-geste` littéral** | **9** | **oui** | **non** |
| **`data-geste={…}` interpolé** | **1** | **oui** | **non** |

| **`ankerName="…"` (prop de `GeduldigesFeld`)** | **34** | **oui** | **non** |

La dernière ligne est une CINQUIÈME écriture, trouvée le 14.10 en redatant
`distanzRepository.adresseGeaendert` : `GeduldigesFeld` rend
`"data-anker": ankerName || undefined` (`src/components/GeduldigesFeld.jsx:114`), donc
`ankerName="kasten-adresse"` (src/legacy/App.jsx:9884) EST un `data-anker` du DOM.
`code-anker.mjs` ne l'attrape par aucune de ses trois voies : sa regex de prop est
`\banker=\{?"…"\}?` — dans `ankerName=`, le caractère après `anker` est `N`, pas `=` ;
et sa preuve locale exige `data-anker={ anker…}` littéralement, là où le composant écrit
`"data-anker": ankerName`. Vérifié : `kasten-adresse` est **ABSENT** du relevé.

**96 attributs, sur une vingtaine de fichiers, sont jouables et invisibles au relevé.** Or la cause
(iv) du registre — « l'objet n'a ni ancre ni id à l'écran : c'est à l'app » — est
établie sur ce relevé. Chaque fois qu'elle tombe sur l'un de ces 62, elle est FAUSSE.

## Ce que ça change, mesuré sur le groupe (iv)

Sur les 41 portes dont (iv) est le seul obstacle (39 « iv » + 1 « iv (gabarit écarté) »
+ 1 ligne de la même famille — 243 fautes), **26 ont été redatées porte par porte**.
Verdict :

| Porte | Verdict du 14.10 | Preuve |
|---|---|---|
| `dateienRepository.fotoVerschieben` | **FAUX (iv)** | `data-testid={"foto-verschieben-" + f.id}` BaustellenPostfach.jsx:1331, `"foto-ziel-"` :1338, `"foto-umzug-ok-"` :1346 |
| `dateienRepository.fotoWiederherstellen` | **FAUX (iv)** | `data-testid={"foto-zurueck-" + f.id}` :1373 |
| `datencenterRepository.unterlageAnfordern` | **FAUX (iv)** | `data-testid={"pruefen-" + d.id}` DatencenterView.jsx:652 — **le registre le cite dans son propre relevé**, puis classe la porte (iv) |
| `dateienRepository.statusEntfernen` | **FAUX (iv)** | `data-testid={"stand-weg-" + d.id}` :667 |
| `projekteRepository.katalogSetzen` | **FAUX (iv)** | `data-anker={"projekte.preiskatalog." + katalogKunde.trim() + "." + c}` ProjekteBereich.jsx:627 — clé par **exactement** `eingabe.kunde` et `eingabe.code` |
| `entscheidungRepository.statusSetzen` | **partiellement faux** | la carte porte `data-anker={"entscheidung." + e.id}` WirtschaftCockpit.jsx:718, là où le registre écrit « carte sans ancre ni id (:718) ». Ses BOUTONS manquaient : posés. |
| `distanzRepository.adresseGeaendert` | **FAUX (iv)** | `ankerName="kasten-adresse"` src/legacy/App.jsx:9884, rendu en `data-anker` par `GeduldigesFeld.jsx:114` |
| `lehrenRepository.lehreSchreiben` | **FAUX (iv)** | formulaire entier ancré : `erfahrung.festhalten`, `-text`, `-geltung`, `-aktion`, `-quelle`, `-speichern` (ErfahrungAbschnitt.jsx:243-277) |
| `dokumentkatalogRepository.katalogBeobachten` | **FAUX (iv)** — l'obstacle est (ii) | l'écran est ancré de bout en bout : `datencenter.nachweis-paket.kasten`, `.von`, `.bis`, `.vorbereiten` (DatencenterNachweisPaket.jsx:66, 73, 77, 79). Le relevé du registre le dit lui-même : ce qui manque est que `eingabe` ne porte « ni Kasten ni zeitraum » — c'est la cause (ii), à K4 |
| `fahrgemeinschaftRepository.fahrerAusgefallen` / `fahrerZurueck` | **cause (v), pas (iv)** | aucun appelant d'écran : cascades pures de `durchfuehrung/repository.js:99-108`, aucun `.jsx` ne les appelle. L'écran déclencheur est déjà ancré (`df.durchgefuehrt`, `df.nicht-durchgefuehrt`, `df.zuruecknehmen`, `df.zeile`). Il n'y a pas d'élément à ancrer : il n'y a pas de geste |
| `rechte.schreibrechtSetzen` (hors groupe) | **FAUX (iv)**, déjà su | `data-anker={"schreibrecht."+b+"."+r}` src/legacy/App.jsx:19157 (K14) — la note du registre cite App.jsx:18935, décalée de ~220 lignes |

**Les 41 portes du groupe sont désormais toutes redatées.** Verdict :
**31 ancrées** (l'app en avait bien besoin), **8 pleinement de FAUX (iv)**, une
partiellement fausse, et **2 qui relèvent de la cause (v)** et non de (iv) — soit
**11 portes sur 41, 27 %, qui n'étaient pas du travail d'app.** Aucune ancre n'a
été posée sur elles : dupliquer l'attribut aurait dit faussement qu'elles manquaient.

## Le second motif, qui n'est pas de l'aveuglement

Pour sept autres portes, l'ancre EXISTE et le relevé la voit — mais elle est **la même
sur chaque rangée** d'une liste : rien ne dit laquelle viser. C'est un vrai (iv), posé
sur la LIGNE et non sur le bouton. Les recettes du registre le disent déjà en toutes
lettres : « une fois sur la bonne ligne », « une fois la bonne ligne trouvée »
(`lnPostfachRepository.ausnahmeZuruecknehmen`, `prioritaetSetzen`).

Le remède est l'idiome que la maison a déjà et que le DSL lit
(`ecran/schritte.mjs:207` : `[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]`,
rendu par `WoerterbuchSchirm.jsx:56-64`) : **un `data-id` à côté de l'ancre existante,
qui ne bouge pas**. Aucune citation ne se périme. C'est ce qui a été fait pour
`lohn-freigabe-zurueck`, `lohn-freigeben`, `ln-postfach.ausnahme-setzen`,
`ln-postfach.ausnahme-zuruecknehmen`, `ln-postfach.prio`.

## Ce que je propose, et que je ne fais pas

Le relevé pourrait lire les trois écritures qui lui manquent. **Je ne touche pas
`code-anker.mjs`** : c'est un instrument de mesure, et l'élargir changerait le compte de
toutes les portes d'un coup — une décision de mesure, pas une ancre. Elle revient à K7
(propriétaire du module) et à la coordination. Les 96 attributs sont comptés ci-dessus
pour que la décision se prenne sur un chiffre.

Tant qu'elle n'est pas prise, **une porte classée (iv) doit être redatée sur le code du
jour avant qu'on y touche** — et c'est vrai pour les 110 portes du groupe (iv) que je
n'ai pas redatées.

## Le compte « citées et absentes » ne baisse pas, et c'est normal

`node scripts/v10/lauf4/liens.mjs --ancres`, avant / après mes sept paquets :

```
avant : 2096 ancres sur 67 vues ; 762 citées et absentes, dont 336 avec candidate, 426 sans
après : 2140 ancres sur 69 vues ; 762 citées et absentes, dont 340 avec candidate, 422 sans
```

+44 ancres, +2 vues, et **762 inchangé**. Ce n'est pas un échec de la pose :
`ancresIntrouvables` compte les noms **qu'un geste CITE** et que le code ne porte pas
(`liens.mjs:7293-7311`). Les portes du groupe (iv) n'ont, par définition, **aucune
recette** — elles ne citent donc aucune ancre. Mes noms sont neufs : personne ne les cite
encore. **Le compte baissera quand CET écrira les gabarits qui les citent**, pas à ma pose.

Ce qui a bougé est le bon signe : 336 → 340 introuvables ont désormais une candidate de
leur propre vue, c'est-à-dire que mes ancres sont déjà proposées aux noms orphelins.
