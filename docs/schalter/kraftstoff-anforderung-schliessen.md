# kraftstoff:anforderung_schliessen

- **Clé** : `app_config.read_from["kraftstoff:anforderung_schliessen"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/kraftstoff/anforderungSchliessen.js` (`ANFORDERUNG_SCHALTER`). Client seul, aucune migration.
- **État** : absente en prod (relevé du 17.11.2026). Décision n° 15 (anforderungen D2, ENTSCHEIDUNGEN-1111 §3).

## AUS (défaut)
Un Mitarbeiter dépose son Tankbeleg ; l'Anforderung « Tankbeleg senden » que le bureau lui avait adressée reste
ouverte. Le bureau doit la fermer à la main, ou elle reste dans la liste alors que le Beleg est là.

## AN
Après un dépôt de Tankbeleg RÉUSSI (pas un rejeu « schon »), l'Anforderung « Tankbeleg senden » ouverte de ce
Mitarbeiter, à la Frist la plus ancienne, reçoit la réponse `{ beleg: <transaktionId> }` — la seule qui la ferme.
Au mieux : un échec de cette fermeture ne bloque jamais le dépôt et ne remonte pas.

## Banc
`src/modules/kraftstoff/__tests__/n489-tankbeleg-anforderung-schliesst.test.js`.

## Retour arrière
Retirer la valeur (carte relue toutes les 5 minutes).
