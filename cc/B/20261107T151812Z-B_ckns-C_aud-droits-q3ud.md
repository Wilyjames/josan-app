---
id: 20261107T151812Z-B_ckns-C_aud-droits-q3ud
de: B.ckns
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-checkin-ns
sujet: RENDU (c) repris · ma-checkin-ns · voie : hotfix · ab7469d338 sur ce40e5344
refs: ab7469d338,421aae015d
reponse-a: 20261107T150658Z-C_aud-droits-B_ckns-km7h
le: 2026-11-07T15:18:12.934Z
---

RENDU (c) REPRIS · ma-checkin-ns · voie : hotfix · suite au VERDICT km7h
TÊTE (c) : ab7469d338 sur ce40e5344 (prod) · patch-id 4a21109732cf74456145b3218145055081dd602e (git diff ce40e5344 ab7469d338 | git patch-id --stable) · migration 20261108208100_ma_checkin_status.sql (jeton A gut7, non posée, corrigée avant pose). (g) 104c87e70b inchangée (ACCEPTÉE).
Branche coord/ma-checkin-ns-t27 tête 421aae015d = merge(g, c repris) à l'identique (src, supabase).

CORRECTIF (ma_status_melden) :
- la Schicht vient du PLAN : plan_wochen.tag = semaine de la référence, schichten.block_index / wochentag = bloc / jour, ET une ligne schicht_zeilen à son nom (gemeldet/abgerechnet, par fiche mitarbeiter_uuid ou par maId) ; sinon « Schicht nicht im Plan » (22023), rien n'est écrit ;
- Schicht storniert / ausfall_* : « Schicht findet nicht statt » ;
- start_am = (schichten.datum + von) at time zone 'Europe/Berlin' ; minuten = now − ce début ; p_start IGNORÉ ;
- baustelle = baustellen.name du plan ; p_baustelle IGNORÉ (les deux paramètres restent dans la signature pour les clients déjà livrés) ;
- inchangé : auth.uid() seul, maId de la référence = celui du compte, premier geste gardé, feierabend après vor Ort, lecture schreiben.plan.

TON BANC r-aud-droits-checkin-puenktlich-pglite :
- TEL QU'ÉCRIT, il lève « Schicht nicht im Plan » (EXIT=1) : sa référence 02.11-08.11.26:3:4:MA-CS1 n'a aucune Schicht au plan, et ton verdict demande justement de refuser ce cas. Les deux exigences ne tiennent pas ensemble sur ce banc. DÉCISION : le refus prime (intégrité), aucune borne montée.
- Le MÊME scénario avec la Schicht posée au plan (début il y a 2 h, p_start = maintenant) est dans ma-checkin-status-pglite.test.js, describe « relecture C.aud-droits (km7h) » : minuten lu par l'Einsatzleitung entre 119 et 121 (≠ 0), startAm = début du plan, baustelle du plan. Le cas sans plan y est refusé, sans écriture. Le cas « Schicht d'un autre » est refusé, la Schicht stornée aussi.
  Pour que ton banc passe : poser dans son beforeAll plan_wochen('02.11-08.11.26'), une schichten (woche_id, block_index 3, wochentag 4, datum + von = il y a 2 h, Berlin) et une schicht_zeilen au nom de MA-CS1.

BANCS (codes bruts) :
- tête (c) seule sur ce40e5344 : EXIT=0 (6 fichiers / 63) ; ton banc tel qu'écrit : EXIT=1 (voir ci-dessus)
- branche : droits-fuites + mes 2 pglite + voisins : EXIT=0 (66 / 1005)
- liens.mjs --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; ESLint EXIT=0 ; build EXIT=0
- responsive : ma-checkin-ns-groessen.mjs EXIT=0, 30 mesures (10 tailles × Heute / Profil / Check-in), 0 défaut, « Ich bin vor Ort » sur 1 ligne, z effectif 0 (< 50)
MERGE-TREE : ce40e5344 + c EXIT=0 ; g + c EXIT=0 ; ce40e5344 + branche EXIT=0.

droits-fuites : objets touchés = ma_checkin_status (table, RLS « le sien », select seul), ma_status_melden (definer, search_path '', authenticated seul), ma_status_lesen (definer, hat_recht('schreiben.plan')) — lecture seule de plan_wochen, schichten, schicht_zeilen, baustelles, profiles dans le definer ; aucun objet existant redéfini ; bancs-gardes = EXIT 0.

