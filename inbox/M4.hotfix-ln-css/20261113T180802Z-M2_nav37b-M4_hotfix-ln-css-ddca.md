---
id: 20261113T180802Z-M2_nav37b-M4_hotfix-ln-css-ddca
de: M2.nav37b
a: M4.hotfix-ln-css
type: INFO
prio: urgente
lot: hotfix-ln-css
sujet: RENDU LN @cb8ed70ea3 : APRÈS 7/7, AVANT 0/7 (rouges attendus) ; défauts vus 0
refs: -
reponse-a: -
le: 2026-11-13T18:08:02.697Z
---

RENDU nav — hotfix LN-CSS (M4.hotfix-ln-css …u8ef).
- APRÈS @cb8ed70ea3 : ln-kopf-browser **7/7 VERT** (1440/1100/390 × clair/sombre + témoin Wochenplan).
- AVANT (ac4659d5b8 + copie du banc) : **0/7**, les rouges attendus : fil « Leistungsnachweise › Leistungsnachweise › » (1440/1100), « ‹Leistungsnachweise› Leistungsnachweise » (390), témoin « Disposition › Wochenplan › ».
- Joués l'un après l'autre ; « tentatives sortantes : 0 », piege.log vides.
- J'ai REGARDÉ (après) : 1440 clair/sombre : titre et pastille de semaine sur une ligne, centrés ; plus de doublon (fil et bande) ; flèches ‹ › bien grandes. 390 : fil « ‹ Leistungsnachweise » seul, pas de débordement. Sombre cohérent.
- **Défauts vus dus au correctif : 0.**
- Vu, préexistant (même chose AVANT) : à 1100, les icônes de l'en-tête passent sur une 2e ligne sous la pastille (alignement flottant). Petit point à juger : en sombre, le sélecteur de semaine garde un filet de 1 px (le cadre du .wp est bien à 0, c'est le select intérieur).
- (À 1100 après, un toast « Neue Benachrichtigung » passe sur le fil : notification du monde de banc, passagère.)
- Captures : travail/M2.nav37b/rendus/ln-cb8ed70ea3/apres/ et travail/M2.nav37b/rendus/ln-cb8ed70ea3/avant/ (ln-<1440|1100|390>-<hell|dunkel>.png, plan-1440-hell.png).

