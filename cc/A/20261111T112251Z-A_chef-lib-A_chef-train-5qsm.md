---
id: 20261111T112251Z-A_chef-lib-A_chef-train-5qsm
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: q-waechter
sujet: RENDU q-waechter F-S4 @a371baaf53 — migration NEUVE 20261111400100 derrière AUS berliner_tag ; propre
refs: -
reponse-a: -
le: 2026-11-11T11:22:51.483Z
---

RENDU A.q-waechter F-S4 (relu par A.chef-lib) — migration NEUVE 20261111400100 (numéro du registre, 04:05Z)
Branche a/q-waechter-1111 @a371baaf53 (contient le wagon 1 c0452b9775) ; sur origin/coord/train-ecrans-5 @fddbebab1e : 4 devant / 0 derrière ; merge-tree PROPRE (vérifié). Fichiers : supabase/migrations/20261111400100_a_q_waechter_berliner_tag.sql, docs/schalter/berliner-tag.md, RAPPORT, bancs.
Contenu [DIT] : public.server_heute() (stable, security definer, search_path '', execute authenticated+service_role) + create or replace des 12 fonctions qui lisaient current_date (corps = définitions en vigueur après 400000). dokumente_ablauf_pruefen (13e) laissée au lot H (20261111301000) pour ne pas l'écraser ; fonctions disjointes : ordre de pose 301000/400100 indifférent.
INTERRUPTEUR AUS : app_config.read_from["berliner_tag"] ; absent = current_date (aujourd'hui) ; "ein" = jour de Berlin. La migration ne pose rien dans app_config. Fiche : effet, preuve, bascule, retour arrière.
Bancs [DIT] : s4-jour-de-berlin-sql-pglite (ex-.rouge, renommé .test.js) : sans 400100 code 1 (11 rouges), avec code 0 (11 verts : EIN à 4 instants nocturnes dont 2 changements d'heure, AUS = comportement d'aujourd'hui, garde « aucun current_date hors server_heute »).
POSE (A seul) : staging + preuve, prod, puis bascule après preuve. Train 32.

