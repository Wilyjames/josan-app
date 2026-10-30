// ============================================================
//  K3-FIX-WAECHTER-SERVER · 30.10.2026 — DIE WÄCHTER-REGEL AUF DEM SERVER
//  (20261031121000_k3_waechter_glocken_recht.sql ; Audit 08-B2, 08-B9, 10-M5).
//  Jedes der fünfzehn Dispo-Profile × Wächter-Glocke senden und zurückziehen.
//  Nur wer das Recht des Bereichs hält (role_permissions), schreibt oder zieht
//  zurück; der Lesestand des Empfängers bleibt frei; andere Glocken unberührt.
//  ROT ohne die Migration. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { U } from "../w4/_ma-schreiben.js";
import { schreibRollen } from "../../lib/roles.js";

const MIGRATION = "20261031121000_k3_waechter_glocken_recht.sql";
const UK = schreibRollen("unterkunft", null);   // Standard des Bereichs = Saat von schreiben.unterkunft
const KF = ["master", "chefin", "kraftstoff"];   // Saat von kraftstoff.bearbeiten (Prämisse unten)

async function als(db, wer, sql, params) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return { ok: true, rows: (await db.query(sql, params)).rows }; }
  catch (e) { return { ok: false, code: e.code, message: e.message }; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const senden = (db, wer, liste) => als(db, wer, "select public.glocke_senden($1::jsonb) r", [JSON.stringify(liste)]);
const zurueck = (db, wer, ids) => als(db, wer, "select public.glocke_zurueckziehen($1::text[]) n", [ids]);
const zeilen = async (db, q) => (await db.query(
  "select quelle_id, titel, zurueckgezogen_am, gelesen_am, empfaenger_id from public.notifications where quelle_id = $1", [q])).rows;
let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Prämissen", () => {
  it("die Saat der Rechte deckt sich mit dem Client", async () => {
    const r = async (p) => (await db.query("select array_agg(rolle::text order by rolle::text) a from public.role_permissions where permission = $1", [p])).rows[0].a;
    expect((await r("kraftstoff.bearbeiten")).length).toBeGreaterThan(0);
    expect(UK).toContain("unterkunft");
  });
});

describe("Senden: uk-pruefung (schreiben.unterkunft) und ks-beleg-mahnung (kraftstoff.bearbeiten)", () => {
  for (const p of PROFILE) {
    it(`${p}`, async () => {
      const halten = new Set((await db.query(
        "select distinct rp.permission from public.role_permissions rp where rp.rolle::text = any (public.rollen_von($1))", [U[p]])).rows.map((x) => x.permission));
      const uk = `uk-pruefung:test-${p}`, ks = `ks-beleg-mahnung:test-${p}`, frei = `andere:test-${p}`;
      const r = await senden(db, p, [
        { id: uk, an: "dispo:unterkunft", titel: "Prüfung" },
        { id: ks, an: "dispo:kraftstoff", titel: "Beleg fehlt" },
        { id: frei, an: "dispo:unterkunft", titel: "Andere" },
      ]);
      expect(r.ok, r.message).toBe(true);
      expect((await zeilen(db, uk)).length > 0).toBe(halten.has("schreiben.unterkunft"));
      expect((await zeilen(db, ks)).length > 0).toBe(halten.has("kraftstoff.bearbeiten"));
      expect((await zeilen(db, frei)).length).toBeGreaterThan(0);
    });
  }
  it("der Standard der Saat: unterkunft-Schreiber und Kraftstoff-Rollen", async () => {
    for (const p of PROFILE) {
      const n = (await zeilen(db, `uk-pruefung:test-${p}`)).length > 0;
      expect(n, p).toBe(UK.includes(p));
      expect((await zeilen(db, `ks-beleg-mahnung:test-${p}`)).length > 0, p).toBe(KF.includes(p));
    }
  });
});

describe("Zurückziehen", () => {
  it("ohne kraftstoff.bearbeiten zieht niemand eine fremde Mahnung zurück (10-M5)", async () => {
    const q = "ks-beleg-mahnung:fremd-1";
    await senden(db, "kraftstoff", [{ id: q, an: "dispo:kraftstoff", titel: "Beleg fehlt" }]);
    for (const p of PROFILE.filter((x) => !KF.includes(x))) {
      const r = await zurueck(db, p, [q]);
      expect(r.ok, r.message).toBe(true);
      expect(r.rows[0].n, p).toBe(0);
    }
    expect((await zeilen(db, q)).every((z) => z.zurueckgezogen_am === null)).toBe(true);
    const r = await zurueck(db, "kraftstoff", [q]);
    expect(r.rows[0].n).toBeGreaterThan(0);
    expect((await zeilen(db, q)).every((z) => z.zurueckgezogen_am !== null)).toBe(true);
  });
  it("Lohn (ohne schreiben.unterkunft) zieht keine Unterkunft-Glocke zurück, andere Glocken schon", async () => {
    await senden(db, "unterkunft", [{ id: "uk-freigabe:x", an: "dispo:unterkunft", titel: "Frei" }]);
    await senden(db, "lohn", [{ id: "andere:y", an: "dispo:unterkunft", titel: "Andere" }]);
    const r = await zurueck(db, "lohn", ["uk-freigabe:x", "andere:y"]);
    expect(r.rows[0].n).toBe((await zeilen(db, "andere:y")).length);
    expect((await zeilen(db, "uk-freigabe:x")).every((z) => z.zurueckgezogen_am === null)).toBe(true);
  });
});

describe("Ohne Konto (service_role, Cron, Edge Function)", () => {
  it("eine Wächter-Glocke ohne Konto wird geschrieben und zurückgezogen", async () => {
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.query(`insert into public.notifications (empfaenger_id, an, typ, titel, quelle_id) values ($1, 'dispo:unterkunft', 'nachricht', 'Cron', 'uk-pruefung:cron-1')`, [U.unterkunft]);
    expect((await zeilen(db, "uk-pruefung:cron-1")).length).toBe(1);
    await db.query("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'uk-pruefung:cron-1'");
    expect((await zeilen(db, "uk-pruefung:cron-1"))[0].zurueckgezogen_am).not.toBeNull();
  });
});

describe("Lesestand bleibt frei", () => {
  it("der Empfänger ohne Recht markiert seine Wächter-Glocke als gelesen", async () => {
    await senden(db, "unterkunft", [{ id: "uk-bedarf:lesen", an: "dispo:lohn", titel: "Bedarf" }]);
    const vor = await zeilen(db, "uk-bedarf:lesen");
    expect(vor.length).toBeGreaterThan(0);
    const r = await als(db, "lohn", "update public.notifications set gelesen_am = now() where quelle_id = 'uk-bedarf:lesen' and empfaenger_id = $1", [U.lohn]);
    expect(r.ok, r.message).toBe(true);
    const nach = (await zeilen(db, "uk-bedarf:lesen")).filter((z) => z.empfaenger_id === U.lohn);
    expect(nach.length).toBeGreaterThan(0);
    expect(nach.every((z) => z.gelesen_am !== null)).toBe(true);
  });
});

describe("ROT ohne 20261031121000", () => {
  it("ohne die Migration sendet Lohn eine Unterkunft-Prüfung und zieht eine fremde Mahnung zurück", async () => {
    const roh = await r32Base({ ohne: [MIGRATION] });
    try {
      await senden(roh, "lohn", [{ id: "uk-pruefung:roh", an: "dispo:unterkunft", titel: "P" }]);
      expect((await zeilen(roh, "uk-pruefung:roh")).length).toBeGreaterThan(0);
      await senden(roh, "kraftstoff", [{ id: "ks-beleg-mahnung:roh", an: "dispo:kraftstoff", titel: "B" }]);
      const r = await zurueck(roh, "lohn", ["ks-beleg-mahnung:roh"]);
      expect(r.rows[0].n).toBeGreaterThan(0);
    } finally { await roh.close(); }
  }, 300000);
  it("rejouable: die Migration zweimal ändert nichts", async () => {
    const fs = await import("node:fs");
    await db.exec(fs.readFileSync("supabase/migrations/" + MIGRATION, "utf8"));
    const n = (await db.query("select count(*)::int n from pg_trigger where tgname = 'trg_10_waechter_recht'")).rows[0].n;
    expect(n).toBe(1);
  });
});
