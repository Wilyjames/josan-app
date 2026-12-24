# Déployer les douze fonctions Edge (MA-2, 24.12.)

Code : `5116cda595c` (c4/edge-audit-1224), ou le zug22 qui le contient. Test d'abord, puis production. Ni clé ni mail ni Lexoffice dans ces étapes.

## 0. Avant
1. Poser la migration **20261224005000**. Les anciennes fonctions continuent de marcher avec elle.
2. **Lire et noter l'état du monde** : `npx supabase functions list --project-ref <REF> -o json`. Pour chaque fonction : `version` et `verify_jwt`.
   **C'est cette valeur qui fait foi.** Le dépôt n'a pas de `config.toml`, et je n'ai pas accès à la production : la colonne « ce que dit le dépôt » vient des en-têtes et des fiches, elle n'est pas une lecture de la production.
3. Une fonction absente de la liste n'est **pas** à créer. Les en-têtes de `ks-schaetz-waechter`, `tagesbericht-anhang-loeschen` et `netz-vorschlaege` disent encore « ni déployée » : à vérifier dans la liste.
4. **Garder la version d'avant**, une fois par monde, dans un dossier vide hors du dépôt : `npx supabase functions download <NOM> --project-ref <REF>`. Vérifier que le dossier contient `index.ts` et, pour les fonctions marquées ◆, leurs autres fichiers.

## 1. La commande
`npx supabase functions deploy <NOM> --project-ref <REF> --use-api`, plus `--no-verify-jwt` **si et seulement si** la liste montre `verify_jwt = false`. Sans ce drapeau, la commande met `true`.
**Ne pas utiliser** `scripts/v10/balayage/rz-fonction-deployer.mjs` pour les ◆ : il n'envoie que `index.ts`, la fonction ne démarrerait plus.

## 2. L'ordre, du plus calme au plus sensible

| N° | Fonction | `verify_jwt`, ce que dit le dépôt | OPTIONS depuis l'app | OPTIONS d'une autre origine |
|---|---|---|---|---|
| 1 | `ks-schaetz-waechter` ◆ | rien d'écrit | 405 | 405 |
| 2 | `tagesbericht-anhang-loeschen` ◆ | commande sans drapeau, donc `true` | 405 | 405 |
| 3 | `netz-vorschlaege` ◆ | commande sans drapeau, donc `true` | 405 | 405 |
| 4 | `kartenlink` ◆ | rien d'écrit | 200 | 403 |
| 5 | `assistent-ki` | rien d'écrit | 200 | 403 |
| 6 | `konfig` | `true` (test, 26.10. ; production demandée pareille) | 200 | 403 |
| 7 | `backfill` | `true` (test, 26.10. ; production demandée pareille) | 200 | 403 |
| 8 | `admin-accounts` ◆ | `false` le 04.11., passage à `true` décidé le 05.11. : à lire | 200 | 403 |
| 9 | `notify` | rien d'écrit | 200 | 403 |
| 10 | `push-dispatch` | **`false`, obligatoire** | 405 | 405 |
| 11 | `lexoffice-tankbeleg` ◆ | **`false`, obligatoire** | 204 (405 si la clé `kraftstoff:lexoffice_streng_1208` est éteinte) | **403** (avant : 204) ; 405 si éteinte |
| 12 | `ln-mail` ◆ | **`false`, obligatoire** | 200 | 403 |

« Obligatoire » : la base appelle ces trois-là sans jeton de personne. Avec `true`, plus de push, plus de passage Lexoffice, plus d'envoi de LN. Si la liste montre autre chose que `false` pour elles, s'arrêter et me le dire.

## 3. Le contrôle après chacune
OPTIONS n'ouvre aucun compte, n'envoie rien et n'écrit rien. Pour `lexoffice-tankbeleg` seulement, il lit l'interrupteur dans la base.
```
U=https://<REF>.supabase.co/functions/v1/<NOM>
curl -s -o /dev/null -w '%{http_code}\n' -X OPTIONS "$U" -H 'Origin: https://josan-cockpit.de'
curl -s -o /dev/null -w '%{http_code}\n' -X OPTIONS "$U" -H 'Origin: https://fremd.example'
```
- Les deux chiffres du tableau : la fonction démarre et répond.
- **503 ou 500 : elle ne démarre pas.** Revenir tout de suite (point 4).
- Relire la liste : `version` a augmenté, `verify_jwt` est **la même qu'avant**. OPTIONS ne prouve pas la nouvelle version, sauf pour `lexoffice-tankbeleg` ; c'est le numéro qui la prouve.

Ensuite, sans rien lancer à la main :
- après 9 et 10 : la prochaine notification normale arrive ; `push_uhr` note un passage bon ;
- après 11 : regarder le passage automatique suivant dans le journal. **Ne pas l'appeler soi-même en POST** ;
- après 12 : ouvrir LN-Versand et lire l'état (`lage`, lecture seule). **Ne pas toucher** « Testmail », « Jetzt versenden » ni « Erneut senden ».

`ln-mail` : déployer quand aucun envoi n'est « läuft » (`select count(*) from public.ln_mail_versand where status = 'laeuft'` = 0) et pas dans l'heure d'un Termin.

## 4. Revenir
- **Une fonction** : déployer le dossier gardé au point 0.4, avec la même option. Contrôle du point 3 ; seule différence, `lexoffice-tankbeleg` redonne 204 à toute origine.
- **La migration** : seulement après le retour de `ln-mail`, `backfill` et `lexoffice-tankbeleg`. Fichier `supabase/rollback/20261224005000_edge_grenzen_1224_inverse.sql`. La laisser posée ne gêne pas les anciennes fonctions.
- Les fonctions ne dépendent pas les unes des autres : on peut revenir sur une seule.

## 5. L'app
Elle marche avec les anciennes et les nouvelles fonctions. Son ordre est libre.

**Pas vérifié** : ces commandes n'ont été jouées sur aucun monde ; les réponses du tableau sont celles du code, jouées au banc (`ln-mail` : lue dans le code).
