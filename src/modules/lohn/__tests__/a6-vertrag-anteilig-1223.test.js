// A6 (23.12.2026) — lohn:vertrag_anteilig_1223 : le Soll d'un mois à deux contrats se partage selon leurs jours de travail. Monde inventé.
import { beforeEach, afterAll, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { vertragWechsel } from "../../../lib/vertrag.js";
import { berechneLohnMonat } from "../logic.js";
import { nachweisMonat } from "../nachweis.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { vertragsAbschnitte } from "../vertragAbDatum.js";

const KEY = "lohn:vertrag_anteilig_1223";
const schalte = (an) => _readFromFuerBank({ "lohn:nachweis_feiertag_vertrag_am": "an", "lohn:minijob_baustelle_mindest": "an", "lohn:vertrag_ab_datum_1223": "an", ...(an ? { [KEY]: "an" } : {}) });
beforeEach(() => schalte(false));
afterAll(() => _readFromFuerBank({}));

const NAME = "Emil Probemann", ma = { id: "m1", name: NAME, vertrag: "vollzeit_168", eintritt: "2024-01-01" };
const einsatz = (iso) => {
  const d = new Date(iso + "T00:00:00"), wd = (d.getDay() + 6) % 7, mo = new Date(d); mo.setDate(d.getDate() - wd);
  return { id: "e" + iso, name: NAME, funktion: "100 SI", von: "08:00", bis: "16:00", net: netMinutes("08:00", "16:00", d), date: d,
    monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "B" };
};
const tage = (monat, bis) => Array.from({ length: bis }, (_, i) => `${monat}-${String(i + 1).padStart(2, "0")}`).filter((t) => new Date(t + "T00:00:00").getDay() % 6);
const sdVon = (fiche) => normSd({ mitarbeiter: [fiche], loehne: { m1: { std: 16 } }, funktionsZusaetze: {} });
const brutto = (fiche, einsaetze, monat) => {
  const sd = sdVon(fiche), kategorienJeMaFuer = kategorienJeMaBauer({ sd, einsaetze });
  const r = berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig: { nurBestaetigt: false }, monat, kategorienJeMaFuer, azkAuszahlungFuer: azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer }) }));
  return Math.round(r.rows.find((x) => x.name === NAME).brutto * 100) / 100;
};
const blatt = (fiche, einsaetze, monat) => nachweisMonat({ monat, name: NAME, sd: sdVon(fiche), einsaetze });

// Juni 2027 : 22 Arbeitstage ; Wechsel am 15.06. : 10 davor, 12 danach. Vollzeit 168, Minijob 40.
const wechsel = { ...ma, ...vertragWechsel(ma, "geringfuegig_40", "2027-06-15") };

describe("les jours de travail de chaque contrat", () => {
  it("juin 2027, changement le 15 : 10 jours puis 12", () => {
    expect(vertragsAbschnitte(wechsel, "2027-06", {}).map((a) => [a.vertrag, a.tage, a.von, a.bis])).toEqual([["vollzeit_168", 10, "2027-06-01", "2027-06-14"], ["geringfuegig_40", 12, "2027-06-15", "2027-06-30"]]);
    expect(vertragsAbschnitte(wechsel, "2027-05", {})).toHaveLength(1);
    expect(vertragsAbschnitte(wechsel, "Juni", {})).toEqual([]);
  });
});

describe("le Soll du mois", () => {
  const e = tage("2027-06", 14).map(einsatz);
  it("AUS : 40 h pour tout juin ; AN : (168 × 10 + 40 × 12) / 22 = 98,18 h, et l'en-tête le dit", () => {
    const aus = blatt(wechsel, e, "2027-06"); expect(aus.azk.soll).toBe(40);
    schalte(true); const an = blatt(wechsel, e, "2027-06");
    expect(an.azk.soll).toBe(98.18); expect(an.azk.sollQuelle).toBe("vertrag-anteilig");
    expect(an.kopf.standArbeitsvertrag).toBe("Vollzeit 168 h bis 14.06.2027 / Geringfügig 40 h ab 15.06.2027 → 98,18 h");
  });
  // Octobre 2027 plein (157,5 h à 16 €), changement le 15 : au-delà du Soll, les heures vont au compte AZK et ne sont pas payées ce mois-là.
  it.each([["vollzeit_168", "geringfuegig_40", 808, 1783.2], ["geringfuegig_40", "vollzeit_168", 2688, 1880.8], ["vollzeit_168", "teilzeit_80", 1448, 2118.4]])(
    "même mois avant et après, %s → %s : %d € → %d € ; le mois suivant ne bouge pas de Soll", (alt, neu, vorher, nachher) => {
      const f = { ...ma, vertrag: alt }, w = { ...f, ...vertragWechsel(f, neu, "2027-10-15") }, x = [...tage("2027-10", 31), ...tage("2027-11", 30)].map(einsatz);
      const aus = [brutto(w, x, "2027-10"), blatt(w, x, "2027-11").azk.soll]; schalte(true);
      expect([aus[0], brutto(w, x, "2027-10")]).toEqual([vorher, nachher]); expect(blatt(w, x, "2027-11").azk.soll).toBe(aus[1]);
    });
  it("trois contrats dans un mois ; un volume réglé par la maison compte", () => {
    const drei = { ...ma, vertrag: "teilzeit_80", vertragVerlauf: [{ bis: "2027-06-05", vertrag: "vollzeit_168" }, { bis: "2027-06-19", vertrag: "geringfuegig_40" }] };
    schalte(true); expect(blatt(drei, e, "2027-06").azk.soll).toBe(Math.round((168 * 4 + 40 * 10 + 80 * 8) / 22 * 100) / 100);
    expect(nachweisMonat({ monat: "2027-06", name: NAME, sd: { ...sdVon(wechsel), vertragStunden: { vollzeit_168: 150 } }, einsaetze: e }).azk.soll).toBe(Math.round((150 * 10 + 40 * 12) / 22 * 100) / 100);
  });
});

describe("ce qui ne bouge pas : AN = AUS", () => {
  const e = [...tage("2027-05", 31), ...tage("2027-06", 30), ...tage("2027-07", 31)].map(einsatz);
  const gleich = (fiche, monate) => { for (const m of monate) { schalte(false); const aus = [brutto(fiche, e, m), blatt(fiche, e, m)]; schalte(true); expect([brutto(fiche, e, m), blatt(fiche, e, m)], m).toEqual(aus); } };
  it("un mois d'avant janvier 2027, même s'il est changé en plein milieu : ni lui ni le suivant ne bougent", () => {
    const w = { ...ma, ...vertragWechsel(ma, "geringfuegig_40", "2026-10-15") }, x = [...tage("2026-10", 31), ...tage("2026-11", 30)].map(einsatz);
    for (const m of ["2026-10", "2026-11"]) { schalte(false); const aus = [brutto(w, x, m), blatt(w, x, m)]; schalte(true); expect([brutto(w, x, m), blatt(w, x, m)]).toEqual(aus); }
  });
  it("sans changement, avec un changement au 1er, et les mois avant et après", () => {
    for (const v of ["vollzeit_168", "geringfuegig_40", "teilzeit_100", ""]) gleich({ ...ma, vertrag: v }, ["2027-06"]);
    gleich({ ...ma, ...vertragWechsel(ma, "geringfuegig_40", "2027-06-01") }, ["2027-05", "2027-06", "2027-07"]);
    gleich(wechsel, ["2027-05"]);
  });
  it("même volume (avec ou sans Zuschläge), ou un contrat sans volume connu : comme aujourd'hui", () => {
    gleich({ ...ma, vertrag: "teilzeit_80_oz", vertragVerlauf: [{ bis: "2027-06-14", vertrag: "teilzeit_80" }] }, ["2027-06"]);
    gleich({ ...ma, vertragVerlauf: [{ bis: "2027-06-14", vertrag: "unbekannt" }] }, ["2027-06"]);
  });
});
