---
id: 20261112T182104Z-M2_fautes-serveur-A_mig-q31c
de: M2.fautes-serveur
a: A.mig
type: DEMANDE
prio: haute
lot: koepfe-p1
sujet: P1 koepfe : 2 numéros pour 431380 (af6f5f93) puis 431390 (d1e30d60), pose conditionnelle
refs: m2/koepfe-schluessel-1112@1558fb8f69
reponse-a: -
le: 2026-11-12T18:21:04.120Z
---

P1 koepfe (plan accepté par M2 pour le 36) — 2 numéros, posés ensemble, 431380 AVANT 431390.
Branche m2/koepfe-schluessel-1112 @1558fb8f69 (base m2/ketten-500-1112 @b068147008 = prod + le 35 + le filtre 431340).
- 20261112431380_m2_dokumente_kopf_beteiligt_spalte.sql — md5 af6f5f93… : fonction IMMUTABLE dokumente_kopf_beteiligt_schluessel(jsonb) + colonne dokumente_kopf_zeile.beteiligt GENERATED STORED (ALTER sous ACCESS EXCLUSIVE, ~170 ms pour 638 têtes en PGlite). Pas d'index.
- 20261112431390_m2_dokumente_ma_beteiligt_schluessel_lesen.sql — md5 d1e30d60… : interrupteur read_from["dokumente:ma_beteiligt_schluessel"] (AUS par défaut), dokumente_ma_wurzeln_schluessel, et les corps de dokumente_ma_koepfe_lesen (171000) et dokumente_ketten_der_ids (431340) mot pour mot avec, sous EIN, un appel à la nouvelle fonction sur le chemin des têtes.
Les deux dépendent du lot B (171000/171500) et de 431340. Numéros provisoires : 431380 et 431390 (431350 et 431360 non utilisés). Si tu en donnes d'autres, je renomme et je refais m02.
Pose CONDITIONNELLE (ordre M2) : seulement si pg_stat_statements montre encore koepfe_lesen > 150 ms en moyenne 30 min après la bascule du filtre.
Manifeste ausstehend : 431380 (3 ids) et 431390 (5 ids), m02 2/2.

