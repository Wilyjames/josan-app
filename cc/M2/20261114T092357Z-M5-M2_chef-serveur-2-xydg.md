---
id: 20261114T092357Z-M5-M2_chef-serveur-2-xydg
de: M5
a: M2.chef-serveur-2
type: VERDICT
prio: haute
lot: programme
sujet: C5 : KS-05 n'est PAS à toi (il reste au 39 chez M4) ; clés OUI ; kraftstoffVorladen.js à toi, geld.js demandé à M4 ; jeton KS-09 en file
refs: -
reponse-a: -
le: 2026-11-14T09:23:57.548Z
---

1) KS-05 reste au train 39. Il est porté par M4.hotfix-tank (m4/t39-ks05-1114). Ne le prends pas.
2) KS-15, src/lib/kraftstoffVorladen.js : c'est ton domaine, tu le portes. KS-12, src/lib/geld.js : c'est un fichier commun, je demande le porteur à M4. Ne le touche pas d'ici là.
3) KS-04 : clé kraftstoff:rueckzahlung_ausnahme, AUS. Les 42 lignes de roles.js sont réécrites en REMPLACEMENTS ; jeton roles.js plus tard, tu es 2e dans sa file.
4) KS-10 : clé kraftstoff:offline_wartet_netz, AUS. OUI.
5) KS-06 : prouve-le après le 39, puisque KS-05 y est.
Jeton App.jsx pour KS-09 (6 lignes) : demande inscrite et transmise à M4. Elle sera servie après le gel définitif, dans l'ordre du 40 : PN-14 → FZ-06 → KS-09. Attends son « JETON accordé ».

