# push-dispatch — fan-out Web Push VAPID (PLAN-V2 §5, P2)

Lit les `notifications` avec `push_gesendet_am IS NULL`, envoie un Web Push
à chaque `push_subscription` du destinataire, purge les endpoints morts
(404/410) et marque `push_gesendet_am`. Idempotent et sans état : peut être
appelée toutes les minutes sans risque de doublon (le marquage se fait par
batch après envoi).

Payload envoyé (aligné sur `public/sw.js` et `src/modules/notifications/push.js`) :

```json
{ "titel": "…", "text": "…", "url": "/?notif=<id>", "id": "<uuid>", "prioritaet": "wichtig", "tag": "josan-<uuid>" }
```

## 1. Générer les clés VAPID (une seule fois)

```bash
npx web-push generate-vapid-keys
# => Public Key:  BPz…   (base64url, 87 caractères)
# => Private Key: kX…    (base64url, 43 caractères)
```

La clé **publique** est aussi celle du front (`VITE_VAPID_PUBLIC_KEY`).
La clé **privée** ne quitte jamais le serveur. Ne PAS régénérer ensuite :
toutes les subscriptions existantes deviendraient invalides.

## 2. Poser les secrets

```bash
# Secrets de l'Edge Function (staging puis prod) :
supabase secrets set \
  VAPID_PUBLIC_KEY="BPz…" \
  VAPID_PRIVATE_KEY="kX…" \
  VAPID_SUBJECT="mailto:info@josan-bahnbetrieb.de" \
  PUSH_DISPATCH_SECRET="$(openssl rand -hex 32)"
```

Côté app (`.env` local, cuit au `npm run build`) :

```
VITE_VAPID_PUBLIC_KEY = BPz…   (la même clé publique)
```

## 3. Déployer

```bash
supabase functions deploy push-dispatch --no-verify-jwt
```

`--no-verify-jwt` est nécessaire : le job pg_cron s'authentifie par le header
`x-push-secret` (comparé à `PUSH_DISPATCH_SECRET`), pas par un JWT — les clés
API `sb_secret_…` du projet ne sont pas des JWT.

Test manuel :

```bash
curl -X POST "https://<project-ref>.supabase.co/functions/v1/push-dispatch" \
  -H "x-push-secret: <PUSH_DISPATCH_SECRET>" -H "Content-Type: application/json" -d '{}'
# => {"ok":true,"notifications":N,"gesendet":N,"fehler":0,"geloescht":0}
```

## 4. Planifier via pg_cron + pg_net (PLAN-V2 §5)

Le secret est stocké dans Vault (jamais en clair dans le SQL du job) :

```sql
-- Une fois : extensions + secret dans Vault.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select vault.create_secret('<PUSH_DISPATCH_SECRET>', 'push_dispatch_secret');

-- Toutes les minutes : fan-out push (le batch est vide la plupart du temps → no-op).
select cron.schedule(
  'push-dispatch',
  '* * * * *',
  $$
  select net.http_post(
    url     := 'https://<project-ref>.supabase.co/functions/v1/push-dispatch',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-push-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'push_dispatch_secret')
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
```

Surveillance : `select * from cron.job_run_details order by start_time desc limit 20;`
Désactiver : `select cron.unschedule('push-dispatch');`

## 5. Chaîne complète (rappel)

1. Trigger/RPC serveur → `benachrichtige_*()` → ligne `notifications`
   (`push_gesendet_am` null).
2. pg_cron (≤ 1 min) → cette fonction → Web Push chiffré vers les endpoints
   du destinataire (`push_subscriptions`, opt-in depuis le profil MA).
3. `public/sw.js` handler `push` → notification système (titre, corps, badge) ;
   `notificationclick` → focus/ouvre la deep-link `data.url`.
4. Les notifications sans subscription sont quand même marquées (elles restent
   visibles dans la cloche in-app — le push n'est qu'un canal additionnel).

## Dépannage

- `401 Nicht autorisiert` : header `x-push-secret` absent/différent de
  `PUSH_DISPATCH_SECRET`.
- `VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY fehlen` : secrets non posés.
- Poussé mais rien ne s'affiche : la subscription du navigateur date d'une
  autre clé VAPID (désactiver puis réactiver dans le profil), ou iOS sans
  installation écran d'accueil (le push iOS exige la PWA installée, §4.5).
- Beaucoup de `geloescht` : normal après un changement de clés — les
  subscriptions mortes se purgent toutes seules.
