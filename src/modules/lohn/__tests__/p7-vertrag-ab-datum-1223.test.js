// P7-LOHN (23.12.2026) — lohn:vertrag_ab_datum_1223 : un changement de contrat dit à partir de quand. Monde inventé.
// Clés de la maison et relevé des montants : P7_CLES=<tsv> P7_MESURE=<fichier>.
import { appendFileSync, readFileSync } from "node:fs";
import { beforeEach, afterAll, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { vertragWechsel } from "../../../lib/vertrag.js";
import { berechneLohnMonat } from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { tagLesen, vertragNochBis, minijobSchonAmErsten } from "../vertragAbDatum.js";
import { vertragAbFragen } from "../vertragAbFrage.js";

const KEY = "lohn:vertrag_ab_datum_1223";
const maison = process.env.P7_CLES ? Object.fromEntries(readFileSync(process.env.P7_CLES, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).filter(([k]) => !/^kvs:|^lies_zeile|^schreib_zeile/.test(k))) : {};
const mesure = (was, x) => { if (process.env.P7_MESURE) appendFileSync(process.env.P7_MESURE, `${was} ${JSON.stringify(x)}\n`); };
const schalte = (an) => _readFromFuerBank({ "lohn:nachweis_feiertag_vertrag_am": "an", "lohn:minijob_baustelle_mindest": "an", ...maison, ...(an ? { [KEY]: "an" } : {}) });
beforeEach(() => schalte(false));
afterAll(() => _readFromFuerBank({}));

const NAME = "Emil Probemann", HEUTE = "2026-12-28";
const ma = { id: "m1", name: NAME, vertrag: "vollzeit_168", eintritt: "2024-01-01" };
const einsatz = (iso) => {
  const d = new Date(iso + "T00:00:00"), wd = (d.getDay() + 6) % 7, mo = new Date(d); mo.setDate(d.getDate() - wd);
  return { id: "e" + iso, name: NAME, funktion: "100 SI", von: "08:00", bis: "16:00", net: netMinutes("08:00", "16:00", d), date: d,
    monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "B" };
};
const einsaetze = Array.from({ length: 31 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}`).filter((t) => new Date(t + "T00:00:00").getDay() % 6 && t !== "2026-12-25").map(einsatz);
const rechne = (fiche) => {
  const sd = normSd({ mitarbeiter: [fiche], loehne: { m1: { std: 16 } }, funktionsZusaetze: {} });
  const kategorienJeMaFuer = kategorienJeMaBauer({ sd, einsaetze });
  const r = berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig: { nurBestaetigt: false }, monat: "2026-12", kategorienJeMaFuer, azkAuszahlungFuer: azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer }) }));
  const feiertag = [...kategorienJeMaFuer("2026-12").values()].flat().filter((k) => k.kuerzel === "Feiertag").length;
  return { brutto: Math.round(r.rows.find((x) => x.name === NAME).brutto * 100) / 100, feiertag };
};
const fragen = (text, extra = {}) => vertragAbFragen({ ma, neuLabel: "Geringfügig 40", heute: HEUTE, frage: async () => ({ ok: true, text }), monatZu: async () => "", ...extra });

describe("le geste : le 28.12, on prépare le Minijob de janvier", () => {
  it("AUS : le jour du clic, sans question ; AN : le 1er du mois suivant, et décembre reste entier", async () => {
    const ohne = rechne(ma);
    const aus = await vertragAbFragen({ ma, heute: HEUTE, frage: () => { throw new Error("aucune question sous AUS"); } });
    expect(aus).toEqual({ ab: HEUTE });
    const dezAus = rechne({ ...ma, ...vertragWechsel(ma, "geringfuegig_40", aus.ab) });
    schalte(true);
    const an = await fragen("");
    expect(an).toEqual({ ab: "2027-01-01" });
    const dezAn = rechne({ ...ma, ...vertragWechsel(ma, "geringfuegig_40", an.ab) });
    mesure("MESURE", { ohne, dezAus, dezAn });
    expect(dezAus.brutto).toBeLessThan(ohne.brutto);
    expect(dezAus.feiertag).toBe(0);
    expect(dezAn).toEqual(ohne);
  });
  it("AN : annuler, une date illisible ou un mois clos ne changent rien et le disent", async () => {
    schalte(true);
    expect(await vertragAbFragen({ ma, heute: HEUTE, frage: async () => ({ ok: false, text: "" }) })).toEqual({ abbruch: true });
    expect((await fragen("31.02.2027")).fehler).toMatch(/nicht lesbar/);
    expect(await fragen("15.11.2026", { monatZu: async (m) => (m === "2026-11" ? "zu" : "") })).toEqual({ fehler: "zu" });
    expect(await fragen("01.02.2027")).toEqual({ ab: "2027-02-01" });
  });
  it("AN : un premier contrat ne pose pas de question", async () => {
    schalte(true);
    expect(await vertragAbFragen({ ma: { id: "x", name: "Neu" }, heute: HEUTE, frage: () => { throw new Error("non"); } })).toEqual({ ab: HEUTE });
  });
});

describe("un changement voulu au milieu du mois", () => {
  const mitte = { ...ma, ...vertragWechsel(ma, "geringfuegig_40", HEUTE) };
  it("AN : le Feiertag du 25.12 se juge au contrat du 25.12, la limite Minijob au contrat du 1er", () => {
    expect(rechne(mitte).feiertag).toBe(0);
    expect(minijobSchonAmErsten(mitte, "2026-12")).toBe(true);
    schalte(true);
    expect(rechne(mitte).feiertag).toBe(1);
    expect(minijobSchonAmErsten(mitte, "2026-12")).toBe(false);
    expect(minijobSchonAmErsten(mitte, "2027-01")).toBe(true);
  });
  it("AN : l'autre sens, Vollzeit seulement après le Feiertag : pas de Feiertag payé", () => {
    const f = { ...ma, vertrag: "vollzeit_168", vertragVerlauf: [{ bis: "2026-12-27", vertrag: "geringfuegig_40" }] };
    expect(rechne(f).feiertag).toBe(1);
    schalte(true);
    expect(rechne(f).feiertag).toBe(0);
  });
  it("sans changement de contrat : AN = AUS", () => {
    for (const vertrag of ["vollzeit_168", "geringfuegig_40", "teilzeit_100", ""]) {
      schalte(false); const aus = rechne({ ...ma, vertrag });
      schalte(true); expect(rechne({ ...ma, vertrag }), vertrag).toEqual(aus);
    }
  });
});

describe("l'écran", () => {
  it("dit le contrat qui court encore jusqu'au changement à venir", () => {
    const f = { ...ma, ...vertragWechsel(ma, "geringfuegig_40", "2027-01-01") };
    expect(vertragNochBis(f, HEUTE)).toBe(null);
    schalte(true);
    expect(vertragNochBis(f, HEUTE)).toMatchObject({ vertrag: "vollzeit_168", text: "31.12.2026" });
    expect(vertragNochBis(f, "2027-01-01")).toBe(null);
  });
  it("lit les deux écritures d'une date", () => { expect([tagLesen("1.2.2027"), tagLesen("2027-02-01"), tagLesen("abc")]).toEqual(["2027-02-01", "2027-02-01", null]); });
});
