# `lohn:zb_team_nur_sakra_1119` — interrupteur de RETOUR du hotfix fuite Zeitbefunde

**Défaut (clé absente ou toute valeur sauf "aus") : FERMÉ.** Depuis 20261119120000 (19.11 07:35Z, ordre du propriétaire),
la vue « équipe » de `state:zeitbefunde` (entrées réduites des collègues d'une cellule bloc/jour) n'est ouverte qu'au
Sakra (fonction 150/175, col. 0 ou Zweitfunktion col. 6) de la cellule. Un MA ordinaire ne voit que SES entrées.

| valeur | effet |
|---|---|
| absente / "an" / autre | vue équipe = Sakra de la cellule seulement (comportement voulu) |
| "aus" | RETOUR : l'ancienne vue (toute personne planifiée dans la cellule voit les entrées réduites des collègues) |

Serveur seulement : `lohn_sakra_zb_zellen_id`, `lohn_sakra_zb_zellen` (migration 20261119130000). Aucun client, aucune paie.
Règle M3 (tp8b) : aucun droit retiré sans interrupteur ; ne rouvre jamais par défaut.
Essai prod annulé 19.11 : absente → MA 32 entrées / 1 personne ; "aus" → 159 / 38.
