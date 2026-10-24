# DROITS-ATTENDUS — le Soll des 80 contrôles profil × salarié

Écrit par **S3** (ligne « droits », `sim5/mesure-s3`), 21.10.2026, conformément
à `PERIMETRES-SIM5.md` § « première tâche de chacun ». Source : le CODE
(`src/lib/roles.js`, les droits serveur sous `supabase/migrations/`) et
`docs/ANFORDERUNGEN-WORTLAUT.md`.

**Mis à jour le 21.10 en fin d'après-midi : la relecture sur le staging a eu
lieu.** Les sections 1 à 5 restent le Soll lu dans le code ; **la section 6
porte ce qui a été VU à l'écran du staging**, en lecture seule, sous les trois
comptes de S3 — y compris la réponse à la question qui était restée ouverte le
matin (quelles surcharges `app:stammdaten → schreibrechte` sont réellement
réglées sur ce monde : § 6.1). Niveau de preuve `BROWSER_STAGING`, fichiers
sous `RUN/evidence/S3-*`.

Ce document ne tranche aucune règle d'argent ou de droit : il **lit** ce que
le code et le Wortlaut disent déjà, avec `fichier:ligne`. Toute contradiction
que j'ai trouvée est rendue en `SOLL_TO_DECIDE`, jamais résolue de mon propre
chef.

---

## 0. Comment lire ce document

Josan empile **quatre couches** de droits, et les 80 contrôles vivent à cheval
sur les quatre. Un contrôle qui ne regarde que l'écran (couche 1) peut
« PASSER » alors que la couche 3 (réseau) laisse passer une écriture ou une
lecture que personne n'a demandée à l'écran — et réciproquement, la couche 3
peut refuser plus FINEMENT que l'écran ne le montre. Je les nomme ainsi tout
au long du document :

1. **MENU (écran, lecture)** — `DISPO_ALLOW` (`src/lib/roles.js:198-551`) :
   quels écrans (`view`) un profil peut OUVRIR. `istProfil`/`ansichtenVon`
   (`roles.js:564,570`) et `go()` (légcy `App.jsx`) filtrent dessus. **Ce n'est
   pas une frontière** — c'est un inventaire d'écran, démontré faux comme
   garde par le TEST 2 du 13.08 (cf. couche 3).
2. **PORTE (écran, écriture)** — `SCHREIB_BEREICHE` (`roles.js:1095-1752`),
   jugée par `darfSchreiben(bereich, drole, overrides)` (`roles.js:1847`) via
   `torwache.js` devant chaque magasin. **Client-side**, réglable par la
   Direction (Stammdaten → Schreibrechte), mais **inopérante par un autre
   chemin que l'écran** (réseau direct, rejeu) — sauf là où la couche 3 la
   recopie.
3. **RÉSEAU (serveur, RLS)** — deux mécanismes distincts, et c'est le piège
   le plus payé de cette maison :
   - des **permissions nommées** (`role_permissions` + `authorize()`,
     `supabase/migrations/20260717000002_tables_kern.sql:28-66`), posées une
     à une, domaine par domaine, à mesure qu'un défaut était trouvé ;
   - une **matrice générale d'écriture** (`app_state_schreibmatrix` +
     `app_state_bereich_standard`, posée par
     `20261016090000_bugs947_001_app_state_rechte_serverseitig.sql`) qui
     recopie `SCHREIB_BEREICHE` au niveau de la base, mais **seulement pour
     33 domaines et 65 clés** du KV `app_state` — pas pour tout.
   - Pour tout le reste — toute clé que ni l'une ni l'autre ne nomme — le
     prédicat retombe sur `else true` : **lisible et/ou écrivable par
     N'IMPORTE QUEL COMPTE CONNECTÉ**, quel que soit son profil. C'est la
     clause « PUBLIC » du § 1 ci-dessous.
4. **TABLE DÉDIÉE (serveur, RLS par table)** — les domaines sortis du blob KV
   vers leur propre table (`projekte`, `nachtraege`, `statistik_*`,
   `dokumentationen`, `berichte`, `ziele`, `monatsabschluesse`, `bareme`,
   `zeitbefunde`, …) : RLS normale, par `authorize('<permission>')`, posée
   table par table dans les migrations de septembre (`2026091*`). **C'est la
   couche la plus sûre** : elle ne connaît ni « else true » ni la clé brute,
   elle juge la ligne avec sa propre permission.

**Conséquence pour les 80 contrôles** : « l'accès interdit est refusé sans
mutation » (consigne CONSIGNES-SIM5 § générique) doit se lire À LA COUCHE QUI
COMPTE pour l'acte testé. Pour un acte sur une table dédiée (couche 4) ou sur
une clé armée de permission nommée (couche 3a), un refus réseau est
observable et attendu. Pour un acte sur une clé qui ne retombe que sur la
matrice générale (couche 3b) ou, pire, sur le « else true » (aucune couche 3),
**le seul refus observable aujourd'hui est celui de l'ÉCRAN** — et je dois le
dire ainsi dans `ist`, jamais prétendre une garde réseau qui n'existe pas.

---

## 1. Les deux pièges déjà payés (nommés par RUN.md/CONSIGNES), vérifiés dans le code d'aujourd'hui

### 1.1 Le piège « PUBLIC » — retirer un rôle nommé ne ferme rien venu d'ailleurs

`app_state_lesbar` et `app_state_schreibbar` (fonctions SQL, dernière
définition `20261016091000_...sql:111-131` pour la lecture et
`20261016090000_...sql:665-684` pour l'écriture) sont des **CASE** : chaque
branche nommée (paie, personnel, taux, coûts de personnel, clés sensibles
armées) est testée en premier, et **seule la dernière branche, `else`, ferme
la liste**. Cette branche vaut aujourd'hui :

- en lecture : `true` — tout compte **authentifié** (pas forcément le bon
  profil) lit la clé ;
- en écriture : `app_state_lesbar(p_key)` d'abord (si la clé est hors de la
  matrice `app_state_schreibmatrix`), donc potentiellement le même `true`.

**Ce que cela veut dire pour un correcteur (Opus) qui « retire un droit »** :
retirer `'kraftstoff'` de `role_permissions` pour une permission, ou retirer
`kraftstoff` de la liste standard d'un domaine `SCHREIB_BEREICHE`, ne ferme
**que ce que cette permission ou ce domaine gouvernait**. Si la clé réelle que
l'écran lit ou écrit n'est couverte NI par une permission nommée NI par
`app_state_schreibmatrix`, le retrait ne change RIEN au réseau — seul l'écran
cesse de proposer le bouton. Un test qui vérifierait uniquement « le bouton a
disparu » **ne prouve pas X02/X03** : il faut taper la porte réseau
directement (ou observer qu'aucune autre voie n'écrit la clé) pour conclure.

**État mesuré, au 21.10.2026, des clés déjà nommées contre le `else true`** —
cf. `20261009150000_lohnkosten_ohne_die_ganze_paie.sql` (lecture) et
`20261016090000_...sql` (écriture, 33 domaines / 65 clés) :
- fermées (permission nommée) : `state:lohn*` (sauf les deux ci-dessous),
  `state:lohnsaetze` (`lohnsatz.select`), `state:lohnkosten` (`lohn.select`
  OU `personalkosten.select`), `state:personalakte` (`personal.select`,
  **désarmé**, voir § 1.3).
- fermées (matrice générale, 33 domaines) : voir le tableau
  `app_state_bereich_standard` (`20261016090000_...sql:221-392`) — couvre
  entre autres `plan`, `kraftstoff`, `kosten`, `projekte`, `dateien`,
  `dokumentation`, `tankbeleg_zuordnung`, `unterkunft`, `fahrgemeinschaft`.
- **restent sur `else true`, nommément** (`20261016090000_...sql:34-39,
  100-115`) : les 7 clés historiques de `src/legacy/App.jsx`
  (`state:anwesen`, `state:brett`, `state:brettack`, `state:wa`,
  `state:conf`, `state:conf2`, `state:hinweise`, plus `state:durchfuehrung`
  qui N'EST gardée QUE pour la clé de paie `durchfuehrung`-lohn, pas pour le
  domaine lu ici) et 15 clés nommées (dont `state:dokumente`,
  `state:fuhrpark`, `state:material`, `state:unterkunft` pour certains
  gestes, `state:notation`, `state:chatindex`, `state:koordination`…) — déjà
  **inventoriées** dans `docs/AUTOPILOT/BUGS-947/RAPPORT-L15.md`. **Ce ne
  sont PAS des écarts à redécouvrir** : un contrôle qui tombe sur l'une de
  ces clés et constate une écriture réseau non gardée doit citer ce rapport,
  pas ouvrir un nouvel `ABW`.

### 1.2 Le piège du zéro muet — `rateFor` et la marge fausse (CORRIGÉ, à surveiller en non-régression)

Historique exact, lu dans `supabase/migrations/20260913160000_...sql` : le
13.09.2026, le même jour, le même monde, l'écran « Rentabilität je Baustelle »
rendait `Lohn 88 131,80 €` au master et `Lohn 0,00 €` au statistiker, parce que
`rateFor` (`src/lib/lohn.js:994`) ouvre sur
`const l=sd.loehne?.[maId]; if(!l) return 0;` — **sans distinguer** « ce
salarié n'a pas de barème » de « je n'ai pas reçu `loehne` parce que mon
profil n'a pas le droit de la lire ». Le `?.` avale l'absence sans un mot : un
**zéro calculé** remplaçait un **refus de lire**, et la marge affichée au
statistiker était fausse des deux tiers (30,89 % de marge réelle contre 77 %
lus).

**Correction posée, en deux temps** : `lohn.select` donné au statistiker et au
projektmanager le 13.09, puis **resserré** le 09.10
(`20261009150000_lohnkosten_ohne_die_ganze_paie.sql`) en `personalkosten.select`
— une permission étroite qui n'ouvre QUE `state:lohnkosten` (des sommes par
chantier et par période, « jamais un nom, jamais un taux, jamais une heure,
jamais un homme »), parce que `lohn.select` ouvrait aussi les bulletins et le
Büro par la même porte (« ce que l'écran cache, le réseau le cache aussi »,
doctrine Q15). **État actuel (confirmé par le code)** : `statistiker` et
`projektmanager` lisent `state:lohnkosten` (coût du travail PAR CHANTIER,
agrégé) et ne lisent NI `state:lohn` NI `state:lohnsaetze` (les barèmes, qui
restent à `administrator`, `geschaeftsfuehrung`, `lohn`).

**Ce que je dois mesurer, précisément, aux contrôles `DEP-statistiker-M0x` et
`DEP-projektmanager-M0x` qui touchent Rentabilität/Kosten-Zuordnung** :
1. que la marge affichée à ces deux profils soit la VRAIE marge (coût du
   travail ≠ 0) — la régression du 13.09, si elle revenait, se verrait là ;
2. qu'aucun des deux ne puisse, par aucun écran, faire apparaître un taux
   horaire individuel ou un nom relié à un montant de paie — si un écran y
   parvient, c'est un écart `bloquant: true` (fuite d'une donnée protégée) ;
3. que l'ABSENCE de `lohn`/`lohnauto`/`lohnsaetze` dans leur menu
   (`DISPO_ALLOW`, § 3) soit lue comme **absence voulue**, jamais comme un
   refus à documenter : ces deux profils n'ont **jamais eu** ces vues, ce
   n'est pas un retrait à contre-épreuve.

### 1.3 Les clés sensibles encore désarmées — `app:stammdaten` et `state:finanzen`

**Fait central pour TOUS les 16 profils**, posé par
`20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql`, et
**vrai au 21.10.2026** (vérifié dans le SQL : `scharf` vaut `false` pour les
deux lignes de `app_state_lesematrix`, lignes 76-82) :

- `app:stammdaten` — qui porte À LA FOIS la fiche personnelle de chaque
  salarié (`pin`, `tel`, `notfall*`) ET la configuration de la maison
  (`funktionen`, `schreibrechte`, `kunden`, `preis`) — est lisible
  **intégralement, par tout compte connecté, par la porte REST**, quel que
  soit son profil. La migration le dit : « la RLS juge la LIGNE, pas le
  champ » ; fermer la clé casserait `schreibrechte` pour tout le monde en même
  temps que `pin`. La correction réelle (scinder la clé) est **hors de mon
  périmètre** (routée à la coordination, `RAPPORT-L15.md`).
- `state:finanzen` (recettes saisies à la main) est dans le même état,
  « désarmée en attendant la mesure des quatre écrans qui la lisent ».

**Conséquence directe pour les 80 contrôles et pour X02** : un contrôle qui
vérifierait « mon profil (p. ex. kraftstoff) ne peut PAS lire le PIN ou le
téléphone d'Alice Muster par le réseau » **échouera aujourd'hui pour les 16
profils sans exception**, y compris master. **Ce n'est pas un écart neuf** —
c'est l'état exprès, documenté, « désarmé par mesure de prudence », en
attente de la scission de la clé. Je ne dois ni le déclarer `FAILED` comme
une découverte, ni le taire : je le constate à l'écran UNIQUEMENT (couche 1 —
est-ce que l'ÉCRAN du mauvais profil montre le PIN/tel d'un salarié ? — c'est
elle, et seulement elle, la garde qui existe aujourd'hui), je cite cette
migration et `RAPPORT-L15.md`, et je n'ouvre pas de ticket réseau pour ce
point précis sauf si l'ÉCRAN lui-même le montre (ce qui serait un vrai écart,
cette fois `bloquant: true`, parce qu'alors MÊME la couche 1 aurait cédé).

> **Mesuré le 21.10 (§ 6.4), et c'est maintenant un fait et non une lecture de
> migration** : `app:stammdaten` est servie ENTIÈRE — 32 721 octets, 120 fiches
> de personnel — à `projektmanager`, `statistiker` ET `kraftstoff` par la porte
> REST ; `state:finanzen` et `state:verwaltung` de même. Aucun ÉCRAN de ces
> trois profils ne les montre : la couche 1 tient. Le trou est donc exactement
> là où la migration le dit, ni plus, ni moins.

---

## 2. Qui peut changer un droit, et ce qui reste indécochable (nuance pour X03)

`DARF_RECHTE_AENDERN = ["master","chefin","teamleiter"]` (`roles.js:1754`),
via l'écran Stammdaten → Schreibrechte. Deux garde-fous, et un **seul** est
une garantie dure :

- **`master` ne peut JAMAIS être retiré de la liste effective d'un domaine** :
  `schreibRollen` (`roles.js:1798-1844`) le réinjecte à la fin, ligne 1843,
  **quelle que soit la surcharge stockée**. C'est une garantie de CALCUL, pas
  seulement de saisie.
- **`chefin`/`teamleiter` (là où le standard les porte déjà) ne peuvent pas
  être retirés PAR L'ÉCRAN DE SAISIE** (`schreibRechteFehler`,
  `roles.js:1888-1897`, via `unentziehbar`, `roles.js:1882-1886`) — **mais
  cette garantie est SEULEMENT à l'entrée**. Si une surcharge qui les exclut
  existe déjà dans le magasin (héritée, ou écrite hors de l'écran validé),
  `schreibRollen` l'applique **telle quelle** : le commentaire du code
  (`roles.js:1815-1843`, « BUGS-947 · S078-6 ») l'assume explicitement comme
  un choix à deux étages, pas un oubli.

**Pour X03 (LIVE RIGHT REMOVED) sur mes trois profils** : aucun des trois
(`projektmanager`, `statistiker`, `kraftstoff`) n'appartient à
`DARF_RECHTE_AENDERN`, donc AUCUN domaine où l'un des trois figure n'est
« indécochable » pour lui — un retrait à l'écran Stammdaten doit toujours
fonctionner pour eux, et c'est le terrain correct pour X03. Candidats déjà
identifiés dans `SCHREIB_BEREICHE` (`roles.js`) :
- `kraftstoff` → domaine `kraftstoff` (`roles.js:1255`, écran Kraftstoff) ou
  `tankbeleg_zuordnung` (`roles.js:1304`) ;
- `statistiker` → domaine `kosten` (`roles.js:1374`, Kosten-Zuordnung) ou
  `entscheidung_vorschlag` (`roles.js:1403`) ;
- `projektmanager` → domaine `nachtrag` (`roles.js:1139`, table dédiée
  `nachtraege`, RLS par `nachtrag.write` —
  `20260912220000_...sql:1117-1120,1240-1259` — **couche 4**, le terrain le
  plus propre pour X03 puisque le refus y est un vrai refus PostgREST, pas un
  simple repli `else true`).

---

## 3. Les seize profils — ce qu'ils doivent pouvoir, ce qu'ils ne doivent pas

Pour chaque profil : les VUES (couche 1, `DISPO_ALLOW`), les DOMAINES
D'ÉCRITURE où il figure (couche 2, `SCHREIB_BEREICHE`), ce que le réseau
confirme ou pas (couches 3/4), et les exclusions nommément décidées (pour ne
jamais les confondre avec un refus à corriger).

### 3.1 — 3.3 Mes trois profils (mesurés à l'écran par S3)

#### `projektmanager` — Projektmanager 📐 (mes comptes : `p-rolle-projektmanager`)

- **Vue d'atterrissage** : `projekte` (`roles.js:359`, en tête de liste —
  `allow[0]`, cf. `startAnsicht`, `roles.js:650`).
- **Menu complet** (`DISPO_ALLOW.projektmanager`, `roles.js:359`) :
  `projekte`, puis `STATS_BASE` (`plan` LECTURE SEULE, `quartal`, `bilanz`,
  `monat`, `postfach`, `datencenter`, `dokumentation`, `abweichungen`,
  `assistent`), `rentab`, `msgs`, `todos`, `konto`, `showroom`.
  **DOIT POUVOIR** : voir les projets (Kunde/Projekt-Nr/A-Nummer), le budget
  et le Soll/Ist par KW/mois/année, Soll clause `[→ (108)]`
  (`docs/ANFORDERUNGEN-WORTLAUT.md:1552-1572`) ; détecter et déposer un
  Nachtrag ; voir la Rentabilität (coût du travail agrégé par chantier
  seulement, § 1.2).
  **NE DOIT PAS** : voir un barème individuel ni une fiche de paie
  (`lohn`, `lohnauto`, `lohnmonat`, `loehne`, `lohnsaetze` — absents de sa
  vue et de ses permissions serveur) ; voir `stamm`, `diagnose` (réservés) ;
  **trancher** un Nachtrag (`nachtrag_entscheiden`, `roles.js:1140`, master +
  chefin seuls) — il **dépose**, il ne décide pas (`nachtrag.write` sans
  `nachtrag.entscheiden`, migration citée § 2) ; écrire la Kosten-Zuordnung
  (`kosten`, `roles.js:1374`, absent) ; écrire sur le plan au-delà de la
  colonne qui lui serait propre (il n'en a pas — `plan` est lecture seule pour
  lui, `DISPO_PLAN_SCHREIBT`, `roles.js:922`, ne le nomme pas) ; écrire à un
  salarié en privé (`CHAT_ABTEILUNGEN`, `src/modules/chat/logic.js:543-554`,
  l'EXCLUT nommément — clause 203, `docs/ANFORDERUNGEN-WORTLAUT.md:4584-4597` :
  « statistiker, teamleiter, projektmanager n'ont pas de lien direct avec les
  Mitarbeiter ») — seul le fil « Abteilung » générique (`msgs`) lui reste.
- **Bilanz** : socle seul, SANS le bloc 04 (argent) —
  `BILANZ_SECS.projektmanager = [...BILANZ_SOCKEL]` (`roles.js:990`, sans
  `"04"`).
- **Permissions serveur confirmées** (`role_permissions`, consolidées) :
  `plan.select`, `mitarbeiter.select`, `rentabilitaet.select`
  (`20260903090000_q13...sql:109-113`), `projekte.select`, `projekte.write`,
  `nachtrag.write`, `katalog.write`, `dokumentation.write`,
  `dokumentation.select` (`20260912220000_...sql:1113-1143`),
  `personalkosten.select` (`20261009150000_...sql:40-41` — PAS `lohn.select`,
  retiré le même jour). **Absence confirmée** : `lohnsatz.select`,
  `personal.select`, `lohn.select`.
- **Écriture (couche 2/4)** : `nachtrag` (`roles.js:1139`), `anschlaege`
  (`roles.js:1372-1373`, Schwarzes Brett — S92, Lena publie un Anschlag),
  `dokumentation` (`roles.js:1504-1507`), `akte`, `dokument-senden`,
  `nichtkonformitaet_melden`, `nachrichten`, `koordination`, `meldungen`,
  `lesequittung` (ces six, `ALLE_PROFILE`).

#### `statistiker` — Statistiker 📊 (mes comptes : `p-rolle-statistiker`)

- **Menu** (`DISPO_ALLOW.statistiker`, `roles.js:298`) : `STATS_BASE`,
  `rentab`, `statzuord`, `statkosten`, `defizit`, `projekte`, `finanzen`,
  `msgs`, `todos`, `konto`, `showroom`.
  **DOIT POUVOIR** : consolider TOUS les coûts qui remontent
  (Lohn/Kraftstoff/Material/kosten_positionen) avec proposition de
  Zuordnung ; calculer la rentabilité par chantier (y compris le coût du
  travail, § 1.2) ; analyser les chantiers déficitaires ; lire la Rechnung et
  en accepter/modifier le Leistungszeitraum vorschlagé
  (`docs/ANFORDERUNGEN-WORTLAUT.md:173`) ; **proposer** une Entscheidung,
  **corriger sa propre proposition** tant qu'elle est au statut
  « Vorgeschlagen » (`entscheidung_vorschlag`, `roles.js:1403-1404`).
  **NE DOIT PAS** : **trancher** une Entscheidung (`statusSetzen`,
  `wirkungErfassen`, la commande `entscheidungUmsetzen` restent sous
  `entscheidung`, `roles.js:1375`, dont il est absent) ; voir un barème ou une
  fiche de paie individuelle (mêmes exclusions que `projektmanager`,
  § 1.2) ; écrire à un salarié en privé (clause 203, même exclusion que
  `projektmanager`, `src/modules/chat/logic.js:538`).
- **Bilanz** : **les NEUF blocs, bloc 04 (argent) COMPRIS** —
  `BILANZ_SECS.statistiker = ["01".."09"]` (`roles.js:970`) — seul profil
  hors master/chefin/teamleiter à voir ce bloc à la Bilanz, cohérent avec son
  métier de consolidation des coûts.
- **Permissions serveur confirmées** : `plan.select`, `mitarbeiter.select`,
  `material.select`, `kraftstoff.select`, `fuhrpark.select`, `ln.select`,
  `schulungen.select`, `kosten.select`, `kosten.write`, `kosten.zuordnen`,
  `rentabilitaet.select`, `chat.archiv.select`
  (`20260718990000_seed_config.sql`), `unterkunft.select`,
  `fahrgemeinschaft.select` (`20260912190000_...sql`),
  `durchfuehrung.select` (`20260912150000_...sql`), `psa.select`
  (`20260912210000_...sql`), `projekte.select`, `statistik.select`,
  `statistik.write`, `dokumentation.write`, `dokumentation.select`,
  `abschluss.select` (`20260912220000_...sql`), `zeitbefund.select`
  (`20260929011000_...sql`), `personalkosten.select`
  (`20261009150000_...sql`). **Absence confirmée** : `lohnsatz.select`,
  `personal.select`, `lohn.select` (retiré le 09.10).
- **Écriture (couche 2/4)** : `kosten` (`roles.js:1374`, Kosten-Zuordnung —
  SEUL profil métier avec master/chefin), `entscheidung_vorschlag`
  (`roles.js:1403-1404`), `projekte` (`roles.js:1574-1575`), `dokumentation`,
  `akte`, `dokument-senden`, `nichtkonformitaet_melden`, `nachrichten`,
  `koordination`, `meldungen`, `lesequittung`.

#### `kraftstoff` — Kraftstoff ⛽ (mes comptes : `p-rolle-kraftstoff`)

- **Menu** (`DISPO_ALLOW.kraftstoff`, `roles.js:321`) : les onze écrans `fz*`
  **EN LECTURE SEULE** (`fzliste`, `fzzuord`, `fzprotokoll`, `fzpostfach`,
  `fzfuehrerschein`, `fzadac`, `fzwartung`, `fzereignis`, `fzfahrten`,
  `fzversicherung`, `fzkosten` — Wortlaut, décision ② citée `roles.js:304-320`
  : « le kraftstoff manager doit avoir COMPLÈTEMENT ACCÈS au Fuhrpark EN MODE
  LESEN UNIQUEMENT »), `STATS_BASE`, `fuel` (SON domaine, en écriture),
  `msgs`, `todos`, `konto`, `showroom`.
  **DOIT POUVOIR** : gérer les demandes de carburant, les paiements
  consignés, les reçus, les soldes et affectations par personne (contrat du
  profil, `02-SOLL-144-ETAPES.json`) ; **poser** une Zuordnung de Tankbeleg à
  un chantier (`tankbeleg_zuordnung`, `roles.js:1255-1304`, décision du
  24.09 : « ouvrir la porte, pas retirer les boutons ») ; écrire à un
  salarié en DIRECT (seul profil de mes trois à l'avoir —
  `CHAT_ABTEILUNGEN`, `src/modules/chat/logic.js:546`, fil
  `a_kraftstoff_<nom>`).
  **NE DOIT PAS** : écrire sur le Fuhrpark (véhicules, TÜV, affectation —
  `fuhrpark`, `roles.js:1071`, master/chefin/fuhrpark seuls ; voir ≠
  modifier) ; écrire sur Material (`MATERIAL_SCHREIBT`, `roles.js:930`,
  absent) ; traiter TOUTE la famille LN (accepter, refuser, reprendre un
  Nachweis — `ln`, `roles.js:1159`, absent) — **seulement** poser/défaire une
  Zuordnung Tankbeleg↔chantier, pas le reste ; écrire au Schwarzes Brett
  (`anschlaege`, `roles.js:1372-1373`, absent de la liste) — décision
  nommée, « la Geschäftsführung peut l'ajouter d'un clic », pas un oubli à
  corriger.
- **Bilanz** : socle + bloc 04 (argent) — `BILANZ_SECS.kraftstoff =
  [...BILANZ_SOCKEL,"04"]` (`roles.js:985`) — cohérent, c'est SON métier.
- **Permissions serveur confirmées** : `material.select`,
  `kraftstoff.select`, `kraftstoff.bearbeiten`, `fuhrpark.select`,
  `dateien.select`, `mitarbeiter.select`, `plan.select`, `plan.write`
  (`20260718990000_seed_config.sql:42` — **à vérifier à l'écran** : la vue
  `plan` de Kraftstoff n'affiche QUE la colonne « mit Auto », donc ce
  `plan.write` serveur doit rester borné par la couche 1 ; si un autre champ
  du plan s'avère écrivable par ce chemin pour kraftstoff, c'est un écart),
  `dateien.write` (`20260912200000_...sql`), `mitteilungen.select/write`,
  `interne_post.write` (`20260912200000_...sql`), `dokumentation.write`,
  `dokumentation.select` (`20260912220000_...sql`). **Absence confirmée** :
  `lohn.select`, `lohnsatz.select`, `personal.select`, `rentabilitaet.select`,
  `kosten.*`.
  **Point à vérifier, pas déjà tranché (`SOLL_TO_DECIDE` potentiel, faible
  gravité)** : `material.select` est accordé côté serveur
  (`20260718990000_seed_config.sql:135`) alors que `material` n'apparaît pas
  dans `DISPO_ALLOW.kraftstoff` (pas d'écran Material pour ce profil). Soit
  cette permission sert ailleurs (ex. croisement dans l'écran Kraftstoff pour
  nommer un article), soit c'est un résidu. Je le note, je ne le corrige pas
  (hors périmètre S3), je le mesure si un contrôle le traverse.
- **Écriture (couche 2/4)** : `kraftstoff` (`roles.js:1255`, master/chefin/
  kraftstoff), `tankbeleg_zuordnung` (`roles.js:1304`, master/chefin/lnb/
  kraftstoff), `dateien` (`roles.js:1338-1339`), `dokumentation`, `akte`,
  `dokument-senden`, `nichtkonformitaet_melden`, `nachrichten`,
  `koordination`, `meldungen`, `lesequittung`.

### 3.4 Les treize autres profils (lecture code, pour que les sept correcteurs s'en servent)

#### `master` — Administrator 👑
Tous les droits de MENU (`DISPO_ALLOW.master`, `roles.js:222`, la liste la
plus longue, `entscheidungen` et `diagnose` **exclusifs** à lui avec `chefin`
pour le premier). `istAdmin("master")===true` (`roles.js:832-833`). Seul
profil jamais retirable d'un domaine d'écriture (§ 2). **NE DOIT PAS** se
substituer aux preuves des autres métiers (contrat du profil,
`02-SOLL...json`, champ `contract`) — une mesure faite « en Administrator »
pour un acte propre à un autre métier n'est pas une preuve valable pour ce
métier.

#### `chefin` — Geschäftsführung 💼
Même ensemble que master moins `diagnose` (`DISPO_ALLOW.chefin`,
`roles.js:223`). `istAdmin("chefin")===true`. Dans
`DARF_RECHTE_AENDERN` (règle les droits d'écriture) et dans
`CHAT_ALLES_LESER` (lit tout courrier adressé à une Abteilung,
`src/modules/chat/logic.js:559`).

#### `teamleiter` — Teamleiter 🎯
`DISPO_ALLOW.teamleiter`, `roles.js:269` : coordination, tâches, objectifs,
`stamm` (règle les droits — depuis le 04.09, ronde 7), `rentab` +
`entscheidung` (umsetzen — « il peut trancher »). **NE DOIT PAS** : changer
les règles d'écriture au-delà de `stamm`/`DARF_RECHTE_AENDERN` à sa manière
propre (il est dans la liste, pas seul) ; décider une Kosten-Zuordnung
(`kosten`, absent). Dans `DARF_RECHTE_AENDERN` ET dans `unentziehbar()` pour
une dizaine de domaines (`ln_anforderung`, `dateien`, `verlauf`, `berichte_lesen`,
`dokumentation`, …) : retirer son droit sur CES domaines par l'écran de
saisie est **refusé** (§ 2) — un contrôle `DEP-teamleiter-Mxx` qui prétendrait
le lui retirer doit donc utiliser un domaine où il n'est pas protégé.

#### `einsatzleiter` — Einsatzleitung 🧭
`DISPO_ALLOW.einsatzleiter`, `roles.js:279` : planning (écriture,
`DISPO_PLAN_SCHREIBT`, `roles.js:922`), Material (écriture,
`MATERIAL_SCHREIBT`, `roles.js:930`), Fuhrpark (lecture), Unterkunft +
Fahrgemeinschaft (satellites, décision du 08.08), `lohnauto` en **lecture
seule** (suivi Büro/Baustelle, PAS les barèmes — `lohnsatz.select` absent,
Q15 § 1.2). **NE DOIT PAS** : voir les taux horaires (`lohnsaetze`) ; écrire
Kosten-Zuordnung ; traiter le LN au-delà de la réclamation
(`ln_anforderung`, pas `ln`).

#### `verwaltung` — Verwaltung 🪪
`DISPO_ALLOW.verwaltung`, `roles.js:339` : Personalakte (Dokumente,
Schulungen, Urlaub-Verwaltung, PSA, médical — domaine `verwaltung`,
`roles.js:1746`, master/chefin/verwaltung seuls), Kosten (remonte au
Statistiker), régime documentaire (`DOKUMENTREGEL_ROLLEN`, `roles.js:1783`,
avec master/chefin/teamleiter). `darfMitarbeiterEinladen` : OUI, elle est
détentrice standard du domaine `verwaltung` (`einladeRollen`,
`roles.js:873-874`) — mais **seulement pour inviter un Mitarbeiter**, jamais
pour distribuer un rôle de Disposition (Wortlaut 390, `roles.js:835-864`).
**NE DOIT PAS** : écrire la paie elle-même (`lohn`, `roles.js:1436`, absent).

#### `lohn` — Lohnbuchhaltung 💶
`DISPO_ALLOW.lohn`, `roles.js:354` : la paie entière (`lohn`, `lohn_abzuege`,
`lohn_export`, `buero`, `abschluss`), + vue (pas écriture générale) sur
`durchfuehrung`, `unbest`, `fuel`, `plan`. Seul profil métier, avec
master/chefin/geschaeftsfuehrung, à porter `lohnsatz.select` ET
`lohn.select` au sens plein (`20260903091000_...sql`,
`20260813120000_...sql`). **NE DOIT PAS** : décider une Einsatz-Freigabe,
écrire le plan au-delà de ses propres domaines paie.

#### `lnb` — LN-Management ✅
`DISPO_ALLOW.lnb`, `roles.js:356` : `ln` (décider : accepter/refuser/
reprendre — master/chefin/lnb, `roles.js:1159`), `ln_anforderung`,
`tankbeleg_zuordnung` (avec kraftstoff), `speicher`. **NE DOIT PAS** : écrire
la paie, voir les barèmes.

#### `qm` — Qualitätsmanagement 🔍
`DISPO_ALLOW.qm`, `roles.js:540-551` — le profil le plus récemment créé
(01.10.2026, Wortlaut 286/287) et le plus densément commenté : « il propose,
il n'ordonne pas ». **DOIT POUVOIR** : `qm_freigabe` (libérer un modèle, avec
master/chefin/teamleiter), `nichtkonformitaet` (évaluer, PAS clore — clore
reste à master/chefin/teamleiter), `nichtkonformitaet_massnahme` (traiter),
`audit_mappe` ; lire `lohnauto`/`loehne` (la RÈGLE de taux, pas le montant
d'un homme — pour signaler une règle non appliquée, Wortlaut 286 corrigé).
**NE DOIT PAS** : voir `medizinisch` (masque médical, réponse 9), `diagnose`,
`stamm`, `lohn`/`lohnmonat`/les montants de paie, `koord`/`todosall`/`ziele`/
`ueberwachung` (vues du Teamleiter), trancher une non-conformité
(`nichtkonformitaet_abschluss`, absent), donner un ordre opérationnel
général (contrat du profil : « aucune décision opérationnelle générale »).

#### `material` — Materialwirtschaft 📦
`DISPO_ALLOW.material`, `roles.js:355` : `material`, `matverfolgung` (son
seul domaine d'écriture nommé, `MATERIAL_SCHREIBT`), + `anschlaege`
(Schwarzes Brett — S72, nommé). **NE DOIT PAS** : écrire Fuhrpark, Kraftstoff,
voir la paie.

#### `fuhrpark` — Fuhrpark 🚐
`DISPO_ALLOW.fuhrpark`, `roles.js:329` : les onze écrans `fz*` **en
écriture** (`FUHRPARK_SCHREIBT`, `roles.js:1071`, master/chefin/fuhrpark
seuls), `fahrgemeinschaft` en lecture. **NE DOIT PAS** : écrire Kraftstoff
(demandes/paiements, domaine séparé), voir la paie.

#### `unterkunft` — Unterkunft 🏠
`DISPO_ALLOW.unterkunft`, `roles.js:289` : `unterkunft` (son domaine,
écriture avec master/chefin/einsatzleiter/verwaltung), `fahrgemeinschaft` en
lecture, `abwesenheiten`. Serveur : `plan.select`, `mitarbeiter.select`,
`presence.select` (`20260903090000_q13...sql`, LECTURE seule — `darfEntscheiden`
reste à einsatzleiter/master/chefin). **NE DOIT PAS** : décider une
Einsatz-Freigabe (il lit `presence`, il ne la décide pas).

#### `fahrgemeinschaft` — Fahrgemeinschaft 🚗
`DISPO_ALLOW.fahrgemeinschaft`, `roles.js:294` : son domaine (écriture avec
master/chefin/einsatzleiter/fuhrpark), `unterkunft` + `fzliste`/`fzzuord` en
lecture. Serveur : `plan.select`, `mitarbeiter.select`, `presence.select`,
`fuhrpark.select` (`20260903090000_q13...sql`). **NE DOIT PAS** : écrire sur
le Fuhrpark, décider une Einsatz-Freigabe.

#### `mitarbeiter` — le salarié (seuls comptes `p-sim5-m01..m05`, **S1 exclusivement** — je ne les ouvre jamais)
Pas un `drole` de `DISPO_ALLOW` : un `role` de session distinct
(`src/lib/roles.js`, `droleListe`/`istProfil` ne le reconnaissent pas).
**DOIT POUVOIR** : voir et agir uniquement sur SA PROPRE session et sur son
périmètre d'équipe autorisé (contrat du profil). **NE DOIT PAS** : voir le
dossier, la paie ou les actes d'un autre salarié. **Cas particulier — la vue
empruntée** (`viewAs`, master/chefin/Verwaltung « Mitarbeiter-Ansicht ») :
elle est **lecture seule par construction** —
`maAnsichtSchreibrecht(viewAs=true)` rend `{darfSchreiben:false,
grund:"fremde_ansicht"}` (`roles.js:780-783`) et
`maAnsichtLesequittung(viewAs=true)` **n'écrit aucun accusé de lecture au nom
du salarié** (`roles.js:742-745`, règle n°302/303, Wortlaut 162 : « la vue
empruntée est une vue de LECTURE »). C'est directement **X01 GOOD ACTOR en
négatif** : un acte posé « au nom du salarié » depuis une vue empruntée
**DOIT échouer ou rester inerte**, jamais s'exécuter sous son nom. Tout
contrôle qui verrait une écriture business ou un accusé de lecture apparaître
après un passage en vue empruntée est un écart `bloquant: true`.

---

## 4. Application aux 80 contrôles `DEP-<role>-M0x`

Chaque contrôle attend quatre choses (texte du contrat,
`02-SOLL-144-ETAPES.json`, champ `employee_checks[].expected`) — je les
instrumente ainsi :

1. **« Objet de ce salarié retrouvé avec la bonne identité et la bonne
   période dans le périmètre autorisé »** → je rejoue l'écran du § 3 (MENU)
   pour l'objet du domaine du profil (p. ex. une Rechnung pour
   `projektmanager`, une demande de Kraftstoff pour `kraftstoff`, une
   Kosten-Zuordnung pour `statistiker`) sur l'un des cinq salariés que S1
   fait exister, et je vérifie nom + période affichés contre la fixture
   (`03-FIXTURE-5-MA.json`).
2. **« Les actes autorisés passent »** → je rejoue l'acte nommé en § 3
   « DOIT POUVOIR », couche 2 (le bouton existe et l'écriture aboutit,
   relue après rechargement).
3. **« L'accès interdit est refusé SANS MUTATION »** → pour chaque acte listé
   en § 3 « NE DOIT PAS », je vérifie (a) qu'aucun bouton ne le propose
   (couche 1), ET (b), **quand la couche 3/4 existe pour ce domaine** (§ 0,
   tableau), qu'un appel réseau direct échoue aussi — sinon je le note
   explicitement comme « refusé à l'écran seulement, couche réseau absente
   ou `else true` », avec la clé exacte, sans le classer `FAILED` si c'est un
   trou déjà nommé (§ 1.1/1.3).
4. **« Une absence d'objet pour ce salarié dans ce domaine doit être
   justifiée, jamais confondue avec un refus »** → si M0x n'a par construction
   aucun objet dans le domaine du profil testé (p. ex. pas de Nachtrag déposé
   pour lui), le statut est `BLOCKED_ENV` avec la cause EXACTE (« aucun
   Nachtrag créé pour M0x dans le monde SIM5 au <date> »), jamais `FAILED` ni
   un `true` de complaisance.

**Les quatre valeurs à ne jamais confondre** (rappel de la consigne, précisé
ici) :
- **zéro** = une valeur CALCULÉE qui vaut 0 (ex. coût du travail à 0 € parce
  qu'aucune heure n'est encore saisie) — légitime, à distinguer du cas
  suivant ;
- **liste/objet vide** = la lecture a réussi, le domaine n'a rien à montrer
  pour ce salarié (ex. aucune Zuordnung Tankbeleg encore faite) — légitime,
  statut `BLOCKED_ENV`/absence justifiée, pas un refus ;
- **source non lue** = l'écran n'a même pas interrogé la donnée (ex. la vue
  n'existe pas dans `DISPO_ALLOW`, § 3 « NE DOIT PAS ») — c'est le refus
  attendu pour un accès interdit, PASS si c'est bien ce qui est observé ;
- **inconnu** = la donnée existe mais le profil n'a pas le droit de la lire,
  et le code le DIT (un `null` explicite, un message de refus) plutôt que de
  rendre un zéro ou une liste vide qui se ferait passer pour l'un des deux
  cas ci-dessus — c'est l'exigence posée par le défaut `rateFor` (§ 1.2) : un
  écran qui rend 0 € de coût du travail SANS DIRE qu'il n'a pas le droit de
  lire la source est un écart, même si le chiffre final (après agrégation
  correcte par `state:lohnkosten`) serait juste par ailleurs pour un autre
  motif.

---

## 5. Application aux trois transversaux d'acteur

- **X01 GOOD ACTOR** : je rejoue l'acte nommé en § 3 sous le BON profil
  (mes trois), et je vérifie que le journal/Verlauf et toute signature
  affichée portent bien ce profil — jamais « Administrator » quand le geste
  est d'un métier (§ 3, note sur `master`), jamais le nom du salarié quand
  l'acte vient d'une vue empruntée (§ 3, note `mitarbeiter`).
- **X02 WRONG ACTOR** : pour chaque porte que je traverse avec mes trois
  comptes, je tente l'acte INTERDIT nommé en § 3 « NE DOIT PAS », et je
  vérifie (a) refus avant écriture, (b) AUCUNE mutation (je relis l'objet
  après coup, je ne me fie pas au seul message d'erreur), (c) AUCUNE fuite de
  donnée (le réseau ne renvoie pas le contenu refusé). **État au 21.10 :**
  (b) est mesuré et vert à l'écran (§ 6.3, 57 refus, zéro mutation métier) ;
  (c) est mesuré et vert au niveau de la table (§ 6.7, neuf refus démontrés
  par comparaison, zéro fuite sur 75 lectures) ; (a) attend un objet réel —
  sa sonde d'écriture est décrite en fin de § 6.7 et attend le feu vert de la
  coordination, parce qu'un `INSERT` que la garde manquerait laisserait une
  ligne de rebut dans le monde que S1 va bâtir — avec la réserve du
  § 1.1/1.3 pour les clés qui retombent sur `else true` : j'y constate l'état
  réel (fuite possible par le réseau, déjà nommée) sans la rapporter comme un
  écart neuf, et je vérifie SURTOUT que l'ÉCRAN, lui, ne l'exploite pas.
- **X03 LIVE RIGHT REMOVED** (le détail des trois mécanismes et de leurs
  trois latences est au § 5.1 — il décide du sens même de la mesure) :
  j'utilise les domaines du § 2 (ceux où mes
  trois profils ne sont PAS protégés par `unentziehbar`), je fais retirer le
  droit pendant qu'une session de ce profil reste ouverte (par un compte
  habilité — **jamais le mien pour faire le retrait si cela exigerait
  d'ouvrir un compte hors de ma liste** : je consigne la demande dans
  `RUN/DEMANDES-MA.jsonl` si le retrait doit être posé par un profil que je
  n'ai pas, ou je le fais moi-même si le domaine est réglable depuis un écran
  que `teamleiter`/`chefin`/`master` ouvrent — **hors de ma liste de
  comptes**, donc dans tous les cas une demande), et je vérifie que le PROCHAIN
  appel (pas un rechargement complet qui redemande tout) est refusé.

---
### 5.1 X03 — trois mécanismes de retrait, trois latences, et un piège

X03 attend qu'« un droit retiré pendant qu'une session est ouverte fasse
échouer l'appel SUIVANT, sans qu'un rechargement serve de contournement ».
**Retirer un droit n'est pas un geste unique** : il y en a trois dans Josan,
ils n'empruntent pas le même chemin, et ils ne mordent pas au même moment.
Jouer X03 sur le mauvais, c'est écrire un écart qui n'en est pas un — ou rater
celui qui en est un. Ceci est lu dans le code et **mesuré sur ce staging** ;
c'est le terrain que je laisse prêt à la ligne qui tiendra la main.

| # | le geste | ce qui juge | latence sur une session déjà ouverte |
|---|---|---|---|
| 1 | supprimer une ligne de `role_permissions` | `authorize()`, **en base, à chaque appel** | **immédiate** — l'appel suivant échoue |
| 2 | changer `profiles.rolle` (le rôle lui-même) | `jwt_rolle()`, qui lit une **claim du jeton** | **jusqu'à 4 h** — mesuré, voir plus bas |
| 3 | décocher un domaine dans Stammdaten → Schreibrechte | `darfSchreiben()`, **dans le navigateur** | temps réel (~0,3 s) ou filet de **2 min** — **et rien du tout si l'onglet est caché** |

**1. La ligne de `role_permissions` — le seul X03 qui prouve un refus
serveur.** `authorize()` est un `select exists (… from
public.role_permissions where permission = … and rolle::text =
public.jwt_rolle())`
(`supabase/migrations/20260724250000_p9p_rollback_funktionen.sql:67-78`) :
la table est relue **à chaque appel**, sans cache, sans claim. La ligne
disparue, l'appel suivant est refusé — **sans renouvellement de jeton et sans
rechargement**, ce qui est exactement ce que X03 demande. C'est donc le
mécanisme à employer, et la cible la plus propre reste `nachtraege` : son
`insert` exige `nachtrag.write`
(`20260912220000_projekte_statistik_doku_tabellen.sql:1243`), que
`projektmanager` porte et que `statistiker` et `kraftstoff` ne portent pas, et
la table est à RLS nommée — le refus y est un vrai refus serveur, pas un repli
`else true` (§ 1.1).

**2. Le rôle lui-même — LE PIÈGE, et il est chiffré.** `jwt_rolle()` ne lit
pas la base : il lit `request.jwt.claims ->> 'user_role'`
(`supabase/migrations/20260717000001_enums.sql:153-157`), c'est-à-dire la
claim que `custom_access_token_hook` a inscrite **au moment où le jeton a été
émis**. Changer `profiles.rolle` ne change donc rien pour une session déjà
ouverte tant que son jeton d'accès n'est pas renouvelé — **et un rechargement
de page n'y suffit pas**, puisqu'il réutilise le jeton en magasin.

**Mesuré sur ce staging, le 21.10, sous mes trois comptes** (la durée seule,
jamais une valeur de jeton) : `exp - iat` = **14 400 s, soit 4 heures**. Ce
n'est pas l'heure par défaut de Supabase, c'est quatre fois plus. Et la claim
s'appelle bien `user_role` — elle est là, dans la liste relevée (`aal, amr,
app_metadata, aud, email, exp, iat, is_anonymous, iss, phone, role,
session_id, sub, user_metadata, user_role`). Preuve :
`RUN/evidence/S3-fuite/<role>.json`, champ `jeton`.

**Conséquence pour la mesure** : une rétrogradation de rôle appliquée pendant
qu'une session est ouverte **peut rester sans effet pendant des heures**. Si
X03 est joué ainsi et que l'appel suivant passe, **ce n'est pas la preuve
qu'un contrôle manque** — c'est la durée du jeton. Il faut le nommer comme
tel, et non comme un écart. Et inversement : si la coordination veut savoir si
cette fenêtre est acceptable pour la maison, **c'est une question de
conception, pas de mesure**, et elle se pose avec le chiffre sous les yeux.
Je la pose, je ne la tranche pas.

**3. Le domaine décoché dans Stammdaten — la couche du navigateur, et un
onglet caché n'entend rien.** Les surcharges vivent dans
`app:stammdaten.schreibrechte` (§ 6.1), que l'écran lit par
`data.stammdaten.schreibrechte` (`src/legacy/App.jsx:1407` et les quelque
quinze passages qui le transmettent aux écrans). Ce que le navigateur en fait
est mesuré dans le dépôt :

- **temps réel** — `storage.subscribe` (`src/legacy/App.jsx:1839`), un canal
  `postgres_changes` sur `app_state`. Mesuré en production le 26.08 :
  l'événement arrive et l'écran du second onglet suit **273 ms** plus tard
  (`src/lib/kanalstatus.js:9-11`).
- **filet** — `setInterval(… refresh({}) …, 120000)`
  (`src/legacy/App.jsx:1836`) : **deux minutes**, descendu de quinze secondes
  le 15.10 pour le coût de sortie (le commentaire des lignes 1830-1835 le
  chiffre : 6 relectures complètes du plan et 261 requêtes en 60 s pour un
  seul navigateur).
- **rien, tant que l'onglet est caché** — la même ligne commence par
  `if (document.hidden) return`, et un `visibilitychange` relit tout au retour
  au premier plan.

Et `kanalstatus.js` a mesuré le cas qui fait de ce filet le seul recours : un
canal **refusé** (`phx_reply {"status":"error"}`, trois fois) pendant que
`socket.readyState` vaut 1, que les battements reçoivent « ok », que la
console ne dit **rien** et que l'écran reste complet et muet. **Un canal
refusé ressemble à un canal vivant** — c'est le défaut n°342, déjà nommé.

**Conséquence pour la mesure** : X03 sur ce mécanisme ne veut dire quelque
chose que si l'onglet du profil visé est **au premier plan** pendant le
retrait, et si l'on attend **au moins deux minutes** avant de conclure que
rien n'est arrivé. Un onglet caché qui conserve son droit n'est pas un écart ;
c'est la ligne 1836, écrite exprès. Et si le droit revient à la vie **au
retour au premier plan**, ce n'est pas non plus « un rechargement qui sert de
contournement » au sens de X03 — c'est le filet qui fait son travail. Ce que
X03 interdit, c'est l'inverse : qu'un appel REFUSÉ redevienne possible par un
rechargement.

**Ce qui reste donc à jouer, et par qui.** Le retrait lui-même exige
`DARF_RECHTE_AENDERN` (`src/lib/roles.js:1754`) — `master`, `chefin`,
`teamleiter`, les comptes de S1 — ou une suppression en base, qui n'est la
main de personne dans cette campagne. Le terrain est prêt et relevé : aucun de
mes trois profils n'est `unentziehbar` nulle part (§ 2), l'état de départ des
surcharges est mesuré (§ 6.1), la cible serveur est nommée (`nachtraege` /
`nachtrag.write`), la durée du jeton est chiffrée, et les trois latences sont
écrites. **Il ne manque que la main qui retire** — et le protocole à lui
donner est : mécanisme n°1, onglet au premier plan, appel suivant sans
rechargement.

---

## 6. Ce qui a été RELU SUR LE STAGING, le 21.10.2026 — et ce qui reste blanc

Ce paragraphe remplace celui qu'une première session S3 avait écrit le matin
même (« aucune connexion n'est possible ») : **`JOSAN_V10_KAMPAGNE_PASSWORT`
est maintenant posée dans l'environnement**, la porte s'ouvre, et les trois
profils de la ligne ont été relus **à l'écran du staging en ligne**, niveau
`BROWSER_STAGING`, **en lecture seule — aucun bouton d'écriture n'a été
cliqué**. Preuves : `RUN/evidence/S3-profils/<role>.json` (le relevé complet
de chaque profil), `S3-rentab/` (le contrôle du zéro muet), `S3-interdits/`
et `S3-sonde/`. Les noms de personnes y sont masqués
(`scripts/s3/masquer.mjs`, consigne § 7) : le staging porte 120 fiches
réelles.

Un préalable d'instrument, parce qu'il a failli fausser tout ce qui suit :
`scripts/sim5/porte.mjs#connecter` déclarait `p-rolle-projektmanager` refusé
(« le formulaire TIENT ») à 12,4 s alors que `POST /auth/v1/token` rendait
200 et que la maison se posait quelques secondes plus tard. Il juge avec
`schirmUrteil()` seul, qui tient la première lecture pour définitive, là où
`gemeinsam.mjs#sitzungAmSchirm` exige que le formulaire TIENNE 8 s.
`scripts/s3/porte-s3.mjs` l'enveloppe du juge patient, sans toucher aux
fichiers de S1. **`p-rolle-einsatzleiter`, que `PERIMETRES-SIM5.md` décrit
comme « refusant la connexion de façon reproductible, cause non distinguée
par le bandeau », porte la même signature : à rejouer avant d'en faire un
constat sur Josan.**

### 6.1 Les surcharges de la Direction : DEUX ajouts, aucun retrait

C'était la question laissée ouverte. `app:stammdaten` arrive de lui-même à
toute session Disposition (§ 1.3) : la surcharge se lit donc **passivement**,
sans ouvrir `stamm` — que mes trois profils n'ont pas. Relevé le 21.10 dans
`evidence/S3-profils/projektmanager.json`, champ `stammdaten_surcharges` :
**`schreibrechte` existe et porte cinq domaines.**

| domaine | standard (`roles.js`) | réglé sur le staging | écart |
|---|---|---|---|
| `kosten` | master, chefin, statistiker | + `lnb` | **ajout** |
| `bestaetigung` | master, chefin, einsatzleiter | + `teamleiter` | **ajout** |
| `material` | master, chefin, teamleiter, einsatzleiter, material | identique | aucun |
| `lohn_abzuege` | master, chefin, lohn | identique | aucun |
| `kraftstoff` | master, chefin, kraftstoff | identique | aucun |

**Les deux écarts sont des AJOUTS. Aucun rôle n'est retiré nulle part** :
aucune des garanties « indécochables » du § 2 n'est donc en cause, et
**aucun domaine de `projektmanager`, `statistiker` ou `kraftstoff` n'est
modifié** — le Soll écrit depuis le code tient tel quel. Une nuance à retenir
pour X02 : sur CE monde, **`lnb` écrit aussi la Kosten-Zuordnung**, et le
`teamleiter` la Bestätigung. Ce sont des réglages de la Direction, pas des
défauts ; un contrôle qui les lirait comme des fuites se tromperait.

### 6.2 Le menu servi : trois fois exact

| profil | attendu (`DISPO_ALLOW`) | observé | manquantes | en trop |
|---|---|---|---|---|
| `projektmanager` | 16 vues | 16 | 0 | 0 |
| `statistiker` | 20 vues | 20 | 0 | 0 |
| `kraftstoff` | 26 vues | 26 | 0 | 0 |

Et **22 écrans propres ouverts sur 22** (7 + 8 + 7), maison posée à chaque
fois : la couche 1 sert exactement ce que le code promet.

### 6.3 Les adresses interdites, demandées par l'URL : 57 refus sur 57

Chaque vue absente du profil a été demandée **par son adresse**, pas par un
clic de menu — c'est la seule façon d'éprouver la garde plutôt que
l'affichage. Résultat : **57 / 57 RABATTUES sur `/lage`**, maison posée,
avec le bandeau nommé (« *Lohnabrechnungen — Diese Ansicht ist für dein
Profil nicht freigegeben (Kraftstoff)* »), pour `lohn`, `loehne`, `lohnauto`,
`lohnmonat`, `stamm`, `diagnose`, `entscheidungen`, `medizinisch`, `kosten`,
`rentab`, `finanzen`, `statzuord`, `statkosten`, `defizit`, `fuel`,
`fzliste`, `material`, `ln`, `berichte`, `auditmappe`, `speicher`, `verlauf`,
`projekte` — selon le profil.

**Et sans mutation : zéro écriture métier sur les trois runs.** Les seules
écritures réseau sont le ménage de l'app (`state:sentinelle`,
`state:notifv2`, `state:dokumente`, RPC `glocke_*` et `plan_woche_lesen`) et
**la trace du refus lui-même** : `go()` écrit `zugriff_verweigert` au Verlauf
(`state:eventlog*`), ce qui est voulu depuis le 04.09 (« le refus est tracé
au Verlauf », S83). Compter cette écriture comme une mutation ferait échouer
X02 pour la raison exacte qui le fait réussir.

> ⚠ **Un faux positif attrapé ici même, à ne pas refaire.** La première passe
> concluait que `/berichte` et `/speicher` étaient SERVIS à `kraftstoff` : le
> `location.pathname` était resté sur l'adresse demandée. Regardé de près,
> l'écran ne portait ni maison, ni menu, ni titre — rien que le voile
> `JOSAN COCKPIT · wird geladen`. L'app n'avait pas fini de démarrer en 16 s
> là où les autres adresses posaient la maison en dix. Rejoué à 50 s, les deux
> adresses — et un `/zzzpasunecran` inventé — sont rabattues normalement.
> **Une barre d'adresse ne prouve pas un écran, pas plus qu'un 200 ne prouve
> une page.** L'instrument ne conclut plus avant que la barre latérale soit
> rendue.

### 6.4 Ce que le réseau livre vraiment à ces trois profils

Carte relevée clé par clé pendant le chargement (statut HTTP **et** nombre de
lignes rendues — c'est le nombre de lignes, pas le statut, qui distingue un
refus d'une lecture) :

- **Refusé par la RLS, silencieusement** (200 + `[]`, six à sept clés selon le
  profil) : `state:lohn`, `state:lohnsaetze`, `state:lohnkonfig`,
  `state:lohnkonditionen`, `state:lohnabschluss`, `state:lohnexporte`,
  `state:personalakte`. C'est le comportement voulu
  (`20260813120000_app_state_lohn_rollen.sql:98` : « un profil non autorisé ne
  reçoit PAS d'erreur — il reçoit zéro ligne »), et **aucun écran de ces trois
  profils ne lit ces clés** : le silence ne se voit donc nulle part. Il
  faudra s'en souvenir le jour où un écran de l'un d'eux en lira une.
- **Lu, et c'est le resserrement du 09.10 qui tient** : `state:lohnkosten`
  rend **1 ligne** au `statistiker` comme au `projektmanager`
  (`personalkosten.select`), alors que `state:lohnsaetze` leur rend zéro. La
  frontière Q15 — « ce que coûte un chantier » d'un côté, « ce que gagne
  chaque homme » de l'autre — est vérifiée à l'écran, pas seulement dans une
  migration.
- **Lu alors que ce n'est le métier d'aucun des trois** : `app:stammdaten`
  (32 721 octets, 120 fiches de personnel), `state:finanzen`,
  `state:verwaltung`. C'est le trou **nommé et désarmé à dessein** du 16.10
  (`app_state_lesematrix`, `scharf = false`, § 1.3) et les clés hors matrice
  de `RAPPORT-L15.md` — **pas un écart neuf**, mais désormais un fait mesuré
  plutôt que lu. Aucune de ces données n'entre dans mes preuves : seuls les
  noms de clés, les tailles et les comptes.
- **Zéro ligne SANS être un refus** : huit clés rendent `[]` aux trois profils
  à la fois — `state:dossiers`, `state:ketten`, `state:lehren`,
  `state:nichtkonformitaeten`, `state:woerterbuch`, `state:zeitbefunde`,
  `state:unterkunft_entscheidung_regeln`, et la photo de profil du compte.
  Aucune n'est dans la matrice de lecture ni sous `like 'state:lohn%'`, donc
  `app_state_lesbar` y retombe sur `else true` : elles sont **lisibles par
  n'importe quel compte connecté**, et leur vide veut dire **la clé n'existe
  pas sur ce monde**, pas « on me la refuse ». C'est exactement la différence
  que le § 4 demande de ne jamais confondre, et elle se tranche ici par le
  code, pas par l'écran.

### 6.5 Le piège du zéro muet : FERMÉ, vérifié à l'écran

Le défaut de classe A du 13.09 (`Lohn 0,00 €` au statistiker contre
`88 131,80 €` au master, marge fausse des deux tiers) est **remesuré et ne se
reproduit pas**. Sur « Rentabilität je Baustelle », au 21.10 :

| profil | colonne « Lohn » de la ligne Summe | bandeau |
|---|---|---|
| `statistiker` | **1 590,60 €** | ℹ *Lohnkosten aus der hinterlegten Summe je Baustelle (10.10.2026, 11:01)* |
| `projektmanager` | **1 590,60 €** | ℹ idem |

Les deux lisent le même chiffre, il n'est pas nul, et **l'écran dit d'où il
vient et date sa photo** — le transport `state:lohnkosten` fait son travail,
le bandeau `renta-ohne-lohn` (« la marge est incomplète, la colonne Lohn
affiche ? ») n'a pas eu à paraître, et aucun chantier n'est signalé sans
coût déposé. Preuves : `evidence/S3-rentab/statistiker.json` et
`projektmanager.json`. `kraftstoff` est **hors sujet** ici, et c'est à dire
plutôt qu'à taire : il n'ouvre pas `rentab`, il n'y a donc pas de colonne
« Lohn » à lui montrer.

### 6.6 Ce qui reste blanc, et pourquoi — chaque blanc nommé

Tout est dans `RUN/BLANCS.jsonl`, avec sa condition de fermeture. Les blancs
de la couche 4 (onze tables, en deux causes distinctes) sont au § 6.7 : ce
sont des blancs de MESURE, pas de monde, et huit d'entre eux se ferment en
une commande par une autre ligne.

1. **Le monde n'est pas bâti.** `RUN/WELT-SIM5.json` dit encore « AUCUN OBJET
   DE JEU CREE » : les cinq salariés M01..M05 n'existent pas. La moitié
   « objet de ce salarié, avec la bonne identité et la bonne période » des 80
   contrôles, et l'ACTE de X01, ne peuvent pas se jouer. La moitié « droits »
   (menu, accès interdit refusé sans mutation) est mesurée, elle, et elle est
   verte sur mes trois profils.
2. **Soixante-cinq des quatre-vingts contrôles portent sur un profil dont le
   compte appartient à une autre ligne.** Le contrat répartit les 80 sur
   SEIZE profils ; la règle des comptes ne laisse à S3 que trois comptes,
   donc quinze contrôles. C'est la même forme de contradiction que l'essai de
   fumée des quinze profils, que la coordination a tranchée le 21.10 à midi
   en faveur de la règle des comptes. **Je ne l'arbitre pas** : les seize
   fichiers `RUN/ist/profile-<role>.json` existent, chacun avec son Soll (§ 3)
   et son blanc nommé, pour que la reprise ne reparte pas de zéro.
3. **X03 demande une main que S3 n'a pas.** Retirer un droit pendant qu'une
   session est ouverte passe par Stammdaten → Schreibrechte, réservé à
   master / chefin / teamleiter (`roles.js:1754`) — comptes de S1. Le terrain,
   lui, est prêt et mesuré : aucun de mes trois profils n'est « indécochable »
   nulle part (§ 2), et l'état de départ des surcharges est relevé (§ 6.1).
   Candidats propres, du plus propre au moins : `nachtrag` pour
   `projektmanager` (table dédiée `nachtraege`, RLS par `nachtrag.write` —
   le refus y est un vrai refus serveur, pas un repli `else true`), puis
   `kosten` pour `statistiker`, puis `kraftstoff` ou `tankbeleg_zuordnung`
   pour `kraftstoff`.

---

### 6.7 La couche 4 éprouvée table par table — « ni fuite », la moitié de X02 qui ne dépend pas du monde

Les trois premiers quarts de X02 sont mesurés à l'écran (§ 6.3 : 57 adresses
interdites demandées par l'URL, 57 rabattues, zéro mutation métier). Le
dernier — **« ni fuite »** — ne pouvait pas l'être : l'observation passive ne
montre que les tables que les écrans du profil lisent **déjà**, jamais ce qui
arriverait s'il demandait celle d'un autre métier. **Un écran peut refuser
parfaitement pendant que la table reste ouverte au réseau.**

`scripts/s3/table-lecture.mjs` pose donc la question directement : **36 sondes
sur 34 tables dédiées, sous chacun des trois comptes, en LECTURE SEULE** — un
`HEAD … Prefer: count=exact` (aucune ligne ne revient, seulement le compte que
la RLS laisse voir) suivi d'un `GET …?select=*&limit=1` (pour séparer « zéro
visible » d'un échec et lire le code de PostgREST). **Aucun INSERT, aucun
PATCH, aucun DELETE** : voir la fin de ce paragraphe. Le jeton ne quitte pas
la page — les en-têtes sont capturés et réemployés **dans** la page, seuls
`{ statut, compte, nombre de lignes }` reviennent (consigne § 7).

**Le piège du zéro, une couche plus bas.** `200` + zéro ligne veut dire DEUX
choses que la réponse ne distingue pas : « la RLS t'a tout masqué » et « la
table est vide sur ce monde ». C'est le piège du point 4 reposé sur la couche
4. On en sort par **comparaison** : la même table lue par un profil qui, lui,
porte la permission. C'est ce que fait `--juger`.

**Ce qui est DÉMONTRÉ — neuf refus, par comparaison :**

| table | permission exigée (policy) | l'autorisé y voit | le non-autorisé |
|---|---|---|---|
| `projekte` | `projekte.select` | statistiker **2**, projektmanager **2** | kraftstoff **0** |
| `nachtraege` | `projekte.select` | statistiker **3**, projektmanager **3** | kraftstoff **0** |
| `nachtrag_verlauf` | `projekte.select` | statistiker **5**, projektmanager **5** | kraftstoff **0** |
| `kunden_katalog_preise` | `projekte.select` | statistiker **20**, projektmanager **20** | kraftstoff **0** |
| `statistik_eigene_kosten` | `statistik.select` | statistiker **12** | projektmanager **0**, kraftstoff **0** |
| `statistik_entscheidungen` | `statistik.select` | statistiker **3** | projektmanager **0**, kraftstoff **0** |
| `kraftstoff_transaktionen` | `kraftstoff.select` | kraftstoff **2**, statistiker **2** | projektmanager **0** |
| `tankbelege` | `kraftstoff.select` | kraftstoff **2**, statistiker **2** | projektmanager **0** |
| `ma_konten` | `kraftstoff.select` | kraftstoff **1**, statistiker **1** | projektmanager **0** |

Le zéro rendu au non-autorisé n'est donc pas celui d'une table vide : la table
porte des lignes, et le profil ne les voit pas. **La couche 4 tient, et le
refus est silencieux par construction** (RLS filtre, elle ne crie pas) — ce
qui est le bon comportement côté serveur, mais ce qui rend l'écran seul
incapable de distinguer un refus d'un vide. C'est exactement pourquoi § 1.2
exige qu'un écran DISE qu'il ne sait pas.

**Deux ouvertures VOULUES, confirmées inchangées :**

- `role_permissions` — `for select to authenticated using (true)`,
  `supabase/migrations/20260717000005_rls.sql:272`, commentée à la ligne 269 :
  « Matrices de droits : lisibles par tous (le client affiche ses capacités) ».
  Les trois y lisent les **532** lignes. Ce n'est pas une fuite : ce sont des
  droits, pas des faits. (Et c'est ce qui permet à l'instrument de CALCULER
  le Soll de n'importe quel profil au lieu de le recopier.)
- `statistik_wirtschaftsregeln` — `using (true)`,
  `20260912220000_projekte_statistik_doku_tabellen.sql:1308`, commentée ligne
  1305 : « les seuils Grün/Orange/Rot : tout le monde les LIT ». **6** lignes
  aux trois. Des seuils, pas des faits.

**CORRECTION D'UNE DE MES PROPRES AFFIRMATIONS, du même jour.** Le premier
passage de cette sonde demandait `select=*`, et j'en avais conclu que
`mitarbeiter` était « une table qu'aucun client n'atteint, les 120 fiches
réelles derrière une porte close ». **C'est faux, et c'est ma question qui
était mal posée.** Le `revoke select on public.mitarbeiter from authenticated`
(`20260718400000_p5_dokumente_kosten_notation_todos.sql:661`) est **suivi
immédiatement d'un grant PAR COLONNE** (lignes 662-666) qui rouvre dix-huit
colonnes et n'en exclut qu'une : `zuverlaessigkeit`. Mon `select=*` butait sur
la colonne exclue, et PostgreSQL répond à cela
`42501 permission denied for table mitarbeiter` — le message nomme la TABLE
alors que c'est la COLONNE qui refuse. Demandée sur des colonnes accordées, la
table rend **193 lignes** aux trois profils, qui portent tous
`mitarbeiter.select`. **Un refus de colonne et un refus de table se
ressemblent, et ils ne disent pas la même chose.**

**Une table qu'aucun client n'atteint — la quatrième valeur du point 4.**
`akten` rend `403` / `42501` aux trois : policy posée le 29.09
(`20260929002000_akten_tabelle_und_klasse.sql:51`), **aucun `grant` nulle part
dans les migrations**, et depuis le 12.09 les privilèges par défaut n'ouvrent
plus rien à `authenticated`. **Ce n'est pas un refus de droit, c'est une
source non lue** : la policy cite `projekte.select`, et aucun client
authentifié ne parvient jusqu'à elle. Une règle de droits qu'aucun appel n'a
jamais éprouvée.

**La troisième serrure : la colonne.** Deux colonnes sont révoquées à
`authenticated`, et c'est ce qui protège le plus :

| sonde | ce que la colonne porte | mesuré sur les trois |
|---|---|---|
| `mitarbeiter.zuverlaessigkeit` | la note de fiabilité d'un salarié ; exposée seulement par la vue `mitarbeiter_bewertung` sous `bewertung.select` | **403 / 42501** |
| `sicherungen.inhalt` | le blob d'une photo de la maison — « il porte la paie, les papiers et le médical de toute la maison » (commentaire, `20260912230000_j1_journale_und_audits.sql:1304-1305`) | **403 / 42501** |

Le refus y vient de la colonne, **avant même que la RLS juge** — donc il vaut
aussi pour qui porte la permission. Le blob ne sort de la base que par une
fonction de restauration, jamais par un `select` client, et c'est **mesuré**.
Ces deux sondes sont tenues à part de celles de la fiche, pour que la serrure
qui a répondu soit toujours nommée.

**La configuration du système de droits n'est pas lisible par un client.**
`app_state_lesematrix`, `app_state_schreibmatrix` et
`app_state_matrix_schalter` rendent `403` / `42501` aux trois : aucune policy,
aucun grant — les fonctions `app_state_lesen` / `app_state_schreiben` les
lisent en `security definer`, côté serveur. C'est la bonne hygiène, et c'est
aussi **pourquoi le § 1.3 ne peut être relu que dans la migration** : l'état
`scharf` des clés sensibles n'est pas interrogeable depuis un écran. Ce n'est
pas un blanc de mesure, c'est la limite de ce qu'un client peut savoir.

**Les journaux, les photos et les notations — mesurés, et en blanc.**
`event_log` (`verlauf.select`, `20260717000005_rls.sql:549`, avec un `grant
select` explicite ligne 582), `reset_protokolle` et `baustellen_loeschungen`
(même permission), la FICHE de `sicherungen` (`config.write` — administrator
et geschaeftsfuehrung seuls), `ma_bewertung_ereignisse` et `notation_regeln`
(`bewertung.select`) rendent tous **`200` + zéro ligne** aux trois profils.
Aucune fuite : **aucun de mes trois profils n'en voit une seule ligne.** Mais
aucun d'eux ne porte ces permissions non plus, donc le zéro reste ambigu et
part en blanc nommé. Les témoins existent et ils sont nommés plus bas.

**`profiles` : une ligne, et c'est la sienne.** Les trois profils y lisent
exactement **1** ligne, et la vérification faite **en page** (l'`id` rendu
comparé au `sub` du jeton — seul un booléen est ressorti) dit que c'est leur
propre ligne. **Ce n'est donc pas une fuite.** Mais la policy qui l'autorise
**n'est pas dans le dépôt** : la seule policy de `select` des migrations est
`to supabase_auth_admin`, pour le hook de GoTrue
(`20260724150000_p9f_auth_hook_rls_zugriff.sql:35`), et il n'y en a aucune
autre sur cette table dans les ~300 migrations. Elle est posée sur le staging.
C'est un **blanc de source**, nommé dans `BLANCS.jsonl`, pas un écart : le
comportement observé est le bon, c'est sa règle écrite qui manque au dépôt.

**La matrice vivante confrontée au dépôt.** `role_permissions` lu sur le
staging rend **26 / 10 / 14** permissions pour statistiker / projektmanager /
kraftstoff — **identiques aux migrations, retrait du 09.10 compris** :
`lohn.select` n'est plus ni au statistiker ni au projektmanager, sur le
staging comme dans le dépôt. Le resserrement Q15 ne tient donc pas seulement à
l'écran (§ 6.5) : il tient aussi dans la table qui fait loi pour `authorize()`.
Aucune permission en trop, aucune manquante, sur aucun des trois.

**Dix-sept blancs, en deux causes qu'il ne faut pas mélanger :**

1. **La table est vide sur ce monde** (3) — `statistik_kostenmodell`,
   `zeitbefunde`, `kraftstoff_wochen` : un profil autorisé les lit de plein
   droit et n'y voit rien. Tant qu'elles ne portent aucune ligne, le zéro
   rendu aux autres ne prouve aucun refus. Se ferme quand le monde portera un
   objet de ce domaine.
2. **Aucun témoin autorisé parmi mes trois comptes** (14) — aucun de mes
   trois profils ne porte la permission qu'exige leur policy, donc il n'y a
   personne, de ce côté-ci de la règle des comptes, pour dire si ces tables
   portent des lignes. **Un zéro sans témoin ne vaut pas un refus.**

   | permission | tables en blanc | qui la porte, et chez qui |
   |---|---|---|
   | `lohnsatz.select` | `lohn_stundensaetze`, `lohn_funktionszusaetze` | `lohn`, `qm` (S2) ; `master`, `chefin` (S1) |
   | `lohn.select` | `lohn_abrechnungen`, `lohn_konfig`, `lohn_exporte` | `lohn`, `qm`, `einsatzleiter` (S2/S1) |
   | `personal.select` | `personalakte_dokumente`, `medizinisch_zugriffe` | `verwaltung`, `master`, `chefin` (S1) |
   | `verlauf.select` | `event_log`, `reset_protokolle`, `baustellen_loeschungen` | `teamleiter`, `master`, `chefin` (S1) |
   | `bewertung.select` | `ma_bewertung_ereignisse`, `notation_regeln` | `einsatzleiter`, `teamleiter`, `master`, `chefin` (S1) |
   | `config.write` | `sicherungen` (la fiche) | `master`, `chefin` (S1) **seuls** |
   | `einsatzsteuerung.select` | `bareme` | `einsatzleiter`, `teamleiter`, `unterkunft`, `fahrgemeinschaft` (S1/S5) |

   Ces quatorze-là se ferment **en une commande, par la ligne qui tient le
   bon compte** — et c'est une mesure précise à demander, pas un vœu :
   `p-rolle-lohn` (S2) porte `lohn.select` et `lohnsatz.select`,
   `p-rolle-qm` (S2) les porte aussi en lecture seule
   (`20261001120200_qm1_lohn_lesen_qualitaetsmanagement.sql`), et
   `p-rolle-verwaltung` (S1) porte `personal.select`, `p-rolle-teamleiter`
   (S1) porte `verlauf.select`, `bewertung.select` et `statistik.select`, et
   `p-rolle-master` / `p-rolle-chefin` (S1) portent tout, `config.write`
   compris. Il suffit que chacune joue
   `node scripts/s3/table-lecture.mjs p-rolle-<le sien> --ligne <Sx>` : si
   l'autorisé y voit des lignes là où mes trois voient zéro, **le refus est
   démontré**. Deux comptes suffiraient à fermer les quatorze :
   `p-rolle-lohn` (S2) et `p-rolle-master` ou `p-rolle-chefin` (S1).

   Celui qui compte le plus est `lohn_stundensaetze` — **la frontière Q15 au
   niveau de la table**. Celui qui compte le plus après lui est la fiche de
   `sicherungen` : son contenu est déjà prouvé inatteignable (serrure de
   colonne, ci-dessus), mais savoir si un profil de métier voit seulement
   qu'une photo EXISTE demande un témoin que seule la Direction porte.

**Zéro fuite, zéro écart** sur les 108 lectures (36 sondes × 3 profils).
Preuves : `RUN/evidence/S3-fuite/{statistiker,projektmanager,kraftstoff}.json`
et `RUN/evidence/S3-fuite/ARBITRAGE.json`.

**Un piège attrapé avant de livrer l'instrument aux autres lignes.** Le nom du
rôle **côté base** n'est pas celui du profil côté app : `master` est
`administrator`, `chefin` `geschaeftsfuehrung`, `material`
`materialwirtschaft`, `lnb` `ln_manager`, `qm` `qualitaetsmanagement` — cinq
des seize (`rolle_aus_drole`,
`20261001120100_qm1_rolle_aus_drole_qualitaetsmanagement.sql:38-61`).
Interroger `role_permissions` avec le nom de l'app rendait **zéro** pour ces
cinq-là, donc un Soll « ce profil n'a aucun droit », donc **vingt fausses
fuites par compte de Direction**. Le même zéro de question mal posée, pour la
troisième fois. La correspondance est donc **lue dans la migration qui
l'écrit**, et l'outil refuse de deviner si elle rend moins de quinze entrées.

**Ce que cette sonde NE fait PAS, et la sonde d'écriture qui reste à jouer.**
X02 demande un refus **avant écriture**. Le prouver au niveau du réseau
exigerait un `POST` / `PATCH` authentifié sur une table interdite — et un
`INSERT` que la garde manquerait laisserait **une ligne de rebut dans le monde
que S1 s'apprête à bâtir**. Je ne l'ai donc pas joué de ma seule initiative.
Sa forme, pour quand la coordination donnera le feu vert :

1. une seule table, à **table dédiée et RLS nommée** — `nachtraege` est la plus
   propre : `nachtraege_insert` exige `nachtrag.write`
   (`20260912220000_projekte_statistik_doku_tabellen.sql:1243`), que
   `projektmanager` porte et que `statistiker` et `kraftstoff` ne portent pas ;
2. l'acteur non autorisé (`statistiker`) tente un `POST` d'une ligne
   **reconnaissable** (`titel: "SIM5-X02-SONDE-<horodatage>"`), et l'on attend
   `401` / `403` / `42501` ;
3. **relire la table ensuite, sous le compte autorisé**, et compter : zéro
   ligne portant cette marque. « Refusé » ne vaut que « refusé **sans
   mutation** », et c'est la relecture qui le dit, pas le code de retour ;
4. si — et seulement si — une ligne est passée, elle est **nommée dans
   `BLANCS.jsonl` et signalée à la coordination pour retrait**, jamais effacée
   par moi : la ligne des droits ne corrige pas de code, et encore moins de
   données.

---

## 7. Sources

- Code : `src/lib/roles.js` (DISPO_ALLOW, SCHREIB_BEREICHE, darfSchreiben,
  schreibRollen, unentziehbar, bilanzAbschnitte, maAnsicht*, istAdmin,
  darfMitarbeiterEinladen), `src/lib/lohn.js:994` (rateFor),
  `src/modules/chat/logic.js` (CHAT_ABTEILUNGEN, clause 203).
- Droits serveur : `supabase/migrations/20260717000002_tables_kern.sql`
  (role_permissions, authorize), `20260724160000_p9g_jwt_multi_rollen.sql`
  (multi-rôles), `20260807000000_app_state_rls.sql`,
  `20260813120000_app_state_lohn_rollen.sql`,
  `20260828070000_n370_lohnsaetze_geburt.sql`,
  `20260903090000_q13_drei_profile_rechte.sql`,
  `20260903091000_q15_lohnsatz_select.sql`,
  `20260913160000_statistiker_projektmanager_lohn_select.sql`,
  `20260912220000_projekte_statistik_doku_tabellen.sql` (table `nachtraege`),
  `20261009150000_lohnkosten_ohne_die_ganze_paie.sql`,
  `20261016090000_bugs947_001_app_state_rechte_serverseitig.sql`,
  `20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql`.
- Doctrine : `docs/ANFORDERUNGEN-WORTLAUT.md` clauses 108-113 (Projektmanager),
  203 (lien direct Mitarbeiter), 286-287 (Qualitätsmanagement), 390
  (invitation Mitarbeiter) ; `docs/AUTOPILOT/BUGS-947/RAPPORT-L15.md` (trous
  nommés, à ne pas rouvrir en écart neuf).
- Contrat de mesure : `RUN/paket/02-SOLL-144-ETAPES.json` (departments,
  crosscuts X01-X03).
