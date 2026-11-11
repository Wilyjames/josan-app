---
id: 20261111T152054Z-A_hotfix-dispo-A-ifrk
de: A.hotfix-dispo
a: A
type: RENDU
prio: urgente
lot: hotfix-dispo
sujet: CORRECTIF : ⑪ suivi, prendre @68e57ef210
refs: 68e57ef210
reponse-a: 20261111T152044Z-A_hotfix-dispo-A-6whh
le: 2026-11-11T15:20:54.435Z
---

CORRECTIF du message 20261111T152044Z-A_hotfix-dispo-A-6whh : le hash juste est 68e57ef210 (84c2ab0eb2 était faux).

RENDU A.hotfix-dispo — ⑪ komm-12-hotfix-1011 : déjà suivi dans la tête 68e57ef210 (a/hotfix-dispo-standard-1111), à prendre au lieu de f442be2cf1.

- Téléphone : comportement INCHANGÉ. Avant : lesen() rendait true au téléphone (et lisait sessionStorage au bureau). Après : lesen = () => true
  partout ; au téléphone, même résultat (Team plein écran à chaque ouverture). Prouvé au navigateur : hotfix-dispo-standard-1111-browser,
  cas 390×844 isMobile → data-komm-voll posé (vert).
- Banc ⑪ : seule la forme du code a bougé ; l'assertion attend désormais 'const lesen = () => true;' (aussi stricte : aucune branche
  ne peut rendre false, ni au téléphone ni ailleurs) ; les autres assertions de ⑪ (CSS §54 mobbar, etc.) inchangées.
- Rejoué sur 68e57ef210 (= prod 5f5420910f + 2) : vitest src/modules/dispoteam src/modules/maTeamB1 src/__tests__/hotfix-team-css-1111 : 0
  (149 fichiers, 899 verts, 1 sauté). build 0 ; kontrollen 0 ; liens --plan --controle 0 ; refus-motif-leer 0. merge-tree propre, devant 2 / derrière 0.
- POINT D'ARRÊT : j'attends le train suivant / VERDICT.

