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

(vague 1 close : V2 PRÊT T-D 52abe222be)

---

# Vague 2 · L6 mémoire branchée (§14.5, §15.1, §15.2, §15.3 logique, §18.6)

## Reprise après perte du conteneur

Le conteneur a été réinitialisé alors que les quatre commits de la vague 2 n'étaient pas encore poussés : ils ont été perdus. À la demande de l'utilisatrice, la vague 2 a été **reconstruite depuis le transcript de la session**, en rejouant les mêmes commandes d'écriture dans le même ordre (sans adresse de prod dans l'environnement pendant ce rejeu). Les résultats intermédiaires des tests ont été les mêmes que la première fois, puis la vague a été poussée (`dafbb29926`).

## Base (ADAPTATION)

| Étape | Commit |
|---|---|
| départ : ma branche (vague 1) | `3b9db11f31` |
| fusion `origin/reprise/v2-integration-1216` (tous les lots + corrections REPRISE, banc `keine-lohn`) — avance rapide | `b4829f8781` |
| fusion `origin/reprise/v2-r-a-1216` (v2/zeit, ch. 13) | `bc34b69f70` |
| outil de lecture intégrale (`scripts/lecture/registre-pruefen.mjs`, `docs/LECTURE-INTEGRALE.md`) | `3600f9b82a` |
| `vertrag.local.js` → `dossierBezug.js` (plus de copie locale ; réexporte T-A) | `b290f4af08` |
| lot L6 vague 2 | `dafbb29926` |

Aucune correction de REPRISE ne portait sur `gedaechtnis/` ni sur `autonomie/` (diff nul entre `3b9db11f31` et l'intégration). Le Planspiel (remis sur AUS) n'a pas été touché.

**Alignement sans copie locale :**
- **R-A :** les séries de la chaîne viennent de `zeit/lesen/ketteWoche.js reihenAusKetteWoche` ; `wochen.js reihenAusHistorie` n'y ajoute que le périmètre.
- **R-A, ch. 13 :** les quatre dates, « ce qu'on savait à t » et les corrections postérieures viennent de `zeit/zeitachse.js` (`fakt`, `wissenAm`, `korrekturenNach`), et la prévision contre l'Ist de `prognoseGegenIst`. Mes doublons `vierDaten` et `prognoseVergleichen` sont supprimés.
- **T-A :** `dossierBezug.js` importe et réexporte `v2/dossier/entscheidung.js`.

## Section → fichier → test

| § | Ce qui est livré | Fichier | Test |
|---|---|---|---|
| 14.5 | catalogue au niveau 4 (765 / 661 / 104) et, par profil, les actes partis seuls d'après la trace serveur (`autopilot_planung_spur`) : cloches ≠ cas | `autonomie/katalog.js`, `gedaechtnis/lesen/register.js spurLesen`, `gedaechtnis/profil.js` | `autonomie/__tests__/zulaessigkeit.test.js`, `gedaechtnis/__tests__/register-profil.test.js` (« trace Autopilot… », « profils séparés… ») |
| 14.6 | admissibilité d'un geste, blocages ordonnés, Lohn toujours humain (vague 1, tests réécrits sans import d'app) | `autonomie/zulaessigkeit.js` | `autonomie/__tests__/zulaessigkeit.test.js` |
| 15.1 (alignement) | jointure année ISO + semaine + périmètre ; ancienne méthode versionnée ; liste « zu prüfen » | `gedaechtnis/wochen.js` (`wirkungAlt`, `methodenVergleich`) | `gedaechtnis/__tests__/wochen-q6.test.js` |
| 15.1 (rejeu) | semaines réelles rejouées à l'instant d'une décision, ancienne et nouvelle méthode, « damals » et « heute » | `gedaechtnis/nachspielen.js` (`zeileAlsFakten`, `wertZumZeitpunkt`, `wochenRejeu`) | `gedaechtnis/__tests__/beweis.test.js` (« PIÈGE q7b:212 », « §15.1 · semaines réelles rejouées ») |
| 15.1 (preuve) | décision → acte → réponse → résultat ; un clic sans exécution ne reçoit aucun gain ; « Umgesetzt » = gemeldet, jamais belegt | `gedaechtnis/beweis.js`, `gedaechtnis/profil.js registerStufe` | `beweis.test.js`, `register-profil.test.js` |
| 15.1 (par profil) | « Was du entschieden hast und was daraus wurde » : données par profil pour le futur Mein Zwilling, jamais par personne | `gedaechtnis/profil.js profilGedaechtnis`, `gedaechtnis/lesen/register.js` | `register-profil.test.js` |
| 15.2 | fiche d'une leçon ; un cas non clos ou sans données n'est pas un succès ; seuil rejoué → observé → humain | `gedaechtnis/lektion.js` | `register-profil.test.js` (« §15.2… ») |
| 15.3 | logique de l'assistant : 3 intentions, 6 types de question, cadre de réponse, aucun chiffre sans source moteur, même circuit d'autorisation, rien d'exécuté, contexte filtré, type 6 sur le dossier | `gedaechtnis/assistent.js` | `register-profil.test.js` (« §15.3… ») |
| 18.6 | les dix indicateurs ; ce qui n'est pas mesurable reste « nicht gemessen » avec la donnée manquante ; aucune comparaison sans référence | `gedaechtnis/nutzen.js` | `register-profil.test.js` (« §18.6… ») |
| lecture prod | lecteur `nurLesend`, agrégats seulement | `scripts/v2-gedaechtnis/gedaechtnis-lesen.mjs` | `gedaechtnis/__tests__/lesen-skript.test.js` |
| pureté | aucun import supabase ni paie, même transitif ; tests sans aucun import d'app | `gedaechtnis/index.js` | `gedaechtnis/__tests__/reinheit.test.js`, `src/modules/v2/__tests__/keine-lohn.test.js` |

## Prod

**Prod gelesen (nur lesend)**, en SELECT seulement par `scripts/v2-gedaechtnis/gedaechtnis-lesen.mjs --prod`. L'adresse vient de l'environnement de la session ; elle n'a jamais été imprimée, ni aucune clé. Pour les tables de décisions, seuls des agrégats ont été lus (comptes et noms de clés, sans aucun contenu).

| Lu | Constat |
|---|---|
| registre des décisions | **vide** : ni clé `state:statistik_entscheidungen` dans `app_state`, ni ligne dans la table `statistik_entscheidungen` (ni dans `…_verlauf`), ni entrée kv |
| trace Autopilot `autopilot_planung_spur` | **0 ligne** |
| `zwilling_kette_woche` | 14 lignes, 2 semaines (2026-11-30, 2026-12-07) → méthode alignée **nicht messbar** (4 paires nécessaires) |
| `zwilling_kette_woche_verlauf` | 0 correction |

Conséquence : aucun profil n'a encore d'historique de décisions. La mémoire est branchée et testée sur des données inventées de même forme ; elle se remplira dès que le registre et la trace auront des lignes.

## Données manquantes et pièges trouvés

- **`korrigieren` réécrit `geschrieben_am = now()`** (migration 20261213650100:212) : après une correction, la date de première réception est perdue. Règle retenue : si `geschrieben_am` est antérieur à la première correction, c'est la réception d'origine. Sinon, la réception d'origine est « nicht gemessen » et la valeur d'avant reste affichée avec `bekannt = null`. Un `vorher` null reste « nicht gemessen ».
- **`planungsfall_erinnert`** : `anzahl` compte des cloches (destinataires × cas) et `objekt` est NULL. Le nombre de cas est donc « nicht gemessen ».
- **Registre :** `verantwortlich` est un texte libre. Il n'est utilisé que s'il a la forme d'un profil ; sinon on applique la règle de routage du module (`BEREICH_DROLE`, puis « einsatzleiter »). Le domaine `lohn` n'est jamais lu : il est seulement compté.
- **Aucun lien n'existe entre une ligne du registre et une opération de module.** Le niveau « Ausführung belegt » n'est donc pas mesurable depuis le registre, et un résultat saisi reste « gemeldet », sans gain attribué.

## Décisions prises (vague 2)

- Le registre réel est lu d'abord dans la table serveur (migration 20260912220000:449), puis dans l'ancienne clé `app_state`. Le SQL ne sélectionne aucune colonne nominative ni de texte libre, et le profil est calculé en SQL.
- Les tests ne font plus aucun import d'app : les modules d'app tirent la paie par chaîne transitive. La concordance passe par le texte source lu sans exécution, et `reinheit.test.js` le vérifie.
- Montants : ils figurent dans le moteur (sous-objet `geld`, affichage soumis à geldSicht) mais ne sont jamais imprimés par le lecteur.
- Aucune migration : rien à écrire, tout est lu depuis les tables existantes.

## Tests (vague 2)

- `TZ=UTC npx vitest run src/modules/v2/gedaechtnis src/modules/v2/autonomie` → **6 fichiers, 70/70 verts**
- `TZ=Europe/Berlin` (mêmes dossiers) → **6 fichiers, 70/70 verts**
- `src/modules/v2/__tests__/keine-lohn.test.js` : 4 échecs, tous hors de mon lot et déjà renvoyés par REPRISE (`dossier/lesen/index.js`, `projekte.js`, `wochenplan.js`, `resilienz/lesen/suchauftrag.js`). Aucun fichier de `gedaechtnis/` ni d'`autonomie/` en défaut.

## Build (vague 2)

Adresses factices (`VITE_SUPABASE_URL_STAGING=https://bank.supabase.co`, production vide) : **137 assets** (≤ 140, même nombre qu en vague 1), 0 hôte `*.supabase.co`, hôte prod absent, aucune chaîne du lot dans le bundle (clés AUS, aucun écran). `src/legacy/App.jsx` : 22520 lignes. `dist` supprimé.

## Lecture intégrale

**Périmètre** (39 fichiers, lus de la première à la dernière ligne, par tranches) :
- **mon lot :** `src/modules/v2/gedaechtnis` (avec `lesen/` et `__tests__/`), `src/modules/v2/autonomie` (avec `__tests__/`), `scripts/v2-gedaechtnis` ;
- **sources réelles reprises :**
  - code d'app : `src/modules/statistik/entscheidungen.js`, `zwillingRegler/q6/wirkung.js`, `q6/wirkungDatum.js`, `q1Konzept/regelschleife.js`, `src/lib/autopilot/autopilot.js`, `zwillingRegler/selbst/selbst.js`, `stufe5/stand.js`, `autopilotPlanung/tauschAuto.js` ;
  - moteurs V2 : `v2/dossier/entscheidung.js`, `v2/zeit/zeitachse.js`, `v2/zeit/lesen/ketteWoche.js`, `v2/l0/regeln.js` ;
  - migrations : `20261213140000`, `20261213650100`, `20261214130000`, `20261214130100` ;
  - scripts : `scripts/v10/balayage/sql-mondes.mjs`, `scripts/lecture/registre-pruefen.mjs`.

**Exclus (paie), jamais ouverts :** `lohn*`, `lohnsaetze`, `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`, `woche.js`, `vertretungQuelle.js`.

**Lu en partie seulement, donc hors périmètre prouvé :** `20260912220000_projekte_statistik_doku_tabellen.sql` (lignes 440-500 et 1835-1890, pour la forme de la table du registre).

Registre : `docs/v2-1216/rapports/registre-T-D.json`. Commande :
`node scripts/lecture/registre-pruefen.mjs docs/v2-1216/rapports/registre-T-D.json <les chemins ci-dessus>`

```
périmètre : 39 fichiers, 4834 lignes ; registre : 39 fichiers
LECTURE INTÉGRALE PROUVÉE
```

**Défauts trouvés à la lecture, corrigés** (`dfa4b85621`, nombre de lignes inchangé, tests ajoutés ou ajustés) :
- `assistent.js:33` : `\b` ignore « ü », donc « Üben » et « Übung » étaient classés « frage » ;
- `assistent.js:88` : « 1 offene Schritt » est devenu « 1 offener Schritt » ;
- `nutzen.js:36` : une liste de dossiers vide donnait « teilweise » avec 0 ; l'indicateur reste maintenant « nicht gemessen » ;
- `dossierBezug.js:2` : coquille de commentaire.

**Gardés après examen :**
- `lesen/register.js:64` : un potentiel 0 + 0 donne `null`. 0 est la valeur par défaut de la base quand rien n'est saisi, donc « nicht gemessen » est juste.
- `profil.js` : le compteur « offen » inclut « Entschieden ». Décidé sans aucune exécution, ça reste un clic sans gain.

**Constats sur les sources réelles** (confirment ou bornent ce que suppose T-D) :
- `tauschAuto.js:21` : `TAUSCH_AUTO_FREIGEGEBEN = false`. Le compteur `tausch_umgesetzt` vaut 0 parce que le geste est désactivé, pas parce qu'on l'a mesuré.
- `20261214130000:194, :212-213` : `v_geschr` compte des cloches, réécritures comprises. La trace n'existe qu'avec l'autopilote, et `objekt` est NULL.
- q7b `:212` : `geschrieben_am` est réécrit. `:215-216` : une insertion par correction a `vorher` NULL, ce qui confirme le cas `bekannt = null`.
- `20261213140000:129` : la RPC `zwilling_kette_woche_lesen` ne rend pas `geschrieben_am`. Le rejeu doit lire la table, ce que fait mon lecteur.
- `entscheidungen.js:111-112` : `verantwortlichDrole` n'est pas stocké. Le profil se rabat sur la règle de domaine et peut différer du vrai destinataire.
- `entscheidungen.js:234-235` : une correction ajoute une ligne « Vorgeschlagen » au verlauf. Dans le verlauf, « Vorgeschlagen » ne veut donc pas toujours dire une nouvelle proposition.
- `wirkungDatum.js:74` : même avec le hotfix, une corrélation négative n'est pas signalée. Seule la méthode alignée liste « gegenläufig ».
- `l0/regeln.js:187` : une semaine reçue deux fois est exclue. `wochen.js` la garde en résolvant par révision.
- `sql-mondes.mjs:168-182` : la porte SQL exécute n'importe quelle requête. La garde de lecture seule n'existe que dans `gedaechtnis-lesen.mjs` (`nurLesend`).

V2 PRÊT T-D vague 2 47b71ad025
