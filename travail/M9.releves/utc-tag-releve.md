# Relevé : le jour d'un instant pris par ses 10 premiers caractères (jour UTC)

Relevé en lecture seule, client seulement (`src/`). Rien n'a été modifié, commité ni poussé.
Outil de la maison : `src/lib/dates.js`, `berlinTag(instant)` (l.382) et `heuteIso()` (l.267).
Modèle déjà corrigé : `src/modules/kraftstoff/belegStellvertretend.js`, `instantTag` (l.42) et `kontrolleFiltern` (l.120).

## Résumé

- 1 378 occurrences : 476 extraient un jour (`slice/substring/substr(0,10)`, `split("T")[0]`) et 902 sont des `toISOString()` seuls.
- Les 902 `toISOString()` seuls écrivent des instants (`createdAt`, `am`, `jetzt`…) : sains. J'ai vérifié à part ceux qui alimentent une variable `heute`.
- **A, production : 24 lignes** (23 défauts, dont 4 dans Kraftstoff). Il faut y ajouter **7 lignes A qui ne jouent qu'en démo ou dans des données d'exemple**.
- **B : 10.** **C : 435** extractions de jour saines, plus les 902 `toISOString()` d'écriture.
- Les cas les plus visibles : les Postfächer de Kraftstoff, Material et Unterkunft (date affichée, tri, regroupement par KW ou par mois), le panneau « verbunden » du Smart (le logement ou le véhicule d'aujourd'hui est lu sur la veille), les identifiants NK et AM (jour UTC gravé dans l'id), et les Anträge « liegengeblieben » (âge faux d'un jour).
- Côté serveur : `belegStellvertretend.js` (l.37-40) dit que la porte serveur 901700 compare le jour de Berlin. L'étiquette de l'option dans `BelegStellvertretend.jsx:81` montre donc un autre jour que celui que le serveur contrôle.

## Méthode

- Le grep a porté sur `src/`, sans `__tests__`, `*.test.*`, `*.spec.*`, `src/modules/{lohn,abwesenheit,zeitbefund,stammdaten}` ni les chemins contenant `urlaub`, `stundenzettel`, `lohn`, `abwesenheit`, `zeitbefund`, `stammdaten` ou `monatsabschluss`.
- Les scripts sont dans ce dossier : `grep.sh`, `rgx.sh` (le grep avec ces exclusions), `ctx.sh`. Les résultats bruts sont dans `hits.txt`, `dayhits.txt`, `isoonly.txt`, `classes.txt` et `counts.tsv`.
- Pour chaque occurrence, j'ai remonté la nature de l'argument jusqu'à son écriture ou son appelant, puis regardé l'usage du jour obtenu (comparer, filtrer, grouper, nommer, afficher).

## A — défauts probables (production)

Kraftstoff d'abord, puis les autres modules.

| # | fichier:ligne | module | expression | ce qu'en fait le code | conséquence concrète | remplacement proposé |
|---|---|---|---|---|---|---|
| 1 | `src/modules/kraftstoff/kraftstoffPostfach.js:25` (helper `tag`), appelé l.45, 49, 61, 65 | Kraftstoff | `String(x).slice(0, 10)` sur `a.beleg.createdAt`, `r.createdAt`, et `anfrageZeitpunkt(a)`, qui vaut `a.createdAt` pour une Besonderheit (logic.js:1317) | `datum` de chaque entrée du Postfach : tri (l.69), regroupement par KW (`isoKw`, l.74) et affichage « 📅 JJ.MM.AA » (`components/KraftstoffPostfach.jsx:25`) | Un Tankbeleg eingereicht le lundi à 00:30 à Berlin s'affiche au dimanche et tombe dans la KW précédente | `tag` comme `instantTag` : un instant avec heure passe par `berlinTag`, un jour seul reste tel quel (c'est aussi le `tag` de `gemeinsam/postfachLogik.js:26`) |
| 2 | `src/modules/kraftstoff/doppelbeleg.js:180` | Kraftstoff | `clean(o.createdAt).slice(0, 10)` (repli quand le ticket n'a pas de date lue) | `tagKurz` → texte du signal de doublon « Doppel: 28.11, 62,40 € » (l.202, 213) | Le dépôt de l'autre Beleg fait à 00:30 est nommé « du 28.11 » au lieu du 29.11. Le même fichier lit pourtant le jour de Berlin dans `datumDe` (l.304) | `berlinTag(o.createdAt)` |
| 3 | `src/modules/kraftstoff/components/BelegStellvertretend.jsx:81` | Kraftstoff | `String(k.transaktion.gesendetAm \|\| k.transaktion.createdAt).slice(0, 10)` | Libellé de l'option de transaction (« Nr · AAAA-MM-JJ · € ») dans le formulaire de Beleg stellvertretend | Une transaction envoyée à 00:30 porte la date de la veille, alors que le contrôle client (`belegStellvertretend.js:73`, `instantTag`) **et la porte serveur 901700** (commentaire l.37-40) comparent le jour de Berlin. La personne voit un jour, la règle en juge un autre | `berlinTag(…)` (ou `berlinDatum` pour un affichage allemand) |
| 4 | `src/modules/kraftstoff/components/KraftstoffDossier.jsx:46` | Kraftstoff | `String(z.eingefrorenAm).slice(0, 10)` ; `eingefrorenAm` = `new Date().toISOString()` (`repository.js:3876`) | Affiche « 🔒 archiviert · JJ.MM.AAAA » | Une semaine se clôt au plus tôt le lundi à 00:00. Archivée le lundi à 00:30, elle affiche le dimanche comme date d'archivage | `berlinDatum(z.eingefrorenAm)` ou `berlinTag(…).split("-").reverse().join(".")` |
| 5 | `src/lib/smart/verbunden.js:482`, `:506`, `:846`, `:1019` | Smart (transversal) | `txt(welt.jetzt).slice(0, 10)` ; `welt.jetzt` = `new Date().toISOString()` (`legacy/App.jsx:4525` `menueWeltBau` ; `modules/ln/components/LnwTab.jsx:152`) | Jour de référence pour `belegungAm` (logement de la personne, l.482), `fahrzeugFuerMitarbeiterAm` (véhicule de la personne, l.506), logements du chantier (l.846), `mitarbeiterFuerFahrzeugAm` (conducteur du véhicule, l.1019) | Entre minuit et 1 h (2 h l'été), le panneau « verbunden » montre l'affectation de la veille : le logement ou le véhicule d'hier, celui qui a changé ce jour-là | `berlinTag(welt.jetzt)` (un seul `const tag` en tête suffit) |
| 6 | `src/lib/audit/kennzahlen.js:159` | Audit / QM | `const heute = jetztIso.slice(0, 10)` ; `jetztIso = jetzt \|\| new Date().toISOString()` (l.133) | Compte « Rückgaben, Pflichten und Kontrollen in Verzug » : `faellig < heute` | Pendant 1 à 2 h après minuit, ce qui était dû hier n'est pas encore compté en retard. La mesure figée (`erstelltAm`) peut sortir sous-évaluée | `const heute = berlinTag(jetztIso)` |
| 7 | `src/modules/assistent/vorwarnen.js:151` | Assistent | `zeit.slice(0, 10)` ; `zeit = jetzt \|\| new Date().toISOString()` (l.116) | Filtre `stichtag` de la phrase d'alerte « Rückstände » | Le lien d'alerte filtre sur la veille. Le défaut s'ajoute au n°6 (même appel l.147) | `berlinTag(zeit)` |
| 8 | `src/lib/audit/nichtkonformitaeten.js:590` | Audit / QM | `` `NK-${am.slice(0, 10).replace(/-/g, "")}-…` `` | Identifiant permanent de la Nichtkonformität | Une NK saisie à 00:30 le 29.11 reçoit l'id `NK-20261128-…`, alors que sa date affichée (`berlinTag(n.erfasstAm)`, l.441) dit 29.11. La donnée est permanente | `berlinTag(am).replace(/-/g, "")` |
| 9 | `src/data/repositories/auditMappe.js:189` | Audit / QM | `` `AM-${am.slice(0, 10).replace(/-/g, "")}-…` `` ; `am = jetzt \|\| new Date().toISOString()` (l.187) | Identifiant de la Mappe | Même défaut que le n°8. Le commentaire l.189 dit que **le serveur donne le numéro** quand l'interrupteur est EIN : à vérifier côté serveur (SQL non lu) | `berlinTag(am).replace(/-/g, "")` |
| 10 | `src/lib/aktionen.js:173` (helper `tag`), appliqué l.187-188 à `m.createdAt` | Aktionen / priorité (transversal) | `String(d).slice(0, 10)` sur `createdAt` | Âge « N Tage alt » et points de priorité, comparés à un `heute` déjà de Berlin (l.179-181) | Un élément créé à 00:30 compte un jour de plus : il atteint « 7 Tage alt » et son bonus de priorité un jour trop tôt | `berlinTag(m.createdAt)` pour l'âge (et garder `tag` pour `faelligAm`, qui est un jour) |
| 11 | `src/modules/antraege/timeline.js:450` et `:457` | Anträge | `String(heute instanceof Date ? heute.toISOString() : heute).slice(0, 10)` (heute = `new Date()` par défaut, seul appelant `SonstigeAntraegeBereich.jsx:518`) ; `String(a.updatedAt \|\| a.createdAt).slice(0, 10)` | Liste « liegengeblieben » (≥ 3 jours) et compte de jours | L'âge se compte en jours UTC. Un Antrag touché à 00:30 vieillit d'un jour de trop et entre dans la liste un jour trop tôt. Entre 0 h et 1-2 h, « heute » vaut la veille | `h = heute instanceof Date ? berlinTag(heute) : String(heute).slice(0, 10)` ; `seit = berlinTag(a.updatedAt \|\| a.createdAt)` |
| 12 | `src/modules/unterkunft/unterkunftPostfach.js:28` (helper `tag`), appliqué l.82 à `e.entschiedenAm \|\| e.ts` | Unterkunft | `String(x).slice(0, 10)` sur un instant | `datum` de l'entrée « Buchung offen ». `gemeinsam/postfachLogik.js` s'en sert pour trier (l.71) et grouper par mois (l.74) | Une décision prise le 1er du mois à 00:30 se range le mois précédent et sous le mauvais jour. `postfachLogik` lirait Berlin, mais il reçoit un jour déjà coupé | Passer l'instant brut (ou `berlinTag(e.entschiedenAm \|\| e.ts)`) |
| 13 | `src/modules/material/materialPostfach.js:25` (helper `tag`), appliqué l.37 à `r.createdAt` | Material | `String(x).slice(0, 10)` | `datum` de « Rückgabe prüfen » : tri (l.68) et affichage « 📅 JJ.MM.AA » (`components/MaterialPostfach.jsx:43`) | Une Rückgabe déposée à 00:30 s'affiche et se trie à la veille | `berlinTag(r.createdAt)` pour cette source |
| 14 | `src/modules/projektierung/dossier.js:411` | Projektierung | Valeur par défaut `datum = (zeit) => String(zeit).slice(0, 10)` appliquée à `dossier.geaendert`, `angelegt`, `spur[].zeit` et `pruefer.zeit` (instants) | Dates « Planer / Planprüfer » de `blattOptionen`. Le défaut sert à `ProjektierungBereich.jsx:597` (indication des champs de signature) et `:815` → `WeitereAbschnitt.jsx:54` → **PDF « weitere Seiten »** | Le PDF principal (`dossierPdf.js:124`, `DossierAblauf.jsx:256`) imprime le jour de Berlin au format allemand. Les pages « weitere » impriment le jour UTC au format ISO (« 2026-11-28 ») : deux dates différentes pour le même acte | Défaut `datum = (z) => (z ? berlinDatum(z) : "")`, comme les deux autres appelants |
| 15 | `src/modules/projektierung/rechenweg.js:180` | Projektierung | `String(e.zeit).slice(0, 10)` (instant de `blattWertSetzen`) | Texte « eingegeben von … am JJ.MM.AAAA » du Rechenweg | Une saisie faite à 00:30 porte la date de la veille | `berlinDatum(e.zeit)` |
| 16 | `src/modules/projektierung/components/AustauschAbschnitt.jsx:105` | Projektierung | `String(v.herkunft.erzeugt).slice(0, 10)` ; `erzeugt` = instant de l'export (`austausch.js:130`, `zeit: new Date().toISOString()` l.29) | Ligne « Herkunft » de l'aperçu d'import | Un export fait à 00:30 se présente comme daté de la veille | `berlinDatum(v.herkunft.erzeugt)` |
| 17 | `src/modules/statistik/components/WirtschaftCockpit.jsx:764` | Statistik | `String(v.ts).slice(0, 10)` | Affichage du Verlauf d'une décision (« → status AAAA-MM-JJ · von ») | Une étape faite à 00:30 s'affiche à la veille | `berlinTag(v.ts)` / `berlinDatum(v.ts)` |
| 18 | `src/modules/smart/components/Lage.jsx:139` | Smart | `anzeigeTag(String(e.seit).slice(0, 10))` ; `seit = e.zeit` (`assistent/handeln.js:187`), un instant | « Wartet auf dein Ja · seit JJ.MM.AAAA » | `anzeigeTag` sait lire un instant à Berlin. Coupé avant l'appel, il affiche la veille pour un brouillon noté à 00:30 | `anzeigeTag(e.seit)` (sans la coupe) |
| 19 | `src/modules/verwaltung/logic.js:161` | Verwaltung | `String(d.createdAt).slice(0, 10) < PRUEF_STICHTAG` (« 2026-08-04 ») | Bestandsschutz : une pièce d'avant le Stichtag compte comme « geprüft » | Une pièce créée le 04.08 entre 00:00 et 02:00 à Berlin (03.08 en UTC) passe pour Bestand et devient « geprüft » sans contrôle. La fenêtre est passée, mais le statut est recalculé à chaque lecture | `berlinTag(d.createdAt) < PRUEF_STICHTAG` |
| 20 | `src/legacy/App.jsx:17774` (`saveInfo`) | Profil (legacy) | `String(pGeb) > new Date().toISOString().slice(0, 10)` | Refus « Geburtstag liegt in der Zukunft » | Entre 0 h et 1-2 h, la date du jour est refusée comme anniversaire « futur » (impact presque nul) | `String(pGeb) > heuteIso()` |

Note : les lignes du tableau ne correspondent pas une à une aux lignes de code. Le n°5 couvre 4 lignes et le n°11 en couvre 2 : 20 lignes du tableau pour 24 lignes de code. La 24ᵉ est le helper de `c2Quellen` mis en B. Les identifiants AM du n°9 sont le seul cas où le code dit explicitement que le serveur produit lui aussi la valeur. Pour le n°3, le commentaire du code dit que le serveur compare le jour de Berlin.

### A — démo et données d'exemple seulement (sans effet sur la vraie base)

| fichier:ligne | module | expression | conséquence | remplacement |
|---|---|---|---|---|
| `src/modules/tagesbericht/uebergabe.js:149` | Tagesbericht (démo) | `heute: new Date().toISOString().slice(0, 10)` dans le faux `lesen()` | En démo, entre 0 h et 1-2 h, les Übergaben « d'aujourd'hui » sont lues sur la veille. La vraie réponse du rpc porte son propre `heute` (SQL non lu) | `heuteIso()` |
| `src/modules/tagesbericht/repository.js:438` | Tagesbericht (démo) | `args.p_gueltig_ab \|\| new Date().toISOString().slice(0, 10)` | En démo, un thème accepté la nuit est valable dès la veille | `heuteIso()` |
| `src/modules/tagesbericht/uebergabeQuittung.js:165` | Tagesbericht (démo) | `heute = () => new Date().toISOString().slice(0, 10)` | Même effet sur les quittances | `heuteIso` |
| `src/modules/tagesbericht/zielgespraechRepository.js:49` | Tagesbericht (démo) | `heuteDemo = () => new Date().toISOString().slice(0, 10)` | Même effet sur les Zielgespräche | `heuteIso` |
| `src/modules/maDesign2/seedPalette.stunden.js:78`, `:122`, `:127` | maDesign2 (palette d'exemple) | `` `${w.monday.slice(0, 10)}T18:00:00.000Z` `` ; `w.monday` = `toISOString()` d'un minuit **local** (l.52), donc « …-08T23:00:00Z » | Les LN d'exemple sont horodatés le **dimanche** au lieu du lundi | `berlinTag(w.monday)` |

## B — douteux (bref)

- `src/modules/kraftstoff/logic.js:2168` : `String(anfrageZeitpunkt(a)).slice(0, 10)` est un jour sauf en repli sur `createdAt` (schichtId illisible et pas de `schichtInfo.datum`). Il alimente `belegFehlt` à la l.1372 (`> heuteBerlin`). Cas rare ; même remplacement que `instantTag`.
- `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:285` et `MeineAnfragen.jsx:486` : attribut `data-datum` = jour UTC de `createdAt` pour une Besonderheit. Je n'ai trouvé aucun lecteur dans `src/` (ancre de test ou de recherche ?).
- `src/lib/c2Quellen.js:40` : `tag: text(a.createdAt).slice(0, 10)` pour les Tausch ouverts. Ce `tag` devient le jour du fait C2 (`entscheidungen.js:966`) et sert à la borne `vorStichtag` (l.1400, Stichtag passé du 01.11). L'affichage n'a pas été vérifié jusqu'à l'écran. A probable si ce jour s'affiche.
- `src/lib/befaehigungen.js:280` : repli `new Date().toISOString().slice(0, 10)` quand `heute` manque. Le seul appelant (`fuhrpark/repository.js:2045`) passe `heuteIso()` : sain en pratique.
- `src/hooks/useQmQuellen.js:15` : clé de memo = jour UTC de `jetzt`. Le recalcul d'« aujourd'hui » arriverait à 1 h ou 2 h au lieu de minuit. Je n'ai pas retrouvé la source de `jetzt`.
- `src/lib/export/brand.js:164` : `erstellt.slice(0, 10)` dans le nom du fichier « Gesamt ». Les appelants sont dans le domaine exclu et n'ont pas été suivis. Défaut si `erstellt` est un instant.
- `src/modules/diagnose/sammler.js:477` (`erzeugtAm`) et `:517` (`gesetzt_am`) : instants coupés pour un texte d'écran de diagnostic.
- `src/modules/koordination/components/GfAufgabenblick.jsx:49` : `String(t.frist).slice(0, 10)`. Sain si `frist` est un jour, ce que je n'ai pas confirmé.

## C — sain, compte par module

Colonnes : A = défauts production, D = démo ou exemple, B = douteux, C = extraction de jour saine (sur un jour, ou déjà via `berlinTag`, arithmétique UTC sur un jour, clé technique, commentaire), C-iso = `toISOString()` seul (écriture d'un instant).

| module | A | D | B | C | C-iso |
|---|---|---|---|---|---|
| modules/kraftstoff | 4 | 0 | 3 | 21 | 50 |
| components | 0 | 0 | 0 | 0 | 4 |
| data | 1 | 0 | 0 | 0 | 11 |
| diagnose (json) | 0 | 0 | 0 | 0 | 6 |
| hooks | 0 | 0 | 1 | 0 | 0 |
| legacy | 1 | 0 | 0 | 6 | 45 |
| lib (racine) | 1 | 0 | 2 | 49 | 66 |
| lib/assistent | 0 | 0 | 0 | 3 | 24 |
| lib/audit | 2 | 0 | 0 | 4 | 5 |
| lib/demo | 0 | 0 | 0 | 0 | 9 |
| lib/dokument | 0 | 0 | 0 | 13 | 33 |
| lib/export | 0 | 0 | 1 | 1 | 0 |
| lib/ketten | 0 | 0 | 0 | 3 | 6 |
| lib/pflichten | 0 | 0 | 0 | 4 | 0 |
| lib/smart | 4 | 0 | 0 | 11 | 12 |
| lib/zwilling | 0 | 0 | 0 | 11 | 1 |
| lib (autres : erfahrung, ki, planung, reparatur, tutorial, umzug, vorschau) | 0 | 0 | 0 | 5 | 7 |
| ma | 0 | 0 | 0 | 3 | 0 |
| modules/antraege | 2 | 0 | 0 | 6 | 8 |
| modules/assistent | 1 | 0 | 0 | 3 | 15 |
| modules/audit | 0 | 0 | 0 | 3 | 1 |
| modules/bestaetigung | 0 | 0 | 0 | 1 | 22 |
| modules/chat | 0 | 0 | 0 | 4 | 19 |
| modules/dateien | 0 | 0 | 0 | 2 | 19 |
| modules/datencenter | 0 | 0 | 0 | 6 | 8 |
| modules/diagnose | 0 | 0 | 2 | 0 | 5 |
| modules/dispoteam | 0 | 0 | 0 | 0 | 34 |
| modules/durchfuehrung | 0 | 0 | 0 | 7 | 4 |
| modules/einsatzsteuerung | 0 | 0 | 0 | 10 | 9 |
| modules/fahrgemeinschaft | 0 | 0 | 0 | 22 | 23 |
| modules/fuhrpark | 0 | 0 | 0 | 20 | 37 |
| modules/koordination | 0 | 0 | 1 | 8 | 22 |
| modules/ln | 0 | 0 | 0 | 7 | 62 |
| modules/ma | 0 | 0 | 0 | 0 | 13 |
| modules/maDesign2 | 0 | 3 | 0 | 0 | 10 |
| modules/material | 1 | 0 | 0 | 18 | 48 |
| modules/notifications | 0 | 0 | 0 | 12 | 24 |
| modules/projekte | 0 | 0 | 0 | 17 | 19 |
| modules/projektierung | 3 | 0 | 0 | 4 | 11 |
| modules/smart | 1 | 0 | 0 | 0 | 12 |
| modules/statistik | 1 | 0 | 0 | 23 | 20 |
| modules/tagesbericht | 0 | 4 | 0 | 23 | 36 |
| modules/unterkunft | 1 | 0 | 0 | 69 | 25 |
| modules/verwaltung | 1 | 0 | 0 | 13 | 70 |
| autres modules (abschluss, anforderungen, anschlaege, arbeitsunfall, bautagebuch, demo, dokumentation, gemeinsam, ma-design, ma-einreichen, ma-profil, maB3, maHeute, maTeamB1, maTeamB2, mitteilungen, notation, rechte, todo, verlauf, zeitMeldung) | 0 | 0 | 0 | 32 | 62 |
| supabase.js | 0 | 0 | 0 | 0 | 1 |
| **Total** | **24** | **7** | **10** | **435** | **902** |

Cas sains notables, pour mémoire :
- `lib/verlauf.js:88` et `:374` : la clé de tranche d'archive en jour UTC est voulue et documentée (l.1380-1400) ; le lecteur élargit d'un jour.
- `material/logic.js:2729` et `notifications/ereignisse.js:938` : clé `seitTag`, identique des deux côtés.
- `mitteilungen/warteschlange.js:81` : exporté pour les tests seulement.
- `chat/geburtstagFeier.js:23` et `tagesbericht/fristenRepository.js:54` : repli dans un `catch` de `Intl`.
- `LeitstandAnfragen.jsx:694-695` : `von` et `bis` sont des jours validés (`unterkunft/entscheidung.js:1149-1153`).

## Limites

- Je n'ai lu ni SQL, ni migrations, ni les fichiers du domaine exclu. Pour `brand.js:164` (Gesamt) et tout appel venant de ce domaine, la nature de la valeur n'est donc pas établie.
- Le motif cherché était la coupe à 10 caractères. Je n'ai pas relevé de façon systématique :
  - les coupes au **mois** (`slice(0, 7)`) sur un instant ;
  - les `toLocaleDateString("sv-SE")` sans `timeZone` ;
  - les `isoDay(new Date(instant))`, qui lisent le fuseau de la **machine** (`dokumentation/logic.js:116`, `smart/beifahrerPlan.js:174`, `anschlaege/logic.js:655`, `smart/qmQuellen.js:27`). Ils sont justes dans un navigateur à Berlin, faux sous un autre fuseau (CI, appareil à l'étranger). C'est une autre famille de défaut.
- Une coupe faite sur une autre ligne que le `String(instant)` (chaîne d'appels coupée par un retour à la ligne) peut avoir échappé au grep, sauf quand la ligne de la coupe contient elle-même `toISOString`.
- Pour plusieurs helpers génériques (`tag`, `iso`, `tagVon`), j'ai vérifié les appels les plus parlants (champs `createdAt`, `ts`, `am`, `zeit`, `seit`, `jetzt`, `heute`), pas chaque appel. Certains « C » qui reposent sur un champ nommé `datum`, `von` ou `bis` supposent que ce champ est bien un jour.
- Les conséquences sont déduites de la lecture du code, sans exécution ni test.
