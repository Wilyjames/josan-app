# CLASSIFICATION l.245 — LE GARDIEN AVEUGLE, PIÈCE PAR PIÈCE

**Ouvert le 27.08.2026 · re-mesuré le 03.09.2026 (nuit) — les quatre tranches
sont JOUÉES ; un reste de 167 candidats est re-classé plus bas.**

La file v6, l.245, demandait une lecture piece par piece, module par module,
pour separer l'interface reelle du semis — puis, pour l'interface reelle, la
methode du n°336 : appeler la fonction exportee sur son domaine, jamais
analyser la source. Et NE PAS elargir le gardien a l'aveugle.

<!-- 03.09.2026 — l'en-tete disait « (27.08.2026) » seul, comme si l'etat
     mesure ce jour-la valait encore. Il ne vaut plus : re-mesure ci-dessous.
     L'etat du 27.08 est conserve, jamais efface (style de la maison). -->

## La mesure du 27.08 — telle qu'elle a été prise

Balayage grossier reproduit : champs `label|text|titel|hinweis|grund|
beschreibung` portant une chaine allemande en dur, sans entree au
dictionnaire fr : **194 candidats** dans `src/modules` + `src/lib`.

Fait etabli avant de classer : le centre de notifications rend
`tt(n.titel)` et `tt(n.text)` — le site DEMANDE le dictionnaire. Un titre
allemand sans entree est donc un defaut d'ECRAN reel. Les groupes et le
« Als Nächstes » sont deja traduits en amont (n°163).

<!-- 03.09.2026 — le renvoi disait « NotificationCenter.jsx l.61/64 ».
     Deux choses avaient bouge : le fichier a demenage sous components/,
     et les lignes ont glisse. Relu cette nuit dans src/ (lecture seule). -->
> **Où se lit ce fait aujourd'hui** :
> `src/modules/notifications/components/NotificationCenter.jsx`
> — `tt(n.titel)` **l.67**, `tt(n.text)` **l.70**, `tt(a.label)` l.82,
> « Als Nächstes » l.215. (Au 27.08 : l.61/64 et l.196, chemin sans
> `components/`.)

**Combien de langues.** Le dictionnaire porte **5 langues cibles**
(`I18N.fr` l.9, `.en` l.493, `.tr` l.943, `.pl` l.1301, `.ro` l.1659) ;
l'allemand est la langue SOURCE, c'est la clef elle-meme. L'ecran en
affiche donc **six** (`LANGS`, de·fr·en·tr·pl·ro) — c'est le meme fait dit
des deux bouts, et les bancs de domaine exigent les cinq cibles.

## SEMIS / DEMONSTRATION — hors interface, assumes tels quels

<!-- 03.09.2026 — colonne « 03.09 » ajoutee : le balayage a ete rejoue
     cette nuit (meme regle : champ + chaine allemande en dur - cle fr).
     Les ecarts viennent des tranches jouees ET des retouches faites
     depuis dans les repositories ; aucun chiffre du 27.08 n'est efface. -->

| Source | Nb 27.08 | Nb 03.09 | Preuve |
|---|---|---|---|
| `lib/demoData.js` | 10 | 10 | donnees de demonstration par nom |
| `chat/repository.js` | 5 | 5 | messages temoins du chat (semis) |
| `ln/kanalRepository.js` | 3 | 4 | messages temoins du canal Sakra |
| `notifications/repository.js` | 33 | 19 | bloc de semis (noms temoins : « Fabian Nack », « Bf Bruchsal », chiffres en dur) |
| `notifications/ereignisse.js` (partie) | ~3 | 2 | sondes `P-TEST17` de la campagne |
| `koordination/repository.js` | 29 | 25 | todos du radar SEMES (« 3 Baustellen », chiffres en dur = demonstration) |
| `bestaetigung/repository.js` | 3 | 3 | reponses temoins (« Bin krank — AU kommt ») |
| `notation/repository.js` | 1 | 1 | incident temoin |
| `lohn/repository.js` | 3 | 3 | cas de clarification temoins |
| `anschlaege/repository.js` | 2 | 4 | avis temoins du panneau |
| `einsatzsteuerung/logic.js` | 1 | 29 | ⚠ voir tranche 5 : ce n'est plus « 1 code technique » |

**Sous-total semis : ~93 au 27.08, ~76 au 03.09** (hors
`einsatzsteuerung/logic.js`, sorti des semis — voir tranche 5).

Ils suivent la regle des semis (`?saat=1`, memoire semis-p-etoile) :
fabriques pour jouer une unite, pas de l'ecran.

## INTERFACE REELLE — les quatre tranches sont jouées

<!-- 03.09.2026 — la colonne « Etat » disait « a jouer » pour les tranches
     2, 3 et 4. Faux depuis le 27.08 au soir : les trois bancs existent et
     leurs cles sont posees dans i18n.auto.js (commentaires « tranche 2 de
     l.245 » l.23, « tranches 3+4 de l.245 » l.12, repetes pour les 5 langues). -->

| Tranche | Domaine | Nb annoncé | Banc qui la tient | Etat |
|---|---|---|---|---|
| 1 | `ln/management.js` `VERLAUF_LABEL` (l.830) + `ln/rechnung.js` `RECHNUNG_VERLAUF` (l.382) | 23 | `src/modules/ln/__tests__/n354-der-verlauf-sprach-nur-deutsch.test.js` (4 tests) | ✅ FAIT (n°354) |
| 2 | titres des notifications reelles : `kraftstoff`, `fuhrpark`, `antraege`, `fahrgemeinschaft`, `unterkunft`, `durchfuehrung`, `notation`, `projekte`, `notifications/ereignisse.js` | ~59 annoncés → **35 retenus** | `src/modules/notifications/__tests__/n355-die-titel-der-glocke-sprachen-deutsch.test.js` (liste pinnée de 35, 3 tests) | ✅ FAIT (n°355) |
| 3 | gardes-fous et statuts : `bestaetigung/versionierung.js`, `antraege/logic.js`, `fuhrpark/logic.js`, `unterkunft/logic.js`, `verwaltung/repository.js`, `dateien/logic.js` | ~9 | `src/__tests__/n356-waechter-und-gruende-sprachen-deutsch.test.js` (liste pinnée de 10, tranches 3+4) | ✅ FAIT (n°356) |
| 4 | motifs affiches : `lib/geo.js`, `lib/diagnose.js`, `ln/klaerung.js`, `lohn/klaerung.js` | ~7 | idem n°356 | ✅ FAIT (n°356) |

**L'ecart annoncé → retenu est le travail de la relecture, pas une perte** :
le n°355 a exclu les semis (P-TEST17, reponses temoins, historiques de
demonstration) et les 12 titres deja couverts par la table manuelle
(« Material geplant », « Baustelle storniert »…). C'etait exactement ce que
l.245 demandait : trancher le partage semis/reel a la lecture de chaque
tranche, pas ici.

**Ce que les tranches 3+4 ont LAISSÉ dehors, et pourquoi** : les prefixes
CONSTRUITS (« Klärung zur Schicht … », « Lohn-Klärung: … », « Antwort der
Einsatzleitung — … », « Nachtrag eingereicht: … », « Stellungnahme: … »).
Une clef tronquee ne se traduit pas ; ils attendent le mecanisme de l.253
(clef a trous ou decoupage — decision de le propriétaire,
`RECENSEMENT-GABARITE-L253.md`). Ce n'est pas un oubli, c'est un renvoi.

## LE RESTE, MESURÉ LE 03.09 — 167 candidats

<!-- 03.09.2026 — section nouvelle. Le balayage grossier a ete rejoue cette
     nuit sur src/modules + src/lib (hors __tests__, hors *.test.*), contre
     les 5090 clefs de i18n.js + i18n.auto.js. Fait mesure, pas estime. -->

**194 (27.08) → 167 (03.09)**, sur 37 fichiers, contre **5090 clefs** au
dictionnaire fr (`i18n.js` + `i18n.auto.js`).

Les 27 disparus sont ceux que les trois bancs ont couverts. Le reste se
range en trois familles — et **une seule est une tranche neuve** :

### Tranche 5 (À CLASSER) — interface reelle jamais lue piece par piece

| Source | Nb | Ce que c'est |
|---|---|---|
| `einsatzsteuerung/logic.js` | 29 | ⚠ mixte. `grund:` l.199/207/215 = motifs AFFICHES (« Kein Mitarbeiter mit diesem Namen », « Mehrere Mitarbeiter mit diesem Namen ») ; `text:` l.384/390/1066/1070 = motifs de blocage et lacunes (« in Schulung », « nicht verfügbar », « Keine Startadresse hinterlegt ») ; d'autres sont des codes techniques. Le partage se tranche a la lecture, pas ici. |
| `lib/roles.js` | 6 | labels des FUNKTIONSRECHTE (l.574-589 : « Einsatztabelle », « Bestätigungen (stellvertretend) », « Nachträge entscheiden »…) — ecran des droits, interface reelle. |
| `notifications/push.js` | 3 | a lire : titre/texte de la notification poussee. |
| `verwaltung/logic.js` · `statistik/logic.js` | 2 + 2 | a lire. |
| `chat/logic.js` · `ln/hooks.js` · `notifications/logic.js` · `lib/storage.js` | 1 chacun | a lire. |

**Sous-total tranche 5 : ~46**, dont une bonne part est du technique. Elle
n'est PAS ouverte cette nuit : la classer demande la meme lecture piece par
piece que les quatre premieres, et l'autopilot n'ecrit pas dans `src/`.

### Ce qui reste des semis — ~76

Voir le tableau plus haut. Rien a faire : assumes.

### Les `.jsx` que le balayage grossier ramasse — 12

`kraftstoff/components/LeitstandZuordnung.jsx` (4),
`einsatzsteuerung/components/GeoLauf.jsx` (2),
`material/components/MaterialVorschlaege.jsx` (2),
`diagnose/components/DiagnoseView.jsx`, `einsatzsteuerung/components/SaatPanel.jsx`,
`lohn/components/LohnabzuegeTab.jsx`, `todo/components/TodoEcke.jsx` (1 chacun).

**Ce ne sont pas des trous de la methode n°336** : le gardien global
`i18n.coverage` vit deja sur les `.jsx`. S'ils passent, c'est qu'ils sortent
de sa forme (chaine dans un objet, pas dans du JSX rendu) — question pour le
gardien global, pas pour cette classification.

## La regle tenue — inchangée

Le gardien `i18n.coverage` n'est PAS elargi : chaque tranche recoit son
BANC DE DOMAINE (methode n°336 — importer la map exportee, exiger les cinq
langues cibles), qui rougit si un libelle futur arrive sans ses traductions.
Le gardien global reste sur les `.jsx`, la ou il est fiable. Les trois bancs
existants (n°354, n°355, n°356) portent chacun sa liste pinnée et datée —
meme precedent que les listes LOT_L207/L208 du n°337.

## ⚠ LE GARDIEN GLOBAL EST ROUGE CETTE NUIT — et c'est LUI qui a tort

<!-- 03.09.2026 — mesure, pas soupcon. Lance ici :
     npx vitest run src/__tests__/i18n.coverage.test.js --no-file-parallelism
     → 5 tests rouges (fr, en, tr, pl, ro), une seule clef en cause. -->

`src/__tests__/i18n.coverage.test.js` rougit sur **une** clef,
« **Mahnung beendet** », dans les cinq langues :

```
AssertionError: Mahnung beendet: expected { … } to have property "Mahnung beendet"
  src/__tests__/i18n.coverage.test.js:144  expect(auto[langue], cle).toHaveProperty(…)
```

**Or la clef EST traduite, dans les cinq langues** — `src/i18n.js` l.2567
(fr « Relance terminée »), 2585 (en), 2603 (tr), 2621 (pl), 2639 (ro).

Le defaut est donc dans l'INSTRUMENT, pas dans l'ecran : le gardien
n'interroge que `auto[langue]` (`i18n.auto.js`), alors que le dictionnaire
vit dans **deux** fichiers — la table manuelle `i18n.js` et la table generee
`i18n.auto.js`. Une clef posee a la main dans l'une est declaree manquante
par l'autre. `tt()` lit les deux ; le gardien n'en lit qu'une.

C'est le meme genre de cecite que K-1414 (une sonde qui accuse l'application
de sa propre etroitesse), transposee a un banc.

**Non corrige ici** : `src/` est en lecture seule pour ce tick. Porte dans
`offen`. Les trois bancs de domaine de l.245 (n°354, n°355, n°356), eux,
sont **verts** au meme lancement — ils importent `i18n.auto.js` pour des
clefs qui y sont bien posees.

## Comment se prouve une tranche 5, quand elle s'ouvrira

<!-- 03.09.2026 — convention neuve, posee par la nuit des agents (245
     defauts mesures, 73 graves confirmes, registre K-1452..K-1524 ;
     dossier des regles K-1525 clos par K-1542, le propriétaire a retenu toutes
     les recommandations). Ce document doit la porter, sinon la prochaine
     tranche sera prouvee a l'ancienne. Bilan : AGENTEN-BILAN-2026-09-02.md. -->

Un defaut de tranche ne s'ecrit plus seulement en banc de domaine. La nuit
du 02→03.09 a fixe la convention :

- le test s'appelle `src/**/__tests__/agenten-<territoire>-*.test.js` ;
- **le defaut se prouve par `it.fails(...)`** : le test PASSE tant que le
  defaut existe, et se RETOURNE en `it(...)` a la reparation ;
- la suite compte donc des « expected fail » qui **ne sont PAS des rouges** —
  quiconque lit un bilan vitest de ce depot doit le savoir avant de conclure ;
- la suite entiere fait ~770 fichiers / ~10 700 tests, **6 a 10 minutes** :
  ne jamais la lancer sous un timeout tare pour deux minutes. Pour cette
  classification, ne lancer que les bancs qui lisent ces fichiers
  (`npx vitest run <fichiers> --no-file-parallelism`).

Les listes de reparation de cette nuit :
`docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json` et `-2.json`.

## Ce que ce document NE tranche pas

<!-- 03.09.2026 — nomme, plutot que devine : l'autopilot n'a pas de
     navigateur, et une chaine peut etre traduite au dictionnaire tout en
     restant allemande a l'ecran (rendue sans tt(), ou concatenee). -->

Le balayage lit des SOURCES. Il ne prouve pas ce que l'ecran affiche :
une clef presente au dictionnaire mais rendue **sans** `tt()`, ou construite
par concatenation, reste allemande a l'ecran et le balayage la dit couverte.
Seule une lecture d'ecran (sonde `proben/*.schirm.mjs`, ou l'oeil) tranche ce
point — il est nomme ici, pas suppose.
