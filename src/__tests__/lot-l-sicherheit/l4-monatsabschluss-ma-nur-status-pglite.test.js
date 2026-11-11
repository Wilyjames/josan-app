// ============================================================
//  LOT L · 4 (11.11.2026) — state:monatsabschluss : la RLS ferme la clé à un
//  Mitarbeiter, mais app_state_eigen_lesen (DEFINER) lui servait la photo du
//  mois sans les € — donc, pour chaque collègue, nom, maId et minutes payées.
//  20261111111300 ajoute la part « ma » : le statut seul.
//  `LOTL_OHNE=1` : sans la migration, ① est rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, code, schalter } from "./_welt.js";

const MIGRATION = "20261111111300_lot_l_monatsabschluss_ma_nur_status.sql";
const WERT = { "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00Z",
  schnappschuss: { lohn: { brutto: 4321, jeMitarbeiter: [{ maId: "ben-b", name: "Ben Bauer", netMin: 9870, azkEinbehaltenStunden: 4, brutto: 2100 }] } } },
  "2026-11": { status: "offen" } };
let db;
const lesen = async (wer) => {
  const r = (await als(db, wer, () => db.query("select public.app_state_eigen_lesen('state:monatsabschluss') r"))).rows[0].r;
  return r && JSON.parse(r.value);
};

beforeAll(async () => {
  db = await welt([MIGRATION]);
  await db.query("insert into public.app_state (key, value) values ('state:monatsabschluss', $1)", [JSON.stringify(WERT)]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 4 · interrupteur AUS (défaut) : rien ne change", () => {
  it("⓪ Anna reçoit la photo du mois comme avant (sans les €), et la spec ne laisse pas sortir « ma_schalter »", async () => {
    const v = await lesen("anna");
    expect(v["2026-10"].schnappschuss.lohn.jeMitarbeiter[0].netMin).toBe(9870);
    expect(v["2026-10"].status).toBe("geschlossen");
    const spec = (await db.query("select spec from public.app_state_eigen_spec where grundschluessel = 'state:monatsabschluss'")).rows[0].spec;
    expect(spec.ma_schalter, "la part « ma » nomme son interrupteur").toBe("monatsabschluss_ma_nur_status");
    for (const wer of ["anna", "tom"]) {
      const r = (await als(db, wer, () => db.query("select public.app_state_eigen_spec_fuer($1::jsonb) r", [JSON.stringify(spec)]))).rows[0].r;
      expect(Object.keys(r), wer).not.toContain("ma_schalter");
      expect(Object.keys(r), wer).not.toContain("ma");
    }
  });
});

describe("lot L 4 · le Mitarbeiter lit le statut du mois, pas la paie des collègues (interrupteur EIN)", () => {
  beforeAll(async () => { await schalter(db, "monatsabschluss_ma_nur_status", true); });
  it("① Anna (Mitarbeiter) : plus de schnappschuss — ni nom, ni minutes payées de Ben", async () => {
    const v = await lesen("anna");
    expect(JSON.stringify(v)).not.toMatch(/Ben Bauer|netMin|9870|jeMitarbeiter/);
    expect(v["2026-10"].schnappschuss).toBeUndefined();
  });

  it("② rien ne se retire à ses écrans : le statut de chaque mois reste lisible", async () => {
    const v = await lesen("anna");
    expect(v["2026-10"].status).toBe("geschlossen");
    expect(v["2026-11"].status).toBe("offen");
  });

  it("③ le bureau lit comme avant : la photo sans les € pour qui n'a pas lohn.betraege_lesen", async () => {
    const v = await lesen("tom");
    const z = v["2026-10"].schnappschuss.lohn.jeMitarbeiter[0];
    expect(z.netMin).toBe(9870);
    expect(z.name).toBe("Ben Bauer");
    expect(z.brutto, "les € par personne restent sous lohn.betraege_lesen").toBeUndefined();
  });

  it("④ la clé reste fermée à l'écriture pour Anna, et sa ligne RLS reste invisible", async () => {
    expect(await code(als(db, "anna", () => db.query("select public.app_state_eigen_schreiben('state:monatsabschluss', '{}', 0)")))).not.toBe("ok");
    expect((await als(db, "anna", () => db.query("select count(*)::int n from public.app_state where key = 'state:monatsabschluss'"))).rows[0].n).toBe(0);
  });

  it("⑤ la migration se rejoue sans rien changer (idempotente)", async () => {
    const { spielen } = await import("../bugs947/l15/_pglite-dekor.js");
    const vor = (await db.query("select spec::text s, notiz from public.app_state_eigen_spec where grundschluessel = 'state:monatsabschluss'")).rows[0];
    await spielen(db, MIGRATION);
    expect((await db.query("select spec::text s, notiz from public.app_state_eigen_spec where grundschluessel = 'state:monatsabschluss'")).rows[0]).toEqual(vor);
  });

  it("⑥ bascule arrière : AUS rend la lecture d'avant", async () => {
    await schalter(db, "monatsabschluss_ma_nur_status", false);
    expect((await lesen("anna"))["2026-10"].schnappschuss.lohn.jeMitarbeiter[0].netMin).toBe(9870);
  });
});
