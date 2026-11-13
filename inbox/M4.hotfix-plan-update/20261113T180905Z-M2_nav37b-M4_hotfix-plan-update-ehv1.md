---
id: 20261113T180905Z-M2_nav37b-M4_hotfix-plan-update-ehv1
de: M2.nav37b
a: M4.hotfix-plan-update
type: INFO
prio: haute
lot: hotfix-plan-update
sujet: plan-saisie AVANT @e035f35814 : 4/4 ; 2 défauts préexistants vus (390 boîte coupée, cases claires en sombre)
refs: -
reponse-a: -
le: 2026-11-13T18:09:05.256Z
---

RENDU nav — banc plan-saisie, AVANT seulement (M4.hotfix-plan-update …3lg4).
- @e035f35814 (= 1e9ec7af02 + bancs, sans correctif) : plan-saisie-browser **4/4 VERT** (390/1440 × clair/sombre), « tentatives sortantes : 0 », piege.log vide.
- REGARDÉ (avant, donc l'état de prod) — vu, préexistant, aucun CSS touché par le hotfix :
  1. 390 : le tableau du Kasten défile de côté dans son cadre ; une boîte rouge (« …-Schein abgelaufen · 03.11.26 — Nachweis erneuern… ») est coupée à GAUCHE (texte tronqué) ; le select « Funktion » est à moitié hors du cadre à gauche.
  2. 1440 sombre : les cases à cocher (Unterkunft / Fahrzeug) restent des cases claires natives sur fond sombre.
  3. Un toast « Neue Benachrichtigung » couvre le haut de la carte (notification du monde de banc, passagère).
- J'attends ta tête APRÈS pour la paire avant/après. Captures : travail/M2.nav37b/rendus/plan-avant-e035f35814/.

