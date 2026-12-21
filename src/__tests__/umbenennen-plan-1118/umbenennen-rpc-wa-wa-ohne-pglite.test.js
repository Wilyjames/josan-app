// 18.11.2026 · R9 P90 (staging aca7) — défauts (b) et (c) vus au R9, mesurés sur la RPC RÉELLE (toutes les migrations).
// Données inventées, de la forme lue au staging (M6, 00:34Z) : wa_ohne = {"23.11-29.11.26_r9 testperson":""}.
// Verdict : (b) et (c) sont le comportement VOULU de la RPC, pas un défaut ; seul le plan (a) en est un
// (umbenennen-plan-nachziehen.test.js). Ce banc les fige, pour qu'un changement de l'une ou l'autre règle se voie.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const VW = "00000000-0000-4000-8000-0000000c9001";
const T = "23.11-29.11.26";
const ID = "ma-r9";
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
const roh = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0]?.value ?? "null");
async function setzen(werte) {
  for (const [k, v] of Object.entries(werte)) {
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
  }
}
const lauf = async (ohne) => {
  await setzen({ "app:stammdaten": { mitarbeiter: [{ id: ID, name: "R9 Testperson Neu" }] },
    "state:wa": { [`${T}_r9 testperson`]: "2026-11-18T00:19:38.087Z" }, "state:wa_ohne": ohne });
  await db.exec("begin");
  try {
    const r = await umbenennen(ID, "R9 Testperson", "R9 Testperson Neu");
    return { r, wa: await roh("state:wa"), ohne: await roh("state:wa_ohne") };
  } finally { await db.exec("rollback"); }
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'vw@p90.test')", [VW]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'vw@p90.test', 'dispo', 'verwaltung')", [VW]);
  await q("update public.app_config set value = value || jsonb_build_object('mae:client', 'an') where key = 'read_from'");   // comme le staging et la prod (M6, 00:27Z)
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("P90 · la RPC mitarbeiter_umbenennen sur state:wa et state:wa_ohne (voulu, figé)", () => {
  it("(b) state:wa est COPIÉE sous le nom neuf, l'ancienne clé reste (r33 : « l'ancienne clef reste »), même heure", async () => {
    const x = await lauf({ [`${T}_r9 testperson`]: "" });
    expect(x.r.zahlen["state:wa"]).toBe(1);
    expect(x.wa).toEqual({ [`${T}_r9 testperson`]: "2026-11-18T00:19:38.087Z", [`${T}_r9 testperson neu`]: "2026-11-18T00:19:38.087Z" });
  });
  it("(c) state:wa_ohne avec \"\" (aucune orpheline) : RIEN ne bouge, pas de clé neuve — 432951, « rien à emporter = rien à écrire » ; le relevé du staging", async () => {
    const x = await lauf({ [`${T}_r9 testperson`]: "" });
    expect(x.r.zahlen["state:wa_ohne"]).toBeUndefined();
    expect(x.ohne).toEqual({ [`${T}_r9 testperson`]: "" });
  });
  it("(c') state:wa_ohne avec une VRAIE orpheline de cette personne : elle est DÉPLACÉE sous le nom neuf", async () => {
    const x = await lauf({ [`${T}_r9 testperson`]: `b0:t2:p1@${ID}` });
    expect(x.r.zahlen["state:wa_ohne"]).toBe(1);
    expect(x.ohne).toEqual({ [`${T}_r9 testperson`]: "", [`${T}_r9 testperson neu`]: `b0:t2:p1@${ID}` });
  });
  it("le lecteur prend une clé absente comme \"\" : sous le nom neuf, la cellule se lit « envoyée » (planSenden.js waZelleGesendet)", () => {
    const L = fs.readFileSync(new URL("../../modules/einsatzsteuerung/planSenden.js", import.meta.url), "utf8");
    expect(L).toContain("  const o = v[waOhneSchluessel(k)];\n  if (!o || !stammdaten || !zelleHatEmpfaenger(e, stammdaten, eins)) return t;");
  });
});
