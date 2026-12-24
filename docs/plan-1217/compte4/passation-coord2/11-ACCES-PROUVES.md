# 11 · Accès prouvés — 24.12.2026, 07:54

Aucune valeur affichée, rien de changé.
- Les 8 noms de 06 § 1 : là. `NODE_OPTIONS` et `TZ` : là.
- Essai 1, `npx --yes wrangler deployments list --name josan-app` : la liste s'affiche (sans `--yes`, npx s'arrête sur sa question).
- Essai 2, « select 1 » : 201 en staging, 201 en production.
- Essai 3, `git push --dry-run` : accepté.
- MANQUE : la connexion du compte test de production (06 § 4). Je ne peux donc pas regarder la vraie app après connexion.
