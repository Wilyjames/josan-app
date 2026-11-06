# 8 — Analyse de l'audit SQL de production (sortie 7, lecture seule)

Base : production josan-app, Postgres 17.6, 395 Mo. Mesure prise le 06.11.2026 à 09:10 UTC.
Serveur démarré le 22.10 à 16:03 UTC. Les compteurs `pg_stat_*` et `pg_stat_statements` couvrent donc **14,7 jours**.
Code de référence : worktree `prod` (cfb9bb5b4), 578 migrations, dont 577 appliquées.
Sources lues : `7-audit-lecture-prod.sql`, `7-sortie-read-only.json` (2 378 lignes) et `supabase/migrations`.
Je n'ai touché à aucune base. Ce rapport ne contient aucune donnée personnelle : seulement des noms d'objets, des comptes, des tailles et des dates.

Je ne reviens pas sur ce qui est déjà connu : 0 table OUVERTE, 0 fonction exécutable par anon, 0 SECURITY DEFINER sans search_path, la migration 20261105030100 en attente et la table `audit_g6_nz_sicherung_20261104` sans migration.

---

## Verdict global : SAIN, avec 2 défauts majeurs à corriger (aucun bloquant)

| # | Thème | Verdict | Gravité | Preuve courte |
|---|---|---|---|---|
| 1a | Vues sans security_invoker | à corriger | mineur | 3 vues filtrent bien par `authorize()`/propriétaire, mais exposent plus que la RLS de leur table, et aucun code ne les lit |
| 1b | Fonctions exécutables par authenticated | **à corriger** | **majeur** (1) + mineur (1) | `glocke_zurueckziehen` : n'importe quel compte connecté retire n'importe quelle notification ; `dokumente_vor_ganzer_geste` : écriture sans contrôle de rôle |
| 1c | Politiques RLS | sain | — | 17 tables ont une politique `true`, toutes en SELECT sur des catalogues ; 100 politiques ALL, toutes gardées |
| 2 | Santé et lenteur | sain, avec du mineur | mineur | cache 100 %, 0 verrou en attente, aucune table > 20 % de lignes mortes ; mais 116 Go de fichiers temporaires et 52 déclencheurs sur app_state |
| 3 | KV et miroirs | sain, 3 points à vérifier | mineur | 0 échec de miroir, 0 divergence ouverte, 0 clé de table en avance ; 3 tables lues en mode tables à confronter (parité) |
| 4a | Stockage | sain, à nettoyer | mineur | 1 objet orphelin, 2 pièces hors index (884 Ko), environ 15 Mo de doublons probables, registre `dateien` vide |
| 4b | Auth | **à corriger** | **majeur** (à confirmer) | 16 comptes de test en production, dont 15 « disposition » avec les drôles master, chefin, lohn… |
| 5 | pg_cron | sain (non mesuré) | — | aucune requête sur cron.job dans la sortie ; 13 tâches planifiées dans les migrations |

---

## 1. SÉCURITÉ

### 1a. Les vues sans security_invoker (Q1.03)

Q1.03 donne 6 vues, toutes à postgres et aucune lisible par anon. `urlaub_stand` et `notation_regeln_stand` sont en security_invoker, ce qui est sain. Pour les quatre autres, la dernière définition se trouve dans `20260717000005_rls.sql:326` et `20260718400000_p5_…:671,681`, `20260718700000_p7_…:425`, et leurs droits dans `20261026200000_d03_views_rechte.sql`.

Points communs aux quatre vues : `security_barrier = true`, un filtre dans la vue, et uniquement le droit SELECT (D03 a retiré INSERT, UPDATE et DELETE).

**Aucun code de l'app ne les lit.** Un grep sur `src/` et `supabase/functions` hors tests ne trouve rien. Seul `scripts/db-test.mjs:727-729, 2249-2259, 2343, 3354` les utilise.

| Vue | authenticated SELECT | Filtre dans la vue | RLS de la table sous-jacente | Expose plus que la RLS ? |
|---|---|---|---|---|
| `team_kontakte` | oui | `id = eigene_mitarbeiter_id() or ist_kollege(id) or authorize('mitarbeiter.select')` | `mitarbeiter_select` : `authorize('mitarbeiter.select') or id = eigene_mitarbeiter_id()` ; la table n'est pas lisible en bloc par authenticated (Q1.01) | **Oui** : un MA voit le nom, le téléphone et l'e-mail de tout collègue avec qui il a partagé une Schicht, **sans limite de date** (`ist_kollege` lit toutes les `zuweisungen`). C'était voulu (§4.2 ContactActions), mais l'app ne s'en sert plus. |
| `mitarbeiter_bewertung` | oui | `authorize('bewertung.select')` | la colonne `zuverlaessigkeit` est retirée à authenticated | Oui, comme prévu : la note est montrée aux rôles qui ont bewertung.select (administrator, einsatzleiter, geschaeftsfuehrung, teamleiter). C'est cohérent. |
| `ma_dokumente_meta` | oui | `authorize('dokumente.meta.select')` | `ma_dokumente_select` : un document **médical** exige `dokumente.medizinisch.select` | **Oui** : einsatzleiter, teamleiter et verwaltung voient le type, la catégorie, l'échéance et le statut des documents **médicaux** de tout le personnel. La spec §3.4 le prévoit (test `db-test.mjs:2343`), mais cela touche l'art. 9 RGPD. |
| `stats_rentabilitaet_baustelle` | **non** (retiré le 04.11, `20261104100000_audit_q7…`) | `authorize('rentabilitaet.select')` | — | Non, personne ne peut la lire. Elle est marquée OBSOLET et peut être supprimée. |

**Verdict : à corriger, mineur.** Les filtres sont corrects (authorize et identité du MA). Deux vues sortent volontairement du périmètre de la RLS, alors que l'app ne les utilise plus.

**Correction proposée : migration `20261106xxxx00_audit_h3_definer_sichten_schliessen.sql`**

```sql
revoke select on public.team_kontakte, public.ma_dokumente_meta, public.mitarbeiter_bewertung from authenticated;
drop view if exists public.stats_rentabilitaet_baustelle;   -- OBSOLET, illisible
```

Il faut adapter `scripts/db-test.mjs` (lignes ci-dessus) dans le même lot. Si Wilfrid veut garder `ma_dokumente_meta`, il faut au minimum ajouter `and (not public.dokument_ist_medizinisch(d.typ_id) or public.authorize('dokumente.medizinisch.select'))` à la vue.

### 1b. Les 296 fonctions exécutables par authenticated (Q1.05)

**Méthode.** La sortie ne donne que la synthèse : 1 022 fonctions, dont 775 SECURITY DEFINER, et 296 exécutables par authenticated. Elle ne donne pas la liste. J'ai donc **rejoué les 577 migrations appliquées** pour reconstruire la liste : create, drop, grant, revoke, `alter default privileges` (authenticated perd l'EXECUTE par défaut depuis `20260912260000`), les blocs DO dynamiques (A01 `20261026100000`, W477, K4b, K6c, T11) et le dernier corps de chaque fonction.
La reconstruction donne **1 021 fonctions / 773 definer / 298 exécutables**, contre 1 022 / 775 / 296 en production. L'écart est de 2 au plus, donc fiable pour l'analyse. Scripts : `scratchpad/tools/sim.js` et `cls2.js`.

**Répartition des 298 fonctions exécutables :**
- 122 en SECURITY INVOKER : elles écrivent sous la RLS de l'appelant, donc n'accordent aucun droit.
- 176 en SECURITY DEFINER, dont :
  - **129** contrôlent le rôle dans leur corps (`authorize`, `hat_recht`, `aktuelle_rollen`, `app_state_*_urteil`, `c15_*_zu`, verrou de transaction `josan.*`) ;
  - **25** contrôlent seulement l'appartenance (`eigene_mitarbeiter_id()` ou `auth.uid()` plus un filtre propriétaire). C'est voulu : gestes du salarié sur ses propres données (`woche_bestaetigen`, `push_geraet_*`, `kraftstoff_anfrage_einreichen`, `schreib_quittung`, `kollision_zaehlen` borné à 20 clés et 600 appels/min…) ;
  - **22** n'ont ni l'un ni l'autre. Je les ai relues toutes : 17 sont des prédicats en lecture seule (`dokument_ist_medizinisch`, `kv_spiegel_an`, `waechter_uhr_stand`, `lies_zeile_an`…), 3 délèguent à une fonction qui contrôle (`schicht_bestaetigen`, `schicht_ablehnen` et `schicht_pendeln` → `rpc_schicht_antwort` vérifie `eigene_mitarbeiter_id()`), `push_kette_bereit` ne fait que lire, **et `dokumente_vor_ganzer_geste` écrit.**

**Échantillon de 86 fonctions aux noms d'écriture ou d'effacement** (loeschen, setzen, schreiben, reset, entfernen, leeren, aufheben, freischalten, einreichen…), relues dans la dernière migration qui les définit :

| Fonction (dernière migration) | Mode | Contrôle trouvé dans le corps | Verdict |
|---|---|---|---|
| `werksreset_tabellen` (20260912370000) | DEF | `authorize('config.write')` en tête | sain |
| `baustelle_tabellen_loeschen` (20261029165400) | DEF | `authorize('config.write')` en tête | sain |
| `baustellen_loeschlauf_oeffnen` / `_schliessen` (20260912400000) | DEF | `authorize(...)` | sain |
| `wiederherstellung_tabellen`, `sicherung_tabellen_schreiben`, `sicherung_ablegen` | DEF | `authorize(...)` | sain |
| `papierkorb_leeren` (20261030270000) | DEF | rôle `administrator` dans `aktuelle_rollen()` | sain |
| `papierkorb_wiederherstellen` (20261030340000) | DEF | délègue à `_innen` → `authorize('sonder.vollzugriff')` | sain |
| `rechte_setzen` (20261028030000) | DEF | `hat_recht('rechte.write')`, et `rechte.write` lui-même non attribuable | sain |
| `lohnsatz_schreiben` (20261021225500) | DEF | `authorize('lohn.write') and authorize('lohnsatz.select')` | sain |
| `stammdaten_fiche_schreiben` (20261026231000) | DEF | `authorize('mitarbeiter.write')` | sain |
| `befaehigung_fuehrerschein_setzen` | DEF | `authorize(...)` | sain |
| `divergenz_setzen` / `_marke_aufheben` / `_quelle_aufheben` / `_aufheben` (20261024230000) | DEF | `authorize(...)` | sain |
| `kosten_zuordnung_bestaetigen` / `_ablehnen` / `_manuell` / `_zuruecksetzen` | DEF | `authorize(...)` | sain |
| `anfrage_annehmen` / `_ablehnen`, `tankbeleg_pruefen`, `aufrechnung_freischalten` | DEF | `authorize(...)` | sain |
| `ln_pruefen`, `ln_neu_zuordnen`, `ln_zuordnung_*`, `ln_erfassen`, `ln_zeitraum_zuordnen`, `tankbeleg_baustelle_zuordnen` | DEF | `authorize(...)` | sain |
| `whatsapp_rueckmeldung_erfassen`, `dokument_medizinisch_oeffnen` | DEF | `authorize(...)` | sain |
| `plan_woche_schreiben` (20261030340000), `plan_week_kopie_pruefen` | DEF | `authorize(...)` | sain |
| `betriebsdaten_zaehlen` (20261031160700) | DEF | `c15_e22_14_zu()` (Dispo seulement) | sain |
| `kv_zeilen_waechter_buchen` (20261101565000) | DEF | verrou `josan.kv_zeilen_tuer = txid_current()` et clé écrite dans la même transaction | sain |
| `woche_bestaetigen`, `ln_einreichen`, `tankbeleg_einreichen`, `kraftstoff_anfrage_einreichen` | DEF | `eigene_mitarbeiter_id()` | sain (propriétaire) |
| `schicht_bestaetigen` / `_ablehnen` / `_pendeln` | DEF | délèguent à `rpc_schicht_antwort` (Zuweisung du compte) | sain |
| `material_rueckgabe_einreichen` (20261031151300) | DEF | session ; un MA ne déclare que les siennes (`app_state_eigene_ids`) | sain |
| `app_state_eigen_schreiben` (20261029180600), `dokument_ma_setzen` (20261105060000) | DEF | part propre du MA ; document qui lui est assigné | sain |
| `glocke_senden` (20261031123600) | DEF | profil actif ; une Glocke d'un autre émetteur reste en place (QCM E1) | sain |
| `push_geraet_eintragen` / `_austragen`, `push_probe_anfordern`, `schreib_quittung` | DEF | `auth.uid()`, uniquement ses propres lignes | sain |
| `direkt_konversation_oeffnen` | DEF | `auth.uid()` | sain (voulu) |
| **`glocke_zurueckziehen` (20261010110000_w532)** | DEF | **seulement `auth.uid() is not null`** | **À CORRIGER — majeur** |
| **`dokumente_vor_ganzer_geste` (20261103171100:651-674)** | DEF | **aucun** | **À CORRIGER — mineur** |
| `kv_eintraege_setzen`, `kv_zeilen_setzen`, `dokument_setzen`, `dokumente_entfernen`, `app_state_setzen_mit_entfernen`, `lohnsaetze_zeile_setzen`, `plan_index_setzen`, `d9_index_setzen`, `plan_woche_schreiben_zeile`, `akten_zeilen_setzen`, `dossiers_zeilen_setzen`, `dokumente_zeilen_setzen` | INV | la RLS de l'appelant s'applique | sain |
| `d5_schreib_zeile_gleich` (20261031500000) | DEF | `app_state_lesbar(p_key)` | sain : comparateur en lecture (renvoie un booléen), pas d'écriture |

**Défaut 1 — `glocke_zurueckziehen(text[])`, majeur.**
Le corps fait `update public.notifications set zurueckgezogen_am = now() where quelle_id = any(p_ids) and zurueckgezogen_am is null`, sous `josan.intern = on` et avec les droits de postgres. Il n'y a **aucun filtre sur l'émetteur ni sur le destinataire**.
Conséquence : tout compte connecté, salarié compris, retire les notifications des autres (y compris celles du bureau) s'il connaît ou devine une `quelle_id`.
Le 31.10, `glocke_senden` a reçu la règle « une Glocke appartenant à un autre émetteur reste » (QCM E1 ②), mais pas le retrait. Appelée par `src/modules/notifications/repository.js:1574`.

**Correction proposée : migration `20261106xxxx01_audit_h1_glocke_rueckzug_nur_eigene.sql`**, avec `create or replace` (le GRANT est conservé) :

```sql
-- même règle que glocke_senden (QCM E1 ②) : on ne retire que ses propres Glocken ;
-- un compte Büro peut retirer celles d'un autre compte Büro, jamais celles d'un MA ni un MA celles d'autrui.
declare v_n int; v_uid uuid := auth.uid(); v_rolle text;
begin
  if v_uid is null then raise exception 'Nicht angemeldet' using errcode = '28000'; end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then raise exception 'Kein aktives Profil' using errcode = '42501'; end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.quelle_id = any (coalesce(p_ids, '{}')) and n.zurueckgezogen_am is null
     and (n.absender_id = v_uid
          or (v_rolle <> 'mitarbeiter'
              and not exists (select 1 from public.profiles p where p.id = n.absender_id and p.role = 'mitarbeiter')));
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  return v_n;
end
```

Il faut l'accompagner d'un test pglite : un MA appelle avec la `quelle_id` d'une Glocke du bureau et doit obtenir 0 ligne.

**Défaut 2 — `dokumente_vor_ganzer_geste(text, bigint)`, mineur.**
La fonction est SECURITY DEFINER et accordée à authenticated (`…171100:674`). Elle appelle `dokumente_blob_nachziehen_intern`, dont le commentaire dit « sans contrôle propre ». Le résultat réécrit `app_state['state:dokumente']`, qui fait 3,2 Mo, et incrémente sa version.
Le portier officiel `dokumente_blob_nachziehen` exige `app_state_schreibbar` et refuse une session MA. Celle-ci n'exige rien.
Un salarié peut donc déclencher la réécriture : il n'en choisit pas le contenu (reconstruit depuis les lignes), mais il provoque des collisions de CAS chez les rédacteurs.
On ne peut pas simplement retirer le GRANT : `dokumente_entfernen` (SECURITY INVOKER, `…171100:1187-1214`) l'appelle.

**Correction : migration `20261106xxxx02_audit_h2_dokumente_vor_ganzer_geste_tor.sql`**, qui ajoute en tête de corps la même garde que le portier :

```sql
if coalesce(current_setting('request.jwt.claims', true), '') <> ''
   and coalesce(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') <> 'service_role'
   and (not coalesce(public.app_state_schreibbar(p_key), false) or public.app_state_ma_sitzung()) then
  return p_version;    -- pas de rattrapage pour qui n'écrit pas la clé
end if;
```

À confirmer d'abord : une session MA passe-t-elle par `dokumente_entfernen` ? Si oui, garder seulement `app_state_schreibbar`.

**Reste à confirmer par le catalogue**, en lecture seule. C'est la seule façon d'avoir la liste exacte des 296, puisque la sortie 7 ne la donne pas :

```sql
select p.proname, pg_get_function_identity_arguments(p.oid), p.prosecdef
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute') order by 1;
```

### 1c. Les politiques trop larges (Q1.01)

D'après Q1.01 : 353 tables, 342 avec RLS. Les 11 tables sans RLS sont dans `s0x_sicherung`, `sicherung` et `befaehigung_sicherung`, et n'ont **aucun droit API**.

**17 tables ont une politique permissive `true`.** Q1.01 ne donne pas le rôle visé ; je l'ai lu dans les migrations :
- `ansicht_rechte`, `anzeige_standard`, `rechte_katalog`, `role_permissions`, `tabellen_klassen`, `verlauf_domaene_recht`, `plan_spalten_rechte` : catalogues de droits et d'affichage que le client doit lire. Sain.
- `dokument_typen`, `fahrgemeinschaft_regeln`, `ln_ablehnungsgruende`, `statistik_wirtschaftsregeln`, `unterkunft_regeln`, `fahrzeuge`, `profilbilder` : SELECT `true` pour la lecture ; l'écriture passe par une politique ALL gardée (`authorize('…write')`). Sain.
- `app_config` : SELECT `true`, **restreint depuis le 05.11** par la politique RESTRICTIVE `audit_e4_app_config_weissliste` (`20261105030300`), qui laisse au MA seulement 4 clés. Sain.
- `profiles` : la politique `true` vise `supabase_auth_admin` (`20261026200100`), pas authenticated. Sain.
- `divergenz_marken` : SELECT `true` (`20260912280000`). Tout compte lit les marques de divergence. Il n'y en a que 17, aucune ouverte, mais la table contient auteur et motif. **Mineur** : la restreindre à `authorize('diagnose.select')` (ou équivalent) quand une migration passe par là.

**Commande ALL pour authenticated** : 126 tables en ont une (Q1.01). J'ai relu les 100 politiques ALL reconstruites depuis les migrations. **Aucune n'est sans garde.** 94 vérifient le rôle (`authorize('…write')`). 6 vérifient le propriétaire : `anwesenheit_selbstmeldungen`, `ma_verfuegbarkeit` (le MA lui-même), `nachricht_lesungen`, `notification_quittungen` (ses canaux), `datencenter_ansicht`, `dokumente_wache_probe` (`auth.uid()`). C'est cohérent.
Seule remarque : la politique ALL de `anwesenheit_selbstmeldungen` permet à un MA d'**effacer ou modifier** ses propres déclarations de présence passées. À valider côté métier ; sinon, la remplacer par une politique INSERT/UPDATE seule.

**Verdict 1c : sain.** Un seul point mineur (`divergenz_marken`).

---

## 2. SANTÉ ET LENTEUR (Q2.*)

### 2.1 Taille (Q2.01, Q2.02)

406 tables, 371 Mo. Le schéma `public` en compte 357 Mo.

| Table | Total | Lignes | Remarque |
|---|---|---|---|
| `event_log_2026_10` | 188 Mo (144 tas + 42 index) | 157 498 | ≈ 960 o/ligne ; 416 parcours séquentiels ont lu 39,5 M de lignes |
| `app_state` | 54 Mo (54 TOAST) | 389 | 85 Mo logiques, 48 Mo stockés ; 1,92 M lectures par index |
| `eventlog_archiv_marken` | 33 Mo (index 22 Mo > table 11,5 Mo) | 60 541 | 5,3 M de passages par la PK |
| `event_idempotenz` | 12,7 Mo | 67 972 | |
| `papierkorb` | 12,4 Mo (11,5 TOAST) | 1 018 | jamais passée par l'autovacuum, mais en insertion seule (4 lignes mortes) |
| `sicherung.eventlog_kv_20261029` | 6,8 Mo | 109 | sauvegarde |

**Le journal d'événements est stocké trois fois** :
- `event_log*` : 196 Mo ;
- `eventlog_archiv_marken` : 33 Mo ;
- les clés KV `state:eventlog_archiv_tag_*` : 121 clés, environ 40 Mo logiques (Q3.03).

S'y ajoutent 6,8 Mo de sauvegarde. Voir le §3.

### 2.2 Lignes mortes et vacuum

Aucune table n'a plus de 1 000 lignes mortes ni plus de 20 % de lignes mortes. Toutes les tables de plus de 500 lignes ont été analysées.

Les maxima en valeur absolue : `event_log_2026_10` 535 (0,3 %), `kv_zeilen` 516 (11,6 %), `notifications` 369 (10,4 %). `app_state` est à 15,3 % (70 lignes), mais l'autovacuum y est passé 60 fois (dernier passage le 04.11).

**Verdict : sain.**

### 2.3 Index jamais utilisés depuis le 22.10 (Q2.03) — PROPOSITION SEULEMENT

Q2.03 donne 453 index, pour **9,1 Mo** au total :
- 45 dans `auth`, 7 dans `realtime`, 6 dans `storage` : gérés par Supabase, **ne jamais y toucher** ;
- 66 sur des partitions `event_log_*`, dont la plupart sont futures et donc vides. Ils viennent d'index du parent et ne se suppriment pas partition par partition ;
- 329 dans `public`, presque tous sur des tables vides (8 à 16 Ko).

**Seuls 4 index portent sur une table de plus de 1 000 lignes :**

| Index | Taille | Table | Avis |
|---|---|---|---|
| `papierkorb_eintrag_idx` (schluessel, eintrag_id) | 88 Ko | 1 018 lignes | candidat ; vérifier d'abord que la restauration par entrée ne s'en sert pas (grep `papierkorb` … `eintrag_id`) |
| `schicht_zeilen_gemeldet_name_idx`, `…_abgerechnet_name_idx` (namens_schluessel) | 56 Ko chacun | 2 121 lignes | candidats si aucun rapprochement par nom n'est prévu |
| `schicht_zeilen_zuweisung_id` (partiel) | 8 Ko | | sert une clé étrangère : **garder** |

`event_log_2026_10_idempotenz_key_idx` (4,4 Mo, 0 lecture) est l'index partiel `(idempotenz_key) where quelle_key='verlauf'` du parent (`20261031161200`). Sur la partition de novembre, il est utilisé (1 lecture). **À garder.**

**Verdict : sain.** Le gain possible est inférieur à 0,3 Mo. Je ne propose aucune suppression maintenant ; à remesurer dans 30 jours. Si une suppression devait se faire, ce serait par une migration `drop index concurrently if exists …` (hors transaction).

### 2.4 Clés étrangères sans index (Q2.04)

256 clés. 187 pointent vers `profiles` : colonnes d'audit `created_by`, `geaendert_von`, `geloescht_von`. 23 pointent vers `dateien`, 14 vers `mitarbeiter`, 10 vers `baustellen`.
La plus grosse table enfant fait 2 Mo (`schicht_bestaetigungen.created_by`). Le coût ne se paie qu'à la suppression ou à la mise à jour d'un profil ou d'un parent, ce qui est rare.

**Verdict : mineur, aucune action.** Si des suppressions de MA deviennent courantes, une seule migration suffirait : `zeitbefunde(mitarbeiter_id)`, `ma_dokumente(datei_id)`, `ma_dokumente(geloescht_von)`.

### 2.5 Top 20 des requêtes (Q2.05) et provenance dans le code

Q2.06 : 4 851 entrées, 7 évincées, remise à zéro le 22.10. Le temps total mesuré est d'environ 62 500 s (17,4 h) sur 14,7 jours.
**Attention** : ces cumuls incluent la période d'avant les allégements du 03.11 (`53217c74b`, `20261103120300_perf_realtime_publikation`) et du 05.11 (`20261105030400`).

| Rang | Requête (tronquée) | Appels | ms moyen | s total (%) | Provenance |
|---|---|---|---|---|---|
| 1 | Realtime `wal->>…` (supabase_admin) | 2 186 318 | 12,95 | 28 304 (45,3 %) | abonnements `postgres_changes` : `src/supabase.js:513-517` (`app_state_signal`), `src/data/realtimeTabellen.js:63` (11 tables de `realtimeTabellenKarte.js`), `src/lib/rechte.js:149` (`role_permissions`) ; 6,4 milliards de blocs lus en cache |
| 2 | `GET app_state` value,version | 685 655 | 14,92 | 10 231 (16,4 %) | ancien chemin de « lecture fraîche » `select("value,version").neq("version",…)`, **retiré le 03.11** par `53217c74b` ; aujourd'hui `src/supabase.js:905` et `:229` (rang 9) |
| 3 | RPC scalaire `p_key` | 34 150 | 152 | 5 191 (8,3 %) | très probablement `app_state_eigen_lesen` : `src/lib/kvEigen.js:71` (lectures en projection, 33 au démarrage d'un compte restreint) |
| 4 | RPC ensemble `p_keys` | 25 199 | 90,8 | 2 288 | `kv_tabellen_lesen` : `src/data/kvTabellenLesen.js:158` |
| 5 | `PATCH app_state` (CAS) | 93 265 | 24,5 | 2 282 | `src/supabase.js:397-400` et `:1115` ; **1,74 M blocs temporaires écrits (≈ 13 Go)** ; 52 déclencheurs sur `app_state` (Q1.07) |
| 6 | RPC `p_keys, p_versionen` | 40 369 | 43,2 | 1 743 | `kv_tabellen_lesen_versioniert` : `src/data/kvTabellenLesen.js:157` |
| 7 | RPC scalaire `p_key` | 3 339 | 387 | 1 292 | geste d'écriture : `dokument_setzen` (`src/supabase.js:829`), `kv_eintraege_setzen` (`:1036`) ou `app_state_eigen_schreiben` (`kvEigen.js:151`) |
| 8 | RPC scalaire `p_tag` | 59 571 | 16,6 | 989 | `plan_woche_lesen` : `src/data/repositories/planung.js:522`, `:1234` |
| 9 | `GET app_state` value,version,updated_at | 140 438 | 5,9 | 826 | `src/supabase.js:229`, `:905` |
| 10 | `GET app_state` key,value | 4 077 | 183 | 748 | lectures groupées : `src/supabase.js:295`, `:336`, `:655`, `:716` |
| 11 | RPC scalaire `p_key` | 698 | 884 | 617 | même famille que le rang 7 ; 704 k blocs temporaires (≈ 5,4 Go) |
| 12 | `dokumente_wahlkoepfe_lesen()` | 1 230 | 498 | 613 | `src/lib/dokument/maKatalog.js:87`, `:100` ; 409 k blocs temporaires (≈ 3,1 Go) |
| 13 | `dokumente_koepfe_stand_lesen()` | 3 337 | 153 | 510 | `src/lib/dokument/kopfStand.js:44` |
| 14 | RPC `p_domaene` | 9 822 | 50,4 | 495 | `verlauf_seite` : `src/lib/verlaufTabelle.js:178` |
| 15 | RPC `p_praefix` | 12 167 | 40,3 | 491 | `app_state_praefix_lesen` : `src/supabase.js:332`, `:701` |
| 16 | RPC scalaire `p_wur…` | 623 | 689 | 429 | `dokumente_ketten_lesen` (`maKatalog.js:109`) ou `dokument_kette_lesen` ; 331 k blocs temporaires |
| 17 | RPC ensemble `p_keys` | 7 731 | 53,7 | 415 | `kv_zeilen_lesen` (`src/lib/liesZeile.js:85`) ou `app_state_datei_meta` |
| 18 | RPC scalaire `p_ids` | 386 | 1 026 | 396 | `dokumente_ketten_der_ids` : `src/lib/dokument/dokumentKetten.js:37`, `maKatalog.js:109` |
| 19 | RPC `p_gruppen` | 836 | 433 | 362 | `chat_faden_bilanz` : `src/supabase.js:972` |
| 20 | RPC scalaire `p_tag` | 1 962 | 126 | 247 | `plan_woche_schreiben` : `src/data/repositories/planung.js:1557` |

Les rangs 3, 7, 11, 16 et 17 sont attribués d'après le début des paramètres. Le texte, coupé à 120 caractères, ne donne pas le nom de la fonction. Pour lever le doute, il faudrait relancer Q2.05 avec `left(query, 400)`.

### 2.6 Cache, connexions, verrous (Q2.07 à Q2.10)

- **Cache** : 100 %. 4,77 M commits, 178 693 rollbacks (3,7 % : refus 42501 et collisions CAS), 2 interblocages, 0 conflit. **Sain.**
- **Fichiers temporaires : 17 397 fichiers, 116 Go en 14,7 jours.** Les rangs 5, 11, 12 et 16 n'en expliquent qu'environ 24 Go ; le reste vient de requêtes hors du top 20 (backfills, fonctions de parité…). **Mineur.**
  - Correction : remettre `pg_stat_statements` à zéro (geste du propriétaire), puis classer par `temp_blks_written` et poser `set work_mem = '16MB'` sur les 2 ou 3 fonctions fautives (`alter function … set work_mem`) par migration.
- **Connexions** (Q2.08) : 34 sur 120. 3 actives, 0 en « idle in transaction », 0 en attente de verrou, 0 transaction de plus de 5 min. PostgREST en a 13, Realtime 8. **Sain.**
- **Verrous** (Q2.09) : aucune ligne, donc 0 verrou en attente au moment de la mesure. **Sain.**
- **Points chauds mineurs** :
  - `role_permissions` : 542 567 parcours séquentiels ont lu 157 M de lignes. `authorize()` filtre sur `permission` et `rolle::text = any(…)`, une forme que l'index de clé primaire ne sert pas.
    Correction : migration `create index if not exists role_permissions_permission_idx on public.role_permissions (permission, rolle);`
  - `notifications` : 13 214 parcours séquentiels ont lu 30,7 M de lignes. À rattacher à `glocke_meldungen` ou au filtre RLS de Realtime (analyse EXPLAIN à faire en staging).

**Verdict 2 : sain, avec du mineur.** Le premier poste reste Realtime (45 % du temps). Il faut le remesurer après les allégements du 03.11 et du 05.11 avant toute nouvelle action.

---

## 3. KV (Q3.*)

### 3.1 Familles et poids (Q3.01, Q3.02, Q3.03)

389 clés, 85 Mo logiques, 48 Mo stockés (54 Mo de TOAST). Une clé vide. Version maximale : 73 167.

| Famille | Clés | Poids logique | Remarque |
|---|---|---|---|
| `state:` | 225 | 45 Mo | dont `state:eventlog_archiv_tag_*` : 121 clés, ≈ 40 Mo, dernière écriture le 02.11 ; `state:dokumente` 3,2 Mo |
| `file:` | 54 | 39 Mo | en double avec le bucket `kv-dateien` (39 Mo), car `read_from.dateien = dual` |
| `foto:` | 12 | 283 Ko | |
| `plan:` | 31 | 258 Ko | |
| `app:` / `chat:` / `geo:` / `geoadr:` / `route:` | 2 / 8 / 52 / 2 / 3 | < 40 Ko | |

### 3.2 Les plus grosses clés (Q3.04)

- 9 des 30 premières sont des archives de journal `state:eventlog_archiv_tag_*` (jusqu'à 5,4 Mo).
- `state:dokumente` pèse 3,2 Mo, avec 6 164 versions. Jusqu'au 03.11, chaque écriture réécrivait le bloc entier.
- Côté `file:*`, **cinq clés ont exactement 2 989 734 octets**, trois 866 733, deux 863 445 et deux 847 487. Ce sont **très probablement des doublons** (≈ 15,6 Mo), téléversés à quelques minutes d'écart les 26, 28, 30 et 31.10. À confirmer par un hash en lecture seule : `md5(value)` groupé par clé `file:`.

### 3.3 Les plus réécrites (Q3.05)

- `state:eventlog` : 73 167 versions. `state:eventlog_stand` : 62 136. `state:eventlog_archiv_stand` : 10 116. Toutes **arrêtées depuis le 02-03.11** (journal passé en v2 sur table). Sain.
- `state:dispoprofiles` (7 213), `state:notifv2` (5 818), `state:lohnsaetze` (3 928), `state:dossiers` (3 785), `app:stammdaten` (3 183) : vie normale.
- **`plan:praesenz:19.10-25.10.26` : 3 102 versions d'une valeur de 2 octets (`[]`).** Il en va de même pour les semaines du 12.10 (2 555), du 05.10 (2 276) et du 26.10 (2 020).
  C'est le battement de présence « wer plant gerade » qui réécrit la clé, même vide. Chaque écriture passe par les 52 déclencheurs d'`app_state`.
  La famille `praesenz` de `kv_zeilen` a encore été écrite le 06.11 à 00:06.
  **Mineur** : ne pas écrire quand la valeur est identique (`src/lib/echtzeitAbgleich.js:142` relit `plan:praesenz:` toutes les 30 s ; trouver l'écrivain dans `src/data/repositories/planung.js` / `PlanPraesenz`), ou basculer sur le canal de présence Realtime (`20261103140000_dispo_praesenz_kanal`).

### 3.4 backup:* (Q3.06)

**0 clé**. Aucune règle de rétention n'est nécessaire pour `backup:*`.

Il en faut une, en revanche, pour les **vraies** sauvegardes :
- schémas `sicherung`, `s0x_sicherung`, `befaehigung_sicherung` : 12 tables, 7,2 Mo, datées du 26 au 29.10 ;
- 6 tables `public.audit_*` (`audit_q14c_*`, `audit_b_*`, `audit_g3b_*`, `audit_g6_nz_sicherung_20261104`) ;
- l'objet du bucket `sicherung-privat` (1,06 Mo, 27.10) ;
- les 121 clés `state:eventlog_archiv_tag_*` (40 Mo).

Correction proposée : migration `20261106xxxx05_audit_h6_aufbewahrung_sicherungen.sql`, qui documente une échéance (par exemple 90 jours) dans `comment on table`. Puis une tâche pg_cron mensuelle qui supprime les tables `*_2026MMDD` échues de ces schémas, sur le modèle de `s2-aufbewahrung`.
Pour les archives KV du journal : d'abord `select public.eventlog_kv_paritaet()`, puis les supprimer par migration avec sauvegarde. Cela retirerait environ 40 Mo des 85 Mo logiques du KV.

### 3.5 Collisions (Q3.07 à Q3.09)

Le suivi est actif depuis le 30.10.
- 30.10 : 422 collisions sur 8 clés, dont 387 sur `state:eventlog`, la clé du journal v1 abandonnée depuis.
- 03.11 : 1 collision. 05.11 : 4 collisions (`state:dokumente` ×22 sur 30 jours, `app:stammdaten` ×3).
- Le frein s'est déclenché 4 fois le 05.11, au plus 1 par minute.

**Sain** : la principale cause a disparu avec le journal v2.

### 3.6 Divergences (Q3.10)

17 marques au total (16 « kaskade » jusqu'au 25.10, 1 « manuell » en septembre). **0 ouverte. Sain.**

### 3.7 Échecs de miroir (Q3.11)

**Aucune ligne.** La table `kv_spiegel_fehler` existe (sinon la requête aurait rendu une ligne « absente ») et elle est vide : **0 échec de miroir enregistré**. Sain.

### 3.8 Miroirs, table par table (Q3.12, Q3.13, Q3.14)

D'après Q3.12 : 121 domaines, tous avec le miroir actif (`kv_spiegel = an`), dont **47 lus depuis les tables** (`read_from kvs:<d> = tables`).

**Clé de lecture du tableau.** Le miroir est **différentiel** (`kv_spiegel_trg` → `kv_aenderungen`, `20261026230000:176-236`) :
- seules les entrées neuves ou changées reçoivent la nouvelle `kv_version` ;
- une écriture d'une valeur identique ne déclenche rien ;
- une entrée supprimée disparaît de la table.

Donc **« table en retard » (max kv_version < version KV) est normal** quand les dernières écritures n'ont rien changé aux entrées. Seule une **avance** ou une **clé disparue** serait anormale.

Q3.14 compare clé par clé : **0 clé en avance dans les 42 tables**. Les avances vues par Q3.13 viennent toutes de `tabellen_klassen.quelle_key`, qui ne nomme qu'une clé alors que la table en reflète plusieurs.

| Table miroir | Clé KV (lecture) | Lignes | v table | v KV | Écart | Par clé (Q3.14) | Verdict |
|---|---|---|---|---|---|---|---|
| akten | state:akten (tables) | 9 | 10 | 10 | 0 | colonne `schluessel` ≠ clé KV (9 « absentes » : artefact) | OK |
| anschlag_kv_eintraege | state:anschlaege | 0 | – | 1 | – | – | OK probable (clé à v1, vide) |
| antraege_kv_eintraege | state:antraege (tables) | 14 | 20 | 20 | 0 | 2 clés à jour | OK |
| ausgangsdokumente | state:dokumente | 373 | 6 163 | 6 164 | 1 | – | OK (différentiel) |
| bareme | state:bareme (tables) | 3 | 3 | 3 | 0 | – | OK |
| **baustellen_kv_hinweise** | **state:hinweise (tables)** | **0** | – | **120** | – | 0 clé | **À VÉRIFIER** : lu en mode tables, 0 ligne alors que la clé est à v120 → `kvs_hinweise_paritaet()` |
| bestaetigung_kv_eintraege | state:conf2 (tables) | 204 | 502 | 502 | 0 | 2 clés à jour | OK |
| bestaetigung_kv_rueckmeldungen | state:warueck (tables) | 46 | 229 | 229 | 0 | 1 à jour | OK |
| chat_kv_nachrichten | state:msgs (tables) | 477 | 129 | 129 | 0 | 10 à jour | OK |
| dateien_kv_bleibend | state:dokumentation_regeln | 0 | – | – | – | – | OK (clé absente) |
| dateien_kv_eintraege | state:dateien_status | 9 | 56 | 3 | −53 | 4 clés à jour (56 = `state:fileindex`) | OK (artefact de registre) |
| dispo_profile | state:dispoprofiles (tables) | 39 | 7 213 | 7 213 | 0 | – | OK |
| dokument_typen | state:dokumenttypen (absente) | 32 | 1 057 | – | – | – | OK probable (source réelle `state:verwaltung` v1 059, retard 2) ; registre à corriger |
| dokumente_versionen | state:dokumente | 984 | 6 161 | 6 164 | 3 | – | OK (différentiel) |
| dokumentregister / _zeiger | (tables) | 1 / 1 | 3 / 1 | 3 / 1 | 0 | à jour | OK |
| dossiers | state:dossiers (tables) | 3 | 3 785 | 3 785 | 0 | – | OK |
| durchfuehrung_kv_eintraege | state:durchfuehrung | 185 | 254 | 3 | −251 | 2 clés à jour (254 = `state:anwesen`) | OK (artefact) |
| einsatz_kontrollen | (state:elkontrolle, tables) | 42 | 94 | 94 | 0 | – | OK |
| fahrgemeinschaft_kv_eintraege | state:fahrgemeinschaft | 0 | – | – | – | – | OK (clé absente) |
| fahrzeuge | state:fuhrpark (tables) | 48 | 551 | 553 | 2 | – | OK probable → `kvs_fuhrpark_fahrzeuge_paritaet()` |
| fuhrpark_kv_eintraege | state:fuhrpark (tables) | 53 | 553 | 553 | 0 | 1 à jour | OK |
| geo_cache | geo: (tables) | 57 | 2 | 2 (max préfixe) | 0 | colonne `quelle` ≠ clé (artefact) | OK |
| ist_zeiten | (state:ist, tables) | 143 | 300 | 300 | 0 | – | OK |
| kanal_kv_eintraege | state:chatindex | 1 | 9 | 9 | 0 | à jour | OK |
| kaskade_kv_eintraege / kaskaden | state:kaskade_journal (tables) | 20 / 29 | 2 001 | 2 001 | 0 | à jour | OK |
| koordination_kv_eintraege | state:koordination (tables) | 10 | 27 | 27 | 0 | à jour | OK |
| kraftstoff_kv_eintraege / kraftstoff_wochen | fuelreq / fuelwk (tables) | 15 / 1 | 24 / 3 | 24 / 3 | 0 | à jour | OK |
| kv_lese_abweichungen / form / teil / wert | caches de lecture, pas des miroirs | 4 / 147 / 41 / 7 | | | | 1 / 7 / 0 / 1 clés en retard (max 142) | OK (caches recalculés à la lecture) |
| kv_zeilen_form | state:dokumente | 14 | 6 164 | 6 164 | 0 | à jour | OK |
| ln_kv_anfragen | state:lnanfragen (tables) | 2 | 3 | 3 | 0 | à jour | OK |
| **ln_kv_nachweise** | **state:ln (tables)** | 20 | 103 | 104 | 1 | 1 clé en retard de 1 | **À VÉRIFIER** (lu en mode tables) → `kvs_ln_paritaet()` |
| lohn_klaerungsfaelle | (state:lohnklaerung, tables) | 1 | 1 | 1 | 0 | – | OK |
| lohn_konfig | state:lohnkonfig (tables) | 4 | 33 | 33 | 0 | colonne `schluessel` ≠ clé (artefact) | OK |
| lohn_kv_eintraege | state:lohn | 2 | 2 | 1 | −1 | 2 clés à jour | OK (artefact) |
| lohnkosten_kv_perioden | state:lohnkosten (tables) | 1 | 42 | 42 | 0 | à jour | OK |
| lohnsatz_kv_eintraege | state:lohnsaetze (KV) | 79 | 3 927 | 3 928 | 1 | 1 en retard de 1 | OK probable (lu en mode KV) |
| ma_dokumente | state:personalakte | 568 | 1 059 | 778 | −281 | – | OK (source réelle `state:verwaltung` v1 059) ; registre à corriger |
| **ma_kv_qualis** | **state:qualis (tables)** | 5 | 63 | 64 | 1 | 1 en retard de 1 | **À VÉRIFIER** → `kvs_qualis_paritaet()` |
| ma_verfuegbarkeit | (state:verf, tables) | 28 | 94 | 94 | 0 | – | OK |
| material_inventar | state:material (tables) | 25 | 413 | 440 | 27 | – | OK probable (projection d'inventaire) → `kvs_material_paritaet()` |
| material_kv_eintraege | state:material (tables) | 94 | 440 | 440 | 0 | à jour | OK |
| monatsabschluss* / statistik / qm | (clés vides ou absentes) | 0 | – | ≤ 1 | – | – | OK |
| notation_kv_eintraege | state:notation (tables) | 4 | 5 | 5 | 0 | à jour | OK |
| notification_quittungen | (state:notifstatus, tables) | 47 | 57 | 57 | 0 | – | OK |
| personalakte_kv_dokumente | state:personalakte (tables) | 462 | 778 | 778 | 0 | à jour | OK |
| plan_kv_index | plan:index | 11 | 32 | 32 | 0 | à jour | OK |
| plan_praesenz | plan:praesenz: (tables, 11 clés) | 2 | 2 020 | 3 102 | 1 082 | – | OK : réécritures à l'identique du battement (§3.3) |
| psa_quittungen | (state:psaq, tables) | 10 | 20 | 20 | 0 | – | OK |
| rechnung_kv_eintraege | state:rechnreg (tables) | 1 | 1 | 1 | 0 | à jour | OK |
| rest_kv_eintraege | state:showroom | 34 | 235 | 1 | −234 | 3 clés à jour (235 = `state:baustelle_delete_audit`) | OK (artefact) |
| sentinelle_kv_eintraege | state:sentinelle (tables) | 19 | 943 | 943 | 0 | à jour | OK |
| unterkunft_entscheidungen | (tables) | 19 | 337 | 337 | 0 | – | OK |
| unterkunft_kandidaten | state:unterkunft_entscheidungen | 113 | 324 | 337 | 13 | – | OK probable (projection) → `kvs_unterkunft_entscheidungen_paritaet()` |
| **unterkunft_kv_eintraege** | **state:unterkunft (KV, v40)** | 16 | 25 | 40 | 15 | 2 clés à jour, mais **pas `state:unterkunft`** (25 = `state:unterkunft:elmarke`) | **À VÉRIFIER** : où se reflète `state:unterkunft` ? → `kvs_unterkunft_paritaet()` |
| urlaub_konto | state:verwaltung | 14 | 1 055 | 1 059 | 4 | – | OK (différentiel) |
| wochenplan_versand | (state:wa, tables) | 63 | 60 | 60 | 0 | – | OK |
| zeitbefunde | state:zeitbefunde (tables) | 192 | 500 | 500 | 0 | – | OK |

Q3.15 (`kv_zeilen`) : 62 domaines, cohérents avec ce qui précède. `dokumente` compte 433 lignes dont 60 effacées, `notifv2` 47 dont 33 effacées, `praesenz` 19 dont 17 effacées.

**Verdict 3 : sain.** Aucun échec, aucune divergence ouverte, aucune avance clé par clé. **Trois points à vérifier** (`baustellen_kv_hinweise`, `ln_kv_nachweise`, `ma_kv_qualis`, tous lus en mode tables), plus `unterkunft_kv_eintraege`.

Correction (lecture seule, à lancer par le propriétaire) :

```sql
select 'hinweise', public.kvs_hinweise_paritaet() union all select 'ln', public.kvs_ln_paritaet()
union all select 'qualis', public.kvs_qualis_paritaet() union all select 'unterkunft', public.kvs_unterkunft_paritaet()
union all select 'material', public.kvs_material_paritaet() union all select 'fahrzeuge', public.kvs_fuhrpark_fahrzeuge_paritaet();
```

J'ai vérifié que ces fonctions n'écrivent pas. Seules `kv_lese_paritaet` et `d9_index_paritaet` écrivent : il ne faut pas les lancer dans ce cadre.

Point mineur de registre : `tabellen_klassen.quelle_key` est faux ou incomplet pour 7 tables (dateien_kv_eintraege, durchfuehrung_kv_eintraege, lohn_kv_eintraege, rest_kv_eintraege, ma_dokumente, dokument_typen, unterkunft_kv_eintraege). C'est la mesure qui se trompe, pas la production. Corriger Q3.13 pour qu'elle s'appuie sur `kv_spiegel_quellen` (y compris `weitere_schluessel`) plutôt que sur `tabellen_klassen`.

---

## 4. STOCKAGE (Q4.*) ET AUTH (Q5.*)

### 4a. Stockage

| Mesure | Valeur | Verdict |
|---|---|---|
| Buckets (Q4.01) | `kv-dateien` privé, 67 objets, 39 Mo, limite 8 Mo, du 27.10 au 04.11 ; `sicherung-privat` privé, 1 objet, 1,06 Mo | sain (aucun bucket public) |
| Objets `kv-dateien` sans clé KV (Q4.02) | **1 objet, 6,6 Ko** | orphelin, mineur |
| Clés `file:`/`foto:` absentes du bucket | 0 sur 65 | sain |
| `read_from.dateien` | `dual` | le contenu est stocké deux fois (39 Mo dans le KV et 39 Mo dans le bucket) tant que la bascule n'est pas finie |
| fileindex (Q4.03) | 51 identifiants indexés, 0 sans pièce ; 53 clés `file:`, **2 hors index (884 Ko)**, 1 clé `file:` vide | 2 pièces orphelines, mineur |
| Registre `dateien` (Q4.04) | **0 ligne** (aucune ligne « registre » rendue) ; 1 objet `sicherung-privat` sans ligne au registre | registre inutilisé ; la sauvegarde hors registre est attendue |
| Doublons probables | 12 clés `file:` partagent 4 tailles identiques (≈ 15,6 Mo) | à confirmer par hash, mineur |

**Correction** :
1. Lecture seule d'abord : `md5(value)` par clé `file:` pour confirmer les doublons, et lister les 2 clés hors index et l'objet orphelin.
2. Ensuite, une migration de nettoyage (avec sauvegarde dans `sicherung-privat`) supprime l'objet orphelin, les doublons non référencés et les 2 pièces hors index si aucune fiche ne les cite.
3. Quand `read_from.dateien` passe à `bucket`, purger les valeurs `file:` du KV : −39 Mo de TOAST sur `app_state`, ce qui allège aussi le décodage WAL de Realtime.

### 4b. Auth

D'après Q5.01 : 115 comptes. 87 e-mails confirmés et 28 non confirmés. **29 comptes ne se sont jamais connectés**, et ce sont exactement les 29 « sans connexion depuis 60 jours » : tous sont des MA, probablement des invitations non acceptées. 65 comptes se sont connectés sur 7 jours, 59 ont été créés sur 30 jours. 0 banni, 0 sans profil.

D'après Q5.02 :
- comptes réels : 14 « disposition » (chefin 2, einsatzleiter 2, lnb 3, material 2, lohn 1, master 1, projektmanager 1, qm 1, verwaltung 1) et 85 « mitarbeiter », dont 4 profils inactifs ;
- **comptes de test (`@josan-test.invalid`) : 16 en PRODUCTION**, soit 15 « disposition » qui couvrent **tous les drôles, y compris master, chefin, lohn, verwaltung, statistiker**, plus 1 MA. Tous se sont connectés dans les 60 derniers jours.

**Verdict : à corriger, majeur à confirmer.** Des comptes de banc avec les droits les plus élevés vivent en production. Si leurs mots de passe circulent (scripts de banc, variables de CI), quiconque les détient a un accès master aux données réelles.

**Correction :**
1. Wilfrid confirme si ces comptes doivent rester en production (banc d'agents).
2. Si non : bannissement par l'Admin API (`ban_duration`) ou suppression.
3. Si oui : mots de passe longs et tournants hors dépôt, et retrait de master et chefin en dehors des fenêtres de test.

Les 29 comptes jamais connectés sont à relancer, ou à supprimer s'ils ont plus de 30 jours (mineur).

---

## 5. pg_cron

**La sortie ne contient aucune requête sur `cron.job`** (aucune Q ne la lit). On sait seulement que l'extension est installée (pg_cron 1.6.4, Q1.08), que le lanceur tourne (Q2.07) et que `cron.job_run_details` compte 7 551 lignes pour 1,6 Mo (Q2.01). Ce volume est cohérent avec deux tâches par minute et la purge à 3 jours.

Tâches créées par les migrations (`grep cron.schedule`). Les horaires sont **en UTC** (le défaut de pg_cron) :

| Tâche | Horaire | Ce qu'elle fait | Migration |
|---|---|---|---|
| `event-log-partitionen` | `0 3 1 * *` | prépare les partitions `event_log` à 3 mois (elles existent jusqu'à 2027_06) | 20260717000003:253 |
| `erinnerungen-verarbeiten` | `*/5 * * * *` | fait avancer les relances de confirmation échues | 20260717100002:342 |
| `dokumente-ablauf` | `0 6 * * *` | contrôle les échéances des documents MA | 20260718400000:647 |
| `push-uhr` | `* * * * *` | tic de la chaîne push (`push_uhr_ticken`, via pg_net vers l'Edge Function) | 20260925090100:37 |
| `push-uhr-kehraus` | `17 3 * * *` | supprime `cron.job_run_details` au-delà de 3 jours | 20260925090100:40 |
| `waechter-uhr` | `*/5 * * * *` | tic du gardien (`waechter_uhr_ticken`) | 20261031122000:226 |
| `papierkorb-frist` | `41 2 * * *` | vide la corbeille échue, avec sauvegarde | 20261031123500:160 |
| `dokumente-blob-nachzug` | `* * * * *` | reconstruit `state:dokumente` depuis les lignes si le bloc est périmé | 20261103171300:49 |
| `s2-profil-austritt` | `7 1 * * *` | aligne les profils sur les sorties de personnel | 20261103180310:124 |
| `s2-aufbewahrung` | `23 3 2 * *` | purge mensuelle à 6 mois (rétention) | 20261103180320:164 |
| `g6-event-log-pflege` | `37 4 * * *` | entretien du journal d'événements | 20261104030600:242 |
| `unterkunft-fristen-glocken` | `47 5 * * *` | Glocken d'échéances d'hébergement | 20261105010200:367 |
| `ma-fristen-glocken` | `23 6 * * *` | Glocken d'échéances MA | 20261105040300:41 |

Aucun `cron.unschedule` effectif n'apparaît dans les migrations. Les 13 tâches devraient donc exister.

**Verdict : sain sur le papier, non mesuré.** À ajouter à la prochaine lecture :

```sql
select jobname, schedule, active, left(command, 80) from cron.job order by jobname;
select j.jobname, d.status, count(*), max(d.start_time), max(d.end_time - d.start_time)
from cron.job_run_details d join cron.job j using (jobid)
where d.start_time > now() - interval '3 days' group by 1, 2 order by 1, 2;
```

Il faut aussi confirmer que les horaires en UTC sont voulus : `dokumente-ablauf` à 06:00 UTC correspond à 07:00 à Berlin.

---

## 6. Corrections proposées, par ordre de priorité

| Prio | Gravité | Correction | Où |
|---|---|---|---|
| 1 | majeur | Restreindre `glocke_zurueckziehen` à ses propres Glocken (règle de QCM E1 ②), plus un test pglite | nouvelle migration `…_audit_h1_glocke_rueckzug_nur_eigene.sql` ; appelant `src/modules/notifications/repository.js:1574` |
| 2 | majeur (à confirmer) | Décider du sort des 16 comptes de test en production : bannir, ou durcir et retirer master et chefin | geste du propriétaire (Admin API), pas une migration |
| 3 | mineur | Ajouter à `dokumente_vor_ganzer_geste` la garde de `dokumente_blob_nachziehen` | nouvelle migration `…_audit_h2_…tor.sql` (fonction définie dans `20261103171100:651`) |
| 4 | mineur | Retirer le SELECT des trois vues definer inutilisées, ou ajouter le filtre médical à `ma_dokumente_meta` ; supprimer `stats_rentabilitaet_baustelle` | nouvelle migration `…_audit_h3_…` et `scripts/db-test.mjs:727-729, 2249-2259, 2343` |
| 5 | mineur | Lancer les parités : hinweise, ln, qualis, unterkunft, material, fahrzeuge | lecture seule (§3.8) |
| 6 | mineur | Rétention des sauvegardes (schémas `*sicherung*`, `public.audit_*`, archives KV du journal, ≈ 47 Mo) | nouvelle migration `…_audit_h6_aufbewahrung…` et tâche pg_cron |
| 7 | mineur | Index `role_permissions(permission, rolle)` | nouvelle migration |
| 8 | mineur | Ne plus réécrire `plan:praesenz:*` à l'identique | code de présence (`src/data/repositories/planung.js`, `src/lib/echtzeitAbgleich.js:142`) |
| 9 | mineur | Nettoyer le stockage : 1 objet orphelin, 2 pièces hors index, doublons après hash ; purger les `file:` du KV quand `dateien` passe en mode bucket | migration de nettoyage, avec sauvegarde |
| 10 | mineur | Restreindre `divergenz_marken` (SELECT `true`) à un rôle de diagnostic | migration |
| 11 | — | Remettre `pg_stat_statements` à zéro maintenant (après le 05.11), puis remesurer Realtime et les fichiers temporaires dans 7 jours, Q2.05 avec un texte de 400 caractères, et ajouter `cron.job` | geste du propriétaire, puis audit 9 |

Rien n'a été modifié. Toutes ces corrections passent par migration ou par un geste de Wilfrid.
