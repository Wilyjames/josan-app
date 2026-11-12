# Interrupteur · `read_from["chat:nach_abschluss"]` — le fil d'une Baustelle terminée s'écrit encore N jours (T11)

> M1.ba-12, 12.11.2026, branche `m1/ba-12-t11-1112`. Concept `coord/bus-1111:travail/concepts/T11.md` (validé par le propriétaire).
> Migration `supabase/migrations/<numéro donné par A>_t11_chat_nach_abschluss.sql`. **Standard AUS. Ce document ne bascule rien.** Seul A bascule, staging d'abord.

## Clés
- `app_config.read_from["chat:nach_abschluss"]` : `"ein"` = EIN ; absente ou toute autre valeur = AUS.
- `app_config.read_from["chat:nach_abschluss_tage"]` = N : un entier de 0 à 365. Absente ou fausse, N = 30.

Le client (`src/modules/chat/nachAbschluss.js`) et le serveur (`chat_nach_abschluss_garde`) lisent les mêmes deux valeurs.

## Le jour de fin J
J se lit dans l'id du fil, comme `konvArchiviert` (`src/modules/chat/logic.js`) :
- fil de Schicht `s_<semaine>_b<n>_t<j>` : le jour de la Schicht ;
- fil de Baustelle `b_<semaine>_b<n>` : le dimanche de la semaine ;
- fil privé `d_<base>_…` : J de sa base.

On écrit jusqu'à J + N inclus, puis le fil passe en lecture seule. Pour N = 30 : J+29 et J+30 écrivent, J+31 est refusé.

## AUS (défaut) = l'app d'aujourd'hui
- Le fil terminé est en lecture seule dès la fin : « Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen). »
- Serveur : la fonction rend `new` sans rien juger. En KV, le serveur d'aujourd'hui ne juge pas la date ; seul le client refuse.

## EIN
- **Écran** (Team, `TeamFil.jsx`) : la saisie revient dans un fil terminé, sous le bandeau « Baustelle abgeschlossen – noch X Tage ».
  La porte d'envoi (`fassadeSenden`) laisse passer jusqu'à J + N.
- **Serveur** (`trg_15c_chat_nach_abschluss`, sessions Mitarbeiter, clés `chat:konv:*` et `demo:chat:konv:*`) : après J + N, un message NEUF est refusé (42501).
  Ne sont pas jugés : les quittances de lecture (`gelesenVon`), le reste du fil et les écritures de la Disposition.

## Qui perd / gagne quoi
- **Gagne (EIN)** : tout compte Mitarbeiter peut écrire N jours de plus dans le fil d'une Baustelle terminée.
- **Perd (EIN), au serveur seulement** : un appel direct qui contourne l'écran ne peut plus poser de message dans un fil fermé depuis plus de N jours.
  Aucun geste de l'écran ne le faisait (le client refusait déjà dès la fin).
- La Disposition n'est pas touchée.

## Bancs
- `src/__tests__/t11-1112/t11-chat-nach-abschluss-pglite.test.js` (serveur, PGlite, RLS) :
  ① sans la migration, J+31 passe (la faute) ; ② AUS, pareil ; ③ EIN : J+29 écrit, J+31 refusé côté serveur, délai réglable,
  la quittance de lecture et la Disposition passent ; ④ migration rejouable, ROLLBACK.
- `src/modules/chat/__tests__/t11-nach-abschluss.test.jsx` (client et écran) : J lu comme `konvArchiviert`, AUS, J+29/J+30/J+31, réglage, bandeau, TeamFil AUS/EIN.

## Registre des déclencheurs
`trg_15c_chat_nach_abschluss` ajoute **+1 déclencheur** sur app_state. C'est un acte de registre au banc
`src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js` ⑤, tenu par A.chef-train. L'acte est COMBINÉ avec T08 et T02 ; il est demandé par M1.

## Basculer (A seul, staging d'abord)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"chat:nach_abschluss":"ein"}'::jsonb where key = 'read_from';
-- facultatif : un autre délai que 30 jours
update public.app_config set value = value || '{"chat:nach_abschluss_tage":"30"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'chat:nach_abschluss' where key = 'read_from';
```
