# Paquet 2 — cloche, Verwaltung, Anträge, LN-Management, Distanz, et le legacy

> **CORRIGÉ le 14.10** — les recettes de cette page qui s'arrêtent au clic sont
> incomplètes : plusieurs boutons ouvrent une boîte `frage` et n'appellent la porte
> qu'après. Les recettes à jour, porte par porte, et la règle des boîtes :
> **`01-CORRECTIF-LES-RECETTES-VONT-JUSQU-A-L-ECRITURE.md`**.

Fenêtre « Ancres d'app » (LAUF 4), branche `lauf4-ancres-app`, base `v2-socle` 93e776a0f.
Posé le 14.10.2026. Six fichiers, **aucune ligne ajoutée ni retirée dans aucun**.

| Fichier | diff |
|---|---|
| `src/modules/notifications/components/NotificationCenter.jsx` | 5 / 5 |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` | 2 / 2 |
| `src/modules/antraege/components/SonstigeAntraegeBereich.jsx` | 2 / 2 |
| `src/modules/ln/components/LnManagementView.jsx` | 3 / 3 |
| `src/modules/einsatzsteuerung/components/DistanzKorrektur.jsx` | 7 / 7 |
| `src/legacy/App.jsx` | 3 / 3 |

## Les ancres posées

| Porte | Fautes | Ancre posée | fichier:ligne |
|---|---|---|---|
| `notificationsRepository.erinnern` | 5 | `glocke.aktion-<kind>` (+`data-wert` = heures), `glocke.aktion-snooze-24` | NotificationCenter.jsx:255, :267 |
| `notificationsRepository.ablehnungGrundKorrigieren` | 6 | `glocke.entscheidung-aendern`, `glocke.korrektur-grund`, `glocke.ablehnung-grund-korrigieren` | :80, :88, :123 |
| `verwaltungRepository.schulungLoeschen` | 7 | `verwaltung.schulung-loeschen` (+ `.schulung`, `.schulung-bearbeiten`) | VerwaltungBereich.jsx:1520, :1504 |
| `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` | 7 | `antrag.kollege-antwort-zuruecknehmen`, `antrag.kollege-antwort-grund` | SonstigeAntraegeBereich.jsx:283, :280 |
| `lnManagementRepository.tankbelegDateiLoeschen` | 6 | `ln.tankbeleg-datei-loeschen` (ses DEUX appelants) + `ln.tankbeleg-karte` | LnManagementView.jsx:1406, :1636, :1633 |
| `distanzRepository.setzen` | 7 | `distanz.strecke`, `.strecke-korrigieren`, `.km`, `.grund`, `.speichern`, `.suche`, `.korrektur-auf` | DistanzKorrektur.jsx:86, 112, 93, 100, 106, 82, 76 |
| `verwaltung.dokumentRegelSetzen` | 6 | `verwaltung.dokumentregel.<regel>` | src/legacy/App.jsx:19092 |
| `bestaetigungRepository.zeileEntfernt` | 6 | `data-kasten={bi} data-zeile={pi}` sur `kasten.person-loeschen` | src/legacy/App.jsx:10712 |
| `chatRepository.bloeckeVerschieben` | 6 | `kasten.duplizieren` + `data-id={bi}` | src/legacy/App.jsx:9868 |

Toutes les ancres de rangée portent leur `data-id` (idiome `ecran/schritte.mjs:207`).

**Deux choix qui méritent leur ligne :**

- `bestaetigungRepository.zeileEntfernt` — le 🗑 portait DÉJÀ `data-anker="kasten.person-loeschen"`,
  mais le même sur chaque ligne. La convention de clef existait **sur la même ligne de
  source** : la `NamensWahl` voisine porte
  `kennung={{"data-tag":dd,"data-kasten":bi,"data-zeile":pi,…}}`. Je l'ai reprise telle
  quelle plutôt que d'inventer un `data-id` — `eingabe` donne `tag`, `bi` et `pi`.
  Recette : `[data-anker="kasten.person-loeschen"][data-kasten="${eingabe.bi}"][data-zeile="${eingabe.pi}"]`.
- `verwaltung.dokumentRegelSetzen` — le registre note que « le gabarit figeait
  `auch_fehlend` en dur ». L'ancre porte la règle (`verwaltung.dokumentregel.<r>`), donc
  `{"klick":"verwaltung.dokumentregel.${eingabe.regel}"}` joue les deux règles sans rien figer.
  (La note du registre cite App.jsx:18870 ; la ligne est 19092 aujourd'hui — **~220 lignes
  de décalage**, exactement le même décalage que la note sur `rechte.schreibrechtSetzen`.)

## REDATAGE : cinq portes de plus ne sont PAS à l'app

| Porte | Verdict | Preuve |
|---|---|---|
| `distanzRepository.adresseGeaendert` | **FAUX (iv)** | `ankerName="kasten-adresse"` src/legacy/App.jsx:9884, **rendu en vrai `data-anker`** par `GeduldigesFeld.jsx:114` (`"data-anker": ankerName \|\| undefined`) |
| `projekteRepository.katalogSetzen` | **FAUX (iv)** | `data-anker={"projekte.preiskatalog." + katalogKunde.trim() + "." + c}` ProjekteBereich.jsx:627 — clé par **exactement** `eingabe.kunde` et `eingabe.code` |
| `lehrenRepository.lehreSchreiben` | **FAUX (iv)** | le formulaire entier est ancré : `erfahrung.festhalten`, `-text`, `-geltung`, `-aktion`, `-quelle`, `-speichern` (ErfahrungAbschnitt.jsx:243-277) |
| `fahrgemeinschaftRepository.fahrerAusgefallen` | **cause (v), pas (iv)** | aucun appelant d'écran : `fahrerAusfall` n'est appelé par AUCUN `.jsx` — c'est une cascade pure de `durchfuehrung/repository.js:99-103`. L'écran qui la déclenche est déjà ancré (`df.durchgefuehrt`, `df.nicht-durchgefuehrt`, `df.zuruecknehmen`, `df.zeile`). Il n'y a pas d'élément à ancrer : il n'y a pas de geste |
| `fahrgemeinschaftRepository.fahrerZurueck` | **cause (v), pas (iv)** | idem, `fahrerWiederDa`, `repository.js:105-108` |

| `dokumentkatalogRepository.katalogBeobachten` | **FAUX (iv)**, l'obstacle est (ii) | écran ancré de bout en bout : `datencenter.nachweis-paket.kasten` (:66), `.von` (:73), `.bis` (:77), `.vorbereiten` (:79). Le relevé du registre dit lui-même que ce qui manque est que `eingabe` ne porte « ni Kasten ni zeitraum » — cause (ii), à K4 |

## UNE CINQUIÈME ÉCRITURE D'ANCRE, que le relevé ne voit pas non plus

À ajouter à la mesure de `00-LE-RELEVE-EST-PLUS-AVEUGLE-QUE-LE-JOUEUR.md` :
**`ankerName="…"` passé à `GeduldigesFeld`**, qui le rend en `data-anker`
(`src/components/GeduldigesFeld.jsx:114`).

`code-anker.mjs` ne l'attrape par aucune de ses trois voies : sa regex de prop est
`\banker=\{?"…"\}?` — dans `ankerName=`, le caractère après `anker` est `N`, pas `=` ;
et sa preuve locale exige `data-anker={ anker…}` littéralement, là où le composant écrit
`"data-anker": ankerName`.

Mesuré le 14.10 : **34 usages** (31 littéraux, 3 interpolés). Vérifié :
`kasten-adresse` est **ABSENT** du relevé, et pourtant présent dans le DOM.

**Total des ancres jouables et invisibles au relevé : 62 + 34 = 96.**

## Ce qui reste après l'ancre, et n'est pas une ancre

`distanzRepository.setzen` : la clef d'une rangée est
`dist:<art>:<von>:<nach>`, mais chaque morceau passe par `schluesselTeil`
(`einsatzsteuerung/logic.js:1931-1937`) — **trim, minuscules, espaces réduits, `:` → `-`**.
`eingabe.kriterien` porte les adresses en casse d'origine
(« Rheinstr. 5, 64293 Darmstadt »). Le DSL interpole, il ne TRANSFORME pas
(cause (i), telle que le registre la définit) : la rangée est désormais visable par sa
clef, mais le geste ne peut pas la construire sans une mise en minuscules. **Décision à
K9/CET**, pas à moi : soit `eingabe` porte la clef déjà normalisée (K4), soit le DSL
apprend une transformation. L'ancre est posée pour les deux cas.

## Preuves

- `npx vitest run src/modules/verwaltung/ src/modules/antraege/ src/modules/ln/ src/modules/einsatzsteuerung/ src/modules/notifications/`
  → **EXIT 0**, 310 fichiers, 4 032 essais.
- `npx vitest run src/__tests__/lauf4/` → **EXIT 1**, 989 verts, 1 rouge : `kontrollen.test.js` ①,
  le compteur du relevé figé en prose dans les artefacts (voir `TABLEAU/ANCRES.md`).
- `npm run build` → **EXIT 0**.
