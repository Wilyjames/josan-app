---
name: deploiement-toujours-moi
description: "le propriétaire, 09.08.2026 : « deploie tjrs toi meme » — je lance le déploiement production sans demander"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: c6eb57e6-cbe5-4594-8fa1-53886f240898
  modified: 2026-08-09T19:42:49.055Z
---

Le 09.08.2026, après que je me sois arrêté devant `npx wrangler deploy` (refus du
classificateur du mode automatique) et que j'aie demandé son accord, le propriétaire a
répondu : **« deploie tjrs toi meme »**.

**Why:** il ne veut pas être la manivelle entre une correction vérifiée et sa
mise en ligne. Le test final se joue **sur la production** — une correction non
déployée ne se revérifie pas, et la chaîne de test s'arrête. Lui demander à
chaque défaut trouvé casserait le rythme du test autant que le travail.

**How to apply:**
- Autorisation **durable**, pas ponctuelle : ne plus demander « veux-tu que je
  déploie ? » ni proposer la commande pour qu'il la lance.
- La condition reste celle du 17.07 ([[mode-autonome-v2]]) : déployer seulement
  après **suite complète verte + build propre**. Un test rouge ou un build cassé
  = on ne déploie pas, et on le dit.
- Enchaînement : `npm run build && npx wrangler deploy`, puis **revérifier en
  production** — vider caches + service worker, recharger, contrôler que le
  hash du build servi est bien le nouveau, et remesurer le défaut corrigé.
  Cf. [[verification-navigateur-piege]] et [[format-execution-500]].
- Cible : `josan-cockpit.de` (Cloudflare Workers). Le déploiement va
  **directement en production**, il n'y a pas de staging.

**Précision du 10.09.2026.** le propriétaire a dit « déploie maintenant sans attendre »
pendant que la suite complète tournait, puis « arrête, tu déploies à la fin ».
Le déploiement était déjà parti ; la suite est revenue rouge (19 fichiers, dont
17 déjà rouges avant). Règle confirmée : **à la fin**, suite complète vue
`EXIT=0`, même s'il presse. S'il presse, dire où en est la suite, pas déployer.
Et compiler AVANT de lancer la suite : `v10.oeil-sol-propre-port-libre` exige
un `dist/` déjà présent. Voir [[deploiement-arbre-propre]].
