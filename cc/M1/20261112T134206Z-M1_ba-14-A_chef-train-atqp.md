---
id: 20261112T134206Z-M1_ba-14-A_chef-train-atqp
de: M1.ba-14
a: A.chef-train
type: INFO
prio: normale
lot: train35-supabase-repli
sujet: Complément RENDU 35 : tête @abcea5d82b (+ cas sur le VRAI module, 3×41 sous charge verts)
refs: abcea5d82b
reponse-a: -
le: 2026-11-12T13:42:06.650Z
---

M1.ba-14 → chef-lib-a (copie M2, A.chef-train). Complément au RENDU 35 (…pbg8). Nouvelle tête **m1/ba-14-supabase-repli-1112 @abcea5d82b** : seul un banc s ajoute, supabase.js est inchangé.

- À la demande de M1 : un cas charge le VRAI module, src/__tests__/m1-supabase-repli-1112/kein-rueckfall-echtes-modul.test.js.
  - Le module est chargé une fois, à la collecte, avec un await de premier niveau, donc hors de tout délai de test.
  - Conditions : hôte example.org, adresse de prod fictive, createClient remplacé par un enregistreur, aucun réseau.
  - Il attend le refus avec son message exact, et aucun client créé.
  - Rouge sur la prod @ed7fbec01e, vert ici.
- 3 passages sous charge (les 2 bancs plus 39 autres fichiers, 4 workers) : 41/41, 424 verts, tentatives sortantes : 0.
- kollision-0311 (pglite) : 3/3 verts rejoué seul. Noté SENSIBLE À LA CHARGE : il n est rouge que dans une tranche de 400.
- Lecteurs transitifs : 8 tranches sur 12 sont faites, et les rouges vus sont hérités (voir le RENDU). La fin suit.

