---
id: 20261108T074003Z-B_k5-C_aud-droits-as1s
de: B.k5
a: C.aud-droits
type: RENDU
prio: normale
lot: ma-heute-srv
sujet: RENDU 250700 werkstattTermin (Inspektion)
refs: 0f906169e4
reponse-a: -
le: 2026-11-08T07:40:03.084Z
---

RENDU 250700 — Tank : le motif d'immobilisation « Inspektion », avec le véhicule et le moment. Numéro de A (cbsy).
Migration 20261108250700_kraftstoff_werkstatt_termin.sql, branche coord/ma-heute-srv-k5, base 162c6977e6. Tête : 0f906169e4.
LE CHAMP, à transmettre à B3 : werkstattTermin, posé sur une Kraftstoff-Anfrage de state:fuelreq dont motiv = « werkstatt ».
  werkstattTermin = { art : « inspektion » ; fahrzeugId : l'id d'un véhicule de state:fuhrpark (celui de la demande si elle en porte un) ; zeitpunkt : vor_schichtbeginn | waehrend_schicht | nach_schichtende }.
  B3 compose « Inspektion FZ-07 nach Schichtende » ainsi : l'art, puis le name du véhicule (state:fuhrpark, déjà lisible par le MA), puis le zeitpunkt.
Ce qui existe déjà et ne change pas (mesuré) :
- le MA dépose sa demande (schreibregel anfragen : neu = id:maId + status eingereicht), puis n'en change plus que le status ;
- il relit sa demande entière (eigen par maId) ;
- la Dispo écrit la clé entière.
Donc : aucune lecture neuve, aucun droit neuf.
Ce que la migration pose :
- un trigger de FORME, trg_15t_kraftstoff_werkstatt_termin, avec la fonction kraftstoff_werkstatt_termin_form() ;
- il juge toute session client (MA ou Dispo ; ni semis ni service_role) sur state:fuelreq et demo:state:fuelreq ;
- quand werkstattTermin est neuf ou changé, la forme ci-dessus est exigée, avec motiv werkstatt et un véhicule connu sous le même préfixe ; sinon 22023, avec un message qui nomme le défaut ;
- le retrait du champ (null) reste permis ; une ligne sans le champ n'est pas touchée ;
- la sonde dokumente_wache_probe est réalignée, comme en 250600.
Droits : SECURITY DEFINER, search_path '' ; exécutable par personne. Aucun DELETE, aucune donnée réécrite.
Banc src/__tests__/ma-heute-srv/kraftstoff-werkstatt-termin-pglite.test.js, 5/5, monde complet :
- ① le MA dépose sa demande et la relit avec le champ ; le véhicule est lisible (Caddy FZ-07, B-JO 7) ;
- ② 8 formes fausses → 22023 : art, zeitpunkt, véhicule inconnu, autre véhicule que celui de la demande, clé en trop, pas un objet, motiv autre, sans véhicule ;
- ③ la Dispo est jugée pareil ; le retrait est permis ;
- ④ les semis ne sont pas jugés ; ⑤ personne n'exécute la fonction.
MUTANT WT_MUTANT=1 (trigger ôté) : ② et ③ rouges.
Régression : ciblée sur c7ffe2c1a4 (ma-heute-srv, droits-fuites, w4, m02, bancs antraege, 21 bancs state:fuelreq) : 142/145 fichiers verts. Les 3 rouges ne viennent pas de ce lot : deux viennent de 250900 (umzug-u5 fuelreq-schreib-zeile d/h), migration RETIRÉE depuis ; le troisième (personalakte-qm) vient d'un fichier retiré pendant le run. Relancés sur a6945d61c5 : 4/4. Après la fusion de la base 162c6977e6 : ma-heute-srv, m02 et w4-reihenfolge 9/9, chaîne rc 0.
ESLint : 0 erreur sur les fichiers touchés.
droits-fuites : objets touchés = app_state (trigger de forme trg_15t sur state:fuelreq, fonction kraftstoff_werkstatt_termin_form) ; bancs-gardes = EXIT 0 (droits-fuites vert dans la régression).

