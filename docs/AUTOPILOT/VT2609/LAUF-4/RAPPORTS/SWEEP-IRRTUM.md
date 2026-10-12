# LAUF 4 : le dossier des erreurs du balayage (sweepIrrtum)

`node scripts/v10/lauf4/kontrollen.mjs --bericht` (sur `v2-socle` 2a137d028, puis
fusionné jusqu'à d5a05a317) rend 11 `sweepIrrtum`, tous sur le contrôle NOTIFICATION :
`src/diagnose/gate-sweep.json` dit « gruen » pour une ligne qui, relue, n'envoie aucun
avis. Pour chacune, le code cité ici est lu en entier dans sa fonction, pas seulement à
la ligne : aucun appel à `melde(...)`/`notificationsRepository.sende(...)` n'existe
dans le corps d'aucune des onze portes ci-dessous.

Deux causes mécaniques distinctes, pas onze défauts distincts du balayage :

## Cause A — `invalidiere();` pris pour une cloche (9 portes)

Le scanner de `gate-sweep.json` cite comme preuve la ligne `invalidiere();` — un pur
appel à `queryClient.invalidateQueries(...)`, défini juste au-dessus dans chacun des
deux fichiers (`src/modules/lohn/klaerung.js:335`, `src/modules/projekte/repository.js:169`)
à côté de la vraie cloche `melde = (n) => notificationsRepository.sende(n)...` (ligne
336 et 170). Le scanner ne distingue pas les deux appels : il retient le dernier appel
nu avant le `return`, quel qu'il soit.

| Porte | Registre dit | Source fait (relue en entier) | L'entrée devrait dire |
|---|---|---|---|
| `lohnKlaerungRepository.anlegen` | gruen, l.512 | `src/modules/lohn/klaerung.js:512` = `invalidiere();` ; aucun `melde` dans `anlegen` (l.478-514) | ohne : aucun destinataire, la ligne citée est une invalidation de cache |
| `lohnKlaerungRepository.geklaert` | gruen, l.572 | `klaerung.js:572` = `invalidiere();` ; aucun `melde` dans `geklaert` (l.561-574) | ohne, même raison |
| `lohnKlaerungRepository.verwerfenZuruecknehmen` | gruen, l.711 | `klaerung.js:711` = `invalidiere();` ; aucun `melde` dans `verwerfenZuruecknehmen` (l.695-713) | ohne, même raison |
| `projekteRepository.anlegen` | gruen, l.209 | `src/modules/projekte/repository.js:209` = `invalidiere();` ; aucun `melde` dans `anlegen` (l.~185-209) | ohne, même raison |
| `projekteRepository.aendern` | gruen, l.237 | `repository.js:237` = `invalidiere();` ; aucun `melde` dans `aendern` (l.225-237) | ohne, même raison |
| `projekteRepository.loeschen` | gruen, l.293 | `repository.js:293` = `invalidiere();` ; aucun `melde` dans `loeschen` (l.~270-293) | ohne, même raison |
| `projekteRepository.varianteSpeichern` | gruen, l.339 | `repository.js:339` = `invalidiere();` ; aucun `melde` dans la fonction (l.~310-339) | ohne, même raison |
| `projekteRepository.katalogSetzen` | gruen, l.432 | `repository.js:432` = `invalidiere();` ; aucun `melde` dans `katalogSetzen` (l.422-432) | ohne, même raison |
| `projekteRepository.nachtragErfassen` | gruen, l.470 | `repository.js:470` = `invalidiere();` ; aucun `melde` dans `nachtragErfassen` (l.~442-471). Les trois `melde(...)` du fichier (l.511, 515, 526) appartiennent à `nachtragStatus`, une AUTRE fonction (les transitions eingereicht/genehmigt/abgelehnt), pas à la création | ohne — déjà confirmé indépendamment par le banc (BEWEIS-BANC-2026-11-26.jsonl:550, « contrôle(s) en échec : NOTIFICATION (aucun avis n'est parti) ») |

## Cause B — une ligne hors sujet prise pour une cloche (2 portes)

| Porte | Registre dit | Source fait (relue en entier) | L'entrée devrait dire |
|---|---|---|---|
| `materialRepository.ausgabeStornieren` | gruen, l.1403 | `src/modules/material/repository.js:1403` = `const m = Math.min(zahl(alt.menge), draussen);` — un calcul de quantité. Fonction entière (l.1393-1423) : `sSet` puis `logEreignis`, aucun `melde`/`notificationsRepository` | ohne : aucun destinataire, la ligne citée est un calcul, pas un envoi |
| `woerterbuchRepository.vorschlagen` | gruen, l.84 | `src/modules/smart/woerterbuchRepository.js:84` = `if (fehler) return rechtRefus(fehler);` — la branche de REFUS du contrôle de droit, pas le chemin de succès. Fonction entière (l.82-94) : `sSet` puis `logEreignis`, aucun `melde`. (`annehmen`, juste après, l.96-113, appelle bien `melde(...)` à l.108 — c'est une AUTRE porte, sur la décision, pas sur la proposition) | ohne : la ligne citée est un retour de refus, pas une cloche ; la vraie cloche de ce module vit sur `annehmen`, ailleurs |

## Pour K4 et K12

Les deux causes se corrigent côté scanner, pas en éditant `gate-sweep.json` à la main
(il se régénère par son banc) : distinguer `melde`/`notificationsRepository.sende` de
tout autre appel nu avant un `return`, et ne jamais retenir une ligne qui se trouve dans
une branche de refus comme preuve d'un envoi réussi.
