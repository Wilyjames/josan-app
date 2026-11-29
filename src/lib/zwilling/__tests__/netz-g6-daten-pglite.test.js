// ============================================================
//  NETZ G6 + G7 (M3 t27p, 29.11.2026) — les fonctions de faits D2 SANS cast de date :
//   20261129900300 fuhrpark · 20261129900400 rechnung · 20261129900500 verwaltung · 20261129900600 projektierung.
//   ① témoin : le corps posé d'avant (l'inverse) ÉCHOUE sur un jour impossible (2026-02-30) — le risque était réel ;
//   ② le corps neuf : un jour impossible dans CHAQUE champ daté ne casse rien ; les faits lisibles sortent ;
//   ③ G7 : mois 00 / 13 et jour 00 / 32 refusés (le TÜV « 2026-12-00 » ne donne plus l'objet id.20261200) ;
//   ④ équivalence : pour des dates lisibles, corps neuf et corps posé rendent EXACTEMENT les mêmes faits ;
//   ⑤ droits, definer + search_path, rejouable ; chaque inverse = le corps posé, à l'octet ; plus aucun ::date.
//  Monde de la matrice RLS (toutes les migrations). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const RACINE = process.cwd();
const lies = (d, f) => fs.readFileSync(path.join(RACINE, "supabase", d, f), "utf8");
const G = [
  { fn: "tagesbericht_netz_ereignisse_fuhrpark", mig: "20261129900300_netz_g6_fuhrpark", alt: "20261129900200_netz_d2_tuev" },
  { fn: "tagesbericht_netz_ereignisse_rechnung", mig: "20261129900400_netz_g6_rechnung", alt: "20261128900500_netz_d2_rechnung" },
  { fn: "tagesbericht_netz_ereignisse_verwaltung", mig: "20261129900500_netz_g6_verwaltung", alt: "20261128900600_netz_d2_verwaltung" },
  { fn: "tagesbericht_netz_ereignisse_projektierung", mig: "20261129900600_netz_g6_projektierung", alt: "20261128900700_netz_d2_projektierung" },
].map((g) => ({ ...g, MIG: lies("migrations", `${g.mig}.sql`), INV: lies("rollback", `${g.mig}_inverse.sql`), ALT: lies("migrations", `${g.alt}.sql`) }));

const SCHALTER = Object.fromEntries(["tagesbericht:netz", "tagesbericht:netz_wartung", "tagesbericht:netz_versicherung", "tagesbericht:netz_bussgeld",
  "tagesbericht:netz_tuev", "tagesbericht:netz_rechnung_ueberfaellig", "tagesbericht:netz_rechnung_storno", "tagesbericht:netz_rechnung_bezahlt",
  "tagesbericht:netz_austritt", "tagesbericht:netz_projektierung_geprueft"].map((k) => [k, "an"]));
const UNMOEGLICH = "2026-02-30";

// des dates lisibles (dans la fenêtre du 01.12.2026)
const GUT = {
  "state:fuhrpark": {
    fahrzeuge: [{ id: "fz1", status: "verfuegbar", tuevBis: "2026-12-15" }, { id: "fz2", status: "verfuegbar" }],
    ereignisse: [{ id: "w1", fahrzeugId: "fz1", typ: "wartung", datum: "2026-12-15" }, { id: "b1", fahrzeugId: "fz2", typ: "bussgeld", datum: "2026-11-25" }],
    versicherungen: [{ id: "v1", fahrzeugId: "fz1", bis: "2027-01-20", status: "aktiv" }, { id: "v2", fahrzeugId: "fz2", bis: "2026-12-20", status: "aktiv" },
      { id: "v3", fahrzeugId: "fz2", bis: "2027-12-20", status: "aktiv" }],
  },
  "state:rechnreg": { rows: [{ nr: "RE-1", status: "offen", faellig: "2026-11-20" }, { nr: "RE-3", status: "storniert", datum: "2026-11-28" },
    { nr: "RE-4", status: "bezahlt", datum: "2026-11-15T09:00:00Z" }] },
  "state:kaskade_journal": [{ art: "mitarbeiter_entfernt", ziele: ["k1"], begonnenAm: "2026-11-20T08:00:00Z" }],
  "state:projektierung_index": [{ id: "p1", zustand: "geprueft", geaendert: "2026-11-25" }],
};
const ERWARTET = {
  tagesbericht_netz_ereignisse_fuhrpark: [{ typ: "fuhrpark:bussgeld", objekt: "b1" }, { typ: "fuhrpark:tuev_faellig", objekt: "fz1.20261215" },
    { typ: "fuhrpark:versicherung_faellig", objekt: "v1" }, { typ: "fuhrpark:wartung_faellig", objekt: "w1" }],
  tagesbericht_netz_ereignisse_rechnung: [{ typ: "rechnung:ausgang_ueberfaellig", objekt: "RE-1" }, { typ: "rechnung:bezahlt", objekt: "RE-4" },
    { typ: "rechnung:storno", objekt: "RE-3" }],
  tagesbericht_netz_ereignisse_verwaltung: [{ typ: "verwaltung:austritt", objekt: "k1" }],
  tagesbericht_netz_ereignisse_projektierung: [{ typ: "projektierung:geprueft", objekt: "p1" }],
};
// les mêmes, avec un jour impossible (et G7 : mois 00/13, jour 00/32) dans CHAQUE champ daté
const fp = GUT["state:fuhrpark"];
const SCHLECHT = {
  "state:fuhrpark": {
    fahrzeuge: [...fp.fahrzeuge, { id: "fz3", status: "verfuegbar", tuevBis: UNMOEGLICH }, { id: "fz4", status: "verfuegbar", tuevBis: "2026-12-00" },
      { id: "fz5", status: "verfuegbar", tuevBis: "2026-13-01" }, { id: "fz6", status: "verfuegbar", tuevBis: "2026-12-32" }],
    ereignisse: [...fp.ereignisse, { id: "w9", fahrzeugId: "fz1", typ: "wartung", datum: UNMOEGLICH },
      { id: "w8", fahrzeugId: "fz1", typ: "wartung", datum: "2026-12-00" }, { id: "b9", fahrzeugId: "fz1", typ: "bussgeld", datum: UNMOEGLICH }],
    versicherungen: [...fp.versicherungen, { id: "v9", fahrzeugId: "fz1", bis: UNMOEGLICH, status: "aktiv" },
      { id: "v8", fahrzeugId: "fz2", bis: "2026-00-10", status: "aktiv" }],
  },
  "state:rechnreg": { rows: [...GUT["state:rechnreg"].rows, { nr: "RE-8", status: "offen", faellig: UNMOEGLICH },
    { nr: "RE-9", status: "storniert", datum: UNMOEGLICH }, { nr: "RE-7", status: "bezahlt", datum: "2026-11-00" }] },
  "state:kaskade_journal": [...GUT["state:kaskade_journal"], { art: "mitarbeiter_entfernt", ziele: ["k9"], begonnenAm: UNMOEGLICH },
    { art: "mitarbeiter_entfernt", ziele: ["k8"], begonnenAm: "2026-11-00" }],
  "state:projektierung_index": [...GUT["state:projektierung_index"], { id: "p9", zustand: "geprueft", geaendert: UNMOEGLICH },
    { id: "p8", zustand: "geprueft", geaendert: "2026-13-25" }],
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const welt = async (w) => {
  for (const [key, v] of Object.entries(w)) {
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  }
};
const rpc = async (fn) => (await q(`select public.${fn}() r`))[0].r;
const fehlerVon = async (fn) => { try { await rpc(fn); return null; } catch (e) { return String(e.message || e); } };

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(SCHALTER)]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ G6 · aucune date impossible n'éteint un groupe", () => {
  it("① témoin : le corps posé d'avant échoue sur 2026-02-30 (chaque fonction) — puis le corps neuf revient", async () => {
    await welt(SCHLECHT);
    for (const g of G) {
      await db.exec(g.INV);
      expect(await fehlerVon(g.fn), g.fn).toMatch(/out of range|invalid|date/i);
      await db.exec(g.MIG);
    }
  });

  it("②③ corps neuf : un jour impossible dans chaque champ ne casse rien ; mois 00/13, jour 00/32 refusés ; les faits lisibles sortent", async () => {
    await welt(SCHLECHT);
    for (const g of G) {
      expect(await fehlerVon(g.fn), g.fn).toBeNull();
      expect(await rpc(g.fn), g.fn).toEqual(ERWARTET[g.fn]);
    }
    const objekte = JSON.stringify(await rpc("tagesbericht_netz_ereignisse_fuhrpark"));
    expect(objekte).not.toMatch(/20261200|20261301|20261232|20260230/);   // G7
  });

  it("④ équivalence : pour des dates lisibles, corps neuf = corps posé, fait pour fait", async () => {
    await welt(GUT);
    for (const g of G) {
      const neu = await rpc(g.fn);
      await db.exec(g.INV);
      const alt = await rpc(g.fn);
      await db.exec(g.MIG);
      expect(neu, g.fn).toEqual(alt);
      expect(neu, g.fn).toEqual(ERWARTET[g.fn]);
    }
  });

  it("⑤ droits ; definer + search_path ; rejouable ; inverse = corps posé à l'octet ; plus aucun ::date", async () => {
    const corps = (s, fn) => s.slice(s.indexOf(`create or replace function public.${fn}()`)).trimEnd();
    for (const g of G) {
      const ex = (r) => q(`select has_function_privilege($1, 'public.${g.fn}()', 'execute') x`, [r]).then((x) => x[0].x);
      expect(await ex("service_role"), g.fn).toBe(true);
      expect(await ex("authenticated"), g.fn).toBe(false);
      expect(await ex("anon"), g.fn).toBe(false);
      expect((await q("select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = $1", [g.fn]))[0], g.fn).toEqual({ d: true, c: ["search_path=\"\""] });
      expect(corps(g.INV, g.fn), g.fn).toBe(corps(g.ALT, g.fn));
      await db.exec(g.MIG); await db.exec(g.MIG);
      const code = corps(g.MIG, g.fn).replace(/--.*$/gm, "");
      expect(code.replace("public.tagesbericht_heute()", ""), g.fn).not.toMatch(/::date/);
      expect(code, g.fn).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|cron\.schedule|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
      expect(code, g.fn).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|beitrag|kosten|kennzeichen/i);
      // le seul changement : les dates (le corps neuf, sans les comparaisons, retombe sur le corps posé)
      const ohneDaten = (s) => corps(s, g.fn).replace(/--.*$/gm, "").replace(/'\^\\d\{4\}-[^']*'/g, "RE").replace(/::date/g, "")
        .replace(/to_char\(([^,]+), 'YYYY-MM-DD'\)/g, "$1").replace(/\s+/g, " ");
      expect(ohneDaten(g.MIG), g.fn).toBe(ohneDaten(g.ALT));
    }
  });
});
