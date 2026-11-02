// ============================================================
//  QCM LOS-R2 · 30.10.2026 — DIE SAAT DER VIER NEUEN EINZELRECHTE
//  (20261031137000_qcm_r2_einzelrechte.sql ; Inhaber-Entscheide C8, C9, C10, R1).
//
//  ① jedes Recht steht im rechte_katalog, mit dem Standard des Codes ;
//  ② die Zeilen sind die HEUTIGEN Halter : C8 = Halter von sonder.vollzugriff,
//    R1 = schreiben.lohn ∩ lohn.saetze_lesen ohne QM ; C9/C10 laut Antwort ;
//  ③ kein bestehendes Recht bewegt sich ;
//  ④ C8 folgt den Haltern von HEUTE (ein vorher angepasster vollzugriff) ;
//  ⑤ ein zweiter Lauf legt Entzogenes nicht wieder an.
//  ROT AUF DER BASIS : die Migration fehlt (readFileSync wirft).
// ============================================================
/* global process */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { r32Base } from "../w4/_r32.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261031137000_qcm_r2_einzelrechte.sql";
const SQL = () => readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8");
const RECHTE = ["sonder.baustelle_ueberall_loeschen", "sonder.kontrolle_vorbereiten", "sonder.lohnsperren_baustelle", "lohn.saetze_pflegen"];

let db, vorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zeilen = async () => (await q("select rolle::text || '|' || permission k from public.role_permissions order by 1")).map((r) => r.k);
const traeger = async (recht) => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [recht])).map((r) => r.r);
const rollen = (droles) => droles.map((d) => DROLE_ZU_ROLLE[d]).sort();

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  vorher = await zeilen();
  await db.exec(SQL());
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① Katalog = Code", () => {
  for (const r of RECHTE)
    it(`${r} : im Katalog, Standard wie rechteKatalog.js`, async () => {
      const k = await q("select standard, art from public.rechte_katalog where recht = $1", [r]);
      expect(k.length).toBe(1);
      expect([...k[0].standard].sort()).toEqual([...standardRollen(r)].sort());
    });
});

describe("② die Halter", () => {
  it("C8 : genau die Halter von sonder.vollzugriff (heute administrator, geschaeftsfuehrung)", async () => {
    expect(await traeger(RECHTE[0])).toEqual(await traeger("sonder.vollzugriff"));
    expect(await traeger(RECHTE[0])).toEqual(rollen(["master", "chefin"]));
  });
  it("C9 : EL, QM, Projektmanager (+ administrator)", async () => {
    expect(await traeger(RECHTE[1])).toEqual(rollen(["master", "einsatzleiter", "qm", "projektmanager"]));
  });
  it("C10 : QM und EL (+ administrator, GF)", async () => {
    expect(await traeger(RECHTE[2])).toEqual(rollen(["master", "chefin", "einsatzleiter", "qm"]));
  });
  it("R1 : wer heute die Sätze schreibt, ohne QM", async () => {
    const schreiben = await traeger("schreiben.lohn"), lesen = await traeger("lohn.saetze_lesen");
    const heute = schreiben.filter((r) => lesen.includes(r) && r !== "qualitaetsmanagement");
    expect(await traeger(RECHTE[3])).toEqual([...new Set(["administrator", ...heute])].sort());
    expect(await traeger(RECHTE[3])).not.toContain("qualitaetsmanagement");
    expect(await traeger(RECHTE[3])).toEqual(rollen(["master", "chefin", "lohn"]));
  });
});

describe("③ kein bestehendes Recht bewegt sich", () => {
  it("nur Zeilen der vier neuen Rechte kommen dazu, keine geht", async () => {
    const jetzt = await zeilen();
    expect(vorher.filter((k) => !jetzt.includes(k))).toEqual([]);
    expect(jetzt.filter((k) => !vorher.includes(k)).every((k) => RECHTE.includes(k.split("|")[1]))).toBe(true);
  });
});

describe("④ C8 sät aus den Haltern von HEUTE", () => {
  it("ein vorher angepasster vollzugriff (Teamleiter dazu) wird übernommen", async () => {
    const frisch = await r32Base({ ohne: [MIGRATION] });
    try {
      await frisch.query("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.vollzugriff') on conflict do nothing");
      await frisch.exec(SQL());
      const t = (await frisch.query("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHTE[0]])).rows.map((r) => r.r);
      expect(t).toEqual(["administrator", "geschaeftsfuehrung", "teamleiter"]);
    } finally { await frisch.close(); }
  }, 300000);
});

describe("⑤ ein zweiter Lauf legt Entzogenes nicht wieder an", () => {
  it("QM das Vorbereiten entzogen, Migration erneut → bleibt entzogen", async () => {
    await db.query("delete from public.role_permissions where rolle = 'qualitaetsmanagement' and permission = $1", [RECHTE[1]]);
    await db.exec(SQL());
    expect(await traeger(RECHTE[1])).not.toContain("qualitaetsmanagement");
  });
});
