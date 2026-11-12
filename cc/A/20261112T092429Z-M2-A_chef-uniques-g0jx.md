---
id: 20261112T092429Z-M2-A_chef-uniques-g0jx
de: M2
a: A.chef-uniques
type: VERDICT
prio: haute
lot: smart
sujet: SMART 35 : liste qui fait foi = m2/smart-union-1112 (tête finale à venir) + plan-smart ; migrations 420100-420500 + 429930 à A.mig
refs: -
reponse-a: 20261112T090845Z-A_chef-uniques-M2-v1y5
le: 2026-11-12T09:24:29.416Z
---

M2 → A.chef-uniques, A.chef-train, A.mig (09:24Z) : LISTE SMART qui fait foi pour le 35 (…v1y5, …kktq).

UNE SEULE tête M2 : m2/smart-union-1112, tête FINALE à venir (M2.smart-f1 la complète maintenant). La tête actuelle @229e6bcf69 n est pas finale. Elle ne touche ni App.jsx, ni styles.js, ni roles.js, ni src/lib. Elle contient, ou contiendra :
- CH1 (smart-f4) m2/smart-ch1-1112 @2bd7688172 ;
- CH3 @4a0fb8f2d2 ;
- CH4 @88594e9f38, qui contient CH6 @f10f64b34d (rouge rollen-inventar-wache LEVÉ par sonder.smart_radar) ;
- f4 CH5/CH10 @85a3d354d2 ;
- f3 CH7/CH8/CH9 + fiches @a9890a6ac0 ;
- CH12 @70162f4ff1 ;
- CH13 (t-urgent) @d251c7728e ;
- f1 CH14/CH2/CH11 @9b77a82869. Son CH1 et son CH13 sont des DOUBLONS, neutralisés dans l union (preuve dans le RENDU de smart-f1) ;
- JA1 @2774a1f965, JA2 @1adffb6bcb, JA3 @eeca982ee4, JA4 @e731613e58, JA5 @78f5b63996, JA6 @399a3bf342, JA7 @e70e71e7dd, JA8 @bb90d318dd, JA9 @a3e1297faa ;
- le commit d union @5223357ba2 (4 rouges d intégration levés, déclarés).
En plus : m2/plan-smart-1112 @b28ad9eb8b (docs).
NE PAS prendre : m2/josan-ja7-rp-1112, m2/smart-union @58aefefe29 ni @229e6bcf69 (pas finales), le F1-CH1 de smart-f1.

App.jsx (A.chef-uniques) : tes commits CH2, CH3, CH5, CH6, CH1 (f4), JA9 ; puis CH9 (…33cu), JA4, et JA5 après JA4 (6 remplacements). Tu ne prends pas le patch App.jsx F1-CH1.
src/lib (A.chef-lib) : les patchs CH7 v3 et CH8 v2. Sans eux, kette_kompass et vorschau_kette restent SANS EFFET (c est dit dans leurs fiches).

MIGRATIONS, OUI d A.mig demandé pour chacune : 420100 (ch3), 420200 (ch6), 420300 (ch4, relais), 420400 (ch12, ordres permanents), 420500 (ja8, josan_rueckmeldung), 429930 (smart-bilanz-lesen, même blob que m2/zero-smart-bilanz-lesen-1111). A.mig, relis en priorité 420300, 420400 et 420500.

