// ============================================================
//  W1-b (Audit 30.10.2026 : 01-B3, 03-H3, 08-B3) — DIE MA-SITZUNG LIEST
//  state:conf2, state:conf, state:ist und state:unterkunft NUR FÜR SICH
//  (Migration 20261031099800, Nachzug zu r35).
//
//  Welt wie r35 : Anna (Konto, Sakra auf Block 0 / Tag 0), Bert (Kollege auf
//  Block 0 / Tag 0, allein auf Tag 2 ; zweites Konto, kein Sakra), Carla
//  (Block 1). Gezählt : fremde Namen und Geheimnisse je Schlüssel, über BEIDE
//  Lesewege (app_state + app_state_eigen_lesen, und kv_tabellen_lesen).
//   ① je Schlüssel : genau die freigegebenen Ausnahmen, sonst 0 ;
//   ② ROT OHNE DEN FIX : ohne die Migration liest das MA-Konto mehr ;
//   ③ die Formen (Tür-Felder für Kollegen, Sakra-Team, Unterkunft ohne Geld) ;
//   ④ Dispo liest unverändert ganz ;
//   ⑤ Schreiben über die Projektion verliert nichts.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261031099800_w1b_ma_projektion_conf_ist_unterkunft.sql";
const MA1 = "00000000-0000-4000-8000-0000041b0001";   // Anna, Sakra
const MA2 = "00000000-0000-4000-8000-0000041b0002";   // Bert
const MASTER = "00000000-0000-4000-8000-0000041b0003";
// Klein geschrieben gezählt : die Schlüssel von conf/conf2 tragen den Namen als namensSchluessel.
const FREMD_ANNA = ["bert beispiel", "carla clever", "grund-b", "grund-c", "dora dispo", "eigner e", "miete-900", "uk-notiz"];

const montag = (() => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); })();
const tagIso = (n) => { const d = new Date(montag + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const SNAP_B = { d: tagIso(0), u: "07:00", b: "Nord", t: "", f: "300" };

const WERTE = {
  "app:stammdaten": { mitarbeiter: [
    { id: "m-1", name: "Anna Muster", email: "anna@w1b.test", funktionen: ["150"] },
    { id: "m-2", name: "Bert Beispiel", email: "bert@w1b.test", funktionen: ["300"] },
    { id: "m-3", name: "Carla Clever", email: "carla@w1b.test", funktionen: ["300"] }],
    baustellen: [{ id: "bs1", name: "Nord" }] },
  "plan:week:KW44": { tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [
    { a: "Nord, Hauptstr. 1", rn: "R1", t: ["Nord", "Nord", "Nord", "", "", "", ""],
      d: [["07:00", "Kunde A"], ["07:00", "Kunde A"], ["07:00", "Kunde A"], null, null, null, null],
      p: [[["150 SA", "Anna Muster", "", "", "m-1", ""], null, null],
          [["300", "Bert Beispiel", "", "1", "m-2", ""], null, ["300", "Bert Beispiel", "", "", "m-2", ""]]],
      m: [] },
    { a: "Süd, Weg 2", rn: "R2", t: ["Süd", "", "", "", "", "", ""], d: [["06:00", "Kunde B"], null, null, null, null, null, null],
      p: [[["300", "Carla Clever", "", "", "m-3", ""]]], m: [] }] },
  "state:conf2": {
    "KW44_anna muster": { ts: "2026-10-26T08:00:00Z", schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-10-26T08:00:00Z", v: "fa", snap: { d: tagIso(0) }, quelle: "app" } } },
    "KW44_bert beispiel": { ts: "2026-10-26T09:00:00Z", gedeckt: { am: "2026-10-26T09:00:00Z", schluessel: ["b0:t0:p1", "b0:t2:p1"] },
      schichten: {
        "b0:t0:p1": { st: "bestaetigt", ts: "2026-10-26T09:00:00Z", v: "fb", snap: SNAP_B, quelle: "app" },
        "b0:t2:p1": { st: "abgelehnt", ts: "2026-10-26T09:01:00Z", grund: "Grund-B privat", quelle: "app" } } },
    "KW44_carla clever": { ts: "2026-10-26T10:00:00Z", schichten: {
      "b1:t0:p0": { st: "abgelehnt", ts: "2026-10-26T10:00:00Z", grund: "Grund-C privat", stellvertretend: true, erfasst_von: "Dora Dispo" } } } },
  "state:conf": {
    "KW44_anna muster": "2026-10-26T08:00:00Z|app",
    "KW44_bert beispiel": "2026-10-26T09:00:00Z|wa",
    "KW44_carla clever": "2026-10-26T10:00:00Z|dispo" },
  "state:ist": {
    "KW44_0_0_0": { von: "07:00", bis: "15:00", st: "ok" },
    "KW44_0_0_1": { von: "07:00", bis: "16:00", st: "abw", notiz: "Bert Beispiel kam später" },
    "KW44_0_2_1": { von: "07:00", bis: "15:00", st: "ok", wer: "Bert Beispiel" },
    "KW44_1_0_0": { von: "06:00", bis: "14:00", st: "ok", wer: "Carla Clever" } },
  "state:unterkunft": { unterkuenfte: [
    { id: "u1", name: "Haus Nord", adresse: "Nordweg 1", kontakt: "0170-1", baustelle: "Nord", kostenMonat: 900,
      eigentuemer: "Eigner E", notiz: "UK-Notiz", zahlungen: [{ id: "z1", betrag: 900, text: "Miete-900" }],
      belegungen: [
        { id: "bl1", maId: "m-1", name: "Anna Muster", von: tagIso(0), bis: tagIso(4), bett: "B1" },
        { id: "bl2", maId: "m-2", name: "Bert Beispiel", von: tagIso(0), bis: tagIso(4), bett: "B2" }] },
    { id: "u2", name: "Haus Süd", adresse: "Südweg 2", kontakt: "0170-2", baustelle: "Süd", kostenMonat: 700,
      belegungen: [{ id: "bl3", maId: "m-3", name: "Carla Clever", von: tagIso(0), bis: tagIso(4) }] }] },
};
const SCHLUESSEL = ["state:conf2", "state:conf", "state:ist", "state:unterkunft"];
// Die freigegebenen Ausnahmen für Anna : der Kollege am eigenen Block-Tag (Tür-Felder bzw. Sakra-Team).
const ERLAUBT = {
  "state:conf2": { "bert beispiel": 1 },        // sein Eintrag, nur st/ts/v/snap der geteilten Schicht
  "state:conf": { "bert beispiel": 1 },         // sein Zeitstempel
  "state:ist": { "bert beispiel": 1 },          // Sakra : Berts Zelle am Tag 0 (mit seiner Notiz)
  "state:unterkunft": {},                       // nur Haus Nord mit Annas Belegung
};

const zaehle = (wert, liste = FREMD_ANNA) => {
  const s = JSON.stringify(wert ?? null).toLowerCase();
  return Object.fromEntries(liste.map((n) => [n, s.split(n).length - 1]).filter(([, c]) => c > 0));
};

async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== MIGRATION) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'anna@w1b.test'), ($2, 'bert@w1b.test'), ($3, 'master@w1b.test')", [MA1, MA2, MASTER]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@w1b.test', 'mitarbeiter', 'm-1', 'Anna Muster'), ($2, 'bert@w1b.test', 'mitarbeiter', 'm-2', 'Bert Beispiel')", [MA1, MA2]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@w1b.test', 'dispo', 'master')", [MASTER]);
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  /** Was das Konto von `key` liest : die Zeile, sonst die Part (wie supabase.js#get). */
  const liest = (sub, key) => als(sub, async () => {
    const z = await q("select value, version from public.app_state where key = $1", [key]);
    if (z.length) return { wert: JSON.parse(z[0].value), version: Number(z[0].version), ganz: true };
    const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [key]);
    return r && r.value != null ? { wert: JSON.parse(r.value), version: Number(r.version), ganz: false } : null;
  });
  const tuer = (sub, key) => als(sub, async () => {
    const [z] = await q("select value, quelle, da from public.kv_tabellen_lesen($1::text[])", [[key]]);
    return z && z.da ? JSON.parse(z.value) : null;
  });
  const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
  return { db, q, als, liest, tuer, voll };
}

let A, OHNE;
beforeAll(async () => {
  [A, OHNE] = await Promise.all([bauen(true), bauen(false)]);
}, 600000);
afterAll(async () => { if (A) await A.db.close(); if (OHNE) await OHNE.db.close(); });

describe("W1-b · MA-Projektion conf2/conf/ist/unterkunft — Lesen", () => {
  for (const key of SCHLUESSEL) {
    it(`① ${key} : nur die freigegebenen fremden Angaben, über beide Lesewege`, async () => {
      const r = await A.liest(MA1, key);
      expect(r, key).toBeTruthy();
      expect(r.ganz, key).toBe(false);
      expect(zaehle(r.wert)).toEqual(ERLAUBT[key]);
      expect(zaehle(await A.tuer(MA1, key))).toEqual(ERLAUBT[key]);
    });
  }

  it("② ROT OHNE DEN FIX : ohne die Migration liest das MA-Konto mehr, je Schlüssel", async () => {
    const mehr = [];
    for (const key of SCHLUESSEL) {
      const r = await OHNE.liest(MA1, key);
      const n = Object.values(zaehle(r && r.wert)).reduce((a, b) => a + b, 0);
      const soll = Object.values(ERLAUBT[key]).reduce((a, b) => a + b, 0);
      if (n > soll) mehr.push(key);
    }
    expect(mehr.sort()).toEqual([...SCHLUESSEL].sort());
  });

  it("③ conf2 : der eigene Eintrag ganz ; Bert nur die Tür-Felder der geteilten Schicht, die andere als Platzhalter ; Carla nicht", async () => {
    const { wert } = await A.liest(MA1, "state:conf2");
    expect(wert["KW44_anna muster"]).toEqual(WERTE["state:conf2"]["KW44_anna muster"]);
    expect(wert["KW44_bert beispiel"]).toEqual({ schichten: {
      "b0:t0:p1": { st: "bestaetigt", ts: "2026-10-26T09:00:00Z", v: "fb", snap: SNAP_B },
      "b0:t2:p1": {} } });
    expect(Object.keys(wert).sort()).toEqual(["KW44_anna muster", "KW44_bert beispiel"]);
  });

  it("③ conf : der eigene Eintrag und Berts Zeitstempel ; Carla nicht", async () => {
    const { wert } = await A.liest(MA1, "state:conf");
    expect(wert).toEqual({ "KW44_anna muster": "2026-10-26T08:00:00Z|app", "KW44_bert beispiel": "2026-10-26T09:00:00Z|wa" });
  });

  it("③ ist : die Sakra sieht ihr Team am Tag 0 ganz ; Berts Tag 2 und Carla nicht", async () => {
    const { wert } = await A.liest(MA1, "state:ist");
    expect(wert).toEqual({ "KW44_0_0_0": WERTE["state:ist"]["KW44_0_0_0"], "KW44_0_0_1": WERTE["state:ist"]["KW44_0_0_1"] });
  });

  it("③ ist : Bert (kein Sakra) sieht nur seine eigenen Zellen, nicht Annas", async () => {
    const { wert } = await A.liest(MA2, "state:ist");
    expect(Object.keys(wert).sort()).toEqual(["KW44_0_0_1", "KW44_0_2_1"]);
  });

  it("③ conf2 : Bert sieht Annas geteilte Schicht nur mit Tür-Feldern, ohne quelle", async () => {
    const { wert } = await A.liest(MA2, "state:conf2");
    expect(wert["KW44_anna muster"]).toEqual({ schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-10-26T08:00:00Z", v: "fa", snap: { d: tagIso(0) } } } });
    expect(wert["KW44_bert beispiel"]).toEqual(WERTE["state:conf2"]["KW44_bert beispiel"]);
    expect(wert).not.toHaveProperty(["KW44_carla clever"]);
  });

  it("③ unterkunft : nur das eigene Haus, ohne Miete, Eigentümer, Notiz, Zahlungen ; nur die eigene Belegung", async () => {
    const { wert } = await A.liest(MA1, "state:unterkunft");
    expect(wert).toEqual({ unterkuenfte: [{ id: "u1", name: "Haus Nord", adresse: "Nordweg 1", kontakt: "0170-1", baustelle: "Nord",
      belegungen: [WERTE["state:unterkunft"].unterkuenfte[0].belegungen[0]] }] });
  });

  it("④ Dispo (master) liest unverändert ganz", async () => {
    for (const key of SCHLUESSEL) {
      const r = await A.liest(MASTER, key);
      expect(r.ganz, key).toBe(true);
      expect(r.wert).toEqual(WERTE[key]);
    }
  });
});

describe("W1-b · Schreiben über die Projektion verliert nichts", () => {
  const schreibt = async (sub, key, aendern) => {
    const r = await A.liest(sub, key);
    expect(r.ganz, key).toBe(false);
    const neu = aendern(structuredClone(r.wert));
    return A.als(sub, () => A.q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(neu), r.version]));
  };

  it("conf2 : Annas Antwort kommt dazu ; Berts Grund, Carlas Vertretung und Berts gedeckt bleiben", async () => {
    const eintrag = { st: "bestaetigt", ts: "2026-10-27T07:00:00Z", v: "fa2", snap: { d: tagIso(0) }, quelle: "app" };
    await schreibt(MA1, "state:conf2", (w) => ({ ...w, "KW44_anna muster": { ...w["KW44_anna muster"],
      schichten: { ...w["KW44_anna muster"].schichten, "b0:t0:p0": eintrag } } }));
    const v = await A.voll("state:conf2");
    expect(v["KW44_anna muster"].schichten["b0:t0:p0"]).toEqual(eintrag);
    expect(v["KW44_bert beispiel"]).toEqual(WERTE["state:conf2"]["KW44_bert beispiel"]);
    expect(v["KW44_carla clever"]).toEqual(WERTE["state:conf2"]["KW44_carla clever"]);
  });

  it("conf : Annas Woche wird zurückgenommen ; Bert und Carla bleiben", async () => {
    await schreibt(MA1, "state:conf", (w) => { delete w["KW44_anna muster"]; return w; });
    const v = await A.voll("state:conf");
    expect(v).toEqual({ "KW44_bert beispiel": "2026-10-26T09:00:00Z|wa", "KW44_carla clever": "2026-10-26T10:00:00Z|dispo" });
  });

  it("unterkunft : ein Schreibversuch über die Part (der MA-Schirm schreibt hier nie) verliert nichts Verborgenes", async () => {
    // Problem melden geht als Glocke (unterkunftProblemMelden), nicht in state:unterkunft. Ob die
    // Schreibregel den Versuch annimmt oder ablehnt : Miete, Eigentümer, Notiz, Zahlungen und fremde
    // Belegungen bleiben.
    try {
      await schreibt(MA1, "state:unterkunft", (w) => { w.unterkuenfte[0].belegungen[0].bett = "B9"; return w; });
    } catch { /* abgelehnt : ebenso gut */ }
    const v = await A.voll("state:unterkunft");
    const [nord, sued] = v.unterkuenfte;
    expect(nord).toMatchObject({ kostenMonat: 900, eigentuemer: "Eigner E", notiz: "UK-Notiz", zahlungen: WERTE["state:unterkunft"].unterkuenfte[0].zahlungen });
    expect(nord.belegungen[1]).toEqual(WERTE["state:unterkunft"].unterkuenfte[0].belegungen[1]);
    expect(sued).toEqual(WERTE["state:unterkunft"].unterkuenfte[1]);
  });

  it("ist : Bert meldet seine Zeit am Tag 2 ; Annas und Carlas Zellen bleiben", async () => {
    await schreibt(MA2, "state:ist", (w) => ({ ...w, "KW44_0_2_1": { ...w["KW44_0_2_1"], bis: "15:30" } }));
    const v = await A.voll("state:ist");
    expect(v).toEqual({ ...WERTE["state:ist"], "KW44_0_2_1": { ...WERTE["state:ist"]["KW44_0_2_1"], bis: "15:30" } });
  });
});
