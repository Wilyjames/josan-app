# Interrupteur `rechte_rt_sitzung` : le canal temps réel des droits seulement avec une session

M2.reste-partiel, 12.11.2026. Branche `m2/rechte-rt-session-1112`. Origine : `RAPPORT-m2-realtime-anon-1112.md` (`m2/realtime-anon-1112` @6cfd9abbfb).
**Position par défaut : AUS.** Seul A bascule, après la preuve.

## Le défaut
`starteRechte` (`src/lib/rechte.js`) est appelé au chargement de chaque page (`src/supabase.js`, bloc « W4 · 27.10.2026 »).
Il ouvre tout de suite le canal temps réel `rechte_rt` (postgres_changes sur `public.role_permissions`), **avant toute connexion**.
Chaque page anonyme (écran de connexion, robot, aperçu de lien) ouvre donc un websocket et le garde ouvert.
Les journaux de prod en comptent environ 4 000, ouverts par HeadlessChrome sans session, du 10.11 au 12.11.
Le client anonyme n'y reçoit rien (`anon` n'a aucun GRANT sur `role_permissions`), mais le socket et l'abonnement existent.
La LECTURE des droits, elle, attend déjà une session (27.10, L-REFUS 11.11).

## Ce que fait l'interrupteur (client seul, aucune migration)
| Position | Avant la connexion | À la connexion | Connecté | À la déconnexion |
|---|---|---|---|---|
| AUS (défaut, aujourd'hui) | `rechte_rt` ouvert | — | même canal | le canal reste ouvert |
| AN | **aucun canal, aucun websocket** | `rechte_rt` s'ouvre (un seul, même après un rafraîchissement du jeton) | **le même canal qu'aujourd'hui** : un changement des droits relit la table | le canal est retiré (`removeChannel`) |

Code : `src/lib/rechte.js` (`RT_SITZUNG`, `rechteRtSitzungSetzen`, `kanalAuf`, `kanalZu` dans `starteRechte`).

## Qui reçoit moins
Personne. Une session connectée garde le même canal. Une page sans session n'y recevait déjà rien.
Seul effet visible : rien. Les droits sont relus à la connexion, comme aujourd'hui.

## Comptage (LECTURE SEULE, pour A, avant puis après la bascule)
```sql
begin read only;
-- abonnements postgres_changes à role_permissions, par rôle du jeton (anon = pages sans session)
select claims_role::text as rolle, count(*) as abos
  from realtime.subscription
 where entity = 'public.role_permissions'::regclass
 group by 1 order by 1;
rollback;
```
Attendu : AUS, des lignes `anon`. AN, après le déploiement et le rechargement des onglets ouverts, **0 ligne `anon`**. Les lignes `authenticated` restent du même ordre.
`realtime.subscription` appartient à Supabase : si la requête est refusée, la preuve est le nombre de websockets anonymes dans les journaux Realtime.

## Bascule et retour
Variable de build `VITE_RECHTE_RT_SITZUNG=an`, puis redéployer (staging d'abord, puis prod sur GO).
**Retour** : supprimer la variable (ou mettre `aus`) et redéployer.
Dans un banc : `rechteRtSitzungSetzen(true|false)`.
Ce réglage ne peut pas passer par `app_config.read_from` : `app_config` ne se lit qu'avec une session (`src/data/backendFlag.js`), or la question se pose justement avant la connexion.

## Bancs
- `src/__tests__/m2-rechte-rt-1112/rechte-rt-sitzung.test.js` : rouge 6/7 avant, vert 7/7 après, témoin AUS vert avant et après.
- `src/__tests__/m2-rechte-rt-1112/rechte-rt-echte-bibliothek.test.js` (13.11, M2.s-droits37) : AN avec la VRAIE bibliothèque `@supabase/realtime-js` (seuls l'auth et la table sont des doubles, socket local refusé, aucun réseau) : re-connexion PENDANT `removeChannel` → un seul canal `rechte_rt`, neuf, abonné à `role_permissions`, aucune erreur ; 3/3. Ce n'est pas un banc navigateur : la vraie poignée de main avec le serveur Realtime n'est pas jouée en local (déclaré).
- Voisins, 37/37 avant et après :
  - `l-refus-rechte` ;
  - `pr-ma-l-05-rechte-ma-eigene` ;
  - `rechte-w3` ;
  - `rechte-live` ;
  - `rechte-laden-seitenweise` ;
  - `r34-rechte-einmal-beim-start` ;
  - `n342-der-abgewiesene-kanal`.
