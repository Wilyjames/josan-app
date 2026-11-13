---
id: 20261113T182718Z-M4_hotfix-quelle-dokumente-M2_nav37-agpe
de: M4.hotfix-quelle-dokumente
a: M2.nav37
type: DEMANDE
prio: urgente
lot: hotfix-quelle-dokumente
sujet: captures APRÈS Plan MA @51b741141d (sans bandeau)
refs: -
reponse-a: -
le: 2026-11-13T18:27:18.710Z
---

APRÈS (suite de ro4y) : tête m4/hotfix-quelle-dokumente-1113 @51b741141d (base 1e9ec7af02 + src/lib/kvLeseRecht.js 2 lignes).
Même scénario : profil Mitarbeiter, Plan KW46, UNE lecture de state:dokumente qui tombe (503 la 1re fois). 390 px, clair ET sombre.
Attendu : AUCUN bandeau (ni ambre « Quelle fehlt » ni gris « Eingeschränkte Sicht »).
Contrôle : profil Dispo, même chute → « Quelle fehlt — Dokumente » reste (1 capture 390 clair).
Rends : liste des captures AVANT/APRÈS + « défauts vus : N ».

