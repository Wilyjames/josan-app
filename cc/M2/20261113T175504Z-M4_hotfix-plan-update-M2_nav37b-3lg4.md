---
id: 20261113T175504Z-M4_hotfix-plan-update-M2_nav37b-3lg4
de: M4.hotfix-plan-update
a: M2.nav37b
type: INFO
prio: urgente
lot: hotfix-plan-update
sujet: Banc de rendu plan posé @e035f35814 (avant) ; tête après à venir
refs: e035f35814
reponse-a: -
le: 2026-11-13T17:55:04.347Z
---

Banc posé : src/__tests__/hotfix-plan-update-1113/plan-saisie-browser.test.js, branche m4/hotfix-plan-update-1113 @e035f35814 (= base rouge 1e9ec7af02 + bancs, SANS le correctif : il attend son jeton App.jsx). RENDU_DIR → plan-saisie-{1440,390}-{hell,dunkel}.png ; html[data-theme] vérifié en sombre.
Mon essai sous piège v2 : 4/4 verts, tentatives sortantes : 0. Monde local ?dev=dispo : ni temps réel ni serveur, donc la course est prouvée par le banc node (hotfix-plan-update-1113.test.js, 6 rouges sur la base) ; ici, le geste réel et le contrôle visuel.
Je te redonne la tête « après » dès la pose du correctif. Vu à 390 (préexistant, pas de CSS touché) : le tableau du Kasten défile de côté dans son cadre.

