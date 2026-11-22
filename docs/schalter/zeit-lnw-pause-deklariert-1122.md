# Interrupteur `zeit:lnw_pause_deklariert_1122` — la pause DÉCLARÉE sur le Leistungsnachweis (n°723, ZF-m3 part LNW)

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration, aucune garde serveur : pas d'entrée dans ETAT-CIBLE.json, comme `zeit:zf_mineurs` et `lohn:lnw_bis_2400`). Allumée par A : staging d'abord (R9 de M6), puis prod avec l'accord du propriétaire.

Lecture : `lnwPauseDeklariertAn()` (`src/lib/lnwPauseDeklariert.js`), par le lecteur pur `schalterAn` de `src/lib/schalterKarte.js` (posé par `src/data/backendFlag.js`, et par `scripts/daten/cmp-paie-nov-lauf.mjs`). Seul le texte `"an"` allume ; absent ou toute autre valeur = AUS.

## Ce qu'il change
`src/lib/lnw.js#lnwZeile`, la ligne du Leistungsnachweis (écran LN-Management › Leistungsnachweis vorbereiten), pour un Kunde réglé « Mit bestätigten Ist-Zeiten verbinden » (`lnwMitIstzeiten`) :
- **AUS** : la pause de la RÈGLE du Nachweis (30 min jusqu'à 10 h, 60 au-delà), comme aujourd'hui, à l'octet.
- **AN** : si l'Ist de la ligne est libéré « ok » et porte une pause déclarée lisible (minutes entières, ≥ 0, plus courte que la Schicht — champ « Pause » de la Zeiterfassung, ZF-m3, sous `zeit:zf_mineurs`), le LNW porte **la pause déclarée, jamais sous le minimum légal** (ArbZG § 4 : plus de 6 h → 30 min, plus de 9 h → 45 min ; `arbzgMindestPause`, mêmes seuils que `lib/arbzg.js#arbzgArbeitsMinuten` sans sa marche paie de 10 h). Les heures du LNW (SVS, ÜZ, Zuschläge du LN) suivent cette pause.
  - la ligne porte `pauseQuelle` (`erklaert` | `mindest`), `pauseRegel` et `pauseAbweichung` ;
  - un écart avec la règle (ou une déclaration relevée au minimum légal) se SIGNALE : une entrée **non obligatoire** « Pause prüfen — Name, Datum: im Nachweis X Min., Pausenregel Y Min. » dans « Noch zu ergänzen » de la Vorbereitung. Rien ne se bloque.
  - Ist non « ok », Ist sans pause déclarée, pause illisible, Kunde « Aus dem Wochenplan », Helfer : ligne identique à AUS.
  - **Borne (M3 dsqm, 22.11)** : seule une ligne à partir du **01.12.2026** (`LNW_PAUSE_DEKLARIERT_AB`) prend la pause déclarée ; une ligne d'avant (novembre, clos, et plus tôt) garde la règle, même sous AN. La paie a la même borne (`zeit:lohn_pause_deklariert_1122`, `src/lib/lohnPauseDeklariert.js`). Allumage : les deux clés ensemble, ou aucune.

**La paie n'est pas touchée** : elle garde sa Pausenregel (`lib/lohn.js#pauseMinFor`) et aucun module de la paie n'importe `lib/lnw.js`. Le cmp-paie AN/AUS de cette clé doit dire IDENTIQUE. Les pièces LNW déjà déposées ne sont pas réécrites ; une Vorbereitung déjà déposée peut se dire « veraltet » si sa ligne change (Nachführung habituelle).

## Avant (lecture seule)
```sql
select value -> 'zeit:lnw_pause_deklariert_1122' from public.app_config where key = 'read_from';   -- attendu : null
```

## Allumer
```sql
update public.app_config set value = value || '{"zeit:lnw_pause_deklariert_1122": "an"}'::jsonb where key = 'read_from';
```

## Revenir (immédiat, sans livraison)
```sql
update public.app_config set value = value - 'zeit:lnw_pause_deklariert_1122' where key = 'read_from';
```

## Bancs
- `npx vitest run src/__tests__/m8-nuit-1122/lnw-pause-deklariert.test.js` — AUS (empreinte md5 de 10 cas relevée sur 1b24a72e31), AN, plancher légal, témoins (Ist non ok, sans pause, Kunde plan seul, Helfer).
- `npx vitest run src/__tests__/m8-nuit-1122/lnw-pause-deklariert-cmp.test.js` — le cmp LNW AN/AUS sur un mois inventé (seules les lignes à pause déclarée ≠ règle changent) et le cmp-paie AN/AUS (IDENTIQUE, octobre clos compris ; témoin DIFFÉRENT).

## Outil
`node scripts/daten/cmp-lnw-pause.mjs <eingabe.json>` (données inventées : `{ einsaetze, kunde, ist, heute }`) : nombres de lignes, md5, verdict ; aucun nom, aucun montant. Paie : `node scripts/daten/cmp-paie-nov.mjs <sha> <sha> --apres-an zeit:lnw_pause_deklariert_1122` → IDENTIQUE attendu.
