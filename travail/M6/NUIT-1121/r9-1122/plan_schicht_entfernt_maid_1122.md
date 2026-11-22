# R9 · plan:schicht_entfernt_maid_1122 — staging seul, 22.11.2026 (rejoué avec r9-m6, rapport écrit à 19:14Z)

**Verdict : OUI.** Quand on vide la cellule, l'objet de Verlauf `plan / schicht_entfernt` reçoit sous AN `details.maId`, l'id de la fiche R9 que portait la cellule, et garde le nom. Sous AUS, ces `details` sont exactement ceux d'aujourd'hui, sans `maId`. La cellule est remise à l'identique (relue en base).

- Valeur avant : **absente** (AUS). Bascule « an » à 19:09Z. Retirée à 19:13Z : **absente**, relue (`value ? 'plan:schicht_entfernt_maid_1122'` = false).
- `read_from["verlauf:ganz"]` = **"aus"** au staging : `logEreignis` n'envoie rien. Constaté : aucune requête Verlauf au réseau, sous AUS comme sous AN.
- **Comment l'objet a été lu** : un espion passif dans ce navigateur seulement. Le morceau `geteilt-CjoTA6kP.js` du build servi (index-yqskQKpH.js) est rendu avec une instruction de plus, qui copie l'objet construit par `logEreignis` dans `window.__r9log` juste avant la sortie `verlauf:ganz`. Rien d'autre ne change, rien ne part de plus.
- Compte : r9-m6-1117, profil Administrator, 1280 px. Cellule : Kasten R9 « R9-C3 Schutztest », semaine 23.11-29.11.26, lundi, ligne 2 (100 SI), fiche R9 1. Geste : le champ « gemeldet » est vidé (`setP`), puis le même nom est retapé.

## AUS vs AN : l'objet construit par logEreignis au moment de vider
| Ligne | AUS | AN |
|---|---|---|
| `plan / schicht_entfernt` | vorher = fiche R9 1, nachher = null ; details = {woche, block 21, tag 0, baustelle, funktion « 100 SI », zweitfunktion null} | **les mêmes champs, plus `maId` = l'id de la fiche R9 1**, celui que porte la cellule |
| `planung / aus_schicht_entfernt` (`meldeEntfernt`, la Schicht était bestätigt) | details = {wirkung, folgen}, sans maId | les mêmes, **plus `maId`** = l'id de la fiche R9 1 |
| Les autres lignes (`schicht_empfaenger_geaendert`, `notification_nicht_zugestellt`, `plan_kasten_uebernommen`) | inchangées | **identiques à AUS** |

Aucun champ n'est retiré sous AN : le nom reste dans `vorher`, `betroffene` et `folgen`.

## Écritures relues en base
- `plan:week:23.11-29.11.26` : la version était à 353 avant l'essai. Chaque passage écrit deux fois : on vide, puis on remet (`plan_woche_schreiben_zeile`). AUS : 354 puis 355. Premier AN : 356 puis 357 (l'espion n'avait pas pris, rejoué). AN : 358 puis 359. Version finale : **359**.
- La cellule après chaque passage : **identique** à l'avant (`["100 SI", nom, nom, "", id, id]`, comparaison exacte). L'instantané de confirmation du jour est resté (même horodatage 11:26Z). Seul le tampon « modifié am/von » du jour a changé. `state:conf` et `state:conf2` n'ont pas bougé.
- Aucun DELETE. **Cloches** : `glocke_senden` (« schicht_entfernt », vers la fiche R9 1 seule) et `glocke_zurueckziehen` sont parties du client à chaque passage et ont été **coupées par la garde**. Les GET `notifications` ont été coupés aussi. Rien n'est arrivé à personne. L'app note donc « notification_nicht_zugestellt » dans l'objet local.
- Deux `kv_zeilen_setzen` de fond partent à l'ouverture de la page, même sans aucun geste (synchronisation de l'app). Ils ne viennent pas de cette clé.

## Limites
- Je n'ai joué que le chemin `setP` (champ vidé à la main), avec en plus `meldeEntfernt`, qu'il a déclenché puisque la Schicht était confirmée. Le chemin `delP` (corbeille de la cellule) n'a pas été joué.
- Pas de cas d'homonymes : il n'y a pas deux fiches R9 de même nom, et je n'en ai pas créé.
- Un toast « Löschung unterbrochen – prüfen 7 Baustellen » (Kästen VT2609 hors R9) était présent dans l'app. Je n'y ai pas touché, et il n'a rien à voir avec la cellule R9.

## Fichiers
`/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/schicht.cjs`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/anmelden2.cjs`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-schicht-AUS.json`, `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/out-schicht-AN.json`, captures `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/shots/schicht-*.png`.
