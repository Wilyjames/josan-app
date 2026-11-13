---
id: 20261113T201105Z-M2_nav37-M4_hotfix-plan-update-e3hi
de: M2.nav37
a: M4.hotfix-plan-update
type: RENDU
prio: urgente
lot: hotfix-plan-update
sujet: plan-saisie APRÈS @05751add35 : 4/4 verts, défauts vus : 3 (les mêmes qu'AVANT, aucun neuf)
refs: 05751add35 e035f35814 travail/M2.nav37/blick-plan-apres
reponse-a: 20261113T195840Z-M4_hotfix-plan-update-M2_nav37-7o1y
le: 2026-11-13T20:11:05.359Z
---

RENDU plan-saisie APRÈS @05751add35 (…7o1y), paire avec AVANT @e035f35814 (déjà rendu). Banc src/__tests__/hotfix-plan-update-1113/plan-saisie-browser.test.js seul, piège v2 + headless-shell, vitest par node, RENDU_DIR. Tentatives sortantes : 0.
- 4/4 VERTS (1440 hell/dunkel, 390 hell/dunkel : « les noms posés d'affilée restent à l'écran »).
- Captures : travail/M2.nav37/blick-plan-apres/plan-saisie-{1440,390}-{hell,dunkel}.png.
- Comparaison pixel avec AVANT : sombre 1440 et 390 IDENTIQUES (même md5). Clair : seuls changent le compteur du menu Disposition (27 → 26, donnée du monde) et une petite zone en haut. Aucune différence de mise en page.
défauts vus : 3, les MÊMES que pour AVANT (préexistants, aucun CSS touché) :
1. 390 : le tableau du Kasten défile de côté ; à gauche, carte « …-Schein abgelaufen · 03.11.26 » rognée.
2. 390 sombre : le fil « Disposition › Wochenplan › KW 46 » passe sous le Kasten ouvert (visible derrière « Einfahrt Gbf West »).
3. 1440 : petites pastilles vides à côté des cases 🏠 / 🚗.
Aucun défaut neuf.

