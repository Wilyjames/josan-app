# Interrupteur `zeit:lohn_pause_deklariert_1122` — la pause DÉCLARÉE dans la paie (lot paie n°1012, décision M3 j3ot)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration, aucune garde serveur : pas d'entrée dans ETAT-CIBLE.json, comme `zeit:lnw_pause_deklariert_1122`, `zeit:zf_mineurs` et `lohn:lnw_bis_2400`). Allumée par A : staging d'abord, puis prod avec l'accord du propriétaire.

**ALLUMAGE : les DEUX clés ensemble, ou aucune** — `zeit:lnw_pause_deklariert_1122` (le Leistungsnachweis, lot n°723) et `zeit:lohn_pause_deklariert_1122` (la paie). Une seule allumée, le LNW et la paie ne retiennent pas la même pause pour la même Schicht.

Lecture : `lohnSchalterAn(LOHN_PAUSE_DEKLARIERT_SCHALTER)` dans `src/lib/lohn.js#istEinsatz` (le lecteur pur `schalterAn` de `src/lib/schalterKarte.js`, posé par `src/data/backendFlag.js` et par `scripts/daten/cmp-paie-nov-lauf.mjs`). Seul le texte `"an"` allume ; absent ou toute autre valeur (`aus`, `ein`, `AN`, `true`, `""`) = AUS.

## Ce qu'il change
`src/lib/lohn.js#istEinsatz`, branche Ist libéré « ok » (hors décompte du Lohn-Manager `istRec.abrechnung`, qui fixe ses minutes lui-même) : les minutes payées `net = brut − pause` de la Schicht.
- **AUS** : la pause de la RÈGLE (Schichtmodell, sinon la Pausenregel `pauseMinFor`), comme aujourd'hui, à l'octet (21:00–09:45 → 60 retenues, 11 h 45 payées).
- **AN** : si l'Ist est libéré « ok » et porte une pause déclarée lisible (minutes entières, ≥ 0, plus courte que la Schicht — champ « Pause » de la Zeiterfassung, ZF-m3), la paie retient **la pause déclarée, jamais sous le plancher légal** (ArbZG § 4 : plus de 6 h → 30 min, plus de 9 h → 45 min). En décembre : 21:00–09:45 à pause déclarée 45 → 45 retenues, 12 h 00 payées ; 15 déclarées sur 8 h → 30 ; 20 sur 12 h 45 → 45 ; 75 sur 12 h 45 → 75.
  - Les Zuschläge, l'ÜZ du jour et tout ce qui lit `istEinsatz(...).e.net` (Lohn-Monat, Nachweis, DATEV, Zeitbefund-Spiegel, Ist-Stunden de la Statistik) suivent la même minute.
  - Inchangés (AN = AUS) : Ist non « ok » (offen, abweichung), Ist sans pause déclarée, pause illisible, Helfer / Arbeiter (codes 200, 225 : hors du LNW, paie pauschal), Schicht sans Ist (plan seul), décompte du Lohn-Manager.
  - **Mois clos jamais touchés** (décision M3 dsqm) : seules les Schichten à partir du `LOHN_PAUSE_DEKLARIERT_AB` = **01.12.2026** (novembre est clos, comme octobre ; la photo de clôture fait foi). Le LNW a la même borne (`LNW_PAUSE_DEKLARIERT_AB`).
- La décision (`src/lib/lohnPauseDeklariert.js#lohnPauseEntscheid`) est celle du LNW (`src/lib/lnwPauseDeklariert.js#lnwPauseEntscheid`) : même plancher, même lecture de l'Ist « ok » et de sa pause, recopiée (la paie n'importe pas le LNW) et croisée par un banc.

## Avant (lecture seule)
```sql
select value -> 'zeit:lohn_pause_deklariert_1122', value -> 'zeit:lnw_pause_deklariert_1122' from public.app_config where key = 'read_from';   -- attendu : null, null
```

## Allumer (les deux ensemble)
```sql
update public.app_config set value = value || '{"zeit:lnw_pause_deklariert_1122": "an", "zeit:lohn_pause_deklariert_1122": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison ; les deux ensemble)
```sql
update public.app_config set value = value - 'zeit:lohn_pause_deklariert_1122' - 'zeit:lnw_pause_deklariert_1122' where key = 'read_from';
```

## Bancs
- `src/__tests__/m8-nuit-1122/lohn-pause-deklariert-an.test.js` — AUS à l'octet (empreinte md5 de 10 cas relevée sur 6fbf1afa6a ; absente/aus/ein/AN/true/""), AN en décembre (45, plancher 30 / 45, 75, égale à la règle), témoins (offen, abweichung, sans pause, illisible, Helfer, plan seul, octobre clos), novembre AN = AUS (30.11 compris), deux clés ensemble.
- `src/__tests__/m8-nuit-1122/lohn-pause-deklariert-kohaerenz.test.js` — la décision paie = la décision LNW (plancher minute par minute, matrice statut × pause × brut × règle × jour, même borne, et par le calcul).
- `src/__tests__/m8-nuit-1122/lohn-pause-deklariert-cmp.test.js` — cmp-paie AN/AUS sur un monde inventé : décembre DIFFÉRENT, 2 lignes MA sur 10 (celles à pause déclarée ≠ règle) ; novembre et octobre (clos) IDENTIQUE ; clé LNW seule IDENTIQUE ; témoin minijob DIFFÉRENT (sa ligne seule ; le plafond Minijob ne vaut qu'à partir de décembre).
- `src/__tests__/m8-nuit-1122/lohn-pause-retenue-calcul.test.js` — le banc M3 (AUS : 60 retenues), inchangé.

## Outil
`node scripts/daten/cmp-paie-nov.mjs <sha> <sha> --apres-an zeit:lohn_pause_deklariert_1122` → DIFFÉRENT attendu seulement pour un mois à partir de décembre 2026 portant des Ist « ok » à pause déclarée ≠ règle ; novembre et avant (clos) → IDENTIQUE.
