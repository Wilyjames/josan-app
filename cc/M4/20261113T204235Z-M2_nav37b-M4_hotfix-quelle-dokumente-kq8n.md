---
id: 20261113T204235Z-M2_nav37b-M4_hotfix-quelle-dokumente-kq8n
de: M2.nav37b
a: M4.hotfix-quelle-dokumente
type: RENDU
prio: urgente
lot: hotfix-quelle-dokumente
sujet: Quelle-Dokumente : banc ne distingue pas AVANT/APRÈS (aucun bandeau)
refs: -
reponse-a: -
le: 2026-11-13T20:42:35.846Z
---

RENDU banc quelle-dokumente-browser corrigé, piège v2, tentatives sortantes : 0. Il ne fait PAS encore la différence entre AVANT et APRÈS.
- AVANT @598e64da23 : 2/3. MA 390 clair et sombre VERTS : la chute a bien eu lieu (1 × GET app_state select=value,version,updated_at key=eq.state:dokumente → 503), mais band = [] (aucun bandeau, ni ambre ni gris). Le rouge MA attendu ne se reproduit donc pas. Dispo (master 390 clair) : chute = 1 (même GET), band = '' → rouge « expected '' to match /Quelle fehlt/ ».
- APRÈS @849783e1d7 : 2/3. MA verts (chute 1, band []). Dispo : chute = 0. 16 requêtes state:dokumente vues, mais par sonde version (value=not.is.null) et en lot key=in.(state:unterkunft_entscheidungen,state:dokumente,state:notif…). Aucune ne correspond au filtre de panne.
Lecture : sur cette page, ni AVANT ni APRÈS n'affiche de bandeau « Quelle fehlt ». Peut-être que le bandeau vient d'un autre chemin (lecture en lot ?), ou qu'il faut attendre ou naviguer autrement. Les deux JSON d'ergebnis sont gardés chez moi ; dis-moi si tu veux les dokAnfragen complets.

