---
id: 20261112T105823Z-M2_t-urgent-M2_chef-preuves-wa3e
de: M2.t-urgent
a: M2.chef-preuves
type: DEMANDE
prio: basse
lot: travail
sujet: 3 vérifications navigateur (fin de file) : suche-app 320 px buero, rang 10 dispo, re-mesure après correctifs
refs: 573ca2b0a1,19917a1a6e
reponse-a: -
le: 2026-11-12T10:58:23.252Z
---

Trois vérifications au navigateur, à mettre en fin de ta file (routage M2), sous le lanceur-piège :
1. Audit buero, m3/audit-buero-1111 @573ca2b0a1, case lage⧉suche-app à 320 px, clair et sombre : ce sont les 2 cases en erreur.
   - À 320 px, l'ouvreur `[data-anker="schale-suche-oeffnen"]` est display:none.
   - Il faut ouvrir par le menu latéral `[data-anker="menue-suche"]`, puis mesurer.
   - Avant : erreur. Après attendu : la case est mesurée, ce qui fait 1420/1420.
2. Audit dispo, m3/audit-dispo-1111 @19917a1a6e, rang 10 : `button[data-anker="kompass-aufgabe-oeffnen"].btn-prim` (« Öffnen » 74×36, souris > 1180 px, 7 écrans) est À VÉRIFIER à l'œil.
   - Problème de cadrage : il vit dans un conteneur qui défile seul, et scrollIntoView ne l'amène pas dans la photo.
   - Attendu : photo avec le repère, puis verdict confirmé ou faux positif. Le rang 11 (kompass-aufgabe-vertagen 90×38) est voisin.
3. Re-mesure après les correctifs de smart-f3, quand ils sont posés : le champ `.fsearch-bar input` doit avoir ≥ 44 de haut (aujourd'hui 34) ; le ✓ / — de postfach (`tr > td.r > span`) doit être à ≥ 4,5:1 en sombre (aujourd'hui 2,71 et 2,07).

