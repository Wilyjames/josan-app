// ============================================================
//  r35 (27.10.2026) — DER MITARBEITER SIEHT NUR SICH SELBST
//  (Migration 20261029180600, Koordinations-Entscheid E1–E9).
//
//  Drei MA über zwei Blöcke : Anna (das Konto, Sakra auf Block 0 / Tag 0),
//  Bert (ihr Kollege auf Block 0 / Tag 0, allein auf Tag 2), Carla (Block 1).
//  Gezählt : fremde MA-Namen je Schlüssel, über BEIDE Lesewege (app_state +
//  app_state_eigen_lesen, und kv_tabellen_lesen).
//   ① je Schlüssel : genau die freigegebenen Ausnahmen, sonst 0 ;
//   ② ROT OHNE DEN FIX : dieselbe Messung ohne die Migration zählt mehr ;
//   ③ je Schlüssel : eine Schreibung über die Projektion verliert keinen
//     fremden Eintrag und kein verborgenes Feld ;
//   ④ chat:konv:* : seit C1.b (K1-RECHTE-27, 20261031127000) wie am 27.10. ; Dispo liest unverändert ganz.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261029180600_r35_ma_nur_eigene_zeilen.sql";
// Ohne den Fix : auch der Nachzug (180100) fehlt, er baut auf 180000.
// 31.10.2026 (FEHLER 122) : auch C15 E20 (160300) fehlt ohne den Fix — ihr app_state_lesbar ist
// « die Fassung 20261029180700, mit EINEM neuen ersten Zweig » (Kopf der Migration) und ruft das
// r35-Urteil ; ohne r35 spielte sie die r35-Lesung halb zurück (app_state_eigen_spec_von fehlt).
// E20 GRÜN : R15 #43 6542418657. In der Welt mit dem Fix (①, ③, E1–E9) bleibt sie gespielt.
const NACH_R35 = [MIGRATION, "20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql", "20261031160300_c15_e20_finanzen_rentabilitaet.sql"];
const MA1 = "00000000-0000-4000-8000-0000035a0001";
const MASTER = "00000000-0000-4000-8000-0000035a0002";
// Fremde Namen — und Carlas Kontaktdaten : in stammdaten zeigt der alte Stand die
// Namen ebenso, das Leck sind dort tel und E-Mail der Nicht-Kollegin.
const FREMD = ["Bert Beispiel", "Carla Clever", "0151-3", "carla@r35.test"];

// Die Woche von heute (Berlin), damit « nahe Wochen » sie findet.
const montag = (() => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); })();
const tagIso = (n) => { const d = new Date(montag + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const WERTE = {
  "app:stammdaten": { mitarbeiter: [
    { id: "m-1", name: "Anna Muster", tel: "0151-1", email: "anna@r35.test", pin: "1111", geburtstag: "1990-01-01", funktionen: ["150"] },
    { id: "m-2", name: "Bert Beispiel", tel: "0151-2", email: "bert@r35.test", pin: "2222", geburtstag: "1991-02-02", funktionen: ["300"], steuerklasse: "1" },
    { id: "m-3", name: "Carla Clever", tel: "0151-3", email: "carla@r35.test", pin: "3333", geburtstag: "1992-03-03", funktionen: ["300"] }],
    baustellen: [{ id: "bs1", name: "Nord" }] },
  "plan:week:KW44": { tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [
    { a: "Nord, Hauptstr. 1", rn: "R1", t: ["Nord", "Nord", "Nord", "", "", "", ""],
      d: [["07:00", "Kunde A"], ["07:00", "Kunde A"], ["07:00", "Kunde A"], null, null, null, null],
      p: [[["150 SA", "Anna Muster", "", "", "m-1", ""], null, null],
          [["300", "Bert Beispiel", "", "1", "m-2", ""], null, ["300", "Bert Beispiel", "", "", "m-2", ""]]],
      m: [["0", "Absperrgitter", 5, "geplant", "Lager"]] },
    { a: "Süd, Weg 2", rn: "R2", t: ["Süd", "", "", "", "", "", ""], d: [["06:00", "Kunde B"], null, null, null, null, null, null],
      p: [[["300", "Carla Clever", "", "", "m-3", ""]]], m: [["0", "Bake", 3, "geplant", "Lager"]] }] },
  "state:msgs": [
    { id: "x1", maId: "m-1", from: "ma", text: "Hallo" },
    { id: "x2", maId: "m-2", from: "ma", text: "Hier Bert Beispiel" },
    { id: "x3", maId: "m-3", from: "dispo", text: "An Carla Clever" }],
  "state:anwesen": {
    "KW44_0_0_0": { st: "da" },
    "KW44_0_0_1": { st: "krank", grund: "Grippe", wer: "Bert Beispiel", notiz: "privat" },
    "KW44_0_2_1": { st: "da", wer: "Bert Beispiel" },
    "KW44_1_0_0": { st: "da", wer: "Carla Clever" } },
  "state:psaq": {
    "KW44_0_0_0": { ok: true, wer: "Anna Muster" },
    "KW44_0_0_1": { ok: true, wer: "Bert Beispiel" },
    "KW44_1_0_0": { ok: true, wer: "Carla Clever" } },
  "state:ln": {
    "KW44|0|0": { wer: "Bert Beispiel", fileId: "f-ln1", st: "ok" },
    "KW44|0|2": { wer: "Bert Beispiel", fileId: "f-ln2" },
    "KW44|1|0": { wer: "Carla Clever", fileId: "f-ln3" } },
  "state:antraege": [
    { id: "a1", name: "Anna Muster", maId: "m-1", typ: "urlaub", von: tagIso(4), bis: tagIso(4), status: "beantragt" },
    { id: "a2", name: "Bert Beispiel", maId: "m-2", typ: "krank", von: tagIso(0), bis: tagIso(0), status: "genehmigt", grund: "Grippe", detail: "AU" },
    { id: "a3", name: "Bert Beispiel", maId: "m-2", typ: "urlaub", von: tagIso(5), bis: tagIso(6), status: "genehmigt" },
    { id: "a4", name: "Carla Clever", maId: "m-3", typ: "krank", von: tagIso(0), bis: tagIso(0), status: "genehmigt" }],
  "state:material": {
    inventar: [{ id: "i1", name: "Absperrgitter", preis: 10 }],
    bewegungen: [
      { id: "b1", artikelId: "i1", typ: "ausgabe", menge: 2, baustelle: "Nord", empfaenger: "Anna Muster", empfaengerId: "m-1", wer: "Lager" },
      { id: "b2", artikelId: "i1", typ: "ausgabe", menge: 3, baustelle: "Nord", empfaenger: "Bert Beispiel", empfaengerId: "m-2", wer: "Lager", notiz: "für Bert" },
      { id: "b3", artikelId: "i1", typ: "ausgabe", menge: 1, baustelle: "Süd", empfaenger: "Carla Clever", empfaengerId: "m-3", wer: "Lager" }],
    rueckgaben: [{ id: "r1", maId: "m-2", maName: "Bert Beispiel", artikelId: "i1", menge: 1 }],
    verbrauch: [{ id: "v1", artikelId: "i1", name: "Absperrgitter", menge: 1, akteur: "Carla Clever", schicht: { sid: "s1", baustelle: "Süd", tag: tagIso(0) } }],
    nichtErhalten: [{ id: "n1", person: "Bert Beispiel", gemeldetVon: "Bert Beispiel" }],
    audit: [{ id: "au1", aktion: "ausgabe_gebucht", wer: "Carla Clever" }],
    vorschlagEntscheidungen: { k1: { von: "Bert Beispiel" } } },
  "state:fuhrpark": {
    fahrzeuge: [
      { id: "f1", kennzeichen: "B-JO 1", typ: "auto", mitarbeiterId: "m-2", mitarbeiterName: "Bert Beispiel", notiz: "Bert fährt" },
      { id: "f2", kennzeichen: "B-JO 2", typ: "auto", mitarbeiterId: "m-1", mitarbeiterName: "Anna Muster" }],
    zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m-2", mitarbeiterName: "Bert Beispiel", von: "2026-10-01" }],
    protokolle: [{ id: "p1", fahrzeugId: "f1", maId: "m-2", maName: "Bert Beispiel", km: 100 }],
    einstellungen: {} },
  "state:fahrgemeinschaften": { fahrgemeinschaften: [
    { id: "fg1", datum: tagIso(0), baustelle: "Nord", status: "Bestätigt", plaetze: 3, treffpunkt: "Bahnhof",
      fahrer: { maId: "m-2", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }],
      absagen: { "m-3": { grund: "Arzttermin", name: "Carla Clever", ts: "2026-10-26T08:00:00Z" } } },
    { id: "fg2", datum: tagIso(0), baustelle: "Süd", status: "Bestätigt", plaetze: 4, treffpunkt: "Bei Carla Clever",
      fahrer: { maId: "m-3", name: "Carla Clever" }, mitfahrer: [{ maId: "m-2", name: "Bert Beispiel" }] }] },
};
const KONV = {
  "chat:konv:s_kw44_b0_t0": true,
  "chat:konv:s_kw44_b1_t0": false,
  "chat:konv:d_s_kw44_b0_t0_anna-muster__bert-beispiel": true,
  "chat:konv:d_s_kw44_b1_t0_bert-beispiel__carla-clever": false,
};
// Die freigegebenen Ausnahmen (Entscheid 27.10) : so oft darf ein fremder Name stehen.
const ERLAUBT = {
  "plan:week:KW44": { "Bert Beispiel": 1 },          // E1 : Kollege derselben Schicht (Tag 0), nicht Tag 2
  "state:msgs": {},                                    // E3
  "state:material": {},                                // E4 : fremde Bewegungen ohne Person
  "state:anwesen": {},                                 // E5 : Sakra sieht st/grund, keinen Namen
  "state:ln": { "Bert Beispiel": 1 },                  // E6 : wer im Kasten der eigenen Schicht
  "state:psaq": {},                                    // E7
  "state:antraege": { "Bert Beispiel": 1 },            // E2 : Sakra, Team am selben Block+Tag, nur « abwesend »
  "app:stammdaten": { "Bert Beispiel": 1, "Carla Clever": 1 },   // E8 : andere {id, name}
  "state:fuhrpark": {},                                // Weißliste
  "state:fahrgemeinschaften": { "Bert Beispiel": 1, "Carla Clever": 1 },   // E9 : Fahrer, abgesagter Mitfahrer (ohne Grund)
};

const zaehle = (wert) => {
  const s = JSON.stringify(wert ?? null);
  return Object.fromEntries(FREMD.map((n) => [n, s.split(n).length - 1]).filter(([, c]) => c > 0));
};

async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // droits-fuites B2 (20261106120500) se greffe sur app_state_eigen_schreiben de r35 et LÈVE si le motif manque
  // (tour 3, M-3) : le monde sans r35 la laisse de côté, comme r35.
  for (const f of migrationsListe()) if (mitFix || !(NACH_R35.some((m) => f === m) || f === "20261106120500_droits_fuites_b2_verwaltung_medizin.sql" || f === "20261106120520_droits_fuites_probe_lotb_angleichen.sql" || f === "20261106140300_glocke_meldungen_zwei_masken.sql" || f === "20261111304200_rev_verlauf_h5_direkt_lesen.sql" || f === "20261111304300_rev_verlauf_seite_maske.sql" || f === "20261111429910_g10_verlauf_lohn_maske_serveur.sql")) await spielen(db, f);   // G10 429910 greffe app_state_lesbar dans sa forme r35/E20 (exclue de ce monde) et verlauf_direkt_verdeckt (304200, exclue)   // train 32b (A.mig) : rev-verlauf 304200/304300 s'appuient sur verlauf_med_verdeckt (B2 120500, exclue de ce monde) — comme h2
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'anna@r35.test'), ($2, 'master@r35.test')", [MA1, MASTER]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@r35.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@r35.test', 'dispo', 'master')", [MASTER]);
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  for (const k of Object.keys(KONV))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1)",
      [k, JSON.stringify({ messages: [{ id: "c-" + k.length, vonId: "m-2", vonName: "Bert Beispiel", text: "Treffpunkt 6 Uhr" }] })]);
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

describe("r35 · MA nur eigene Zeilen — Lesen", () => {
  for (const key of Object.keys(ERLAUBT)) {
    it(`① ${key} : nur die freigegebenen fremden Namen, über beide Lesewege`, async () => {
      const r = await A.liest(MA1, key);
      expect(r, key).toBeTruthy();
      expect(zaehle(r.wert)).toEqual(ERLAUBT[key]);
      expect(zaehle(await A.tuer(MA1, key))).toEqual(ERLAUBT[key]);
    });
  }

  it("② ROT OHNE DEN FIX : ohne die Migration liest das MA-Konto mehr fremde Namen, je Schlüssel", async () => {
    const mehr = [];
    for (const key of Object.keys(ERLAUBT)) {
      const r = await OHNE.liest(MA1, key);
      const n = Object.values(zaehle(r && r.wert)).reduce((a, b) => a + b, 0);
      const soll = Object.values(ERLAUBT[key]).reduce((a, b) => a + b, 0);
      if (n > soll) mehr.push(key);
    }
    expect(mehr.sort()).toEqual(Object.keys(ERLAUBT).sort());
  });

  it("E1 plan : der eigene Block-Tag mit Kollegen ; Tag 2 von Bert und Block 1 leer, Positionen bleiben", async () => {
    const { wert } = await A.liest(MA1, "plan:week:KW44");
    expect(wert.blocks).toHaveLength(2);
    expect(wert.blocks[0].p[1][0].slice(0, 5)).toEqual(["300", "Bert Beispiel", "", "1", "m-2"]);
    expect(wert.blocks[0].p[1][2]).toBeNull();
    expect(wert.blocks[0].d[2]).toBeNull();
    expect(wert.blocks[0].m).toEqual(WERTE["plan:week:KW44"].blocks[0].m);
    expect(wert.blocks[1]).toMatchObject({ a: "", p: [], m: [] });
  });

  it("E2 antraege : eigene ganz ; Sakra sieht Berts Abwesenheit am Tag 0 als « abwesend », ohne Grund ; Carla nicht", async () => {
    const { wert } = await A.liest(MA1, "state:antraege");
    expect(wert.map((a) => a.id)).toEqual(["a1", "a2"]);
    expect(wert[1]).toEqual({ id: "a2", name: "Bert Beispiel", maId: "m-2", von: tagIso(0), bis: tagIso(0), status: "genehmigt", typ: "abwesend" });
  });

  it("E5 anwesen : Sakra sieht Bert am Tag 0 nur mit st und grund ; Tag 2 und Carla nicht", async () => {
    const { wert } = await A.liest(MA1, "state:anwesen");
    expect(wert).toEqual({ "KW44_0_0_0": { st: "da" }, "KW44_0_0_1": { st: "krank", grund: "Grippe" } });
  });

  it("E4 material : fremde Bewegungen ohne Person ; fremde Rückgaben, Meldungen, Journal weg", async () => {
    const { wert } = await A.liest(MA1, "state:material");
    expect(wert.bewegungen[1]).toEqual({ id: "b2", artikelId: "i1", typ: "ausgabe", menge: 3, baustelle: "Nord" });
    expect(wert.rueckgaben).toEqual([]);
    expect(wert.nichtErhalten).toEqual([]);
    expect(wert.audit).toEqual([]);
    expect(wert.verbrauch[0]).not.toHaveProperty("akteur");
  });

  it("E8 stammdaten : Bert {id, name, tel, funktionen}, Carla {id, name}, die eigene Fiche ohne PIN", async () => {
    const { wert } = await A.liest(MA1, "app:stammdaten");
    expect(wert.mitarbeiter[1]).toEqual({ id: "m-2", name: "Bert Beispiel", tel: "0151-2", funktionen: ["300"] });
    expect(wert.mitarbeiter[2]).toEqual({ id: "m-3", name: "Carla Clever" });
    expect(wert.mitarbeiter[0]).toMatchObject({ id: "m-1", tel: "0151-1" });
    expect(wert.mitarbeiter[0]).not.toHaveProperty("pin");
  });

  it("E9 fahrgemeinschaften : die eigene Fahrt ohne Grund anderer ; die fremde nur Ziel, Zeit, Plätze", async () => {
    const { wert } = await A.liest(MA1, "state:fahrgemeinschaften");
    const [eigen, fremd] = wert.fahrgemeinschaften;
    expect(eigen.absagen["m-3"]).not.toHaveProperty("grund");
    expect(eigen.treffpunkt).toBe("Bahnhof");
    expect(fremd).toEqual({ id: "fg2", datum: tagIso(0), baustelle: "Süd", status: "Bestätigt", plaetze: 4, freiePlaetze: 3 });
  });

  // K1-RECHTE-27 (30.10.2026) : C1.b « retire » (Inhaber, QCM 30.10. ; Koordinator #43 6527959803) —
  // 20261031127000 nimmt die Beteiligungs-Prüfung zurück : chat:konv:* liest der MA wie am 27.10.
  // (KONV nennt weiter, wo er beteiligt ist ; gelesen wird jetzt jeder Faden).
  // S1 (03.11.2026, 20261103180290 EIN, Auftrag Inhaber) : la session MA ne lit plus que les fils
  // dont elle est participante — C1.b (lecture sans participation) ne vaut plus que sans EIN.
  it("④ chat:konv : sans S1 EIN lisible comme le 27.10. (C1.b) ; avec EIN seulement les siens", async () => {
    const ein = (await A.q("select lesen_scharf from public.app_state_ma_schalter"))[0]?.lesen_scharf === true;
    for (const [k, beteiligt] of Object.entries(KONV)) {
      const n = await A.als(MA1, () => A.q("select count(*)::int n from public.app_state where key = $1", [k]));
      expect([k, n[0].n]).toEqual([k, !ein || beteiligt ? 1 : 0]);
    }
  });

  it("④ Dispo (master) liest unverändert ganz", async () => {
    for (const key of ["state:msgs", "state:anwesen", "state:material", "plan:week:KW44"]) {
      const r = await A.liest(MASTER, key);
      expect(r.ganz, key).toBe(true);
      expect(r.wert).toEqual(WERTE[key]);
    }
  });
});

describe("r35 · MA nur eigene Zeilen — Schreiben über die Projektion verliert nichts", () => {
  /** Liest die Part, ändert sie wie das Écran, schreibt sie über app_state_eigen_schreiben. */
  const schreibt = async (key, aendern) => {
    const r = await A.liest(MA1, key);
    expect(r.ganz, key).toBe(false);
    const neu = aendern(structuredClone(r.wert));
    return A.als(MA1, () => A.q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(neu), r.version]));
  };

  it("msgs : die eigene Nachricht kommt dazu, die Fäden der anderen bleiben", async () => {
    await schreibt("state:msgs", (w) => [...w, { id: "x4", maId: "m-1", from: "ma", text: "Neu" }]);
    expect(await A.voll("state:msgs")).toEqual([...WERTE["state:msgs"], { id: "x4", maId: "m-1", from: "ma", text: "Neu" }]);
  });

  it("anwesen : der Sakra meldet Bert am Tag 0 ; Berts verborgene Felder, Tag 2 und Carla bleiben", async () => {
    await schreibt("state:anwesen", (w) => ({ ...w, "KW44_0_0_1": { st: "da", grund: "" } }));
    expect(await A.voll("state:anwesen")).toEqual({ ...WERTE["state:anwesen"],
      "KW44_0_0_1": { st: "da", grund: "", wer: "Bert Beispiel", notiz: "privat" } });
  });

  it("psaq : die eigene Quittung ; die anderen bleiben", async () => {
    await schreibt("state:psaq", (w) => ({ ...w, "KW44_0_0_0": { ok: false, wer: "Anna Muster" } }));
    expect(await A.voll("state:psaq")).toEqual({ ...WERTE["state:psaq"], "KW44_0_0_0": { ok: false, wer: "Anna Muster" } });
  });

  it("ln : der eigene Kasten ; die anderen Kästen bleiben", async () => {
    // LAUF 4 ln-l123 L-1 (20261107192500) : le MA ne pose que « hochgeladen » (garde de contenu state:ln).
    await schreibt("state:ln", (w) => ({ ...w, "KW44|0|0": { ...w["KW44|0|0"], st: "hochgeladen" } }));
    expect(await A.voll("state:ln")).toEqual({ ...WERTE["state:ln"], "KW44|0|0": { ...WERTE["state:ln"]["KW44|0|0"], st: "hochgeladen" } });
  });

  it("material : die eigene Rückgabe ; fremde Bewegungen behalten Person, Notiz ; Rückgaben, Journal, Entscheidungen bleiben", async () => {
    const r2 = { id: "r2", maId: "m-1", maName: "Anna Muster", artikelId: "i1", menge: 1 };
    await schreibt("state:material", (w) => ({ ...w, rueckgaben: [...w.rueckgaben, r2] }));
    expect(await A.voll("state:material")).toEqual({ ...WERTE["state:material"], rueckgaben: [...WERTE["state:material"].rueckgaben, r2] });
  });

  it("antraege : der eigene Antrag ; Berts Krank-Angaben und Carla bleiben", async () => {
    const a5 = { id: "a5", name: "Anna Muster", maId: "m-1", typ: "urlaub", von: tagIso(3), bis: tagIso(3), status: "beantragt" };
    await schreibt("state:antraege", (w) => [...w, a5]);
    expect(await A.voll("state:antraege")).toEqual([...WERTE["state:antraege"], a5]);
  });

  it("plan : die Materialmenge im eigenen Block ; Block 1 mit Carla und Berts Tag 2 bleiben", async () => {
    await schreibt("plan:week:KW44", (w) => { w.blocks[0].m[0][2] = 6; return w; });
    const v = await A.voll("plan:week:KW44");
    const soll = structuredClone(WERTE["plan:week:KW44"]); soll.blocks[0].m[0][2] = 6;
    expect(v).toEqual(soll);
  });

  it("fahrgemeinschaften : Empfang bestätigen ; der Grund der Absage und die fremde Fahrt bleiben", async () => {
    await schreibt("state:fahrgemeinschaften", (w) => {
      w.fahrgemeinschaften[0].empfangen = { "m-1": { am: "2026-10-27T07:00:00Z" } }; return w; });
    const v = await A.voll("state:fahrgemeinschaften");
    expect(v.fahrgemeinschaften[0].absagen["m-3"].grund).toBe("Arzttermin");
    expect(v.fahrgemeinschaften[0].empfangen).toEqual({ "m-1": { am: "2026-10-27T07:00:00Z" } });
    expect(v.fahrgemeinschaften[1]).toEqual(WERTE["state:fahrgemeinschaften"].fahrgemeinschaften[1]);
  });

  it("stammdaten : die eigene Telefonnummer ; PINs und Fichen der anderen bleiben", async () => {
    await schreibt("app:stammdaten", (w) => { w.mitarbeiter[0].tel = "0151-9"; return w; });
    const v = await A.voll("app:stammdaten");
    expect(v.mitarbeiter[0]).toMatchObject({ tel: "0151-9", pin: "1111" });
    expect(v.mitarbeiter.slice(1)).toEqual(WERTE["app:stammdaten"].mitarbeiter.slice(1));
  });
});
