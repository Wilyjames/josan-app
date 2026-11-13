// ============================================================
//  T41 (12.11.2026) — le serveur contrôle le compte du signataire.
//  PGlite, TOUTES les migrations. Deux comptes du MÊME nom (« Anna Beispiel »),
//  deux fiches. dokument_setzen écrit une signature dans state:dokumente.
//  ① AN : l'homonyme qui signe sous la fiche/le compte de l'autre est refusé ;
//  ② AN : le vrai compte passe ;
//  ③ AUS : tout passe comme hier (l'homonyme aussi) ;
//  ④ AN : une signature déjà là, sans `konto`, n'empêche pas d'en ajouter une.
//  DONNÉES ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U1 = "00000000-0000-4000-8000-00000000a411";
const U2 = "00000000-0000-4000-8000-00000000a412";
const KEY = "state:dokumente";
let db;
const admin = async (text, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(text, p)).rows; };
const als = async (uid, text, p) => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(text, p)).rows; } finally { await db.exec("reset role"); }
};
const schalter = (w) => admin("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ln:signatur_konto', $1::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value", [w]);
const STRICH = "data:image/png;base64,AA";
const sig = (zone, maId, konto) => ({ zone, name: "Anna Beispiel", maId, ...(konto ? { konto } : {}), zeit: "2026-11-12T08:00:00.000Z", bild: STRICH });
const dok = (id, unterschriften = []) => ({ id, vorlage: "checkliste", zustand: "gesendet", version: 1, unterschriften });
const lesen = async () => JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value);
const setzen = async (uid, d) => {
  const v = (await admin("select version from public.app_state where key = $1", [KEY]))[0].version;
  return als(uid, "select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(d), v]);
};
const fehler = async (f) => { try { await f(); return null; } catch (e) { return e; } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into auth.users (id, email) values ($1, 'a1@t41.test'), ($2, 'a2@t41.test')", [U1, U2]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'a1@t41.test', 'disposition', 'lnb', 'ma-anna-1'), ($2, 'a2@t41.test', 'disposition', 'lnb', 'ma-anna-2')", [U1, U2]);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify([dok("d1"), dok("d2"), dok("d3"), dok("d4", [sig("alt", "ma-anna-1", null)])])]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T41 · le serveur reconnaît le signataire par son compte", () => {
  it("③ AUS : l'homonyme écrit comme hier (sous la fiche de l'autre)", async () => {
    await schalter("aus");
    const r = await setzen(U2, dok("d1", [sig("z", "ma-anna-1", null)]));
    expect(r[0].r.ok).toBe(true);
    expect((await lesen()).find((d) => d.id === "d1").unterschriften).toHaveLength(1);
  });
  it("① AN : l'homonyme est refusé (fiche de l'autre, ou compte de l'autre)", async () => {
    await schalter("an");
    const e1 = await fehler(() => setzen(U2, dok("d2", [sig("z", "ma-anna-1", U2)])));
    expect(e1 && String(e1.message)).toMatch(/ln_signatur_konto/);
    const e2 = await fehler(() => setzen(U2, dok("d2", [sig("z", "ma-anna-2", U1)])));
    expect(e2 && String(e2.message)).toMatch(/ln_signatur_konto/);
    const e3 = await fehler(() => setzen(U2, dok("d2", [sig("z", "ma-anna-2", null)])));
    expect(e3 && String(e3.message)).toMatch(/ln_signatur_konto/);
    expect((await lesen()).find((d) => d.id === "d2").unterschriften).toHaveLength(0);
  });
  it("② AN : le vrai compte passe, le nom reste celui affiché", async () => {
    await schalter("an");
    const r = await setzen(U1, dok("d3", [sig("z", "ma-anna-1", U1)]));
    expect(r[0].r.ok).toBe(true);
    const u = (await lesen()).find((d) => d.id === "d3").unterschriften[0];
    expect(u.konto).toBe(U1);
    expect(u.name).toBe("Anna Beispiel");
  });
  it("④ AN : une signature ancienne (sans konto) ne bloque pas la suivante", async () => {
    await schalter("an");
    const r = await setzen(U2, dok("d4", [sig("alt", "ma-anna-1", null), sig("z", "ma-anna-2", U2)]));
    expect(r[0].r.ok).toBe(true);
  });
});
