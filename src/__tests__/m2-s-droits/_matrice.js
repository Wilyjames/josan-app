// ============================================================
//  M2.s-droits (11.11.2026) — LA MESURE de la matrice : chaque table et vue de
//  `public` × chaque colonne de SPALTEN × lire / insérer / modifier / supprimer,
//  ESSAYÉE (pas déduite du texte des policies) dans une transaction annulée.
//
//  Codes d'une case :
//    T   tout ce que la table contient (lire) / toutes les lignes (modifier, supprimer) / accepté (insérer)
//    P   une partie des lignes
//    0   aucune ligne (la RLS filtre) — pour insérer : refus RLS (42501 avec GRANT)
//    X   pas de GRANT (42501 avant la RLS)
//    E<code>  autre erreur (garde d'un trigger, contrainte) : le SQLSTATE nu
//  Deux variantes : `fremd` (la ligne d'un AUTRE : celle du seed ou une ligne de
//  synthèse) et `eigen` (les colonnes de propriétaire de la ligne portent
//  l'identité du compte ; heuristique NOMMÉE ci-dessous). Une case s'écrit
//  « fremd » ou « fremd→eigen » quand les deux diffèrent.
// ============================================================
import { KONTEN, SPALTEN } from "./_welt.js";

const q = async (db, s, p) => (await db.query(s, p)).rows;

/** Colonnes de propriétaire (heuristique) : par FK vers auth.users / profiles, ou par le nom. */
const EIGNER_NAME = /^(user_id|profil_id|profile_id|profil|konto|konto_id|uid|owner|owner_id|besitzer|autor|autor_id|erstellt_von|angelegt_von|geaendert_von|von|von_id|an|an_id|empfaenger|empfaenger_id|absender|absender_id|mitarbeiter_id|ma_id|ma|wer|akteur|akteur_id|actor|actor_id|sender|sender_id|mitglied|mitglied_id|teilnehmer|person|person_id|nutzer|nutzer_id|benutzer|benutzer_id|fahrer|fahrer_id|antragsteller|eigentuemer)$/;
const NAME_NAME = /^(name|ma_name|mitarbeiter_name|mitarbeiter|akteur_name|autor_name|von_name)$/;

const DUMMY = (c) => {
  const u = c.u, d = c.d;
  if (d === "ARRAY") return "'{}'";
  if (u === "uuid") return "'00000000-0000-4000-8000-00000000f001'";
  if (u === "jsonb" || u === "json") return "'{}'";
  if (u === "bool") return "false";
  if (/^(int2|int4|int8|numeric|float4|float8)$/.test(u)) return "1";
  if (u === "date") return "date '2026-11-02'";
  if (u === "timestamptz" || u === "timestamp") return "timestamptz '2026-11-02 08:00+00'";
  if (u === "time" || u === "timetz") return "time '08:00'";
  if (u === "interval") return "interval '1 hour'";
  if (u === "bytea") return "'\\x00'";
  if (u === "tstzrange") return "tstzrange('2026-11-02','2026-11-03')";
  if (u === "daterange") return "daterange('2026-11-02','2026-11-03')";
  if (u === "inet") return "'127.0.0.1'";
  if (c.enum0 != null) return `'${c.enum0}'`;
  return "'m2-fremd'";
};

/** Le catalogue : tables, vues, colonnes, droits de table. */
export async function katalog(db) {
  const rel = await q(db, `
    select c.relname t, c.relkind k, c.relrowsecurity rls, c.relforcerowsecurity erzwungen,
           coalesce(c.reloptions::text, '') opt, c.relispartition teil,
           (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) policies
      from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p','v','m') order by 1`);
  const cols = await q(db, `
    select a.attrelid::regclass::text rel, a.attname c, t.typname u,
           case when t.typcategory = 'A' then 'ARRAY' else '' end d, a.attnotnull nn, a.atthasdef hasdef,
           a.attgenerated <> '' gen, a.attidentity = 'a' ident_immer,
           (select e.enumlabel from pg_enum e where e.enumtypid = a.atttypid order by e.enumsortorder limit 1) enum0,
           exists (select 1 from pg_constraint k where k.conrelid = a.attrelid and k.contype = 'f' and a.attnum = any (k.conkey)
                     and k.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)) fk_konto
      from pg_attribute a join pg_type t on t.oid = a.atttypid join pg_class c on c.oid = a.attrelid
     where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p','v','m') and a.attnum > 0 and not a.attisdropped
     order by a.attrelid, a.attnum`);
  const je = {};
  for (const c of cols) (je[c.rel.replace(/^public\./, "").replace(/^"|"$/g, "")] ??= []).push(c);
  return rel.map((r) => ({ ...r, cols: je[r.t] || [] }));
}

/** Une ligne de synthèse dans chaque table VIDE (superutilisateur, triggers et FK coupés). Rend la liste des tables restées vides. */
export async function saeen(db, kat) {
  const leer = [];
  // Les tables « miroir » du KV jugent par la clé d'origine (policy app_state_lesbar(quelle) / (key)) : la ligne de
  // synthèse porte donc la VRAIE clé de sa table (tabellen_klassen.quelle_key), sinon elle mesurerait une clé inconnue.
  const qk = Object.fromEntries((await q(db, "select tabelle, quelle_key from public.tabellen_klassen where quelle_key is not null")).map((x) => [x.tabelle, x.quelle_key.replace(/\*/g, "m2x")]));
  await db.exec("set session_replication_role = replica");
  for (const r of kat) {
    if (r.k !== "r" && r.k !== "p") continue;
    const n = (await q(db, `select count(*)::int n from (select 1 from public."${r.t}" limit 1) x`))[0].n;
    if (n) continue;
    const pflicht = r.cols.filter((c) => !c.gen && !c.ident_immer && c.nn && !c.hasdef);
    const mitQuelle = (v) => (qk[r.t] ? [...v, ...r.cols.filter((c) => /^(quelle|key|quelle_key)$/.test(c.c) && !v.includes(c))] : v);
    const versuche = [mitQuelle(pflicht), r.cols.filter((c) => !c.gen && !c.ident_immer && (c.nn || !c.hasdef))];
    // une table partitionnée par mois (…_AAAA_MM) ne prend qu'une date de SON mois ; …_default une date hors de tout mois
    const mm = /_(\d{4})_(\d{2})$/.exec(r.t);
    const tag = mm ? `${mm[1]}-${mm[2]}-15` : /_default$/.test(r.t) ? "2031-01-15" : null;
    const wert = (c) => (tag && /^(date|timestamptz|timestamp)$/.test(c.u) ? `'${tag} 08:00+00'`
      : qk[r.t] && /^(quelle|key|quelle_key)$/.test(c.c) && c.u === "text" ? `'${qk[r.t]}'` : DUMMY(c));
    const sqlVon = (v) => (v.length ? `insert into public."${r.t}" (${v.map((c) => `"${c.c}"`).join(", ")}) values (${v.map(wert).join(", ")})`
      : `insert into public."${r.t}" default values`);
    let ok = false;
    for (const v of versuche) {
      try { await db.exec(sqlVon(v)); ok = true; break; } catch (e) { r.saatFehler = String(e.message || e).split("\n")[0]; }
    }
    if (!ok && !r.teil) {
      // les CHECK refusent la ligne de synthèse : on les lève LE TEMPS de la poser, puis on les remet (NOT VALID :
      // ils jugent de nouveau toute ligne NEUVE, donc l'essai d'insertion d'un compte les rencontre comme en vrai).
      const chk = await q(db, `select conname, pg_get_constraintdef(oid) def from pg_constraint where conrelid = $1::regclass and contype = 'c'`, [`public."${r.t}"`]);
      try {
        for (const k of chk) await db.exec(`alter table public."${r.t}" drop constraint "${k.conname}"`);
        for (const v of versuche) { try { await db.exec(sqlVon(v)); ok = true; break; } catch (e) { r.saatFehler = String(e.message || e).split("\n")[0]; } }
      } finally {
        for (const k of chk) await db.exec(`alter table public."${r.t}" add constraint "${k.conname}" ${k.def.replace(/ NOT VALID$/, "")} not valid`);
      }
    }
    if (!ok) leer.push(r.t);
  }
  await db.exec("set session_replication_role = origin");
  return leer;
}

async function rolleSetzen(db, sp) {
  if (sp === "anon") {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "anon" })]);
    await db.exec("set local role anon");
  } else {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[sp].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
  }
}

/** fn dans une transaction annulée ; rend { n } ou { code }. */
async function versuch(db, vor, sp, fn) {
  await db.exec("begin");
  try {
    if (vor) {
      await db.exec("set local session_replication_role = replica");
      try { await vor(); } catch { return { vorFehler: true }; }   // la variante ne se pose pas (CHECK, unicité) : pas de mesure
      await db.exec("set local session_replication_role = origin");
    }
    await rolleSetzen(db, sp);
    return { n: await fn() };
  } catch (e) { return { code: e.code || "?" }; } finally { await db.exec("rollback"); }
}

function eignerSql(r, sp) {
  if (sp === "anon") return null;
  const k = KONTEN[sp];
  const sets = [];
  for (const c of r.cols) {
    if (c.gen || c.d === "ARRAY") continue;
    if (c.u === "uuid" && (c.fk_konto || EIGNER_NAME.test(c.c))) sets.push(`"${c.c}" = '${k.sub}'`);
    else if ((c.u === "text" || c.u === "varchar") && EIGNER_NAME.test(c.c)) sets.push(`"${c.c}" = '${k.maId || k.sub}'`);
    else if ((c.u === "text" || c.u === "varchar") && NAME_NAME.test(c.c) && k.name) sets.push(`"${c.c}" = '${k.name}'`);
  }
  return sets.length ? `update public."${r.t}" set ${sets.join(", ")}` : null;
}

const klass = (res, total, grant) => {
  if (res.vorFehler) return null;
  if (res.code) return res.code === "42501" ? (grant ? "0" : "X") : `E${res.code}`;
  if (res.n === 0) return "0";
  return res.n >= total ? "T" : "P";
};

/** Mesure UNE relation pour UNE colonne (compte). Rend { L, I, M, S } ; chaque valeur « fremd » ou « fremd→eigen ». */
export async function messen(db, r, sp) {
  const rolle = sp === "anon" ? "anon" : "authenticated";
  const priv = (await q(db, `select has_table_privilege($1, $2, 'select') or has_any_column_privilege($1, $2, 'select') s,
      has_table_privilege($1, $2, 'insert') or has_any_column_privilege($1, $2, 'insert') i,
      has_table_privilege($1, $2, 'update') or has_any_column_privilege($1, $2, 'update') u,
      has_table_privilege($1, $2, 'delete') d`, [rolle, `public."${r.t}"`]))[0];
  const istTabelle = r.k === "r" || r.k === "p";
  const aus = {};
  if (!priv.s && !priv.i && !priv.u && !priv.d) return { L: "X", I: istTabelle ? "X" : "-", M: istTabelle ? "X" : "-", S: istTabelle ? "X" : "-" };
  const total = (await q(db, `select count(*)::int n from public."${r.t}"`))[0].n;
  const colPriv = async (art) => (await q(db, `select a.attname c from pg_attribute a where a.attrelid = $2::regclass and a.attnum > 0 and not a.attisdropped
      and has_column_privilege($1, a.attrelid, a.attnum, '${art}')`, [rolle, `public."${r.t}"`])).map((x) => x.c);
  const selCols = priv.s ? await colPriv("select") : [];
  const insCols = priv.i ? (await colPriv("insert")).filter((c) => { const k = r.cols.find((x) => x.c === c); return k && !k.gen && !k.ident_immer; }) : [];
  const updCols = priv.u ? (await colPriv("update")).filter((c) => { const k = r.cols.find((x) => x.c === c); return k && !k.gen && !k.ident_immer && selCols.includes(c); }) : [];
  const muster = istTabelle ? (await q(db, `select to_jsonb(t) j from public."${r.t}" t limit 1`))[0]?.j : null;
  const varianten = [["fremd", null]];
  const eig = istTabelle ? eignerSql(r, sp) : null;
  if (eig) varianten.push(["eigen", eig]);
  const je = { L: [], I: [], M: [], S: [] };
  for (const [, vorSql] of varianten) {
    const vor = vorSql ? () => db.exec(vorSql) : null;
    // LIRE
    je.L.push(!priv.s ? "X" : klass(await versuch(db, vor, sp, async () => (await q(db, `select count(${selCols.length ? `"${selCols[0]}"` : "*"})::int n from (select ${selCols.length ? `"${selCols[0]}"` : "1"} from public."${r.t}") x`))[0].n), total || 1, true));
    if (!istTabelle) { je.I.push("-"); je.M.push("-"); je.S.push("-"); continue; }
    // MODIFIER
    je.M.push(!priv.u || !updCols.length ? "X" : klass(await versuch(db, vor, sp, async () => (await db.query(`update public."${r.t}" set "${updCols[0]}" = "${updCols[0]}"`)).affectedRows), total || 1, true));
    // SUPPRIMER
    je.S.push(!priv.d ? "X" : klass(await versuch(db, vor, sp, async () => (await db.query(`delete from public."${r.t}"`)).affectedRows), total || 1, true));
    // INSÉRER : la ligne modèle (variante comprise) retirée puis réinsérée par le compte
    if (!priv.i || !insCols.length) { je.I.push("X"); continue; }
    if (!muster) { je.I.push("?"); continue; }
    let zeile = muster;
    const res = await versuch(db, async () => {
      if (vor) await vor();
      zeile = (await q(db, `select to_jsonb(t) j from public."${r.t}" t limit 1`))[0].j;
      await db.exec(`delete from public."${r.t}"`);
    }, sp, async () => (await db.query(`insert into public."${r.t}" (${insCols.map((c) => `"${c}"`).join(", ")})
        select ${insCols.map((c) => `"${c}"`).join(", ")} from jsonb_populate_record(null::public."${r.t}", $1::jsonb)`, [JSON.stringify(zeile)])).affectedRows);
    je.I.push(res.vorFehler ? null : res.code ? (res.code === "42501" ? "0" : `E${res.code}`) : "T");
  }
  for (const k of Object.keys(je)) aus[k] = je[k].length > 1 && je[k][1] != null && je[k][0] !== je[k][1] ? `${je[k][0]}→${je[k][1]}` : je[k][0];
  return aus;
}

/** Toute la matrice des tables : { relation: { compte: "L/I/M/S" } }. */
export async function matriceTabellen(db, kat, spalten = SPALTEN) {
  // PGlite perd un peu de pile à chaque erreur SQL (mesuré : « stack depth limit exceeded » après ~3000 refus) ;
  // la mesure en provoque des milliers, exprès. Réglage de la SESSION de mesure seulement.
  await db.exec("set max_stack_depth = '400MB'");
  const m = {};
  for (const r of kat) {
    m[r.t] = {};
    for (const sp of spalten) {
      let z;
      try { z = await messen(db, r, sp); } catch (e) { await db.exec("rollback").catch(() => {}); throw new Error(`${r.t} × ${sp} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
      m[r.t][sp] = `${z.L}/${z.I}/${z.M}/${z.S}`;
    }
  }
  return m;
}

// ------------------------------------------------------------------ KV (app_state)
/** Clés du client qui ne figurent dans aucune table de règles (relevé de src/ au 11.11, hors bancs). */
export const KV_ZUSATZ = ["state:ist", "state:ln", "state:verwaltung", "state:dokumente", "state:anwesen", "state:fuelreq", "state:notifv2",
  "state:qualis", "state:conf", "state:conf2", "state:chatindex", "state:durchfuehrung", "state:lohnsaetze", "state:eventlog", "state:hinweise",
  "state:tankbelegzuordnung", "state:fileindex", "state:material", "state:fuhrpark", "state:koordination", "state:msgs", "state:finanzen",
  "state:dateien_status", "state:rechnungzuordnung", "state:lohn", "state:zeitbefunde", "state:dispomsgs", "state:warueck", "state:wa",
  "state:lohnfreigabe", "state:buero", "state:baustellenfotos", "state:akten", "state:unterkunft", "state:notifstatus", "state:psaq",
  "state:personalakte", "state:nachweis", "state:dokumentationen", "state:anschlaege", "state:statistik", "state:sonstige_antraege",
  "state:dispoprofiles", "state:eventlog_archiv", "state:ln_postfach", "state:rechnreg", "state:projekte", "state:brett", "app:ui", "app:stammdaten",
  "state:planungsfaelle", "state:notation", "state:monatsabschluss", "state:lnanfragen", "state:elkontrolle", "state:verf",
  "state:unterkunft_zuordnungen", "state:lohnabschluss", "state:lnklaerung", "state:fahrgemeinschaften", "state:fahrgemeinschaft",
  "state:lohnsonderfall", "state:lohnkonfig", "state:lohnexporte", "state:fuelwk", "state:dateien_archiv", "state:baustelle_delete_audit",
  "state:lohnklaerung", "state:kaskade_journal", "state:erinner", "state:dokumentregister", "state:datencenter", "state:unterkunft_zahlungen",
  "state:dokumentregister_zeiger", "state:bueroabschluss", "state:brettack", "state:auditmappen", "state:anschlag_lesungen",
  "state:unterkunft_vertraege", "state:unterkunft_entscheidungen", "state:showroom", "state:nachtraege", "state:lohnkosten",
  "state:lohnkonditionen", "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaft_probleme", "state:azkkorrektur", "state:steuerfaelle",
  "state:statistik_entscheidungen", "state:sakrakanal", "state:distanzmatrix", "state:buerokonfig", "state:azkeinstellungen", "state:abschluss",
  "state:unterkunft_entscheidung_regeln", "state:sentinelle", "state:nichtkonformitaeten", "state:nachfassen", "state:ketten",
  "state:unterkunft_regeln", "state:statistik_wirtschaftregeln", "state:lehren", "state:fahrgemeinschaft_papierkorb", "state:eventlog_stand",
  "state:dossiers", "state:baustellenfotos_papierkorb", "state:bareme", "state:aufgabenerinnerung", "state:woerterbuch", "state:weeks",
  "state:statistik_befunde", "state:fahrgemeinschaft_regeln", "state:erloeszuordnung", "state:dokumentkatalog", "state:qm_freigaben",
  "state:kundenkataloge", "state:dokumentation_regeln", "state:smart", "state:admin_reset_audit", "state:team", "state:antraege",
  "plan:index", "plan:week:2026-W45", "plan:praesenz:2026-W45", "chat:konv:m2x", "chat:bilanz", "file:m2x", "foto:m2x", "file:dokp-m2x",
  "backup:admin_reset:latest", "backup:werksreset:latest", "backup:excel", "v2:read_from", "v2:write_to", "app:demoglobal", "app:modulnav:m2x",
  "team:alle", "team:gruppe:m2x", "dispo:gruppe", "dispo:dm:m2x", "dispo:master", "dispo:lohn", "dispo:material", "ma:anna-a", "ma:bernd-b",
  "sakra:m2x", "demo:state:msgs", "demo:app:stammdaten", "demo:file:m2x", "m2:unbekannt"];

export async function kvSchluessel(db) {
  const aus = new Set(KV_ZUSATZ);
  for (const [t, c] of [["app_state_lesematrix", "grundschluessel"], ["app_state_schreibmatrix", "grundschluessel"], ["app_state_schreibmatrix_ergaenzung", "muster"],
    ["app_state_ma_leseliste", "muster"], ["app_state_ma_schreibregel", "muster"], ["app_state_teilrecht", "grundschluessel"],
    ["app_state_eigen_spec", "grundschluessel"], ["app_state_feldgruppe", "grundschluessel"], ["tabellen_klassen", "quelle_key"]]) {
    for (const x of await q(db, `select distinct ${c} k from public.${t} where ${c} is not null`)) aus.add(String(x.k).replace(/\*/g, "m2x"));
  }
  return [...aus].sort();
}

/** { clé: { compte: "L/E" } } — L : la policy de lecture (app_state_lesbar), E : la porte d'écriture (app_state_schreibbar ;
 *  les gardes de contenu, teilrecht / feldprojektion / eigen, jugent ENSUITE la valeur écrite et ne sont pas mesurées ici). */
export async function matriceKv(db, keys, spalten = SPALTEN) {
  const m = {};
  for (const k of keys) m[k] = {};
  for (const sp of spalten) {
    await db.exec("begin");
    try {
      await rolleSetzen(db, sp);
      for (const k of keys) {
        let z;
        await db.exec("savepoint s");
        try { const r = (await q(db, "select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) e", [k]))[0]; z = `${r.l ? "L" : "-"}${r.e ? "E" : "-"}`; }
        catch (e) { await db.exec("rollback to savepoint s"); z = e.code === "42501" ? "X" : `E${e.code}`; }
        m[k][sp] = z;
      }
    } finally { await db.exec("rollback"); }
  }
  return m;
}

// ------------------------------------------------------------------ STORAGE (bucket kv-dateien)
export const STORAGE_NAMEN = ["file:m2x", "foto:m2x", "file:dokp-m2x", "demo:file:m2x", "state:lohn", "m2/unbekannt.json"];
/** { "bucket/nom": { compte: "L/I/M/S" } } : un objet d'un AUTRE posé par le superutilisateur, puis essayé. */
export async function matriceStorage(db, spalten = SPALTEN) {
  const m = {};
  await db.exec("delete from storage.objects where name = any ($$" + "{" + STORAGE_NAMEN.map((n) => `"${n}"`).join(",") + "}" + "$$::text[])");
  for (const n of STORAGE_NAMEN) {
    await db.query("insert into storage.objects (bucket_id, name, metadata) values ('kv-dateien', $1, '{}')", [n]);
    m[`kv-dateien/${n}`] = {};
    for (const sp of spalten) {
      const L = await versuch(db, null, sp, async () => (await q(db, "select count(*)::int n from storage.objects where bucket_id = 'kv-dateien' and name = $1", [n]))[0].n);
      const M = await versuch(db, null, sp, async () => (await db.query("update storage.objects set metadata = '{}' where bucket_id = 'kv-dateien' and name = $1", [n])).affectedRows);
      const S = await versuch(db, null, sp, async () => (await db.query("delete from storage.objects where bucket_id = 'kv-dateien' and name = $1", [n])).affectedRows);
      const I = await versuch(db, () => db.query("delete from storage.objects where name = $1", [n]), sp,
        async () => (await db.query("insert into storage.objects (bucket_id, name, metadata) values ('kv-dateien', $1, '{}')", [n])).affectedRows);
      const k = (r) => (r.code ? (r.code === "42501" ? "0" : `E${r.code}`) : r.n ? "T" : "0");
      m[`kv-dateien/${n}`][sp] = `${k(L)}/${k(I)}/${k(M)}/${k(S)}`;
    }
  }
  // la mesure ne laisse rien : un objet du bucket change le jugement KV de file:* (pièce « neuve » ou non)
  await db.query("delete from storage.objects where bucket_id = 'kv-dateien' and name = any ($1::text[])", [STORAGE_NAMEN]);
  return m;
}

// ------------------------------------------------------------------ RPC security definer
const ARG = (typ) => {
  const t = typ.replace(/^public\./, "");
  if (/\[\]$/.test(t)) return `'{}'::${typ}`;
  if (t === "uuid") return "'00000000-0000-4000-8000-00000000f001'::uuid";
  if (t === "jsonb" || t === "json") return `'{}'::${t}`;
  if (t === "boolean") return "false";
  if (/^(smallint|integer|bigint|numeric|real|double precision)$/.test(t)) return `1::${t}`;
  if (t === "date") return "date '2026-11-02'";
  if (/^timestamp/.test(t)) return "timestamptz '2026-11-02 08:00+00'";
  if (/^time/.test(t)) return "time '08:00'";
  if (t === "interval") return "interval '1 hour'";
  if (t === "text" || t === "character varying" || t === "name") return "'m2x'";
  return `null::${typ}`;
};
/** Les fonctions SECURITY DEFINER de public que `authenticated` peut exécuter (hors triggers). */
export async function rpcListe(db) {
  return q(db, `select p.oid::int oid, p.proname f, pg_get_function_identity_arguments(p.oid) args,
      (select coalesce(array_agg(format_type(t, null) order by o), '{}') from unnest(p.proargtypes::oid[]) with ordinality x(t, o))::text[] typen,
      p.proretset srf, pg_get_function_result(p.oid) res
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef and p.prokind = 'f'
      and pg_get_function_result(p.oid) <> 'trigger' and has_function_privilege('authenticated', p.oid, 'execute') order by 2, 3`);
}
/** { "f(args)": { compte: code } } — appel à arguments NEUTRES (aucune cible réelle), transaction annulée.
 *  X : 42501 (refus) ; T : rend quelque chose ; N : rend null / faux / vide ; E<code> : autre erreur (souvent l'argument neutre). */
export async function matriceRpc(db, liste) {
  const m = {};
  for (const f of liste) {
    const name = `${f.f}(${f.args})`;
    m[name] = {};
    const aufruf = `public."${f.f}"(${f.typen.map(ARG).join(", ")})`;
    const sql = f.srf ? `select count(*)::int n from ${aufruf}` : `select to_jsonb(${aufruf}) j`;
    for (const sp of SPALTEN) {
      const r = await versuch(db, null, sp, async () => {
        const z = (await q(db, sql))[0];
        if (f.srf) return z.n;
        const j = z.j;
        return j == null || j === false || j === "" || (Array.isArray(j) && !j.length) || (typeof j === "object" && !Array.isArray(j) && !Object.keys(j).length) ? 0 : 1;
      });
      m[name][sp] = r.code ? (r.code === "42501" ? "X" : `E${r.code}`) : r.n ? "T" : "N";
    }
  }
  return m;
}
