# Audit REMONTÉE — LAUF 4 (prod a1f95e4a4)

Bancs : copier `bancs/*.test.js` dans `src/__tests__/audit-remontee/` puis
`TZ=Europe/Berlin npx vitest run src/__tests__/audit-remontee/<fichier>`.

## Carte des chemins (prod a1f95e4a4)

Vérité = KV `app_state` (clé `state:*`, valeur JSON). Les tables relationnelles
`agg_ma_stunden`, `agg_kosten_baustelle`, `agg_kraftstoff`, `zuweisungen` ne sont
lues par AUCUN écran (migrations 20261104060000, 20261104100000, 20261105010300) :
paie, Statistik et Kosten sont calculées dans le navigateur à partir du KV.
Les tables `*_kv_eintraege` / `ist_zeiten` / `lohnkosten_kv_perioden` sont des
miroirs (trg_95_kv_spiegel, interrupteur `app_config.kv_spiegel.<domaine>`),
relus seulement si `app_config.read_from["kvs:<domaine>"]` ≠ kv.

| Saisie | Écriture | Paie (lohn) | Statistik / Kosten |
|---|---|---|---|
| Heures plan (chef) | `plan:week:<tag>` → `lib/woche.js:794` weekEinsaetze (id `tag_bi_d_pi`) → `allEinsaetze` (woche.js:959), date `dayDate` | `modules/lohn/logic.js:288` berechneLohnMonat ← `LohnBereich.jsx:454` ; filtre `zaehltMit` (l.184 : nur bestätigt, bisTag), `konstatOffen` (lib/lohn.js:829) | `lib/geld.js:488` `lohnVoll` par Einsatz ← `StatistikBereich.jsx:266` buildGeld → `statistik/logic.js:1289` rentabilitaetJeBaustelle |
| Heures Ist (MA, pointage) | `state:ist` clé `tag_bi_d_pi` (miroir `ist_zeiten`, kvs_ist) | `zeitbefund/leser.js:150` istFuer → `adapter.js` `zb.ist = I[e.id]` → `lib/lohn.js:820` istEinsatz | `geld.js:488` `istMap[e.id]` BRUT (R2) |
| Décompte Lohn-Manager | `state:zeitbefunde` korrekturen art « abrechnung » | `zeitbefund/abrechnung.js:746` istMitAbrechnung — prime sur l'Ist | **ignoré** (R2) |
| Bestätigung | `state:conf2` (clé position `b:t:p`) | `statusMapAlle` (lohn/logic.js:165) en mode nur bestätigt | **ignoré** (R2) |
| Absences (Urlaub, Krank, UP…) | `state:antraege` (miroir antraege_kv_eintraege) | `lohn/nachweis.js:1152` kategorienAusDaten → `kategorienJeMa` → berechneLohnMonat l.~420 (katBetrag au Grundlohn) | seau « kategorien » (firmenkosten.js) |
| Kraftstoff | `state:fuelreq` (anfragen, belege, lohnabzuege…) + `state:fuelwk` | Lohnabzüge : `abzuegeJeMitarbeiter` (logic.js:741) → `mitAbzuegen` | `statistik/sammler.js:244` kostenAusKraftstoff (Vorschuss + Belegdifferenz) ; `fuelBy` (geld.js) |
| Hébergement | `state:unterkunft*` | — | `sammler.js:478` kostenAusUnterkunft ← `statistik/hooks.js:182` |
| Lohnkosten pour comptes sans taux | `state:lohnkosten` déposé à l'ouverture (`statistik/lohnkosten.js:222`, photo datée `_ts`) | — | `mitLohnkosten` (lohnkosten.js:291) |
| Ligne supprimée (Zeile löschen) | `App.jsx:9471` splice ; réindexe conf2 + durchfuehrung seulement | **Ist décalé** (R1) | idem |

## reconciliation-prod.json

11 requêtes SELECT (CTE), lecture seule, agrégats par mois, aucun nom ni
identifiant de personne en sortie. Testé : `bancs/r0-reconciliation-prod-pglite.test.js`
(toutes les migrations, transaction READ ONLY, cas sain = 0 écart, fautes injectées
= écart visible) — 12/12 vert. Régénération : `node bancs/gen-reconciliation.mjs reconciliation-prod.json`.
M-00 d'abord : les parités miroir (M-03/06/07/08) n'ont de sens que pour un domaine dont le miroir est « an ».

## Constats

| # | Gravité | Constat | Fichier:ligne | Banc |
|---|---|---|---|---|
| R1 | **Bloquant (paie)** | « Zeile löschen » (splice de la ligne) ne réindexe que `state:conf2` et `state:durchfuehrung` ; `state:ist` (clé `semaine_bloc_jour_pos`) n'est pas réindexé, et la paie lit l'Ist par position sans contrôle du nom → chaque MA sous la ligne supprimée est payé sur le pointage de la ligne au-dessus. Banc : B payé 540 min (pointage de A) au lieu de 330. Même défaut probable pour `state:anwesen` et `state:psaq`. | src/legacy/App.jsx:9471 (splice) · 9483-9487 (réindexation partielle) · src/lib/schichtSpeicher.js:12 (`DUPLIKATION_SCHICHT_SPEICHER`) · src/modules/zeitbefund/adapter.js:~170 (`zb.ist = istBrancheVon(I[k])`) | bancs/r1-ist-gleitet-nach-zeilenloeschung.test.js — ROUGE |
| R5 | **Bloquant (paie)** — cousin de R1 (soupçon B.r1, prouvé) | « Kasten duplizieren » au MILIEU de la semaine insère la copie à bi+1 ; la réindexation (`hinweise`, PIPE, `durchfuehrung`, `conf2`) oublie `state:ist` : chaque Kasten qui descend lit l'Ist d'une autre clé (paie sur le plan, ou sur le pointage d'un autre). Banc : B payé 450 min (plan) au lieu de 540 (son pointage). Exposition prod : requête R5-12. | src/legacy/App.jsx:8538 (duplikatAnlegen à bi+1) · :8595-8598 (liste réindexée) · src/lib/baustelleCascade.js:586 / :659 | bancs/r5-ist-gleitet-nach-kasten-duplikat.test.js — ROUGE |
| R6 | **Majeur (paie, concurrence rare)** | File hors ligne générique : le rejeu d'une clé entière fusionne à trois voies JUSQU'AU CHAMP. Deux corrections d'un même pointage Ist (début corrigé hors ligne, fin corrigée en ligne) donnent une plage que personne n'a saisie (06:00–13:00 = 390 min, saisies 510 et 330), sans conflit sur von/bis (seul `ts` est signalé) → paie sur un pointage inventé, sans trace lisible. Exposition prod : R6-13. Piste : traiter un enregistrement Ist (et un décompte) comme ATOME dans `dreiWege` (une valeur `{von,bis}` se choisit entière, conflit tracé). | src/lib/storage.js:2174 dreiWegeZusammenfuehren · :2179 dreiWege (objets clé par clé) · :2355 zusammenfuehrenUndSenden | bancs/r6-offline-rejeu-mischt-ist.test.js — ROUGE (2/2) |
| R2 | **Majeur (Statistik/Kosten)** | Le coût salarial par Baustelle de la Statistik recalcule chaque Schicht avec l'Ist BRUT : il ignore le décompte du Lohn-Manager (`state:zeitbefunde`, art « abrechnung ») et le mode « nur bestätigt ». Banc : paie 100,00 € (300 min décomptées), Statistik 150,00 € ; en « nur bestätigt » une Schicht non confirmée : paie 0 €, Statistik 150 €. L'agrégat déposé `state:lohnkosten` (lu par les comptes sans taux) hérite du même écart. | src/lib/geld.js:488 · src/modules/statistik/components/StatistikBereich.jsx:266 · (paie : src/modules/lohn/logic.js:313 `karte.istFuer`, zeitbefund/abrechnung.js:746) | bancs/r2-statistik-ignoriert-lohnmanager-abrechnung.test.js — ROUGE (2/3) |
| R3 | **Majeur (Kosten carburant)** | L'ensemble des chantiers « à carburant réel » est construit sur toutes les positions SANS période ; pour ces chantiers, l'estimation `fuelBy` est retirée de TOUTES les périodes, alors que le réel n'est compté que dans la sienne. Un ticket d'octobre efface l'estimation de septembre → septembre 0 €. Banc : 0 ct au lieu de 4 000 ct. (Hypothèse voisine, non jugée : dans le mois du ticket, l'estimation des AUTRES conducteurs du chantier est aussi retirée — règle « le réel remplace l'estimé » à confirmer.) | src/modules/statistik/hooks.js:224 · src/modules/statistik/logic.js:771 · sammler.js:357 | bancs/r3-kraftstoff-schaetzung-verschwindet-ausser-periode.test.js — ROUGE (1/3) |
| R4 | **Majeur latent (paie)** — Bloquant si R4-11 > 0 en prod | Un tag de semaine présent deux fois dans `plan:index` fait charger la semaine deux fois : rien ne déduplique l'index à la lecture → toutes les heures et la paie de la semaine doublées. Aucun écrivain connu ne crée le doublon (`indexMitWoche` déduplique), mais `App.jsx:2286` réécrit l'index depuis `d.weeks` et la restauration de sauvegarde (`backup.js:1720`) le reprend tel quel. Banc : 4 500 min au lieu de 2 250. | src/lib/ladeplan.js:29 (wochenFenster) · :52 (ordneNachIndex) · src/data/repositories/planung.js:1296-1330 (wochenLesen rend `tags.map`) · src/legacy/App.jsx:2286 | bancs/r4-paie-cas-de-saisie.test.js — 1 ROUGE / 6 |
| — | vert | Cas de saisie de la paie qui TIENNENT (même banc R4) : somme de N journées ; correction de l'Ist (même clé, la dernière valeur gagne) ; rejeu hors ligne de la même saisie (pas de double) ; nuit 31.10→01.11 comptée une fois, au mois de son début ; nuit du changement d'heure 24→25.10 = +60 min vécues ; MA sorti payé au même taux par le registre `sd.austritte`. Note : la Pausenregel est datée (`netMinutes` sans date ≠ avec date) — la paie passe la date, correct. | src/lib/lohn.js:820 · lib/stammdaten.js:181 | bancs/r4-paie-cas-de-saisie.test.js — 5 VERTS |

## Voisins directs rejoués sur a1f95e4a4 (verts, 5 fichiers / 40 tests)
unterkunft/aud-g4a-ein-monat-am-cent · statistik/s050-unterkunft-kosten ·
statistik/sammler-unterkunft-konzept · lohn/sim5-a17-lohnkosten-je-baustelle ·
abwesenheit/ext09-urlaub-lohn-genau-einmal → hébergement conservé au centime,
Σ chantiers + seaux = Brutto (sans Ist ni décompte), Urlaub payé une fois.

## File hors ligne générique (storage.js) — jugée
- Écrasement d'une écriture plus récente : NON au niveau du conflit d'un même champ (`meinsGewinnt` = la saisie la plus récente, storage.js:2368) ; la perdante est tracée (appareil + Verlauf) avant l'envoi.
- Doublons : NON (listes à identifiant fusionnées par `kennung`, `zeilenVereinigen`).
- Perte si la session tombe pendant le rejeu : NON (file sur disque avant l'envoi ; sinon l'écriture JETTE, storage.js:905).
- Défaut trouvé : la fusion CHAMP PAR CHAMP d'un même enregistrement (R6).
- `delB` (Kasten supprimé) passe par la cascade qui renumérote `state:ist` (baustelleCascade.js:1840) : pas de cousin R1/R5 de ce côté.
- Voisins rejoués verts : 6 fichiers / 102 tests (agenten-speicher-kollision-und-wiederherstellung, urgence-2210, r24 a2/a7, schale-offline, ausstand).

## Hypothèses notées, non prouvées (pas de banc)
- R1 bis : `state:anwesen` et `state:psaq` portent la même clé positionnelle et ne sont pas réindexés non plus (présence / quittance PSA glissent sur le voisin) — hors paie directe.
- R3 bis : dans le mois du ticket réel, l'estimation des AUTRES conducteurs du même chantier est retirée (règle « le réel remplace l'estimé » au niveau chantier).
- Projet archivé : la Statistik ne filtre pas l'archivage (correct : les heures restent des coûts) ; la suppression d'un chantier dans un mois clos est gardée par r34-kaskade-lohnmonat (non rejoué ici).

## Décisions prises (PROTOCOLE §0, sans attendre)
- Prod = a1f95e4a4 (sha du brief ; train 23 non reçu). Les bancs se rejouent tels quels sur le train 23.
- R4 classé Majeur latent et non Bloquant : aucun écrivain connu ne crée le doublon ; la requête R4-11 tranche en prod.
- R2/R3 classés Majeur (Statistik/Kosten, pas la paie versée).

## Chemins lus et jugés sains (sans banc propre)
- Retenues (Vorschuss, Kraftstoff) → paie : `lohn/logic.js:741` abzuegeJeMitarbeiter ← `LohnBereich.jsx:509` (Vorschüsse de `state:sonstige_antraege`, Lohnabzüge Kraftstoff « bestaetigt » du mois) ; le storno retire la ligne de `abzuege` et refuse un mois clos (`antraege/repository.js:1170-1195`) ; la Rücknahme est refusée tant qu'une retenue existe (l.980). Cohérent.
- Présence (`state:anwesen`) et PSA (`state:psaq`) : ni la paie ni la Statistik ne les lisent → R1 bis = Mineur (affichage), pas paie.

## Résultats prod (A, 21:12Z, reconciliation-prod.json 4eb6da786, lecture seule)
| Requête | Résultat | Lecture |
|---|---|---|
| M-00 | miroirs « an » ; antraege et conf2 relus depuis les TABLES | parités ci-dessous nécessaires — elles sont à 0 |
| R1-01 | 0 suppression de ligne | exposition R1 nulle à ce jour ; correction préventive |
| R1-02 | 106/106 « ohne_zeile » (2026-10) → **relancée corrigée : 0 / 0** | **faux positif de la requête** : elle lisait `pers` (forme dépliée) alors que `plan:week:*` est stocké en forme `packWeek` (`blocks[bi].p[pi][d]`). Requête corrigée (lit les deux formes), banc r0 mis sur la vraie forme (`packWeek`) — 13/13 vert. À RELANCER. |
| M-03 / M-07 / M-08 | 0 écart (Ist 106, Anträge, Kraftstoff) | miroirs fidèles |
| R2-04 / R2-05 / M-06 | vides | aucun décompte Lohn-Manager, aucun dépôt state:lohnkosten en prod : R2 sans exposition actuelle |
| M-09 | agg_* = 0 | agrégats morts vides, personne ne les lit |
| M-10 | 0 erreur de miroir | — |
| R4-11 | 11 tags, 0 doublon | R4 reste latent (pas Bloquant) |

## Verdicts de correctifs
| Constat | Correctif | Verdict | Preuve |
|---|---|---|---|
| R2 | B.stat · coord/stat-kosten bdddd65d4 | **ACCEPTÉ (partiel) — R2 reste OUVERT** pour 3 lecteurs. Le chemin de l'écran Rentabilität et de firmenkosten (buildGeld + befund + lohnPforte) rend l'euro de la paie : décompte Lohn-Manager, nur bestätigt (0 confirmé → 0 €, 1 confirmé → même euro), appelants sans options inchangés. Reste à brancher (même lecture Ist brute) : `src/legacy/App.jsx:17014` (écran Finanzen, jeton App.jsx), `GfCockpit.jsx:206`, `src/modules/dokumentation/repository.js:780` (lit `geld.lohnBy`/`lohnTeileBy`). | bancs/verdicts/r2v-verdict-buildgeld.test.js 4/4 vert sur bdddd65d4 ; r2b de B 3/3 ; voisins statistik r34-bildschirmtest, sammler, sim5-a17 : 52/52. Mon banc r2 d'origine (lohnVoll recalculé à la main) est retiré au profit de r2v (objection de B juste). |
| R1 + R5 | B.r1 · coord/r1-reindex 145fb1cfc → **1205c11a6** (m1 : l'écran suit par `nurAnzeige`, aucune 2e écriture — setIst/setAnwesen/setPsaq vérifiés) + `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/r1-reindex-app-jeton.patch` (App.jsx, jeton de A) | **ACCEPTÉ, sous condition de la pose du patch App.jsx** (sans lui, la lib corrigée n'est appelée par aucun geste : R1/R5 restent ouverts en prod). Risque résiduel (Mineur) : la réindexation de `state:ist` part APRÈS l'écriture de la semaine ; si elle échoue, l'écran dit « neu laden », mais recharger ne la rejoue pas → le décalage resterait stocké. Détection : requête R1-02 (ohne_zeile / leere_zelle). | bancs/verdicts/r1r5v-verdict.test.js 5/5 vert sur 145fb1cfc ET sur 1205c11a6 + patch (avec r1-ist-gleitet de B : 15/15) (lit la SOURCE patchée d'App.jsx : appel `zeileEinsatzSpeicherNachziehen(tagW,bi,pi)` et liste dupB `…,...ZEILE_EINSATZ_SPEICHER]`) ; bancs de B 25 + 1 expected fail ; esbuild App.jsx OK ; eslint 0. |

**21:45Z — VERDICT R1 + R5 SUSPENDU (arbitrage de C).** Banc serveur de C.aud-zeit
(`coord/audit-zeiterfassung` 808c762b0, `bancs/zf06-verdict-server.test.js`) rejoué ici sur
1205c11a6 + patch App.jsx : **2/4 ROUGE** — `zeileEinsatzSpeicherNachziehen` rend
`gefallen: ["state:ist"]` quand une case porte une `meldung` (Sakra) ou un `geprueft`
(Lohn-Manager) : la garde serveur refuse à l'Einsatzleitung la réécriture de ces cases, la
renumérotation tombe, et le décalage R1 reste précisément sur les pointages contrôlés.
Règle pour toute tête suivante de B.r1 : rejouer r1r5v-verdict + zf06-verdict-server avant d'accepter.

| Constat | Correctif | Verdict | Preuve |
|---|---|---|---|
| R3 | B.stat · coord/stat-kosten 35f448e78 | **ACCEPTÉ.** L'estimation ne se tait que dans les mois du réel (`echteKraftstoffMonate`) : septembre garde 40 €, octobre = 60 € réels (pas 60 + 30), année = 100 €. | bancs/r3 (mon banc d'origine) 3/3 vert ; bancs/verdicts/r3v-verdict.test.js 3/3 ; voisins `src/modules/statistik/__tests__/` + r3b + r2b : 103 fichiers / 899 tests verts. |
| R2 (suite) | B.stat · 35f448e78 + `TABLEAU/stat-kosten-app-r2.patch` (jeton) | **ACCEPTÉ pour GfCockpit, Cockpit (trend) et les Firmenergebnisse de FinanzenView ; R2 reste OUVERT pour 2 lecteurs** : le `buildGeld` propre à FinanzenView (`App.jsx:17014`, lu l.17179/17190/17194/17558 — Lohn par semaine/mois) n'a toujours ni `befund` ni porte ; `dokumentation/repository.js:780` idem. | patch `git apply --check` OK, esbuild App.jsx OK ; r2v 4/4. |
| R2 (fin) | B.stat · coord/stat-kosten 00dbfb4fe + `TABLEAU/stat-kosten-app-r2.patch` (jeton) | **ACCEPTÉ — R2 CLOS à la pose du patch App.jsx.** Les 3 derniers lecteurs passent l'Ist par le Zeitbefund et la porte de la paie : FinanzenView `const G=buildGeld(…{ist,befund,lohnZaehlt,…})`, GfCockpit, `dokumentation/repository.js:780` (`lohnQuellenLesen` : même composition qu'App.jsx:2487 ; lecture en échec → ancien calcul, jamais 0 €). | patch apply OK, esbuild OK ; r2v + r3v + r2b + r2c + `src/modules/dokumentation/` : 20 fichiers / 211 verts ; eslint : 1 erreur PRÉEXISTANTE sur a1f95e4a4 (`dokumentation/repository.js:1153` `stueck`), pas de B. |
| R1 / R5 | B.r1 · coord/r1-reindex 2e05df666 (App.jsx posé 4 lignes ; migration 20261107137500 garde « déplacement pur » ; `TABLEAU/r1-reindex-app-extension.patch`) | **R1 ACCEPTÉ** (suspension levée : zf06-verdict-server de C.aud-zeit VERT avec la migration) — à condition qu'A applique la migration 20261107137500. **R5 ACCEPTÉ sous condition de l'extension** (sans elle, le banc dupB reste rouge). Observation Mineure (pas bloquante) : le « déplacement pur » laisse un compte non-MA ÉCRASER la case cible même `geprueft`, si une case identique monte d'une rangée du dessous et quitte sa source — cohérent avec les droits de l'Einsatzleitung sur le plan, à garder en tête. Risque résiduel inchangé : pas de rejeu si la renumérotation tombe (détection R1-02). | sans extension : r1r5v 4/5 (dupB rouge) ; avec : r1r5v + zf06-verdict-server + bancs de B = 5 fichiers / 28 verts + 1 expected fail. |
| R1 / R5 (final) | B.r1 · coord/r1-reindex **0ad5b46ab** (App.jsx posé, extension dupB comprise ; migration 20261107137500) | **ACCEPTÉ** — condition unique : A applique la migration 20261107137500 (staging puis prod). Observation mineure et risque résiduel : voir ligne précédente. | r1r5v-verdict + zf06-verdict-server + bancs de B : 5 fichiers / 28 verts + 1 expected fail ; esbuild OK ; eslint 0. |

## Exposition prod R6 (A, 21:55Z)
R6-13 : **37 fusions hors ligne sur state:ist en octobre** (0 en novembre) ; aussi antraege 7, zeitbefunde 7, plan:week 3, fuelreq 1.
Une fusion n'est pas forcément un mélange : la requête **R6-14** (ajoutée, testée 16/16) isole les pointages dont seul « .ts »
a été en conflit — la signature exacte du banc R6 — et liste leurs semaines. Si R6-14 > 0 : R6 devient Bloquant paie (octobre).
**22:01Z — R6-14 prod (A) : 37 fusions, 18 avec conflit, 0 pointage suspect.** Aucun pointage d'octobre n'a été
assemblé par la fusion : R6 reste **Majeur (latent)**, sans dommage de paie constaté ; la correction reste à faire (aucun lot B).

## ÉTAT À LA PAUSE (22:15Z, ordre de C)
| # | Gravité | État |
|---|---|---|
| R1 | Bloquant paie | correctif B.r1 0ad5b46ab ACCEPTÉ côté app ; **la migration 20261107137500 est REFUSÉE par C.aud-zeit (ZF-06-g : droits, une Prüfung pourrait glisser sur la case d'un autre — cf. mon observation mineure)** : A ne la pose pas, r1 ne part pas au train tant qu'une nouvelle garde n'est pas acceptée par C.aud-zeit. Exposition prod 0 (R1-01/R1-02) |
| R5 | Bloquant paie | même correctif, même blocage (garde serveur) ; exposition R5-12 non reçue |
| R2 | Majeur Statistik | B.stat 00dbfb4fe ACCEPTÉ — clos à la pose de stat-kosten-app-r2.patch ; exposition prod 0 |
| R3 | Majeur Kosten | B.stat 35f448e78 ACCEPTÉ |
| R4 | Majeur latent paie | sans correctif ; prod 0 doublon (R4-11) |
| R6 | Majeur paie (latent) | sans correctif ; prod 37 fusions, 0 suspecte (R6-14) |
reconciliation-prod.json : 15 requêtes, banc r0 16/16 vert ; toutes lues en prod sauf R5-12.

## VERDICT FINAL R1 + R5 (07.11, 05:5xZ) — coord/r1-reindex 3db0f0162, confirmé sur la tête e81dbc5ba
**ACCEPTÉ.** Migrations 20261107137500 PUIS 20261107137600, posables ensemble (accord C.aud-zeit, ZF-06 v3).
- r1r5v-verdict 5/5 (Zeile löschen + dupB depuis la SOURCE d'App.jsx) ; la renumérotation attend l'écriture du plan
  (`zeileEinsatzNachziehen.js:50` `planWarten`), dupB attend `duplikatGespeichert`.
- zf06-verdict-server (afe0a3d36) : bloc v3 « plan écrit d'abord » 3/3 vert (simple, Meldung, geprüft) ; contre-épreuve
  d'attaque (case geprüft glissée sur l'autre, plan intact) REFUSÉE — vert. Les 2 rouges du VIEIL bloc (renumérotation
  sans écrire le plan) sont attendus sous v3 : c'est exactement l'attaque.
- Tête e81dbc5ba (avec R6 696830e24 et R4 52648de7f) : 53 verts + 1 expected fail ; seuls rouges = le vieux bloc zf06 (attendu)
  et le TÉMOIN de mon banc r4 « la fenêtre garde le doublon » (s'inverse avec le correctif — la copie de B, sans témoin, est verte).
- esbuild App.jsx OK ; eslint : 1 erreur préexistante en prod c97397817 (`storage.js:437` `ok`), pas de B.

## FIN DE L'AUDIT REMONTÉE (07.11)
| # | Gravité | État | Fenêtre B · tête attendue |
|---|---|---|---|
| R1 | Bloquant paie | **FERMÉ côté audit** (accepté) — à poser : App.jsx + migrations 137500+137600 | B.r1 · coord/r1-reindex e81dbc5ba |
| R5 | Bloquant paie | **FERMÉ côté audit** (même correctif) | B.r1 · e81dbc5ba |
| R4 | Majeur latent paie | **FERMÉ côté audit** (A.rel-paie ebc9703d4 + mon r4 vert hors témoin) | B.r1 · 52648de7f ⊂ e81dbc5ba |
| R6 | Majeur paie (latent ; prod 0 suspecte) | **FERMÉ côté audit** (A.rel-paie ebc9703d4 ; mon r6 2/2 vert sur e81dbc5ba) | B.r1 · 696830e24 ⊂ e81dbc5ba |
| R2 | Majeur Statistik | **FERMÉ côté audit** — à poser : stat-kosten-app-r2.patch | B.stat · coord/stat-kosten 00dbfb4fe |
| R3 | Majeur Kosten carburant | **FERMÉ côté audit** | B.stat · 35f448e78 ⊂ 00dbfb4fe |
OUVERT : aucun constat sans correctif accepté. Restent à POSER par A (train) : r1-reindex e81dbc5ba (+ 2 migrations) et stat-kosten 00dbfb4fe (+ patch App.jsx).
JSON : reconciliation-prod.json (15 requêtes, select seuls, agrégats), envoyé à A le 06.11 ; toutes lues en prod SAUF **R5-12** (exposition dupB au milieu) — redemandée.
Observations mineures gardées : garde « déplacement pur » (couverte par v3) ; `zeitAtom` vaut pour tout objet von/bis (A.rel-paie) ; pas de rejeu réseau de la renumérotation (détection R1-02).

**Complément FIN (07.11, 06:0xZ) — R5-12 prod : 1 duplication « au milieu » en octobre** (même geste dans les deux journaux).
Conclusion : exposition R5 RÉELLE mais ponctuelle (1 semaine d'octobre). L'ordre de pose ne change pas (e81dbc5ba +
137500/137600 au train 24 : le correctif protège l'avenir). Pour le passé : requête **R5-15** (ajoutée, PGlite 17/17) —
nomme la semaine (tag) et compte les pointages Ist des Kästen ≥ cible ; si ist_ab_ziel > 0, le Lohn-Manager revoit ces
pointages de cette semaine (Nachtrag si octobre est clos). Aucune correction de données par l'audit.
