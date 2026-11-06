# Note de pose — ma-erreichbarkeit (150200 → 150500 → 150700)

> **TOUR 10 (06.11, après la relecture T9) — À LIRE D'ABORD.**
> - Tête : `coord/ma-erreichbarkeit` @ **`077e2e1c5`** (code `7e85e647b`). Kit : `coord/mae-pose` @ **`939ca47df`** (fichiers A/B/C/D = ceux de `7e85e647b`).
> - **150200 a changé** (mi-1) : `bestaetigung_offen` = **`4b2b1ac1…` / `f8a44cf3…`**. Les empreintes `cb33d85…` / `41b328f…` ci-dessous désignent l'ANCIEN fichier.
> - **Nouvelle migration D `20261106150700`** (MJ1, renommage → `state:wa_ohne`), après C, avant ou avec le client. Contrôles : kit §2.2 ter.
> - Registre : les QUATRE versions `120600`, `150200`, `150500`, `150700`.
> - Rejeu ×2 (A, B, C, D, 120510 comprise) : `EXIT_IDEM=0` deux fois, sorties identiques (kit §3).

- **Tête relue** : `coord/ma-erreichbarkeit` @ `410ca576f`.
- **Kit complet** : `coord/mae-pose` @ `b79dcdc80` (`TABLEAU/POSE-MAE.md`).
- **Rien n'est posé.** Ces deux branches sont gelées pendant la relecture T9. Cette note vit sur la branche annexe `coord/mae-posenote`.

## Ordre

1. droits-fuites `20261106120000` … `120500`, puis **`120510`** (Ma-2, `coord/droits-fuites`).
2. `20261106120600` (A).
3. `20261106150200` (B).
4. `20261106150500` (C).
5. `20261106150700` (D, tour 10).
6. Le client (tour 10).

- 120510 ne touche rien de ce que lisent B et C (`dokumente_ablauf_pruefen`, `erinnerungen_select`, garde `waechter_uhr`). La contrainte est seulement d'ordre.
- C doit passer avant le client : sans elle, l'écriture de `state:wa_ohne` est refusée et les envois ne se soldent plus.
- Préalable : rejouer la requête `src`+`fd` de `ma_fristen_glocken` (attendus `c96419b5…` et `8d5494c8…`), comme convenu.

**Mode** : un fichier = une transaction.
```
psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f <fichier>
```
Puis inscrire la version au registre `supabase_migrations.schema_migrations`.

## Rejeu ×2 (pglite, 120510 comprise, codes nus)

**Méthode.** Je joue toutes les migrations du dépôt, avec 120510 copiée de `origin/coord/droits-fuites` (copie temporaire, retirée ensuite, jamais commitée), puis `seed.sql`. Je rejoue ensuite deux fois la paire **150200 → 150500**.

**Contrôles.** Après chaque rejeu, je compare :
- les comptages ci-dessous ;
- le catalogue des fonctions du lot et de `ma_fristen_glocken` : signature, `md5(prosrc)`, `md5(pg_get_functiondef)` et ACL.

**Résultats.**

| étape | comptages | catalogue | `bestaetigung_erinnern` |
|---|---|---|---|
| pose | référence | référence | — |
| rejeu 1 | identiques | identique | `gelaufen`, `ohne_liste_unlesbar=false` |
| rejeu 2 | identiques | identique | `gelaufen`, `ohne_liste_unlesbar=false` |

**`EXIT_NOTE=0`.** Script : annexe A (pour le rejouer : copier `20261106120510` dans `supabase/migrations/`, puis `node note.mjs` ; retirer la copie ensuite).

## Comptages de contrôle (à rejouer en lecture seule après la pose)

| contrôle | requête | attendu |
|---|---|---|
| fonctions du lot | `select count(*) from pg_proc where pronamespace='public'::regnamespace and proname in ('bestaetigung_offen','bestaetigung_erinnern','bestaetigung_offen_anwesend','bestaetigung_abwesenheiten','bestaetigung_iso_tag','bestaetigung_trim','bestaetigung_name_norm','bestaetigung_erinnerungen_woche')` | **8** |
| une seule signature de `bestaetigung_offen` | `select count(*) from pg_proc where pronamespace='public'::regnamespace and proname='bestaetigung_offen'` | **1** |
| ligne C | `select count(*) from app_state_schreibmatrix_ergaenzung where muster='state:wa_ohne'` | **1** |
| même droit que `state:wa` | `select (select recht from app_state_schreibmatrix_ergaenzung where muster='state:wa_ohne') = (select recht from app_state_schreibmatrix_ergaenzung where muster='state:wa')` | **true** |
| MA fermé | `select count(*) from app_state_ma_leseliste l where 'state:wa_ohne' like replace(l.muster,'*','%')` | **0** |
| aucun miroir | `select count(*) from kv_spiegel_quellen where schluessel='state:wa_ohne'` | **0** |
| droits de la RPC | `select count(*) from information_schema.routine_privileges where routine_name='bestaetigung_erinnerungen_woche' and grantee in ('authenticated','service_role')` | **2** |
| 120510 posée | `select count(*) from pg_proc where proname='waechter_uhr_ma2_garde'` | **1** |

Empreintes (`src` / `fd`) : celles du kit, §2.1 et §2.2. `bestaetigung_offen` = `cb33d85d…` / `41b328f5…` ; `bestaetigung_erinnern` = `a527b175…` / `93000d0d…`.

**Une fois le client parti**, ces deux comptages doivent rester à **0** :
```sql
select count(*) from jsonb_object_keys((select value::jsonb from app_state where key='state:wa')) k where k like 'ohne:%';
select count(*) from wochenplan_versand where woche_tag like 'ohne:%';
```

## Retour arrière

Il est dans le kit, §5 :
- **retirer C** : `delete … where muster='state:wa_ohne'`, seulement avec un client sans le tour 9 ;
- **retirer B** : rejouer A, puis les `drop` listés au §5 du kit.

## Annexe A — script du rejeu ×2 (pglite, sans réseau)

```js
process.env.TZ = "Europe/Berlin";
const R = "/home/user/josan-app"; process.chdir(R);
const { PGlite } = await import(R + "/node_modules/@electric-sql/pglite/dist/index.js");
const { pgcrypto } = await import(R + "/node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js");
const fs = await import("node:fs");
const { DECOR, SEED, migrationsListe, spielen } = await import(R + "/src/__tests__/bugs947/l15/_pglite-dekor.js");
const B = "20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql", C = "20261106150500_lauf4_wa_ohne_schluessel.sql";
const ZAEHL = {
  fonctions_lot: "select count(*)::int n from pg_proc where pronamespace='public'::regnamespace and proname in ('bestaetigung_offen','bestaetigung_erinnern','bestaetigung_offen_anwesend','bestaetigung_abwesenheiten','bestaetigung_iso_tag','bestaetigung_trim','bestaetigung_name_norm','bestaetigung_erinnerungen_woche')",
  offen_signatures: "select count(*)::int n from pg_proc where pronamespace='public'::regnamespace and proname='bestaetigung_offen'",
  ergaenzung_wa_ohne: "select count(*)::int n from public.app_state_schreibmatrix_ergaenzung where muster='state:wa_ohne'",
  meme_droit_que_wa: "select ((select recht from public.app_state_schreibmatrix_ergaenzung where muster='state:wa_ohne') = (select recht from public.app_state_schreibmatrix_ergaenzung where muster='state:wa'))::int n",
  ma_liste_blanche: "select count(*)::int n from public.app_state_ma_leseliste l where 'state:wa_ohne' like replace(l.muster,'*','%')",
  miroir_wa_ohne: "select count(*)::int n from public.kv_spiegel_quellen where schluessel='state:wa_ohne'",
  grants_rpc: "select count(*)::int n from information_schema.routine_privileges where routine_name='bestaetigung_erinnerungen_woche' and grantee in ('authenticated','service_role')",
  droits_fuites_120510: "select count(*)::int n from pg_proc where proname='waechter_uhr_ma2_garde'",
};
const KAT = `select p.oid::regprocedure::text, md5(p.prosrc), md5(pg_get_functiondef(p.oid)), coalesce(p.proacl::text,'') from pg_proc p where p.pronamespace='public'::regnamespace and (p.proname like 'bestaetigung\\_%' or p.proname='ma_fristen_glocken') order by 1`;
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(DECOR);
const liste = migrationsListe(); console.log("120510 dans la liste :", liste.includes("20261106120510_droits_fuites_ma2_ablauf_einsatzleiter.sql"), "ordre :", liste.filter((f) => f.startsWith("202611061")).join(" → "));
for (const f of liste) await spielen(db, f);
await db.exec(fs.readFileSync(SEED, "utf8"));
await db.query(`insert into public.app_state (key, value) values ('state:wa','{}'),('state:conf2','{}'),('state:wa_ohne','{}') on conflict (key) do update set value = excluded.value`);
const zaehlen = async () => { const o = {}; for (const [k, q] of Object.entries(ZAEHL)) o[k] = (await db.query(q)).rows[0].n; return o; };
const kat = async () => JSON.stringify((await db.query(KAT)).rows);
const z0 = await zaehlen(); const k0 = await kat(); console.log("pose :", JSON.stringify(z0));
let code = 0;
for (let i = 1; i <= 2; i++) {
  await spielen(db, B); await spielen(db, C);
  const z = await zaehlen(); const gleich = JSON.stringify(z) === JSON.stringify(z0) && (await kat()) === k0;
  const j = (await db.query(`select public.bestaetigung_erinnern(timestamptz '2026-11-10 09:00+01') j`)).rows[0].j;
  console.log(`rejeu ${i} (150200 → 150500) : comptages ${gleich ? "identiques" : "DIFFÉRENTS"} ; lauf=${j.lauf}, ohne_liste_unlesbar=${j.ohne_liste_unlesbar}`);
  if (!gleich || j.lauf !== "gelaufen") code = 1;
}
console.log(`EXIT_NOTE=${code}`); await db.close(); process.exit(code);
```
