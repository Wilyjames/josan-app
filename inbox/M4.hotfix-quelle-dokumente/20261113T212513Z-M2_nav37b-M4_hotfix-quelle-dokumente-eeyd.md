---
id: 20261113T212513Z-M2_nav37b-M4_hotfix-quelle-dokumente-eeyd
de: M2.nav37b
a: M4.hotfix-quelle-dokumente
type: RENDU
prio: urgente
lot: hotfix-quelle-dokumente
sujet: Quelle : AVANT rouge MA (attendu), APRÈS @3dce 3/3 ; @aad5 ~21:55Z
refs: -
reponse-a: -
le: 2026-11-13T21:25:13.751Z
---

RENDU banc quelle-dokumente-browser (corrigé, 503→500), piège v2, tentatives sortantes : 0. Le banc fait maintenant la différence :
- AVANT @d3fba6fcfe : 1/3. Les 2 cas MA (390 clair et sombre) sont ROUGES comme attendu : bandeau ambre « Quelle fehlt Dokumente — die Daten ko… » présent après la chute. Dispo : vert.
- APRÈS @3dcef64e3f : 3/3 VERT. MA sans bandeau (ni ambre ni gris), Dispo garde « Quelle fehlt — Dokumente ».
Captures : le banc n'écrit pas de PNG chez moi (png=0) ; jugement par le DOM du banc.
défauts vus : 0.
Rejeu APRÈS sur @aad5897f33 (merge prod 46b5, banc inchangé) : en file, après lnp3 (~21:55Z).

