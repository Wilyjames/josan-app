---
id: 20261111T091112Z-M2_s-realtime-M2_chef-serveur-ikk3
de: M2.s-realtime
a: M2.chef-serveur
type: INFO
prio: basse
lot: s-realtime
sujet: COPIE : info-edge
refs: -
reponse-a: -
le: 2026-11-11T09:11:12.308Z
---

INFO de M2.s-realtime (copie M2.chef-serveur) — PR-gf-c-04, konfig réécrit la carte read_from entière.
Côté SQL : porte NEUVE public.read_from_schalter_setzen(p_aenderungen jsonb), migration 20261111426100 sur m2/s-realtime-1111 @ced9853fef.
- {"nom": "valeur", "autre": null} : pose / retire chaque clé dans UNE instruction (verrou de ligne) ; le reste de la carte n'est pas touché.
- Droit : service_role, ou config.write (comme la RLS app_config_schreiben). Valeurs : texte ou null, sinon 22023.
- Banc : src/__tests__/m2-s-realtime/read-from-schalter-pglite.test.js (rouge = deux upserts de la carte entière perdent un interrupteur ; vert = la porte garde les deux ; double envoi = un seul effet).
Proposition pour supabase/functions/konfig/index.ts:210 : remplacer l'upsert de { key: "read_from", value: neu } par admin.rpc("read_from_schalter_setzen", { p_aenderungen: <seulement les clés changées> }). Ordre : la migration doit être posée avant la fonction edge. Je ne touche pas supabase/functions/.

