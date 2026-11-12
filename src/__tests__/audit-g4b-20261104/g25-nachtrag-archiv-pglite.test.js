// ============================================================
//  G25 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business) : « Nachträge
//  genehmigt/abgerechnet ARCHIVÉS, jamais supprimés ; statut par RPC
//  nachtrag_entscheiden ».  Migration : 20261109110200 (trg_18b).
//
//  ① un Nachtrag genehmigt/abgerechnet ne quitte pas la liste — ni en
//    silence, ni annoncé par la geste app_state_setzen_mit_entfernen, ni pour
//    la chefin qui tient le droit de décider ;
//  ② l'archiver (archiviert = true, statut et montant intacts) passe, même
//    pour le projektmanager ; un archivé ne se « désarchive » pas ;
//  ③ un Nachtrag non décidé part toujours, annoncé, au Papierkorb ;
//  ④ le service n'est pas jugé ; le statut reste jugé par trg_18 (non touché).
//  Mutant : sans la migration (G25_OHNE=1) → ① et ② (désarchiver) ROUGES.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261109110200_g25_nachtrag_entschieden_archivieren.sql";
const OHNE = process.env.G25_OHNE === "1";
const KEY = "state:nachtraege";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(drole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[drole], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
async function patchAls(drole, wert) {
  const v = await version(KEY);
  return als(drole, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [KEY, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const mitEntfernen = async (drole, rest, weg) => als(drole, async () =>
  (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4, $5) r", [KEY, JSON.stringify(rest), await version(KEY), weg, "AUDIT Testdaten"]))[0].r);
const nt = (id, status, extra = {}) => ({ id, nr: "N-" + id, projektId: "p-a", status, betrag: 950, betreff: "AUDIT Mehrstunden", ...extra });
const ARCH = { archiviert: true, archiviertAm: "2026-11-09T08:00:00.000Z", archivGrund: "projekt_geloescht" };

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("G25 ① · un Nachtrag décidé ne se supprime jamais", () => {
  for (const status of ["genehmigt", "abgerechnet"]) {
    it(`${status} : ni en silence, ni annoncé, ni par la chefin`, async () => {
      const V = [nt("n1", status), nt("n2", "erfasst")];
      await setzen(db, KEY, V);
      for (const wer of ["projektmanager", "chefin"]) {
        const r = await fehler(mitEntfernen(wer, [V[1]], ["n1"]));
        expect(r, `${wer} : un Nachtrag ${status} a été supprimé`).not.toBeNull();
        expect(r.message).toMatch(/nachtrag_archiv_verweigert|42501/);
      }
      expect((await lesen(db, KEY)).value).toEqual(V);
    });
  }
});

describe("G25 ② · il s'archive", () => {
  it("archiver passe (statut et montant intacts), même pour le projektmanager", async () => {
    const V = [nt("n1", "genehmigt"), nt("n2", "abgerechnet")];
    await setzen(db, KEY, V);
    const A = V.map((n) => ({ ...n, ...ARCH }));
    expect(await fehler(patchAls("projektmanager", A))).toBeNull();
    expect((await lesen(db, KEY)).value).toEqual(A);
  });
  it("un archivé ne se désarchive pas, et ne part pas", async () => {
    const A = [nt("n1", "genehmigt", ARCH)];
    await setzen(db, KEY, A);
    const r = await fehler(patchAls("chefin", [nt("n1", "genehmigt")]));
    expect(r, "désarchivé").not.toBeNull();
    expect(r.code).toBe("42501");
    expect((await fehler(mitEntfernen("chefin", [], ["n1"])))).not.toBeNull();
    expect((await lesen(db, KEY)).value).toEqual(A);
  });
});

describe("G25 ③④ · le reste ne change pas", () => {
  it("un Nachtrag non décidé part, annoncé, au Papierkorb", async () => {
    const V = [nt("n1", "eingereicht"), nt("n2", "genehmigt")];
    await setzen(db, KEY, V);
    expect(await mitEntfernen("projektmanager", [V[1]], ["n1"])).toMatchObject({ ok: true });
    expect((await lesen(db, KEY)).value.map((n) => n.id)).toEqual(["n2"]);
  });
  it("le service n'est pas jugé", async () => {
    await setzen(db, KEY, [nt("n1", "genehmigt")]);
    await setzen(db, KEY, []);
    expect((await lesen(db, KEY)).value).toEqual([]);
  });
  it("le statut reste jugé par trg_18 : le projektmanager ne pose pas genehmigt, même archivé", async () => {
    await setzen(db, KEY, [nt("n1", "eingereicht")]);
    const r = await fehler(patchAls("projektmanager", [nt("n1", "genehmigt", ARCH)]));
    expect(r && r.message).toMatch(/nachtrag_entscheiden_verweigert/);
  });
});
