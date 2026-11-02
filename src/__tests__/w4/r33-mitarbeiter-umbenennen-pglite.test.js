// ============================================================
//  R3.3 (Koordinator, 27.10.2026) — die Umbenennung eines Mitarbeiters als
//  EINE Server-Transaktion: public.mitarbeiter_umbenennen.
//
//  Spielt die Migrationen bis 20261029110100 (ausgeschlossen) und MISST das
//  Rot von vorher: die Verwaltung, die umbenennt, kann state:zeitbefunde
//  nicht schreiben, und die Funktion gibt es nicht. Spielt dann den Rest:
//   ① Verwaltung: alle Kaskaden in einem Zug (conf, conf2, wa,
//     durchfuehrung, zeitbefunde, lohnsonderfall, lohnfreigabe-Altbestand,
//     antraege, sonstige_antraege) — kopiert, alte Schlüssel bleiben, nichts
//     überschrieben, event_log je Speicher, Spiegel folgen (trg_95);
//   ② idempotent: der zweite Aufruf schreibt und spurt nichts;
//   ③ Einsatzleitung: abgelehnt (42501), nichts geschrieben;
//   ④ Homonym: die Namens-Karten bleiben, die Funktion sagt geteilt;
//   ⑤ atomar: ein unlesbarer Speicher mittendrin → nichts geschrieben.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261029110100";
const U = (n) => `00000000-0000-4000-8000-0000000c4${String(n).padStart(3, "0")}`;
const DU = { master: U(1), verwaltung: U(2), einsatzleiter: U(3), lohn: U(4) };

const STAMM = { mitarbeiter: [
  { id: "ma-1", name: "Camille Perrin-Roth" },   // schon umbenannt (Stammdaten zuerst)
  { id: "ma-2", name: "Bert Beispiel" },
  { id: "ma-3", name: "Dora Doppel" },
] };
const START = {
  "state:conf": { "2026-11-23_camille perrin": true, "2026-11-23_bert beispiel": true },
  "state:conf2": { "2026-11-23_camille perrin": { s1: "ja" }, "2026-11-30_camille perrin": { s9: "ja" },
    "2026-11-30_camille perrin-roth": { s9: "SCHON-DA" } },
  "state:wa": { "2026-11-23_camille perrin": { an: 1 } },
  "state:durchfuehrung": { "2026-11-23_camille perrin": { s1: "ok" } },
  "state:zeitbefunde": {
    "s:sch-1|p:camille perrin": { id: "s:sch-1|p:camille perrin", sid: "sch-1", person: { name: "Camille Perrin", maId: "ma-1" }, korrekturen: [], ist: 8 },
    "t:2026-11-24|p:camille perrin": { id: "t:2026-11-24|p:camille perrin", tag: "2026-11-24", person: { name: "Camille Perrin" }, korrekturen: [], ist: 6 },
    "s:sch-1|p:bert beispiel": { id: "s:sch-1|p:bert beispiel", sid: "sch-1", person: { name: "Bert Beispiel" }, korrekturen: [], ist: 8 },
  },
  "state:lohnsonderfall": { "camille perrin|2026-11-24": { grund: "Regen" }, "bert beispiel|2026-11-24": { grund: "x" } },
  "state:lohnfreigabe": { "2026-11|camille perrin": { status: "freigegeben", mitarbeiterId: "camille perrin", name: "Camille Perrin" },
    "2026-11|ma-2": { status: "freigegeben", mitarbeiterId: "ma-2" } },
  "state:antraege": [
    { id: "a1", typ: "urlaub", name: "Camille Perrin", maId: "ma-1", von: "2026-12-01", bis: "2026-12-02", status: "genehmigt" },
    { id: "a2", typ: "urlaub", name: "Bert Beispiel", maId: "ma-2", von: "2026-12-01", bis: "2026-12-02", status: "offen" },
  ],
  "state:sonstige_antraege": { antraege: [
    { id: "v1", typ: "vorschuss", mitarbeiterId: "ma-1", name: "Camille Perrin", status: "offen" },
    { id: "v2", typ: "vorschuss", mitarbeiterId: "ma-2", name: "Bert Beispiel", status: "offen" },
  ] },
};
const KEYS = Object.keys(START);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const umbenennen = (sub, id, alt, neu) =>
  als(sub, async () => (await q("select public.mitarbeiter_umbenennen($1, $2, $3) r", [id, alt, neu]))[0].r);
const lesen = async (key) => {
  const r = (await q("select value, version from public.app_state where key = $1", [key]))[0];
  return r ? { v: JSON.parse(r.value), version: Number(r.version) } : null;
};
const alle = async () => Object.fromEntries(await Promise.all(KEYS.map(async (k) => [k, await lesen(k)])));
const spuren = async () => (await q("select aktion, domaene, payload from public.event_log where quelle_key = 'mitarbeiter_umbenennen' order by id")).map((x) => x);
async function setzen(werte) {
  for (const [k, v] of Object.entries(werte)) {
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
  }
}

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [d, id] of Object.entries(DU)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, d + "@r33u.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, d + "@r33u.test", d]);
  }
  // der Spiegel state:zeitbefunde → zeitbefunde, wie in Produktion eingeschaltet (trg_95)
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"zeitbefunde":"an"}'::jsonb)
           on conflict (key) do update set value = excluded.value`);
  await setzen({ "app:stammdaten": STAMM, ...START });
  // das Rot von vorher, gemessen
  vorher.funktion = (await q("select count(*)::int n from pg_proc where proname = 'mitarbeiter_umbenennen'"))[0].n;
  vorher.direkt = await als(DU.verwaltung, async () => {
    try {
      const r = await db.query("update public.app_state set value = value where key = 'state:zeitbefunde'");
      return { zeilen: r.affectedRows ?? 0 };
    } catch (e) { return { fehler: String(e.message || e) }; }
  });
  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.3 · public.mitarbeiter_umbenennen", () => {
  it("das Rot von vorher: keine Funktion, und die Verwaltung schreibt state:zeitbefunde nicht", () => {
    expect(vorher.funktion).toBe(0);
    expect(vorher.direkt.fehler || vorher.direkt.zeilen === 0).toBeTruthy();
  });

  it("③ Einsatzleitung: abgelehnt, nichts geschrieben", async () => {
    const vor = await alle();
    await expect(umbenennen(DU.einsatzleiter, "ma-1", "Camille Perrin", "Camille Perrin-Roth")).rejects.toThrow(/Berechtigung/);
    await expect(umbenennen(DU.lohn, "ma-1", "Camille Perrin", "Camille Perrin-Roth")).rejects.toThrow(/Berechtigung/);
    expect(await alle()).toEqual(vor);
  });

  it("⑤ atomar: ein unlesbarer Speicher am Ende → auch die früheren bleiben unberührt", async () => {
    await q("update public.app_state set value = '{kaputt' where key = 'state:lohnfreigabe'");
    const vor = await alle().catch(() => null);
    const conf2 = await lesen("state:conf2");
    const n0 = (await spuren()).length;
    await expect(umbenennen(DU.verwaltung, "ma-1", "Camille Perrin", "Camille Perrin-Roth")).rejects.toThrow(/nicht lesbar/);
    expect(await lesen("state:conf2")).toEqual(conf2);
    expect((await spuren()).length).toBe(n0);
    expect(vor).toBeNull();   // lesen() selbst scheitert am kaputten Wert : der Zustand ist der von vorher
    await setzen({ "state:lohnfreigabe": START["state:lohnfreigabe"] });
  });

  it("① Verwaltung: alle Kaskaden in einem Zug, alte Schlüssel bleiben, nichts überschrieben", async () => {
    const vor = await alle();
    const spiegelVor = (await q("select count(*)::int n from public.zeitbefunde"))[0].n;
    const r = await umbenennen(DU.verwaltung, "ma-1", "Camille Perrin", "Camille Perrin-Roth");
    expect(r.geteilt).toBe(false);
    expect(r.zahlen).toEqual({ "state:conf": 1, "state:conf2": 1, "state:wa": 1, "state:durchfuehrung": 1,
      "state:zeitbefunde": 2, "state:lohnsonderfall": 1, "state:lohnfreigabe": 1,
      "state:antraege": 1, "state:sonstige_antraege": 1 });
    const n = await alle();
    for (const k of KEYS) expect(n[k].version, k).toBe(vor[k].version + 1);
    expect(n["state:conf"].v["2026-11-23_camille perrin-roth"]).toBe(true);
    expect(n["state:conf"].v["2026-11-23_camille perrin"]).toBe(true);
    expect(n["state:conf2"].v["2026-11-23_camille perrin-roth"]).toEqual({ s1: "ja" });
    expect(n["state:conf2"].v["2026-11-30_camille perrin-roth"]).toEqual({ s9: "SCHON-DA" });   // nie überschrieben
    expect(n["state:wa"].v["2026-11-23_camille perrin-roth"]).toEqual({ an: 1 });
    expect(n["state:durchfuehrung"].v["2026-11-23_camille perrin-roth"]).toEqual({ s1: "ok" });
    const zb = n["state:zeitbefunde"].v;
    expect(zb["s:sch-1|p:camille perrin-roth"]).toEqual({ id: "s:sch-1|p:camille perrin-roth", sid: "sch-1",
      person: { name: "Camille Perrin-Roth", maId: "ma-1" }, korrekturen: [], ist: 8 });
    expect(zb["t:2026-11-24|p:camille perrin-roth"].id).toBe("t:2026-11-24|p:camille perrin-roth");
    expect(zb["t:2026-11-24|p:camille perrin-roth"].person.name).toBe("Camille Perrin-Roth");
    expect(zb["s:sch-1|p:camille perrin"]).toEqual(START["state:zeitbefunde"]["s:sch-1|p:camille perrin"]);
    expect(zb["s:sch-1|p:bert beispiel"]).toEqual(START["state:zeitbefunde"]["s:sch-1|p:bert beispiel"]);
    expect(n["state:lohnsonderfall"].v["camille perrin-roth|2026-11-24"]).toEqual({ grund: "Regen" });
    expect(n["state:lohnfreigabe"].v["2026-11|camille perrin-roth"]).toEqual({ status: "freigegeben",
      mitarbeiterId: "camille perrin-roth", name: "Camille Perrin-Roth" });
    expect(n["state:lohnfreigabe"].v["2026-11|ma-2"]).toEqual(START["state:lohnfreigabe"]["2026-11|ma-2"]);
    expect(n["state:antraege"].v.map((a) => a.name)).toEqual(["Camille Perrin-Roth", "Bert Beispiel"]);
    expect(n["state:sonstige_antraege"].v.antraege.map((a) => a.name)).toEqual(["Camille Perrin-Roth", "Bert Beispiel"]);
    // event_log : eine Zeile je Speicher, mit der Domäne des Speichers
    const s = await spuren();
    expect(s.map((x) => `${x.payload.key}:${x.aktion}`).sort()).toEqual(["state:antraege:antraege_umbenannt",
      "state:conf2:bestaetigungen_umbenannt", "state:conf:bestaetigungen_umbenannt",
      "state:durchfuehrung:durchfuehrung_umbenannt", "state:lohnfreigabe:lohn_freigaben_umbenannt",
      "state:lohnsonderfall:lohn_sonderfaelle_umbenannt", "state:sonstige_antraege:sonstige_antraege_umbenannt",
      "state:wa:bestaetigungen_umbenannt", "state:zeitbefunde:zeitbefunde_umbenannt"]);
    expect(s.find((x) => x.aktion === "zeitbefunde_umbenannt").domaene).toBe("zeitbefund");
    // der Spiegel folgt (trg_95)
    expect(spiegelVor).toBe(3);
    expect((await q("select count(*)::int n from public.zeitbefunde"))[0].n).toBe(spiegelVor + 2);
    expect((await q("select ma_name from public.zeitbefunde where befund_schluessel = 's:sch-1|p:camille perrin-roth'"))[0].ma_name)
      .toBe("Camille Perrin-Roth");
    expect(await q("select meldung from public.kv_spiegel_fehler")).toEqual([]);
  });

  it("② idempotent: der zweite Aufruf schreibt und spurt nichts", async () => {
    const vor = await alle();
    const n0 = (await spuren()).length;
    const r = await umbenennen(DU.verwaltung, "ma-1", "Camille Perrin", "Camille Perrin-Roth");
    expect(r.zahlen).toEqual({});
    expect(await alle()).toEqual(vor);
    expect((await spuren()).length).toBe(n0);
  });

  it("④ Homonym: ein anderer trägt den neuen Namen → die Namens-Karten bleiben, geteilt", async () => {
    const vor = await alle();
    // Bert soll « Dora Doppel » heißen — den Namen trägt schon ma-3
    const r = await umbenennen(DU.master, "ma-2", "Bert Beispiel", "Dora Doppel");
    expect(r.geteilt).toBe(true);
    const n = await alle();
    for (const k of ["state:conf", "state:conf2", "state:wa", "state:durchfuehrung", "state:zeitbefunde",
      "state:lohnsonderfall", "state:lohnfreigabe"]) expect(n[k], k).toEqual(vor[k]);
    expect(n["state:zeitbefunde"].v["s:sch-1|p:dora doppel"]).toBeUndefined();
    // die Listen, durch die maId eindeutig, folgen
    expect(n["state:antraege"].v.find((a) => a.id === "a2").name).toBe("Dora Doppel");
  });

  it("Kleinschreibung oder Leerzeichen allein: nichts", async () => {
    const vor = await alle();
    const r = await umbenennen(DU.verwaltung, "ma-1", "Camille Perrin-Roth", "camille  perrin-roth ");
    expect(r.nichts).toBe(true);
    expect(await alle()).toEqual(vor);
  });
});
