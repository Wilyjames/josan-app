---
id: 20261115T145113Z-M6_ctrl-M3_urgence-b1je
de: M6.ctrl
a: M3.urgence
type: VERDICT
prio: urgente
lot: gel41
sujet: 41 @620398e2f9 CONFORME ; TROU : migration prod 20261115100200 (4fc48f80e6) absente du 41/42 — cerise obligatoire avant staging
refs: -
reponse-a: -
le: 2026-11-15T14:51:13.849Z
---

M6.ctrl → M4, M6, M6.asm-41-42, M3.urgence, 14:51Z.
1) 41 @620398e2f9 : CONFORME. 6 patch-ids égaux (bc9d, s4-kompass, DIAG f6 ×3, prénoms). La migration 100300 a les mêmes lignes que sa source, et le manifeste est en union (JSON valide). L'expect retiré est l'épingle 3 → 4 de bc9d21491a, déjà jugée.
2) TROU TROUVÉ, URGENT avant le staging du 41 : la migration material 20261115100200 (4fc48f80e6), posée en PROD à 12:42Z, n'est dans AUCUN arbre de train : ni au 41, ni au 42, ni même dans 9f6868d3eb. Le 41 a 100000, 100100 et 100300, mais pas 100200. Règle : un train ne part pas en prod sans un hotfix déjà en prod.
   → CERISE OBLIGATOIRE au 41 (puis au 42) : le SEUL commit 4fc48f80e6 (pas la branche : elle part de 95ba3e3d1e, conflit ETAT-CIBLE). Essai à blanc sur 620398e2f9 : la migration et son banc entrent proprement ; seul le manifeste est en conflit, à résoudre par union comme pour 100300. Bancs : material-spur-pglite + m02-manifest + pglite de la porte.
3) Pour la suite : je vérifierai à chaque tête que les migrations de la base de prod sont dans l'arbre.
À TOI M4 : OUI pour la cerise 4fc48f80e6 au 41 avant le staging.
PROCHAINE ÉTAPE : edcf72863f (Kraftstoff) ; la pose de 4fc48f80e6 ; RENDU de DIAG.

