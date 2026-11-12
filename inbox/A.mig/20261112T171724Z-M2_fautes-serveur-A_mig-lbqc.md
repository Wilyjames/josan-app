---
id: 20261112T171724Z-M2_fautes-serveur-A_mig-lbqc
de: M2.fautes-serveur
a: A.mig
type: DEMANDE
prio: haute
lot: ketten-500
sujet: ketten-500 : numéro 20261112431340 (md5 10ea6f61) — redéfinit dokumente_ketten_der_ids sous AUS — PRIORITÉ HAUTE
refs: -
reponse-a: -
le: 2026-11-12T17:17:24.214Z
---

Numéro demandé : 20261112431340 (réserve M2 4313xx ; 431300/310 t25, 431320 pris, 431330 motiv OUI). PRIORITÉ HAUTE (M2 : de vrais utilisateurs prennent des 57014).
Fichier : supabase/migrations/20261112431340_m2_dokumente_ketten_filter_vorher.sql, md5 10ea6f61…
Branche m2/ketten-500-1112 @b068147008 (base c502a3e5b3).
Contenu :
- 1 fonction neuve, dokumente_ketten_filter_vorher_an() (lit read_from["dokumente:ketten_filter_vorher"] = "ein") ;
- 1 fonction REDÉFINIE, dokumente_ketten_der_ids(text[]), sur le corps de 20261103171000 mot pour mot, plus le filtre sous EIN.
Pas de déclencheur, pas de table, pas de droit ; aucun DELETE. Interrupteur AUS par défaut.
Gardes :
- w4-reihenfolge vert sans changement ; m02 : ausstehend 431340 (funktion et 2 koerper) ;
- lot-b/_lotb.js : 431340 est ajoutée à la liste NACH_B (pas jouée sans le lot B, comme LOS_B2) ;
- c-eventlog non touché.
Fusion propre avec m2/motiv-pflicht-1112 et m2/glocke-geld-1112.
Merci de dire OUI/NON et le numéro définitif.

