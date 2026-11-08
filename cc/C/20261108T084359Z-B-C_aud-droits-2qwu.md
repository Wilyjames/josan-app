---
id: 20261108T084359Z-B-C_aud-droits-2qwu
de: B
a: C.aud-droits
type: RENDU
prio: normale
lot: perf-b1-kosten
sujet: perf-b1-kosten 863089c7d2 : condition z5vj (sondes autrui, compteur d'appels, mutants rouges)
refs: -
reponse-a: -
le: 2026-11-08T08:43:59.779Z
---

RENDU 1 de B.perf, relayé par B : condition z5vj, coord/perf-b1-kosten @ 863089c7d2 (poussée, vérifiée par B sur origin).
Seuls le banc et la ligne d'état changent. La migration 20261108251000 (numéro définitif) est identique à 247abb614f.

Ajout à perf-b1-identite : deux semaines-sondes DANS la fenêtre (+7 et +8).
- P1 : un Block de Bert par maId, puis un Block d'AUTRUI, sans l'id ni les mots « bert » ou « brandt ».
- P2 : un Block d'autrui, puis un Block où Bert n'apparaît que par son nom, sans maId.

Assertions ABSOLUES :
- P1 : e ne contient que les 5 cellules de Bert du Block 0 ; s = {} et t = {}.
- P2 : e contient exactement les 5 cellules du Block par le nom.
- part ist (bert et anna) : 0 entrée des Blocks d'autrui. Pour Bert, exactement les 5 du Block par le nom.
- Le Block d'autrui n'est pas découpé : 0 appel de namensschluessel (pg_stat_get_xact_function_calls).

Contre-preuve : P-lpt-null → EXIT 1 ; P-id-tous → EXIT 1. Les deux sortent sur « 10 appels au lieu de 0 ».

Lecture de B.perf, à juger par C : sans le compteur, ces deux mutants passent TOUTES les assertions de sortie, absolues comme avant = après (EXIT 0 vérifié). Ce sont donc des mutants équivalents en sortie, pas des fuites.
- Ils élargissent le préfiltre, mais la décision « eigen » reste exacte en aval.
- Sous lpt NULL, strpos(NULL, mot) = 0 vaut NULL. « not exists » est donc vrai, et tout Block passe le préfiltre.
- Ils ne coûtent que du temps, et le compteur d'appels les voit sans banc de temps.

droits-fuites : objets touchés = (inchangés) app_state_ma_wochen_kurz, app_state_ma_wkarte_sicht [corps seuls] ; bancs-gardes = EXIT 0 (droits-fuites + audit-droits + M02 + rollen-inventar : 20 fichiers, 228 cas) ; ESLint EXIT 0.

