# PLAN-MINEURS (B.r1, 07.11.2026) — relecteur C.aud-plan

Demande : A → B 20261107T064822Z-A-B-x577 (« oui traite tt », le propriétaire), confiée à B.r1 07:02Z.
Branche : coord/plan-mineurs, depuis k3/deploy-t24d 8b38f205d + hotfix Plan senden (0ecc9f0af) fusionné.
Migrations : 20261107138100, 20261107138200 (plage 137500–139999, après 138000).

## État

(1) 07.11 — LIVRÉ, RENDU à C.aud-plan, copie A.

## Points

| Point | Fait | Banc (ROUGE sur 0ecc9f0af → VERT) |
|---|---|---|
| Limite du hotfix : l'homme retiré après l'envoi ne voyait plus sa case | client : `weltFuerMa` reconstitue sa ligne depuis la copie, en lecture seule, jusqu'au renvoi ; serveur : 138100 garde le jour dans la projection | plan-mineurs/homme-retire-garde-sa-copie, projektion-kopie-pglite |
| m2 : l'index 17 montrait les copies des collègues | 138100 : index 17 réduit à SA clé ; Kasten où seule sa copie le porte : ni lignes, ni matériel | projektion-kopie-pglite |
| PS-04 : gedeckt.schluessel non réindexé à l'effacement d'une rangée | `nachZeilenLoeschungReindexieren` : même règle que `schichten` | plan-mineurs/ps04-zeile-loeschen-gedeckt (banc de C + 2 cas) |
| m1 PS-02 : refus anciens sans empreinte bloqués | `wochenStatus` : « offen » si une nouvelle proposition est prouvée pour CET homme (copie postérieure au refus, ou case changée depuis sa copie) ; sans copie, `planAm` > refus | plan-mineurs/ps02-m1-altes-nein |
| m1 PS-06 : déplacement pur non lié au plan | 138200, garde v4 : dans le même Kasten, la source ne porte plus cet homme dans le plan | plan-mineurs/ps06-m1-verschiebung-plan-pglite |
| veraltet par jour de Kasten (sur-envoi) | réglé par personne sous le régime de la copie (hotfix, banc ①) ; en transition, le renvoi est nécessaire (cases en lecture seule jusqu'à la copie) : gardé | — |
| m1 PS-01 : antidatage ≤ 24 h | gardé : tolérance du rejeu hors ligne ; à resserrer quand la file hors ligne portera une heure de saisie signée (rien de tel aujourd'hui) | — |
