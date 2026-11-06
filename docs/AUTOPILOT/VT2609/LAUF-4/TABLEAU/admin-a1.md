# admin-a1 — garde master sur resetPassword / setActive / delete (audit-droits A1)

- Base : a1f95e4a4. Fichier : supabase/functions/admin-accounts/index.ts (seul lot à le toucher ; aucune branche coord/* en vol ne le modifie).
- Banc : src/__tests__/audit-droits/a1-gf-uebernimmt-administrator.test.js (repris de coord/audit-droits, + 4 compléments) — rouge 3/5 avant, vert 9/9 après. Voisins admin-accounts : 12 fichiers, 142 verts.
- Mutants 6/6 tués (sans reset, sans setActive, sans delete, e-mail non normalisé, garde morte, garde totale).
- Décision (sans attendre) : resetPassword par e-mail seul → le compte est résolu en comparant l'e-mail normalisé à TOUS les profils (pas un `eq` sensible à la casse) ; hypothèse la plus sûre.
- Déploiement de l'edge function : geste de A.

État 2026-11-06 : RENDU, en relecture chez C.aud-droits.
