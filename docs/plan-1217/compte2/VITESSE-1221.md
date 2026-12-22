# VITESSE-1221 — rapidité du serveur et de l'application (C2-VITESSE, 22.12.2026)

Demande du Chef : « la rapidité du serveur et de l'application. Mesurer d'abord, puis corriger ce qui est lent. Ne rien
promettre sans chiffre avant/après. » Base : `reprise/c2-hotfix-h81-1221` (prochaine prod). Rien n'a touché la vraie base :
toutes les mesures sont faites dans le monde de banc PGlite (données INVENTÉES), l'app sur un build factice local.

## 0. Méthode (rejouable)

* **Monde** : `scripts/r33/boot-bank/welt.mjs` (toutes les migrations, seed, 16 comptes de banc, 25 semaines de plan,
  8,3 Mo d'app_state), **grossi** par `scripts/c2-vitesse/gross.mjs` à une taille réaliste : les 53 Abläufe / 252 pas de la
  fixture du dépôt `ablaeufe-prod-20261207-nach-v1.json` (forme de la prod, aucun nom de personne), 84 chaînes d'escalade,
  80 versions, 3 000 actions du moteur, 800 Vorgänge, 252 Vorschläge, 600 lignes de Verlauf du Regler, 120 scénarios,
  40 réglages de Selbstständigkeit, 177 Stufen posées, 53 Stufen du Netz. Catalogue du Zwilling : 1 535 lignes (765 « aktion »).
* **Clés** : `read_from` = monde + les 1 505 clés AN de la prod (`controle/CLES-PROD-1330.tsv` « an » ∪ `CLES-AN-PROD.txt`).
* **Serveur** : `node scripts/c2-vitesse/zeit.mjs --cles <liste> --gross 1 [--sql <migration> --nach-an <clé>]` — compte
  Chefin, N appels (le 1er écarté), médiane/min/max, sha256 de la sortie (horodatages masqués) avant / migration posée clé
  AUS / clé AN. Morceaux : `scripts/c2-vitesse/teile.mjs --q "<sql>"`.
* **App** : `node scripts/c2-vitesse/app.mjs --dist <build factice> --cles <liste>` — Chromium, double PostgREST
  (`scripts/r33/boot-bank/pgrest.mjs`), connexion Chefin sur `/lage`, 390 et 1280, Europe/Berlin. Build factice :
  `VITE_SUPABASE_URL_STAGING=https://bank.supabase.co`, toutes les autres adresses `http://127.0.0.1:9`, 172 fichiers JS,
  0 hôte réel.
* PGlite est un Postgres WASM mono-fil : ses temps ne sont PAS ceux de la prod. Le rapport prod / banc observé est ≈ 1,7–2,6
  (prod 1 390 ms ↔ banc 538 ms ; 1 011 ↔ 561 ; 556 ↔ 326 ; 371 ↔ 161 ; 329 ↔ 137). Les gains sont donnés en banc, avant/après
  sur le même monde ; la prod est « nicht gemessen » tant que COORD2 n'a pas posé.

## 1. Serveur — les 5 RPC lentes

| RPC | prod 21.12 | banc AVANT (médiane) | cause trouvée | suite |
|---|---|---|---|---|
| `zwilling_selbststaendigkeit_lesen` | ≈ 1 390 ms | 463–538 ms | 3 × 765 appels ligne par ligne : `zwilling_selbst_bereich(id)` (comptes par Bereich), puis dans `zwilling_selbst_vorschau()` encore `zwilling_selbst_bereich` + `zwilling_autonomie_grenze` — fonctions SECURITY DEFINER + search_path, jamais « inlinées », replanifiées à chaque appel (≈ 0,26 ms l'appel au banc) | **P1, corrigé** |
| `netz_eskalation_lesen` | ≈ 1 011 ms | 490–590 ms | `netz_reglage_schutz(ablauf, nr)` sur chacun des 252 pas (≈ 2,2 ms l'un) : le juge des garde-fous (paie, argent, client, mots repliés, liste blanche) — `netz_motor_schutz` (0,4 ms), 4 × `netz_echt_alles_lohnwort` + jusqu'à 4 × `netz_schutz_wortliste` (expressions régulières), bloc EXCEPTION (sous-transaction) par pas | non corrigé (voir §1.2) |
| `zwilling_autonomie_einheitlich` | ≈ 556 ms | 296–339 ms | branche `einheitlich_ensemble_1217` (AN en prod) : `zwilling_netz_stufe(id)` (plpgsql : to_regclass + lecture de clé + requête) sur les 1 535 lignes ≈ 230 ms | **P1, corrigé** |
| `netz_automatik_heute` | ≈ 371 ms | 155–167 ms | `netz_autopilot_heute` : `netz_motor_stufe('weitergeben', a.id…)` sur chaque Ablauf (53 × 1,3 ms = 68 ms) + `netz_autopilot_projekte` (16 ms) + les Vorschläge ouverts | non corrigé (voir §1.2) |
| `zwilling_regler_lesen` | ≈ 329 ms | 121–137 ms | la matrice : `zwilling_autonomie_stufen()` (70 ms, dont `zwilling_stufe5_schwelle` par ligne ≈ 29 ms) + `zwilling_zeile_profile` par ligne (20 ms) | non corrigé : gain attendu ≈ 30 % seulement |

Les index sont bons (EXPLAIN : `zwilling_anker_katalog_idx`, `netz_motor_stufen_pkey` utilisés, 2–3 tampons par appel) :
aucune de ces lenteurs n'est un index manquant ; toutes sont des **boucles de fonctions par ligne** (N+1 dans la base).

### 1.1 P1 — `perf:zwilling_satz_1221` (clé serveur AUS, fiche `docs/schalter/perf-zwilling-satz-1221.md`)

Migration `supabase/migrations/20261222100000_perf_zwilling_satz_1221.sql` (écrite seulement) + inverse
`supabase/rollback/20261222100000_perf_zwilling_satz_1221_inverse.sql`. `zwilling_katalog_satz_1221()` rend, pour tout le
catalogue en UNE requête, exactement `zwilling_selbst_bereich(id)`, `zwilling_autonomie_grenze(id)` et
`zwilling_netz_stufe(id)` (mêmes expressions, réglages lus une fois : fonctions STABLE ou à cache par instruction). Clé AUS =
corps d'hier, recopiés à l'octet.

| RPC (banc, Chefin, médiane de 5) | AVANT | migration posée, clé AUS | clé AN | sortie |
|---|---|---|---|---|
| `zwilling_selbststaendigkeit_lesen` | 538 ms | 537 ms | **85 ms (−84 %)** | même sha256 (da9d3fd2…) |
| `zwilling_autonomie_einheitlich` | 326 ms | 332 ms | **109 ms (−67 %)** | même sha256 (a5823abd…) |

Banc `src/__tests__/c2-vitesse-1221/zwilling-satz-1221-pglite.test.js` : 8 cartes de clés (prod, sans autopilote, sans
Stufe 5, Schutz-Regler AN avec un réglage non standard, eigene + Stopp-Deckel, sans ensemble, sans regler_schnell, tout AN) :
sortie AN = AUS à l'octet, `zwilling_katalog_satz_1221()` = les trois fonctions ligne par ligne (0 écart sur 1 535 lignes) ;
AN plus rapide (UTC : 463 → 82 ms et 335 → 121 ms ; Berlin : 525 → 81 ms et 339 → 110 ms) ; l'inverse rend les corps
d'hier au caractère et retire les 3 fonctions neuves. 3/3 UTC et Europe/Berlin.
Attendu en prod (même rapport) : selbststaendigkeit ≈ 1 390 → ≈ 220 ms, autonomie_einheitlich ≈ 556 → ≈ 190 ms —
**nicht gemessen**, à mesurer par COORD2 après pose (`read_from["perf:zwilling_satz_1221"] = "an"`).
Où l'app le sent : ouverture du Planspiel (`planspiel1215/host/quellen.js` lit `selbst`), écran Selbstständigkeit
(ReglerSeite), Leitstand (`zwillingRegler/leitstand/laden.js` lit `autonomieEinheitlich`), Assistent.

### 1.2 Non corrigé, avec la raison

* `netz_eskalation_lesen` et `netz_automatik_heute` : le temps est dans les juges `netz_reglage_schutz` /
  `netz_motor_stufe` (une centaine de lignes chacun, garde-fous paie / argent / client / « neu », clés M9, T0, T14, AUTO-1214).
  Une version ensembliste fidèle demande de réécrire ces juges ; le risque (un garde-fou de paie qui laisserait passer) est
  sans commune mesure avec le gain. Piste sûre pour un lot suivant : un **cache du juge par pas** (table
  `netz_schutz_cache(ablauf, nr, empreinte)` où l'empreinte = md5 du texte du pas + version des classes + valeurs de
  `netz_motor_werte()` + clés lues), relu par `netz_eskalation_lesen` ; à prouver à l'octet sur les bancs
  `netz-reglage-schutz-*-1204` avant toute pose. Non fait ici.
* `zwilling_regler_lesen` : déjà ensembliste (20261214120800) ; il reste ≈ 50 ms de 137 à gagner au banc (Stufe 5 et
  profils par ligne). Gain trop petit pour toucher `zwilling_autonomie_stufen()`, lue par tout le Zwilling.

## 2. App — démarrage et écran Lage (AVANT, build de la base)

Chefin, Europe/Berlin, clés de prod AN, monde grossi, temps relatifs au clic « Anmelden » (machine du banc, sans bridage réseau ni CPU) :

| | 1280 | 390 |
|---|---|---|
| JS chargé AVANT la connexion (formulaire) | 10 fichiers, **16,05 Mo** bruts (**4,47 Mo gzip**) : geteilt 9,65 Mo, stil 2,25, App 2,09, vendor 0,98 | 11 fichiers, 16,06 Mo |
| JS chargé après le clic, jusqu'à la Lage | 12 fichiers, 6,36 Mo (1,49 Mo gzip) — dont geteilt-spaet 3,69 Mo et geteilt-mz 1,89 Mo | 11 fichiers, 6,35 Mo |
| JS chargé jusqu'au repos | 16 fichiers, 10,13 Mo (2,24 Mo gzip) — + planspiel.gen 3,31 Mo et spaet (préchargement `perf:planspiel_vorladen`, au repos) | 15, 10,13 Mo |
| Lage dessinée (`lage.schirm`) | 1 289 ms | 1 201 ms |
| Calme (dernier appel) | 2 494 ms | 2 174 ms |
| Appels au serveur après le clic | **114** (36 avant la Lage) | 73 (45 avant la Lage) |
| Appels en double (même adresse + corps) | **10** : eventlog_stand ×4, plan_wochen_lesen (4 semaines) ×2, plan_wochen (en-têtes) ×2, notifv2 ×2, fristen_wirksam ×2, vorrat_ruhe ×2, fakten_lesen ×2 | 6 |
| dont EN MÊME TEMPS (vol commun possible) | 2 : plan_wochen_lesen et tagesbericht_vorrat_ruhe | 2 |
| Cascade (appels qui attendent la fin d'un autre) | profondeur 10 | 7 |
| Temps serveur cumulé | 1 059 ms (plan_wochen_lesen 261 ms en 4 appels) | 827 ms |
| Erreurs de page | 0 | 0 |

**Les 5 RPC lentes ne sont PAS appelées au démarrage de la Lage** (Chefin) : elles le sont à l'ouverture du Planspiel,
de la Selbstständigkeit, du Leitstand et du Netz-Cockpit. Le gain de P1 se voit donc là, pas au premier écran.

Ce qui pèse au démarrage :
1. **Le volume de JS** : 16 Mo bruts avant même la connexion (l'app entière est préchargée pendant le formulaire, voulu par
   R3.5 28.10 pour le menu), puis 5,6 Mo de `geteilt-spaet` + `geteilt-mz` tirés par les blocs V2/Zwilling de la Lage (sur la machine du banc,
   aucun appel ne part entre 603 et 769 ms pendant leur arrivée ; sur un téléphone le calcul est plusieurs fois plus long). C'est le découpage du build
   (`scripts/lib/chunk-plan.mjs`, groupes « geteilt ») : il **ne peut pas être mis derrière une clé** (le build est le même
   pour tous). À traiter par un lot de découpage dédié, avec son banc de morceaux (k4-chunk-plan, r35-chunk-gruppen).
2. **Les doublons** : 10 appels sur 114, mais 2 seulement partent en même temps ; les autres sont des relectures à quelques
   centaines de ms (eventlog_stand ×4 entre 2,0 et 2,5 s, après la Lage). Un regroupement « en vol » sous clé ne gagnerait
   que 2 appels (≈ 20 ms serveur au banc) : **pas de correctif livré**, faute de gain mesurable (même verdict que
   `v2_lage_schnell3_1220`, écarté le 20.12).

Pas de correctif app livré dans ce lot : aucun candidat commutable n'a montré de gain chiffré. La mesure est rejouable
(`scripts/c2-vitesse/app.mjs`) pour le futur lot de découpage.

## 3. Paquets

| Paquet | Branche | Contenu | Gain mesuré (banc) |
|---|---|---|---|
| P1 | `c2/vitesse-p1-1221` | `perf:zwilling_satz_1221` (serveur) + outils de mesure + ce relevé | selbststaendigkeit −84 %, autonomie_einheitlich −67 %, même sortie à l'octet |

## 4. Suite (22.12, ordre COORD2 après h84)

### 4.1 P2 — `fix:autonomie_ohne_deckel_1221` dans le dépôt
COORD2 a corrigé P1 dans h84 (bf11e21aad) : la clé ohne_deckel est AN en prod depuis le 21.12 (SQL posée à la main) et
`zwilling_autonomie_grenze` rend alors 4 ou 5 sans plafond ; `zwilling_katalog_satz_1221` suit désormais (v_od). Staging
(COORD2) : 0 écart sur 1 535 lignes, sorties AN = AUS (md5), selbststaendigkeit 1 611 → 126 ms, einheitlich 548 → 192 ms.
P2 (`c2/vitesse-p2-1221` @ 41f04aad5d, base h84) : la SQL entre au dépôt, `supabase/migrations/20261221950000_autonomie_ohne_deckel_1221.sql`
+ inverse ; même corps, renommages faits une seule fois (rejouable sur la prod). Banc : 10 cartes dont ohne_deckel AN (AN = AUS à
l'octet), pose ×2 / inverse ×2. Banc UTC : 614 → 82 ms et 333 → 108 ms ; Berlin : 612 → 82 et 327 → 113.

### 4.2 `netz_eskalation_lesen` — la piste « cache du juge par pas » vérifiée
Fermeture des dépendances de `netz_reglage_schutz` (`scripts/c2-vitesse/abhaengig.mjs`) : 40 fonctions, 11 tables (app_config,
netz_echt_alles, netz_motor_einstellungen, netz_schutz_klassen, netz_steuerung_versionen, **profiles, role_permissions,
rechte_je_konto, zwilling_vertretung_recht**, tagesbericht_ablaeufe, tagesbericht_funktionen), `auth.uid()` et `now()`
(validité des droits et des Vertretungen). **Un cache du verdict entier par pas n'est pas sûr** : le verdict peut dépendre de
l'appelant et du jour ; une invalidation oubliée laisserait passer un garde-fou (paie). Non fait.
Piste sûre trouvée : `netz_echt_alles_lohnwort`, `netz_schutz_wortliste`, `netz_echt_alles_norm` sont **pures** (aucune table, ni
heure, ni appelant). La partie « mots » du juge (≈ 4 × lohnwort + jusqu'à 4 × wortliste + 3 × norm, ≈ 1,1 ms des 2,2 ms par
pas au banc) peut être mémorisée par md5(texte du pas) + empreinte du code de ces trois fonctions, sans risque de péremption.
Gain estimé (non mesuré) ≈ −50 % sur netz_eskalation_lesen une fois la mémoire chaude. Demande de restructurer le juge de
paie (`netz_reglage_schutz`) : à faire comme lot séparé, prouvé sur les 252 pas et les bancs `netz-reglage-schutz-*-1204`.
`netz_automatik_heute` est STABLE (ne peut pas écrire une mémoire) et passe par `netz_motor_stufe` : même famille, non traité.

## 5. (A) Démarrage de l'app — mesure au téléphone simulé et leviers (22.12, accord COORD2)

Banc `scripts/c2-vitesse/app.mjs --drossel 4,9000,60` (CPU ×4, 9 Mbit/s, 60 ms, **gzip comme la prod**), build de la base
h84, Chefin, Berlin, clés de prod AN, monde inventé grossi. Temps depuis le clic « Anmelden » :

| | 390 | 1280 |
|---|---|---|
| Formulaire affiché (depuis l'ouverture) | 1,3 s | 1,1 s |
| **Lage dessinée** | **6,5 s** | **6,0 s** |
| Calme | 11,7 s | 9,4 s |
| Sans compression (`--roh`) | Lage 17,6 s | 15,6 s |

Chronologie (390) : 0–0,25 s session et droits ; **0,25 → 3,6 s : aucun appel réseau**, c'est l'exécution de la coque
statique d'App (≈ 16 Mo de JS déjà téléchargés pendant le formulaire) ; 3,6–4,0 s lectures du plan ; 3,8–4,7 s
geteilt-ma / geteilt-spaet / geteilt-mz (5,9 Mo bruts) puis ZentraleBand, V2Tafel, tagesbericht ; 4,7–6,3 s une cascade de
lectures que ces morceaux déclenchent (profondeur 11) ; Lage à 6,5 s.

**Ce que le découpage du build peut gagner : presque rien.** Graphe des modules dumpé au build : sur les 9,39 Mo de `geteilt`,
**0,36 Mo seulement** ne sont pas exécutés avant la Lage (Assistent, 49 modules). Le démarrage exécute vraiment ≈ 16 Mo parce que
`legacy/App.jsx` (épinglé) importe STATIQUEMENT presque toute l'app (≈ 21 Mo de source dans sa coque). Redécouper les fichiers
ne change pas ce qui doit être exécuté. Aucun redécoupage livré (pas de gain mesurable).

Les vrais leviers, par poids exclusif (ce qui sort de la coque d'App si on coupe ce seul lien ; octets de source) :
| Poids | Module | Tiré par | Remarque |
|---|---|---|---|
| 2,3 Mo + 1,4 | `styles.js` → `styles/qualitaet.js` | 11 modules | CSS-en-JS de tous les écrans ; découpe par écran = gros lot |
| 1,16 Mo | `lib/zwilling/katalogTor.js` → `planspiel1215/lesen/ablaeufeV2_1216.gen.json` (1,08 Mo) | netzVorschlaege, katalog, ablaufNetz | lu de façon SYNCHRONE sous concept:jumeau_ablaeufe_1216 (AN en prod) : il faut un préchargement + appelants asynchrones |
| 0,46 Mo | `zwillingRegler/leitstand/Leitstand.jsx` | Lage, GfKette | dans la Lage elle-même |
| 0,22 / 0,22 / 0,20 / 0,16 / 0,16 / 0,15 Mo | ZwillingModulBand (épinglé), f5bAppHosts, MaHeuteTor, GfAbteilungLeiste, GlobalSearch, StammdatenSchirm | import statique d'**App.jsx** | passer en `faul()` = changer des lignes d'App.jsx (épinglé) |

Pour descendre sous 3 s au téléphone, il faut sortir plusieurs Mo de la coque d'App : ① le JSON du catalogue V2 (1 Mo,
préchargé au repos, appelants rendus asynchrones), ② les écrans importés statiquement par App.jsx (≈ 1,1 Mo, demande
une exception à l'épinglage ou une voie C22 par écran), ③ le CSS-en-JS par écran (3,7 Mo). Chacun est un lot à part, avec
une clé de build AUS (comme `perf:mz_schnell_1218`) et sa mesure avant/après sur ce banc. Non commencé ici : décision COORD2.

## 6. (B) P3 — `perf:netz_wort_memo_1221` (livré)
`c2/vitesse-p3-1221` @ 4421d5acb9 (empilé sur P2). Migration `20261222110000_perf_netz_wort_memo_1221.sql` + inverse. La
partie « mots » du juge `netz_reglage_schutz` (3 fonctions pures) est lue dans une mémoire indexée par md5(empreinte du code
|| texte) ; tout le reste du juge est recalculé à chaque appel. Banc 5/5 UTC+Berlin : 6 cartes de clés du juge, 252 pas +
40 titres pièges + les titres de la revue M3 ; mémoire froide et chaude = AUS à l'octet ; netz_eskalation_lesen identique ;
lecture seule (rien écrit, même verdict) ; empreinte (code changé → ancienne mémoire ignorée) ; inverse au caractère.
**netz_eskalation_lesen (médiane de 5, mémoire chaude) : UTC 716 → 270 ms, Berlin 838 → 276 ms (≈ −65 %).** Prod : nicht gemessen.

## 7. (A) P4 — `perf:css_kritisch_1221` (③ CSS-en-JS, livré)
`c2/vitesse-p4-1221` @ 761f28d271 (base h85, 2 commits), CONTROLE-OK. Interrupteur de BUILD `VITE_PERF_CSS_KRITISCH_1221`
(AUS = dist identique à h85, `diff -rq`). Fiche `docs/schalter/perf-css-kritisch-1221.md`.

**Le diagnostic (trace Chromium, 390, CPU×4, 9000 kbit)**
- À froid, la Lage est limitée par le réseau : ≈ 5,9 Mo gz de JS avant elle.
- Précharger les morceaux tardifs dès le clic est PIRE (7,0–8,1 s contre 5,5–6,8 s).
- Avec cache, le fil principal passe ≈ 0,3 s à analyser la feuille de l'app (2,44 Mo, 21 700 règles) et ≈ 0,7 s à recalculer les styles, avant la Lage.
- Le premier écran Büro n'emploie que ≈ 5 % des règles.

**Le correctif (sous AN)**
- `styles.js` devient un module virtuel : mêmes jetons + feuille critique (1 315 règles, ≈ 180 Ko, `scripts/lib/css-kritisch-1221.gen.json`).
- Cette liste est générée par `scripts/c2-vitesse/css-kritisch.mjs` à partir de deux sources : les règles qui touchent un élément (Lage et calme, :hover/:focus compris) et la couverture Chromium (boot).
- La feuille entière est un morceau à part. Elle remplace la critique dans le MÊME `<style>` au premier de ces moments : écran + creux, premier geste, ou au plus tard 2,5 s.
- Empreinte des sources : si la feuille change sans `--erneuern`, le plugin ne fait rien (= AUS).

**Preuve**
- Navigateur : styles calculés de chaque élément (et de ses ::before/::after), feuille critique = feuille entière. **0 différence sur 45/45 écrans** (15 rôles Büro × 390/820/1280).
- Bancs :
  - vitest 18/18 UTC+Berlin ;
  - voisins 32 fichiers UTC+Berlin (vite.config, chunk-plan, css-kommentare, garde fermeture R9, c2-garde-hotes, sw, faul) verts, sauf verw-c-sondes.rouge, déjà rouge sur h85 (il exige SONDES_DIST).

**Mesures** (Lage après le clic, médiane de 3 passages, Chefin, Berlin, clés de prod, gzip)

| téléphone | largeur | AUS | AN |
|---|---|---|---|
| à froid (CPU×4, 9000 kbit, 60 ms) | 390 | 5,96 s | **4,81 s** (−1,15) |
| à froid | 1280 | 5,34 s | **4,40 s** (−0,94) |
| avec cache (CPU×4) | 390 | 2,80 s | **2,43 s** (−0,37) |
| avec cache | 1280 | 3,23 s | **2,49 s** (−0,74) |

Avec cache, la Lage passe sous 3 s aux deux largeurs. À froid sur 9 Mbit, elle reste au-dessus de 3 s : le reste du JS d'App (≈ 5,5 Mo gz) domine.

**Limites**
- Un élément absent du monde de banc peut manquer de style pendant ≤ 2,5 s.
- Hors ligne, si l'app n'est jamais restée 2,5 s en ligne, elle garde la feuille critique.

## 8. (A) P5 — `perf:app_faul_1221` (② écrans d'App en faul()) : NON LIVRÉ, sans gain
Branche `c2/vitesse-p5-1221` @ fe3e760ace (empilée sur P4), poussée pour la trace. **Aucun PRÊT.**
Interrupteur de BUILD `VITE_PERF_APP_FAUL_1221`, AUS par défaut. Fiche `docs/schalter/perf-app-faul-1221.md`, **Empfehlung: aus**.

**Ce que fait AN.** Au build, un plugin réécrit trois imports d'App.jsx en `faul(() => import(…))`. Ces trois écrans ne sont rendus que sur leur propre vue :
- GlobalSearch ;
- Stammdaten ;
- UnbestaetigtBoard.

**Pourquoi seulement trois.** Les autres gros imports d'App ne peuvent pas partir ainsi :
- repositories et logique ;
- ZwillingModulBand et GfAbteilungLeiste, rendus sur la Lage ;
- MaHeuteTor, dont une méthode statique sert.

**Effet sur le JS.** La coque perd 0,19 Mo brut (67 Ko gz). Mais le morceau `App` disparaît dans `geteilt`.

**Mesures** (Lage après le clic, médiane de 3, les deux builds avec P4 AN)

| téléphone | largeur | P4 seul | P4 + P5 |
|---|---|---|---|
| à froid | 390 | 4,73 s | 5,03 s |
| à froid | 1280 | 4,26 s | 4,44 s |
| avec cache | 390 | 2,09 s | 2,57 s |
| avec cache | 1280 | 2,66 s | 2,62 s |

**Conclusion.** Aucun gain, plutôt une perte (dans le bruit). Le levier ② ne vaut rien tant qu'App.jsx importe toute la logique de l'app.

**Ce qui pourrait encore payer à froid :** un vrai découpage de la coque d'App, c'est-à-dire sortir des repositories et de la logique des modules non affichés sur la Lage. C'est un gros chantier, pas un levier.

## 9. (B) P6 — `perf:autopilot_heute_1221` (netz_automatik_heute, livré)

- Branche `c2/vitesse-p6-1221` @ e615c83b5e1, base h87, CONTROLE-OK. Migration `20261222120000_perf_autopilot_heute_1221.sql` + inverse.
- **Cause.** `netz_automatik_heute` (≈ 330 ms au banc) passe ≈ 315 ms dans `netz_autopilot_heute`. Sa liste « mensch » appelle `netz_motor_stufe` (SECURITY DEFINER, donc jamais en ligne) dans `cross join lateral (select … s) j`. Postgres aplatit la sous-requête et recopie l'appel à chaque référence à `s` : 4 à 5 appels par proposition ouverte au lieu d'un.
- **Correctif (clé AN).** Ajouter `offset 0` aux deux sous-requêtes latérales, ce qui crée une barrière d'optimisation. Avec la clé AUS, le corps de 20261215121500 reste inchangé à l'octet.
- **Mesure (banc PGlite, monde gross ×1, plus 120 propositions « beenden » ouvertes).**
  - Requête « mensch » : 230 → 100 ms.
  - `netz_automatik_heute` : **329 → 174 ms**, même sha (b9f31424dbc7daab).
- **Preuve.** Test `src/__tests__/c2-vitesse-1221/autopilot-heute-1221-pglite.test.js` :
  - ① AN = AUS à l'octet sur 8 cartes ;
  - ② le banc compare des données réelles ;
  - ③ AN est plus rapide ;
  - ④ migration ×2 et inverse ×2.
- **Banc `gross.mjs`.** À partir de h85, `hotfix:alt_weg_1217` refuse les lignes moteur des anciens Abläufe. Les lignes moteur (aktionen, vorgänge, vorschläge) prennent donc les pas de `jumeau_katalog_1216`.
- **Suite.** `zwilling_regler_lesen` (329 ms en prod, 104 ms au banc), même méthode.

## 10. (A) Démarrage à froid après h88 : quatre leviers mesurés, aucun livré (22.12, ordre COORD2 05:0xZ)

**Méthode.** Banc `scripts/c2-vitesse/app.mjs` (Chromium, monde de banc, clés de prod, compte Chefin), Europe/Berlin.
- Froid : CPU ×4, 9 Mbit/s, RTT 60 ms, cache vide. Temps mesuré : du clic « connexion » à la Lage.
- Ajouts au banc :
  - `--tippen 3000` : 3 s de frappe avant le clic, la même des deux côtés ;
  - `cpu` : ScriptDuration et TaskDuration du fil principal entre le clic et la Lage ;
  - `verpasst` : un passage où l'app part ailleurs que la Lage est noté, puis refait ;
  - `--br <q>` et `DRAHT` : octets sur le fil ;
  - `--wer-laedt <chunk>` : pile JS au moment où le `<link>` du morceau est posé ;
  - `--vorlade-login`.

**Ce qui coûte (profil CPU, h88).**
- Après le clic, il y a 1,8 s de compilation V8 d'App et de geteilt (12 Mo bruts) sur le fil principal, puis 0,5 s d'évaluation.
- Le SW les a téléchargés pendant l'écran de connexion (précache KERN), mais pas compilés.
- Avec 3 s de frappe, la Lage arrive à ≈ 2,5–2,8 s en froid, et le temps après le clic est presque tout du CPU.
- Sans frappe (clic immédiat), elle arrive à ≈ 5,1 s : le réseau limite, car ≈ 6,8 Mo gz partent avant la Lage.

**(a) Compression** (dist P4 AN, médiane de 3). Aucun paquet : c'est un réglage de l'hôte.

| Largeur | gzip-6 | brotli-4 | brotli-11 |
|---|---|---|---|
| 390 | 4,91 s | 4,74 s | 4,26 s |
| 1280 | 4,38 s | 4,34 s | 3,45 s |
| Octets sur le fil | 6,83 Mo | 6,50 Mo | 5,29 Mo |

- En réseau rapide, il n'y a aucune différence.
- Cloudflare compresse lui-même. Pour savoir si la prod est déjà en brotli-11, il faut une seule requête : `vendor-Dbd1nKM8.js` (même empreinte dans h88) pèse 310 072 octets en br-11, 355 216 en br-4 et 355 899 en gz-6.
- Le gain (−0,65 à −0,9 s en froid) n'existe que si l'hôte sert nos .br de qualité 11. Cela touche l'infrastructure : décision de COORD2 et du Chef.

**(b) Préchargement pendant l'écran de connexion (modulepreload, essai de banc).** Médiane de 3, froid avec frappe :

| Largeur | AUS | App, geteilt, vendor (compilation en avance) | geteilt-ma, spaet, mz, tagesbericht… (réseau en avance) |
|---|---|---|---|
| 390 | 3,04 s | 3,09 s | 3,62 s |
| 1280 | 2,84 s | 3,59 s | 2,95 s |

- Tout est bien chargé avant le clic, mais la Lage n'arrive pas plus tôt : le reste est du CPU. Non livré.

**P7 `perf:app_kanten_1221` (les arêtes lourdes de la coque d'App en faul()).**
- Le plugin de build a été écrit. Il prend GlobalSearch, Stammdaten, UnbestaetigtBoard, Plan (importé mais jamais rendu), MsgsView, MaPlan, Stunden, les 8 panneaux `ZwVh.*` et WasWaerePanel. MaHeuteTor est refusé par la garde, car App lit aussi `MaHeuteTor.demoSaatKette`.
- La coque de démarrage perd 0,55 Mo bruts.
- Mais la Lage passe de **2,47 à 2,84 s** et le script de 1,27 à 1,44 s (5 passages). Les modules sortis retombent dans geteilt-spaet et geteilt-mz, que la Lage charge après le clic : le code passe du précache à l'après-clic.
- **Non livré.** Plugin gardé hors dépôt.

**P8 `perf:boot_ohne_spaet_1221` (chunk-plan).**
- Constat avec `--wer-laedt` : deux petits import() du chemin de la Lage visaient un module rangé dans geteilt-spaet (3,7 Mo), et chacun tirait tout le morceau.
  - ① App.jsx l.1626 au démarrage : `lohn/einstellungen/repository.js` (P1 P49), la même régression que PR-verw-l-03 ;
  - ② kennungNamen.js (carte Leitung) : la règle des noms `planspiel1215/lesen/innen/_innen.js`.
- Correctif AN : ① va dans HUELLE_DAZU, ② et sa coque vont dans un morceau `geteilt-namen` (564 Ko). geteilt-spaet ne part plus avant la Lage. Test de 11 cas écrit.
- Mesure, AUS (h88) contre AN, 5 passages, médianes :

  | Scénario | AUS | AN |
  |---|---|---|
  | Froid avec frappe, 390 | 2,77 s | 2,78 s |
  | Froid avec frappe, 1280 | 2,73 s | 2,59 s |
  | Clic immédiat, 390 | 5,15 s | 5,14 s |
  | Réseau rapide, 390 | 2,69 s | 2,40 s |
  | Réseau rapide, 1280 | 2,36 s | 2,60 s |

- Les écarts vont dans les deux sens, à l'intérieur du bruit (±0,3 s).
- Les octets jusqu'au calme sont les mêmes (12,35 Mo de JS) : geteilt-spaet arrive quand même après la Lage, par d'autres chemins.
- Sous AUS, geteilt-mz partait plus tôt, par accident, avec geteilt-spaet. Sous AN, il part quand tagesbericht le demande : on perd ce préchargement accidentel.
- **Non livré.** Patch gardé hors dépôt.

**Conclusion.**
- Avec un temps de frappe réaliste, la Lage froide est déjà ≈ 2,5–2,8 s au banc.
- Le clic immédiat (≈ 5 s) est limité par le réseau : seul le brotli-11 côté hôte y fait quelque chose de mesuré.
- Le reste est du CPU : compiler et évaluer ≈ 20 Mo de JS de la coque d'App (847 modules exécutés avant la Lage, 1 531 jamais appelés, 9,8 Mo).
- Un gain sûr au-delà demande un découpage de fond : une Lage qui se rend sans la coque d'App, ou geteilt (9,8 Mo) coupé selon l'usage réel. C'est la décision du Chef.

## 11. P0 « partage des lectures » (22.12, validé COORD2 07:08Z) : mesuré, aucun gain, pas livré
- Branche `c2/vitesse-p0-lesung-teilen-1222` @ d10ff118c06, base h89. Clé `VITE_PERF_LESUNG_TEILEN_1222` AUS. App.jsx intact.
  Module `src/lib/lesungTeilen1222.js`, branché sur la dernière ligne de `src/supabase.js`. 30 tests.
  Fiche `perf-lesung-teilen-1222.md` (Empfehlung: aus).
- Preuve AUS/AN (réseau rapide, UTC, 390 et 1280, 3 passages) :
  - mêmes clés ;
  - mêmes autres appels ;
  - mêmes ancres et même arbre DOM ;
  - même texte, sauf l'identifiant du monde de banc.
- Temps (Chefin, 390, Berlin, médiane de 5, AUS → AN) :

  | | AUS | AN |
  |---|---|---|
  | Lage, à froid | 5,30 s | 5,73 s |
  | Lage, avec cache | 3,54 s | 3,23 s |
  | calme, à froid | 9,59 s | 10,10 s |
  | calme, avec cache | 8,19 s | 7,71 s |

  Lectures jusqu'à la Lage : 121 → 121. Lectures au calme : 216 → 208. Les écarts vont dans les deux sens : rien de mesurable.
- Pourquoi : les relectures restantes arrivent 1,3 à 6 s après la 1re. Entre-temps, une RPC qui n'est pas nommée `_lesen`
  (souvent déclarée `stable`) efface le partage. Plafond même avec une liste « stable » : environ 20 relectures sur 44, toutes après la Lage.
  Le démarrage attend le CPU, pas les lectures.
- Piège noté : lire la clé par `import.meta.env[NOM]` fait entrer tout l'objet env dans le paquet. Il faut écrire la clé en
  toutes lettres (`import.meta.env.VITE_…`). Le test du module le garde.
