# V2 · Rapport T-D — L6 mémoire + L7 admissibilité (lecture seule)

Branche `reprise/v2-t-d-1216`, partie de `origin/reprise/v2-socle-1216`, puis fusion de `origin/reprise/v2-r-a-1216` (`c1d199ed01`, kern + L0) et de `origin/reprise/v2-t-a-1216` (`d42b7099bc`, dossier). Dossiers : `src/modules/v2/gedaechtnis/`, `src/modules/v2/autonomie/`. Clés `concept:v2_gedaechtnis_1216` et `concept:v2_autonomie_1216` : **AUS**, aucun écran n'importe ces modules.

Lignes lues : 1800/1800 (concept, tranches 1–200 … 1601–1800). CONTRAT.md lu en entier. SYNC-AUTRE-COMPTE.md (origin/reprise/sync-autre-compte) lu.

## ADAPTATION

| Ce que dit le concept | Ce que l'app a vraiment (fichier:ligne) | Ce qu'on fait |
|---|---|---|
| §15.1 · Q6 : joindre sur le lundi ISO + année + périmètre, écarter les paires incomplètes APRÈS jointure, zéro conservé, < 4 paires ou série constante → « non mesurable » | `zwillingRegler/q6/wirkung.js:26` `reihe` filtre chaque série sans date ; `:18` et `:43` alignent par la fin (`slice(-n)`). Séries sans lundi : `leitstand/kette.js:311` `anteileAusHistorie`. Correctif existant AUS : `q6/wirkungDatum.js:20` (`hotfix:wirkung_datum_1215`, jointure par lundi, sans périmètre, importe `backendFlag` → non pur). R-A L0 : `v2/l0/regeln.js:177` `wochenPaare` (semaine ISO + année). | **Réutilise R-A** : `gedaechtnis/wochen.js:70` `wochenPaare` appelle `l0/regeln.js` `wochenPaare` par périmètre ; ajoute le périmètre (`umfang`) et la résolution des révisions. `wirkung.js` intouché. |
| Périmètre de chaque observation | `zwilling_kette_woche` (migration `20261213140000:22`) : PK `(montag, glied)`, aucun site | Périmètre par défaut `betrieb` (toute l'entreprise). Toute autre valeur n'est jointe qu'avec elle-même. |
| §13.2 quatre dates d'un fait | Partiel : `geschrieben_am` (`20261213140000:26`), corrections `zwilling_kette_woche_verlauf.am` (`20261213650100:147`) ; pas de date de déclaration | `nachspielen.js:21` `vierDaten` : date absente = « nicht gemessen », jamais devinée. |
| §13.1 rejeu : connu à l'instant du choix vs corrections | `q2/wocheNachspielen.js:1` rejoue une semaine close contre la clôture (clé `zwilling:q2_konzept_1213`, importe un lecteur de clé → non pur) | `nachspielen.js:38` `wertZumZeitpunkt` : valeur à l'instant `t` reconstruite depuis `vorher` de la 1re correction postérieure ; `:57` `wocheZumZeitpunkt` pour une semaine entière. |
| §15.1 six niveaux de preuve ; « un clic sans exécution ne reçoit aucun gain » | `q1Konzept/regelschleife.js:52` `schleifeSchritt` → « wirkt » dès que l'écart baisse, `:85` `schleifeStarten` mémorise seulement le départ (localStorage `:92`) | `beweis.js:42` `beweisLesen` (six niveaux), `:91` `hebelBewerten` : sans opération attestée → `gewinn: null`, « kein Gewinn zugeschrieben ». |
| §3.2 E relier Hebel et registre économique | `statistik/entscheidungen.js:1` (state:statistik_entscheidungen), statuts `statistik/wirtschaft.js:357`, mesure `entscheidungen.js:312` | `kette.js:30` `gedaechtnisDossier` : un statut « Umgesetzt » n'est PAS une exécution attestée ; résultat économique seulement avec exécution attestée et `erreicht` mesuré. |
| §14.7 relances : tentatives ≠ dossiers | `20261214130000_autopilot_planung.sql:80-86` compte `autopilot_planung_spur.anzahl` ; `:205-213` relance un cas toujours ouvert | `beweis.js:114` `nachfassZaehlen` : une requête = une tentative (même `anfrageId` = une fois), dossiers distincts, clôture seulement avec preuve. |
| Dossier / identifiants de décision (T-A) | `v2/dossier/entscheidung.js` (T-A) : `entscheidungsId` « ent-… », `operationsId` « op-… », `operationsSchluessel` « v2:<entscheidung>:<schritt> », `PHASEN`/`UEBERGAENGE`, `antwortEmpfangen` idempotent, `operationen[*].geste`, `nurMensch` | **Importé** (pas recopié) par `gedaechtnis/vertrag.local.js`, qui réexporte les ids de T-A et n'ajoute que des lectures : `istBelegt` (status « bestaetigt » + réponse « bestaetigt » datée), `belegtZeit`, `gehoertZu` (op.id = operationsId(dossier.id, schritt)), `istVersuch`, `zielSchichten` (champ `ziel`). Aucun champ renommé ; `v2/dossier` intouché. |
| §14.6 point 3 : `zwilling:autopilot_1214` + `autopilot:<code>_1214` ; zentral / projekte ont leur propre réglage | `lib/autopilot/autopilot.js:11-13, :27` (netz = maîtresse seule), `:37` règle ≤2/3/≥4 ; `autopilot.js:44` import dynamique de supabase → non importable dans un moteur pur | `autonomie/zulaessigkeit.js:21-31` recopie les constantes ; un banc vérifie l'égalité et la parité avec `autopilotDarf(d, 4)`. |
| Niveau effectif et son ORIGINE (page 1–5, contrat 1–2/3/4–5, échelle Netz) | `20261214120200:175-186` `autopilot_bereich` / `autopilot_stufe` (bereich, sinon global, sinon 2) ; `selbst/selbst.js:20` bereiche ; Netz `20261201001000:31-41` échelle 0–3 par étape | `zulaessigkeit.js:56` `effektiveStufe` rend `wert`, `herkunft`, `skala`, `modus`. Projekte ignore le global (part de 2). |
| Niveau 5 indisponible ne peut être forcé | `stufe5/stand.js:9` `zwilling:stufe5_1213` ; `20261214120200:19-21` : 5 seulement pour une ligne à seuil sous cette clé | `stufe5Verfuegbar` faux → niveau 5 plafonné à 4 (`gedeckelt`) et geste `noetig: 5` bloqué. |
| Lexoffice jamais automatique | `20261214160200:1-11` (à tout niveau ; annonces sans valeur même clé rallumée) | Blocage point 1 `lexoffice_nie_automatisch`, à tous les niveaux ; vieille annonce > 72 Std. / réactivation → mention « gilt nicht als Zustimmung ». |
| Échange : accord ≠ inscription | `autopilotPlanung/tauschAuto.js:21` `TAUSCH_AUTO_FREIGEGEBEN = false` | Blocage point 1 `tausch_nicht_automatisch`. |
| Client / irréversible : annonce + délai | `docs/autopilot/INTERFACE-1214.md:94-99` (24 Std. par défaut) | Point 5 : annonce requise, délai écoulé, aucune opposition. |
| Paie : niveau 1, jamais lue | `selbst/selbst.js:20` « Lohn n'en est pas un : immer Stufe 1 », `autopilot.js:7` | `gesteZulaessig` rend « Lohn: immer Stufe 1, menschlich » AVANT toute lecture (banc : la `lage` est un piège qui lève à la moindre lecture). Aucun fichier de paie lu ni importé. |
| §14.5 765 / 661 / 104, activité du jour | `docs/autopilot/AUTO-1214-INVENTAR.md:58` ; lecture du jour `netz_automatik_heute` (selbst.js:69) | `autonomie/katalog.js:20` `katalogStand` : réglage et exécutions séparés ; trace non lue → « nicht gelesen ». |

## Ce qui est fait

### L6 · `src/modules/v2/gedaechtnis/` (pur)
- `wochen.js` — `wochenSchluessel` (`2026-W45|betrieb`), `serieNormalisieren` (révisions), `wochenPaare` (périmètre + R-A), `zusammenhangAusgerichtet` (« nicht messbar » / r, `autonomErlaubt: false`), `reihenAusHistorie` (lignes `zwilling_kette_woche` → séries datées, null ≠ 0), `wirkungAusgerichtet` (version alignée de `wirkungGemessen`, lien négatif rendu à part, jamais comme suggestion).
- `beweis.js` — `STUFEN` (six niveaux §15.1), `einmalJeSchluessel` (clé `schluessel` de T-A), `beweisLesen({ dossier })` (dossier T-A), `hebelBewerten` (R21, opérations T-A), `nachfassZaehlen(dossiers T-A)` (§14.7, R56 ; clos = phase « abgeschlossen »).
- `nachspielen.js` — `vierDaten`, `wertZumZeitpunkt`, `wocheZumZeitpunkt`, `prognoseVergleichen` (§13.5 : écarts jamais additionnés).
- `kette.js` — `REGISTER_STATUS` (= wirtschaft.js:357), `registerAussage`, `gedaechtnisDossier`.
- `vertrag.local.js` — adaptateur de lecture sur `v2/dossier/entscheidung.js` (T-A), temps en minutes epoch (ISO converti).

### L7 · `src/modules/v2/autonomie/` (pur, lecture seule)
- `zulaessigkeit.js` — `gesteZulaessig(geste, lage)` → `{ koennte, ausgefuehrt: false, stufe {wert, herkunft, skala, modus}, blockaden [{punkt 1–6, code, text, quelle}] triés, hinweise }`. Ordre 14.6 : ① geste + protections propres (paie, Lexoffice, échange, inconnu) ② droit / délégation / version ③ clés ④ niveau + niveau 5 + sources ⑤ Ja / délai / opposition ⑥ (information : relire la réponse du module). Aucun appel, aucune écriture, aucune fonction asynchrone.
- `katalog.js` — `INVENTAR_1214` (témoin de banc), `katalogStand`.

### Q6 : l'ancien calcul donne +1, le nouveau −1 (banc `gedaechtnis/__tests__/wochen-q6.test.js`)
Données du §15.1 (base 100 Std., S1–S6 = lundis 2026-11-02 … 2026-12-07) passées par le VRAI chemin d'aujourd'hui : `anteileAusHistorie` (kette.js:311) → `wirkungGemessen` (wirkung.js:33) annonce `{ nr: 5, r: 1 }`. Les mêmes lignes par `reihenAusHistorie` → `wirkungAusgerichtet` : aucun maillon touché, `gegenlaeufig: [{ nr: 5, r: -1, n: 4 }]`, paires (90,35) (75,60) (90,35) (75,60), S1 et S6 écartées après jointure.

**Proposition de raccordement à REPRISE** (je ne touche pas `q6/wirkung.js`, hors dossier) : sous une clé dédiée, remplacer dans `q6/wirkung.js:34` le passage vers `wirkungDatiert` par un appel à `v2/gedaechtnis/wochen.js` `wirkungAusgerichtet(reihenAusHistorie(zeilen), nr, hebel)` — ce qui demande que `kette.js:311` transmette aussi les lignes brutes (ou que l'écran appelle `reihenAusHistorie`). `WirktAuf.jsx:11-15` doit alors lire `gegenlaeufig` et `nichtMessbar` (« nicht messbar · n gemeinsame Wochen »). Alternative minimale : allumer `hotfix:wirkung_datum_1215` (déjà codé, même jointure par lundi, sans périmètre).

### Recettes couvertes (attendu → obtenu)
| Recette | Attendu | Obtenu |
|---|---|---|
| Essai 5 | ancien +1, nouveau −1 sur S2–S5 | ancien `r: 1` ; nouveau `r: -1`, `n: 4` ✓ |
| R46 | −1 dans les deux ordres, aucun signal positif, aucune adaptation | −1 dans 3 ordres (dont inversé), `ueberSchwelle: false`, `autonomErlaubt: false` ✓ |
| R47 | zéro conservé, absence exclue après jointure, 3 paires / constante non interprétables, année respectée | paire `[0,5]` gardée ; « a_nicht_gemessen » ; `zu_wenig_paare` ; `konstant` ; 2025-W45 ≠ 2026-W45 (n = 0) ✓ |
| R21 | l'écart diminue, sans preuve d'exécution, aucun gain | boucle réelle → « wirkt », `rueckgang 8`, `gewinn: null`, « kein Gewinn zugeschrieben » ✓ |
| §15.1 75 Std. | 39 ciblées + 8 hors intervention, pas d'attribution | 39 Std. / 8 Std., `zugeschriebenMinuten: null` ✓ |
| R56 (L6) | 2 relances attestées, 1 dossier, 0 clôture | `{ versuche 2, belegt 2, dossiers 1, geschlossen 0 }` ✓ ; exemple 12/10/9/6/4 ✓ |
| R18 (partiel) | même requête, un seul effet | réponse en double refusée par `antwortEmpfangen` (T-A), même `schluessel` compté une fois ✓ |
| R24 | état historique visible, correction à part | `damals 90`, `heute 82`, `spaeter` listée ✓ |
| §13.5 / R55 (partiel) | −4, −10, −18, jamais additionnés | ✓ `summiert: false` |
| R59 | niveaux 1–5, annonce > 72 Std., clé rallumée, paie | Lexoffice bloqué aux 5 niveaux (point 1) ; paie → « Lohn: immer Stufe 1, menschlich » sans lecture ; niveau 5 indisponible plafonné et non forçable ✓ |
| R56 (L7) | 765 entrées, 661/104, zéro exécution | « 661 Aktionen laut Einstellung automatisch · 104 bleiben bei dir · 765 Katalogeinträge · heute 0 ausgeführt » ✓ ; trace absente → « nicht gelesen » |
| R33 | clés indisponibles : aucun nouveau geste, parcours historique préservé | carte non lue → bloqué ; aucune fonction asynchrone ni appel ; aucun écran n'importe le lot ; build identique à la base ✓ |

## Tests
- `TZ=UTC npx vitest run src/modules/v2/gedaechtnis` : 27/27 · `src/modules/v2/autonomie` : 17/17.
- `TZ=Europe/Berlin` : 27/27 · 17/17.
- Banc d'alignement T-A : mêmes fonctions d'id (identité des références), format `op-<16 hex>` / `v2:<ent>:<schritt>`, liste exacte des champs d'une opération T-A.
- Pureté : `kern/__tests__/reinheit.js` (R-A) sur les deux `index.js` : aucun supabase / réseau / stockage, même transitif ; hors `src/modules/v2`, gedaechtnis n'atteint que `autopilotRessourcen/planer.js` et `inventar.js` (importés par T-A, purs) ; autonomie reste confiné à v2.

## Build
`VITE_SUPABASE_URL=https://example.invalid VITE_SUPABASE_ANON_KEY=x npm run build` : vert, **137** fichiers sous `dist/assets` (≤ 140). Liste des assets **identique à l'octet près des empreintes** à un build de `origin/reprise/v2-socle-1216` (worktree temporaire, supprimé) → clé AUS = app identique.
Hôtes : `dist/assets/index-*.js` contient l'hôte de prod et de staging (table de repli de `src/supabase.js`) — **préexistant**, présent à l'identique dans le build de la base ; rien ne vient de ce lot. À signaler à REPRISE (le critère « 0 hôte de prod » n'est donc pas vérifiable par ce lot). `dist` supprimé.
`src/legacy/App.jsx` : 22520 lignes, intouché.

## Clé
`concept:v2_gedaechtnis_1216` et `concept:v2_autonomie_1216` livrées AUS. Aucun code ne les lit (pas d'écran avant la maquette R-D) ; donc pas de fiche `docs/schalter/` ni de fichiers régénérés dans ce lot (comme R-A), pour éviter des conflits sur les fichiers générés. À créer au raccordement d'un écran.

## Données manquantes
1. Périmètre (site / population) des séries Q6 : `zwilling_kette_woche` n'a que `(montag, glied)` → périmètre unique `betrieb`.
2. Version de méthode et définition / dénominateur par observation Q6 (§15.1 point 1) : absents.
3. Date de déclaration d'un fait (§13.2) : aucune colonne ; date d'effet = `montag`, réception = `geschrieben_am`, vérification = `zwilling_kette_woche_verlauf.am`.
4. Accusé d'exécution par geste relié à une décision : la forme existe désormais en mémoire (T-A, `antworten[].zeit`), mais aucun module métier ne la remplit encore ; `autopilot_planung_spur` compte des lots (`anzahl`), sans dossier ni requête.
5. Lien Hebel (localStorage `zwilling:q1_regelschleife`) ↔ opération du module : aucun.
6. Droit effectif du responsable / de l'exécutant, délégation, opposition reçue : non exposés côté client pour un geste donné — entrées du contrôle, « nicht gelesen » sinon.
7. Disponibilité du niveau 5 par ligne (seuil réglable) : lue côté serveur seulement (`zwilling_stufe5_lesen`) ; entrée `stufe5Verfuegbar`.

## Décisions prises
- Réutilisation de `l0/regeln.js` `wochenPaare` (R-A) au lieu de mon propre calcul (consigne) ; j'y ajoute le périmètre et la résolution des révisions (R-A écarte une semaine en double ; ici la révision la plus haute gagne et l'autre est rendue). La limite de 12 semaines de `wirkung.js:26` n'est pas reprise (R-A n'en a pas) : à décider au raccordement.
- `q6/wirkung.js`, `autopilot.js`, `regelschleife.js`, `wirtschaft.js` ne sont PAS importés par les moteurs (chaîne vers la carte / supabase / localStorage) ; constantes recopiées et vérifiées par banc d'égalité.
- Réponses observées sans exécution attestée = « gleichzeitige Veränderung », jamais attribuées ; aucun gain sans méthode documentée.
- Un statut « Umgesetzt » du registre ≠ exécution attestée.
- L7 rend TOUS les blocages (ordonnés), pas seulement le premier. Niveau 3 + « Ja » valable pour la version = admissible ; client / irréversible exige annonce + 24 Std.
- Projekte ignore le réglage global (départ 2, changement par Ja explicite), conformément à INTERFACE-1214.md:15.

## Questions pour REPRISE / R-A / T-A (sans attendre)
- REPRISE : raccorder Q6 par `wirkungAusgerichtet` sous clé, ou simplement allumer `hotfix:wirkung_datum_1215` ?
- R-A : accepter que `wochenPaare` reçoive un `umfang` (ou garder l'enveloppe T-D) ? Traiter les révisions plutôt qu'écarter la semaine ?
- T-A : les observations (réponses sur des Schichten) n'existent pas dans le dossier ; forme locale `{ id, schicht, minuten, zeit }` — à reprendre dans `v2/dossier` si utile. `ziel` d'une opération est un seul texte : une relance visant plusieurs Schichten demande plusieurs opérations.
- REPRISE : l'hôte de prod présent dans `dist` (repli de `src/supabase.js`) est-il toléré par le critère « 0 hôte de prod » ?

V2 PRÊT T-D 52abe222be
