# FIX-CHIFFRES · 16.12.2026 — rapport

Branche : `reprise/fix-chiffres-1216` (partie de `reprise/planspiel-prod-1215` = prod). Mission : `docs/fix-1216/FIX-CHIFFRES.md`
(branche `reprise/fix-audits-1216`), audits 1 (chiffres) et 4 (cohérence). Ordre de la Chefin : « tous les chiffres justes,
aucun faux 0 ». Personne ne met en prod pendant ce temps : tout est livré sur la branche, clés AUS, migrations ÉCRITES.

## 0. En bref

| Lot | Commit | Clé (AUS) | Contenu |
|---|---|---|---|
| 1 | `ff7faa2c28`, `0d3f3d1661` | `hotfix:kette_historie_1216` | B1 : historique de la Kette sans faux 0, réécrit tant que la saisie continue (< 21 jours) ; migration KW 49–50 |
| 2 + 4 | `5828aa18dd` | `hotfix:chiffres_1216`, `hotfix:eine_quelle_1216` | B5, B4, G1, G2, G3, G5, G12, G13 ; source unique des chiffres de la chaîne (audit 4 pt 4 et 1.2), G4, G7, G8, banc d'égalité |
| 3 | `cb9f75c931`, `0769b53be3` | `hotfix:automatik_alle_1216` | G14 : « heute ausgeführt » compte tous les autopilotes ; migration |
| 5 | `51af333129` | `hotfix:frist_eine_1216` | audit 4 pt 1.4 : une Frist d'étape, une source ; migration |
| rapport | (ce commit) | — | rapport + registre de lecture |

Pas touché (comme demandé) : B2 et B3 du Planspiel — H1 les corrige avec la SOURCE UNIQUE ci-dessous (§ 4).
Paie : ni lue ni touchée (aucun import vers lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx).
`src/legacy/App.jsx`, `AssistentFrage.jsx`, bloc WORTLAUT 489 : intouchés. Fichiers existants : lignes complétées, aucune
ajoutée (les gardes de lignes de `laden.js` 314, `LeitstandPremium.jsx` 236, etc. passent). Aucun `<select>`, type date/time,
px (sauf 1px), `#000` ajouté ; « Std. », « nicht gemessen », « du ».

## 1. Périmètre (lecture intégrale)

Fichiers touchés ou en cause (46 fichiers, voir § 8 pour la preuve) :
- chaîne / Leitstand : `src/modules/zwillingRegler/leitstand/{laden,kette,ausnahmen,stundenEinmal}.js`, `leitstand/ProfilZieleVoll.jsx`,
  `leitstandPremium/{modell.js,LeitstandPremium.jsx}`, `kettePremium/{wahrheit.js,KettePremium.jsx}`, `stundenKette.js`,
  `q5t7/{tempo.js,TempoKarte.jsx}`, `uebung/vorwocheUebung.js`, `q1Konzept/q1Konzept.js`, `q6/{prognose.js,FaktenPrognose.jsx}`,
  `premium/ProfilZieleVollPremium.jsx`, `reglerPremium/{modellVoll.js,GliederPremium.jsx}`, `selbst/selbst.js`,
  `quelle/zahlenQuelle1216.js` (neuf) ;
- Tagesbericht : `src/modules/tagesbericht/{logic.js,digzwLage.js,kalenderZustand.js}`, `components/{TeamCockpit,JahrAnsicht}.jsx` ;
- bibliothèques : `src/lib/{hotfixZahlen1215,hotfixChiffresZwilling1215,lesbarZahlen1215,hotfixChiffresRegler1215}.js`,
  neufs `src/lib/{hotfixKetteHistorie1216,hotfixChiffres1216,hotfixAutomatikAlle1216}.js` ;
- SQL en cause : `supabase/migrations/{20261204100010_netz_reglage_schutz_2,20261213650100_q7b_messung_nur_server_leitung,
  20261213090000_zwilling_regler,20261214120100_autopilot_netz}.sql` ; neufs : `20261216110000`, `20261216110100`,
  `20261216110200` et leurs inverses dans `supabase/rollback/` ;
- bancs neufs : `src/__tests__/fix-chiffres-1216/*` ; contrôle : `scripts/lecture/registre-pruefen.mjs`.
Exclus (paie) : tout fichier de paie — jamais ouvert.

## 2. Chaque constat revérifié dans le code

| # | Verdict | Ce que le code dit vraiment |
|---|---|---|
| B1 | **vrai**, cause précisée | `vorwocheSichern` écrit une fois (`zwilling_kette_woche_schreiben` : `on conflict do nothing`). Le 0 vient du chemin SANS `wahr` : `leitstandLesen` ne lit `wahr` que si `wahrheitAn()`, et `schalterAn` rend faux tant que la carte des clés n'est pas chargée (ouverture à 00:00:38) ; `wocheMessenVoll` repasse alors par `konstatOffen` (posé au démarrage) → 4/5/6 = 0. `tempo.js` est juste : il prend 0 pour une mesure parce que l'historique le dit ; corrigé à la source, pas dans tempo. |
| B5 | vrai | `ausnahmen(... max = 6)` puis `slice`, et `zustandKacheln` somme la liste coupée. |
| B4 | vrai (latent) | `bedingungenWahr` dédoublonne par condition seulement ; `KettePremium.jsx:292` somme les conditions. |
| G1 | **à moitié faux** | Un jour Urlaub/Krank/Frei n'est PAS « überfällig » : `tagErfasst` le compte « erfasst ». Mais il est compté dû ET saisi : il gonfle le taux (8 jours en décembre). Corrigé : ni dû, ni saisi. Les absences du module Abwesenheit ne sont pas lues (zone paie voisine) : non traité. |
| G2 | vrai | `sollTage` : `d <= heute`. |
| G3 | vrai | trois écritures (`kalenderStunden` 1 décimale/« mindestens », Cockpit `std` 2 décimales, Jahr `|| 0` → « 0 Std. »). |
| G5 | vrai | « 0 h — nichts überfällig » dès que rien n'est « abweichung », même avec des objectifs `nicht_gemessen`. |
| G12 | vrai | `bilanzSchluss` : `verbraucht = 0` passe en « Hält ». |
| G13 | vrai | `"0 Std."` littéral ; « Engpass … (− 24 Std.) » pour une semaine à venir. |
| G14 | vrai | `netz_automatik_heute` ne lit que le Netz. |
| G4 | vrai | `ProfilZieleVoll.jsx` recalcule le poids (semaine jusqu'à aujourd'hui inclus, sans `chiffresV`, sans les conditions de la Leitung) ; arrondi entier. |
| G7 | vrai | `anteileAusHistorie` saute les null : « letzte Woche » mélange des semaines. |
| G8 | vrai | goulot = plus grande perte (Kette), plus grand écart en points (Glieder), écart au Soll en Std. (Leitstand), perte brute (Planspiel). |
| A4 pt 4 | vrai | trois moteurs (`wocheMessen`, `ketteBerechnen`, `ketteVoll`) ; `TempoKarte` et `vorwocheUebung` sans `wahr`. |
| A4 pt 1.4 | vrai | (a) `netz_reglage_anwenden` → modèle ; (b) `zwilling_frist_setzen` → `zwilling_frist` ; `zwilling_frist_wert` et le moteur (`zwilling_frist_wirkt_int`) donnent la priorité à (b). |

## 3. Chiffres : écran AVANT, écran APRÈS, valeur réelle

Prod lue en LECTURE SEULE le 16.12.2026 à 11:05 (Berlin) — lecteur de l'audit 1 (`nurLesend` + `begin transaction read only`
+ `read_only:true`), agrégats seulement, aucun nom, aucun id.

| # | Chiffre | AVANT (écran) | APRÈS (clé AN) | Valeur réelle (prod) |
|---|---|---|---|---|
| B1 | Durchgeführt / Nachgewiesen / Freigegeben KW 49 | 0 · 0 · 0 Std. | nicht gemessen (null) | `zwilling_kette_woche` KW 49 : 648 · 628 · 599 · **0 · 0 · 0** · null ; rien saisi (audit 1 : `state:ist` 0 ligne) |
| B1 | idem KW 50 | 0 · 0 · 0 | nicht gemessen | KW 50 : 404 · 404 · 365,8 · **0 · 0 · 0** · null ; `zwilling_kette_woche_verlauf` : 0 ligne |
| B1 | Tempo Dezember 2026 | 0 % (« gemessen bis Freigegeben ») | **91,7 %, gemessen bis Bestätigt** | (599 + 365,8) / (648 + 404) = 964,8 / 1.052 |
| B1/G7/G8 | Regler › Glieder, goulot | Durchgeführt 0 % → goulot « Durchgeführt » | Durchgeführt « nicht gemessen · KW 50 » ; goulot **Bestätigt** (90,5 % pour 97 %, − 6,5 Pkt.) | KW 50 : 365,8 / 404 = 90,5 % ; `zwilling_soll` vide → Soll de départ 97 % |
| B5 | Sonderfälle mit Handlungsbedarf | « 6 mit Handlungsbedarf », heures de 6 règles | **22** règles comptées et sommées ; liste de 6 + « und 16 weitere Regeln » | `zwilling_fakten` ouverts : **22 règles, 443 faits** ; heures : calcul client sur le Wochenplan → nicht gelesen en SQL |
| B4 | Kette der Stunde › Bedingungen | Σ des conditions (16 Std. pour une Schicht de 8) | union des Schichten (8 Std.) | nicht gelesen : calcul client (plan × file), latent en prod selon l'audit |
| G1/G2 | Kalender « % der Soll-Tage erfasst » | 53 / 192 = **27,6 %** (aujourd'hui dû dès 00:00, 8 absences comptées dues et saisies) | 45 / 169 = **26,6 %** (176 jours clos − 8 absences + aujourd'hui déjà saisi) ; « heute offen » à part ; couleur sur les jours clos | 16 personnes ; 176 Soll-Tage clos ; 44 jours clos saisis hors absence ; 8 absences ; 1 jour du 16.12 saisi (l'audit, à 05:00 : 23 % → 25 %) |
| G3 | Stunden décembre | Kalender « mindestens 289,8 Std. » · Cockpit « 289,75 Std. » · Jahr/KW sans heure « 0 Std. » | partout « **mindestens 289,75 Std.** » ; sans aucune heure « — » | 64 jours, 39 avec heure, 289,75 Std. (von–bis) |
| G5 | Mein Regelkreis, tête | « 0 h — nichts überfällig » (vert) | « — · nicht gemessen » si un objectif n'est pas mesuré ; « Std. » | dépend du profil ; nicht gelesen en SQL (objectifs calculés au client) |
| G12 | Bilanz schließt den Kreis | « Hält: 0 Std. von … abgerufen » (vert) | « Noch keine abgerufenen Stunden — die Bilanz wartet auf den ersten LN » | nicht gelesen : les Abrufe sont dans le magasin KV des projets, hors lecture agrégée SQL |
| G13 | Vom Fakt zur Prognose | « 0 Std. » en dur ; « Engpass: Bestätigt (− 24 Std.) » | « — · nicht gemessen » ; « noch offen bei „Bestätigt“: 24 Std. (kein Verlust, die Woche kommt erst) » | calcul client ; nicht gelesen |
| G14 | heute automatisch ausgeführt (15.12) | « heute 3 durch das Netz der Abläufe » | « heute 47 automatisch ausgeführt (Netz 3 · Terrain 44 · Geld 0 · Kommunikation 0 · Planung 0) » | Terrain 15.12 : **44** (14.12 : 13 ; 16.12 à 11:05 : 27) ; Geld 14.12 : **13** (`woche_archiviert`, automatique), 0 le 15 et le 16 ; Kommunikation et Planung : 0 sur 14–16.12. APRÈS le 14.12 : « heute 26 + Netz … (Terrain 13 · Geld 13 · …) » |
| G4 | Gewicht im Gesamtziel | « 40 % » (recalcul local, arrondi entier) | le poids du Leitstand, 1 décimale (« 25,3 % ») | nicht gelesen : calcul client (plan + file) |
| A4 1.4 | Frist d'une étape | deux valeurs possibles | une seule | `zwilling_frist` (schritt, firma) : 0 ligne ; `netz_reglage_versionen` frist : 0 → aucune divergence aujourd'hui (latent) |
| G6 | Kette « bis heute », Engpass | les Schichten d'aujourd'hui non confirmées = perte « Bestätigt » | la Kette s'arrête à hier, comme la Lage | nicht gelesen : calcul client sur le plan en mémoire (pas d'agrégat SQL fidèle) ; le banc fixe la fenêtre |
| G11 | « Was blockiert » | Lage 16.12.–13.01., Kette 17.12.–13.01. | une fenêtre : 16.12.–13.01. | idem (client) |
| G9 | blockiert (erlaubt) | Soll je Woche contre 29 jours | Soll × 29/7, dit | prod : `zwilling_soll` vide → latent (0 Soll de condition) |
| G10 | « Noch nicht nachgewiesen » | sans période | « Zeitraum: KW … » | texte seul |
| G15/G16 | Mein Zwilling MA / Fokus | « 0 bei dir », chiffres nets | « mind. N » quand une lecture manque | état d'une lecture du navigateur : pas de valeur prod |
| G19 | Abwesenheit, 4 KW | KW suivante d'abord, lu–ve, doublons possibles | KW en cours d'abord, lu–di, une fois par personne et par jour | prod (lecture seule, 14.12–10.01, tous statuts) : 140 jours-personne, 140 distincts (aucun doublon aujourd'hui), dont 36 le week-end, 6 personnes |
| G20 | Abdeckung | « 40 Std. von 40 Std. » | « … (Planzeiten inkl. Pause, …) » | texte seul |
| G21 | Kraftstoff-Prognose | hypothèses muettes | « teilweise gemessen » + hypothèses | état d'une lecture : pas de valeur prod |
| G8 (lot 10) | Leitstand premium, goulot | Q1 : aucun goulot sans Soll dépassé ; sans Q1 : la plus grande perte, Soll ignoré | la règle de la source | banc d'égalité (avec et sans Soll de la Leitung) |

## 4. LA SOURCE UNIQUE (pour PLANSPIEL-KORREKTUR, B2/B3)

Module : `src/modules/zwillingRegler/quelle/zahlenQuelle1216.js` — clé `hotfix:eine_quelle_1216`. Pur, sans React.

```js
import { eineQuelleAn, wocheQuelle, engpassEinheitlich, gewichtAnzeige, letzteWocheAnteile, ENGPASS_REGEL } from "../../zwillingRegler/quelle/zahlenQuelle1216.js";
const q = wocheQuelle(daten, faelle, heute, "vorwoche");   // daten = leitstandLesen(...) ; faelle = la file (Kompass)
// q.kw (50), q.text ("KW 50 · 07.12.–13.12."), q.basis (Beauftragt, Std.), q.luecke
// q.glieder[nr-1] = { nr, label, gemessen, ist (PROUVÉ), offen, verlust, anteil (ist/basis), geschaetzt }
// q.engpass = { nr, label, regel: "unter_soll"|"verlust", stunden, satz }  (null : aucun goulot)
// q.gewichte[profil].gewicht ; gewichtAnzeige(q.gewichte, profil).text → "25,3 %"
```

Pour le Planspiel (B2) : remplacer `g.stunden` de `planspiel1215/lesen/regelkreis.js:186` par `q.glieder[nr-1].ist` et afficher
`offen` à part (« Ist 280 Std. + 176 Std. offen », avec `q.text`) ; le goulot = `q.engpass` (et `q.engpass.satz` sous le chiffre).
`quellenLeser.js` doit lire `wocheQuelle` au lieu de `ketteVoll` brut. Pour B3 : appeler `vorschauSatz` (selbst.js), qui applique
déjà `vorschauOhneDoppel`. Le banc `src/__tests__/fix-chiffres-1216/gleichheit-1216.test.js` montre, sur le monde inventé de HF1 :
Leitstand = Lage = source (Durchgeführt **280 Std. + 176 offen**, le cas exact de B2), historique = source, Glieder et Tempo sur la
même KW, goulot et poids identiques. PLANSPIEL-KORREKTUR peut y ajouter une ligne « Planspiel = source ».

Règles tranchées (une seule définition, écrite en tête du module) : Ist = prouvé (wirksam − offen) ; goulot = le plus loin sous
son Soll en Std. (décision Z1 déjà en prod sous `zwilling:q1_konzept_1213`), sinon la plus grande perte, règle toujours nommée ;
poids = part de la Lücke sur la fenêtre du Leitstand, `anteil()` ; semaine close = la « Vorwoche » du Leitstand, dont
`zwilling_kette_woche` est la copie.

## 5. Ce que fait chaque clé, et l'ordre de pose

1. `hotfix:kette_historie_1216` (lot 1) : allumer, PUIS appliquer `20261216110000` (sinon elle ne fait rien) ; contrôle :
   KW 49/50 maillons 4–6 null, 5 lignes `zwilling_kette_woche_verlauf` « FIX-CHIFFRES 1216 B1 … ». Retour : l'inverse.
   Note : si une ouverture à minuit tombe encore avant le chargement de la carte, la ligne d'hier peut repasser une fois ; elle
   est réécrite à l'ouverture suivante (Nachtrag), tant que la semaine a moins de 21 jours.
2. `hotfix:chiffres_1216` (lot 2) : client seul, aucune migration.
3. `hotfix:eine_quelle_1216` (lot 4) : client seul.
4. `hotfix:automatik_alle_1216` (lot 3) : appliquer `20261216110100`, puis allumer.
5. `hotfix:frist_eine_1216` (lot 5) : appliquer `20261216110200`, puis allumer.
6. `hotfix:heute_fenster_1216` (lot 6, G6/G11) : client seul.
7. `hotfix:fenster_soll_1216` (lot 7, G9/G10) : client seul.
8. `hotfix:ma_mindestens_1216` (lot 8, G15/G16) : client seul.
9. `hotfix:prognose_klar_1216` (lot 9, G19 absences, G20, G21) : client seul.
10. Lot 10 (G8 dans le Leitstand premium) : sous `hotfix:eine_quelle_1216`, déjà posée au 3 ; client seul.
Fiches : `docs/schalter/hotfix-{kette-historie,chiffres,eine-quelle,automatik-alle,frist-eine,heute-fenster,fenster-soll,ma-mindestens,prognose-klar}-1216.md` ; manifestes
(`schalterManifest.json`, `fichenIndex.json`) régénérés par script.

## 6. Choix (tranchés sans question)

- B1 : réécriture par `zwilling_kette_woche_korrigieren` (existante, tracée) plutôt qu'une nouvelle fonction serveur ; 21 jours
  comptés depuis le dimanche ; réécriture seulement si le constat est lu par la « Wahrheit » et les LN lus.
- B1 : `tempo.js` n'est pas modifié — il est juste sur un historique juste.
- G1 : un jour d'absence n'est ni dû ni saisi ; le module Abwesenheit n'est pas lu (voisin de la paie).
- G2 : aujourd'hui compte s'il est déjà saisi (sinon il disparaîtrait du taux à la saisie) ; « offen » = überfällig + heute pour
  que la phrase existante (`offenText`) les sépare.
- G3 : 2 décimales partout (celles du Cockpit), « mindestens » dès qu'un jour n'a pas d'heure.
- G14 : nouvelle fonction de lecture plutôt qu'une réécriture de `netz_automatik_heute` (la carte Autopilot garde son compteur).
- A4 1.4 : source = `zwilling_frist` (celle qui agit) ; recopie par triggers, garde `pg_trigger_depth()`. Portées Projekt/Profil
  non recopiées (le modèle n'a qu'une valeur).
- B5 : la liste reste à 6 (lisibilité), le total compte tout.

## 7. Bancs

- `src/__tests__/fix-chiffres-1216/` : 6 fichiers, 43 tests, verts en `TZ=UTC` et `TZ=Europe/Berlin`.
- Régression (Berlin et UTC) : `src/modules/zwillingRegler`, `src/modules/tagesbericht`, `src/__tests__/{q11-perf-1213,zahlen-1215,
  chiffres-regler-1215}`, bancs PGlite netz-reglage / regler / leitstand-voll / szenario, migrations (selbstnennung, wortlaut-477),
  manifeste des clés : verts, sauf **4 échecs préexistants**, identiques sur `reprise/planspiel-prod-1215` sans mes commits
  (vérifié dans un worktree de la base) : `modul-verhalten-f5b-app-1213` (App.jsx, nombre de lignes), `erfassungs-stand` et
  `app-kopplung` (états A10/A12 d'App.jsx), `zwilling-rejeu-reglage-1203-browser` R2 (tâche la plus longue 112–121 ms > 100 ms
  au CPU ×4 : timing de la machine).
- Mondes PGlite partiels (sans le Netz : `classeur-ops`, 17 bancs qui retirent l'Ablauf) : la migration Frist cassait
  (`netz_reglage_versionen` / type `tagesbericht_ablaeufe` absents). Corrigé : variables `record` au lieu des types de table,
  pose des triggers et retour conditionnés à l'existence des tables. `vertretung-pglite` fige la liste des migrations : les
  trois noms du 16.12 ajoutés en fin de la ligne 197 (ligne complétée). 17/17 verts.
- Renumérotation (collision avec FIX-SERVEUR, déjà en prod) : 20261216100000/100100/100200 → 20261216110000/110100/110200,
  références suivies. Fusion de `reprise/pose-1216-b` (fichenIndex régénéré par script ; liste figée de `vertretung` complétée
  des deux migrations FIX-SERVEUR). Après fusion, UTC et Berlin : 235 fichiers, 2542 verts, 1 échec préexistant (f5b App.jsx).
- Clé AUS : chaque appelant garde sa branche d'hier (les bancs existants, écrits pour l'écran d'hier, passent inchangés).

## 8. LECTURE INTÉGRALE PROUVÉE

Registre : `docs/fix-1216/rapports/registre-lecture.json`. Commande et sortie :

```
$ node scripts/lecture/registre-pruefen.mjs docs/fix-1216/rapports/registre-lecture.json <70 fichiers : tout fichier touché (git diff contre la base) + les fichiers en cause>
périmètre : 70 fichiers, 11253 lignes ; registre : 70 fichiers
LECTURE INTÉGRALE PROUVÉE
```

## 9. Non fait, signalé

- B2, B3 (Planspiel) : H1 / PLANSPIEL-KORREKTUR, avec la source du § 4.
- Suite demandée par @parent (16.12, après la pose) : G6, G9, G10, G11, G15, G16, G19 (absences), G20, G21 et le goulot
  du Leitstand premium sont faits (lots 6 à 10, § 5). Restent :
  - G17, G18 : Planspiel (`src/modules/planspiel1215/**`) — PLANSPIEL-INHALT, je n'y touche pas ;
  - G22 et le côté Bedarfsprognose de G19 : NON faits, règle de paie — `statistik/components/StatistikBereich.jsx` importe
    `lohnkosten.js` et `lohnPforte.js`, `lib/bedarfsprognose.js` importe `lib/lohn.js` ; je ne les ai ni lus ni touchés ;
  - G20, côté Tagesbericht « Stunden » (von–bis, pause comprise) : non écrit, la même fonction sert le Kalender (G3) ;
  - les C (cosmétiques).
- Les écrans morts en prod (`premium/LeitstandPremium.jsx`, `leitstand/Leitstand.jsx` vue classique) ne sont pas branchés sur
  la source : leur clé AUS n'est jamais servie (audit 4, 1.9).
- Moteur 1 (`wocheMessen`) et `etape7/KettenZiele.jsx` : du code mort à retirer (audit 4, 1.1) ; non retiré ici (consolidation).
- G2 complété après lecture (clé `hotfix:chiffres_1216`, lignes complétées) : la liste « offen » du Team-Cockpit ajoute
  heute comme la tuile ; `gesamtGemessen` ne dit plus « nicht gemessen » quand seul aujourd'hui est dû ; la couleur de
  l'Übersicht se fait sur les jours clos, comme le Kalender. « Diese Woche » du `kalenderZustand` reste sur la règle d'hier.
- Relevés par la lecture, non corrigés (hors ordre ou consolidation) :
  - `stundenKette.js:307` déduplique par `x.e.id` (id absent → sous-compte) ; `stundenEinmal.js:59` ignore une condition
    avec heures sans `schichten`.
  - `stundenKette.js:230/243` : sur plusieurs semaines, maillon 4 additionné seulement où la Durchführung est lue.
  - `leitstandPremium/modell.js:32` : chaîne de la KW, conditions des 4 semaines à venir ; le goulot de LeitstandPremium
    emploie maintenant `engpassEinheitlich` sous `hotfix:eine_quelle_1216` (lot 10) ; `TempoKarte.jsx:146` « Am meisten verliert ».
  - `FaktenPrognose.jsx:33` / `prognose.js:19-23` : `aus[0]` trié par goulot, recherche dans la liste tronquée.
  - `zahlenQuelle1216.js` : libellé de plage (semaine suivante, lundi) — corrigé au lot 10.
  - `KettePremium.jsx:330` : `SOLL_QUELLEN.find(...).label` sans repli.
  - Frist (`20261216110200`) : Cockpit à 0 → `zwilling_frist_wert` ignore un modèle à 0 (null) ; recopie vers le modèle
    limitée aux entiers 1–30 Werktage, portée firma ; « `new.nr` NULL non gardé » : FAUX constat (`feld`, `ablauf_id`, `nr`
    sont `not null` dans `netz_reglage_versionen`, 20261203100000) — aucune migration écrite ; l'écriture du modèle contourne
    `netz_reglage_schreiben` (même verrou, même `max(version)+1`). Rejouer la migration après le retour
    (`disable trigger`) réactive-t-il le trigger ? non vérifié : poser le retour en dernier, et ne pas rejouer 100200 après.
  - Automatik : jour de Berlin par `now()` alors que le Netz suit `tagesbericht_heute()` ; filtre Geld en liste noire.


## 10. Où j'en suis (PAUSE demandée par @parent, 16.12)

- Lots 1 à 9 livrés et annoncés. Lot 10 commité ici : le goulot du Leitstand premium suit `engpassEinheitlich` sous
  `hotfix:eine_quelle_1216` (client seul, aucune migration ; la règle est dans le module feuille
  `quelle/engpassRegel1216.js`, ce qui évite un cycle d'import) ; le libellé de semaine de `wocheQuelle` est corrigé.
  Bancs zwillingRegler + fix-chiffres : UTC et Berlin verts, sauf f5b App.jsx (préexistant).
- Bords de la Frist : pas de migration. « nr NULL » est un FAUX constat (colonnes `not null`). « 0 Werktage » : comportement
  d'avant conservé (un modèle à 0 n'est pas lu comme Frist par `zwilling_frist_wert`). Recopie limitée à 1–30 Werktage,
  portée firma : documentée, pas changée.
- Reste à faire à la reprise : les C (cosmétiques) ; G20 côté Tagesbericht « Stunden » ; `TempoKarte.jsx:146`
  (« Am meisten verliert ») à brancher sur la même règle du goulot ; les relevés de lecture du § 9.
