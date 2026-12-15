# MOTOR-ECHT — le vrai moteur de l'app, dans la page

## 1. En bref

- `stadt/motor-echt.gen.js` est **le code de l'app, tel quel**, mis dans un seul fichier pour la page. Il pose `window.ZS_ECHT`.
- Rien n'est recopié à la main, rien n'est recalculé. Un outil (rolldown, déjà dans `node_modules`) prend les fichiers de `src/` et les colle.
- Rien sous `src/` ni `supabase/` n'est modifié. Le fichier fait 271,9 Ko (limite 600 Ko). Il ne parle à aucun serveur.
- Toutes les clés (Schalter) sont **AUS** au départ : l'app « d'hier ». La page allume une clé avec `ZS_ECHT.schalter.setzen(nom, true)` et voit ce que le moteur fait alors.
- La paie n'est pas dans le fichier. La Machbarkeit non plus. La construction s'arrête en erreur si l'une des deux y entre.

## 2. Construire et vérifier

```
node scripts/planspiel-1215/motor-bauen.mjs                              # écrit docs/planspiel-1215/stadt/motor-echt.gen.js
node scripts/planspiel-1215/motor-bauen.mjs --pruefen                    # n'écrit rien ; erreur si le fichier n'est plus à jour
TZ=UTC node scripts/planspiel-1215/motor-pruefen.mjs                     # contrôle a–g ; code de sortie ≠ 0 au moindre écart
TZ=Europe/Berlin node scripts/planspiel-1215/motor-pruefen.mjs           # doit finir par la même ligne « Empreinte »
node scripts/planspiel-1215/motor-bauen.mjs --mit-feiertagskalender      # variante AVEC le calendrier (voir § 7, point 1)
```

Le contrôle charge le fichier généré comme un navigateur (un faux `window`, rien d'autre). Il compare aussi 28 résultats avec les modules de l'app chargés directement dans node : ce sont les mêmes.

## 3. Brancher dans la page

- Ajouter `<script src="stadt/motor-echt.gen.js"></script>` dans `index.html`, avant `stadt/kern.js` et les couches.
- `scripts/planspiel-1215/bauen.mjs` ne le met pas encore en ligne dans la page publiée : il lui faut une ligne de plus, comme pour `stadt/kern.js`. Ce fichier n'a pas été touché. La ligne, avec une **fonction** (un texte inséré par `.replace(marque, texte)` est relu par JavaScript : `$&`, `$'`, `` $` `` et `$$` y seraient remplacés) :
  ``.replace('<script src="stadt/motor-echt.gen.js"></script>', () => `<script>\n${r("stadt/motor-echt.gen.js")}</script>`)``
- Le fichier est un script classique : pas de `import`, pas de `export`, pas de `eval`, pas de réseau.
- Il peut être mis en ligne dans un bloc `<script>` : la construction échoue s'il contient `</script` ou `<!--`, et elle imprime le nombre de séquences `$` spéciales (aujourd'hui 0).
- La page publiée grossit de 278 429 octets (elle en fait 2 353 629 aujourd'hui).
- Essai fait une fois dans un vrai navigateur (Chromium sans tête, hors dépôt), par `<script src>` puis mis en ligne par la ligne ci-dessus : mêmes valeurs que le contrôle (Lücke 69, Engpass 3, 48 et 53 Abläufe, 162 liens, empreinte 997f82ea), `ZS_ECHT` est le seul nom ajouté à `window`, aucune requête, aucune erreur.

## 4. Les clés (Schalter)

`ZS_ECHT.schalter` est une **table en mémoire**. Elle remplace la carte que l'app lit dans `app_config`. Même règle que l'app : seul le texte `"an"` allume.

| Appel | Ce que ça fait | Retour (exemple réel) |
|---|---|---|
| `schalter.setzen(name, an)` | `true` allume, `false` éteint (un texte est posé tel quel) | `{"zwilling:q1_konzept_1213":"an"}` (toute la table) |
| `schalter.an(name)` | la clé est-elle allumée ? | `true` / `false` |
| `schalter.alle()` | toute la table | `{}` au départ |
| `schalter.NAMEN` | les noms utiles, lus dans le code | `{ kette, q1, fristenWirken, fristenPortee, fristenF2b, katalog1204, drahtQe, starter: { antragArt, urlaubStornoEnde, ketteStart, regelServer }, autopilot }` |

Les clés que le code empaqueté lit, et ce qu'elles changent :

| Clé | AUS (l'app d'hier) | AN |
|---|---|---|
| `zwilling:stundenkette_1213` | l'écran « Kette der Stunde » n'existe pas | l'écran existe. Les fonctions de la Kette ne lisent pas cette clé |
| `zwilling:q1_konzept_1213` | chaque maillon garde son propre Soll | le Soll est plafonné par le maillon d'avant (`gedeckelt`), chaque profil reçoit son budget de perte (`budget_h`), 3 Fristen de plus, la boucle de réglage agit |
| `zwilling:fristen_wirken_1213` | une Frist réglée n'agit pas | `fristen.wirkt` rend la valeur réglée |
| `zwilling:f2b_fristen_1213` | 11 Fristen connues | 26 |
| `zwilling:fristen_portee_1213` | portée « firma » seule chez les lecteurs de l'app | portées projet et profil passées par les lecteurs |
| `zwilling:regler_eine_seite_1213` | le Soll d'une Bedingung vaut 0 | le Soll réglé par la Leitung compte dans `kette.profilGewichte` (option `leitung`) |
| `hotfix:wirkung_datum_1215` | `kette.querWirkung` sur les 4 dernières semaines | la variante datée |
| `zwilling:katalog_1204` | 48 Abläufe (instantané du 28.11) | 53 Abläufe (instantané du 04.12) |
| `netz:antrag_art_1204` | une demande touche aussi S08 et S10 (pas de sorte) | S05, S08, S09, S10 portent la sorte (`art`) : une demande, un seul Ablauf |
| `netz:urlaub_storno_ende_1204`, `netz:kette_start_d2_1204`, `netz:regel_server_1204` | le serveur ne voit pas ces faits | le serveur les voit. `netz.reaktion` répond dans les deux cas dès qu'on lui passe le fait |
| `netz:draht_qe_1202`, `fuhrpark:adac_frist_1204`, `material:miete_ende_server_1204`, `material:bestand_niedrig_server_1204`, `fuhrpark:fuehrerschein_d2_1204`, `netz:signale_server_plan_1204`, `ln:offenbach_signal_1208`, `autopilot:verw_1214`, `autopilot:res_1214` | 162 liens proposés | des liens de plus dans `netz.draehte()` |
| `netz:profil_empfang_1206`, `netz:profil_teile_1206` | une étape = une tâche | étapes par profil et par parties dans `netz.stand` |
| `zwilling:autopilot_1214` | la Selbstständigkeit n'existe pas | elle existe ; le domaine `netz` suit cette clé seule |
| `autopilot:<domaine>_1214` | le domaine n'a pas de niveau | le domaine lit son niveau |
| `hotfix:lesbar_1215` | « 661 Aktionen laufen von allein … » | « 661 Aktionen dürfen von allein laufen (eingestellt) … » |

La table de la page **n'est pas** la carte de la production. Elle dit seulement : « si cette clé était allumée ».

## 5. Les fonctions, une par une

Forme de chaque ligne : **nom** — à quoi elle sert dans l'app · `appel` · retour (exemple réel imprimé par le contrôle, raccourci) · clé.
Le monde des exemples est le monde d'exercice de `zahlen.mjs` (3 Baustellen, erfunden).

### 5.1 `ZS_ECHT.kette` — la chaîne des heures et son Soll

Fichiers : `stundenKette.js`, `leitstand/kette.js`, `reglerPremium/modellVoll.js`, `q1Konzept/q1Konzept.js` (tous sous `src/modules/zwillingRegler/`).

- **`GLIEDER`, `BEDINGUNGEN`, `STARTWERTE`, `SOLL_QUELLEN`** — les 7 maillons, les 8 conditions, les parts de départ, les 6 sources du Soll. `STARTWERTE` = `{"2":1,"3":0.97,"4":0.97,"5":0.95,"6":0.95,"7":0.95}`. Clé : aucune.
- **`summe`** — écran « Kette der Stunde » et Leitstand : additionne la chaîne de plusieurs projets.
  `kette.summe({ "<projet>": { glieder: { 1: { stunden, quelle?, stand?, geschaetzt? }, … } } })`
  → `{ glieder: [7 × …], luecke: 69, engpass: 3, projekte: [3 × …] }` ; un maillon : `{"nr":3,"key":"bestaetigt","label":"Bestätigt","profil":"einsatzleiter","modul":"Bestätigung","gemessen":true,"stunden":211.5,"wirksam":211.5,"verlust":69,"geschaetzt":false,"stand":"2026-12-14T05:30:00+01:00","quelle":"Bestätigung","jeProjekt":[{"projekt":"Baustelle A (erfunden)","verlust":51},{"projekt":"Baustelle C (erfunden)","verlust":18}]}`. Un maillon non mesuré a `stunden: null`, jamais 0. Clé : `zwilling:stundenkette_1213` allume l'écran.
- **`rechnen`** — la même chose pour UN projet. `kette.rechnen({ glieder: {…} })` → `{ glieder: [7], "basis":127.5,"ende":76.5,"luecke":51,"engpass":3,"vollstaendig":false }`.
- **`sollJeGlied`** — le Soll d'un maillon en heures. `kette.sollJeGlied(280.5, 0.97)` → `272.1`.
- **`sollAbleiten`** — choisit la première source présente (Leitung, Vertrag, Fristen, Gesamt, Historie, Start). `kette.sollAbleiten({ leitung, vertrag, fristen, gesamt, historie, start })` → `{"wert":0.97,"quelle":"start","rang":6,"label":"Startwert des Konzepts","stand":null,"bestaetigt":false}`.
- **`historienSoll`** — le meilleur niveau déjà tenu (médiane des 4 meilleures de 12 semaines). `kette.historienSoll([0.7,0.74,0.75,0.754])` → `0.745` ; `null` sous 4 semaines.
- **`sollBewertung`** — ce que l'historique dit d'un Soll. `kette.sollBewertung(werte, soll)` → `{"erreichbar":0.745,"gehalten":false,"nieErreicht":false,"vorschlag":null,"wochen":4}`.
- **`wochenZeile`** — la ligne que l'app écrit dans l'historique de la semaine. `kette.wochenZeile("2026-12-14", kette)` → `{"montag":"2026-12-14","glieder":{"1":280.5,"2":280.5,"3":211.5,"4":null,"5":null,"6":null,"7":null}}`.
- **`anteileAusHistorie`** — relit l'historique en parts. `kette.anteileAusHistorie([{ montag, glied, stunden }, …])` → `{"2":[1],"3":[0.7540106951871658]}`. Clé lue : `hotfix:wirkung_datum_1215`.
- **`messbareGlieder`** — les maillons mesurés. `kette.messbareGlieder(kette)` → `[1,2,3]`.
- **`sollJeGliederVoll`** — Leitstand et Regler : **le Soll de chaque maillon**. C'est le point de réglage.
  `kette.sollJeGliederVoll(serverSoll, anteile, { vertrag?, gemessen?: Set, fristen? })` ; `serverSoll` = ce que la Leitung a réglé : `[{ ziel: "glied:3" | "gesamt", einheit: "anteil", wert: 0.9, stand, art }]`
  → `{ "2": …, "3": {"wert":0.9,"quelle":"leitung","rang":1,"label":"Von der Leitung festgelegt","stand":"2026-12-14T05:30:00+01:00","bestaetigt":false,"erreichbar":null,"gehalten":false,"nieErreicht":false,"vorschlag":null,"wochen":1,"messbar":true}, … "7": … }`. Clé lue : `zwilling:q1_konzept_1213` (AN : plafond `gedeckelt`).
- **`gliederZiele`** — onglet « Glieder » du Regler (premium) : les maillons comme objectifs. `kette.gliederZiele(anteile, soll)`
  → `{ glieder: [6 × …], gemessen: 2, unter: 1, engpass: 3, ungemessen: [4 × …] }` ; un maillon : `{"nr":3,"key":"bestaetigt","label":"Bestätigt","profil":"einsatzleiter","modul":"Bestätigung","ist":0.7540106951871658,"soll":0.9,"quelle":"leitung","erreichbar":null,"verlauf":[0.7540106951871658],"gapPkt":-14.6,"stand":"gefahr","engpass":true,"nieErreicht":false,"enger":false,"vorschlag":null}`. Clé : l'écran est sous `zwilling:regler_premium_1213` et `zwilling:leitstand_voll_1213`.
- **`gesamtZiel`** — même onglet : le Soll général. `kette.gesamtZiel(anteile, serverSoll)` → `{"bis":3,"bisLabel":"Bestätigt","ist":0.7540106951871658,"soll":0.95,"quelle":"leitung","erreichbar":null,"gapPkt":-19.6}`.
- **`querWirkung`** — même onglet : ce qu'un point gagné sur un maillon donne en aval. `kette.querWirkung(anteile, nr)` → `[{"nr":4,"label":"Durchgeführt","pkt":0.97}]` ; `null` sans 2 semaines communes. Clé lue : `hotfix:wirkung_datum_1215`.
- **`gliedTrend`** — la tendance d'un maillon. `kette.gliedTrend([0.7,0.74,0.75,0.754])` → `{"werte":[70,74,75,75.4],"delta":3.2}` ; `null` sous 4 semaines.
- **`profilGewichte`** (= `profilSollAusGesamt`) — Leitstand : le Soll, l'Ist et le poids de chaque profil. `kette.profilGewichte(kette, soll, bedingungen, { leitung? })`
  → `{"einsatzleiter":{"soll_h":252.5,"ist_h":211.5,"verlust_h":69,"gewicht":1,"glieder":[2,3],"budget_h":28,"soll_quelle":"leitung"}}` (`budget_h` et `soll_quelle` : clé `zwilling:q1_konzept_1213` AN seulement).
- **`engpassNachSoll`** — Leitstand : le goulot = le plus grand écart au Soll. `kette.engpassNachSoll(kette, soll)` → `{"engpass":3,"luecke_h":41}`. Dans l'app, appelée seulement clé `zwilling:q1_konzept_1213` AN.
- **`mitSollEngpass`** (= `ketteMitSollEngpass`) — la chaîne avec ce goulot. `kette.mitSollEngpass(kette, soll)` → la chaîne, plus `{"engpass":3,"engpassLuecke":41,"sollLuecke":{"3":41}}`. Même clé.
- **`sollLuecken`** — l'écart au Soll de chaque maillon mesuré. `kette.sollLuecken(kette, soll)` → `{"3":60.6}`. Même clé.
- **`gesamtAbgeleitet`** — le Soll général descendu à chaque maillon. `kette.gesamtAbgeleitet(0.95, kette.STARTWERTE)` → `{"2":1,"3":0.97,"4":0.97,"5":0.95,"6":0.95,"7":0.95}`. Même clé.
- **`verlustBudget`** — la perte permise par maillon, en heures. `kette.verlustBudget(soll, basis)` → `{"2":0,"3":28,"4":0,"5":0,"6":0,"7":0}`. Même clé.
- **`frische`, `frischeText`** — l'âge d'une mesure. `kette.frische(stand, jetzt)` → `{"stufe":"frisch","minuten":240}` ; `kette.frischeText(f)` → `vor 4 Std.`.

**Le réglage vu par le contrôle** (Soll du maillon 3 : 0,97 → 0,90) : écart du maillon 3 de −21,6 à −14,6 points ; Soll de l'Einsatzleitung de 272,1 à 252,5 Std. ; goulot de 60,6 à 41 Std. sous le Soll ; clé `zwilling:q1_konzept_1213` AN : les maillons 4 à 7 passent à 0,90 (`gedeckelt`), la perte permise du maillon 3 passe de 8,4 à 28 Std.

### 5.2 `ZS_ECHT.fristen` — les délais

Fichiers : `leitstand/fristenWirken.js`, `reglerPremium/modellVoll.js`.

- **`ARTEN`, `PORTEES`** — onglet « Fristen » du Regler : les sortes et les portées. `[["objektiv","Ziel"],["schritt","Schritt"],["relance","Erinnerung"],["vorwarnung","Vorwarnung"],["veraltet","Veraltet nach"]]` · `[["firma","Firma"],["projekt","Projekt"],["profil","Profil"]]`.
- **`KATALOG_HIER`** — les 11 Fristen d'hier (constante).
- **`katalog`** — onglet « Fristen » : les Fristen connues. `fristen.katalog()` → 11 lignes (26 avec `zwilling:f2b_fristen_1213`, 29 avec `zwilling:q1_konzept_1213` en plus) ; une ligne : `{"art":"objektiv","element":"ln_3t","einheit":"werktage","hier":3,"wo":"Ziel LN: Versand nach der Woche"}`.
- **`zeilen`** — même onglet : chaque Frist avec ce qui est réglé, les réglées d'abord. `fristen.zeilen(liste, katalog?)` → `[{"art":"objektiv","element":"ln_3t","einheit":"werktage","hier":3,"wo":"Ziel LN: Versand nach der Woche","i":7,"bereich":"Ziel LN","titel":"Versand nach der Woche","eigene":[…2 réglages…],"frei":true}, …]`.
- **`setzen`** — pose les Fristen réglées (dans l'app : après la lecture du serveur). `fristen.setzen([{ art, element, einheit, wert, portee: "firma"|"projekt"|"profil", portee_ref?, aktiv? }])` ; `fristen.setzen(null)` les oublie. Retour : rien.
- **`stand`** — les Fristen posées. `fristen.stand()` → la liste, ou `null`.
- **`gefunden`** — la Frist réglée qui vaut (profil, puis projet, puis firma). `fristen.gefunden(art, element, { projekt?, profil? })` → `{"art":"objektiv","element":"ln_3t","einheit":"werktage","wert":2,"portee":"profil","portee_ref":"lnb","aktiv":true}` ou `null`.
- **`wirkt`** — lue par le moteur des Abläufe (échéance d'une étape) et par la file des décisions : la valeur qui agit. `fristen.wirkt(art, element, hier, { einheit = "werktage", projekt?, profil? })` → un nombre. Exemple réel : rien réglé `3` · réglé à 5 mais clé AUS `3` · clé AN `5` · pour le profil lnb `2` · autre unité demandée `3`. Clé : `zwilling:fristen_wirken_1213`.

### 5.3 `ZS_ECHT.netz` — le réseau des Abläufe

Fichiers : `src/lib/zwilling/netzBasis.js`, `verdrahtungKern.js`, `ablaufNetz.js`, `katalog.js`, `drahtVorschlaege.js` (et les 5 fichiers `draht*.js`), `src/modules/tagesbericht/wasWaere.js`, plus trois instantanés générés de l'app : `netzKern.gen.json` (46 signaux, 8 démarreurs), `katalogModelle.gen.json` (48 Abläufe), `katalogModelle-1204.gen.json` (53 Abläufe).

- **`STUFE`, `STUFE_FREIGEGEBEN`, `STUFE_STANDARD`, `SCHUTZ`, `WIRKUNG`, `QUELLE`** — les niveaux d'un lien et ses garde-fous. `STUFE` = `{AUS:0, VORSCHLAGEN:1, EINSPRUCH:2, AUTOMATISCH:3}` · `STUFE_FREIGEGEBEN` = `1` · `SCHUTZ` = `{"paie":0,"person":2,"geld":1,"kunde":1,"unumkehrbar":1}`.
- **`modelle`, `funktionen`** — les modèles d'Ablauf et les fonctions de l'instantané. `netz.modelle()` → `[{"id":"abwesenheit_ersatz","version":2,"archiviert":false,"ergaenzung":true,"schritte":[{"nr":1,"funktion_id":"verwaltung","frist_werktage":1}, …]}, …]` · `netz.funktionen()` → `[{"id":"buchhaltung","abteilung":"master"}, …]` (17). Clé : `zwilling:katalog_1204`.
- **`signalRegister`** — le registre des signaux (instantané). `netz.signalRegister()` → 46 × `{"typ":"schicht_problem","familie":"file","stand":"zugeordnet","funktion_id":"einsatzleitung","aufgabe":"Baustelle verfolgen"}` ; états : 33 zugeordnet, 5 ohne_aufgabe, 4 ohne_funktion, 4 paie (un signal de paie reste un nom, sans fonction).
- **`starter`** — les 8 démarreurs vus du serveur. `netz.starter()` → 8 × `{"quelle":"kette:aufnahme","art":null,"draht":"S12","ablauf":"neueinstellung","wirkung":"startet","schalter":"netz:kette_start_d2_1204","migration":"20261204200210","schutz":"person"}`.
- **`draehte`** — les liens proposés, composés depuis la table des clés comme le fait la fonction edge `netz-vorschlaege`. `netz.draehte()` → 162 × `{"id":"S09","von":"glocke:antrag_neu","nach":"vorschuss","wirkung":"startet","serverPruefbar":false,"art":"vorschuss","wenn":"Antragsart Vorschuss","schutz":["geld"]}`.
- **`bauen`** — le réseau lisible hors ligne (COLLE : assemble les sources par `netzBasis.js#netzBauen`). `netz.bauen({ stichtag?, aufgaben?, unter?, ketteStart?, quellen? })`
  → `{ funktionen[17], aufgaben: null, ablaeufe[53], signalRegeln[38], ketten[10], verknuepfungen[107], kanten[396], nichtGelesen: ["aufgaben"], stichtag }` (48 Abläufe clé `zwilling:katalog_1204` AUS). Un Ablauf : `{"id":"abwesenheit_ersatz","name":"abwesenheit_ersatz","version":2,"schritte":[{"nr":1,"funktion_id":"verwaltung","titel":"","frist_werktage":1,"aufgabe_id":null}, …],"archiviert":false}`.
- **`verdrahten`** — le câblage du jour (le noyau que lit aussi la fonction edge). `netz.verdrahten({ stichtag?, aufgaben?, funktionen?, ablaeufe?, draehte? })`
  → `{ signale, schritte, meldet, startet[162], befunde, fingerabdruck: "997f82ea", stichtag, nichtGelesen: ["aufgaben"] }` ; un lien : `{"id":"S01","von":"kalender:woechentlich","nach":"wochenplan_bestaetigung","nr":null,"wirkung":"startet","wenn":"jede KW, sobald der Plan gesendet wird","schutz":[],"frage":null}`.
- **`reaktion`** — ce que le réseau ferait pour UN fait. N'écrit rien. `netz.reaktion(verdrahtung, { quelle, typ, objekt?, art? }, { einstellungen?: { <lien>: 0..3 }, laufend?: [{ ablauf, anlass }] })`
  → `{"fakt":"kette:erneuerung_nachweis","anlass":"erneuerung_nachweis:uebung-1","vorschlaege":[{"tun":"starten","ablauf":"nachweis_ablauf","draht":"S17","wenn":null,"anlass":"erneuerung_nachweis:uebung-1","stufe":1,"gewollt":1,"gruende":[],"laufendGelesen":false}],"schreibt":false}`.
- **`stufeVon`** — le niveau effectif d'un lien ; `reaktion` l'appelle (passage serveur), et l'écran des liens du Netz applique la même règle avec `SCHUTZ` et `STUFE_FREIGEGEBEN`. `netz.stufeVon(lien, { <id>: n })` → `0→{"gewollt":0,"stufe":0,"gruende":[]}` · `1→{"gewollt":1,"stufe":1,"gruende":[]}` · `3→{"gewollt":3,"stufe":1,"gruende":["nicht_freigegeben"]}` ; lien protégé « person » réglé à 3 : `{"gewollt":3,"stufe":1,"gruende":["schutz:person","nicht_freigegeben"]}`.
- **`ausfallWirkung`** — « Was wäre, wenn? » dans le Cockpit : ce qui bloque si une fonction manque. `netz.ausfallWirkung(netz, "verwaltung")` → `{ gelesen: true, funktion: "verwaltung", betroffen: [14 × {"ablauf":"abwesenheit_ersatz","nr":1,"dahinter":3,"folgeSignale":["ende:abwesenheit_ersatz"]}], signale: ["ma_nicht_planbar","kontrolle_offen","pflicht_vor_einsatz","nachweis_laeuft_ab","dokument_auffaelligkeit"] }`. Clé de l'écran : `zwilling:was_waere_1203`.
- **`simNetz`** — le réseau de simulation de l'app (un fait choisi démarre SON Ablauf : `draht:<id>` ; jamais un lien protégé « paie »). `netz.simNetz({ unter?, ketteStart? })` → un réseau : 53 Abläufe, 98 liens ; un lien : `{"art":"startet","von":"draht:S02","nach":"schicht_tausch","notiz":null}`.
- **`katalogQuelle`** — quel instantané est lu. `netz.katalogQuelle()` → `"2811"` ou `"1204"`. Clé : `zwilling:katalog_1204`.
- **`katalogSchritte`** — le catalogue unifié : toutes les étapes d'un Ablauf (modèle, puis chaînes). `netz.katalogSchritte("vorschuss")` → 3 × `{"seite":"modell","ablauf":"vorschuss","nr":1,"funktion":"personal_lohn","frist":1,"ende":null,"aktion":"vorbereiten","endSignal":"schritt:vorschuss#2","schutz":["paie","person"],"kette":null,"ketteSchritt":null,"bedingung":null,"zu":null}`.
- **`katalogKette`** — la chaîne du code qui exécute un Ablauf. `netz.katalogKette("abwesenheit_ersatz")` → `{"ketten":["abwesenheit"],"motiv":null}`.
- **`ausfuehrendeKette`** — la même, vue du réseau. `netz.ausfuehrendeKette(netz, "abwesenheit_ersatz")` → `{"ablauf":"abwesenheit_ersatz","ketten":["abwesenheit"],"quelle":"verknuepfung","motiv":null,"bekannt":["abwesenheit"]}`. Aucun écran de l'app ne l'appelle (bancs seulement).
- **`pruefen`** — le contrôle du réseau. `netz.pruefen(netz)` → liste de constats `{"code":"nicht_gelesen","schwere":"hinweis","text":"Quelle nicht gelesen","quelle":"aufgaben"}`. Aucun écran de l'app ne l'appelle. **Attention** : sur le réseau hors ligne, les constats sur les liens (96 « verknuepfung_ungueltig », etc.) ne veulent rien dire : les liens y sont ceux de la simulation (`draht:<id>`), pas des signaux.
- **`stand`** — l'état des Abläufe en cours et la charge de chaque fonction. `netz.stand(netz, { dossiers, todos, heute })` → `{"gelesen":false,"quelle":"dossiers","laeufe":[],"jeFunktion":{}}` tant que la page ne passe pas de dossiers (le monde d'exercice n'en a pas). Aucun écran de l'app ne l'appelle (bancs seulement).

Les 8 démarreurs, vus par le contrôle (clés des démarreurs AN) : S08 urlaub → `urlaub_antrag` · S05 krank → `abwesenheit_ersatz` · S09 vorschuss → `vorschuss` · S10 gespraech → `mitarbeitergespraech` · B05 → beenden `urlaub_antrag` · S12 → `neueinstellung` · S17 → `nachweis_ablauf` · S02 → `schicht_tausch`. Chacun : une seule proposition, niveau 1.

### 5.4 `ZS_ECHT.selbst` — la Selbstständigkeit (ce que le client sait)

Fichiers : `selbst/selbst.js`, `src/lib/autopilot/autopilot.js`.

- **`STUFEN`, `BEREICHE`, `TEXT`** — page « Selbstständigkeit » : les 5 phrases, les 10 Bereiche, les textes. `STUFEN` = `1 « Ich informiere » · 2 « Ich schlage vor » · 3 « Ich mache es nach deinem Ja » · 4 « Ich mache es selbst, du kannst widersprechen » · 5 « Ich passe auch meine Schwellen an »`.
- **`an`** — la page existe-t-elle ? `selbst.an()` → `false` / `true`. Clé : `zwilling:autopilot_1214`.
- **`vorschauSatz`** — même page : la phrase de l'aperçu, à partir des nombres que le serveur rend. `selbst.vorschauSatz({ allein, bleiben, nach_ja?, warum: { lohn, projekte, eigene, zeilen, bereich, stufe } })` → `661 Aktionen laufen von allein · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn` ; clé `hotfix:lesbar_1215` AN : `661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn` (= registre Z-REG-01).
- **`DOMAENEN`, `REGEL`, `domaeneSchalter`** — les 8 domaines des fenêtres (`netz, plan, terrain, ln, geld, res, verw, komm`), la règle `{VORSCHLAG:2, NACH_JA:3, ALLEIN:4}`, le nom de la clé d'un domaine : `selbst.domaeneSchalter("plan")` → `autopilot:plan_1214`.
- **`domaeneAn`** — un domaine est-il allumé ? `selbst.domaeneAn("plan")` → `true` si la clé maîtresse ET la clé du domaine sont AN (`netz` : la maîtresse seule). `"lohn"` : toujours `false`.
- **`stufenSetzen`** — pose les niveaux lus (dans l'app : après la lecture du serveur). `selbst.stufenSetzen({ netz: 4, plan: 3, terrain: 2 })` ; `null` les oublie.
- **`stufe`** — le niveau 1–5 d'un domaine. `selbst.stufe("plan")` → `3`, ou `null` (clé AUS, domaine inconnu, niveaux non posés).
- **`darf`** — le domaine peut-il faire ce geste ? `selbst.darf("plan", 3)` → `true` (prépare et attend un Ja) · `selbst.darf("plan")` → `false` (4 = agir seul).

### 5.5 `ZS_ECHT.vertretung` — la Vertretung proposée

Fichier : `vertretungVorschlag.js`. Écran « Verteilung ». Clé de l'écran : `zwilling:katalog_ueberall_1213`.

- **`vorschlag`** — la proposition pour une ligne, seulement si rien n'est réglé. `vertretung.vorschlag({ profil, vertretung? })` → `"teamleiter"` pour `einsatzleiter` ; `null` si déjà réglée ou profil inconnu.
- **`offene`** — les propositions encore ouvertes. `vertretung.offene([{ profil, vertretung? }, …])` → `[{"profil":"einsatzleiter","vorschlag":"teamleiter"},{"profil":"fuhrpark","vorschlag":"kraftstoff"}]`.

### 5.6 `ZS_ECHT.regelschleife` — Hebel starten → wirkt / wirkt nicht

Fichier : `q1Konzept/regelschleife.js`. Écran : la boucle de réglage du Leitstand premium (`RegelSchleife.jsx`). Clé : `zwilling:q1_konzept_1213`. L'horloge est toujours passée par l'appelant (`jetzt`).

- **`schritt`** — un pas de la boucle. `regelschleife.schritt(vorher | null, { kette: kette.mitSollEngpass(…), aus: [], jetzt })`
  → `{"stand":"vorschlag","glied":3,"luecke":60.6,"start_luecke":60.6,"hebel":{"regel":"glied:3","text":"Ersatz vorschlagen / Ersetzen","view":"unbest","anker":null,"katalog":"7b53b1dddf","gewicht":0,"profil":"einsatzleiter"},"vorheriger":null,"gestartet":null,"versucht":[],"messungen":[{"zeit":"2026-12-14T06:00:00.000Z","luecke":60.6}]}`. `stand` : `ruhig`, `vorschlag`, `laeuft`, `wirkt`, `wirkt_nicht`, `geschlossen`, `ohne_hebel`.
- **`starten`** — la personne lance le levier. `regelschleife.starten(zustand, jetzt)` → le même état, `stand: "laeuft"`, `gestartet` posé.
- **`besterHebel`, `gliedHebel`** — le levier proposé pour un maillon. `regelschleife.gliedHebel(2)` → `{"regel":"glied:2","text":"Ersatz vorschlagen / Ersetzen","view":"plan","anker":null,"katalog":"7b53b1dddf","gewicht":0,"profil":"einsatzleiter"}`.
- **`GLIED_VIEW`, `MESS_ABSTAND_MS`** — la vue de chaque maillon ; l'écart entre deux mesures qui comptent (72000000 ms = 20 Std.).

La suite vue par le contrôle : `vorschlag` (60,6 Std.) → `laeuft` → le Soll passe à 0,90 : `wirkt` (41 Std.) → plus d'écart : `geschlossen`. Autre chemin : deux mesures sans recul → `wirkt_nicht`, et le levier suivant est proposé (« Plan senden »).
Dans l'app, `aus` est la liste des exceptions du Leitstand. Elle n'est pas dans le paquet : avec `aus: []`, la boucle propose le levier du profil qui tient le maillon.

### 5.7 `ZS_ECHT.version`

`{ stand: "2026-12-15T…Z" (date de construction), kalender: false | true, quellen: [les fichiers de l'app empaquetés] }`.

## 6. Les remplaçants (ce qui n'est pas le code de l'app)

| Fichier de l'app | Remplacé par | Pourquoi |
|---|---|---|
| `src/data/backendFlag.js` | une table de clés en mémoire (6 lignes dans `motor-bauen.mjs`) : `schalterAn`, `readFromKarte`, `_readFromFuerBank`, mêmes noms et même règle que l'app | le vrai fichier lit `app_config` et tire Supabase et les magasins |
| `src/supabase.js` | un objet dont toute porte répond « refus » | pas de serveur ; la valeur d'hier reste |

La colle de `motor-eingang.mjs` (marquée COLLE, aucune valeur calculée) : `schalter.setzen`, le choix de l'instantané (48 ou 53), `netz.draehte` (copie des lignes 68–74 et 100 de la fonction edge), les règles de signal (la ligne de `signalRegister.js#netzSignalRegeln` appliquée à l'instantané), `netz.bauen`, `netz.verdrahten`, `netz.simNetz` (arguments par défaut).

Réglages de l'empaqueteur : geler un objet (`Object.freeze`) et lire une propriété sont tenus pour sans effet, pour retirer les tables que personne n'utilise. Les interrupteurs de build de l'app (`build-schalter.json`) sont posés comme en production ; aujourd'hui le paquet standard n'en lit aucun.

## 7. Ce qui n'a PAS pu entrer, et pourquoi

1. **La simulation datée** (`simuliereSignal`, `istWerktag`, `werktagePlus`, et les scénarios « Was wäre, wenn » qui s'en servent). Elle compte en jours ouvrés. Le calendrier des jours fériés est dans `src/lib/feiertageLand.js`, et ce fichier importe un module de paie (`src/lib/lohnEinstellungenWirkung.js`). Règle reçue : un module qui importe la paie n'est pas empaqueté. **Décision à prendre par la coordinatrice.** Avec `--mit-feiertagskalender`, seules la fonction `feiertageLand` (jours fériés légaux d'un Land) et la liste des 16 Länder entrent ; le module de paie reste dehors (la construction le vérifie). Cette variante est testée : 304,1 Ko, contrôle bon dans les deux fuseaux, `netz.simuliereSignal(netz.simNetz({ ketteStart: true }), { signal: "draht:S17", am: "2026-12-14" })` → 4 étapes, fin le 24.12.2026. Elle apporte aussi 15,7 Ko de constantes du Tagesbericht que rien n'utilise.
2. **Mesurer la Kette depuis le Wochenplan** (`wocheMessen`, `wochenMessen`, `bedingungsEinsaetze`, `wocheMessenVoll`, `ketteVoll`). Elles passent par `src/lib/woche.js`, qui importe la paie (`src/lib/lohn.js`). La page donne donc les heures par maillon, comme `zahlen.mjs`.
3. **L'aperçu chiffré de la Selbstständigkeit** (combien d'actions par niveau 1, 2, 3, 4 sur les 1535 lignes, le niveau d'une ligne, ses plafonds). Ce calcul est au serveur, en SQL : `zwilling_selbst_vorschau()`, `zwilling_selbst_stufe_mit()`, `zwilling_autonomie_grenze()` (`supabase/migrations/20261214120200_autopilot_autonomie.sql`). Le client ne fait que lire le résultat et écrire la phrase. Le refaire en JavaScript serait un second moteur. Ce qui se compte sans moteur : 765 actions au catalogue = 661 + 104.
4. **Le registre des signaux vivant** (`signalRegister.js`). Il tire toute l'app, paie comprise. Le paquet lit l'instantané généré `netzKern.gen.json`, comme la fonction edge. `node scripts/netz-kern-generieren.mjs --pruefen` dit qu'il est à jour.
5. **La liste des faits à simuler** (`wasWaere.js#ereignisListe`). Elle a besoin du nom de chaque Ablauf (table du serveur). L'instantané n'a que les ids : la fonction échoue, elle n'est pas exposée.
6. **Les Aufgaben** (table du serveur). `aufgaben` vaut `null` = « nicht gelesen ». Les liens signal → étape (`meldet`) restent donc vides, sauf si la page passe des Aufgaben.
7. **Les objectifs des profils, les exceptions du Leitstand, l'Übung** (`leitstand/ziele.js#profilZieleVoll`, `leitstand/ausnahmen.js`, `uebung/`). Leur environnement tire Material, Unterkunft, Verwaltung et la paie. Non demandés ; coupés.
8. **Jamais dans le paquet** (la construction échoue sinon) : `machbarkeit.js`, `paar1215.js`, `variante.js`, `anker.js` (sous `src/lib/zwilling/`), `leitstand/simulator.js`, `leitstand/uebungswelt.js`, tout chemin qui dit `lohn`, `paie` ou `machbar`.

Possible plus tard, sans obstacle connu : `src/lib/zwilling/reglerSimulation.js` (rejouer un historique avec un autre réglage) et `netzLauf.js` (le passage serveur) n'importent rien de lourd. Ils demandent des données que le monde d'exercice n'a pas.

## 8. À savoir avant de dessiner

- **La paie reste grise.** Le moteur la protège lui-même : `SCHUTZ.paie = 0`, `netz.simNetz` écarte tout lien protégé « paie », `selbst.domaeneAn("lohn")` est toujours faux. Mais des NOMS de la paie existent dans les listes : le maillon 6 (profil `lohn`), la Frist « Ziel Lohn: Vorschüsse », la fonction `personal_lohn` dans des Abläufe, 4 signaux à l'état `paie`, la vue `lohnmonat`, et `vertretung.vorschlag({ profil: "lohn" })` répond comme dans l'app. La page ne doit proposer aucun geste sur ces lignes.
- **La Machbarkeit reste dehors.** Aucun code qui répond « peut-on prendre cet ordre » n'est dans le fichier. Il reste des NOMS, tous venus du code de l'app : dans la chaîne `neuer_auftrag`, l'étape `machbarkeit_entscheiden` (son texte « Machbarkeit des Auftrags prüfen und entscheiden », sa condition `machbarkeit_entschieden`, et le nom du fichier `lib/zwilling/machbarkeit.js#machbarkeit` écrit comme un simple texte) ; dans les 162 liens, le lien S20 (`glocke:machbarkeit_angenommen` → `neue_baustelle`). `netz.reaktion` répondrait à ce fait comme à un autre (« démarrer `neue_baustelle` ») : ce n'est pas une réponse de Machbarkeit, mais la page ne doit pas proposer ce fait comme geste.
- **Le niveau ouvert aujourd'hui est 1** (`STUFE_FREIGEGEBEN`). Un lien réglé à 2 ou 3 retombe à 1 et le dit (`nicht_freigegeben`). C'est une constante du code, pas un réglage d'écran.
- **Les modèles n'ont pas de nom** dans l'instantané : `name` vaut l'id, `titel` est vide.
- **Les heures** : les champs du code s'appellent `soll_h`, `ist_h`, `verlust_h`, `budget_h`, `luecke_h`. À l'écran, écrire « Std. ».
- **La table des clés de la page n'est pas la production.** Elle montre l'effet d'une clé, pas son état réel.
- **L'horloge.** Quatre fonctions prennent l'heure du navigateur si on ne la passe pas : `kette.frische(stand, jetzt)`, `regelschleife.schritt(…, { jetzt })`, `regelschleife.starten(zustand, jetzt)`, `fristen.setzen(liste, jetzt)`. Pour un monde d'exercice figé, toujours passer `jetzt` (le STAND de `zahlen.mjs`). `netz.bauen` et `netz.verdrahten` n'ont pas de date par défaut (`stichtag: null`).
- **Ce que le fichier touche dans le navigateur.** Il pose `window.ZS_ECHT`, rien d'autre. Clé `zwilling:fristen_wirken_1213` AN, `fristen.wirkt` lit (sans écrire) `localStorage["josan:anmelde-welt"]` et, si les Fristen posées ont plus de 10 minutes, lance la relecture de l'app : elle tombe sur le remplaçant de Supabase, rien ne change et rien ne part sur le réseau (vérifié). Pas de `document`, pas de minuterie, pas de `console`.
