// Bank K3-SCHALTER-F1E (#20 6498479432) : Prüf-Skript F1 monatsabschluss + E lohnsaetze, nur lesend.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { PRODUKTION, STAGING, DOMAENEN, refWaehlen, abfragen, nurLesend, urteil } from "../../../scripts/schalter/f1e-pruefen.mjs";

const lauf = (...a) => spawnSync(process.execPath, ["scripts/schalter/f1e-pruefen.mjs", ...a], { encoding: "utf8", env: { ...process.env, SUPABASE_ACCESS_TOKEN: "" } });

describe("f1e-pruefen: Ziel", () => {
  it("Prod nur mit --nur-lesen-prod, sonst Exit 2", () => {
    expect(refWaehlen(["--ref", PRODUKTION])).toEqual({ fehler: expect.any(String) });
    expect(refWaehlen(["--ref", PRODUKTION, "--nur-lesen-prod"])).toEqual({ ref: PRODUKTION });
    expect(refWaehlen(["--staging"])).toEqual({ ref: STAGING });
    expect(refWaehlen(["--ref", "abcdefabcdefabcdefab"]).fehler).toBeTruthy();
    expect(refWaehlen([]).fehler).toBeTruthy();
    expect(lauf("--ref", PRODUKTION).status).toBe(2);
    expect(lauf().status).toBe(2);
    expect(lauf("--ref", "abcdefabcdefabcdefab", "--nur-lesen-prod").status).toBe(2);
  });
  it("ohne Token kein Netz: Exit 2", () => {
    expect(lauf("--staging").status).toBe(2);
  });
});

describe("f1e-pruefen: nur lesen", () => {
  it("genau F1 und E, Reihenfolge F1 → E (Lohn zuletzt)", () => {
    expect(DOMAENEN).toEqual(["monatsabschluss", "lohnsaetze"]);
  });
  it("jede Abfrage ist lesend, kein Schreib-Geste", () => {
    for (const d of DOMAENEN) {
      const q = abfragen(d);
      expect(Object.keys(q).sort()).toEqual(["paritaet", "spiegelparitaet", "status"]);
      for (const s of Object.values(q)) {
        expect(nurLesend(s)).toBe(true);
        expect(s).not.toMatch(/kv_lese_paritaet\('[a-z_]+',\s*true\)/);
      }
    }
  });
  it("nurLesend lehnt Schreibungen und Form-Füllen ab", () => {
    for (const s of ["update public.app_config set value = '{}'", "insert into x values (1)", "delete from x",
      "select public.kv_lese_paritaet('lohnsaetze', true) as r", "select public.kvs_lohnsaetze_form_fuellen()",
      "select 1; drop table x", "with u as (update x set a=1 returning a) select * from u"]) expect(nurLesend(s)).toBe(false);
  });
  it("fremde Domäne wird abgelehnt", () => {
    expect(() => abfragen("dokumente")).toThrow();
  });
});

describe("f1e-pruefen: Urteil", () => {
  const gut = { status: { spiegel_an: true, modus: "kv", abweichungen_24h: 0, formen: 3 },
    paritaet: { schluessel: 1, gleich: 1 }, spiegelparitaet: { paritaet: { fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 } } };
  it("Parität 0 → bereit", () => {
    expect(urteil("lohnsaetze", gut)).toEqual({ bereit: true, gruende: [] });
  });
  it("Spiegel aus, Abweichung, Lese-Parität → nicht bereit", () => {
    expect(urteil("lohnsaetze", { ...gut, status: { ...gut.status, spiegel_an: false } }).bereit).toBe(false);
    expect(urteil("lohnsaetze", { ...gut, spiegelparitaet: { paritaet: { fehlt: 2 } } }).gruende.join()).toMatch(/fehlt = 2/);
    expect(urteil("monatsabschluss", { ...gut, paritaet: { schluessel: 1, gleich: 0 } }).bereit).toBe(false);
    expect(urteil("monatsabschluss", { ...gut, status: { ...gut.status, abweichungen_24h: 4 } }).gruende.join()).toMatch(/24h/);
  });
});
