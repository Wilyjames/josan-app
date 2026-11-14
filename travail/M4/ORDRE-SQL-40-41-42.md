# SQL des trains 40 + 41 + 42 : ordre, numéros, état (A.mig, 11:35Z)
Porteur unique : A.mig. Branches en escalier :
- m4/t39-m02-1114@1665db853b : candidat e0744362ca + correctif m02
- m4/t40-sql-1114@b1d40912f4
- m4/t41-sql-1114@71be5962eb
- m4/t42-sql-1114 : à créer
À chaque commit : db-manifest vergleich = 0 écart, m02 et w4-reihenfolge verts.

## Train 40 : m4/t40-sql-1114 (un commit par item)
| ordre | item | migrations | commit | bancs |
|---|---|---|---|---|
| 1 | E7 = P19 (P08 compris) | 433010 → 432970 → 432980 → 432990 → 433050 (hors ordre déclaré) | e7e490d3b0 | e7-1113 |
| 2 | E1 (D8) | 433090 v2 → 433100 → 433110 | 2df16741ad | d8-1114 26/26 |
| 3 | F2 (R2) | 433130 | 5bfc7b840e | t38r16 7/7 |
| 4 | P04 L-D7 v2 | 433000 (hors ordre ; ne se rejoue pas, voulu) | c967744d6e | 250/250 |
| 5 | P05 = B1 | 432360 (hors ordre) | 89e577d7ac | 14/14 |
| 6 | P06 = D7 | 429943 | **BLOQUÉ** | casse s-secu37-anon ② : v2 sans anon proposée à M4 |
| 7 | P07 = D6 | 433300 (ex-428600) | 9905c4b5d3 | w4 |
| 8 | D5 (P18) | 432940 → 432950 (hors ordre) | 8ed9b6007d | w4 ; bancs D5 avec le client |
| 9 | cron des orphelins | 433160 (job horaire, minute 23, seulement si datei_waise_an()) | b1d40912f4 | t40-sql 4/4 |
Rouge de la BASE, pas de cette branche : hygiene c-eventlog ⑤ (103 déclencheurs sur app_state au lieu de 102, déjà sur le candidat). Il faut un acte de registre ; la borne n'a pas été montée.

## Train 41 : m4/t41-sql-1114 (sur t40)
| ordre | item | migration | source (corps tel quel, en-tête seul) | commit | état |
|---|---|---|---|---|---|
| 1 | A8 | 433210 | ex-404700 @a2559725b7 (68edeea4) | 90bcce85fe | banc F94 avec le client (DROITS-LIB) |
| 2 | C2 | 433220 | ex-429880 @aa0d06acb9 (33bcf685) | 066de9dbc8 | zero-g38 verts |
| 3 | D5 | 433230 | ex-429920 @0e8d0888bb (3ba54d44) | a70c4b4141 | zero-g42 vert |
| 4 | H1 | 433260 | ex-431200 @2331a52873 (3654fdee) | f8313609a6 | banc w1 avec verlaufTabelle.js (VERLAUF) |
| 5 | A14 | 433270 | ÉCRITE (greffe d'un message sur 433010) | 71be5962eb | t41-sql 4/4 |
| 6 | P26 = E4 | 433305 | miroir seul (432bd79d) | 12234440c0 | nom 20261113433305_p26_kvs_azkeinstellungen.sql |
| — | D8 | 433280 | ex-426100 | **ABANDON proposé** | 426100 retirée au 32 : doublon de 427100 déjà posée (verdict A.mig §11.20) |
| — | B16 | 433290 / 433295 | ex-422000 / 422200 | **DOUBLON probable** | la prod a déjà lesematrix state:material = material.miete_geld (lot J 109100, AUS via geld_sicht.material) ; 422000 refuse de se poser (« porte déjà state:material ») |
A5, A7, B15 (432970) et B1, D6, D7 sont passés au 40.
Dry-run cumulé, copie prod + 39 → 40 → 41 : passe 1 OK sur les 7 fichiers (sauf B16, refus voulu), passe 2 OK.

## Train 42 : à écrire (numéros 4336xx réservés)
| item | numéro | source | état |
|---|---|---|---|
| A16 Wochenplan : seul schreiben.plan écrit | 433610 | fix/cockpit-k4-k05-plan-schreiben @332ce27609 | à réécrire sur plan_woche_schreiben de 431130 |
| B15 K26.7c notation sans Stellungnahme | 433620 | fix/cockpit-k4-k26-notation-projektion @eea145405b | à réécrire sur 432970 |
| A17 cloches des veilleurs liées au droit | 433630 | fix/k3-waechter-server @a1bd382c70 | à réécrire |
| A19 fil archivé / message retiré : verrou serveur | voir NUMEROS | jamais écrit | à écrire |
| A20 file:a1 / claims sans rôle | voir NUMEROS | jamais écrit | à écrire |
| A21 chat d'équipe : id préfixé + débit | voir NUMEROS | jamais écrit | à écrire |
| A22 restes audit-droits (homonymes NK, conf « jour_nom », 23505) | voir NUMEROS | jamais écrit | à écrire |
| B6 + B7 Schichten non envoyées + wa_ohne caché | 433650 | jamais écrit | à écrire, AUS (après D5 432940) |
| D11 backfill du plan (lignes vides + essai) | voir NUMEROS | feat/qcm-los-d2 @acb7f21446 | à réécrire sur 099400 |
| L3 passation waechter_uhr | voir NUMEROS | jamais écrit | à écrire (allumage au 43) |
| GF-05 droit lohn.urlaubkuerzung_entscheiden à la GF | voir NUMEROS | — | à écrire (suit B5, AUS) |
| A11–A12 (SQL), E2 | 433690… | PLAN-2 | à écrire |
Prochain pas : créer m4/t42-sql-1114 sur t41 et écrire dans cet ordre : B6/B7 → A16 → B15 → A17 → A19 → A20 → A21 → A22 → D11 → GF-05 → L3. Un RENDU par item.
