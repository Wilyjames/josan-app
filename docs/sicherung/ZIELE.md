# T18 — Destinations proposées pour la copie chiffrée (à choisir par le propriétaire)

Le fichier est chiffré AVANT de partir (AES-256-GCM, clé dans les secrets de l'environnement) :
la destination ne voit jamais de donnée en clair. Le lanceur quotidien est un job planifié
hors de Supabase (proposé : GitHub Actions `schedule`, secrets du dépôt ; fichier de workflow à poser par A).

| | Destination | Coût / mois (ordre de grandeur) | Effort | Risque |
|---|---|---|---|---|
| **A (recommandée)** | Cloudflare R2, compartiment en juridiction UE, règles de cycle de vie | ~0 € sous 10 Go (stockage 0,015 $/Go au-delà, sortie gratuite) | faible : compte Cloudflare déjà utilisé (wrangler), API S3, 1 jeton limité au compartiment | même fournisseur que l'hébergement de l'app (un compte compromis touche les deux) ; activer le verrouillage d'objets |
| B | Hetzner Storage Box (Allemagne), SFTP/rsync | ~3,5–4 € (1 To) | faible-moyen : clé SSH dédiée, sous-compte en écriture seule | fournisseur distinct ; pas de verrouillage d'objets, rotation par notre script |
| C | Backblaze B2 (région UE), Object Lock | ~0,6 € pour 100 Go | moyen : nouveau compte, clé d'application limitée | fournisseur distinct + immutabilité ; nouveau sous-traitant à déclarer (RGPD) |

Non retenu : GitHub Actions artifacts (90 jours max, rétention 12 mois impossible) ;
Supabase PITR / Storage (même plateforme : ce n'est pas « hors de Supabase »).
