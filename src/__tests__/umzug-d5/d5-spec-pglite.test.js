// ============================================================
//  K1-UMZUG-D5 · DOMÄNENSPEZIFISCHES SQL (Migration 20261031500000) — GRÜN
//  ohne KERN : d5_schreib_zeile_spec (= Client lib/umzug/d5Zeilen.js) und
//  d5_schreib_zeile_gleich (Parität je Zeile, Spiegel-Identität je Tabelle)
//  für die sechs Schlüssel ; Rechte unverändert (role_permissions, Policies,
//  Tabellenrechte gleich vor/nach der Migration). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { datenbank, roh, als, A, M } from "./_buehne.js";
import { WERTE } from "./_werte.js";
import { D5_SPEC, D5_SCHLUESSEL, D5_BLOB, d5Spec } from "../../lib/umzug/d5Zeilen.js";

const MIG = ["20261031500000_umzug_d5_stammdaten_zeilen.sql", "20261031500100_umzug_d5_domaenen_anmelden.sql", "20261031500200_umzug_d5_regeln.sql"];
const RECHTE = `select md5(coalesce((select string_agg(r::text, '|' order by r::text) from public.role_permissions r), '')
  || coalesce((select string_agg(schemaname || tablename || policyname || cmd || coalesce(qual, '') || coalesce(with_check, ''), '|' order by 1)
               from pg_policies), '')
  || coalesce((select string_agg(grantee || table_name || privilege_type, '|' order by 1)
               from information_schema.role_table_grants where table_schema = 'public'), '')) as h`;
const gleich = (sub, key, teil, id, neu) =>
  als(sub, "select public.d5_schreib_zeile_gleich($1, $2, $3, $4) as g", [key, teil, id, neu === null ? null : JSON.stringify(neu)]).then((r) => r[0].g);

let rechteVor; let rechteNach;
beforeAll(async () => {
  const { nach } = await datenbank({ werte: WERTE, ohne: MIG });
  rechteVor = (await roh(RECHTE))[0].h;
  await nach();
  rechteNach = (await roh(RECHTE))[0].h;
}, 300000);
afterAll(async () => { if (G.db) await G.db.close(); });

describe("D5 · domänenspezifisches SQL", () => {
  it("Rechte unverändert (role_permissions, Policies, Tabellenrechte)", () => {
    expect(rechteNach).toBe(rechteVor);
  });

  it("Anmeldung beim KERN : sechs Domänen, Muster und Teile = d5_schreib_zeile_spec = Client", async () => {
    const z = await roh("select domaene, muster, spec, los from public.kv_zeilen_domaenen where los = 'D5' order by domaene");
    expect(z.map((x) => x.domaene)).toEqual(["dispoprofile", "fuhrpark", "personalakte", "qualis", "stammdaten", "verwaltung"]);
    for (const key of D5_SCHLUESSEL) {
      const d = (await roh("select (public.kv_zeilen_domaene($1)).domaene as d", [key]))[0].d;
      const cl = d5Spec(key);
      expect(d, key).toBe(cl.domaene);
      const spec = z.find((x) => x.domaene === d).spec;
      expect(spec, key).toEqual(cl.teile.map((t) => ({ teil: t.teil, pfad: t.pfad === null ? [] : [t.pfad], form: t.form })));
    }
    expect((await roh("select (public.kv_zeilen_domaene('state:qualis_x')).domaene as d"))[0].d, "Muster verankert").toBeNull();
    expect((await roh("select public.schreib_zeile_an('stammdaten') as a"))[0].a, "Standard AUS").toBe(false);
  });

  it("Spezifikation Server = Client, je Schlüssel ; demo: und Fremde : keine", async () => {
    expect(D5_SPEC.map((s) => s.domaene)).toEqual(["stammdaten", "verwaltung", "personalakte", "qualis", "fuhrpark", "dispoprofile"]);
    for (const key of D5_SCHLUESSEL) {
      const srv = (await roh("select public.d5_schreib_zeile_spec($1) as s", [key]))[0].s;
      const cl = d5Spec(key);
      expect(srv.domaene, key).toBe(cl.domaene);
      expect(srv.teile.map((t) => [t.teil, t.pfad, t.form]), key)
        .toEqual(cl.teile.map((t) => [t.teil, t.pfad === null ? [] : [t.pfad], t.form]));
    }
    expect((await roh("select public.d5_schreib_zeile_spec('demo:state:qualis') as s"))[0].s).toBeNull();
    expect((await roh("select public.d5_schreib_zeile_spec('state:lohnsaetze') as s"))[0].s).toBeNull();
    expect(d5Spec("demo:state:qualis")).toBeNull();
  });

  it("Spezifikation deckt jedes Feld der Startwerte (sonst wäre die Domäne nicht je Zeile ausdrückbar)", () => {
    for (const key of D5_SCHLUESSEL) {
      const t = d5Spec(key).teile;
      if (t[0].pfad === null) continue;
      for (const f of Object.keys(WERTE[key])) {
        if ((D5_BLOB[key] || []).includes(f)) expect(t.map((x) => x.pfad), key + "." + f + " bleibt BLOB").not.toContain(f);
        else expect(t.map((x) => x.pfad), key + "." + f).toContain(f);
      }
    }
  });

  const FAELLE = [
    ["app:stammdaten", "mitarbeiter", "ma-1", (w) => w.mitarbeiter[0], (e) => ({ ...e, tel: "0170 999" })],
    ["state:verwaltung", "urlaubKonto", "ma-1", (w) => w.urlaubKonto["ma-1"], (e) => ({ ...e, genommen: 9 })],
    ["state:verwaltung", "maDokumente", "d-1", (w) => w.maDokumente[0], (e) => ({ ...e, ablaufAm: "2030-01-01" })],
    ["state:verwaltung", "dokumentTypen", "t-1", (w) => w.dokumentTypen[0], (e) => ({ ...e, name: "Anders" })],
    ["state:personalakte", "dokumente", "d-1", (w) => w.dokumente["d-1"], (e) => ({ ...e, notiz: "x" })],
    ["state:personalakte", "medizinischZugriffe", "z-1", (w) => w.medizinischZugriffe[0], (e) => ({ ...e, akteur: "Y" })],
    ["state:qualis", "", "q-1", (w) => w[0], (e) => ({ ...e, ablauf: "2031-01-01" })],
    ["state:fuhrpark", "fahrzeuge", "f-1", (w) => w.fahrzeuge[0], (e) => ({ ...e, notiz: "neu" })],
    ["state:fuhrpark", "versicherungen", "v-1", (w) => w.versicherungen[0], (e) => ({ ...e, nummer: "9" })],
    ["state:fuhrpark", "einstellungen", "", (w) => w.einstellungen, (e) => ({ ...e, x: 1 })],
    ["state:dispoprofiles", "", "a@d5.test", (w) => w["a@d5.test"], (e) => ({ ...e, name: "Neu" })],
  ];
  it.each(FAELLE)("Parität je Zeile %s · %s : gespiegelte Zeile = true, andere Fassung = false", async (key, teil, id, nimm, aendern) => {
    const e = nimm(WERTE[key]);
    expect(await gleich(A, key, teil, id, e), "Spiegel hat die Zeile").toBe(true);
    expect(await gleich(A, key, teil, id, aendern(e)), "andere Fassung").toBe(false);
  });

  it("Entfernen : keine Zeile = true, wo der Spiegel entfernt ; null, wo er nie entfernt", async () => {
    expect(await gleich(A, "state:qualis", "", "q-9", null)).toBe(true);
    expect(await gleich(A, "state:qualis", "", "q-1", null)).toBe(false);
    expect(await gleich(A, "state:dispoprofiles", "", "zz@d5.test", null)).toBe(true);
    expect(await gleich(A, "state:verwaltung", "urlaubKonto", "ma-1", null)).toBeNull();
    expect(await gleich(A, "app:stammdaten", "mitarbeiter", "ma-1", null)).toBeNull();
  });

  it("nicht prüfbar (null) : Teil ohne Tabelle, Eintrag ohne Mitarbeiter, Leser ohne Recht", async () => {
    expect(await gleich(A, "state:verwaltung", "maFunktionen", "ma-1", ["x"])).toBeNull();
    expect(await gleich(A, "app:stammdaten", "preis", "", 3)).toBeNull();
    expect(await gleich(A, "state:verwaltung", "urlaubKonto", "ma-unbekannt", { jahr: 2026 })).toBeNull();
    expect(await gleich(M, "state:personalakte", "dokumente", "d-1", WERTE["state:personalakte"].dokumente["d-1"])).toBeNull();
    expect(await gleich(M, "state:dispoprofiles", "", "a@d5.test", WERTE["state:dispoprofiles"]["a@d5.test"])).toBeNull();
  });

  it("fremder Schlüssel / Teil : Fehler 22023, kein Inhalt", async () => {
    await expect(roh("select public.d5_schreib_zeile_gleich('state:lohnsaetze', 'loehne', 'x', null)")).rejects.toThrow(/kein Schlüssel von D5/);
    await expect(roh("select public.d5_schreib_zeile_gleich('state:qualis', 'gibtsnicht', 'x', null)")).rejects.toThrow(/unbekannt/);
  });

  it("anon darf keine der beiden Funktionen", async () => {
    const r = await roh(`select has_function_privilege('anon', 'public.d5_schreib_zeile_gleich(text, text, text, text)', 'execute') a,
                                has_function_privilege('anon', 'public.d5_schreib_zeile_spec(text)', 'execute') b`);
    expect(r[0]).toEqual({ a: false, b: false });
  });
});
