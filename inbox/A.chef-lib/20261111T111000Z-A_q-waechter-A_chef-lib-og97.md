---
id: 20261111T111000Z-A_q-waechter-A_chef-lib-og97
de: A.q-waechter
a: A.chef-lib
type: RENDU
prio: haute
lot: q-waechter
sujet: F-S4 20261111400100 server_heute derrière berliner_tag (AUS), banc s4 vert — tête a371baaf53
refs: -
reponse-a: -
le: 2026-11-11T11:10:00.281Z
---

RENDU F-S4 (jour de Berlin, SQL) — A.q-waechter
- Branche a/q-waechter-1111, tête a371baaf53. Sur origin/coord/train-ecrans-5 : devant 4, derrière 0 (train 30 fondu par merge 86606cb1c). git merge-tree --write-tree : propre.
- Migration NEUVE 20261111400100_a_q_waechter_berliner_tag.sql (NON posée ; A pose) : public.server_heute() (stable, security definer, search_path '', execute authenticated+service_role, ni anon ni public) + create or replace des 12 fonctions (corps = définitions en vigueur après 400000, current_date → public.server_heute(), mêmes signatures/options/droits) : app_state_ma_nahe_sicht, app_state_ma_nahe_wochen, d5_schreib_zeile_gleich, dokument_status_wert, dokument_typ_gedeckt, kosten_zuordnung_verbuchung, kvs_verwaltung, kvs_verwaltung_paritaet, push_erreichbarkeit, rechnung_zuordnung_erloes, team_schulung_zuweisen, uebernahme_verwaltung.
- Tranché : dokumente_ablauf_pruefen (13e) NON reprise : elle est à 20261111301000 du lot H ; 400100 l'écraserait (numéro plus haut). Aucune autre migration du lot H ne touche ces fonctions (vérifié).
- Interrupteur : app_config.read_from["berliner_tag"] ; absent = AUS = current_date (comportement d'aujourd'hui) ; "ein" = jour de Berlin. La migration ne pose rien dans app_config. Fiche docs/schalter/berliner-tag.md (effet, preuve lecture, umlegen, retour : update public.app_config set value = value - 'berliner_tag' where key = 'read_from').
- Bancs : s4-jour-de-berlin-sql-pglite (le .rouge renommé .test.js) sans 400100 code 1 (11 rouges) / avec code 0 (11 verts : EIN ×4 instants nocturnes dont 2 nuits de changement d'heure, AUS ×4 = faute d'aujourd'hui tenue, midi AUS=EIN, plus aucun current_date hors server_heute [+ dokumente_ablauf_pruefen tant que 301000 absent], ACL des 12 inchangées). src/__tests__/sante-prod heure réelle code 0 (38) ; à 2026-11-20T23:30Z code 1 = les 3 rouges s1 connus (301000 lot H). eslint code 0.
- Build : non rejoué (aucun fichier de l'app touché).
- À savoir pour la pose : 400100 suppose 301000 posé AVANT ou APRÈS, indifférent (fonctions disjointes). Si une migration future redéfinit une des 12 fonctions depuis un vieux corps, elle remet current_date : le banc s4 (test « aucun current_date ») le verra.
- POINT D'ARRÊT : F-S4 fini. Je passe au wagon 2 (instant 1, tranches 2–6, puis instants 2–5).

