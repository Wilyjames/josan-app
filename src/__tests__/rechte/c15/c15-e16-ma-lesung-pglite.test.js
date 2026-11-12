// ============================================================================
//  B-07 · K1E-03 · C15 · TÜR E16 (Befund 38-3) — MA-Lesung von
//  state:dispomsgs, state:notifv2, file:dokp-*. Schalter `e16`, Standard AUS.
// ============================================================================
//  ① AUS (Standard): jede gemessene Lesung — MA und Dispo, Zeile und Tür —
//    ist byte-gleich wie ohne die Migration (heute).
//  ② EIN: die MA-Sitzung liest die drei Schlüssel nicht mehr (Zeile und Tür,
//    auch mit demo:-Präfix) ; Dispo liest weiter ; die K06.17-Lesungen
//    (plan:week, state:anwesen) bleiben gleich.
//  ③ der Schalter: eine Zeile, AUS, kein Client liest oder legt ihn um ;
//    AUS → EIN → AUS kehrt zurück.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031160100_c15_e16_ma_lesung_dispo_interna.sql";
// S1 (03.11.2026) : 20261103180290 (EIN) ferme la lecture MA hors liste blanche — dispomsgs et
// les dokp d'autrui y compris. La porte E16 se mesure donc dans le monde d'avant S1 EIN ; la
// fermeture S1 de ces clés est prouvée par src/__tests__/s1/s1-rls-fermer-pglite.test.js.
// dispomsgs-garde (06.11.2026, décision coordination déléguée par le propriétaire) : 20261106150400 ferme
// la lecture MA de state:dispomsgs sans dépendre de S1 (app_state_lesematrix) — même précédent ;
// la fermeture est prouvée par src/__tests__/dispoteam-dispomsgs-garde-pglite.test.js (⑤, S1 AUS et EIN).
const OHNE_ENV = [...(process.env.C15_OHNE || "").split(",").filter(Boolean), "20261103180290_s1_schalter_ein.sql",
  "20261106150400_dispoteam_dispomsgs_garde.sql"];
const MA = "00000000-0000-4000-8000-0000c15e1601";
const DISPO = "00000000-0000-4000-8000-0000c15e1602";

const TUER = ["state:dispomsgs", "state:notifv2", "file:dokp-c15a", "demo:state:dispomsgs", "demo:file:dokp-c15b"];
const K0617 = ["plan:week:KW44", "state:anwesen"];
const WERTE = {
  "state:dispomsgs": [{ id: "d1", text: "intern: Bert Beispiel kommt später" }],
  "state:notifv2": [{ id: "n1", an: "dispo:lohn", titel: "Lohn intern" }, { id: "n2", an: "ma:m-1", titel: "Für Anna" }],
  "file:dokp-c15a": { name: "akte.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" },
  "demo:state:dispomsgs": [{ id: "d2", text: "demo intern" }],
  "demo:file:dokp-c15b": { name: "demo.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" },
  "plan:week:KW44": { tag: "KW44", blocks: [] },
  "state:anwesen": { "KW44_0_0_0": { st: "da" } },
};

async function bauen(mitNeu) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if ((mitNeu || f !== NEU) && !OHNE_ENV.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'ma@c15.test'), ($2, 'dispo@c15.test')", [MA, DISPO]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@c15.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@c15.test', 'dispo', 'master')", [DISPO]);
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e) }; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  /** Zeile (RLS) und Tür (kv_tabellen_lesen), roh als Text. */
  const liest = (sub, key) => als(sub, async () => {
    const z = await q("select value from public.app_state where key = $1", [key]);
    const [t] = await q("select value, da from public.kv_tabellen_lesen($1::text[])", [[key]]);
    return { zeile: z.length ? z[0].value : null, tuer: t && t.da ? t.value : null };
  });
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e16'", [an]);
  return { db, q, als, liest, schalte };
}

const ALLE = [...TUER, ...K0617];
const messen = async (W) => {
  const r = {};
  for (const sub of [MA, DISPO]) for (const k of ALLE) r[sub + "|" + k] = await W.liest(sub, k);
  return r;
};

let A, heute, aus;
beforeAll(async () => {
  const OHNE = await bauen(false);
  heute = await messen(OHNE);
  await OHNE.db.close();
  A = await bauen(true);
  aus = await messen(A);
}, 900_000);
afterAll(async () => { if (A) await A.db.close(); });

describe("C15 · E16 · ① Schalter AUS = heute", () => {
  it("heute liest die MA-Sitzung die drei Schlüssel wirklich (sonst wäre die Tür schon zu)", () => {
    for (const k of TUER) expect(heute[MA + "|" + k].zeile, k).not.toBe(null);
  });
  it("jede Lesung (MA und Dispo, Zeile und Tür, 7 Schlüssel) ist byte-gleich wie ohne die Migration", () => {
    expect(aus).toEqual(heute);
  });
});

describe("C15 · E16 · ② Schalter EIN = Tür zu", () => {
  let ein;
  beforeAll(async () => { await A.schalte(true); ein = await messen(A); await A.schalte(false); }, 120_000);

  it("die MA-Sitzung liest state:dispomsgs, state:notifv2, file:dokp-* nicht mehr — Zeile und Tür, auch demo:", () => {
    for (const k of TUER) expect(ein[MA + "|" + k], k).toEqual({ zeile: null, tuer: null });
  });
  it("die Dispo-Sitzung liest alles wie vorher", () => {
    for (const k of ALLE) expect(ein[DISPO + "|" + k], k).toEqual(heute[DISPO + "|" + k]);
  });
  it("K06.17 bleibt: plan:week und state:anwesen liest die MA-Sitzung wie heute", () => {
    for (const k of K0617) expect(ein[MA + "|" + k], k).toEqual(heute[MA + "|" + k]);
  });
});

describe("C15 · E16 · ③ der Schalter", () => {
  it("eine Zeile e16, Standard AUS", async () => {
    expect(await A.q("select tuer, scharf from public.app_state_c15_schalter where tuer = 'e16'")).toEqual([{ tuer: "e16", scharf: false }]);
  });
  it("kein Client liest die Tafel oder legt den Schalter um (MA und Dispo)", async () => {
    for (const sub of [MA, DISPO]) {
      const l = await A.als(sub, () => A.q("select count(*)::int n from public.app_state_c15_schalter"));
      // Prod: kein Grant (revoke) ; der Banc gibt authenticated danach alle Tabellen
      // (supabaseTischrechte) — dann hält die RLS ohne Policy: 0 Zeilen.
      expect(l.fehler ? /permission denied/i.test(l.fehler) : l[0].n === 0, sub + " liest " + JSON.stringify(l)).toBe(true);
      const u = await A.als(sub, () => A.q("update public.app_state_c15_schalter set scharf = true where tuer = 'e16' returning tuer"));
      expect(u.fehler ? /permission denied/i.test(u.fehler) : u.length === 0, sub + " schreibt " + JSON.stringify(u)).toBe(true);
    }
    expect((await A.q("select scharf from public.app_state_c15_schalter where tuer = 'e16'"))[0].scharf).toBe(false);
  });
  it("AUS → EIN → AUS: danach wieder byte-gleich wie heute", async () => {
    await A.schalte(true); await A.schalte(false);
    expect(await messen(A)).toEqual(heute);
  });
  it("die Tafel ist Systemzustand (tabellen_klassen), eine Werksreset löscht sie nicht", async () => {
    expect(await A.q("select klasse from public.tabellen_klassen where tabelle = 'app_state_c15_schalter'")).toEqual([{ klasse: "system" }]);
  });
});
