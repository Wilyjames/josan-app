// S5, 24.12.2026 — « Josan macht es » : aus einer Sache der Liste wird eine Anfrage an die Person oder ein « Schick das an … ». Erfundene Namen.
import { describe, expect, it } from "vitest";
import { fragenAusFakt, fragenAusFall, frageVon, personAusFakt } from "../../zwillingNeu/kern/fragen1224.js";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { bittenBauen, bittenSenden } from "../../planenSmart/gemeinsam/bitte.js";
import { mitNummer, tatVon } from "../josanTat.js";

const JETZT = Date.parse("2026-12-24T09:00:00Z");
const nw = (person, nr, papier, mehr = {}) => ({ id: `nachweis_laeuft_ab:dokument:person-${nr}:t-${papier}`, regel: "nachweis_laeuft_ab", text: "Nachweis läuft ab", person, objekte: [papier], baustelle: "Probeheim", tag: "2026-12-24", stand: "fehlt", schwere: "orange", ...mehr });
const liste = (profil, faelle, dazu = {}) => wasLiegtBei({ profil, jetzt: JETZT, teile: { FILES: { [profil]: { faelle } }, ...dazu } });

describe("wen Josan fragen kann", () => {
  it("die Nummer steht im Fakt", () => {
    expect(personAusFakt("nachweis_laeuft_ab:dokument:person-m-7:t1")).toBe("m-7");
    expect(personAusFakt("nachweis_laeuft_ab:m-6|madokument|d-10")).toBe("m-6");
    expect(personAusFakt("ma_nicht_planbar:gesamt")).toBe(null);
  });
  it("ein medizinischer oder unbekannter Name geht nie in die Anfrage", () => {
    const [a] = fragenAusFakt(nw("Alba Testmann", "m-1", "Bahnarzt-Untersuchung"), "nachweis_laeuft_ab"), [b] = fragenAusFakt(nw("Alba Testmann", "m-1", "Xyz"), "nachweis_laeuft_ab");
    expect([a.sache, b.sache]).toEqual([null, null]);
    const f = frageVon({ fragen: [a, ...fragenAusFakt(nw("Alba Testmann", "m-1", "SiPo-Schein"), "nachweis_laeuft_ab")] });
    const { bitten } = bittenBauen({ ...f, personen: f.personen.map((p) => ({ ...p, maId: p.id })), jetztMs: JETZT });
    expect(bitten).toHaveLength(1); expect(bitten[0].typ).toBe("dokument_anfordern"); expect(bitten[0].details.dokument).toBe("2 Nachweise");
    expect(JSON.stringify(bitten)).toContain("SiPo-Schein"); expect(JSON.stringify(bitten)).not.toMatch(/arzt|untersuch|medizin/i);
  });
  it("ein anderer Nachweis derselben Person ist eine andere Anfrage, derselbe am selben Tag nicht", () => {
    const id = (sachen) => bittenBauen({ art: "nachweis", personen: [{ maId: "m-1", name: "A", sachen, mehr: 0 }], jetztMs: JETZT }).bitten[0].id;
    expect(id(["SiPo-Schein"])).toBe(id(["SiPo-Schein"])); expect(id(["SiPo-Schein"])).not.toBe(id(["Führerschein"])); expect(id(["Führerschein"])).toMatch(/^[A-Za-z0-9._:-]{1,80}$/);
  });
  it("« Zusage fehlt » : alle, die nicht geantwortet haben ; ein Fall ohne Person : niemand", () => {
    const f = frageVon({ fragen: fragenAusFall({ sorte: "Zusage fehlt", person: "Gesa Platzhalter", personen: [{ name: "Gesa Platzhalter", objekt: "mitarbeiter:m-7" }, { name: "Ida Fantasius", objekt: "mitarbeiter:m-9" }] }) });
    expect(f).toMatchObject({ art: "bestaetigung", personen: [{ id: "m-7" }, { id: "m-9" }] });
    expect(fragenAusFall({ sorte: "Tankbeleg fehlt", person: "Kraftstoff" })).toEqual([]); expect(fragenAusFall({ sorte: "TÜV abgelaufen", person: "A", personId: "m-1" })).toEqual([]);
  });
});

describe("in der Liste", () => {
  const drei = [nw("Alba Testmann", "m-1", "SiPo-Schein"), nw("Alba Testmann", "m-1", "Führerschein"), nw("Bruno Probst", "m-2", "SiPo-Schein")];
  it("die Verwaltung fragt die Person ; wer es nur sieht, gibt es an die Verwaltung weiter", () => {
    const v = liste("verwaltung", drei); for (const e of v.eintraege) expect(tatVon(e, "verwaltung")).toMatchObject({ art: "bitte", frage: { art: "nachweis" } });
    const c = liste("chefin", drei), k = c.karten[0]; expect(k.fragen).toHaveLength(3); expect(tatVon(k, "chefin")).toMatchObject({ art: "relais", an: "verwaltung" });
  });
  it("das Zusammenlegen ändert die Einträge selbst nicht", () => {
    const v = liste("chefin", drei); expect(v.eintraege.map((e) => e.fragen.length)).toEqual([1, 1, 1]);
  });
  it("ohne Aufgabe für Josan, im Konto eines Mitarbeiters oder ohne Profil : nichts", () => {
    expect(tatVon({ was: "x", dran: "fuhrpark" }, "fuhrpark")).toBe(null); expect(tatVon({ was: "x", dran: "fuhrpark" }, "mitarbeiter")).toBe(null); expect(tatVon({ was: "x", dran: "fuhrpark" }, "")).toBe(null);
    expect(tatVon({ was: "TÜV", dran: "fuhrpark", meins: false }, "einsatzleiter")).toMatchObject({ art: "relais", an: "fuhrpark", frage: "TÜV. Kannst du das bitte erledigen?" });
  });
});

describe("die Nummern der Personen", () => {
  const leute = async () => [{ id: "M-1", name: "Alba Testmann" }, { id: "m-2", name: "Bruno Probst" }, { id: "m-3", name: "Bruno Probst" }];
  it("nach der Nummer, sonst nach dem eindeutigen Namen ; zwei Gleiche : keine geraten", async () => {
    const r = await mitNummer([{ id: "m-1", name: "?" }, { id: null, name: "alba  testmann" }, { id: null, name: "Bruno Probst" }, { id: null, name: "Niemand" }], leute);
    expect(r.map((p) => p.maId)).toEqual(["M-1", "M-1", "", ""]);
    expect(bittenBauen({ art: "bestaetigung", personen: r, jetztMs: JETZT }).ohneAkte).toEqual(["Bruno Probst", "Niemand"]);
    expect(bittenBauen({ art: "bestaetigung", personen: r, jetztMs: JETZT }).bitten[0].details.text).toBe("Bitte bestätige deine offenen Schichten im Plan.");
  });
  it("Stammdaten nicht gelesen : Fehler, nichts geht hinaus", async () => { await expect(mitNummer([{ name: "A" }], async () => null)).rejects.toThrow(); });
  it("gesendet wird je Person einmal", async () => {
    const an = [], b = bittenBauen({ art: "nachweis", personen: [{ maId: "m-1", name: "A", sachen: ["SiPo-Schein"], mehr: 0 }, { maId: "m-2", name: "B", sachen: [], mehr: 1 }], jetztMs: JETZT }).bitten;
    const r = await bittenSenden(b, async (a) => { an.push(a.an[0]); return { neu: true }; }); expect(an).toEqual(["ma:m-1", "ma:m-2"]); expect(r.gesendet).toEqual(["A", "B"]); expect(b[1].details.dokument).toBe("Nachweis");
  });
});

describe("die Taste auf dem Schirm", () => {
  it("die Karte zeigt eine Taste mit der Zahl der Personen ; das Weitergeben nennt das Profil", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server"), { createElement: h } = await import("react"), { default: Karte } = await import("../components/JosanTatKarte.jsx");
    const a = renderToStaticMarkup(h(Karte, { t: { art: "bitte", frage: { art: "nachweis", personen: [{ name: "A", id: "m-1", sachen: ["SiPo-Schein"], mehr: 0 }] } }, akteur: { drole: "verwaltung" }, klasse: "jd-g" }));
    expect(a).toContain("Nachweis anfordern (1)"); expect(a).not.toContain("Senden");
    const b = renderToStaticMarkup(h(Karte, { t: { art: "relais", an: "fuhrpark", frage: "TÜV. Kannst du das bitte erledigen?", fakten: [] }, akteur: { drole: "chefin", name: "Test" } }));
    expect(b).toContain("Schick das an Fuhrpark"); expect(b).not.toContain("Senden");
    expect(renderToStaticMarkup(h(Karte, {}))).toBe("");
  });
});
