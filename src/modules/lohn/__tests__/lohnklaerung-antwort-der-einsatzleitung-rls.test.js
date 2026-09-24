// ============================================================
//  BLOC 13 · L'EINSATZLEITUNG RÉPOND AU LOHNBÜRO — ET À RIEN D'AUTRE DANS
//  LA PAIE. Banc PGlite de 20260924070000_lohnklaerung_antwort_der_einsatzleitung.sql.
//
//  CE QUI L'A FAIT NAÎTRE (24.09.2026, tour 5 du bloc BE, ancre
//  einsatzleiter-durch-klaerung-lohn) : « 💬 Antworten » sur un cas « Frage
//  gesendet », 240 s d'attente, le cas toujours là, et l'écran qui dit
//  « Kollision: state:lohnklaerung ». Ce n'était pas une collision : la policy
//  `app_state_aendern` filtrait la ligne (Q23 : l'Einsatzleitung LIT la paie,
//  elle ne l'ÉCRIT pas), l'UPDATE du compare-and-swap touchait zéro ligne, et
//  le client (src/supabase.js:240-247) lit « zéro ligne » comme une collision.
//  ⓪ rejoue cette cause sur une base SANS la migration.
//
//  CE QUE CE BANC PROUVE, SUR UN VRAI POSTGRES (en mémoire, aucun accès à une
//  base d'exploitation) : la migration se rejoue ; le droit neuf n'ouvre QUE
//  `state:lohnklaerung` ; le trigger n'y laisse passer, pour l'Einsatzleitung,
//  QUE la réponse à UNE question ouverte — l'écriture exacte que fait
//  `lohnKlaerungRepository.antworten` (lohn/klaerung.js:541-556), numéros qui
//  naissent compris (`nummeriert`) ; tout autre changement est refusé en
//  42501, y compris renommer ou effacer la ligne, ou déplacer la version
//  (l'horodatage envoyé, lui, est remplacé par celui du serveur). Les
//  numéros qui naissent sont ceux que rend la VRAIE
//  `nummeriert`, importée ici : le banc ne recopie pas sa règle. ⑤ joue la
//  CHAÎNE entière comme en production : rôle Postgres `authenticated`, claims
//  JWT, RLS et policies du staging (lues le 24.09), puis le trigger.
//  Il ne dit PAS que la migration est appliquée : c'est un geste de la
//  session principale (scripts/v10/balayage/migration-anwenden.mjs).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { nummeriert } from "../klaerung.js";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const lies = (n) => fs.readFileSync(path.join(MIG, n), "utf8");
const DATEI = "20260924070000_lohnklaerung_antwort_der_einsatzleitung.sql";
const NEU = lies(DATEI);
const KLAERUNG = fs.readFileSync(path.resolve(process.cwd(), "src", "modules", "lohn", "klaerung.js"), "utf8");

// L'ordre du dépôt : la serrure d'origine, Q23, le préfixe demo:, app:ui.
const KETTE = [
  "20260813120000_app_state_lohn_rollen.sql",
  "20260902190000_q23_lohn_lesen_einsatzleitung.sql",
  "20260912130000_demo_praefix_umgeht_lohn_und_personal_nicht_mehr.sql",
  "20260913110000_nur_der_master_setzt_den_hausstandard.sql",
];
// Le trigger voisin sur la même table (S35), appliqué EN ENTIER : les deux
// portes doivent cohabiter.
const S35 = "20260905093000_s35_dokumentregel_serverseitig.sql";

/** Ce qu'un PGlite nu peut porter d'une migration de la chaîne : les droits
 *  et les fonctions du prédicat (même découpe que le banc Q15/n°370). */
function nurPraedikat(sql) {
  return [
    ...(sql.match(/insert into public\.role_permissions[\s\S]*?;/g) || []),
    ...(sql.match(/create or replace function public\.app_state_[a-z_]+\(p_key text\)[\s\S]*?\$\$;/g) || []),
  ];
}

const KEY = "state:lohnklaerung";
const quote = (s) => "'" + String(s).replace(/'/g, "''") + "'";

/** Une base montée comme le staging : table, permissions, lecteurs de JWT
 *  (corps du staging, 24.09 : `user_role` dans `request.jwt.claims`), la
 *  chaîne des prédicats, S35, puis RLS et les trois policies d'app_state
 *  telles que pg_policies les rend au staging. */
async function aufbauen({ mitMigration }) {
  const d = new PGlite();
  await d.exec(`
    create schema if not exists public;
    do $r$ begin
      if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
      if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
      if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role bypassrls; end if;
    end $r$;
    -- Comme Supabase : toute fonction neuve du schéma public naît exécutable
    -- par anon, authenticated et service_role. Sans cette ligne, oublier le
    -- « revoke … from anon » passerait inaperçu ici.
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
    create table public.app_state (key text primary key, value text,
      updated_at timestamptz default now(), version bigint not null default 0);
    create table public.role_permissions (rolle text not null, permission text not null, primary key (rolle, permission));
    create or replace function public.jwt_rolle() returns text
      language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'user_role' $$;
    create or replace function public.authorize(p_permission text) returns boolean
      language sql stable security definer set search_path to 'public', 'pg_temp' as $$
        select exists (select 1 from public.role_permissions rp
          where rp.permission = p_permission and rp.rolle::text = public.jwt_rolle()) $$;
  `);
  for (const f of KETTE) for (const s of nurPraedikat(lies(f))) await d.exec(s);
  await d.exec(lies(S35));
  await d.exec(`
    alter table public.app_state enable row level security;
    create policy app_state_lesen on public.app_state for select to authenticated
      using (public.app_state_lesbar(key));
    create policy app_state_einfuegen on public.app_state for insert to authenticated
      with check (public.app_state_schreibbar(key));
    create policy app_state_aendern on public.app_state for update to authenticated
      using (public.app_state_schreibbar(key)) with check (public.app_state_schreibbar(key));
    grant select, insert, update, delete on public.app_state to authenticated;
    grant all on public.app_state to service_role;
  `);
  if (mitMigration) {
    await d.exec(NEU);   // 1re application
    await d.exec(NEU);   // 2e application — IDEMPOTENCE
  }
  return d;
}

let db;
let dbVorher;

/** Le serveur : superutilisateur, sans JWT (ce que fait la porte SQL). */
async function alsServer(d = db) {
  await d.exec("reset role");
  await d.exec(`select set_config('request.jwt.claims', '', false);`);
}
/** LE TRIGGER SEUL : des claims de ce rôle, mais la session reste celle du
 *  propriétaire, que la RLS ne filtre pas. Ce qui est refusé ici l'est par
 *  le trigger, et par lui seul. */
async function alsRolle(rolle, d = db) {
  await d.exec("reset role");
  await d.exec(`select set_config('request.jwt.claims', ${quote(JSON.stringify({ role: "authenticated", user_role: rolle }))}, false);`);
}
/** LA CHAÎNE : ce que fait PostgREST — rôle `authenticated` + claims JWT. */
async function alsClient(rolle, d = db) {
  await alsRolle(rolle, d);
  await d.exec("set role authenticated");
}
async function alsServiceRole(d = db) {
  await d.exec("reset role");
  await d.exec(`select set_config('request.jwt.claims', ${quote(JSON.stringify({ role: "service_role" }))}, false);`);
  await d.exec("set role service_role");
}

async function versionVon(key, d = db) {
  const r = await d.query(`select version from public.app_state where key = $1`, [key]);
  return r.rows.length ? Number(r.rows[0].version) : -1;
}
/** L'écriture du client en compare-and-swap (src/supabase.js:236-247). Rend
 *  null si elle passe, « zero ligne » si la RLS l'a filtrée, le message du
 *  refus sinon. `v` : la version lue AVANT de changer de rôle. */
async function casSchreiben(liste, { d = db, key = KEY, v } = {}) {
  const ver = v !== undefined ? v : await versionVon(key, d);
  try {
    const r = await d.query(
      `update public.app_state set value = $1, version = version + 1, updated_at = now()
         where key = $2 and version = $3 returning version`,
      [JSON.stringify(liste), key, ver]);
    return r.rows.length ? null : "zero ligne";
  } catch (e) { return String(e.message || e); }
}
/** L'écriture inconditionnelle (upsert PostgREST). */
async function upsertSchreiben(liste, { d = db, key = KEY } = {}) {
  try {
    await d.query(
      `insert into public.app_state (key, value, version) values ($1, $2, 1)
         on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
      [key, JSON.stringify(liste)]);
    return null;
  } catch (e) { return String(e.message || e); }
}
async function roh(sql, params = [], d = db) {
  try { const r = await d.query(sql, params); return { n: r.affectedRows ?? r.rows.length, f: null }; }
  catch (e) { return { n: 0, f: String(e.message || e) }; }
}
/** Ce que la base porte, lu par le serveur (pas par le rôle joué). */
async function gelesen(key = KEY, d = db) {
  await alsServer(d);
  const r = await d.query(`select value from public.app_state where key = $1`, [key]);
  return r.rows.length ? JSON.parse(r.rows[0].value) : null;
}

/** Le décor : deux cas, l'un attend sa réponse (SANS numéro : un cas d'avant
 *  le 05.09, que la première écriture numérote), l'autre est déjà répondu. */
const FRAGE = { id: "k-a", name: "M03 Camille Perrin", monat: "2026-10", schicht: "BE-LOHN-S68 · 2026-10-07",
  grund: "⚖ BE-LOHN-S68 : Pruefung der Abbildung", status: "Frage gesendet", frage: "War der Mitarbeiter wirklich auf der Baustelle?",
  frageTs: "2026-10-07T08:08:00.000Z", antwort: null, antwortVon: null, antwortTs: null,
  entscheidung: null, geklaertVon: null, geklaertTs: null, freigegebenVon: null, freigabeTs: null,
  von: "Lohn", createdAt: "2026-10-07T08:00:00.000Z" };
const ANDERER = { ...FRAGE, id: "k-b", name: "M04 Oliver Grant", nummer: "K-2026-10-001", status: "Antwort erhalten",
  antwort: "ja", antwortVon: "Einsatzleitung", antwortTs: "2026-10-07T09:00:00.000Z" };
const DECOR = [FRAGE, ANDERER];
async function decor(liste = DECOR, { d = db, key = KEY } = {}) {
  await alsServer(d);
  await d.query(`delete from public.app_state where key = $1`, [key]);
  await d.query(`insert into public.app_state (key, value, version) values ($1, $2, 7)`, [key, JSON.stringify(liste)]);
}
/** Ce qu'écrit `antworten` : la liste NUMÉROTÉE (le numéro qui naît), le cas
 *  visé avec ses quatre champs — rien d'autre (klaerung.js:541-549). */
const antwortListe = (liste, id, text) => liste.map((x) => (x.nummer ? x : { ...x, nummer: "K-2026-10-002" }))
  .map((x) => (x.id === id ? { ...x, antwort: text, antwortVon: "p-rolle-einsatzleiter", antwortTs: "2026-10-07T10:10:00.000Z", status: "Antwort erhalten" } : x));
const unveraendert = async (key = KEY, soll = DECOR) => JSON.stringify(await gelesen(key)) === JSON.stringify(soll);

beforeAll(async () => {
  db = await aufbauen({ mitMigration: true });
  dbVorher = await aufbauen({ mitMigration: false });
}, 90000);

afterAll(async () => {
  if (db) await db.close();
  if (dbVorher) await dbVorher.close();
});

describe("⓪ la cause, rejouée sur une base SANS la migration", () => {
  it("la réponse de l'Einsatzleitung touche ZÉRO ligne, sans erreur — le « Kollision » de l'écran", async () => {
    await decor(DECOR, { d: dbVorher });
    const v = await versionVon(KEY, dbVorher);
    await alsClient("einsatzleiter", dbVorher);
    expect(await casSchreiben(antwortListe(DECOR, "k-a", "ja"), { d: dbVorher, v })).toBe("zero ligne");
    // … alors qu'elle LIT bien la clé (Q23) : c'est l'écriture seule qui manque.
    const r = await dbVorher.query(`select count(*)::int as n from public.app_state where key = $1`, [KEY]);
    expect(r.rows[0].n).toBe(1);
    await alsServer(dbVorher);
  });
});

describe("① la migration se rejoue sans rien doubler", () => {
  it("le droit étroit n'est posé qu'une fois, à l'Einsatzleitung seule", async () => {
    await alsServer();
    const r = await db.query(`select rolle, count(*)::int as n from public.role_permissions
      where permission = 'lohnklaerung.antworten' group by 1`);
    expect(r.rows).toEqual([{ rolle: "einsatzleiter", n: 1 }]);
  });
  it("le trigger existe une SEULE fois sur app_state, en insert, update ET delete", async () => {
    const r = await db.query(`select tgname, pg_get_triggerdef(oid) as def from pg_trigger
      where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname = 'trg_20_lohnklaerung_nur_die_antwort'`);
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].def).toMatch(/BEFORE INSERT OR DELETE OR UPDATE/);
  });
  it("la fonction du trigger : security definer, search_path figé, ni public ni anon ne l'exécutent", async () => {
    const r = await db.query(`select p.prosecdef, array_to_string(p.proconfig, ' ') as konfig,
        has_function_privilege('anon', p.oid, 'execute') as anon,
        has_function_privilege('authenticated', p.oid, 'execute') as auth,
        coalesce(array_to_string(p.proacl, ' '), '') as acl
      from pg_proc p where p.proname = 'lohnklaerung_nur_die_antwort'`);
    expect(r.rows).toHaveLength(1);
    const f = r.rows[0];
    expect(f.prosecdef).toBe(true);
    expect(f.konfig).toMatch(/search_path=public, pg_temp/);
    expect(f.anon).toBe(false);
    expect(f.auth).toBe(true);
    expect(f.acl).not.toMatch(/(^|\s)=X/);   // aucune entrée PUBLIC
  });
  it("la migration n'accorde rien d'autre : un seul couple, aucune policy, jamais lohn.write à l'Einsatzleitung", () => {
    const paare = [...NEU.matchAll(/\(\s*'([a-z_]+)'\s*,\s*'([a-z_.]+)'\s*\)/g)].map((m) => m[1] + ":" + m[2]);
    expect(paare).toEqual(["einsatzleiter:lohnklaerung.antworten"]);
    expect(NEU).not.toMatch(/create policy|alter policy|drop policy/i);
    expect(NEU).not.toMatch(/'einsatzleiter',\s*'lohn\.write'/);
    expect(NEU).not.toMatch(/function public\.app_state_lesbar/);
  });
  it("l'ordre du fichier : la porte, puis le droit, puis le prédicat — interrompue, la migration ne laisse rien d'ouvert", () => {
    const porte = NEU.indexOf("create trigger trg_20_lohnklaerung_nur_die_antwort");
    const droit = NEU.indexOf("insert into public.role_permissions");
    const praedikat = NEU.indexOf("create or replace function public.app_state_schreibbar");
    expect(porte).toBeGreaterThan(0);
    expect(droit).toBeGreaterThan(porte);
    expect(praedikat).toBeGreaterThan(droit);
  });
});

describe("② le prédicat d'écriture : une clé de plus pour l'Einsatzleitung, pas une de plus", () => {
  const darf = async (rolle, key) => {
    await alsRolle(rolle);
    return (await db.query(`select public.app_state_schreibbar($1) as ok`, [key])).rows[0].ok;
  };
  it("l'Einsatzleitung écrit state:lohnklaerung (et son double demo:), rien d'autre de la paie", async () => {
    expect(await darf("einsatzleiter", KEY)).toBe(true);
    expect(await darf("einsatzleiter", "demo:" + KEY)).toBe(true);
    for (const k of ["state:lohn", "state:lohnsaetze", "state:nachweis", "state:buero", "state:lohnabschluss",
      "state:lohnfreigabe", "state:lohnkosten", "demo:state:lohn"]) {
      expect(await darf("einsatzleiter", k), k).toBe(false);
    }
  });
  it("les métiers de la paie écrivent comme la veille ; les autres profils toujours pas", async () => {
    for (const r of ["lohn", "geschaeftsfuehrung", "administrator"]) expect(await darf(r, KEY), r).toBe(true);
    for (const r of ["teamleiter", "statistiker", "projektmanager", "verwaltung", "kraftstoff", "mitarbeiter"]) {
      expect(await darf(r, KEY), r).toBe(false);
    }
  });
  it("les branches du 13.09 sont intactes (app:ui, state:verwaltung, repli sur la lecture)", async () => {
    expect(await darf("einsatzleiter", "app:ui")).toBe(false);
    expect(await darf("administrator", "app:ui")).toBe(true);
    expect(await darf("einsatzleiter", "state:verwaltung")).toBe(false);
    expect(await darf("einsatzleiter", "state:plan")).toBe(true);
  });
});

describe("③ le trigger : répondre à UNE question ouverte, et rien d'autre", () => {
  it("la réponse exacte de `antworten` passe, en compare-and-swap comme en upsert", async () => {
    await decor();
    await alsRolle("einsatzleiter");
    expect(await casSchreiben(antwortListe(DECOR, "k-a", "die Schicht wurde geleistet"))).toBeNull();
    const l = await gelesen();
    expect(l[0].status).toBe("Antwort erhalten");
    expect(l[0].antwort).toBe("die Schicht wurde geleistet");
    expect(l[0].nummer).toBe("K-2026-10-002");
    expect(l[1]).toEqual(ANDERER);
    await decor();
    await alsRolle("einsatzleiter");
    expect(await upsertSchreiben(antwortListe(DECOR, "k-a", "ja"))).toBeNull();
    // L'upsert de repli de l'app (src/supabase.js:263-264) : sans version,
    // avec l'horodatage du poste. La version reste, l'horodatage est le serveur.
    await decor();
    await alsRolle("einsatzleiter");
    expect((await roh(`insert into public.app_state (key, value, updated_at) values ($1, $2, '1970-01-01')
      on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at`,
    [KEY, JSON.stringify(antwortListe(DECOR, "k-a", "ja"))])).f).toBeNull();
    expect(await versionVon(KEY)).toBe(7);
    expect((await gelesen())[0].status).toBe("Antwort erhalten");
    const j = (await db.query(`select extract(year from updated_at)::int as j from public.app_state where key = $1`, [KEY])).rows[0].j;
    expect(j).toBeGreaterThan(2000);
  });
  it("le double demo: suit la même règle", async () => {
    const DK = "demo:" + KEY;
    await decor(DECOR, { key: DK });
    await alsRolle("einsatzleiter");
    expect(await casSchreiben(antwortListe(DECOR, "k-a", "ja"), { key: DK })).toBeNull();
    await decor(DECOR, { key: DK });
    await alsRolle("einsatzleiter");
    expect(await casSchreiben([FRAGE, { ...ANDERER, antwort: "nein" }], { key: DK })).toMatch(/Keine Berechtigung/);
    expect(await unveraendert(DK)).toBe(true);
  });

  const refus = async (liste, wie = casSchreiben, start = DECOR) => {
    await decor(start);
    await alsRolle("einsatzleiter");
    const f = await wie(liste);
    return { f, unveraendert: await unveraendert(KEY, start) };
  };
  it("toucher un AUTRE cas, déjà répondu : refusé, rien n'a bougé", async () => {
    const r = await refus([FRAGE, { ...ANDERER, antwort: "nein" }]);
    expect(r.f).toMatch(/Keine Berechtigung/);
    expect(r.unveraendert).toBe(true);
  });
  it("répondre ET réécrire le motif du Lohnbüro, ou ajouter un champ : refusé", async () => {
    const grund = antwortListe(DECOR, "k-a", "ja").map((x) => (x.id === "k-a" ? { ...x, grund: "anders" } : x));
    expect((await refus(grund)).f).toMatch(/Keine Berechtigung/);
    const feld = antwortListe(DECOR, "k-a", "ja").map((x) => (x.id === "k-a" ? { ...x, freigegeben: true } : x));
    expect((await refus(feld)).f).toMatch(/Keine Berechtigung/);
    const weg = antwortListe(DECOR, "k-a", "ja").map((x) => { if (x.id !== "k-a") return x; const { frage, ...rest } = x; void frage; return rest; });
    expect((await refus(weg)).f).toMatch(/Keine Berechtigung/);
  });
  it("répondre à une question ET toucher un autre cas dans la même écriture : refusé", async () => {
    const liste = antwortListe(DECOR, "k-a", "ja").map((x) => (x.id === "k-b" ? { ...x, antwort: "nein" } : x));
    const r = await refus(liste);
    expect(r.f).toMatch(/Keine Berechtigung/);
    expect(r.unveraendert).toBe(true);
  });
  it("trancher le cas (geklärt, Freigabe) : refusé — c'est le métier du Lohnbüro", async () => {
    expect((await refus([{ ...FRAGE, status: "geklärt", entscheidung: "ok", geklaertVon: "EL" }, ANDERER])).f).toMatch(/nur eine offene Frage/);
    expect((await refus([{ ...FRAGE, status: "für Lohn freigegeben" }, ANDERER])).f).toMatch(/nur eine offene Frage/);
    expect((await refus([{ ...FRAGE, antwort: "ja", status: "geklärt" }, ANDERER])).f).toMatch(/nur eine offene Frage/);
  });
  it("répondre à un cas dont la question n'est PAS ouverte : refusé", async () => {
    const offen = { ...FRAGE, status: "Klärung erforderlich" };
    const liste = [{ ...offen, nummer: "K-2026-10-002", antwort: "ja", antwortVon: "EL", antwortTs: "t", status: "Antwort erhalten" }, ANDERER];
    expect((await refus(liste, casSchreiben, [offen, ANDERER])).f).toMatch(/nur eine offene Frage/);
  });
  it("une réponse vide, faite d'espaces, ou qui n'est pas un texte : refusée, pour ce motif", async () => {
    for (const leer of ["", "  ", "\n\t "]) {
      expect((await refus(antwortListe(DECOR, "k-a", leer))).f, JSON.stringify(leer)).toMatch(/Antwort ist Pflicht/);
    }
    for (const kein of [null, 42, { text: "ja" }, ["ja"]]) {
      expect((await refus(antwortListe(DECOR, "k-a", kein))).f, JSON.stringify(kein)).toMatch(/Antwort ist Pflicht/);
    }
  });
  it("ajouter, retirer, déplacer un cas, ou changer un numéro déjà posé : refusé", async () => {
    expect((await refus([FRAGE, ANDERER, { ...FRAGE, id: "k-c" }])).f).toMatch(/Keine Berechtigung/);
    expect((await refus([FRAGE])).f).toMatch(/Keine Berechtigung/);
    expect((await refus([ANDERER, FRAGE])).f).toMatch(/Keine Berechtigung/);
    expect((await refus([FRAGE, { ...ANDERER, nummer: "K-2026-10-099" }])).f).toMatch(/Keine Berechtigung/);
    expect((await refus({ faelle: DECOR })).f).toMatch(/Keine Berechtigung/);
    expect((await refus("pas du json", async (x) => {
      try { await db.query(`update public.app_state set value = $1 where key = $2`, [x, KEY]); return null; }
      catch (e) { return String(e.message || e); }
    })).f).toMatch(/Keine Berechtigung/);
  });
  it("répondre à DEUX questions d'un coup : refusé (un geste, un cas)", async () => {
    const zwei = [FRAGE, { ...ANDERER, status: "Frage gesendet", antwort: null, antwortVon: null, antwortTs: null }];
    const liste = zwei.map((x) => ({ ...x, antwort: "ja", antwortVon: "EL", antwortTs: "t", status: "Antwort erhalten", nummer: x.nummer || "K-2026-10-002" }));
    expect((await refus(liste, casSchreiben, zwei)).f).toMatch(/nicht zwei Fälle auf einmal/);
  });
  it("le numéro qui NAÎT : la liste que rend la VRAIE `nummeriert` passe, quel que soit l'ancien numéro qu'elle remplace", async () => {
    // « -000 » : `nummerLauf` lit un compteur nul, donc AUCUN numéro, et
    // `nummeriert` le remplace. Le premier jet le tenait pour valide et
    // refusait cette réponse à chaque essai.
    for (const alt of [undefined, "", null, "   ", "X-1", 7, "K-2026-10-000", "K-2026-10-0000"]) {
      const start = [{ ...FRAGE, nummer: alt }, ANDERER];
      const numeriert = nummeriert(start);
      expect(numeriert[0].nummer, JSON.stringify(alt)).toBe("K-2026-10-002");
      await decor(start);
      await alsRolle("einsatzleiter");
      const liste = numeriert.map((x) => (x.id === "k-a"
        ? { ...x, antwort: "ja", antwortVon: "Einsatzleitung", antwortTs: "2026-10-07T10:10:00.000Z", status: "Antwort erhalten" } : x));
      expect(await casSchreiben(liste), JSON.stringify(alt)).toBeNull();
      expect((await gelesen())[0].nummer).toBe("K-2026-10-002");
    }
    // Un numéro valide, lui, ne bouge pas — `nummeriert` le garde, le trigger aussi.
    expect(nummeriert([ANDERER])[0].nummer).toBe("K-2026-10-001");
  });
  it("le numéro qui NAÎT : admis là où `nummeriert` le poserait, et seulement au bon format", async () => {
    // Numéroter sans répondre : c'est ce que fige la première écriture.
    await decor();
    await alsRolle("einsatzleiter");
    expect(await casSchreiben([{ ...FRAGE, nummer: "K-2026-10-002" }, ANDERER])).toBeNull();
    // Un numéro vide ou nul n'est pas un numéro : `nummeriert` le remplace.
    for (const alt of ["", null, "   "]) {
      const start = [{ ...FRAGE, nummer: alt }, ANDERER];
      await decor(start);
      await alsRolle("einsatzleiter");
      expect(await casSchreiben(antwortListe([{ ...FRAGE }, ANDERER], "k-a", "ja")), JSON.stringify(alt)).toBeNull();
    }
    // Un « numéro » hors format ne naît pas, ni un compteur nul.
    expect((await refus([{ ...FRAGE, nummer: "X-1" }, ANDERER])).f).toMatch(/Keine Berechtigung/);
    expect((await refus([{ ...FRAGE, nummer: 7 }, ANDERER])).f).toMatch(/Keine Berechtigung/);
    expect((await refus([{ ...FRAGE, nummer: "K-2026-10-000" }, ANDERER])).f).toMatch(/Keine Berechtigung/);
  });
  it("le numéro qui naît n'est celui d'aucun autre cas (jamais deux fois le même)", async () => {
    expect((await refus([{ ...FRAGE, nummer: "K-2026-10-001" }, ANDERER])).f).toMatch(/nicht doppelt/);
    const zwei = [{ ...FRAGE, id: "k-x" }, { ...FRAGE, id: "k-y" }];
    expect((await refus(zwei.map((x) => ({ ...x, nummer: "K-2026-10-005" })), casSchreiben, zwei)).f).toMatch(/nicht doppelt/);
    // Deux numéros distincts qui naissent ensemble : admis, c'est `nummeriert`.
    await decor(zwei);
    await alsRolle("einsatzleiter");
    expect(await casSchreiben(zwei.map((x, i) => ({ ...x, nummer: "K-2026-10-00" + (5 + i) })))).toBeNull();
  });
  it("la version : inchangée (upsert) ou +1 (compare-and-swap) — ni reculée, ni sautée, ni portée au-delà de 2^53", async () => {
    for (const neu of ["version - 1", "version + 2", "9007199254740993", "9223372036854775807"]) {
      await decor();
      await alsRolle("einsatzleiter");
      const r = await roh(`update public.app_state set value = $1, version = ${neu} where key = $2`,
        [JSON.stringify(antwortListe(DECOR, "k-a", "ja")), KEY]);
      expect(r.f, neu).toMatch(/verstellt die Version/);
      expect(await versionVon(KEY)).toBe(7);
      expect(await unveraendert()).toBe(true);
    }
    // Sans toucher aux cas non plus.
    await decor();
    await alsRolle("einsatzleiter");
    expect((await roh(`update public.app_state set version = 9007199254740993 where key = $1`, [KEY])).f).toMatch(/verstellt die Version/);
    // L'upsert qui porterait sa propre version.
    await decor();
    await alsRolle("einsatzleiter");
    expect((await roh(`insert into public.app_state (key, value, version) values ($1, $2, 9007199254740993)
      on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [KEY, JSON.stringify(antwortListe(DECOR, "k-a", "ja"))])).f).toMatch(/verstellt die Version/);
    expect(await versionVon(KEY)).toBe(7);
  });
  it("l'horodatage de la ligne est celui du serveur, pas celui qu'on envoie", async () => {
    await decor();
    await alsRolle("einsatzleiter");
    expect((await roh(`update public.app_state set value = $1, version = version + 1, updated_at = '1970-01-01' where key = $2`,
      [JSON.stringify(antwortListe(DECOR, "k-a", "ja")), KEY])).f).toBeNull();
    await alsServer();
    const j = (await db.query(`select extract(year from updated_at)::int as j from public.app_state where key = $1`, [KEY])).rows[0].j;
    expect(j).toBeGreaterThan(2000);
  });
  it("les champs libres restent des textes bornés", async () => {
    const mit = (felder) => DECOR.map((x) => (x.id === "k-a"
      ? { ...x, antwort: "ja", antwortVon: "EL", antwortTs: "2026-10-07T10:10:00.000Z", status: "Antwort erhalten",
        nummer: "K-2026-10-002", ...felder } : x));
    expect((await refus(mit({ antwort: "x".repeat(20001) }))).f).toMatch(/Antwort ist zu lang/);
    expect((await refus(mit({ antwortVon: { name: "EL" } }))).f).toMatch(/Keine Berechtigung/);
    expect((await refus(mit({ antwortVon: "y".repeat(201) }))).f).toMatch(/Keine Berechtigung/);
    expect((await refus(mit({ antwortTs: ["t"] }))).f).toMatch(/Keine Berechtigung/);
    expect((await refus(mit({ antwortTs: "z".repeat(41) }))).f).toMatch(/Keine Berechtigung/);
    await decor();
    await alsRolle("einsatzleiter");
    expect(await casSchreiben(mit({ antwort: "x".repeat(20000) }))).toBeNull();
  });
  it("créer la clé quand elle n'existe pas : refusé (l'Einsatzleitung n'ouvre aucun cas)", async () => {
    await alsServer();
    await db.query(`delete from public.app_state where key = $1`, [KEY]);
    await alsRolle("einsatzleiter");
    expect(await upsertSchreiben([FRAGE])).toMatch(/legt keinen Klärungsfall an/);
    expect(await gelesen()).toBeNull();
  });
  it("renommer la ligne des cas, dans un sens ou dans l'autre : refusé", async () => {
    await decor();
    await alsRolle("einsatzleiter");
    const r = await roh(`update public.app_state set key = 'state:weg' where key = $1`, [KEY]);
    expect(r.f).toMatch(/benennt keine Klärungsfälle um/);
    expect(await unveraendert()).toBe(true);
    // Fabriquer la clé en renommant une clé à soi, quand elle manque.
    await alsServer();
    await db.query(`delete from public.app_state where key = $1`, [KEY]);
    await db.query(`insert into public.app_state (key, value) values ('state:eigen', $1)
      on conflict (key) do update set value = excluded.value`, [JSON.stringify([FRAGE])]);
    await alsRolle("einsatzleiter");
    const r2 = await roh(`update public.app_state set key = $1 where key = 'state:eigen'`, [KEY]);
    expect(r2.f).toMatch(/Keine Berechtigung/);
    expect(await gelesen()).toBeNull();
  });
  it("effacer la ligne des cas : refusé, et pour ce motif-là", async () => {
    await decor();
    await alsRolle("einsatzleiter");
    // Le motif exact : sans la clause ②, le refus tomberait par accident (la
    // relecture de la ligne sur `new`, vide en DELETE) — un refus pour une
    // mauvaise raison ne garde rien demain.
    expect((await roh(`delete from public.app_state where key = $1`, [KEY])).f).toMatch(/löscht keine Klärungsfälle/);
    expect(await unveraendert()).toBe(true);
  });
  it("sans le droit (teamleiter) : refusé quoi qu'il écrive ; le Lohnbüro, le serveur et le service_role, libres", async () => {
    await decor();
    await alsRolle("teamleiter");
    expect(await casSchreiben(antwortListe(DECOR, "k-a", "ja"))).toMatch(/Keine Berechtigung/);
    await decor();
    await alsRolle("lohn");
    expect(await casSchreiben([{ ...FRAGE, status: "geklärt" }])).toBeNull();
    await decor();
    await alsServer();
    expect(await casSchreiben([])).toBeNull();
    await decor();
    await alsServiceRole();
    expect(await casSchreiben([{ ...FRAGE, status: "geklärt" }, ANDERER, { ...FRAGE, id: "k-c" }])).toBeNull();
    expect((await roh(`delete from public.app_state where key = $1`, [KEY])).f).toBeNull();
    await alsServer();
  });
  it("les autres clés ne passent pas par cette porte : l'Einsatzleitung écrit son plan comme avant", async () => {
    await alsServer();
    await db.query(`insert into public.app_state (key, value) values ('state:plan', '[]')
      on conflict (key) do update set value = excluded.value`);
    await alsRolle("einsatzleiter");
    expect((await roh(`update public.app_state set value = '[{"x":1}]' where key = 'state:plan'`)).f).toBeNull();
    expect((await roh(`delete from public.app_state where key = 'state:plan'`)).f).toBeNull();
  });
  it("le trigger voisin (S35) garde son champ, et le nôtre ne s'en mêle pas", async () => {
    await alsServer();
    await db.query(`insert into public.app_state (key, value) values ('app:stammdaten', $1)
      on conflict (key) do update set value = excluded.value`, [JSON.stringify({ dokumentRegel: "streng", a: 1 })]);
    await alsRolle("einsatzleiter");
    expect((await roh(`update public.app_state set value = $1 where key = 'app:stammdaten'`,
      [JSON.stringify({ dokumentRegel: "streng", a: 2 })])).f).toBeNull();
    expect((await roh(`update public.app_state set value = $1 where key = 'app:stammdaten'`,
      [JSON.stringify({ dokumentRegel: "locker", a: 2 })])).f).toMatch(/Verwaltung entscheidet/);
    await alsServer();
  });
});

describe("④ le banc suit le code : `antworten` n'écrit que ces quatre champs", () => {
  it("la porte du dépôt reste celle que le trigger connaît", () => {
    const i = KLAERUNG.indexOf("async antworten(id, antwort, akteur)");
    expect(i).toBeGreaterThan(0);
    const corps = KLAERUNG.slice(i, KLAERUNG.indexOf("\n  },", i));
    expect(corps).toMatch(/if \(f\.status !== "Frage gesendet"\)/);
    expect(corps).toMatch(/const neu = \{ \.\.\.f, antwort: clean\(antwort\), antwortVon: akteur \|\| "Einsatzleitung",\s*antwortTs: new Date\(\)\.toISOString\(\), status: "Antwort erhalten" \};/);
    expect(corps).toMatch(/await sSet\(LOHN_KLAERUNG_KEY, alt\.map\(\(x\) => \(x\.id === id \? neu : x\)\)\);/);
    expect(corps).toMatch(/await klaerungSpur\("lohnklaerung_beantwortet"/);
    // `alt` vient de `_roh.liste()`, donc de `nummeriert` : le numéro qui naît.
    expect(corps).toMatch(/const alt = await _roh\.liste\(\);/);
  });
  it("la forme du numéro est la même des deux côtés (NUMMER_RE + compteur non nul ↔ trigger)", () => {
    expect(KLAERUNG).toContain("const NUMMER_RE = /^K-(\\d{4}-\\d{2})-(\\d{3,})$/;");
    expect(KLAERUNG).toMatch(/const nummerLauf = \(n\) => \{\s*const m = NUMMER_RE\.exec\(clean\(n\)\);\s*return m \? Number\(m\[2\]\) : 0;/);
    expect(NEU).toContain("'^K-[0-9]{4}-[0-9]{2}-(?=[0-9]*[1-9])[0-9]{3,}$'");
  });
  it("la garde de l'app laisse `antworten` au domaine de la Durchführung (inchangé)", () => {
    expect(KLAERUNG).toMatch(/torWache\("lohn", \{\s*je: \{ antworten: "durchfuehrung" \},?\s*\}\)/);
  });
});

describe("⑤ la chaîne entière, comme en production : rôle authenticated + claims + RLS + trigger", () => {
  it("l'Einsatzleitung répond : une ligne écrite, la réponse est dans la base", async () => {
    await decor();
    const v = await versionVon(KEY);
    await alsClient("einsatzleiter");
    expect(await casSchreiben(antwortListe(DECOR, "k-a", "ja"), { v })).toBeNull();
    const l = await gelesen();
    expect(l[0].status).toBe("Antwort erhalten");
    expect(await versionVon(KEY)).toBe(v + 1);
  });
  it("tout autre geste sur la clé des cas : 42501, et la base n'a pas bougé", async () => {
    await decor();
    const v = await versionVon(KEY);
    await alsClient("einsatzleiter");
    expect(await casSchreiben([FRAGE, { ...ANDERER, antwort: "nein" }], { v })).toMatch(/Keine Berechtigung/);
    expect((await roh(`update public.app_state set key = 'state:weg' where key = $1`, [KEY])).f).toMatch(/Keine Berechtigung/);
    expect(await unveraendert()).toBe(true);
  });
  it("la version ne se déplace pas par la chaîne non plus (un PATCH qui ne touche qu'elle)", async () => {
    await decor();
    await alsClient("einsatzleiter");
    expect((await roh(`update public.app_state set version = 9007199254740993 where key = $1`, [KEY])).f).toMatch(/verstellt die Version/);
    await alsServer();
    expect(await versionVon(KEY)).toBe(7);
  });
  it("effacer : la RLS ne l'offre à personne (aucune policy DELETE) — zéro ligne, la base intacte", async () => {
    await decor();
    await alsClient("einsatzleiter");
    expect(await roh(`delete from public.app_state where key = $1`, [KEY])).toEqual({ n: 0, f: null });
    expect(await unveraendert()).toBe(true);
  });
  it("les autres clés de paie restent fermées à l'Einsatzleitung (Q23 intact)", async () => {
    await decor([{ id: "l1" }], { key: "state:lohn" });
    const v = await versionVon("state:lohn");
    await alsClient("einsatzleiter");
    expect(await casSchreiben([{ id: "l1", betrag: 1 }], { key: "state:lohn", v })).toBe("zero ligne");
    expect(await unveraendert("state:lohn", [{ id: "l1" }])).toBe(true);
  });
  it("sans le droit (teamleiter) : la RLS filtre la ligne avant le trigger — zéro ligne, comme la veille", async () => {
    await decor();
    const v = await versionVon(KEY);
    await alsClient("teamleiter");
    expect(await casSchreiben(antwortListe(DECOR, "k-a", "ja"), { v })).toBe("zero ligne");
    expect(await unveraendert()).toBe(true);
  });
  it("le double demo: absent ne se crée pas par l'Einsatzleitung", async () => {
    await alsServer();
    await db.query(`delete from public.app_state where key = $1`, ["demo:" + KEY]);
    await alsClient("einsatzleiter");
    expect(await upsertSchreiben(DECOR, { key: "demo:" + KEY })).toMatch(/legt keinen Klärungsfall an/);
    expect(await gelesen("demo:" + KEY)).toBeNull();
  });
});
