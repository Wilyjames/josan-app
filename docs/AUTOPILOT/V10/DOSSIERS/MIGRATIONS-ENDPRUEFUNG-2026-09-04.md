# MIGRATIONS-ENDPRÜFUNG — PASSAGE 1, MESURES 1 ET 2 (04.09.2026)

> **Ce dossier N'EST PAS un verdict SEC.** Le Wortlaut 183 demande DEUX
> passages complets sans écart neuf, et CINQ mesures par migration. Ce
> passage-ci joue les mesures **1 (APPLIQUÉE)** et **2 (EFFECTIVE)** —
> la base, rien que la base. Les mesures 3 (à l'écran), 4 (la console
> comparée) et 5 (le réseau) restent entières et se jouent après le
> dernier déploiement, par une autre ronde. `KAMPAGNE-STAND.json` n'est
> PAS touché.

| | |
|---|---|
| Date | 04.09.2026, 20 h 30 → 21 h (heure de la machine) |
| Branche / commit | `v2-socle` / `a8e1024` (lu au fichier `.git/HEAD`, jamais par la commande `git`) |
| Migrations au dépôt | **58** (`supabase/migrations/*.sql`) |
| Migrations en base | **58** (`supabase_migrations.schema_migrations`) |
| Instrument | jeton du coffre DPAPI + API de management Supabase, **en lecture seule** — le même canal que `scripts/v10/balayage/migrations-wache.mjs`. Aucun INSERT/UPDATE/DELETE/DDL n'a été émis. Aucun secret n'a été lu ni imprimé par la main de la ronde. |
| Empreinte des droits | `ada345c6bf65…` (inchangée entre le tour de 18 h 39 et celui de 06 h 47) |

---

## 1. LES VERDICTS DES OUTILS DE LA MAISON

| outil | verdict |
|---|---|
| `scripts/v10/balayage/migrations-wache.mjs` | **vert**, joué deux fois (06:47 UTC puis 18:39 UTC) : « 58 migrations appliquées, empreinte des droits stable (`ada345c6bf65…`) », exit 0, 0 fichier hors convention, 552 GRANTs / 74 RLS / 128 policies. |
| `scripts/db-test.mjs` (PGlite, double application) | **687 assertions — 686 vertes, 1 en échec.** L'unique échec est un COMPTE PÉRIMÉ, pas un invariant de base : ligne 2644, `if (alle.length === 57)` — le dépôt en porte 58 depuis `20260904120000` (r7). Tout le reste, y compris la double application de Q13/Q15/#26, est vert. |
| `scripts/v10/balayage/filet-not-null.mjs` | 62 tables lues, 2 sans filet (`leistungsnachweise`, `planungs_faelle`). **Comparé au FAIT : 0 écart** — chaque colonne promise `not null` sans default l'est en base, aucune table promise ne manque. |

---

## 2. MESURE 1 — APPLIQUÉE ?

**58 / 58.** Chaque version du dépôt figure dans
`supabase_migrations.schema_migrations` ; la base ne porte aucune version
inconnue du dépôt ; 58 versions distinctes, aucune en double, de
`20260717000000` à `20260904120000`. Le tableau du § 4 porte la colonne
« appliquée » : elle vaut `oui` sur les 58 lignes, sans exception.

---

## 3. MESURE 2 — EFFECTIVE ? CE QUE LA MESURE A TROUVÉ

La comparaison a été faite objet par objet : enums et leurs valeurs,
tables, colonnes (type, `not null`, default), contraintes, index,
triggers, fonctions (arguments, `security definer`, `search_path`),
GRANTs par rôle, RLS, policies (`USING` **et** `WITH CHECK`, pas
seulement leur nom), droits d'exécution **effectifs**, et les lignes de
référence (`role_permissions`, `app_config`, `dokument_typen`,
`ln_ablehnungsgruende`, les clés d'`app_state`).

**Le socle tient.** 75 tables sur 75 sont sous RLS. Les 25 policies
`ALL` sont toutes gardées par `authorize(...)` ou `auth.uid()` — aucune
policy fantôme `qual=true` n'a survécu (n388 tient). Les 112 fonctions
`security definer` ont toutes un `search_path` figé. `anon` ne détient
**AUCUN** droit sur **AUCUNE** table ni colonne de `public` (0 sur les
4 verbes, 63 tables) : la révocation du 27.08 a tenu, entièrement. Les
259 lignes de `role_permissions` correspondent au caractère près à ce
que Q13, Q15, Q23, n403 et n403-suite annoncent.

**Les lignes de référence tiennent, une par une.** Les 229 tuples du
seed (`20260718990000`) sont TOUS en base ; le total de 259 lignes de
`role_permissions` est exactement l'union de toutes les migrations qui y
insèrent — aucune ligne en trop, aucune orpheline. Les 15 clés
d'`app_config` portent les valeurs du seed, `read_from` valant `"kv"`
sur ses 8 sous-clés (état voulu par p9n, dernière migration à y toucher).
`plan_spalten_rechte` porte 93 lignes = 5 rôles × 17 colonnes + les 8
lignes spéciales. `custom_access_token_hook` existe, `prosecdef=false`,
exécutable par `supabase_auth_admin` seul (`authenticated`=false,
`anon`=false — la SEULE fonction de `public` fermée à `authenticated`),
et la policy `auth_admin_liest_profile` qui le rend effectif est en
place. `ln_ablehnungsgruende` : 6 lignes sur 6.

Mais **trois familles d'écarts** traversent le dépôt, et elles ont une
racine commune : **le mot écrit dans la migration n'est pas le droit
mesuré dans la base** — la leçon n367, à trois étages qu'elle n'avait
pas encore nommés.

### FAMILLE A — « revoke … from public » ne retire rien à `authenticated`

Vingt-et-une migrations écrivent, en toutes lettres,
`revoke execute on function public.X(…) from public;` en expliquant que
« l'utilisateur ne forge pas d'événement / de notification / de ligne ».
**Mesuré : `authenticated` exécute 127 des 128 fonctions de `public`**
(la seule exception est `custom_access_token_hook`, la seule où le dépôt
ait nommé `authenticated` dans son `revoke`). La raison est mécanique et
vérifiée : `pg_default_acl` du schéma `public` porte, pour le rôle
`postgres`, `authenticated=X/postgres` — chaque fonction naît avec
l'EXECUTE d'`authenticated` déjà accordé, et `from public` ne le touche
pas. Le dépôt le savait pour `anon` (n366/n367, 27.08) ; il ne l'a
jamais traité pour `authenticated`.

Conséquence mesurée : **24 fonctions `security definer` volatiles**
(donc capables d'écrire), exécutables par tout compte connecté, sans
`authorize()`, sans `auth.uid()`, sans `jwt_rolle()` nulle part dans
leur corps :

`log_event`, `notification_upsert`, `benachrichtige_profil`,
`benachrichtige_mitarbeiter`, `benachrichtige_rolle`,
`zuweisung_antwort_anwenden`, `bestaetigung_erinnerung_setzen`,
`agg_ma_stunden_delta`, `agg_kraftstoff_delta`,
`agg_kosten_baustelle_delta`, `ln_schichten_haken`,
`ln_schichten_neu_berechnen`, `ln_baustellen_neu_berechnen`,
`ln_verantwortliche_melden`, `ln_anfordern`, `ln_sakra_profil`,
`ln_eskalation_rolle`, `mitarbeiter_planbar_setzen`,
`zuverlaessigkeit_neu`, `rechnung_vorschlag_generieren`,
`erinnerungen_verarbeiten`, `dokumente_ablauf_pruefen`,
`event_log_partitionen_vorbereiten`, `schicht_konversation_sichern`.

Elles sont toutes servies par PostgREST sous `/rest/v1/rpc/<nom>`.

### FAMILLE B — deux VUES écrivent dans `mitarbeiter` par-dessus la RLS

C'est l'écart le plus grave de la nuit, et il n'a rien à voir avec
`anon`.

`public.team_kontakte` et `public.mitarbeiter_bewertung` sont des vues
SIMPLES sur `public.mitarbeiter` — donc **auto-modifiables**
(`information_schema.views` : `is_updatable=YES`,
`is_insertable_into=YES`). Elles appartiennent à `postgres`, elles n'ont
PAS `security_invoker`, et **aucune table de la base n'a
`FORCE ROW LEVEL SECURITY`** (0 sur 75) : une écriture qui passe par la
vue s'exécute avec les droits du propriétaire, qui est aussi le
propriétaire de `mitarbeiter` — la RLS ne s'applique donc pas.

Le dépôt promet `grant select on public.team_kontakte to authenticated;`
(rls.sql l.336) et `grant select on public.mitarbeiter_bewertung to
authenticated;` (p5 l.676). **Mesuré : `authenticated` détient SELECT +
INSERT + UPDATE + DELETE + TRUNCATE + REFERENCES + TRIGGER sur les
quatre vues.** Aucune de ces vues ne porte `WITH CHECK OPTION`.

Chemin d'écriture qui en découle, à confirmer au réseau en mesure 5 :
`PATCH`/`DELETE` sur `/rest/v1/team_kontakte` écrit dans
`public.mitarbeiter` (65 lignes vivantes) — `name`, `tel`, `email`,
`funktionen`, `aktiv` — sans `authorize('mitarbeiter.write')` et sans
RLS ; `PATCH` sur `/rest/v1/mitarbeiter_bewertung` écrit
`zuverlaessigkeit` sans `bewertung.write`.

Les deux autres vues (`ma_dokumente_meta`,
`stats_rentabilitaet_baustelle`) portent les mêmes GRANTs mais ne sont
PAS auto-modifiables (`is_updatable=NO`) : l'écart y est réel mais sans
chemin d'écriture.

Pour les 35 TABLES où `authenticated` détient un droit d'écriture non
promis, la RLS ferme la porte (aucune policy INSERT/UPDATE/DELETE) :
l'écart y est cosmétique — le raisonnement du commentaire est faux, le
résultat de sécurité tient.

### FAMILLE C — la ceinture « default privileges » du 27.08 n'a pas tenu pour les nouvelles fonctions

`20260827140000` écrit
`alter default privileges in schema public revoke execute on functions
from public;` pour « protéger l'avenir ». **Mesuré : SIX fonctions
créées APRÈS le 27.08 portent `=X/postgres`, c'est-à-dire l'EXECUTE
accordé à PUBLIC — donc à `anon` :**

| fonction | née par | `security definer` | écrit ? | garde interne |
|---|---|---|---|---|
| `rolle_aus_drole(text,text)` | `20260828100000` | non | non | — (pure) |
| `profiles_rolle_setzen()` | `20260828100000` | non | trigger | non appelable en RPC |
| `app_state_ist_personal(text)` | `20260902140000` | non | non | — (booléen trivial) |
| `app_state_schreibbar(text)` | `20260902180000` | **oui** | non | `authorize()` → faux sans session |
| `kosten_zuordnung_manuell(text,text,text)` | `20260903092000` | **oui** | **oui** | `authorize('kosten.zuordnen')` |
| `kosten_zuordnung_zuruecksetzen(uuid,text)` | `20260904120000` | **oui** | **oui** | `authorize('kosten.zuordnen')` |

**Aucune n'est exploitable aujourd'hui** : `authorize()` lit
`jwt_rolle()`, nul sans session, donc faux pour `anon` — aucun euro ne
bouge. Mais la deuxième serrure (l'EXECUTE) est ouverte, et la doctrine
du 27.08 dit qu'elle ne doit jamais dépendre de la troisième seule.
`pg_default_acl` porte DEUX entrées pour les fonctions de `public` :
celle de `postgres` (sans PUBLIC, posée par n367) et une plus ancienne
de `supabase_admin` (qui accorde encore X à `anon`). **Laquelle des deux
a rendu PUBLIC aux six est à trancher par une mesure, pas par un
raisonnement** — c'est le seul point de ce dossier qui n'est pas prouvé.

---

## 4. LE TABLEAU DES 58 MIGRATIONS

`appl.` = mesure 1 (version en base) · `eff.` = mesure 2 · `éc.` = écarts

| # | version | objet principal | appl. | eff. | éc. |
|---|---|---|---|---|---|
| 1 | 20260717000000 | baseline de développement (no-op en prod) | oui | oui | 0 |
| 2 | 20260717000001 | 11 enums métier + `jwt_rolle()` | oui | oui | 0 |
| 3 | 20260717000002 | 14 tables du socle + `authorize()` | oui | oui | 1 |
| 4 | 20260717000003 | `event_log` partitionné + `log_event`/audit | oui | partielle | 4 |
| 5 | 20260717000004 | triggers version / verbuchung / presence | oui | partielle | 1 |
| 6 | 20260717000005 | RLS + policies + GRANTs sur 19 tables | oui | partielle | 1 |
| 7 | 20260717100000 | tables notifications / push / erinnerungen | oui | partielle | 4 |
| 8 | 20260717100001 | RPC bestätigen / ablehnen / pendeln | oui | partielle | 2 |
| 9 | 20260717100002 | chaînes de notifications + relances | oui | partielle | 1 |
| 10 | 20260717200000 | Fuhrpark + table `dateien` + RLS | oui | oui | 0 |
| 11 | 20260717200001 | tables Kraftstoff / `ma_konten` + RLS | oui | partielle | 1 |
| 12 | 20260717200002 | RPC Kraftstoff (anfrage / tankbeleg) | oui | oui | 0 |
| 13 | 20260717300000 | tables LN / Rechnungen + RLS + seed | oui | oui | 1 |
| 14 | 20260717300001 | RPC idempotents LN / Rechnung | oui | partielle | 2 |
| 15 | 20260717300002 | déclencheurs LN / import Rechnung | oui | oui | 1 |
| 16 | 20260717350000 | LN sur Leistungszeitraum (`ln_schichten`) | oui | partielle | 2 |
| 17 | 20260717360000 | LN / Rechnung / Tankbeleg multi-Baustelle | oui | partielle | 1 |
| 18 | 20260718400000 | documents, coûts, notation, todos, DSGVO | oui | partielle | 3 |
| 19 | 20260718500000 | chat par Schicht (v2) | oui | partielle | 1 |
| 20 | 20260718700000 | Statistik / rentabilité / Zuordnung | oui | partielle | 2 |
| 21 | 20260718990000 | seed de configuration (lignes de référence) | oui | oui | 0 |
| 22 | 20260718991000 | hook d'auth `custom_access_token_hook` | oui | oui | 0 |
| 23 | 20260719000000 | `profiles.droles` (multi-profils) | oui | oui | 0 |
| 24 | 20260724100000 | p9a — `ziel`/`quelle_id` + `notification_upsert` | oui | partielle | 2 |
| 25 | 20260724110000 | p9b — publication realtime (12 tables) | oui | oui | 0 |
| 26 | 20260724120000 | p9c — backfill `profiles.rolle` v1→v2 | oui | oui | 0 |
| 27 | 20260724130000 | p9d — 4 tables Fuhrpark + RLS + realtime | oui | oui | 0 |
| 28 | 20260724140000 | p9e — bascule lecture chat → tables | oui | annulée (p9n) | 0 |
| 29 | 20260724150000 | p9f — le hook JWT peut lire `profiles` | oui | oui | 0 |
| 30 | 20260724160000 | p9g — JWT multi-rôles (`user_roles`) | oui | partielle | 1 |
| 31 | 20260724170000 | p9h — droits colonne multi-rôles | oui | annulée (p9p) | 0 |
| 32 | 20260724180000 | p9i — `rolle` v2 automatique | oui | relayée (n389) | 0 |
| 33 | 20260724190000 | p9j — bascule planung + kraftstoff | oui | annulée (p9n) | 0 |
| 34 | 20260724200000 | p9k — `leistungsnachweise.v2kv` sidecar | oui | oui | 0 |
| 35 | 20260724210000 | p9l — responsabilité LN équipe / Sakra | oui | annulée (p9p) | 1 |
| 36 | 20260724220000 | p9m — garde-fou règle Sakra | oui | oui | 0 |
| 37 | 20260724230000 | p9n — rollback lecture → KV | oui | oui | 0 |
| 38 | 20260724240000 | p9o — vérification du rollback | oui | oui | 0 |
| 39 | 20260724250000 | p9p — restauration des fonctions | oui | oui | 0 |
| 40 | 20260806000000 | `app_state.version` (compare-and-swap) | oui | oui | 0 |
| 41 | 20260807000000 | RLS `app_state` + 3 policies | oui | oui | 0 |
| 42 | 20260809000000 | 3 valeurs d'enum `rolle` | oui | oui | 0 |
| 43 | 20260809000100 | rattrapage `drole` → `rolle` | oui | oui | 0 |
| 44 | 20260813120000 | `lohn.select` + serrure de la paie | oui | oui | 0 |
| 45 | 20260827120000 | n366 — révocation des GRANTs `anon` | oui | partielle | 1 |
| 46 | 20260827140000 | n367 — révocation de l'EXECUTE `anon` | oui | partielle | 1 |
| 47 | 20260828070000 | n370 — naissance de `state:lohnsaetze` | oui | oui | 0 |
| 48 | 20260828100000 | n389 — `rolle` suit `drole` (trigger) | oui | oui | 2 |
| 49 | 20260828110000 | n388 — dépôt de la policy fantôme | oui | oui | 0 |
| 50 | 20260828120000 | n370 geste 4 — nettoyage du blob | oui | oui | 0 |
| 51 | 20260902140000 | n403 — la Personalakte à part | oui | oui | 0 |
| 52 | 20260902180000 | n403 suite — droit d'écrire `state:verwaltung` | oui | oui | 1 |
| 53 | 20260902190000 | Q23 — l'Einsatzleitung lit la paie | oui | oui | 0 |
| 54 | 20260903031700 | `rolle_aus_drole` : les trois profils perdus | oui | oui | 0 |
| 55 | 20260903090000 | Q13 — les droits des trois profils | oui | oui | 0 |
| 56 | 20260903091000 | Q15 — `lohnsatz.select`, deux étages de paie | oui | oui | 0 |
| 57 | 20260903092000 | renvoi #26 — RPC Zuordnung en TEXTE | oui | oui | 1 |
| 58 | 20260904120000 | R7 — `kosten_zuordnung_zuruecksetzen` | oui | oui | 1 |

**Ce que les six plus jeunes ont prouvé, nommément** (elles OUVRENT un
droit, donc elles se mesurent par le côté négatif) :

- n403 : `state:personalakte` existe, porte 60 documents et 8 accès
  médicaux ; `state:verwaltung` ne porte plus AUCUN document sensible
  (0 `dateiId`/`fname`/`notiz`) et 0 `medizinischZugriffe`.
  `personal.select` = {administrator, geschaeftsfuehrung, verwaltung}.
- n403 suite : `verwaltung.write` = 7 rôles exactement (administrator,
  geschaeftsfuehrung, verwaltung, einsatzleiter, einsatzplaner,
  teamleiter, lohn) ; les policies `app_state_aendern` et
  `app_state_einfuegen` jugent bien par `app_state_schreibbar(key)`.
- Q23 : `lohn.select` gagne `einsatzleiter` ; `lohn.write` = les trois
  d'hier, aucun autre.
- Q15 : `lohnsatz.select` = {administrator, geschaeftsfuehrung, lohn} —
  `einsatzleiter` n'y est PAS ; le corps de `app_state_lesbar` en base
  est mot pour mot celui de Q15, avec `state:lohnsaetze` en PREMIÈRE
  branche du CASE.
- 20260903031700 : le corps de `rolle_aus_drole` en base porte les 15
  branches, dont les trois du 09.08 ; **0 profil sans `rolle`**, 0
  profil rattrapable.
- Q13 : `unterkunft` 3 lignes, `fahrgemeinschaft` 4, `projektmanager` 3
  — exactement celles du SQL, jamais une clé de paie.
- renvoi #26 et R7 : **une seule signature** pour chaque RPC (aucune
  surcharge dans tout `public` : 128 fonctions, 128 noms distincts).

---

## 5. LA LISTE DES ÉCARTS, PAR GRAVITÉ

**28 écarts nommés : 14 critiques, 7 majeurs, 7 mineurs ou
cosmétiques.** Aucun n'a reçu son numéro n<NNN> — ce dossier les
constate, la série les juge.

### CRITIQUES

| # | migration | objet | promesse | fait |
|---|---|---|---|---|
| C1 | 20260717000005 | vue `team_kontakte` | `grant select … to authenticated` seul | `authenticated` a SELECT+INSERT+UPDATE+DELETE+TRUNCATE ; vue auto-modifiable, propriétaire `postgres`, sans `security_invoker`, base `mitarbeiter` sans FORCE RLS → écriture directe dans `mitarbeiter` sans `authorize('mitarbeiter.write')` ni RLS |
| C2 | 20260718400000 | vue `mitarbeiter_bewertung` | `grant select … to authenticated` seul | idem C1 ; `zuverlaessigkeit` modifiable sans `bewertung.write` |
| C3 | 20260717000003 | `log_event(...)` | « l'EXECUTE est retiré aux clients : un utilisateur ne forge pas d'événement » | `authenticated` exécute ; `security definer`, aucune garde interne ; journal et clés d'idempotence forgeables |
| C4 | 20260717000004 | `agg_ma_stunden_delta(...)` | `revoke … from public` | `authenticated` exécute ; écrit `agg_ma_stunden` (minutes nettes) de n'importe quel Mitarbeiter |
| C5 | 20260717100000 | `benachrichtige_profil` / `_mitarbeiter` / `_rolle` | EXECUTE retiré au client | `authenticated` exécute les trois ; notification arbitraire (jusqu'à `prioritaet='kritisch'`) vers n'importe qui |
| C6 | 20260717100001 | `zuweisung_antwort_anwenden(...)` | `grant … to service_role` seul | `authenticated` exécute ; forge statut / `bestaetigte_version` / `ablehnungsgrund` de n'importe quelle Zuweisung |
| C7 | 20260724100000 | `notification_upsert(...)` | `revoke … from public ; grant … to service_role` | `authenticated` exécute ; contourne l'Edge Function `notify` |
| C8 | 20260724210000 | `ln_verantwortliche_melden(...)` | réservée au serveur | `authenticated` exécute ; notifie toute une équipe sur un LN arbitraire |
| C9 | 20260717350000 | `ln_schichten_haken(uuid,text)` | « helper interne, écrit par RPC uniquement » | `authenticated` exécute ; aucun `authorize()` ; un compte coche son propre LN comme accepté, hors circuit d'approbation |
| C10 | 20260717350000 | `ln_schichten_neu_berechnen(...)` | helper interne | `authenticated` exécute ; réécrit le lien `ln_schichten` d'un LN arbitraire |
| C11 | 20260717360000 | `ln_baustellen_neu_berechnen(...)` | helper interne | `authenticated` exécute ; réécrit le rattachement Baustelle d'un LN arbitraire |
| C12 | 20260717300001 | `ln_sakra_profil(uuid)` / `ln_eskalation_rolle()` | `revoke … from public` | `authenticated` exécute ; résout le `profile_id` d'un `mitarbeiter_id` arbitraire |
| C13 | 20260827120000 + 20260827140000 | « default privileges » censé protéger l'avenir | plus aucune fonction ouverte à `anon` | 6 fonctions nées après le 27.08 portent `=X` (PUBLIC → `anon`), dont 2 `security definer` qui écrivent — voir FAMILLE C. Non exploitable aujourd'hui (`authorize()` faux sans session), mais la serrure est ouverte |
| C14 | 20260718700000 | `agg_kosten_baustelle_delta(...)` | `service_role` seul ; « lecture via la vue rentabilité », aucun accès client | `authenticated` exécute ; aucun `authorize()`, **aucun audit** (le fichier le dit lui-même) — tout compte connecté fausse silencieusement lohn / kraftstoff / material / sonstige / erloes de n'importe quel chantier, n'importe quel jour, sans trace de l'auteur, et la rentabilité affichée à statistiker / GF / lohn / teamleiter suit |

### MAJEURS

| # | migration | objet | promesse | fait |
|---|---|---|---|---|
| M1 | 20260717000003 | `event_log_partition_anlegen` / `_vorbereiten` | réservées à `service_role` | `authenticated` exécute — DDL de partition à la demande |
| M2 | 20260717100002 | `bestaetigung_erinnerung_setzen(...)` | EXECUTE retiré au client | `authenticated` exécute ; crée / rouvre / fait taire une relance sur la Zuweisung d'un tiers |
| M3 | 20260717200001 | `agg_kraftstoff_delta(...)` | agrégat réservé au serveur | `authenticated` exécute ; corrompt `agg_kraftstoff` de n'importe quel jour |
| M4 | 20260724100000 | trigger `notification_update_schutz` | `ziel` et `quelle_id` figés pour le client | p9p a restauré le corps d'AVANT le 24.07, qui ne teste plus ces deux colonnes ; le titulaire réécrit son propre `ziel` / `quelle_id` (borné à ses lignes par la RLS) |
| M5 | 20260724160000 | `authorize()` + hook multi-rôles | un droit porté par UN des profils suffit | la version déployée est celle de p9p (mono-rôle, `jwt_rolle()` seul) ; `jwt_rollen()` et `rolle_v2()` existent et sont du CODE MORT — un compte multi-profils reste borné à son rôle principal |
| M6 | 20260724210000 | policy `leistungsnachweise_select` + `ln_einreichen` | `ln_zustaendig()` (les Sakra du Schicht, ou toute l'équipe s'il n'y en a pas) | version p9p déployée (`sakra_mitarbeiter_id = eigene_mitarbeiter_id()`) ; `ln_zustaendig()` / `ist_sakra_funktion()` existent mais ne sont appelées par AUCUN objet vivant → **régression fonctionnelle vivante** : une équipe sans Sakra ne voit ni ne dépose son LN ; une équipe à deux Sakra n'en reconnaît qu'un |
| M7 | 20260718400000 | `mitarbeiter_planbar_setzen(uuid)`, `zuverlaessigkeit_neu(uuid)`, `dokumente_ablauf_pruefen()` | `revoke … from public ; grant … to service_role` | `authenticated` exécute les trois, sans aucun `authorize()` : écriture réelle de `mitarbeiter.planbar` et de `mitarbeiter.zuverlaessigkeit` — la donnée DSGVO que ce même fichier prétend cacher — plus des notifications de masse et un scan complet, à la demande de n'importe quel compte |

### MINEURS ET COSMÉTIQUES

- **m1** — `20260717000002`, `20260717000003`, `20260717100000`,
  `20260717200000/200001`, `20260717300000` : les commentaires affirment
  « aucun GRANT d'écriture » ; `authenticated` détient pourtant
  INSERT/UPDATE/DELETE sur 35 tables par le défaut de la plateforme.
  **Sans conséquence** : aucune policy d'écriture n'existe pour ces
  tables, la RLS ferme. Le raisonnement est faux, le résultat tient.
- **m2** — `20260717100001` : `rpc_schicht_antwort` est exécutable par
  `authenticated` (contourne les trois wrappers, accepte un `p_status`
  libre dont `'offen'`), mais reste borné à la propre Zuweisung de
  l'appelant par son contrôle interne.
- **m3** — `20260717000003`, `20260717100002`, `20260718400000` : trois
  jobs `pg_cron` (`event-log-partitionen`, `erinnerungen-verarbeiten`,
  `dokumente-ablauf`) sont posés dans un bloc conditionnel qui dit
  « ACTIVÉ AU STAGING ». **`pg_cron` est ABSENT de la production** (5
  extensions : `pg_stat_statements`, `pgcrypto`, `plpgsql`,
  `supabase_vault`, `uuid-ossp`). Aucun des trois n'a jamais tourné. Les
  partitions d'`event_log` couvrent jusqu'à 2027-06 ; les relances de
  Bestätigung ne s'escaladent que si un écran les déclenche.
- **m4** — comptes périmés à un près, tous dus à `20260904120000` (r7) :
  `scripts/db-test.mjs` l.2644 (`=== 57`, **fait échouer le test**),
  l'en-tête de `scripts/v10/balayage/migrations-wache.mjs` (l.38, l.61),
  l'en-tête de `scripts/v10/balayage/filet-not-null.mjs` (l.39, l.51),
  et `MIGRATIONS-ENDPRUEFUNG.md` (« 57 après les trois décisions du
  03.09 »). Aucun n'affecte la base.
- **m6** — `20260718500000` : `schicht_konversation_sichern(uuid)` est
  promise à `service_role` seul, exécutable par `authenticated` ; portée
  réelle faible — `konversation_teilnehmer` et `nachrichten` restent
  gardées par `ist_teilnehmer()`.
- **m7** — `20260718400000` : `dokument_typen` est créée VIDE et reste à
  **0 ligne** en production. Aucune migration n'y insère de ligne de
  référence : ce n'est pas un écart SQL, mais le catalogue des types de
  documents n'existe pas côté base. (`ln_ablehnungsgruende`, lui, porte
  bien ses 6 lignes, posées par `20260717300000`.)
- **m5** — `20260806000000` : le compare-and-swap ne crée AUCUNE
  fonction (il pose la colonne `version bigint not null default 0`, le
  CAS est un motif côté client). La colonne est conforme.

### CE QUI N'EST PAS UN ÉCART, MAIS QUI DOIT ÊTRE JUGÉ

- **`teamleiter` porte `rechte.write`** (promis par
  `20260718990000_seed_config.sql` l.161, donc conforme). Or la policy
  `role_permissions_schreiben` est un `ALL` gardé par
  `authorize('rechte.write')` : un teamleiter peut réécrire
  `role_permissions` — et donc s'accorder `lohn.select`,
  `lohnsatz.select`, `personal.select` ou `verwaltung.write`. **Toutes
  les serrures de Q15, Q23, n370 et n403 sont ouvrables par cette clé.**
  C'est une décision de fond : elle appartient à le propriétaire.
- **5 tables sont sous RLS sans aucune policy** (`agg_kosten_baustelle`,
  `agg_kraftstoff`, `agg_ma_stunden`, `event_idempotenz`, `geo_cache`) :
  deny-by-default assumé, conforme.
- **0 table en `FORCE ROW LEVEL SECURITY`** : c'est ce qui rend les
  écarts C1/C2 exploitables, et ce qui fait que les 112 fonctions
  `security definer` voient tout. Conforme au dépôt, à juger.

---

## 6. CE QUI RESTE POUR LES MESURES 3, 4 ET 5

Rappel du n°177 : chaque ligne se prouve **des deux côtés** — ce qui
devait perdre a perdu, ce qui devait garder a gardé.

### D'ABORD : les six preuves réseau que les écarts ci-dessus commandent

Elles ne sont pas « une migration parmi d'autres » : ce sont les
mesures qui disent si un écart mesuré au catalogue est un trou réel.

1. `PATCH /rest/v1/team_kontakte?id=eq.<un collègue>` avec un JWT
   `mitarbeiter` ordinaire → doit être 403 ; C1 prédit 204.
2. `DELETE /rest/v1/team_kontakte?id=eq.<soi>` — même JWT → C1 prédit
   une suppression réelle dans `mitarbeiter`.
3. `POST /rest/v1/rpc/log_event` et `/rpc/agg_ma_stunden_delta` — JWT
   `mitarbeiter` → doivent être 401/42501 ; C3 et C4 prédisent 200.
4. `POST /rest/v1/rpc/benachrichtige_profil` visant un tiers → C5
   prédit une notification née.
5. `POST /rest/v1/rpc/ln_schichten_haken` avec le LN d'un tiers → C9
   prédit un LN coché hors circuit.
6. `POST /rest/v1/rpc/kosten_zuordnung_manuell` **sans session** (clé
   `anon`) → C13 prédit un 42501 « Keine Berechtigung », pas un 404 :
   la fonction est atteinte, la garde tient. À vérifier des deux côtés.

### Ensuite, migration par migration

| version | surface d'écran | doit GARDER | doit PERDRE |
|---|---|---|---|
| 20260717000000 | AuthGate | les comptes legacy se connectent | — |
| 20260717000001 | — (réseau) | `jwt_rolle()` rend le bon claim pour les 16 rôles | — |
| 20260717000002 | Planung, Baustellen, Mitarbeiter, Material | un rôle avec `*.write` écrit | un rôle sans `plan.write`/`mitarbeiter.write` : 0 ligne ou 403 ; `zuverlaessigkeit` invisible aux non-Dispo |
| 20260717000003 | Verlauf / historique | `verlauf.select` voit | les autres ne voient rien ; `rpc/log_event` refusé |
| 20260717000004 | planning (Schicht / Zuweisung) | la version s'incrémente à l'écran | un MA ne modifie ni `version`, ni `verbucht_*` |
| 20260717000005 | équipe / contacts | le MA lit ses collègues | le MA n'ÉCRIT pas `team_kontakte` (C1) |
| 20260717100000 | cloche / notifications | `gelesen_am`/`bestaetigt_am` modifiables | `titel`/`text` en PATCH → 403 |
| 20260717100001 | planning du MA | bestätigen / ablehnen / pendeln sur SES Zuweisungen ; `woche_bestaetigen` sur sa semaine | toute action sur la Zuweisung d'un collègue |
| 20260717100002 | Dispo | Einsatzleiter/-planer notifiés à chaque réponse MA | un non-Dispo ne déclenche pas `erinnerungen_verarbeiten` |
| 20260717200000 | Fuhrpark, mes documents | tout connecté lit `fahrzeuge` ; chacun voit ses `dateien` | écriture de `fahrzeuge` hors `fuhrpark.write` ; les `dateien` des autres hors `dateien.select` |
| 20260717200001 | Kraftstoff, mon compte | chaque MA lit SES anfragen/transaktionen/tankbelege/konten | ceux des autres hors `kraftstoff.select` ; aucun POST/PATCH direct |
| 20260717200002 | Kraftstoff | le MA dépose `anfrage_einreichen` / `tankbeleg_einreichen` | `anfrage_annehmen` / `_ablehnen` / `tankbeleg_pruefen` / `aufrechnung_freischalten` → 403 |
| 20260717300000 | listes LN / Rechnungen | le Sakra voit SES LN ; chefin/TL/statistiker en lecture | POST/PATCH direct REST sur `leistungsnachweise` |
| 20260717300001 | LN-Management | `ln_manager` accepte / rejette / assigne | un non-`ln.bearbeiten` sur `rpc/ln_pruefen` → 403 |
| 20260717300002 | planning + import Rechnung | le LN naît seul à la planification d'un Sakra | le Vorschlag n'apparaît qu'au `ln_manager` |
| 20260717350000 | Baustellenbox / Zeitraum | `ln_manager`/admin proposent et confirment | Sakra/MA → 403 sur `ln_zuordnung_*` ; `rpc/ln_schichten_haken` inatteignable (C9) |
| 20260717360000 | Tankbeleg / assignation | `ln_manager` voit la file « à assigner » | les autres profils ne la voient pas |
| 20260718400000 | Dokumente, Notation, Todos, Sonstige Anträge | verwaltung / GF / admin ouvrent les documents médicaux (accès journalisé) et l'export Art. 15 ; chacun voit SES todos et SES demandes ; GF / TL / admin surveillent | le MA ne voit ni la notation ni `zuverlaessigkeit` ; aucun profil n'atteint `rpc/mitarbeiter_planbar_setzen`, `rpc/zuverlaessigkeit_neu`, `rpc/dokumente_ablauf_pruefen` |
| 20260718500000 | chat | un membre du Schicht lit et écrit son fil | un non-membre ne lit AUCUN fil actif ; les fils archivés n'apparaissent qu'aux porteurs de `chat.archiv.select` — **jamais à unterkunft, fahrgemeinschaft ni projektmanager** (Q13 le confirme), et jamais en écriture |
| 20260718700000 | Statistik — rentabilité et Zuordnung | statistiker / admin acceptent, refusent, assignent, annulent | personne n'atteint `agg_kosten_baustelle` en direct ni `rpc/agg_kosten_baustelle_delta` (C14) |
| 20260718990000 | tous les écrans-métier | chaque écran montre EXACTEMENT la liste de rôles de sa permission | ni plus ni moins — en particulier les portes Lohn (Q23/Q15), Personalakte (n403) et les trois nouveaux profils (Q13) reposent sur ce même socle |
| 20260718991000 | connexion (session réelle) | chaque profil connecté porte son claim `user_role` | à rejouer AVEC session, pas au catalogue : un changement de profil actif sans reconnexion doit se refléter dans `authorize()` |
| 20260719000000 | sélecteur multi-profil (ProfilWahl) | le sélecteur bascule l'affichage | il ne bascule PAS le comportement RLS tant que M5 n'est pas réactivé — à confirmer comme voulu, pas comme bug |
| 20260724100000 | cloche | aucun front n'appelle `notification_upsert` en direct | un empfänger ne change pas son `ziel` de clic |
| 20260724110000 | — | (publication conforme, rien à jouer) | — |
| 20260724120000 | comptes | aucun écran ne lit un `profiles.rolle` périmé | — |
| 20260724130000 | Fuhrpark / MA | le MA lit son permis, ses protocoles, le postfach de son véhicule | écriture/suppression sur ces objets |
| 20260724140000 | chat | l'écran lit le KV (bascule annulée) | aucun code câblé sur « tables » |
| 20260724150000 | — | (hook interne, déjà mesuré) | — |
| 20260724160000 | choix de profil | un compte multi-profils garde son rôle PRINCIPAL | il perd le bénéfice du second profil (M5, régression connue) |
| 20260724170000 | planning (colonnes) | idem M5, tracé côté planning | — |
| 20260724180000 | admin-comptes | tout compte créé/modifié reçoit son `rolle` (par n389) | — |
| 20260724190000 | planning / kraftstoff | lecture du KV (bascule annulée) | aucune donnée « tables » obsolète |
| 20260724200000 | LN-Management | le canal `v2kv` s'affiche si la lecture bascule | — |
| 20260724210000 | LN d'une équipe SANS Sakra | **doit** voir et déposer son LN | **PRIORITÉ** : M6 est une régression vivante ; équipe à 2 Sakra : les deux doivent garder |
| 20260724220000 | — | garde-fou de build | — |
| 20260724230000 / 240000 | tous les écrans | tous lisent le KV | aucun cache client ni `localStorage` ne force « tables » |
| 20260724250000 | connexion / rôle | chaque profil a les droits de son rôle principal | — |
| 20260806000000 | tout écran écrivant `app_state` | envoie et vérifie `version` | aucun profil ne perd l'écriture à cause du CAS |
| 20260807000000 | AuthGate | le connecté lit/écrit hors paie | le non-connecté perd `app_state` |
| 20260809000000 | Unterkunft / Fahrgemeinschaft / Projektmanager | enregistrent leur rôle (plus de 400) | — |
| 20260809000100 | comptes d'avant le 09.08 | gardent leur `rolle` | — |
| 20260813120000 | paie | lohn / GF / admin / einsatzleiter lisent | teamleiter, statistiker et tous les autres : 0 ligne |
| 20260827120000 | tout écran anonyme | AuthGate parle encore à `/auth` et `/rest` | l'anonyme perd TOUTE table |
| 20260827140000 | — (réseau) | `authenticated` garde ses fonctions | **les 6 fonctions de la FAMILLE C doivent être nommément closes avant le passage 2** |
| 20260828070000 | Stundenlöhne | lit `state:lohnsaetze` | — |
| 20260828100000 | tout profil créé/modifié | reçoit son `rolle` serveur | un rôle posé à la main n'est jamais écrasé |
| 20260828110000 | — | les rôles hors paie reçoivent 0 ligne sur les 9 clés | aucun DELETE client sur `app_state` |
| 20260828120000 | Stundenlöhne | lit exclusivement `state:lohnsaetze` | aucun client en cache ne lit les champs retirés d'`app:stammdaten` |
| 20260902140000 | Dokumente & Scheine, Medizin. Unterlagen | verwaltung / GF / admin lisent la Personalakte | **kraftstoff, fuhrpark et les 12 autres : GET `app_state?key=eq.state:personalakte` → 0 ligne** ; le Einsatzplan, la Paie, la vue MA, le TL et le GF-Cockpit gardent `maDokumente` de `state:verwaltung` |
| 20260902180000 | Anträge, Abwesenheiten, territoire Verwaltung | les 7 rôles de `verwaltung.write` écrivent encore | **kraftstoff, fuhrpark, statistiker, materialwirtschaft, ln_manager, projektmanager, unterkunft, fahrgemeinschaft, mitarbeiter : POST `state:verwaltung` → 403** (c'est la moitié « POST 201 » de K-0166 qui doit enfin tomber) |
| 20260902190000 | Lohn — suivi Büro/Baustelle | l'Einsatzleitung LIT le suivi (Verdienst, Lohnkosten) | elle n'ÉCRIT pas la paie ; teamleiter et statistiker restent dehors |
| 20260903031700 | connexion des trois profils | unterkunft / fahrgemeinschaft / projektmanager reçoivent leur claim `user_role` | — |
| 20260903090000 | Wochenplan | les trois profils ouvrent leur Wochenplan (plan, mitarbeiter, presence ; + fuhrpark pour FG ; + rentabilité pour PM) | **les trois échouent sur TOUTE clé de paie** |
| 20260903091000 | Stundenlöhne vs suivi | admin / GF / lohn lisent les barèmes | **l'Einsatzleitung reste dehors des Stundenlöhne** tout en gardant le suivi |
| 20260903092000 | Statistik — Zuordnung manuelle | une Zuordnung par le NOM du chantier atterrit sur CE chantier | un nom porté par deux chantiers vivants → **refus visible**, jamais un euro déplacé ; un rôle sans `kosten.zuordnen` (dont **geschaeftsfuehrung**, qui ne l'a pas) → 42501 |
| 20260904120000 | Statistik — retour au Vorschlag | administrator et statistiker défont une Zuordnung | tout autre rôle → 42501 |

---

## 7. CE QUE CE PASSAGE NE DIT PAS

- Il ne dit **rien** de l'écran, de la console ni du réseau : les
  mesures 3, 4 et 5 sont entières.
- Il n'a **rien corrigé**. Aucun écart n'a reçu son numéro n<NNN> ; la
  règle Q18/182 (« on insiste et on arrange ») s'applique aux écarts du
  § 5 avant que la phase continue.
- Il ne fait **pas** un passage : c'est le PREMIER. Le second se joue
  après correction, et il doit sortir sans écart neuf.
- `KAMPAGNE-STAND.json` n'a pas été touché : `schlussphase_migrationen`
  reste ce qu'il était.
