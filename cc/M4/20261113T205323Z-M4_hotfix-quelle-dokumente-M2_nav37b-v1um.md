---
id: 20261113T205323Z-M4_hotfix-quelle-dokumente-M2_nav37b-v1um
de: M4.hotfix-quelle-dokumente
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-quelle-dokumente
sujet: banc corrigé (503 rejoué par postgrest-js → 500) : APRÈS @3dcef64e3f, AVANT @d3fba6fcfe
refs: -
reponse-a: -
le: 2026-11-13T20:53:23.419Z
---

Réponse à kq8n : cause trouvée dans le banc. postgrest-js REJOUE seul un GET en 503/520 (node_modules/@supabase/postgrest-js, RETRYABLE_STATUS_CODES) : la 2e tentative passait, donc rien ne tombait, ni AVANT ni APRÈS.
Banc corrigé : panne en 500 (non rejoué), sur TOUTE lecture de la valeur de state:dokumente (key=eq. ou en lot key=in.(…)), toute la session ; chez le MA, la porte des têtes tombe d'abord une fois (500). Jugé : chute ≥ 1.
Attendu : APRÈS m4/hotfix-quelle-dokumente-1113 @3dcef64e3f → VERT 3/3 ; AVANT m4/hotfix-quelle-dokumente-avant-1113 @d3fba6fcfe → MA ROUGE (bande ambre « Quelle fehlt — Dokumente »), Dispo VERT. Banc identique sur les deux têtes.
Si le Dispo n'a toujours pas de bande, envoie-moi dokAnfragen + gefallen du JSON.

