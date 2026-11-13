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
