// ============================================================
//  COCKPIT-TEST K4 · K26.7c — die Dispo-Projektion von state:notation trägt
//  weder den Stellungnahme-Bericht (`text`) noch die Begründung der Schuldfrage
//  (20261031110500 ; Katalog docs/COCKPIT-TEST/K4-K26-KATALOG.md).
//
//  PGlite mit allen Migrationen BIS VOR 20261031110500, Saat, ein Konto je
//  Dispo-Profil und ein Mitarbeiter ; VORHER = was jeder sieht ; dann der Rest
//  der Migrationen ; NACHHER wird verglichen :
//   ① ohne Menü Notation (Projektion) : kein `text`, keine Begründung — alles
//     andere unverändert, Notenpunkte je Person (mitarbeiterId, quelle, delta)
//     und der Status der Schuldfrage bleiben (Wochenplan, Frage F1) ;
//   ② mit Menü Notation (oder benannter Ausnahme) : ganz, wie bisher ;
//   ③ der Mitarbeiter : seine Part, wie bisher ;
//   ④ Mutation : ohne die beiden Pfade in spec.dispo.ohne sähe Material den
//     Bericht wieder — die Wache hängt an genau diesen Einträgen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const ERSTE = "20261031110500";
const KEY = "state:notation";
const SERVER = { master: "administrator", chefin: "geschaeftsfuehrung", material: "materialwirtschaft",
  lnb: "ln_manager", qm: "qualitaetsmanagement" };
const srv = (d) => SERVER[d] || d;
const U = (i) => `00000000-0000-4000-8000-0000000c27${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, U(i)]));
const MA = U(80);
const BERICHT = "Bericht der Einsatzleitung über Bert";
const BEGRUENDUNG = "Absicherung nicht aufgebaut";
// Die Profile, die state:notation über die Dispo-Projektion lesen (r35-Messung).
const PROJEKTION = ["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung",
  "material", "lnb", "projektmanager"];

const WERT = {
  bewertungEreignisse: [
    { id: "e1", mitarbeiterId: "ma-2", quelle: "stellungnahme", refId: "s1", delta: -5, notiz: "intern" },
    { id: "e2", mitarbeiterId: "ma-1", quelle: "durchfuehrung", delta: 1 }],
  stellungnahmen: [
    { id: "s1", betreff: "Absicherung", baustelle: "Probe Gleis", status: "offen", createdAt: "2026-10-10", erstellt: "EL",
      text: BERICHT, beschreibung: "lang", verursacher: ["ma-2", "ma-1"],
      schuldfrage: {
        "ma-2": { status: "verschuldet", begruendung: BEGRUENDUNG, entschiedenAm: "2026-10-12", entschiedenVon: "EL" },
        "ma-1": "offen" },
      antworten: { "ma-2": { text: "Ich war da." } } },
    { id: "s2", betreff: "Ohne Schuldfrage", baustelle: "B2", status: "offen", createdAt: "2026-10-11", verursacher: [] }],
  notenVorschlaege: [], regeln: { start: 100 },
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
/** Was das Konto von state:notation sieht : die Zeile, sonst die Part (wie supabase.js). */
const sicht = (sub) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [KEY]);
  if (z.length) return { ganz: true, wert: JSON.parse(z[0].value) };
  const e = (await q("select public.app_state_eigen_lesen($1) e", [KEY]))[0].e;
  return { ganz: false, wert: e && e.value != null ? JSON.parse(e.value) : null };
});
const recht = async (d, p) => (await q("select 1 from public.role_permissions where rolle::text = $1 and permission = $2", [srv(d), p])).length > 0;
// jsonb ordnet die Schlüssel neu : verglichen wird kanonisch.
const kanon = (v) => (Array.isArray(v) ? v.map(kanon) : v && typeof v === "object"
  ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, kanon(v[k])])) : v);
/** Der VORHER-Wert ohne genau die zwei Felder, die K26.7c wegnimmt. */
const ohneBerichtUndBegruendung = (w) => ({ ...w, stellungnahmen: w.stellungnahmen.map((s) => {
  const rest = { ...s }; delete rest.text;
  if (!s.schuldfrage || typeof s.schuldfrage !== "object") return rest;
  return { ...rest, schuldfrage: Object.fromEntries(Object.entries(s.schuldfrage).map(([k, v]) => {
    if (!v || typeof v !== "object") return [k, v];
    const r = { ...v }; delete r.begruendung;
    return [k, r];
  })) };
}) });
const spec = async () => (await q("select spec from public.app_state_eigen_spec where grundschluessel = $1", [KEY]))[0].spec;

const VORHER = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const ma = await q(`insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')
    returning id, source_key`);
  const MID = Object.fromEntries(ma.map((r) => [r.source_key, r.id]));
  await q("insert into auth.users (id, email) values ($1, 'ma-2@k267c.invalid')", [MA]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma-2@k267c.invalid', 'mitarbeiter', 'ma-2', 'Bert Beispiel')", [MA]);
  await q("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [MA, MID["ma-2"]]);
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@k267c.invalid"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@k267c.invalid", d]);
  }
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1",
    [KEY, JSON.stringify(WERT)]);
  for (const d of ALLE_PROFILE) VORHER[d] = await sicht(KONTO[d]);
  VORHER.ma = await sicht(MA);
  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K26.7c · state:notation ohne Menü : kein Bericht, keine Begründung", () => {
  it("vorher (Befund) : die Projektion trug Bericht und Begründung", () => {
    const v = VORHER.material;
    expect(v.ganz).toBe(false);
    expect(v.wert.stellungnahmen[0].text).toBe(BERICHT);
    expect(v.wert.stellungnahmen[0].schuldfrage["ma-2"].begruendung).toBe(BEGRUENDUNG);
  });

  it("① Profil ohne Menü Notation : kein `text`, keine Begründung, Notenpunkte bleiben", async () => {
    expect(await recht("material", "ansicht.notation")).toBe(false);
    const n = (await sicht(KONTO.material)).wert;
    expect(n.stellungnahmen[0]).not.toHaveProperty("text");
    expect(JSON.stringify(n)).not.toContain(BERICHT);
    expect(JSON.stringify(n)).not.toContain(BEGRUENDUNG);
    // Wochenplan (hinweiseFuerPersonen) : Betreff, Baustelle, Status, Verursacher, Status der Schuldfrage.
    expect(n.stellungnahmen[0]).toMatchObject({ id: "s1", betreff: "Absicherung", baustelle: "Probe Gleis", status: "offen",
      verursacher: ["ma-2", "ma-1"] });
    expect(n.stellungnahmen[0].schuldfrage).toEqual({ "ma-2": { status: "verschuldet", entschiedenAm: "2026-10-12", entschiedenVon: "EL" },
      "ma-1": "offen" });
    // Kandidatenvergleich (Frage F1) : Notenpunkte je Person.
    expect(n.bewertungEreignisse.map(({ mitarbeiterId, quelle, delta }) => ({ mitarbeiterId, quelle, delta })))
      .toEqual([{ mitarbeiterId: "ma-2", quelle: "stellungnahme", delta: -5 }, { mitarbeiterId: "ma-1", quelle: "durchfuehrung", delta: 1 }]);
  });

  it("① jedes Projektions-Profil : NACHHER = VORHER ohne genau diese zwei Felder", async () => {
    const lesen = [], falsch = [];
    for (const d of ALLE_PROFILE) {
      const s = await sicht(KONTO[d]);
      if (s.ganz) continue;
      lesen.push(d);
      if (JSON.stringify(kanon(s.wert)) !== JSON.stringify(kanon(ohneBerichtUndBegruendung(VORHER[d].wert)))) falsch.push(d);
    }
    expect(lesen.sort()).toEqual([...PROJEKTION].sort());
    expect(falsch).toEqual([]);
  });

  it("② Profil mit Menü Notation (oder benannter Ausnahme) : ganz, wie bisher", async () => {
    const mitMenue = [];
    for (const d of ALLE_PROFILE) {
      if (PROJEKTION.includes(d)) continue;
      const s = await sicht(KONTO[d]);
      expect(s, d).toEqual(VORHER[d]);
      expect(s.ganz, d).toBe(true);
      expect(s.wert.stellungnahmen[0].text, d).toBe(BERICHT);
      if (await recht(d, "ansicht.notation")) mitMenue.push(d);
    }
    expect(mitMenue.length).toBeGreaterThan(0);
  });

  it("③ der Mitarbeiter : seine Part, wie bisher", async () => {
    expect(VORHER.ma.ganz).toBe(false);
    expect(await sicht(MA)).toEqual(VORHER.ma);
  });

  it("④ Mutation : ohne die beiden Pfade in spec.dispo.ohne sähe Material Bericht und Begründung wieder", async () => {
    const alt = await spec();
    const pfade = alt.dispo.ohne[0].pfade;
    const neu = pfade.filter((p) => !(p[0] === "stellungnahmen" && ["text", "schuldfrage"].includes(p[2])));
    expect(pfade.length - neu.length).toBe(2);
    await q("update public.app_state_eigen_spec set spec = jsonb_set(spec, '{dispo,ohne,0,pfade}', $2::jsonb) where grundschluessel = $1",
      [KEY, JSON.stringify(neu)]);
    try {
      const n = (await sicht(KONTO.material)).wert;
      expect(n.stellungnahmen[0].text).toBe(BERICHT);
      expect(n.stellungnahmen[0].schuldfrage["ma-2"].begruendung).toBe(BEGRUENDUNG);
    } finally {
      await q("update public.app_state_eigen_spec set spec = $2::jsonb where grundschluessel = $1", [KEY, JSON.stringify(alt)]);
    }
    expect((await sicht(KONTO.material)).wert.stellungnahmen[0]).not.toHaveProperty("text");
  });

  it("die Migration ist wiederholbar : kein Pfad doppelt", async () => {
    const vor = await spec();
    await spielen(db, ERSTE + "_k4_k26_notation_projektion.sql");
    expect(await spec()).toEqual(vor);
  });
});
