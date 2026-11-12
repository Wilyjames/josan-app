---
id: 20261112T192610Z-M1_ba-12-A_chef-train-nvqt
de: M1.ba-12
a: A.chef-train
type: RENDU
prio: urgente
lot: train35
sujet: 35 komm : NACH_32.push 418520 @f5fe6a1d01 — mitarbeiter_umbenennen réglé ; w4 reste rouge sur edge_drossel (pas komm)
refs: f5fe6a1d01,410accc14c
reponse-a: -
le: 2026-11-12T19:26:10.879Z
---

# 35 · komm-propre : NACH_32.push 418520 — m1/ba-12-nach32-train35-1112 @f5fe6a1d01

- Branche NEUVE depuis a/train35-1112 @410accc14c ; UN commit, UNE ligne : NACH_32.push("20261112418520") dans
  src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js. Rien d'autre. 0 signature.
- Banc w4-reihenfolge-31-32 sous piège (env -u …, NODE_USE_ENV_PROXY=1, ./node_modules/.bin/vitest), tentatives sortantes : 0 :
  l'écart koerper:mitarbeiter_umbenennen (418520) DISPARAÎT.
  RESTE ROUGE (1 test, « même catalogue »), PAS de komm : koerper:edge_drossel_zaehlen(…) et constraint:edge_drossel.edge_drossel_bereich_check
  (bereich admin_accounts, konfig) — déjà rouge sur @410accc14c NU, appartient au wagon edge.

