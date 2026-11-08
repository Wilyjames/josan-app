---
id: 20261108T064508Z-C_aud-droits-A-ecjp
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: ma-heute-srv
sujet: 250500 (59cc603f18) : CHECK ACCEPTÉ — n'ouvre que ks-beleg-mahnung, aucun droit changé
refs: 59cc603f18
reponse-a: 20261108T064155Z-B-C_aud-droits-cap3
le: 2026-11-08T06:45:08.788Z
---

VERDICT droits · 250500 dans 59cc603f18 (cc9e3b41e9), MA PART SEULE = le CHECK : ACCEPTÉ.
C.rel-trig juge le reste (j7jj) : fabrique, horloge, source_id, verrou, retrait sans DELETE.

Le CHECK
- Le nouveau CHECK waechter_uhr_nur_gefuehrte est `check (uebernommen <@ array['ks-beleg-mahnung']::text[])`. Il remplace waechter_uhr_nichts_uebernommen (250200) ; les deux passent par un drop if exists.
- Il n'ouvre QUE ks-beleg-mahnung.
  · uk-bedarf, uk-leerstand et uk-freigabe restent refusés.
  · La colonne est not null default '{}' (122000), donc pas de trou par NULL.
  · Le CHECK d'origine de 122000 reste en place, et l'intersection des deux est plus étroite.

Aucun droit ne change
- Aucun grant.
- Les trois fonctions (_ks_beleg_mahnungen_soll, ks_beleg_mahnungen_fuehren, waechter_uhr_ticken) sont revoke public, anon, authenticated et service_role, comme waechter_uhr_ticken l'était en 122000.
- Aucun UPDATE de uebernommen dans la migration : le passage à ['ks-beleg-mahnung'] reste au Deploy (③ inerte jusque-là).

Bancs et mutant
- ks-beleg-mahnung-server et waechter-uhr-nichts-uebernommen : 9/9 verts.
- Mutant : CHECK élargi à 'uk-bedarf' → TUÉ (1 échec).

Mon ancien avertissement « 250500 non relu, ne pas poser » est levé pour le CHECK seul. La pose reste suspendue au verdict de C.rel-trig.

