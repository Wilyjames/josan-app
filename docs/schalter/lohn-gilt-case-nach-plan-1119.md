# Interrupteur `lohn:gilt_case_nach_plan_1119` — la case confirmée par un décompte est trouvée PAR LE PLAN (19.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:gilt_case_nach_plan_1119"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `giltCaseNachPlanAn()` (`src/modules/lohn/istGilt.js`, `lohnEntscheidAn`). Interrupteur CLIENT, calcul de paie. **Seul M6 allume.** Staging d'abord.
**Allumage (décision M3 duez, M6) : dans la MÊME minute que `lohn:sakra_zeitbefunde_server_1118` et `lohn:zb_fremd_schreiben_1118`.** Sans effet si `lohn:abrechnung_gilt_bestaetigt_1117` est AUS.

## Pourquoi (M3.paie x30i)
`statusMapMitAbrechnung` (clé `lohn:abrechnung_gilt_bestaetigt_1117`, AN en prod) confirme pour la paie la case d'une entrée de `state:zeitbefunde` qui porte un décompte du Lohn. Elle prenait la case dans l'`ort` STOCKÉ de l'entrée : `${weekTag}_${bi}_${d}_${pi}`.
Or `pi` bouge dès qu'une ligne est ajoutée ou retirée au-dessus dans le plan. Sous `lohn:zb_fremd_schreiben_1118`, la Meldung du Sakra ne réécrit plus l'`ort` de l'entrée d'un collègue.
Exemple : une entrée avec décompte stockée en pi 0 ; la ligne passe en pi 1 ; pi 0 est alors la Schicht d'un collègue. Résultat : la case du collègue est confirmée (bestaetigt), la sienne reste offen.

| AUS (aujourd'hui) | `"an"` | Type | Banc |
|---|---|---|---|
| La case = l'`ort` stocké de l'entrée. | La paie part de chaque Einsatz du PLAN (`data.weeks`) : Einsatz → `zeitbefundFuerEinsatz` → `zusatzFuerZeitbefund` (la recherche de `adapter#mitZusatz` : identité exacte, sinon le repli sans sid AB-ZB1) → décompte valide (minutes entières ≥ 0) → la case de CET Einsatz (`e.id`). Une entrée confirme au plus une case (la première ligne fait foi, clause 311). Un refus humain gagne toujours (seul « offen » ou rien est relevé). Sans `data.weeks` : le calcul d'aujourd'hui. | calcul (paie, nur bestätigt) | `src/__tests__/lohn-1119/gilt-case-nach-plan.test.js` |

Lecteurs (le 3e argument `data` est passé partout) : `lohn/lohnMonatQuelle.js`, `lohn/bueroEinsaetze.js`, `lohn/lnAbgleichVergleich.js`, `statistik/lohnPforte.js`, `dokumentation/repository.js`.
Bancs (TZ=Europe/Berlin ET TZ=UTC) :
- le cas x30i, avec et sans sid, en AUS et en AN ;
- la vraie Meldung (`zusatzBasis` depuis la ligne du plan, maId de la Durchführung) ;
- pas de double confirmation ;
- brut/versé identiques AN = AUS sur un mois sans déplacement ;
- AUS ou sans plan = aujourd'hui.

## Basculer
```sql
update public.app_config set value = value || '{"lohn:gilt_case_nach_plan_1119": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée.
