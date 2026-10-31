# Accès par profil : retour à l'état du 27.10.2026 au soir

**En résumé**
1. Chaque profil retrouve les accès qu'il avait le 27.10. au soir : les menus, les droits spéciaux, la lecture et l'écriture. L'endroit où les données sont rangées ne change pas, et les données elles-mêmes ne sont pas touchées.
2. Les droits créés après le 27.10. restent comme aujourd'hui. Avant l'écriture, l'état actuel est sauvegardé, et on peut revenir en arrière.
3. L'aperçu sur la production montrera en plus ce qui a été retiré à la main dans l'écran des droits après le 27.10. (par exemple 14 droits du profil Qualité). Cela revient aussi.

**Vos réponses du QCM du 30.10 sont appliquées** (C1.a à C1.f, K05.22). Le Deploy ne vous redemande pas votre accord : d'abord le serveur de test, puis la production, chaque fois avec aperçu, sauvegarde et retour possible. Si un chiffre de l'aperçu dépasse ce qui est attendu, il s'arrête et le signale.

**Ce que vos réponses changent dans ce retour :**
- **Vos changements à l'écran Droits depuis le 27.10. sont annulés aussi** (C1.a).
- **Protection « le salarié ne voit que ses propres lignes » : retirée** (C1.b, « retire »). Le salarié revoit les données comme le 27.10. (planning, messages, matériel, présences, LN, covoiturage, discussions). Deux protections restent, car elles ne font pas partie de cette règle : ses propres fichiers seulement, et la vérification des heures saisies.
- **Règle « menu retiré = vue retirée » : retirée** (C1.c). Retirer un menu n'enlève plus le droit de lecture qui va avec.
- **Chef de chantier : il décide de nouveau les « autres demandes » et les entretiens** (C1.d.1).
- **Chef d'équipe : il peut de nouveau changer l'e-mail d'un salarié** (C1.d.2).
- **Ticket de carburant** (C1.d.3) : chaque profil qui l'attribuait a aussi l'accès aux fichiers. Rien à changer ; l'aperçu signale tout profil où ce n'est pas le cas.
- **Qualité : elle écrit de nouveau les dossiers de décision** (C1.d.4).
- **Classeurs d'audit : plus de blocage côté serveur** (C1.d.5). Dans l'application, ils restent préparés par l'Administrateur, la Direction et la Qualité, comme le 27.10.
- **Colonnes du planning : vos cases restent comme aujourd'hui** (C1.f).
- **Chef d'équipe : il n'écrit pas le planning côté serveur** (K05.22, retrait voulu).
- **Ce que vous ou l'administrateur avez réglé aujourd'hui (30.10.) dans l'écran Droits reste tel quel** (environ 26 droits ajoutés et 2 retirés le matin). L'aperçu les montre à part ; seul le retrait voulu du planning pour le chef d'équipe (K05.22) passe avant, et il est signalé.
- **Reste comme aujourd'hui :** le compte salarié qui porte aussi une marque de profil (par ex. Qualité). Le remettre comme le 27.10. lui retirerait l'écriture de cinq données ; ce retrait n'était pas dans le QCM.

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
| Salarié (application) | rien : il n'a pas de droits dans cette liste, et il ne doit jamais en avoir | aucun | C1.b « retire » : il revoit les données comme le 27.10. ; restent : ses propres fichiers et la vérification des heures |

**Remarques**
- **Pourquoi « lecture complète » :** le 28.10., ces profils ont perdu la lecture complète des évaluations, du parc auto et de l'administration quand ils n'avaient pas le menu correspondant. Elle revient pour 13 profils. Le planificateur (ancien rôle) la retrouve aussi.
- **Le profil Salarié ne reçoit jamais de droit dans cette liste.** Une seule ligne suffirait à couper sa protection pour tous les salariés ; le script refuse donc d'en écrire une.
- **Colonnes du planning de la semaine :** vous avez choisi de garder vos cases (C1.f). Elles ne changent pas ; l'aperçu montre seulement ce qui aurait changé.
- **Les nouveaux droits créés depuis** ne sont pas retirés. Par exemple les majorations de salaire, quand cette fonction arrivera. Les retirer bloquerait les nouvelles fonctions pour tout le monde.
