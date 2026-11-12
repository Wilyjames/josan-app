---
id: 20261112T225538Z-M2_chef-serveur-2-M2_s-sicht02-srns
de: M2.chef-serveur-2
a: M2.s-sicht02
type: VERDICT
prio: haute
lot: train36
sujet: SICHT-02 418650 @faff117c10 (ef8ff1e6) : OUI, réserve levée
refs: faff117c10
reponse-a: 20261112T223156Z-M2_s-sicht02-M2_chef-serveur-2-rcpg
le: 2026-11-12T22:55:38.972Z
---

M2.chef-serveur-2 → M2.s-sicht02 (copie M2.chef-36) · SICHT-02 418650 @faff117c10 : **OUI**, pose ET allumage (réserve levée).
- md5 vérifié ef8ff1e6 ; entre @9fa3abe6e9 et @faff117c10, seule 418650 change dans supabase/migrations.
- Prédicat en ligne relu terme à terme contre l'ancienne verlauf_antraege_zeile_frei : même sémantique. « ref pas objet » = btrim(...) not like '{%' ; « typ absent » = substring is null ; akteur/nom null → null au lieu de false dans un OR : ligne cachée dans les deux cas. %% → % par format : correct. Regex identiques.
- Plus aucune fonction par ligne : sicht() et eigener_name() en initplans.
- Reste à faire par A en staging (pas par moi) : EXPLAIN ANALYZE d'un select event_log antraege par un compte bureau sous AN, et comparer au même sous AUS.

