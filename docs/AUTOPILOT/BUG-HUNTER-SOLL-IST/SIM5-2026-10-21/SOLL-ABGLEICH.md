# SIM5-2026-10-21 · Gel des paramètres avant mesure — rapprochement Fixture ⇄ Josan

Fait avant le chapitre 1, conformément à l'instruction : pour chaque règle que
la fixture (`paket/03-FIXTURE-5-MA.json`) suppose, la règle que Josan applique
vraiment est relue dans le CODE (fichier:ligne) et dans
`docs/ANFORDERUNGEN-WORTLAUT.md`, puis jugée CONCORDE ou SOLL_TO_DECIDE. Le
Soll n'est **jamais** réécrit d'après le code : toute contradiction devient
SOLL_TO_DECIDE, à trancher par le propriétaire, jamais corrigée silencieusement ici.
Le détail machine-lisible est dans `PARAMETRES-GELES.json` ; ce fichier en est
la version à lire.

## Résultat en un coup d'œil

| Rubrique | Verdict |
|---|---|
| Codes de fonction (150 SA, 100 SI, 250 BE, 300 SAS, 400 ATWS B) | **CONCORDE** (point d'attention de sigle, pas de code) |
| Taux d'une mission (Grundlohn + Funktionszusatz global/individuel) | **CONCORDE** |
| Formation (UP) payée au Grundlohn sans supplément | **CONCORDE** |
| Büro payé au Grundlohn | **CONCORDE** |
| Pause 30 min sur une Schicht 08:00–16:30 | **CONCORDE** (règle par défaut, configurable) |
| Rentabilität je Baustelle : origines de coût | **CONCORDE** sur la structure ; **SOLL_TO_DECIDE** sur l'effet du point LNW ci-dessous |
| Droits des 16 profils (15 bureau + Mitarbeiter) | **CONCORDE** |
| Modèle LNW digital distinct pour A et C | **SOLL_TO_DECIDE** |

## 1. Les codes de fonction

La fixture utilise `150 SA`, `100 SI`, `250 BE`, `300 SAS`, `400 ATWS B`
(`03-FIXTURE-5-MA.json`, `employees[].function`/`functions`).

Le catalogue officiel (`src/lib/funktionen.js:70-83`, treize lignes) les
porte tous les quatre codes utilisés par le jeu, avec un piège de **date** :
le 21.10.2026 — **le jour même de cette simulation** — le propriétaire a fait
renommer les *sigles* de deux codes (Wortlaut 552, commentaire
`src/lib/funktionen.js:66-69`) :

- code `250` : sigle `BE` → `BAE` (Bahnerder)
- code `400` : sigle `ATWS B` → `ATWS BED` (ATWS-Bediener)
- code `200` : sigle `ARB` → `HELFER` (Helfer, sans rapport avec le jeu)

Les CODES (les nombres) ne bougent pas ; seuls les sigles changent, et les
anciens sigles restent **lus** à la saisie
(`FRUEHERE_KUERZEL`, `src/lib/funktionen.js:89-95` ;
`ALTE_SCHREIBWEISEN`, `src/lib/funktionen.js:264`). Wortlaut : « pas de
fonction sans code » (04.08, cité `docs/ANFORDERUNGEN-WORTLAUT.md:439` et
`src/lib/funktionen.js:18`).

**Verdict : CONCORDE.** Point d'attention de mesure (pas de règle) : tout
écran qui **affiche** le sigle de 250/400 depuis ce matin montrera `BAE` /
`ATWS BED`, jamais `BE` / `ATWS B` — observer le CODE à trois chiffres comme
clé stable, pas le sigle de la fixture.

## 2. Le taux d'une mission

Fixture : `grundlohn_cents` (taux individuel) + `function_bonus_cents`
(supplément de fonction) + `function_bonus_mode` (`global` pour M01-M04,
`individual` pour M05, avec un `buero_rate_cents` distinct pour le Büro).

Code : `rateFor(sd, maId, fn, datum)` (`src/lib/lohn.js:994-1011`) compose le
taux = Grundlohn individuel du MA + Funktionszusatz du code, sauf taux
explicite saisi qui prime. `zusatzFuer(fn, l, sd)`
(`src/lib/lohn.js:1020-1027`) prend le barème **individuel** du MA
(`l.zusaetze[code]`) s'il existe, sinon le barème **global** du code
(`sd.funktionsZusaetze[code]`) — exactement les deux modes de la fixture.
`satzHerkunft` (`src/lib/lohn.js:1056-1073`) nomme la source choisie
(`eigen`/`global`) pour l'écran, utile à la preuve d'instance.

Wortlaut : « Cahier §6 + Wortlaut 37 » (commentaire `src/lib/lohn.js:995`) ;
« Ne les impose pas à tous les Mitarbeiter » (Bloc 11 mission 48, cité
`src/lib/lohn.js:1007-1010`).

**Verdict : CONCORDE.**

## 3. La formation (UP) payée au Grundlohn sans supplément

Code : `kategorienLohn` (`src/lib/lohn.js:1087-1114`) — « Grundlohn NU —
jamais de Zusatz ni de Zuschlag sur une catégorie » (commentaire lignes
1089-1090) ; le taux appliqué est `grundlohnAm(sd, maId, date)`, jamais
`rateFor`. `src/modules/verwaltung/logic.js:725` : « Ses heures de formation
sont des heures UP, payées au Grundlohn nu. »

Wortlaut 25.07 (cité `src/modules/verwaltung/logic.js:717-721`) : « quand un
mitarbeiter va au schulung on doit pouvoir faire ce suivi dans l'app .. le
suivi des schulung est très très important ».

**Verdict : CONCORDE.**

## 4. Le Büro payé au Grundlohn

Code : `bueroMonat` (`src/modules/lohn/buero.js:908-914`) : « Le taux Büro
est le GRUNDLOHN individuel (std) — le Büro ne porte ni Funktionszusatz ni
Zuschläge : personne n'y exerce une fonction de voie. » `bueroLohnMonat`
(`src/modules/lohn/buero.js:932-952`) ne compte que les heures **validées**
(`geprueft`), avec repli sur un salaire mensuel fixe si configuré.

Wortlaut : `docs/ANFORDERUNGEN-WORTLAUT.md:1387` — « Büro ... compté au
Grundlohn nu (jamais de Zusatz ni de [Zuschlag]) ».

**Verdict : CONCORDE.** Point à vérifier à l'écran (pas une contradiction) :
le `buero_rate_cents` de M05 dans la fixture est un second Grundlohn
(activité Büro), distinct de son Grundlohn de terrain — à confirmer que la
Stammdaten de M05 porte bien deux taux de base selon l'activité, au premier
usage réel (chapitre 1-2).

## 5. La pause de 30 minutes sur une Schicht 08:00–16:30

Code : `PAUSE_DEF` (`src/lib/lohn.js:791`) — palier par défaut `[{5h→30
min}, {9h→45 min}, {10h→60 min}]`. `pauseMinFor` (`src/lib/lohn.js:804`) :
pour 8,5 h brutes (≥5h, <9h), le palier applicable rend 30 minutes.

Wortlaut : `docs/ANFORDERUNGEN-WORTLAUT.md:5216` — « Le brouillon peut
proposer la règle configurable de l'application : 30 min dès 5 h, 45 dès
9 h, 60 dès 10 h, en la marquant « prévue » ... cette divergence [avec la
réalité] doit être signalée et vérifiée, **jamais corrigée silencieusement**
». Même palier confirmé `docs/ANFORDERUNGEN-WORTLAUT.md:5405`.

**Verdict : CONCORDE.** Mais c'est une règle **configurable** et le Wortlaut
dit lui-même qu'elle n'est qu'une **proposition** par défaut : à vérifier
pendant le jeu que les Stammdaten de la campagne SIM5 n'ont pas été
reconfigurées autrement, et que le LNW signé (S084-S088) porte la pause
**réellement déclarée**, jamais une pause recalculée depuis le planning.

## 6. Rentabilität je Baustelle — origines de coût

Fixture : `sites[].revenue_cents`, `wage_cents`,
`other_costs_cents{material, fuel, accommodation, vehicle, manual,
training_tuition...}`, `total_cost_cents`, `result_cents`.

Code : `baustellenBasis` (`src/modules/statistik/logic.js:598-611`) — chaque
ligne de chantier porte `lohnCt`, `kraftstoffCt`, `materialCt`, `sonstigeCt`,
`pauschalCt`, `unterkunftCt`, `erloesCt` : mêmes catégories que la fixture
(salaire, carburant, matériel, hébergement, divers, face à un revenu).
`rentabilitaetJeBaustelle` (`src/modules/statistik/logic.js:1093-1138`)
compose le résultat à partir de ces lignes, plus les Kosten-Positionen
(directes ou « pauschal », réparties par jour-homme / part de chiffre
d'affaires / Schicht / parts égales — lignes 1126-1138). Garde explicite
anti-double-compte entre carburant **estimé** et carburant **réel** remonté
en position de coût (lignes 557-564).

Wortlaut §20 (cité `src/modules/statistik/logic.js:994`) : « Rentabilität je
Baustelle — automatique ».

**Verdict : CONCORDE sur la structure des coûts.** Mais voir le point 8
ci-dessous (modèle LNW par site) : un LNW qui diverge par chantier peut
toucher la facturation/Erlös de B et C, donc potentiellement leur
Rentabilität — **SOLL_TO_DECIDE en pratique**, à vérifier au chapitre 25
(S121-S125) plutôt que supposé ici.

## 7. Les droits des 16 profils

Fixture : 15 `office_profiles` (master, chefin, teamleiter, einsatzleiter,
verwaltung, lohn, projektmanager, statistiker, lnb, qm, kraftstoff,
fuhrpark, material, unterkunft, fahrgemeinschaft) + le monde `mitarbeiter`
pour les 5 MA = 16 profils (`counts.department_profiles=16`,
`department_employee_cells=80=16×5`).

Code côté client : `DROLE_ORDER` (`src/lib/roles.js:13`, 14 rôles de bureau
nommés) + `master` (Administrator) = 15 rôles de disposition, labellisés
`DROLE_LABEL` (`src/lib/roles.js:42`, incluant `qm` depuis le concept du
30.09.2026) ; plus le monde `mitarbeiter` distinct
(`scripts/sim5/comptes.mjs#mondeDuCompte`, et le Wortlaut 550 sur l'onglet
Disposition/Mitarbeiter à la connexion) = 16. Côté serveur : 21 fichiers de
migration référencent le rôle Sakra en RLS ; ex.
`supabase/migrations/20261001120100_qm1_rolle_aus_drole_qualitaetsmanagement.sql`
introduit le rôle `qm` côté base.

**Verdict : CONCORDE** sur le décompte (15 bureau + mitarbeiter = 16). La
profondeur de vérification (chaque route RLS réellement testée) reste à
faire écran par écran pendant les 29 chapitres, notamment les instances DENY
nommées (S079-M02/M04, S089) qui **prouvent** un refus rôle par rôle plutôt
que de le supposer.

## 8. Un modèle LNW digital distinct pour A et C — SOLL_TO_DECIDE

**C'est la contradiction structurelle la plus significative trouvée au
lot 0.**

Fixture : `sites[].ln` — A = « LNW digital de A », B = « scan signé de B
puis refus/correction », C = « LNW de C avec contestation et version
corrigée » — **trois comportements différents, par CHANTIER**, sous le
**même client** (`sites[].customer = "KUNDE-MUSTER"` pour A, B et C).

Code : `LNW_TYPEN` (`src/lib/kunden.js:70-84`) — cinq types, dont trois «
avec Muster » (gabarit digital composable automatiquement :
`LNW_TYPEN_MIT_MUSTER`). Mais `lnwTypFuerKunde` / `kundeEntscheidung`
(`src/lib/kunden.js:260-269`, `:375-386`) : le type LNW (`lnwTyp`) est un
**champ du CLIENT** (Kunde), résolu soit depuis sa fiche Stammdaten, soit
**deviné depuis le nom du CLIENT lui-même** — **jamais depuis le nom ou
l'identité d'un chantier**. `kundeFuer(sd, name)` cherche le client par son
nom : trois chantiers partageant le même client reçoivent donc **la même**
résolution de `lnwTyp`.

Wortlaut : clause 230 (citée `src/lib/kunden.js:81-83` et
`docs/ANFORDERUNGEN-WORTLAUT.md:5414-5460`) — seuls FWD/FSG/InfraGO sont
composables automatiquement ; clause 257 (commentaire de
`lnwTypFuerKunde`) — « le nom déduit le gabarit quand la fiche n'en porte
pas un des trois ; le choix humain reste ouvert sinon, parmi les trois
seulement. »

**Verdict : SOLL_TO_DECIDE, à trancher par le propriétaire avant le chapitre 17
(S084-S091), jamais par cette session.** Deux lectures possibles, ni l'une
ni l'autre n'étant un bug :

- **(a)** créer TROIS fiches client distinctes dans Kunden-Stammdaten (même
  entreprise, trois enregistrements, un `lnwTyp` différent chacun), pour que
  A/B/C divergent comme la fixture le veut ;
- **(b)** jouer les trois sous un seul client avec UN SEUL `lnwTyp`
  partagé, et traiter le « scan papier » de B comme un choix **manuel** de
  l'utilisateur à l'envoi (refus du gabarit proposé), indépendant du champ
  `lnwTyp`.

Rien dans le code n'empêche (a) ; rien ne prouve que la fixture l'attendait.
**À vérifier à l'écran au chapitre 17, jamais supposé ici.**

---

*Fichier machine-lisible : `PARAMETRES-GELES.json`. Toute mesure des
chapitres 17-19 (LNW) et 23-25 (coordination, coûts) doit relire ce point 8
avant de juger une instance PASS/FAILED.*
