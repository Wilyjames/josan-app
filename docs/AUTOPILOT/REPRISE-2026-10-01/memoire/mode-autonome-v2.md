---
name: mode-autonome-v2
description: "Directive de le propriétaire (17.07.2026) — enchaîner les phases P0→P8 de la refonte v2 de façon autonome, sans validation intermédiaire"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 808717cc-176c-4494-a6b9-0982dc2e6c79
---

Le 17.07.2026, le propriétaire a demandé : « quand la phase finit, passe toi-même à la prochaine phase jusqu'à ce que toutes les phases soient achevées » — enchaînement autonome des phases P0→P8 du plan [[refonte-v2-propositions]] (document : PLAN-V2.md dans le dépôt).

**Why:** le propriétaire veut que la refonte avance sans friction ; il a aussi configuré l'auto-acceptation des éditions/commandes dev dans `.claude/settings.local.json` du projet.

**Renforcé le 17.07.2026 :** « ne me demande plus rien, j'autorise tout ce qui va dans le sens de l'app jusqu'à la fin de P8 » — autorisation générale pour toute action au service de la refonte (code, commits, push, déploiements vérifiés, workflows, installations de dépendances). Le projet est en permissions `defaultMode: dontAsk` avec deny-list de sécurité. Ne poser AUCUNE question à le propriétaire jusqu'à la fin de P8, sauf danger réel pour ses données de production.

**Renforcé encore le 18.07.2026 :** « continue jusqu'à la fin sans plus jamais t'arrêter ». Enchaîner SANS pause et SANS demander de confirmation, toute la file : finitions LN/Baustelle → A1-A5 (lacunes) → P5 → P6 → P7 → P8. À chaque fin de workflow : vérifier à l'écran, committer, pusher (pas de deploy), lancer le suivant immédiatement. Après chaque redémarrage d'app qui interrompt un workflow : le reprendre (resumeFromRunId) sans attendre d'instruction. Ne s'arrêter que pour un vrai danger pour les données de prod.

**How to apply:**
- À chaque fin de phase : revue du résultat, vérification dans le navigateur (mode démo), commits sur la branche `v2-socle`, court bilan à le propriétaire, puis lancement immédiat de la phase suivante (workflow).
- Ne PAS attendre de validation entre les phases ; garder des commits par étape pour pouvoir revenir en arrière.
- Ne jamais toucher la base Supabase de production : les migrations SQL restent des fichiers versionnés dans supabase/migrations + mode démo comme banc de test, tant que le projet staging n'existe pas.
- Restent à la charge de le propriétaire (le signaler sans bloquer le code) : création du projet Supabase staging + variables Netlify (docs/STAGING.md), passage au plan Supabase Pro (P2), démarche d'information DSGVO des Mitarbeiter (avant activation de la notation, P5), tests sur iPhone réel, bascule prod.
- **Mise à jour 17.07.2026 :** le propriétaire a explicitement autorisé **push et déploiement** (« tu peux push et déployer... si tout est ok »). Condition stricte : ne pusher/déployer qu'après vérification complète (build + tests + contrôle visuel du mode démo).
**Déploiement — pendant le développement : push seulement** (git push de v2-socle, pas de deploy, pas de merge vers main). Il regarde via le mode démo.
**REVIREMENT 18.07.2026 (fait foi) : « à la fin push et deploie sur le net que tt soit online ».**
**HÉBERGEMENT (confirmé 18.07) : Cloudflare Workers via `wrangler` (PAS Netlify — netlify.toml obsolète).** wrangler.jsonc publie ./dist (SPA Vite) en static assets. Déploiement : `npm run build` puis `npx wrangler deploy`. Les variables `VITE_*` sont CUITES au build (pas de dashboard runtime) — le `.env` local contient déjà VITE_SUPABASE_URL/KEY (staging), donc le build les embarque. `wrangler login` est interactif (navigateur) = le propriétaire ; ensuite je peux lancer `npx wrangler deploy`. Supabase staging = uvtruhrykxkvjutbzkup (migrations + config appliquées).
Caveats à signaler : backend sur KV/localStorage tant que la bascule read_from=tables + hook Auth + comptes ne sont pas faits ; déployer remplace l'app v1 des employés.
