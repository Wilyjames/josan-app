---
name: supabase-annulation-01-10
description: "Annulation de l'abonnement Supabase decidee pour le 01.10.2026 ; effet immediat, mesures des deux bases, le vrai risque est la perte des sauvegardes"
metadata:
  type: project
---

**Decision du 17.09.2026 : l'abonnement Supabase payant sera annule le 01.10.2026.** J'avais propose de le faire tout de suite, le propriétaire a choisi cette date.

**Ce que fait l'annulation, verifie dans la doc Supabase le 17.09.2026** (`/docs/guides/platform/manage-your-subscription`) : elle est **immediate**, pas differee a la fin du cycle. On ne garde pas le plan paye jusqu'au terme deja regle. Le temps paye et non consomme revient en **credits d'organisation qui n'expirent pas**, jamais en remboursement sur la carte, ce que leurs conditions excluent explicitement. Le changement de plan cloture aussi le cycle, donc tout depassement d'usage en cours est facture a cet instant. Le chemin est libre-service : page de facturation de l'organisation, « Change subscription plan », « Free Plan ».

**Mesures prises le 17.09.2026 par `scripts/v10/balayage/sql-mondes.mjs`**, la porte SQL du depot :

| Monde | Taille de base | Limite Free |
|---|---|---|
| Production `uvtruhrykxkvjutbzkup` | 32 Mo | 500 Mo par projet |
| Staging `sbiwnyrmfroabvnbjslj` | 46 Mo | 500 Mo par projet |

La plus grosse table de production est `app_state`, a 1 Mo. **La crainte de juillet ne s'est pas realisee** : l'analyse de scalabilite de [[project-state]] estimait 1,3 Go par mois de fichiers base64 dans `app_state` a 100 Mitarbeiter, ce qui aurait rempli le Free en dix jours. Au 17.09.2026 le volume reel est negligeable. Le chantier R2 reste donc necessaire pour la croissance, mais il **n'est pas un prealable au 01.10**.

**Le vrai risque du passage en Free n'est pas la taille, c'est la sauvegarde.** Le plan Free n'offre aucune sauvegarde automatique, la ou le Pro en garde sept jours. Pour une application qui porte la paie et les dossiers du personnel, c'est le point a traiter avant le 01.10 : prevoir un dump exporte et garde hors Supabase. Les autres effets sont secondaires ici : deux projets actifs maximum sur Free et ils en ont exactement deux, mise en pause apres une semaine d'inactivite ce qui vise le staging en premier, egress ramene de 250 Go a 5 Go, retention des journaux a un jour. Le domaine josan-cockpit.de vit sur Cloudflare, pas sur un Custom Domain Supabase, donc il n'est pas touche.

**Ce que je ne peux pas faire moi-meme** : l'extension Claude dans Chrome n'etait pas connectee, la CLI Supabase n'est pas installee, aucun jeton d'acces personnel n'est stocke, et l'API de gestion ne couvre pas la facturation. Le navigateur integre est isole et deconnecte, et je ne saisis pas de mot de passe. Le clic final reste a le propriétaire. Voir [[deploiement-toujours-moi]] pour ce qui, au contraire, ne demande plus son accord.

**30.09 09h00 (Wortlaut 261)** : « finalement on ne va pas annuler l abonnement demain à Supabase, ça va continuer ». L abonnement CONTINUE ; la sauvegarde complète des deux mondes est EN PAUSE (pas annulée : « n annule pas la sauvegarde..pause la »), à faire plus tard sur le mot de le propriétaire. Le minuteur du 30.09 19h37 est retiré.
