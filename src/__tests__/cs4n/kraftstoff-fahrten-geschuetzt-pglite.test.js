// cs4n (09.11.2026, le propriétaire) — l'accord partiel (`fahrtenFreigegeben`) est au
// Manager seul. MESURÉ : AUCUNE MIGRATION N'EST NÉCESSAIRE (le 110800 réservé
// est rendu). La règle d'écriture du MA (app_state_ma_schreibregel
// state:fuelreq, 035900/050000) ne lui laisse, sur une demande déposée, que le
// statut : toucher fahrtenFreigegeben → 42501, la valeur du serveur reste.
// Au DÉPÔT, une demande neuve garde ce que le MA y met (comme betragFreigegeben
// depuis 040100) : c'est pourquoi `annehmen` (L2) ÉCRIT TOUJOURS la liste
// accordée, et le statut « genehmigt » (seul à compter, logic.js) n'est posé
// que par le Manager. DONNÉES INVENTÉES.
// Mutant : CS4N_MUTANT=1 rend la règle du MA non « scharf » → ROUGE.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000c4801";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const W = "09.11-15.11.26";
const START = { anfragen: [
  { id: "a1", maId: "m-1", name: "MA-7", status: "angenommen", schichtId: `${W}_2_0_0`, betragFreigegeben: 9,
    fahrten: [{ schichtId: `${W}_2_0_0`, wege: 1 }, { schichtId: `${W}_2_1_0`, wege: 1 }],
    fahrtenFreigegeben: [{ schichtId: `${W}_2_0_0`, wege: 1 }, { schichtId: `${W}_2_1_0`, wege: 1 }] },
  { id: "alt", maId: "m-1", name: "MA-7", status: "angenommen", schichtId: `${W}_3_0_0`, betragFreigegeben: 5 }],
  transaktionen: [], belege: [], chats: [], bewegungen: [], lohnabzuege: [], rueckzahlungen: [] };

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const reset = () => q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(START)]);
const zeile = async (id) => JSON.parse((await q("select value from public.app_state where key = 'state:fuelreq'"))[0].value).anfragen.find((a) => a.id === id);
async function ma(f) {
  await reset();
  try {
    await als(MA1, async () => {
      const [{ r }] = await q("select public.app_state_eigen_lesen('state:fuelreq') r");
      await q("select public.app_state_eigen_schreiben('state:fuelreq', $1, $2)", [JSON.stringify(f(JSON.parse(r.value))), r.version]);
    });
    return null;
  } catch (e) { return `${e.code} ${e.message}`; }
}
const an = (id, g) => (w) => ({ ...w, anfragen: w.anfragen.map((a) => (a.id === id ? g(a) : a)) });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (source_key, name) values ('m-1', 'MA-7')");
  await q("insert into auth.users (id, email) values ($1, 'ma7@cs4n.test')", [MA1]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma7@cs4n.test', 'mitarbeiter', 'm-1', 'MA-7')", [MA1]);
  if (process.env.CS4N_MUTANT === "1") await q("update public.app_state_ma_schreibregel set scharf = false where muster = 'state:fuelreq'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("cs4n · fahrtenFreigegeben appartient au Manager (règles existantes)", () => {
  it("① le MA ne réduit pas les jours accordés de sa demande payée : 42501, la valeur du serveur reste", async () => {
    expect(await ma(an("a1", (a) => ({ ...a, fahrtenFreigegeben: [{ schichtId: `${W}_2_0_0`, wege: 1 }] })))).toMatch(/^42501 .*fahrtenFreigegeben/);
    expect((await zeile("a1")).fahrtenFreigegeben).toHaveLength(2);
  });
  it("② le MA ne s'accorde pas de jours sur une demande ancienne", async () => {
    expect(await ma(an("alt", (a) => ({ ...a, fahrtenFreigegeben: [{ schichtId: `${W}_3_0_0`, wege: 4 }] })))).toMatch(/^42501 /);
    expect((await zeile("alt")).fahrtenFreigegeben).toBeUndefined();
  });
  it("③ le MA dépose une période (fahrten) : passe", async () => {
    const r = await ma((w) => ({ ...w, anfragen: [...w.anfragen, { id: "n1", maId: "m-1", name: "MA-7", status: "eingereicht",
      schichtId: `${W}_4_0_0`, fahrten: [{ schichtId: `${W}_4_0_0`, wege: 1 }, { schichtId: `${W}_4_1_0`, wege: 2 }] }] }));
    expect(r).toBeNull();
    expect((await zeile("n1")).fahrten).toHaveLength(2);
  });
  it("④ le MA ne dépose pas une demande déjà « angenommen »", async () => {
    expect(await ma((w) => ({ ...w, anfragen: [...w.anfragen, { id: "n2", maId: "m-1", name: "MA-7", status: "angenommen",
      schichtId: `${W}_5_0_0`, fahrtenFreigegeben: [{ schichtId: `${W}_5_0_0`, wege: 1 }] }] }))).toMatch(/^42501 /);
    expect(await zeile("n2")).toBeUndefined();
  });
});
