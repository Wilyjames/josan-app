# M9 · point 7 — `verlauf:ganz` : pourquoi éteinte le 15.11, ce que coûterait la rallumer

Diagnostic seul. Aucune clé changée, aucune lecture ni écriture en base.

## Pourquoi éteinte

- Le hotfix du 15.11 est 971437a697, un cherry-pick de 85b3a441c0. Il suit un ordre de la propriétaire : « Enlève la fonction de l'historique, enlève-la complètement ».
- Il est tombé en pleine crise de lenteur sur téléphone : enregistrer une Schicht prenait 5,7 s. L'étape 6(b) du Wochenplan, « sans verlauf », a été obtenue par cette clé.
- Portée : l'application seule. La trace côté serveur reste, paie comprise.

## Ce que fait la clé

- Quand `verlaufGanzAus()` est vraie, `logEreignis` sort sans rien envoyer et toutes les lectures du Verlauf rendent vide.
- Rien n'est effacé côté serveur. Rallumer, c'est retirer la clé.
- Les actions de la période éteinte ne sont jamais rattrapées : il n'y a pas de backfill.

## Ce que rallumer ne suffit PAS à rendre

- « Aus dem Cockpit » (le vorschlag, côté serveur) demande deux conditions à la fois :
  - `read_from.verlauf` vaut `tables` ou `dual` ;
  - `verlauf:ganz` n'est pas « aus ».
- Correction (M8, 26.11 17:08Z) : la prod est en `verlauf = "tables"`, et non en `"kv"` comme écrit d'abord. La première condition est donc déjà remplie, et rallumer `verlauf:ganz` suffit à nourrir « Aus dem Cockpit » (fait en prod à 17:02Z, sur ordre de la propriétaire).
- Le compte Josan demande en plus `smart.auftragsbuch_server = "ein"`. C'est indépendant.

## Coût

- Les écritures et les lectures du Verlauf reviennent à chaque action, l'enregistrement du Wochenplan compris. C'est la cause de lenteur de novembre.
- event_log / KV grossissent de nouveau.
- Cela contredisait l'ordre d'avant ; la propriétaire a depuis ordonné de rallumer (prod, 17:02Z).
- Le Verlauf est déjà en `tables` : aucun passage à faire pour le Cockpit.

## Perte

- Le gain de vitesse du 15.11 sur téléphone, tant qu'aucune mesure ne montre le contraire.

## Gain

- Les comptes du panneau reviennent (par exemple « Einsatzplanung : n Vorgänge »).
- Les écrans d'historique de l'application reviennent, à partir du jour du rallumage seulement.

## Avis

- À ne rallumer que sur un nouvel ordre de la propriétaire.
- Si cela arrive :
  - mesurer d'abord la Schicht et le Wochenplan sur téléphone avec la clé AN, sur staging ;
  - décider ensemble `verlauf:ganz` et `read_from.verlauf`. L'un sans l'autre ne rend pas le Cockpit.
- M8 décide ; M9 ne pose rien.
