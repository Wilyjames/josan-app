// ============================================================
//  COCKPIT-TEST K4 · Kapitel 27 „Interne Bewertung und Stellungnahmen“ — Server-Seite.
//  PGlite mit ALLEN Migrationen und der Saat (wie supabase db reset). Gemessen wird
//  der Schlüssel `state:notation` (der aktive Datenweg : notationBackend() = "kv").
//  Katalog: docs/COCKPIT-TEST/K4-K27-KATALOG.md. Grün = Wache ; `it.fails` = ROT.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const SERVER = { master: "administrator", chefin: "geschaeftsfuehrung", material: "materialwirtschaft",
  lnb: "ln_manager", qm: "qualitaetsmanagement" };
const srv = (d) => SERVER[d] || d;
const U = (i) => `00000000-0000-4000-8000-0000000c27${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, U(i)]));
const MA1 = U(80), MA2 = U(81);

const NOTATION = {
  bewertungEreignisse: [
    { id: "e1", mitarbeiterId: "ma-1", quelle: "stellungnahme", delta: -5, notiz: "Verschulden festgestellt: intern" },
    { id: "e2", mitarbeiterId: "ma-2", quelle: "ln_verspaetung", delta: -3 }],
  stellungnahmen: [
    { id: "s1", betreff: "Absicherung", baustelle: "Probe Gleis", createdAt: "2026-10-10", status: "offen",
      text: "Bericht der Einsatzleitung über beide", verursacher: ["ma-1", "ma-2"],
      schuldfrage: { "ma-1": { status: "verschuldet", begruendung: "intern" } },
      antworten: { "ma-2": { text: "Ich war da.", sprache: "de" } } },
    { id: "s2", betreff: "Nur Bert", baustelle: "Probe Gleis", verursacher: ["ma-2"], status: "offen", antworten: {} }],
  notenVorschlaege: [
    { id: "v1", mitarbeiterId: "ma-1", quelle: "puenktlichkeit", status: "vorgeschlagen", delta: -2, minutenVerspaetung: 9 },
    { id: "v2", mitarbeiterId: "ma-2", quelle: "puenktlichkeit", status: "angenommen", delta: -5 }],
  regeln: { startwert: 100, deltas: { stellungnahme: -5 }, stufen: { gut: 80, mittel: 60 } },
  regelnVerlauf: [{ am: "2026-09-01" }],
};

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
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
/** Was das Konto vom Schlüssel sieht : die Zeile (REST), sonst seine Part (wie supabase.js / kvEigen.js). */
const sicht = (sub, key = "state:notation") => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return { ganz: true, wert: JSON.parse(z[0].value) };
  const e = (await q("select public.app_state_eigen_lesen($1) e", [key]))[0].e;
  return { ganz: false, wert: e && e.value != null ? JSON.parse(e.value) : null, version: e ? Number(e.version) : null };
});
const schreibtEigen = (sub, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben('state:notation', $1, $2) r", [JSON.stringify(wert), version]));
const voll = async () => JSON.parse((await q("select value from public.app_state where key = 'state:notation'"))[0].value);
const zuruecksetzen = () => q("update public.app_state set value = $1, version = version + 1 where key = 'state:notation'", [JSON.stringify(NOTATION)]);
const recht = async (d, p) => (await q("select 1 from public.role_permissions where rolle::text = $1 and permission = $2", [srv(d), p])).length > 0;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, ref, name] of [[MA1, "ma-1", "Anna Muster"], [MA2, "ma-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@k27.invalid"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, ref + "@k27.invalid", ref, name]);
  }
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@k27.invalid"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@k27.invalid", d]);
  }
  await q("insert into public.app_state (key, value, version) values ('state:notation', $1, 1) on conflict (key) do update set value = excluded.value, version = 1",
    [JSON.stringify(NOTATION)]);
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("K27 · Persönlicher Zugang (Server)", () => {
  it("K27.14 · der MA sieht die angeforderten EIGENEN Stellungnahmen — nie fremde, nie fremde Namen", async () => {
    const s = await sicht(MA1);
    expect(s.ganz).toBe(false);                                   // die Zeile selbst liest er nicht
    expect(s.wert.stellungnahmen.map((x) => x.id)).toEqual(["s1"]);
    expect(s.wert.stellungnahmen[0].verursacher).toEqual(["ma-1"]);
    expect(s.wert.stellungnahmen[0].antworten).toEqual({});       // die Antwort des Kollegen nicht
  });

  it("K27.15 · die MA-Sicht lädt keine Note, keinen Bericht, keine Schuldfrage, keine fremden Vorschläge", async () => {
    const w = (await sicht(MA1)).wert;
    expect(w).not.toHaveProperty("bewertungEreignisse");
    expect(w).not.toHaveProperty("regelnVerlauf");
    expect(w.stellungnahmen[0]).not.toHaveProperty("text");
    expect(w.stellungnahmen[0]).not.toHaveProperty("schuldfrage");
    expect(w.notenVorschlaege.map((v) => v.id)).toEqual(["v1"]);
  });

  it("K27.15b · Ist-Stand (FRAGE F3) : die MA-Sicht trägt den Bewertungsmaßstab (`regeln`) und das Delta des eigenen Vorschlags", async () => {
    const w = (await sicht(MA1)).wert;
    expect(w.regeln).toEqual(NOTATION.regeln);
    expect(w.notenVorschlaege[0].delta).toBe(-2);
  });

  it("K27.11 · der MA gibt seine Darstellung ab ; Bericht, Namen und fremde Antworten bleiben, wie sie sind", async () => {
    await zuruecksetzen();
    const p = await sicht(MA1);
    const neu = { ...p.wert, stellungnahmen: p.wert.stellungnahmen.map((s) => ({ ...s,
      antworten: { "ma-1": { text: "Am fost acolo.", sprache: "ro" } } })) };
    await schreibtEigen(MA1, neu, p.version);
    const s1 = (await voll()).stellungnahmen.find((x) => x.id === "s1");
    expect(s1.antworten["ma-1"]).toEqual({ text: "Am fost acolo.", sprache: "ro" });
    expect(s1.antworten["ma-2"]).toEqual({ text: "Ich war da.", sprache: "de" });
    expect(s1.text).toBe(NOTATION.stellungnahmen[0].text);
    expect(s1.verursacher).toEqual(["ma-1", "ma-2"]);
  });

  it("K27.10/13 · der MA kann weder eine Schuldfrage noch einen angenommenen Notenpunkt setzen", async () => {
    await zuruecksetzen();
    const p = await sicht(MA1);
    const mitSchuld = { ...p.wert, stellungnahmen: p.wert.stellungnahmen.map((s) => ({ ...s,
      schuldfrage: { "ma-1": { status: "kein_verschulden", begruendung: "selbst" } } })) };
    const e1 = await fehler(schreibtEigen(MA1, mitSchuld, p.version));
    const s1 = (await voll()).stellungnahmen.find((x) => x.id === "s1");
    expect(s1.schuldfrage).toEqual(NOTATION.stellungnahmen[0].schuldfrage);   // abgewiesen oder verworfen, nie übernommen
    const p2 = await sicht(MA1);
    const zuGut = { ...p2.wert, notenVorschlaege: [...p2.wert.notenVorschlaege,
      { id: "v9", mitarbeiterId: "ma-1", quelle: "manuell", status: "angenommen", delta: 9 }] };
    const e2 = await fehler(schreibtEigen(MA1, zuGut, p2.version));
    expect(e2 && e2.code).toBe("42501");
    expect((await voll()).notenVorschlaege.map((v) => v.id)).toEqual(["v1", "v2"]);
    expect(e1 === null || e1.code === "42501").toBe(true);
  });

  it("K27.15c · der MA liest die Zeile nicht über REST und schreibt sie nicht im Ganzen", async () => {
    await zuruecksetzen();
    const r = await als(MA1, () => q("update public.app_state set value = '{}' where key = 'state:notation' returning key"));
    expect(r).toEqual([]);
    expect((await voll()).bewertungEreignisse).toHaveLength(2);
  });
});

describe("K27 · Interne Sicht der Büroprofile", () => {
  it("K27.16 · die Büroprofile mit dem Menü Notation verfolgen Ereignisse und Entscheidungen ganz", async () => {
    await zuruecksetzen();
    const mitMenue = [];
    for (const d of ALLE_PROFILE) if (await recht(d, "ansicht.notation")) mitMenue.push(d);
    expect(mitMenue.sort()).toEqual(["chefin", "einsatzleiter", "master", "qm", "teamleiter"].sort());
    for (const d of mitMenue) {
      const s = await sicht(KONTO[d]);
      expect(s.ganz, d).toBe(true);
      expect(s.wert.stellungnahmen[0].schuldfrage, d).toEqual(NOTATION.stellungnahmen[0].schuldfrage);
      expect(s.wert.bewertungEreignisse, d).toHaveLength(2);
    }
  });

  it("K27.6b · Ist-Stand (FRAGE F4) : `sonder.note_korrigieren` wirkt nur im Client ; wer `state:notation` ganz schreibt, braucht es am Server nicht", async () => {
    const schreiber = [], ohneKorrektur = [];
    for (const d of ALLE_PROFILE) {
      await zuruecksetzen();
      const r = await als(KONTO[d], () => q(
        "update public.app_state set value = jsonb_set(value::jsonb, '{bewertungEreignisse}', '[]')::text, version = version + 1 where key = 'state:notation' returning key"));
      if (r.length) {
        schreiber.push(d);
        if (!(await recht(d, "sonder.note_korrigieren"))) ohneKorrektur.push(d);
      }
    }
    await zuruecksetzen();
    expect(schreiber.length).toBeGreaterThan(0);
    // Gemessen, nicht gewünscht : diese Profile können Notenpunkte am Server entfernen, ohne das Korrekturrecht.
    const ziel = globalThis.process && globalThis.process.env.K4_MESSUNG;
    if (ziel) fs.appendFileSync(ziel, JSON.stringify({ k: "K27.6b", schreiber, ohneKorrektur }) + "\n");
    expect(schreiber).toEqual(["master", "chefin", "teamleiter", "einsatzleiter", "lohn"]);
    expect(ohneKorrektur).toEqual(["lohn"]);   // Ausnahme r35 : schreiben.abschluss (Monatsabschluss archiviert alle Bücher)
  });
});
