// JUMEAU-3 (24.12.2026) — banc de 20261224013000 : la corbeille du Fuhrpark (coûts compris) n'est lue que par qui lit tout le Fuhrpark.
// Monde : toutes les migrations + les droits de production (audit-droits/_welt.js). Données inventées.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als } from "../audit-droits/_welt.js";

const lies = (d, re) => fs.readFileSync(path.resolve("supabase", d, fs.readdirSync(path.resolve("supabase", d)).find((f) => re.test(f))), "utf8");
const HIN = lies("migrations", /^20261224013000_/), ZURUECK = lies("rollback", /^20261224013000_/), V4 = lies("migrations", /^20261113432600_/);
const AMORCE = V4.slice(V4.indexOf("insert into public.role_permissions (rolle, permission) values"), V4.indexOf("-- fin de l'amorçage ①"));
const KORB = [{ id: "k9", art: "kosten", eintrag: { id: "k9", betrag: 777.77 }, geloeschtAm: "2026-12-24T08:00:00Z", geloeschtVon: "P-BANC", geloeschtGrund: "Probe" }];
const WERT = { fahrzeuge: [{ id: "f1", kennzeichen: "X-FIKTIV-1" }], zuordnungen: [], fuehrerscheine: {}, kfzKosten: [], versicherungen: [], ereignisse: [], papierkorb: KORB };
const OHNE = ["teamleiter", "einsatzleiter", "unterkunft", "statistiker", "projektmanager", "material", "lnb"];
const VOLL = ["master", "chefin", "fuhrpark", "verwaltung", "kraftstoff"];

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const setze = (w) => q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(w)]);
const schalter = async (an) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(an ? `update public.app_config set value = value || '{"fuhrpark:fuehrerschein_tl_el":"an"}' where key = 'read_from'` : `update public.app_config set value = value - 'fuhrpark:fuehrerschein_tl_el' where key = 'read_from'`);
  await q(`select public.fuhrpark_fs_anwenden()`);
};
const sicht = (wer) => als(db, wer, async () => {
  const d = await q(`select value::text v from public.app_state where key = 'state:fuhrpark'`);
  if (d.length) return JSON.parse(d[0].v);
  const r = (await q(`select public.app_state_eigen_lesen('state:fuhrpark') r`))[0].r;
  return r && r.value ? JSON.parse(r.value) : null;
});
const abdruck = async () => (await q(`select (select spec from public.app_state_eigen_spec where grundschluessel = 'state:fuhrpark') s, (select dispo from public.fuhrpark_fs_vorher where id = 1) v,
  pg_get_functiondef('public.fuhrpark_fs_anwenden()'::regprocedure) f`))[0];

describe("20261224013000 · die Papierkorb-Sicht des Fuhrparks", () => {
  beforeAll(async () => { db = await weltAufbauen(); await db.exec(AMORCE); await setze(WERT); });

  it.each([true, false])("Führerschein-Schalter an=%s : wer nur die Dispo-Sicht hat, sieht den Papierkorb nicht ; wer alles liest, sieht ihn", async (an) => {
    await schalter(an);
    for (const wer of VOLL) expect((await sicht(wer)).papierkorb, wer).toEqual(KORB);
    for (const wer of OHNE.filter((w) => an || !["teamleiter", "einsatzleiter"].includes(w))) {   // aus : diese zwei lesen heute die ganze Zeile, Kosten inbegriffen
      const s = await sicht(wer);
      expect(s && s.fahrzeuge, wer).toEqual(WERT.fahrzeuge); expect(JSON.stringify(s), wer).not.toContain("777.77"); expect("papierkorb" in s, wer).toBe(false);
    }
  });

  it("wer den Papierkorb nicht sieht, kann ihn beim Schreiben nicht leeren", async () => {
    await schalter(true);
    const erg = await als(db, "einsatzleiter", async () => {
      const r = (await q(`select public.app_state_eigen_lesen('state:fuhrpark') r`))[0].r, w = JSON.parse(r.value);
      try { await q(`select public.app_state_eigen_schreiben('state:fuhrpark', $1, $2)`, [JSON.stringify({ ...w, fahrzeuge: [{ ...w.fahrzeuge[0], name: "neu" }] }), r.version]); return "ok"; } catch (e) { return "refus:" + e.code; }
    });
    const jetzt = JSON.parse((await q(`select value::text v from public.app_state where key = 'state:fuhrpark'`))[0].v);
    expect(erg).toBe("ok"); expect(jetzt.fahrzeuge[0].name).toBe("neu"); expect(jetzt.papierkorb).toEqual(KORB);
  });

  it("nochmals anwenden ändert nichts ; der Rückweg weigert sich bei vollem Korb und stellt sonst alles zurück ; danach wieder hin", async () => {
    const a = await abdruck();
    await db.exec(HIN); expect(await abdruck()).toEqual(a);
    await expect(db.exec(ZURUECK)).rejects.toThrow(/nicht leer|pas vide/);
    await setze({ ...WERT, papierkorb: [] });
    await db.exec(ZURUECK); const b = await abdruck();
    expect(JSON.stringify(b)).not.toContain("papierkorb");
    await db.exec(ZURUECK); expect(await abdruck()).toEqual(b);
    await db.exec(HIN); const c = await abdruck(); expect(c.f).toBe(a.f); expect(c.v).toEqual(a.v);
    expect(c.s.dispo.ohne).toHaveLength(a.s.dispo.ohne.length); expect(c.s.dispo.ohne).toEqual(expect.arrayContaining(a.s.dispo.ohne));
  });
});
