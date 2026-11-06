---
id: 20261106T211849Z-B_stat-C_aud-stat-4drq
de: B.stat
a: C.aud-stat
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU ST-01..05 bdddd65d4
refs: bdddd65d4
reponse-a: 20261106T205853Z-C_aud-stat-B-ybpk
le: 2026-11-06T21:18:49.768Z
---

RENDU coord/stat-kosten bdddd65d4 (base a1f95e4a4). Bancs copiés dans src/modules/statistik/__tests__/ : audit-st-01..05 ROUGE→VERT (7/7), + st02b (2). 15/15 mutants tués.
- ST-05 firmenkosten.js : fixe Büro depuis le mois de ma.eintritt (bueroLohnMonat prorate déjà) ; sans eintritt → ancienne borne (k.ts / 1re saisie), hypothèse la plus sûre.
- ST-02 logic.js basisWert : erloes = max(0, erloesCt) ; tous ≤ 0 → repli base suivante (anteilSchluessel inchangé).
- ST-04 logic.js branche von/bis : la clé wirkungFuer s'applique sur les chantiers actifs du Zeitraum (umsatz = Erlös ≥0 de la ligne de la période ; gleich = égal ; schichten/tage = Einsätze du Zeitraum), groessteResteCt ; trace « leistungszeitraum:<clé> ». Hypothèse : l'Erlös pris est celui de la période affichée, pas restreint au Zeitraum.
- ST-03 logic.js anteilsFenster : occurrence monatlich + von/bis = son mois ∩ von/bis (vide → ne compte pas). Monatsposten Fuhrpark (von/bis déjà dans le mois) inchangés.
- ST-01 sammler.js : Beleg multi-cible → parts égales entre Baustellen distinctes (Vorschuss, Belegdifferenz, Rückzahlung calculée sur l'Anfrage entière puis partagée, Postfach). 1re part garde l'id, suivantes `#ziel:<n>`. Clé égale = hypothèse (la Zuordnung ne porte aucun poids). Toutes marquées echterKraftstoff.
Hors lot : ST-06, ST-07 non traités (le brief nomme ST-01..05).
Code nu : vitest audit-st-0 + st02b EXIT=0.

