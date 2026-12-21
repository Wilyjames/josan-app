# `unterkunft:plan_kreis_1208` — le circuit des Unterkunft lit l'Einsatztabelle

**Lot** M3 · 08.12.2026 · branche `m3/unterkunft-plan-1208` · base `c7856fce90` (= production)
**Signalement** propriétaire : « le circuit des Unterkunft ne lit pas l'Einsatztabelle ».
Diagnostic : `bus/travail/M3/DIAGNOSTICS-CIRCUITS-1207.md` §C, revérifié dans le code avant correction.
**État livré** ÉTEINT. Client + migration `20261208010200_uk_plan_kreis.sql` (inverse dans `supabase/rollback/`).
Aucun DELETE, aucune table, aucune paie, aucun droit neuf.

## Ce que fait la clé

`read_from["unterkunft:plan_kreis_1208"] = "an"` — lue par le navigateur (`schalterKarte`) et par le serveur
(`uk_bedarf_fuehren`). AUS (absente, autre valeur, carte illisible) = la base, à l'octet (prouvé par les bancs).

| Défaut | AUS (la base) | AN |
|---|---|---|
| **D1** dossier d'une semaine | le dossier A15 ne couvre que la semaine du Kasten cliqué ; le clic suivant (ou la case EL déjà cochée) → « läuft » ; la semaine suivante n'arrive jamais | « läuft » seulement si les jours demandés sont **déjà couverts** par une décision ; sinon les jours non couverts partent comme **dossier de suite** (même porte `entscheidungFesthalten`). Le veilleur (`UnterkunftWaechter`) fait de même pour chaque case EL cochée : les séjours planifiés à venir qu'aucune décision (reprises comprises) ne couvre, et où l'homme n'est pas déjà logé chaque jour, partent au manager. |
| **D2** Belegung ignorée | « Unterkunft-Bedarf offen » ne compte que les Zuordnungen | un homme logé (Belegung, `maUnterkunftAm`) **chacun** de ses jours à venir est compté logé ; places vues = max(places prévues, logés) (règle de `koepfeAm`) ; logé une partie de ses jours → besoin maintenu. Client et serveur. |
| **D3** adresse | la cloche ne lit que le carnet des Stammdaten | `einsatzAdresse` : Kasten complet (PLZ+Ort) d'abord, puis carnet complet, puis ce qu'on a — comme les écrans. Adresse du Kasten d'un chantier = la première non vide d'un jour compté. Client et serveur (`_uk_js_einsatz_adresse`). |
| **D5** freigegeben sans id | dossier sans identifiant résolu : `console.warn` seul | `dispo:unterkunft` reçoit « Unterkunft freigegeben — Mitarbeiter-ID fehlt » (id `uk-freigabe:ohne-id:<ref>`, retiré par le balayage existant de la famille). Le MA ne reçoit toujours qu'avec un identifiant. |
| **S1** index serveur | le meneur ne lit que `plan:index` | il lit aussi les tags de `plan_wochen` (kopf posé, non supprimée, par lundi) que l'index ne nomme pas — comme `listWeeks` en mode `tables` — chacun par sa copie `plan:week:<tag>`, même borne. |

## Revue indépendante (GO pose AUS) — corrections avant l'allumage

- (2) D5 ne sonne que pour un dossier encore actuel : `bis` (sinon `von`) ≥ aujourd'hui (Berlin) — `ohneKontoNochAktuell`.
- (3) Serveur D2 : les Belegungen sont normalisées UNE fois par appel (tableaux nom/maId/von/bis), puis jointure ; plus de re-dépliage par homme et par jour (`_uk_js_belegt_am` retirée).
- (4) S1 : `and (pw.monday is null or pw.monday + 6 >= v_heute)` — les semaines finies des tables ne sont pas lues (index `plan_wochen_monday_idx`).
- (5) Comptage à blanc avant allumage : `scripts/unterkunft-plan-kreis-1208-trocken.mjs` (SQL d'export `begin transaction read only … rollback`, puis comptage local par les fonctions du client ; sortie : nombres seulement — dossiers de suite D1, cases EL concernées, dossiers D5 tous / qui sonneraient).
- (7) Une Belegung qui ne porte que `maId` trouve l'homme par l'identifiant de sa cellule du plan (abgerechnet → `abMaId`, sinon `maId`) ; JS et SQL, parité au banc.

## Revérifié / écarté

- D5 : la base n'émet **pas** à `ma:<Nom>` (`freigabeGlocken` résout le nom par un homonyme unique, sinon `ohneKonto`) ; `freigabeHinweis` porte bien `ma:<Nom>` mais n'est posté par personne. Défaut réel = le silence ; corrigé.
- D1 : correctif choisi = dossier de suite plutôt qu'étirer `bis` : pas de porte d'écriture neuve (inventaire gate-sweep), l'historique et un dossier `gebucht` restent intacts, le verrou de mois suit le `von` du nouveau dossier.
- S1 : prouvé dans le code (asymétrie d'index). Une semaine présente dans les tables mais **sans copie KV** reste non lue côté serveur (limite).

## Ce qui reste (hors clé)

- **D4** compteur du menu (`src/legacy/App.jsx` ~l.4494, sous arbitrage M3) : non touché. Correctif décrit : compter avec la même source que la cloche (`bedarfGlockenKreis` sur toutes les semaines `data.weeks` ≥ aujourd'hui, avec règles/Belegungen) au lieu de la seule semaine ouverte sans règles.
- L'écran Zuordnungen (`UnterkunftZuordnungen.jsx`, `bedarfJeBaustelle`) ne compte toujours pas les Belegungen (non demandé ; même règle réutilisable).
- Le veilleur D1 n'écrit que pour un profil autorisé (`torWache("unterkunft")`) ; un refus est dit en console, non retenté dans la session.

## Lecteurs de la clé

`src/modules/unterkunft/planKreisSchalter.js#planKreisAn` ← `planBedarf.js#bedarfMelden`, `planFreigabe.js#freigabeGlocken`,
`components/UnterkunftWaechter.jsx` (bedarf, veilleur D1) ; serveur `public.uk_bedarf_fuehren()` → `_uk_bedarf_soll_wahl`.

## Bancs

- `src/modules/unterkunft/__tests__/uk-plan-kreis-1208.test.js` (client : chaque défaut AUS = rouge mesuré, AN = vert).
- `src/modules/unterkunft/__tests__/uk-plan-kreis-1208-pglite.test.js` (serveur : rouge sur la base, AUS à l'octet, vert, parité JS, inverse ; `UKK_MUTANT=1` → 6 rouges).
- Banc voisin ajusté (ordre de pose seulement) : `src/__tests__/v3-f1/meneurs-keine-auferstehung-pglite.test.js`.
