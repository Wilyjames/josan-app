// ============================================================
//  NETZ — LES BORNES EXACTES de chaque fenêtre des faits D2 (remarque de M3, bus t28p, 29.11), sur le corps ACTUEL
//  (20261129900800 … 901100 : [0-9] au lieu de \d). Jour de Berlin fixé au 01.12.2026.
//   fuhrpark   Wartung      J+1 … J+30          (J+0 et J+31 : rien)
//              Versicherung J−30 … J+60         (J−31 et J+61 : rien)
//              Bußgeld      J−30 … J+0          (J−31 et J+1 : rien)
//              HU/TÜV       J−30 … J+30         (J−31 et J+31 : rien)
//   rechnung   überfällig   J−60 … J−1          (J−61 et J+0 : rien)
//              Storno       J−60 … J+0          (J−61 et J+1 : rien)
//              bezahlt      J−180 … J+0         (J−181 et J+1 : rien)
//   verwaltung Austritt     J−30 … J+0          (J−31 et J+1 : rien)
//   projektierung geprüft   J−30 … J+0          (J−31 et J+1 : rien)
//   ① chaque borne, dedans et dehors ; ② [0-9] : des chiffres non ASCII ne passent pas ;
//   ③ le corps [0-9] rend les mêmes faits que le corps posé (\d) ; ④ inverse = corps posé à l'octet ; droits.
//  Monde de la matrice RLS (toutes les migrations). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const RACINE = process.cwd();
const lies = (d, f) => fs.readFileSync(path.join(RACINE, "supabase", d, f), "utf8");
const G = [["fuhrpark", "20261129900800_netz_ziffern_fuhrpark", "20261129900300_netz_g6_fuhrpark"],
  ["rechnung", "20261129900900_netz_ziffern_rechnung", "20261129900400_netz_g6_rechnung"],
  ["verwaltung", "20261129901000_netz_ziffern_verwaltung", "20261129900500_netz_g6_verwaltung"],
  ["projektierung", "20261129901100_netz_ziffern_projektierung", "20261129900600_netz_g6_projektierung"]]
  .map(([g, mig, alt]) => ({ g, fn: `tagesbericht_netz_ereignisse_${g}`, MIG: lies("migrations", `${mig}.sql`),
    INV: lies("rollback", `${mig}_inverse.sql`), ALT: lies("migrations", `${alt}.sql`) }));

const HEUTE = "2026-12-01";
const tag = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const SCHALTER = Object.fromEntries(["tagesbericht:netz", "tagesbericht:netz_wartung", "tagesbericht:netz_versicherung", "tagesbericht:netz_bussgeld",
  "tagesbericht:netz_tuev", "tagesbericht:netz_rechnung_ueberfaellig", "tagesbericht:netz_rechnung_storno", "tagesbericht:netz_rechnung_bezahlt",
  "tagesbericht:netz_austritt", "tagesbericht:netz_projektierung_geprueft"].map((k) => [k, "an"]));

// une ligne par borne : l'id dit le jour (p = plus, m = moins) ; un véhicule par police (aucune relève entre elles)
const WARTUNG = [0, 1, 30, 31]; const VERS = [-31, -30, 60, 61]; const BUSS = [-31, -30, 0, 1]; const TUEV = [-31, -30, 30, 31];
const UEBER = [-61, -60, -1, 0]; const STORNO = [-61, -60, 0, 1]; const BEZ = [-181, -180, 0, 1]; const DREISSIG = [-31, -30, 0, 1];
const k = (n) => (n < 0 ? `m${-n}` : `p${n}`);
const WELT = {
  "state:fuhrpark": {
    fahrzeuge: [{ id: "fz", status: "verfuegbar" }, ...VERS.map((n) => ({ id: `fzv${k(n)}`, status: "verfuegbar" })),
      ...TUEV.map((n) => ({ id: `fzt${k(n)}`, status: "verfuegbar", tuevBis: tag(n) }))],
    ereignisse: [...WARTUNG.map((n) => ({ id: `w${k(n)}`, fahrzeugId: "fz", typ: "wartung", datum: tag(n) })),
      ...BUSS.map((n) => ({ id: `b${k(n)}`, fahrzeugId: "fz", typ: "bussgeld", datum: `${tag(n)}T23:30:00Z` }))],
    versicherungen: VERS.map((n) => ({ id: `v${k(n)}`, fahrzeugId: `fzv${k(n)}`, bis: tag(n), status: "aktiv" })),
  },
  "state:rechnreg": { rows: [...UEBER.map((n) => ({ nr: `U${k(n)}`, status: "offen", faellig: tag(n) })),
    ...STORNO.map((n) => ({ nr: `S${k(n)}`, status: "storniert", datum: tag(n) })),
    ...BEZ.map((n) => ({ nr: `B${k(n)}`, status: "bezahlt", datum: tag(n) }))] },
  "state:kaskade_journal": DREISSIG.map((n) => ({ art: "mitarbeiter_entfernt", ziele: [`a${k(n)}`], begonnenAm: `${tag(n)}T08:00:00Z` })),
  "state:projektierung_index": DREISSIG.map((n) => ({ id: `p${k(n)}`, zustand: "geprueft", geaendert: tag(n) })),
};
const objekte = (r, typ) => r.filter((f) => f.typ === typ).map((f) => f.objekt).sort();

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const rpc = async (fn) => (await q(`select public.${fn}() r`))[0].r;
const welt = async (w) => {
  for (const [key, v] of Object.entries(w)) {
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  }
};

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(SCHALTER)]);
  await welt(WELT);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · bornes exactes des fenêtres (corps actuel)", () => {
  it("① fuhrpark : Wartung J+1…J+30, Versicherung J−30…J+60, Bußgeld J−30…J+0, HU/TÜV J−30…J+30", async () => {
    const r = await rpc("tagesbericht_netz_ereignisse_fuhrpark");
    expect(objekte(r, "fuhrpark:wartung_faellig")).toEqual(["wp1", "wp30"]);
    expect(objekte(r, "fuhrpark:versicherung_faellig")).toEqual(["vm30", "vp60"]);
    expect(objekte(r, "fuhrpark:bussgeld")).toEqual(["bm30", "bp0"]);
    expect(objekte(r, "fuhrpark:tuev_faellig")).toEqual([`fztm30.${tag(-30).replace(/-/g, "")}`, `fztp30.${tag(30).replace(/-/g, "")}`]);
  });

  it("① rechnung : überfällig J−60…J−1, Storno J−60…J+0, bezahlt J−180…J+0", async () => {
    const r = await rpc("tagesbericht_netz_ereignisse_rechnung");
    expect(objekte(r, "rechnung:ausgang_ueberfaellig")).toEqual(["Um1", "Um60"]);
    expect(objekte(r, "rechnung:storno")).toEqual(["Sm60", "Sp0"]);
    expect(objekte(r, "rechnung:bezahlt")).toEqual(["Bm180", "Bp0"]);
  });

  it("① verwaltung et projektierung : J−30…J+0", async () => {
    expect(objekte(await rpc("tagesbericht_netz_ereignisse_verwaltung"), "verwaltung:austritt")).toEqual(["am30", "ap0"]);
    expect(objekte(await rpc("tagesbericht_netz_ereignisse_projektierung"), "projektierung:geprueft")).toEqual(["pm30", "pp0"]);
  });

  it("② [0-9] : des chiffres non ASCII (arabes-indiens, pleine chasse) ne font aucun fait", async () => {
    const fremd = [["٢٠٢٦-١٢-١٥"], ["２０２６-１２-１５"]].flat();
    await welt({ "state:projektierung_index": fremd.map((d, i) => ({ id: `f${i}`, zustand: "geprueft", geaendert: d })) });
    expect(await rpc("tagesbericht_netz_ereignisse_projektierung")).toEqual([]);
    await welt({ "state:projektierung_index": WELT["state:projektierung_index"] });
  });

  it("③④ corps [0-9] = corps posé (\\d) fait pour fait ; inverse à l'octet ; droits ; rejouable", async () => {
    const corps = (s, fn) => s.slice(s.indexOf(`create or replace function public.${fn}()`)).trimEnd();
    for (const g of G) {
      const neu = await rpc(g.fn);
      await db.exec(g.INV);
      const alt = await rpc(g.fn);
      await db.exec(g.MIG); await db.exec(g.MIG);
      expect(neu, g.fn).toEqual(alt);
      expect(neu.length, g.fn).toBeGreaterThan(0);
      expect(corps(g.INV, g.fn), g.fn).toBe(corps(g.ALT, g.fn));
      expect(corps(g.MIG, g.fn), g.fn).toBe(corps(g.ALT, g.fn).replace(/\\d/g, "[0-9]"));
      expect(corps(g.MIG, g.fn), g.fn).not.toContain("\\d");
      const ex = (r) => q(`select has_function_privilege($1, 'public.${g.fn}()', 'execute') x`, [r]).then((x) => x[0].x);
      expect([await ex("service_role"), await ex("authenticated"), await ex("anon")], g.fn).toEqual([true, false, false]);
    }
  });
});
