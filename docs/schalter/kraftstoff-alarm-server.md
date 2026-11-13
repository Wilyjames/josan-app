# Interrupteur · La cloche du dépassement carburant est posée par le serveur · `read_from["kraftstoff:alarm_server"]`

> M1.ba-01, 12.11.2026, d'après la branche `a/t40-1112` @57e4800829 (T40, A.t40).
> Migration `20261112402140_t40_ks_schaetzung_glocke_server.sql` : une seule fonction, aucune table, aucun cron, aucun droit retiré, aucun DELETE.
> **Qui allume** : le coordinateur (M2), sur preuve, **staging d'abord, puis prod**. Le montage (migration, code) est fait par le train (M2.chef-train-a). **Ce document ne bascule rien.**

## 1. La faute
La cloche du dépassement de la Wochenschätzung (carburant) n'était posée que par l'écran (`VerbrauchWoche.jsx`, `useEffect` de `VerbrauchAlarm`). Si personne n'ouvrait l'écran, il n'y avait pas d'alerte. Et chaque écran ouvert pouvait la poser.

## 2. Valeur
| `app_config.read_from ->> 'kraftstoff:alarm_server'` | Effet |
|---|---|
| absente / toute valeur ≠ `"an"` | **AUS** : la fonction rend `{"aus":true}` et n'écrit rien. L'écran pose la cloche comme aujourd'hui. |
| `"an"` | **AN** : `public.ks_schaetz_glocken_fuehren(p jsonb)` prend la sortie **exacte** de `verbrauchAlarmGlocken` (`verbrauchSchaetzung.js#wochenVerbrauch`) et pose la cloche **une fois par dépassement**. Une cloche vivante n'est jamais réécrite. Une cloche qui n'est plus dans le soll est retirée dans le préfixe de la semaine, sans DELETE. service_role seul. |

La règle du dépassement n'est **pas** recopiée en SQL : elle lit environ neuf modules (plan, Durchführung, Bestätigung, Unterkunft, Fuhrpark, matrice, `state:fuelreq`…). Il y a une seule source et aucun second calcul.

## 3. Où
- La fonction de la migration seule.
- **Pas de cron** : l'exécutant serveur qui fait tourner le même JS (edge `ks-schaetz-waechter` + pg_cron) est hors du périmètre. Demande à A.chef-lib : 20261112T080759Z-A_t40-A_chef-lib-w8xl.
- FAUTE routée : `VerbrauchWoche.jsx:236` doit se taire quand le serveur mène (propriétaire kraftstoff).

## 4. Allumer et revenir
1. Poser la migration, en staging puis en prod.
2. Poser l'exécutant serveur (edge + cron), hors de cette fiche.
3. Faire taire l'écran (FAUTE ci-dessus), sinon deux sources posent la cloche.
4. Allumer :
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kraftstoff:alarm_server":"an"}' where key = 'read_from';   -- AN
update public.app_config set value = value - 'kraftstoff:alarm_server' where key = 'read_from';                                -- retour AUS
```

**Retour AUS** : la fonction rend `{"aus":true}`. Les cloches déjà posées restent, et l'écran reprend la main.

**Ne pas allumer** avant l'exécutant serveur : sans lui, rien n'appelle la fonction, et allumer n'a aucun effet.

## 5. Bancs
- `npx vitest run src/__tests__/t40/ks-schaetz-glocke-server-pglite.test.js` : **7/7** (rejoué le 12.11 sous le piège, N=0).
- Sans la migration (`T40_OHNE=1`) : 6 rouges, et 1 vert (la fixture JS).
- Mutants (rapport T40) :
  - « une fois » forcé à `where true` : ② rouge ;
  - AUS forcé à `or true` : ③ et ④ rouges.
- Preuve par profil : non. La fonction est réservée à service_role.

## 6. L'exécutant serveur : edge `ks-schaetz-waechter` (T40 étape 5, M3.t40e5, 13.11.2026)
> **Clé inchangée : `read_from["kraftstoff:alarm_server"]`, AUS par défaut.** Sous AUS, rien ne change : l'edge lit la carte, rend `{"aus":true}` et ne lit rien d'autre.
> **Déploiement : M4 seulement, staging d'abord. Jamais par le lot.** Rien n'est déployé.

| Fichier | Rôle |
|---|---|
| `supabase/functions/ks-schaetz-waechter/kern.js` | Noyau JS pur, sans import, partagé par l'edge et le banc. Lit `read_from` d'abord. Sous AN : sources → `schaetzLauf.js` → rpc `ks_schaetz_glocken_fuehren`. |
| `supabase/functions/ks-schaetz-waechter/kvQuelle.js` | Lit une clé KV comme l'app : porte `kv_tabellen_lesen` si `read_from["kvs:<d>"]` vaut dual/tables (même `leseModusFuer`), sinon app_state. Sources prêtes : unterkunft, distanz/matrix. |
| `supabase/functions/ks-schaetz-waechter/index.ts` | Deno. POST seulement, clé service seulement (sinon 401). Pas d'horloge ni de HMAC : c'est l'étape 6. |

**État au 13.11** : seule la porte est écrite. Les **sources ne sont pas branchées** (BLOQUÉ, bus …b1pw), car 5 normaliseurs sur 8 sont enfermés dans des fichiers qui tirent le navigateur. Sous AN, l'edge rend `{"aus":false,"bereit":false}` et **n'écrit rien**.

**Ordre pour allumer (inchangé, complété)** : migration 402140 posée → sources branchées + banc d'égalité vert → étape 6 (pg_cron + HMAC, migration réservée 20261113431430, OUI M4) → déploiement par M4 (staging, puis prod) → FAUTE VerbrauchWoche.jsx:236 → AN au staging, puis en prod.

**Différence déclarée** : sans compte (clé service), la porte `kv_tabellen_lesen` refuse la clé (`verweigert`, mesuré sur PGlite). L'edge relit alors app_state, qui reste l'écrivain.

**Bancs** : `ks-schaetz-waechter-kv-gleich-pglite.test.js` 9/9 (l'edge et les vrais repositories, même monde, 5 mondes × 5 cartes). Et `src/__tests__/t40/ks-schaetz-waechter-tor-pglite.test.js`, 6/6 sous le piège, 0 sortie.
- ① même interrupteur que l'app (12 cartes, illisible compris) ;
- ② AUS = une seule lecture ;
- ③ AN sans sources = rien d'écrit ;
- ④ source manquante = rien d'écrit ;
- ⑤ lot remis = lot de l'écran, 1 cloche, deux passages = 1.

Mutants : AN « ≠ aus » → ① et ② rouges ; « bereit » ignoré → ④ rouge.
