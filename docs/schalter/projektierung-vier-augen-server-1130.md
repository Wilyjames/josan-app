# Interrupteur `projektierung:vier_augen_server_1130` — les quatre yeux de la Projektierung au serveur

Nuit du 30.11.2026, lot L3 (circuit C19-PRJG), branche `m3/lot-l3`.

- Où : `app_config.read_from["projektierung:vier_augen_server_1130"]`. `"an"` = allumé ; absente ou autre valeur : AUS.
- Serveur seul : migration `20261130120000_projektierung_vier_augen_server.sql` (fonction `projektierung_vier_augen_trg`, déclencheur `trg_18p_projektierung_vier_augen`, BEFORE sur `app_state`, clés `projektierung:dossier:*` et `demo:projektierung:dossier:*`). Aucun client changé, aucun droit changé.

## Le défaut
La règle du Vordruck 132.0118V10 (« la personne qui planifie ne fait pas la Planprüfung ») et le figement du calcul contrôlé ne sont jugés que dans le navigateur (`src/modules/projektierung/dossier.js`, `pruefungAbschliessen`, `planende`, `geoeffnet`). Le serveur ne juge que le droit d'écrire la clé (`schreiben.plan`). Une écriture directe ou un client périmé pouvait poser « geprueft » par celui qui a planifié, ou réécrire un plan déjà contrôlé sans ouvrir de nouvelle version. L'identité dans le dossier (`planer.id`, `pruefer.id`) est un nom fourni par le client : le serveur ne peut pas s'y fier.

## AUS (défaut, livré ainsi)
La fonction rend la ligne telle quelle dès la lecture de la clé : comportement d'aujourd'hui.

## AN
- Le serveur tient dans l'enveloppe du dossier la liste `planKonten` (identifiants de compte `auth.uid()`, jamais un nom). Le client ne l'écrit pas : le serveur reprend l'ancienne liste. Il y ajoute le compte qui écrit lors d'une création, d'une écriture qui laisse le dossier en `entwurf` (sauf le renvoi du Prüfer `zur_pruefung → entwurf` à version égale) et de la remise `entwurf → zur_pruefung`.
- `geprueft` n'est accepté que depuis `zur_pruefung`, et seulement par un compte absent de `planKonten`. Le contrôle vide la liste (nouveau cycle).
- `exportiert` n'est accepté que depuis `geprueft` ou `exportiert`. Un dossier ne naît pas contrôlé.
- Entre `geprueft` et `exportiert`, `gepruefterPlan`, `pruefer`, `version`, `modell` et `korrekturen` ne changent pas. Quitter `geprueft`/`exportiert` exige une version plus grande (`geoeffnet`, `neueVersion`).
- Refus : errcode 42501, message préfixé `projektierung_vier_augen:`. Le service (`service_role`) et la session sans jeton ne sont pas jugés ; le retrait (valeur `null`) passe.

Limite connue : un dossier déjà en `zur_pruefung` au moment de l'allumage n'a pas encore de liste. Son premier contrôle n'est donc jugé que par le client. Mesuré en prod (lecture seule, 30.11) : 8 dossiers, tous en `entwurf`, donc aucun n'est concerné aujourd'hui.

## Banc
`src/__tests__/nuit-1130-l3/c19-projektierung-vier-augen-pglite.test.js` : rouge sur la base (8/11, sans la migration), vert avec (11/11).

## Retour arrière
Retirer la valeur : `update public.app_config set value = value - 'projektierung:vier_augen_server_1130' where key = 'read_from';`. Le déclencheur part par `supabase/rollback/20261130120000_projektierung_vier_augen_server_inverse.sql`. La pose et l'allumage reviennent à M3, staging d'abord.
