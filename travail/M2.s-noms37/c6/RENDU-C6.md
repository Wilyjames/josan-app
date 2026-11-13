# RENDU C6 « montants de paie » — preuve AVANT / APRÈS sur la prod (M2.s-noms37, 13.11.2026 ~09:40Z)
Reprise de s-lohn04 (branche m2/s-lohn04-c6-preuve-1113 @a5c64b3738, banc c6-preuve 14/14, fiche docs/ALLUMAGE-1113/C6-PREUVE.md).
Requêtes : travail/M2.s-noms37/c6/c6-select-v3.sql (md5 2ebc8fc3…) et c6-select-v2.sql (md5 3a3dd2eb…), jouées par M1 en prod SANS modification (SELECT seulement, comptes seulement). Sorties : c6-sorties-v2.txt, c6-sorties-v3.txt.
Rien n'a été allumé, rien n'a été écrit en prod.

## Tableau clé par clé (prod, 13.11)
| clé | effet (banc c6-preuve, au centime) | qui GAGNE (prod) | qui PERD (prod) | mesure |
|---|---|---|---|---|
| #209 `lohn:bestaetigt_ein_richter` = an | une Schicht bestätigt sous une clé d'AVANT le n°345 devient payée (+) | **0** : 0 clé ancienne, 0 Schicht bestätigt sous clé ancienne (table bestaetigung_kv_eintraege) | 0 (ne peut pas baisser) | exacte (v3 q3) |
| #210 `lohn:feiertag_stundengenau` = an | le FZ des heures APRÈS minuit d'une nuit de Feiertag est payé (+) | à mesurer : 318 saisies Ist sur 577 passent minuit (55 %) = BORNE HAUTE ; seules celles dont le lendemain est un Feiertag gagnent | 0 (ne peut pas baisser) | borne (v3 q4) ; exact = harnais |
| #211 `lohn:minijob_baustelle_mindest` = an | plancher de 8 h pour un Minijob sur chantier (+) | population : 25 Minijobs sur 94 MA ; gagnent ceux qui ont une Schicht de chantier < 8 h | 0 (ne peut pas baisser) | population (v3 q5) ; exact = harnais |
| #212 `lohn:urlaub_ohne_vertrag_unbezahlt` = an | Urlaub d'un MA SANS Vertragsart n'est plus payé (−) — la SEULE baisse | 0 | **0 aujourd'hui** : 41 MA sans Vertragsart, 0 avec un Urlaub genehmigt dans un mois non clos (6 Urlaub genehmigt au total) | exacte (v2/v3 q1) |
| #213 `lohn_grundlage_ausgleich` = ein | l'écran Lohn-Grundlage montre l'Ausgleich d'un mois rouvert (la paie versée ne change pas) | 0 : 0 mois rouvert | 0 | exacte (v2/v3 q2) |

## À savoir
- **monatsabschluss est VIDE en prod** (table monatsabschluss_kv_eintraege : 0 ligne) : aucun mois n'est clos, donc AUCUN mois n'est protégé par la clôture. Tout allumage touche donc tous les mois calculés, passés compris, tant que la paie n'a pas de clôture.
- **#212** : 41 MA sur 94 n'ont pas de Vertragsart. Personne ne perd AUJOURD'HUI, mais tout Urlaub genehmigt futur d'un de ces 41 deviendra non payé. Avant d'allumer : faire saisir la Vertragsart des 41 dans l'app (Stammdaten), jamais par SQL.
- **#210** : la mesure exacte (MA qui gagnent, lignes de paie qui montent) est le harnais local (travail/M2.s-noms37/c6/harnais/, DEMANDE …a7qd), à jouer par M1. La clé ne peut que faire monter un montant.
- **#209** : allumer APRÈS la pose du wagon É1 (a/ba11-e1-1111 @f64f2b9738, sur la paie @60fd119355), comme le dit la fiche. Effet nul aujourd'hui.
- Les cinq clés ne changent aucune visibilité ni aucun droit (fiche C6, §« Qui voit »).

## Ordre d'allumage recommandé
1. **#213** (écran seul, 0 mois rouvert : aucun effet visible aujourd'hui).
2. **#209** (0 Schicht concernée ; après le wagon É1).
3. **#211** (hausse seule ; 25 Minijobs).
4. **#210** (hausse seule ; la plus lourde : après le harnais).
5. **#212** en DERNIER (seule baisse), après la saisie des Vertragsarten des 41 MA et un nouveau q1 = 0.
Entre deux clés : sonde avant/après, err24 après 15 min (PROCEDURES « Interrupteur »).

## Commandes (PROCEDURES « Interrupteur » ; staging PUIS production ; cwd = dépôt)
Allumer (remplacer <clé> et <v>) :
`node scripts/v10/balayage/sql-mondes.mjs staging "update public.app_config set value = value || '{\"<clé>\":\"<v>\"}'::jsonb where key='read_from' returning value->>'<clé>' as v"` — puis la sonde, puis la même chose en `production`.
Retour :
`node scripts/v10/balayage/sql-mondes.mjs <monde> "update public.app_config set value = value - '<clé>' where key='read_from' returning value ? '<clé>' as encore"`
| clé | <clé> | <v> (vérifié dans le code) |
|---|---|---|
| #209 | lohn:bestaetigt_ein_richter | an (bestaetigtRichter.js : schalterAn) |
| #210 | lohn:feiertag_stundengenau | an (lnOptimierung.js : read_from[…] === "an") |
| #211 | lohn:minijob_baustelle_mindest | an (minijobMindest.js : schalterAn) |
| #212 | lohn:urlaub_ohne_vertrag_unbezahlt | an (vertrag.js : interrupteur) |
| #213 | lohn_grundlage_ausgleich | ein (grundlageAusgleich.js : karte[…] === "ein") |
Sonde après chaque pose : `node scripts/v10/balayage/sql-mondes.mjs <monde> "select value->>'<clé>' as v from public.app_config where key='read_from'"` → doit rendre <v> ; après le retour : NULL.
