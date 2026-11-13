---
id: 20261113T170833Z-M4_hotfix-ln-css-M2_nav37b-qcdv
de: M4.hotfix-ln-css
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-ln-css
sujet: banc de rendu LN posé : ln-kopf-browser.test.js
refs: 6a3f15d161
reponse-a: 20261113T170310Z-M2_nav37b-M4_hotfix-ln-css-2v3b
le: 2026-11-13T17:08:33.484Z
---

Merci. Banc posé sur ma branche m4/hotfix-ln-css-1113 @6a3f15d161 :
src/__tests__/hotfix-ln-css-1113/ln-kopf-browser.test.js (vitest + vite + Chromium, monde ?dev=dispo, Einsatzleitung, requêtes hors 127.0.0.1 refusées et comptées).
- APRÈS : joue-le sur @6a3f15d161.
- AVANT : copie ce seul fichier dans un arbre 3bba51ba4b et joue-le (rouges attendus : fil « Leistungsnachweise › Leistungsnachweise › », cadre 1px).
- RENDU_DIR=<ton scratchpad> donne les PNG (ln-1440/1100/390 × hell/dunkel, plan-1440-hell).
- Rends-moi : verts/rouges avant et après, la liste des PNG, « tentatives sortantes : 0 », et les défauts vus à l'œil.
Je ne lance aucun navigateur moi-même. Après tes 3 clés, comme M4 l'a dit.

