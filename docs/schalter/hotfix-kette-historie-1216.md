# hotfix:kette_historie_1216 — l'historique de la Kette sans faux zéro, réécrit tant que la saisie continue (FIX-CHIFFRES, 16.12.2026)

**Clé** : `read_from["hotfix:kette_historie_1216"] = "an"` — AUS par défaut (absente).
Module pur : `src/lib/hotfixKetteHistorie1216.js` (`ketteHistorieAn`, `nachtragWochen`, `zeileOhneFalscheNull`,
`quellenVoll`, `unterschiede`, `historieNachtragen`). Appelant : `src/modules/zwillingRegler/leitstand/laden.js`
(`vorwocheSichern` → `historieNachtragenLeitstand`). Migration ÉCRITE (non appliquée) :
`supabase/migrations/20261216110000_kette_historie_kw49_50_nullen.sql` ; inverse :
`supabase/rollback/20261216110000_kette_historie_kw49_50_nullen_inverse.sql`.

**Rückweg** : clé absente ou ≠ "an" → `vorwocheSichern` suit la ligne d'hier (écrite une fois) ; la migration ne fait rien
si la clé n'est pas « an » au moment où elle tourne. Retour des données : poser l'inverse (remet 0 d'après la trace).

## Ce que fait la clé (audit 1, B1)

1. Un maillon 4–6 (Durchgeführt, Nachgewiesen, Freigegeben) n'entre dans `zwilling_kette_woche` que s'il a été jugé par
   la mesure « Wahrheit » (une heure ja/nein d'une vraie saisie). Sans `wahr` lu : null = « nicht gemessen », jamais 0.
2. Les semaines closes dont le dimanche date de 1 à 21 jours sont recalculées à chaque ouverture de la Lage par la
   Leitung : absente → écrite (`zwilling_kette_woche_schreiben`) ; différente → réécrite par
   `zwilling_kette_woche_korrigieren` (trace dans `zwilling_kette_woche_verlauf`, raison « Nachtrag 1216 … »).
   Réécriture seulement si le constat a été lu par le chemin « Wahrheit » et les LN lus.
3. Migration : KW 49 et KW 50, maillons 4–6 valant exactement 0 → null, avec trace.

Ordre de pose : allumer la clé, puis appliquer la migration (sinon elle ne fait rien). Si la carte des clés n'est pas
encore chargée à l'ouverture (la cause du 0 du 14.12 à 00:00), l'écriture d'hier peut encore passer une fois : elle est
réécrite à l'ouverture suivante, tant que la semaine a moins de 21 jours.

Effet attendu : Tempo « Dezember 2026 » dit « gemessen bis Bestätigt » au lieu de « 0 % » ; Regler › Glieder ne désigne plus
Durchgeführt comme goulot sur un 0 non saisi ; le Planspiel part de la même histoire corrigée.

Paie : rien lu, rien écrit. Aucune clé allumée par la session.
