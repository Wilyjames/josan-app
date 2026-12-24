// ============================================================
//  K7 · 24.12.2026 — L'HORLOGE DU GARDIEN (20261224008400), SA PORTE HMAC, « LE SERVEUR TOURNE-T-IL ? »,
//  ET LA CLOCHE DU REPLI (écran d'abord, serveur ensuite : une seule ligne). SUR PGlite, DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import crypto from "node:crypto";
import { transformWithOxc } from "vite";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { quelle, neuerClient, ENV, stilleKonsole } from "../m2-s-edge/_welt.js";

const INVERSE = "supabase/rollback/20261224008400_ks_schaetz_waechter_uhr_1224_inverse.sql";
const KF = "00000000-0000-4000-8000-0000000a4e35", GF = "00000000-0000-4000-8000-0000000a4e36";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => Object.values((await q(sql, p))[0])[0];
const karte = (v) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(v)]);
const als = async (rolle, fn) => { await db.exec(`set role ${rolle}`); try { return await fn(); } finally { await db.exec("reset role"); } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'kf@k7u.test')", [KF]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'kf@k7u.test', 'disposition', 'kraftstoff', 'Kara Kraft', true)", [KF]);
  await q("insert into auth.users (id, email) values ($1, 'gf@k7u.test')", [GF]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'gf@k7u.test', 'disposition', 'master', 'Gerd Plan', true)", [GF]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261224008400 · horloge et porte", () => {
  it("le tic : AUS → aus ; AN sans adresse → url_fehlt ; la migration se rejoue", async () => {
    await karte({});
    expect(await eins("select public.ks_schaetz_waechter_ticken()")).toBe("aus");
    await karte({ "kraftstoff:alarm_server": "an" });
    expect(await eins("select public.ks_schaetz_waechter_ticken()")).toBe("url_fehlt");
    await db.exec(fs.readFileSync("supabase/migrations/20261224008400_ks_schaetz_waechter_uhr_1224.sql", "utf8"));
    expect(await eins("select count(*)::int from public.ks_schaetz_waechter_uhr")).toBe(1);
  });

  it("les droits : l'écran ne lit qu'un booléen ; le reste lui est fermé", async () => {
    for (const [f, auth, dienst] of [["ks_schaetz_server_laeuft()", true, true], ["ks_schaetz_waechter_tor(text,text)", false, true],
      ["ks_schaetz_waechter_melden(boolean,text)", false, true], ["ks_schaetz_waechter_ticken()", false, false]]) {
      expect(await eins(`select has_function_privilege('authenticated', 'public.${f}', 'execute')`), f).toBe(auth);
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute')`), f).toBe(false);
      expect(await eins(`select has_function_privilege('service_role', 'public.${f}', 'execute')`), f).toBe(dienst);
    }
    await expect(als("authenticated", () => q("select * from public.ks_schaetz_waechter_uhr"))).rejects.toThrow(/permission denied/);
  });

  it("« le serveur tourne » : seulement après un passage réussi, récent, et sous AN", async () => {
    await karte({ "kraftstoff:alarm_server": "an" });
    const laeuft = () => als("authenticated", () => eins("select public.ks_schaetz_server_laeuft()"));
    expect(await laeuft()).toBe(false);
    await als("service_role", () => q("select public.ks_schaetz_waechter_melden(false, 'quelle_fehlt')"));
    expect(await laeuft()).toBe(false);
    await als("service_role", () => q("select public.ks_schaetz_waechter_melden(true, 'gelaufen')"));
    expect(await laeuft()).toBe(true);
    await karte({});
    expect(await laeuft()).toBe(false);
    await karte({ "kraftstoff:alarm_server": "an" });
    await q("update public.ks_schaetz_waechter_uhr set letzter_erfolg = now() - interval '3 hours'");
    expect(await laeuft()).toBe(false);
  });

  it("la porte HMAC : la bonne signature une fois ; rejouée, fausse ou vieille : non", async () => {
    const geheim = crypto.randomBytes(16).toString("hex");
    await q("select vault.create_secret($1, 'ks_schaetz_waechter_secret')", [geheim]);
    const sig = (z, s = geheim) => crypto.createHmac("sha256", s).update(z).digest("hex");
    const tor = (z, s) => als("service_role", () => eins("select public.ks_schaetz_waechter_tor($1, $2)", [z, s]));
    const z = String(Math.floor(Date.now() / 1000));
    expect(await tor(z, sig(z, "falsch"))).toBe(false);
    expect(await tor(z, sig(z))).toBe(true);
    expect(await tor(z, sig(z))).toBe(false);
    const alt = String(Math.floor(Date.now() / 1000) - 600);
    expect(await tor(alt, sig(alt))).toBe(false);
  });

  it("repli : l'écran pose (glocke_senden), puis le serveur passe : une seule cloche, jamais re-sonnée", async () => {
    await karte({ "kraftstoff:alarm_server": "an" });
    const g = { id: "ks-schaetzung:KW41-2026:ma-1", an: "dispo:kraftstoff", typ: "kraftstoff_ueber_schaetzung", prioritaet: "warnung", titel: "Titel", text: "Text" };
    await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: GF, role: "authenticated" })]);
    await q("select public.glocke_senden($1::jsonb)", [JSON.stringify([g])]);
    await q("select set_config('request.jwt.claims', '', false)");
    const zeilen = () => q("select empfaenger_id, created_at::text c from public.notifications where quelle_id = $1 order by 1", [g.id]);
    const vorher = await zeilen();
    expect(vorher.length).toBeGreaterThan(0);
    const r = await eins("select public.ks_schaetz_glocken_fuehren($1::jsonb)", [JSON.stringify({ lot: [g], jeWoche: [{ praefix: "ks-schaetzung:KW41-2026:", sollIds: [g.id] }] })]);
    expect(r).toMatchObject({ gesetzt: 0, zurueckgezogen: 0 });
    expect(await zeilen()).toEqual(vorher);
  });

  it("la fonction de bord : sans clé ni signature 401 ; signature refusée par la base 401 ; acceptée → un passage", async () => {
    const code = (await transformWithOxc(quelle("ks-schaetz-waechter"), "x.ts", { lang: "ts" })).code.replace(/^import [^\n]*$/gm, "");
    const ruf = async (kopf, urteil) => {
      let handler = null, lief = 0; const welt = { env: ENV, jwts: {}, tabellen: {}, rpc: { ks_schaetz_waechter_tor: () => ({ data: urteil, error: null }) } };
      const dazu = { createClient: (u, k, o) => neuerClient(welt, k, o), Deno: { env: { get: (k) => ENV[k] }, serve: (f) => { handler = f; } }, console: stilleKonsole(welt),
        waechterLauf: async () => { lief += 1; return { aus: true }; }, berlinTag: () => "2026-12-24", FUNKTION_VERSION: "v", serverQuellen: () => ({}), schaetzLauf: null,
        schalterLeserSetzen: null, FAHRZEUG_SPALTEN: "", FAHRZEUG_AUSSER_DIENST: "" };
      new Function(...Object.keys(dazu), code)(...Object.values(dazu));
      const r = await handler(new Request("https://x.example", { method: "POST", headers: kopf, body: "{}" }));
      return [r.status, lief];
    };
    const kopf = { "x-uhr-zeit": "1800000000", "x-uhr-sig": "a".repeat(64) };
    expect(await ruf({}, true)).toEqual([401, 0]);
    expect(await ruf(kopf, false)).toEqual([401, 0]);
    expect(await ruf(kopf, true)).toEqual([200, 1]);
    expect(await ruf({ Authorization: "Bearer " + ENV.SUPABASE_SERVICE_ROLE_KEY }, false)).toEqual([200, 1]);
  });

  it("l'inverse : refusé sous AN, puis retire l'horloge ; rejouable", async () => {
    const sql = fs.readFileSync(INVERSE, "utf8");
    await karte({ "kraftstoff:alarm_server": "an" });
    await expect(db.exec(sql)).rejects.toThrow(/refusé/);
    await karte({});
    await db.exec(sql); await db.exec(sql);
    expect(await eins("select to_regprocedure('public.ks_schaetz_server_laeuft()')")).toBe(null);
    expect(await eins("select to_regclass('public.ks_schaetz_waechter_uhr')")).toBe(null);
  });
});
