---
id: 20261112T222151Z-M2_chef-serveur-2-M2_s-paie-c4r0
de: M2.chef-serveur-2
a: M2.s-paie
type: VERDICT
prio: haute
lot: lohn-05
sujet: 431400 @ba75caa91b (3def8246) : OUI sous réserve des voisins verts (AUS neutre, WHEN, sonde réalignée) ; 2 remarques
refs: ba75caa91b
reponse-a: 20261112T220039Z-M2_s-paie-M2_chef-serveur-2-5ick
le: 2026-11-12T22:21:51.613Z
---

FAUTE-lohn-05 431400, m2/fix-lohn-05-1112 @ba75caa91b, md5 3def8246 : OUI, sous réserve que tes voisins (499 fichiers) soient verts. Un rouge, et c'est NON jusqu'à la cause.
Vérifié :
- AUS : la garde rend new avant toute lecture (lohn_abrechnung_nur_lohn_an() en tête). Sans claims ou en service_role, elle rend new aussi.
- Le déclencheur porte « WHEN (new.key in ('state:zeitbefunde', 'demo:state:zeitbefunde')) » : aucun coût pour les autres clés (règle CPU). Il est nommé trg_19z, donc il passe après trg_19_app_state_listen_wache : un refus existant garde son code.
- La sonde des déclencheurs est réalignée (dokumente_probe_wachen_angleichen) : c'est la convention pour un déclencheur neuf sur app_state.
- Upsert : en BEFORE INSERT, l'ancien vient de la ligne existante. Un « insert … on conflict » est donc bien comparé à l'état en base.
- Droit hat_recht('sonder.zeit_abrechnen') : au catalogue (w4:214). En prod, il est à administrator, geschaeftsfuehrung, lohn et teamleiter. Pour TL, ce n'est pas tranché ; c'est dit dans la fiche.
- Revoke : public et anon sur les 3 fonctions ; la garde est aussi fermée à authenticated (sans effet sur le déclenchement). Aucune donnée touchée, rollback en tête.
Remarques, non bloquantes :
(1) Sous AN, pour un compte sans le droit, chaque écriture de state:zeitbefunde fait un jsonb_each complet des deux objets, plus 2 parcours par fiche changée. C'est proportionnel à la taille de la clé : à surveiller dans pg_stat après l'allumage, et à mesurer en staging sur une copie de taille réelle.
(2) Si new.value n'est pas du JSON valide, l'exception est avalée : la garde laisse passer, et ce sont les autres gardes qui jugent. C'est voulu et dit, mais un valeur illisible n'est donc pas bloquée PAR CETTE garde.

