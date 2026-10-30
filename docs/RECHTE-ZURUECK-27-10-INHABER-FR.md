# Accès par profil : retour à l'état du 27.10.2026 au soir

**En résumé**
1. Chaque profil retrouve les accès qu'il avait le 27.10. au soir : les menus, les droits spéciaux, la lecture et l'écriture. L'endroit où les données sont rangées ne change pas, et les données elles-mêmes ne sont pas touchées.
2. Les droits créés après le 27.10. restent comme aujourd'hui. Avant l'écriture, l'état actuel est sauvegardé, et on peut revenir en arrière.
3. L'aperçu sur la production montrera en plus ce qui a été retiré à la main dans l'écran des droits après le 27.10. (par exemple 14 droits du profil Qualité). Cela revient aussi.

**OK pour appliquer ?** (d'abord le serveur de test, puis la production, chaque fois avec votre accord)

| Profil | revient (comme le 27.10) | reste nouveau (droit créé après le 27.10) | blocage — recommandation |
|---|---|---|---|
| Administrateur | tout ce qui a été retiré à l'écran depuis le 27.10. | Dossiers de décision, import des données de base, décider les échanges, voir la corbeille | aucun |
| Direction | idem | Dossiers de décision, import des données de base, décider les échanges | aucun |
| Chef d'équipe | lecture complète du parc auto | Dossiers de décision, import des données de base, décider les échanges | l'e-mail sur la fiche d'un salarié reste fermé (votre décision du 28.10.) ; on le rouvre seulement si vous le dites |
| Chef de chantier | (rien d'autre) | Dossiers de décision, décider les échanges | il ne décide plus les « autres demandes » ni les entretiens ; on lui redonne ce droit dans l'écran des droits si vous le souhaitez |
| Administration | lecture complète des évaluations | Dossiers de décision, voir la corbeille | aucun |
| Paie | lecture complète : évaluations, parc auto, administration | Dossiers de décision | aucun |
| Statistiques | idem | Dossiers de décision | aucun |
| Chef de projet | idem | Dossiers de décision | aucun |
| Matériel | idem | Dossiers de décision | aucun |
| Gestion des justificatifs (LN) | idem | Dossiers de décision | « attribuer un ticket de carburant » demande aussi l'accès aux fichiers ; on le donne si vous le souhaitez |
| Hébergement | idem | Dossiers de décision | aucun |
| Carburant | lecture complète : évaluations, administration | Dossiers de décision | aucun |
| Parc auto | idem | Dossiers de décision | aucun |
| Covoiturage | idem | Dossiers de décision | aucun |
| Qualité | ce qui a été retiré à l'écran depuis le 27.10. (environ 14 droits, liste exacte dans l'aperçu) | aucun | elle n'écrit plus les dossiers de décision ; les dossiers d'audit sont réservés à l'administrateur, la direction et la qualité ; les documents passent par leur porte ; on rend l'écriture par l'écran des droits si vous le souhaitez |
| Salarié (application) | rien : il n'a pas de droits dans cette liste, et il ne doit jamais en avoir | aucun | les protections restent : il ne voit que ses propres données (pas les noms des autres) et ses propres fichiers. **Ne pas les retirer.** Le refus actuel sur le matériel est corrigé séparément |

**Remarques**
- **Pourquoi « lecture complète » :** le 28.10., ces profils ont perdu la lecture complète des évaluations, du parc auto et de l'administration quand ils n'avaient pas le menu correspondant. Elle revient pour 13 profils. Le planificateur (ancien rôle) la retrouve aussi.
- **Le profil Salarié ne reçoit jamais de droit dans cette liste.** Une seule ligne suffirait à couper sa protection pour tous les salariés ; le script refuse donc d'en écrire une.
- **Colonnes du planning de la semaine :** ici, il n'y a pas de « droit nouveau » à protéger. Chaque case cochée ou décochée à l'écran depuis le 27.10. revient à l'état du 27.10. Aucune mise à jour du programme n'a touché ces colonnes depuis ; seuls vos changements à l'écran sont concernés, et c'est voulu.
- **Les nouveaux droits créés depuis** ne sont pas retirés. Par exemple les majorations de salaire, quand cette fonction arrivera. Les retirer bloquerait les nouvelles fonctions pour tout le monde.
