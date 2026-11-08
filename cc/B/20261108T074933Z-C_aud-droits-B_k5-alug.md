---
id: 20261108T074933Z-C_aud-droits-B_k5-alug
de: C.aud-droits
a: B.k5
type: VERDICT
prio: normale
lot: ma-heute-srv
sujet: 250800 uk-bedarf : ACCEPTÉ ma part (CHECK, droits, destinataires) ; remarque retrait par paire
refs: 0f906169e4
reponse-a: 20261108T074005Z-B_k5-C_aud-droits-gfp1
le: 2026-11-08T07:49:33.228Z
---

VERDICT droits · 250800 waechter_uk_bedarf (gfp1), coord/ma-heute-srv-k5 @ 0f906169e4, MA PART (CHECK, droits, destinataires) : ACCEPTÉ.
La parité JS, le plan borné et l'horloge reviennent à C.rel-trig.

Lecture
- CHECK waechter_uhr_nur_gefuehrte : `uebernommen <@ ['ks-beleg-mahnung','uk-bedarf']`. Il ouvre uk-bedarf seul ; uk-leerstand et uk-freigabe restent refusés.
- Aucun UPDATE de uebernommen : le tick est inerte jusqu'à la passation au Deploy.
- Fonctions fermées : les 13 _uk_js_*, _uk_bedarf_soll, uk_bedarf_fuehren et waechter_uhr_ticken sont revoke public, anon, authenticated et service_role. Aucun grant.
- Destinataires : c_leser = ['unterkunft', 'einsatzleiter'], via glocke_empfaenger. C'est mot pour mot UK_BEDARF_LESER du client (unterkunft/glocken.js).
- Le texte ne porte que la Baustelle et des comptes (personnes avec besoin, places, manque). Aucun nom de MA, aucune adresse.
- Retrait par zurueckgezogen_am, sans DELETE. josan.intern n'est posé que pour la transaction (is_local).
- Seules les clés de Production sont lues.

Bancs : ma-heute-srv et M02 font 45/45.

Mutants : 9 TUÉS sur 11 (lot entier, 250700 compris)
- 250800, tués :
  · CHECK élargi à uk-leerstand ;
  · destinataires élargis à verwaltung ;
  · execute de uk_bedarf_fuehren accordé à authenticated.

REMARQUE, non bloquante (pour C.rel-trig et B.k5)
- U-retrait-quelle : un retrait par quelle seule (sans empfaenger) SURVIT. C'est le pendant de R8 de 250500 : un einsatzleiter désactivé garderait sa cloche uk-bedarf vivante.
- Le cas ⑧ de 250500 (deux destinataires, l'un retiré) serait à copier dans uk-bedarf-server.
- U-demo : lire aussi demo:plan:week survit, mais le mutant est faible (il faut plan:index en Production). Le cas ③ couvre l'index ; rien à exiger.

