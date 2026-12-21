// AUDIT A2-partiels (13.11) — FAUTE-A2-partiels-02 et -03 (mitteilungen), rouge → vert. Monde inventé.
import { describe, it, expect } from "vitest";
import { anfragenWarteschlange, sichtbareArten } from "../../modules/mitteilungen/warteschlange.js";
import { ANFRAGEN_NUR_MIT_RECHT } from "../../modules/mitteilungen/schalter.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const JETZT = new Date("2026-11-13T10:00:00Z");
const tausch = (ref) => anfragenWarteschlange({ drole: "chefin", ansichten: ["antr"], jetzt: JETZT,
  quellen: { antraege: [], sonstige: [{ id: "t3", typ: "tausch", name: "MA Test", mitarbeiterId: "m1", status: "beantragt",
    createdAt: "2026-11-13T09:00:00Z", schichtRef: ref }] } }).zeilen.find((x) => String(x.id).includes("t3"));

describe("FAUTE-A2-partiels-02 · l'échéance d'un Tausch est sa DATE, jamais le numéro du jour", () => {
  it("jeudi dans 4 semaines : faellig = la date, pas « Dringend », KW 50", () => {
    const z = tausch({ weekTag: "07.12-13.12.26", block: 0, tag: 3, datum: "2026-12-10" });
    expect(z.faellig).toBe("2026-12-10");
    expect(z.prioritaet).not.toBe(3);
    expect(z.kw).toBe("KW 50");
  });
  it("même demande un lundi (tag 0) : même rang qu'un jeudi", () => {
    const lu = tausch({ weekTag: "07.12-13.12.26", block: 0, tag: 0, datum: "2026-12-07" });
    const je = tausch({ weekTag: "07.12-13.12.26", block: 0, tag: 3, datum: "2026-12-10" });
    expect(je.prioritaet).toBe(lu.prioritaet);
  });
  it("sans date (forme App.jsx:9388) : aucune échéance inventée", () => {
    const z = tausch({ weekTag: "07.12-13.12.26", block: 0, tag: 3 });
    expect(z.faellig).toBeNull();
    expect(z.prioritaet).not.toBe(3);
  });
  it("demain : reste urgent (la règle de proximité tient)", () => {
    expect(tausch({ weekTag: "x", block: 0, tag: 5, datum: "2026-11-14" }).prioritaet).toBe(3);
  });
});

describe("FAUTE-A2-partiels-03 · interrupteur AUS « komm:anfragen_nur_mit_recht »", () => {
  it("le nom de l'interrupteur", () => { expect(ANFRAGEN_NUR_MIT_RECHT).toBe("komm:anfragen_nur_mit_recht"); });
  for (const drole of ["teamleiter", "qm"]) {
    it(`AN · ${drole} : ni « ln » ni « stellungnahme » (vue seule)`, () => {
      const a = sichtbareArten({ drole, ansichten: DISPO_ALLOW[drole] || [], nurMitRecht: true });
      expect(a).not.toContain("ln");
      expect(a).not.toContain("stellungnahme");
    });
    it(`AUS (Standard) · ${drole} : comme aujourd'hui`, () => {
      const a = sichtbareArten({ drole, ansichten: DISPO_ALLOW[drole] || [] });
      const vorher = sichtbareArten({ drole, ansichten: DISPO_ALLOW[drole] || [], nurMitRecht: false });
      expect(a).toEqual(vorher);
      expect(a).toContain("ln");
    });
  }
  it("AN · les profils qui décident gardent leurs arts (lnb : ln ; einsatzleiter : stellungnahme)", () => {
    expect(sichtbareArten({ drole: "lnb", ansichten: DISPO_ALLOW.lnb || [], nurMitRecht: true })).toContain("ln");
    expect(sichtbareArten({ drole: "einsatzleiter", ansichten: ["notation"], nurMitRecht: true })).toContain("stellungnahme");
  });
});
