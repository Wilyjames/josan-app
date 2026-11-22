# R9 · personal:lese_reprise_1122 (n°145) — staging seul, 22.11.2026 (rejoué avec r9-m6, rapport écrit à 19:03Z)

**Verdict : OUI.** Sous AN, quand les lectures tombent en 503, l'écran Personal montre l'erreur lisible et le bouton « Erneut versuchen » **2,2 s** après le début du squelette. Sous AUS, il reste en squelette **15,5 s**. En chargement normal, l'écran est identique sous AUS et sous AN. Quand le serveur revient, les données reviennent.

- Valeur avant : **absente** (AUS). Bascule « an » à 18:59Z. Retirée à 19:02Z : **absente**, relue en base (`value ? 'personal:lese_reprise_1122'` = false).
- Build servi : index-yqskQKpH.js (T1 @444f0ee967). Compte : r9-m6-1117, profil Administrator, 1280 px. Écran : menu « Personal » (`zentrale.personal`).
- Chaque essai fait un rechargement de la page (la session est gardée), puis un clic sur « Personal ». L'état de l'écran est lu toutes les 200 ms.

## Ce qui est coupé en (b)
Au staging, les lectures passent par deux chemins :
- `state:verwaltung` : un GET groupé `app_state?key=in.(state:verwaltung,state:chatindex,state:lohneinstellungen)`. Les deux autres clés de ce groupe tombent donc avec lui.
- `state:personalakte` : sous AUS, le POST `rpc/kv_tabellen_lesen_versioniert`, puis aussi des GET `app_state`.

`page.route` répond 503 à toute lecture qui porte l'une des deux clés. Il y a eu 17 réponses 503 par essai, dont les reprises automatiques de postgrest-js à 1 s, 2 s puis 4 s, bien visibles.

## AUS vs AN
| | AUS | AN |
|---|---|---|
| (a) chargement normal | squelette de 2,5 s environ, puis l'écran. Empreinte du texte de l'écran `2627aa862a` | **identique** : squelette de 2,5 s environ, même empreinte `2627aa862a`, aucune alerte |
| (b) 503 sur les deux clés | squelette de **4,0 s à 19,5 s (15,5 s)**, puis l'écran sort **sans aucun message**, aucune alerte, aucun bouton | squelette de 2,9 s à **5,1 s (2,2 s)**, puis `role="alert"` : « Personal konnte nicht geladen werden — die Liste ist also nicht unbedingt leer. » et le bouton **« Erneut versuchen »** |
| (c) retour à la normale | après rechargement : écran normal, empreinte `2627aa862a` | « Erneut versuchen », serveur revenu : l'erreur disparaît en **0,4 s**. Après rechargement : écran normal, empreinte `2627aa862a`, ni squelette ni alerte |

Une observation sous AN (b) : à 17,1 s, sans aucun clic, le squelette revient une fois pendant 2,4 s, puis l'erreur s'affiche de nouveau. C'est le risque décrit dans la fiche (la requête en erreur est relancée, avec un squelette de 2,5 s au plus). Le temps reste borné et ne déclenche pas de rafale : 17 réponses 503 sous AN comme sous AUS.

## Écritures relues en base
Cette clé n'écrit rien. Côté réseau, aucun POST d'écriture pendant les quatre essais, seulement les RPC de lecture d'état (`waechter_uhr_stand`, `audit_probe_lage`, `smart_relais_lage`, `dokumente_koepfe_stand_seit`), les mêmes sous AUS et sous AN. Aucun DELETE. La garde réseau a coupé 3 à 6 requêtes notif/push par essai : aucune cloche n'est partie. 0 erreur de page.

## Limites
- L'empreinte est un md5 du texte de la zone Personal, chiffres masqués. Elle montre que l'écran est le même, sans détailler les fiches (aucun nom dans ce rapport).
- La vue ouverte est la vue par défaut de « Personal » (Mitarbeiter-Ansicht). Je n'ai pas compté les fiches une par une.

## Fichiers
`/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/lese.cjs`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-lese-{AUS-normal,AUS-503,AN-normal,AN-503}.json`, captures `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/shots/lese-*.png`.
