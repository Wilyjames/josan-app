// FONCTIONS-1 (25.12.2026) · 20261224018300 (PGlite, arbre entier, données inventées) : clé auto-max éteinte = rien ; allumée = deux plafonds montent (2 → 3, 2 → 4), eux seuls ;
//  le niveau réglé ne bouge pas ; rejouable ; l'inverse rend la ligne d'avant.
import { anwendenOhneLesen } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => anwendenOhneLesen(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224018300_hinweis_tueren_deckel_1225", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), A = "D2.anschlaege.erinnern", N = "projekte.ablauf.nachtragKreislauf";
let db;
const q = async (s, p) => (await db.query(s, p)).rows, karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const deckel = async () => Object.fromEntries((await q("select ablauf_id, deckel from public.zwilling_ablauf_deckel where ablauf_id = any($1)", [[A, N]])).map((r) => [r.ablauf_id, r.deckel]));
const rest = async () => (await q("select md5(string_agg(ablauf_id || ':' || deckel, ',' order by ablauf_id)) h from public.zwilling_ablauf_deckel where ablauf_id <> all($1)", [[A, N]]))[0].h;
const stufen = async () => (await q("select md5(string_agg(ablauf_id || ':' || stufe, ',' order by ablauf_id)) h from public.zwilling_ablauf_stufe"))[0].h;
const stufeSetzen = (id, s) => q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, $2, 'eigen') on conflict (ablauf_id) do update set stufe = excluded.stufe", [id, s]);

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV); await karte({ "vernetzung:auto_max_1217": "an" });
  for (const id of [A, N]) { await q("insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene) values ($1, 2, 'projekte') on conflict (ablauf_id) do update set deckel = 2", [id]); await stufeSetzen(id, 2); }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261224018300 · Aushang und Nachtrag ohne Nachweis", () => {
  it("Schlüssel auto-max aus : nichts", async () => { await karte({ "vernetzung:auto_max_1217": "aus" }); await db.exec(MIG); expect(await deckel()).toEqual({ [A]: 2, [N]: 2 }); await karte({ "vernetzung:auto_max_1217": "an" }); });
  it("an : 2 → 3 und 2 → 4, nur diese zwei ; die eingestellte Stufe bleibt ; zweimal ist wie einmal", async () => {
    const r = await rest(), s = await stufen(); for (let i = 0; i < 2; i += 1) { await db.exec(MIG); expect(await deckel()).toEqual({ [A]: 3, [N]: 4 }); expect(await rest()).toBe(r); expect(await stufen()).toBe(s); }
  });
  it("zurück : die Grenze von vorher ; eine inzwischen höhere Stufe geht mit herunter ; zweimal ist wie einmal", async () => {
    await stufeSetzen(N, 4); for (let i = 0; i < 2; i += 1) { await db.exec(INV); expect(await deckel()).toEqual({ [A]: 2, [N]: 2 }); expect((await q("select stufe from public.zwilling_ablauf_stufe where ablauf_id = $1", [N]))[0].stufe).toBe(2); }
    await db.exec(MIG); expect(await deckel()).toEqual({ [A]: 3, [N]: 4 });
  });
});
