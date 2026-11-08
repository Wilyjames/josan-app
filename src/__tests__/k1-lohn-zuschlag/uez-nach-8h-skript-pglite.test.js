// ============================================================
//  K1-LOHN-ZUSCHLAG · 30.10.2026 — DATEN-LAUF scripts/daten/uez-nach-8h.mjs, NUR LOKAL IN PGLITE.
//  (Inhaber 20:30Z « le uz c'est après 8h corrige », #43 6532799236)
//
//  ① Vorschau schreibt nichts (Wert und Version unverändert) und zählt die falsche ÜZ-Regel.
//  ② --ja mit abweichender --erwartet-Zahl : Stopp, nichts geschrieben.
//  ③ --ja : neue Version ab Datum (Typ ueberstunden, 8 h), die alte bleibt ; Sicherung liegt vorher.
//  ④ --rollback gibt den Stand zurück (Text identisch) ; nach einer fremden Änderung : Stopp.
//  ⑤ ein geschlossener Monat wird verweigert, nichts geschrieben.
//  ⑥ Server (trg_12, 20261031099700) : das neue Feld einheit/eurProStunde schreibt, wer das Recht
//     hat ; ohne das Recht 42501 — keine neue Migration nötig.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { r32Base, ok, nein } from "../w4/_r32.js";
import { setzen, schreiben, lesen } from "../w4/_ma-schreiben.js";
import { lauf, KEY, sha256 } from "../../../scripts/daten/uez-nach-8h.mjs";

const UEZ = { id: "z-uez-prod", name: "ÜZ", proz: 25, typ: "tag", von: "", bis: "", tage: [0, 1, 2, 3, 4, 5, 6], aktiv: true, lohnart: 8104 };
const START = { loehne: { "anna-a": { std: 15 } }, vma: { modus: "hinweis", satz: 14, schwelle: 8 },
  zuschlaege: { feiertage: [], regeln: [
    { id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "22:00", bis: "06:00", tage: [], aktiv: true, lohnart: 8100 },
    { id: "z-so", name: "Sonntagszuschlag", proz: 50, typ: "tag", von: "", bis: "", tage: [6], aktiv: true, lohnart: 8101 }, UEZ] } };

let db, dir;
const roh = async () => (await db.query("select value, version from public.app_state where key = $1", [KEY])).rows[0];
const still = () => {};

beforeAll(async () => {
  db = await r32Base({});
  await setzen(db, KEY, START);
  await setzen(db, "state:monatsabschluss", { "2026-09": { status: "geschlossen" }, "2026-10": { status: "offen" } });
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "uez-8h-"));
}, 300000);
afterAll(async () => { if (db) await db.close(); if (dir) fs.rmSync(dir, { recursive: true, force: true }); });

describe("Daten-Lauf uez-nach-8h (PGlite)", () => {
  it("① Vorschau : zählt 1 Regel, schreibt nichts", async () => {
    const vor = await roh();
    const r = await lauf({ db, heute: "2026-10-30", log: still });
    expect(r.aktion).toBe("vorschau");
    expect(r.treffer.map((t) => t.name)).toEqual(["ÜZ"]);
    expect(r.vorschlag).toBe("2026-10-01");
    expect(await roh()).toEqual(vor);
  });
  it("② abweichende Zahl : Stopp, nichts geschrieben", async () => {
    const vor = await roh();
    const r = await lauf({ db, ja: true, ab: "2026-11-01", erwartet: 2, sicherung: path.join(dir, "x.json"), log: still });
    expect(r.aktion).toBe("stopp_zahl");
    expect(await roh()).toEqual(vor);
    expect(fs.existsSync(path.join(dir, "x.json"))).toBe(false);
  });
  it("⑤ geschlossener Monat : verweigert, nichts geschrieben", async () => {
    const vor = await roh();
    await expect(lauf({ db, ja: true, ab: "2026-09-01", erwartet: 1, sicherung: path.join(dir, "g.json"), log: still })).rejects.toThrow(/geschlossen/);
    expect(await roh()).toEqual(vor);
  });
  let sicherung, vorherText;
  it("③ --ja : neue Version ab 01.11.2026, alte bleibt ; Sicherung vor dem Schreiben", async () => {
    vorherText = (await roh()).value;
    sicherung = path.join(dir, "lauf.json");
    const r = await lauf({ db, ja: true, ab: "2026-11-01", erwartet: 1, sicherung, log: still });
    expect(r.aktion).toBe("umgewandelt");
    const s = JSON.parse(fs.readFileSync(sicherung, "utf8"));
    expect(s.vorher).toBe(vorherText);
    expect(s.vorherSha).toBe(sha256(vorherText));
    const w = (await lesen(db, KEY)).value;
    const ue = w.zuschlaege.regeln.filter((x) => x.name === "ÜZ");
    expect(ue).toHaveLength(2);
    expect(ue[0]).toEqual(UEZ);
    expect(ue[1]).toMatchObject({ typ: "ueberstunden", referenzStunden: 8, gueltigAb: "2026-11-01", proz: 25, lohnart: 8104 });
    expect(w.loehne).toEqual(START.loehne);
    // zweiter Lauf : nichts mehr zu tun
    expect((await lauf({ db, heute: "2026-10-30", log: still })).treffer).toEqual([]);
  });
  it("④ --rollback : Vorschau schreibt nichts, --ja gibt den Text identisch zurück", async () => {
    const nach = await roh();
    expect((await lauf({ db, rollback: true, sicherung, log: still })).aktion).toBe("vorschau_rollback");
    expect(await roh()).toEqual(nach);
    const r = await lauf({ db, rollback: true, ja: true, sicherung, log: still });
    expect(r.aktion).toBe("zurueck");
    expect((await roh()).value).toBe(vorherText);
  });
  it("④ nach einer fremden Änderung : Rollback stoppt", async () => {
    const s2 = path.join(dir, "lauf2.json");
    await lauf({ db, ja: true, ab: "2026-11-01", erwartet: 1, sicherung: s2, log: still });
    const w = (await lesen(db, KEY)).value; w.vma.satz = 15; await setzen(db, KEY, w);
    const vor = await roh();
    expect((await lauf({ db, rollback: true, ja: true, sicherung: s2, log: still })).aktion).toBe("stopp_bewegt");
    expect(await roh()).toEqual(vor);
  });
});

describe("⑥ Server : trg_12 lässt das Feld € pro Stunde zu (mit Recht), sonst 42501", () => {
  it("lohn schreibt einheit/eurProStunde", async () => {
    const w = (await lesen(db, KEY)).value;
    w.zuschlaege.regeln[0] = { ...w.zuschlaege.regeln[0], einheit: "eur", eurProStunde: 3 };
    ok(await schreiben(db, "lohn", KEY, w), "lohn");
    expect((await lesen(db, KEY)).value.zuschlaege.regeln[0].eurProStunde).toBe(3);
  });
  it("ohne das Recht : verweigert", async () => {
    await db.query("delete from public.role_permissions where rolle = 'lohn' and permission = 'lohn.zuschlaege_bearbeiten'");
    const w = (await lesen(db, KEY)).value;
    w.zuschlaege.regeln[0].eurProStunde = 4;
    nein(await schreiben(db, "lohn", KEY, w), "lohn ohne Recht");
    expect((await lesen(db, KEY)).value.zuschlaege.regeln[0].eurProStunde).toBe(3);
  });
});
