// JUMEAU-3 (24.12.2026) — banc de 20261224013100 : qui écrit au Fuhrpark sans le lire en entier remplit aussi la corbeille, sans jamais l'écraser.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als } from "../audit-droits/_welt.js";

const lies = (d, re) => fs.readFileSync(path.resolve("supabase", d, fs.readdirSync(path.resolve("supabase", d)).find((f) => re.test(f))), "utf8");
const HIN = lies("migrations", /^20261224013100_/), ZURUECK = lies("rollback", /^20261224013100_/), V4 = lies("migrations", /^20261113432600_/);
const AMORCE = V4.slice(V4.indexOf("insert into public.role_permissions (rolle, permission) values"), V4.indexOf("-- fin de l'amorçage ①"));
const ALT = { id: "k9", art: "kosten", eintrag: { id: "k9", betrag: 777.77 }, geloeschtAm: "2026-12-24T08:00:00Z", geloeschtVon: "P-BANC" };
const WERT = () => ({ fahrzeuge: [{ id: "f1", kennzeichen: "X-FIKTIV-1" }, { id: "f2", kennzeichen: "X-FIKTIV-2" }], zuordnungen: [{ id: "z1", fahrzeugId: "f1", von: "2026-12-01", bis: null }, { id: "z2", fahrzeugId: "f2", von: "2026-12-01", bis: null }],
  fuehrerscheine: {}, kfzKosten: [{ id: "k1", fahrzeugId: "f1", betrag: 50 }], versicherungen: [{ id: "v1", fahrzeugId: "f1", versicherungsnummer: "VS-1", beitrag: 812.5 }],
  ereignisse: [{ id: "e1", fahrzeugId: "f1", kosten: 450 }, { id: "e2", fahrzeugId: "f1", typ: "wartung" }], dokumente: [{ id: "d1", fahrzeugId: "f1", titel: "Schein" }], protokolle: [], papierkorb: [ALT] });

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const setze = (w) => q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(w)]);
const jetzt = async () => JSON.parse((await q(`select value::text v from public.app_state where key = 'state:fuhrpark'`))[0].v);
const satz = (id, art, eintrag, mehr = {}) => ({ id, art, eintrag, geloeschtAm: "2026-12-24T20:00:00Z", geloeschtVon: "P-EL", geloeschtGrund: "Probe", ...mehr });
/** Der Client : liest seine Sicht, ändert, schreibt sie durch dieselbe Tür. */
const schreibe = (tun) => als(db, "einsatzleiter", async () => {
  const r = (await q(`select public.app_state_eigen_lesen('state:fuhrpark') r`))[0].r, w = JSON.parse(r.value);
  try { await q(`select public.app_state_eigen_schreiben('state:fuhrpark', $1, $2)`, [JSON.stringify(tun(w)), r.version]); return "ok"; } catch (e) { return "refus:" + e.code + " " + e.message; }
});

describe("20261224013100 · der Server füllt den Papierkorb", () => {
  beforeAll(async () => { db = await weltAufbauen(); await db.exec(AMORCE);
    await q(`insert into public.app_config (key, value) values ('read_from', '{"fuhrpark:fuehrerschein_tl_el":"an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
    await q(`select public.fuhrpark_fs_anwenden()`); });

  it("die Versicherung liegt mit ihrem echten Beitrag im Korb ; was andere gelöscht haben, bleibt", async () => {
    await setze(WERT());
    const erg = await schreibe((w) => { expect(w.papierkorb).toBeUndefined(); expect(w.versicherungen[0].beitrag).toBeUndefined();
      return { ...w, versicherungen: [], papierkorb: [satz("v1", "versicherung", w.versicherungen[0])] }; });
    const s = await jetzt(); expect(erg).toBe("ok"); expect(s.versicherungen).toEqual([]);
    expect(s.papierkorb).toEqual([ALT, satz("v1", "versicherung", WERT().versicherungen[0])]);
  });
  it("drei löschen nacheinander — Einsatzleitung, Fuhrpark (liest alles), wieder Einsatzleitung : alle Zeilen bleiben, in dieser Reihenfolge", async () => {
    await setze(WERT());
    expect(await schreibe((w) => ({ ...w, versicherungen: [], papierkorb: [satz("v1", "versicherung", w.versicherungen[0])] }))).toBe("ok");
    const voll = await als(db, "fuhrpark", async () => { const r = (await q(`select value::text v, version from public.app_state where key = 'state:fuhrpark'`))[0], w = JSON.parse(r.v);
      expect(w.papierkorb.map((x) => x.id)).toEqual(["k9", "v1"]);   // sie sieht die Zeile der ersten, mit dem echten Beitrag
      return (await q(`update public.app_state set value = $1, version = version + 1 where key = 'state:fuhrpark' and version = $2 returning version`, [JSON.stringify({ ...w, kfzKosten: [], papierkorb: [...w.papierkorb, satz("k1", "kosten", w.kfzKosten[0])] }), r.version])).length; });
    expect(voll).toBe(1);
    expect(await schreibe((w) => ({ ...w, dokumente: [], papierkorb: [satz("d1", "dokument", w.dokumente[0])] }))).toBe("ok");
    const W = WERT(); expect((await jetzt()).papierkorb.map((x) => x.eintrag)).toEqual([ALT.eintrag, W.versicherungen[0], W.kfzKosten[0], W.dokumente[0]]);
  });
  it("das Fahrzeug nimmt genau das mit, was wirklich verschwindet", async () => {
    await setze(WERT());
    const erg = await schreibe((w) => ({ ...w, fahrzeuge: w.fahrzeuge.filter((f) => f.id !== "f1"), zuordnungen: w.zuordnungen.filter((z) => z.fahrzeugId !== "f1"), ereignisse: w.ereignisse.filter((e) => e.id !== "e2"), dokumente: [],
      fahrzeugeArchiv: [{ ...w.fahrzeuge[0], archiviertAm: "2026-12-24T20:00:00Z" }], papierkorb: [satz("f1", "fahrzeug", w.fahrzeuge[0], { kaskade: {} })] }));
    const s = await jetzt(), W = WERT(); expect(erg).toBe("ok"); expect(s.papierkorb).toHaveLength(2); expect(s.papierkorb[0]).toEqual(ALT);
    expect(s.papierkorb[1].kaskade).toEqual({ zuordnungen: [W.zuordnungen[0]], ereignisse: [W.ereignisse[1]], dokumente: W.dokumente, protokolle: [] });
    expect(s.kfzKosten).toEqual(W.kfzKosten); expect(s.ereignisse).toEqual([W.ereignisse[0]]);
  });
  it("leeren, ändern oder erfinden geht nicht", async () => {
    for (const falsch of [[], [{ ...ALT, eintrag: { id: "k9", betrag: 1 } }], [satz("v1", "versicherung", { id: "v1" })], [satz("x9", "kosten", { id: "x9", betrag: 5 })], [satz("v1", "anderes", {})]]) {
      await setze(WERT()); expect(await schreibe((w) => ({ ...w, fahrzeuge: [{ ...w.fahrzeuge[0], name: "neu" }, w.fahrzeuge[1]], papierkorb: falsch }))).toBe("ok");
      const s = await jetzt(); expect(s.papierkorb, JSON.stringify(falsch)).toEqual([ALT]); expect(s.fahrzeuge[0].name).toBe("neu");
    }
  });
  it("ohne Papierkorb im Bestand und ohne Sendung entsteht kein Feld (Schlüssel aus = wie bisher)", async () => {
    const { papierkorb, ...ohne } = WERT(); void papierkorb; await setze(ohne);
    expect(await schreibe((w) => ({ ...w, versicherungen: [] }))).toBe("ok"); expect("papierkorb" in (await jetzt())).toBe(false);
  });
  it("die Funktion ist von außen nicht rufbar ; zweimal hin, zurück, wieder hin ; zurück nur bei ausgeschaltetem Schlüssel", async () => {
    const def = async () => (await q(`select pg_get_functiondef('public.app_state_eigen_schreiben(text, text, bigint)'::regprocedure) f`))[0].f, a = await def();
    expect((await q(`select has_function_privilege('authenticated', 'public.app_state_fuhrpark_korb(jsonb, jsonb)', 'execute') r`))[0].r).toBe(false);
    await db.exec(HIN); expect(await def()).toBe(a);
    await q(`update public.app_config set value = value || '{"fuhrpark:papierkorb_1224":"an"}' where key = 'read_from'`); await expect(db.exec(ZURUECK)).rejects.toThrow("allumée");
    await q(`update public.app_config set value = value - 'fuhrpark:papierkorb_1224' where key = 'read_from'`); await db.exec(ZURUECK); expect(await def()).not.toContain("fuhrpark_korb"); await db.exec(ZURUECK);
    await db.exec(HIN); expect(await def()).toBe(a);
  });
});
