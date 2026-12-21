// ============================================================
//  D5 (train 39) · 20261113432950 — mitarbeiter_umbenennen emporte state:wa_ohne
//  SOUS read_from « mae:client ». Ce banc juge ce que la porte ALLUMÉE ne juge pas
//  (tour10-t9-majeurs-pglite.test.js la juge allumée). Données inventées.
//   ① porte ÉTEINTE (défaut) : state:wa_ohne ne bouge pas, rien au résultat,
//     state:wa est renommée comme par 418520 ;
//   ② porte ÉTEINTE : un state:wa_ohne illisible ne fait PAS tomber le renommage
//     (ni verrou ni lecture : la ligne est sautée en tête de boucle) ;
//   ③ wa_ohne_umbenennen_karte (fonction neuve) : anon → 42501, authenticated → 42501 ;
//   ④ mitarbeiter_umbenennen garde les droits de 418520 (anon non, authenticated oui).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const U = (n) => `00000000-0000-4000-8000-0000000d5${String(n).padStart(3, "0")}`;
const VW = U(1);
const T = "09.11-15.11.26";
const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jonathan Doe" }] };
const WA = { [`${T}_jon doe`]: "2026-11-09T07:00:00.000Z" };
const OHNE = { [`${T}_jon doe`]: "b0:t2:p1@,b0:t0:p0@ma-7" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, role, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(sub ? { sub, role } : { role })]);
  await db.exec(`set role ${role}`);
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const umbenennen = (id, alt, neu) =>
  als(VW, "authenticated", async () => (await q("select public.mitarbeiter_umbenennen($1, $2, $3) r", [id, alt, neu]))[0].r);
const roh = async (key) => (await q("select value from public.app_state where key = $1", [key]))[0]?.value ?? null;
async function setzen(werte) {
  for (const [k, v] of Object.entries(werte)) {
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
    [k, typeof v === "string" ? v : JSON.stringify(v)]);
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'vw@d5.test')", [VW]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'vw@d5.test', 'dispo', 'verwaltung')", [VW]);
  //  mae:client n'est PAS posée : la porte est éteinte, comme en prod au jour de la pose
  await q("update public.app_config set value = value - 'mae:client' where key = 'read_from'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("D5 (39) · 432950 · porte mae:client ÉTEINTE = 418520", () => {
  it("① state:wa_ohne ne bouge pas ; state:wa est renommée ; rien de wa_ohne au résultat", async () => {
    await setzen({ "app:stammdaten": STAMM, "state:wa": WA, "state:wa_ohne": OHNE });
    const avant = await roh("state:wa_ohne");
    await db.exec("begin");
    try {
      const r = await umbenennen("ma-9", "Jon Doe", "Jonathan Doe");
      expect(r.zahlen["state:wa_ohne"]).toBeUndefined();
      expect(r.zahlen["state:wa"]).toBe(1);
      expect(await roh("state:wa_ohne")).toBe(avant);
      expect(JSON.parse(await roh("state:wa"))[`${T}_jonathan doe`]).toBe(WA[`${T}_jon doe`]);
    } finally { await db.exec("rollback"); }
  });

  it("② un state:wa_ohne illisible ne fait pas tomber le renommage (ni verrou ni lecture)", async () => {
    await setzen({ "app:stammdaten": STAMM, "state:wa": WA, "state:wa_ohne": "{pas du json" });
    await db.exec("begin");
    try {
      const r = await umbenennen("ma-9", "Jon Doe", "Jonathan Doe");
      expect(r.nichts).toBe(false);
      expect(r.zahlen["state:wa"]).toBe(1);
      expect(await roh("state:wa_ohne")).toBe("{pas du json");
    } finally { await db.exec("rollback"); }
  });

  it("②bis porte ALLUMÉE : le même state:wa_ohne illisible arrête le renommage (la ligne est lue)", async () => {
    await setzen({ "app:stammdaten": STAMM, "state:wa": WA, "state:wa_ohne": "{pas du json" });
    await q(`insert into public.app_config (key, value) values ('read_from', '{"mae:client":"an"}'::jsonb)
             on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
    try {
      await expect(umbenennen("ma-9", "Jon Doe", "Jonathan Doe")).rejects.toThrow(/state:wa_ohne ist nicht lesbar/);
      expect(await roh("state:wa_ohne")).toBe("{pas du json");
    } finally { await q("update public.app_config set value = value - 'mae:client' where key = 'read_from'"); }
  });
});

describe("D5 (39) · 432950 · droits", () => {
  const karte = `select public.wa_ohne_umbenennen_karte('{}'::jsonb, 'a', 'b', 'x')`;
  it("③ anon → 42501 sur wa_ohne_umbenennen_karte", async () => {
    await expect(als(null, "anon", () => q(karte))).rejects.toMatchObject({ code: "42501" });
  });
  it("③ authenticated → 42501 sur wa_ohne_umbenennen_karte (seul le corps security definer l'appelle)", async () => {
    await expect(als(VW, "authenticated", () => q(karte))).rejects.toMatchObject({ code: "42501" });
  });
  it("④ mitarbeiter_umbenennen garde les droits de 418520", async () => {
    const r = (await q(`select has_function_privilege('anon', 'public.mitarbeiter_umbenennen(text, text, text)', 'execute') anon,
                               has_function_privilege('authenticated', 'public.mitarbeiter_umbenennen(text, text, text)', 'execute') auth,
                               has_function_privilege('service_role', 'public.wa_ohne_umbenennen_karte(jsonb, text, text, text)', 'execute') svc`))[0];
    expect(r).toEqual({ anon: false, auth: true, svc: true });
  });
});
