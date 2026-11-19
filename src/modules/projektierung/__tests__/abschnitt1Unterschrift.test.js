// Nom, téléphone, e-mail et DATE de la personne qui signe l'Abschnitt 1, tapés dans l'app (19.11.2026, le propriétaire :
// « au niveau du nom et de la signature, on doit pouvoir écrire le nom et tout ça dans l'application »).
// Lf : d'emblée (clé lf_abschnitt1). FA : sous la clé neuve projektierung:abschnitt1_unterschrift, AUS = comme avant.
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { FA1_FELDER, datumGueltig, datumVorschlag, faAbschnitt1, faAbschnitt1Setzen, faAbschnitt1UnterschriftSetzen } from "../faAbschnitt1.js";
import { faAbschnitt1Pdf } from "../faAbschnitt1Pdf.js";
import { lfAbschnitt1, lfAbschnitt1Setzen } from "../lfAbschnitt1.js";
import { SCHALTER_ABSCHNITT1_UNTERSCHRIFT, abschnitt1UnterschriftAn } from "../schalter.js";
import { hinweisText } from "../hinweisText.js";
import FaAbschnitt1 from "../components/FaAbschnitt1.jsx";
import { LfAbschnitt1Formular } from "../components/LfAbschnitt1.jsx";
import { agl, ngl, rechnen } from "./szenarienFixture.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
afterEach(() => _readFromFuerBank(null));

const BILD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const BETRA = { nummer: "Q12 3456 27", langsamfahrstellen: [{ kmVon: 5.3, kmBis: 6.12, vKmh: 120, gleisText: "Gleis 2", vonDatum: "2027-02-22", bisDatum: "2027-03-01", signale: [{ signal: "Lf 1", km: 4.3 }, { signal: "Lf 2", km: 5.3 }, { signal: "Lf 3", km: 6.12 }] }] };
const wert = (a1, id) => (a1.felder.find((f) => f.id === id) || {}).wert;
const seitenText = async (bytes) => {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
  const s = [];
  for (let i = 1; i <= doc.numPages; i += 1) s.push((await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" "));
  return s.join(" ");
};
function faFall() {
  const r = rechnen({ gleise: [
    agl({ name: "XMS / Bf Musterstadt, Gleis 302", km: [71.44, 72.043] }),
    ngl({ nr: 1, name: "XMS / Bf Musterstadt, Gleis 303", km: [71.44, 72.043], massnahme: 1, v: 0 }),
    ngl({ nr: 2, name: "XMS / Bf Musterstadt, Gleis 101", km: [71.44, 72.043], massnahme: 2, v: 60 }),
  ] });
  return { ...r, modell: { ...r.modell, kopf: { ...r.modell.kopf, nummer: "XX1-26-00001" }, abschnitte1: [{ arbeiten: "Kabelarbeiten", ort: "bahnhof", betriebsstelle: "XMS / Bf Musterstadt", gleis: "Gleis 302", kmVon: 71.44, kmBis: 72.043 }] } };
}

describe("la date", () => {
  it("se lit TT.MM.JJJJ, et n'existe que si le calendrier la connaît", () => {
    expect(datumGueltig("19.11.2026")).toBe(true);
    for (const t of ["31.02.2026", "2026-11-19", "19.11.26", "", null]) expect(datumGueltig(t), String(t)).toBe(false);
  });
  it("proposée : celle de la signature, sinon le jour", () => {
    expect(datumVorschlag(null, "2026-11-19")).toBe("19.11.2026");
    expect(datumVorschlag({ datumText: "18.11.2026" }, "2026-11-19")).toBe("18.11.2026");
    expect(datumVorschlag(null, null)).toBe("");
  });
});

describe("Lf : la personne qui signe se tape dans l'app", () => {
  it("les lignes Name, Telefon, Datum suivent les Anlagen ; la date proposée est celle du jour ; une saisie l'emporte", () => {
    const a1 = lfAbschnitt1(BETRA, {}, { akteurName: "Planerin Banc", heute: "2026-11-19" });
    const ids = a1.felder.map((f) => f.id);
    expect(ids.slice(-4)).toEqual(["anlagen", "name", "telefon", "datum"]);
    expect([wert(a1, "name"), wert(a1, "datum")]).toEqual(["Planerin Banc", "19.11.2026"]);
    let e = lfAbschnitt1Setzen({}, "name", "Planer Beispiel", "Planerin Banc").eingaben;
    e = lfAbschnitt1Setzen(e, "telefon", "0000 1111111", "").eingaben;
    e = lfAbschnitt1Setzen(e, "datum", "20.11.2026", "19.11.2026").eingaben;
    const b = lfAbschnitt1(BETRA, e, { akteurName: "Planerin Banc", heute: "2026-11-19" });
    expect([wert(b, "name"), wert(b, "telefon"), wert(b, "datum")]).toEqual(["Planer Beispiel", "0000 1111111", "20.11.2026"]);
    expect(lfAbschnitt1Setzen(e, "datum", "31.02.2026", "").fehler).toBe("datum_ungueltig");
    expect(hinweisText("datum_ungueltig")).toMatch(/19\.11\.2026/);
  });
  it("le PDF imprime le nom, le téléphone et la date tapés, et la signature tracée", async () => {
    let e = lfAbschnitt1Setzen({}, "telefon", "0000 1111111", "").eingaben;
    e = lfAbschnitt1Setzen(e, "datum", "20.11.2026", "19.11.2026").eingaben;
    e = faAbschnitt1UnterschriftSetzen(e, { bild: BILD, datum: "2026-11-19" }).eingaben;
    const a1 = lfAbschnitt1(BETRA, e, { akteurName: "Planer Beispiel", heute: "2026-11-19" });
    const r = await faAbschnitt1Pdf(pdfLib, a1);
    const t = await seitenText(r.bytes);
    expect(t).toContain("Planer Beispiel, 0000 1111111");
    expect(t).toContain("20.11.2026");
    const doc = await pdfLib.PDFDocument.load(r.bytes);
    expect(doc.getPageCount()).toBe(r.seiten);
  });
  it("à l'écran : nom, téléphone, e-mail et date sont des champs ouverts, sans « Angaben ändern »", () => {
    const h = renderToStaticMarkup(createElement(LfAbschnitt1Formular, { betra: BETRA, eingaben: {}, onEingaben: () => true, akteurName: "Planerin Banc", akteurEmail: "banc@example.org", heute: "2026-11-19" }));
    for (const id of ["name", "telefon", "email", "datum"]) expect(h, id).toMatch(new RegExp(`<textarea[^>]*data-anker="projektierung-fa1-feld-${id}"`));
    // Le reste du formulaire se lit, il ne s'ouvre que par « Angaben ändern ».
    expect(h).not.toMatch(/<textarea[^>]*data-anker="projektierung-fa1-feld-beschaeftigte"/);
  });
});

describe("FA : derrière la clé projektierung:abschnitt1_unterschrift", () => {
  it("la clé : éteinte sans carte, allumée seulement avec le module", () => {
    expect(SCHALTER_ABSCHNITT1_UNTERSCHRIFT).toBe("projektierung:abschnitt1_unterschrift");
    expect(abschnitt1UnterschriftAn()).toBe(false);
    _readFromFuerBank({ [SCHALTER_ABSCHNITT1_UNTERSCHRIFT]: "an" });
    expect(abschnitt1UnterschriftAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_ABSCHNITT1_UNTERSCHRIFT]: "an" });
    expect(abschnitt1UnterschriftAn()).toBe(true);
  });
  it("éteinte : l'Abschnitt 1 FA, son écran et son PDF sont ceux d'avant (pas de ligne Datum, nom fermé)", async () => {
    const f = faFall();
    const a1 = faAbschnitt1(f.modell, f.plan, {}, { akteurName: "Planerin Banc" });
    expect(a1.felder.map((x) => x.id)).toEqual(FA1_FELDER.map((x) => x.id));
    const h = renderToStaticMarkup(createElement(FaAbschnitt1, { plan: f.plan, modell: f.modell, optionen: {}, setzen: () => true, heute: "2026-11-19", akteurName: "Planerin Banc" }));
    expect(h).not.toMatch(/<textarea[^>]*data-anker="projektierung-fa1-feld-name"/);
    expect(h).not.toContain("projektierung-fa1-zeile-datum");
  });
  it("allumée : ligne Datum, nom / téléphone / e-mail / date ouverts, la date tapée sur le PDF", async () => {
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_ABSCHNITT1_UNTERSCHRIFT]: "an" });
    const f = faFall();
    const h = renderToStaticMarkup(createElement(FaAbschnitt1, { plan: f.plan, modell: f.modell, optionen: {}, setzen: () => true, heute: "2026-11-19", akteurName: "Planerin Banc", akteurEmail: "banc@example.org" }));
    for (const id of ["name", "telefon", "email", "datum"]) expect(h, id).toMatch(new RegExp(`<textarea[^>]*data-anker="projektierung-fa1-feld-${id}"`));
    const gleis = faAbschnitt1(f.modell, f.plan).gleis;
    let e = faAbschnitt1Setzen({}, gleis, "datum", "21.11.2026", "19.11.2026").eingaben;
    expect(faAbschnitt1Setzen(e, gleis, "datum", "32.11.2026", "").fehler).toBe("datum_ungueltig");
    e = faAbschnitt1Setzen(e, gleis, "name", "Planer Beispiel", "Planerin Banc").eingaben;
    const a1 = faAbschnitt1(f.modell, f.plan, e, { akteurName: "Planerin Banc", mitDatum: true, heute: "2026-11-19" });
    expect([wert(a1, "name"), wert(a1, "datum")]).toEqual(["Planer Beispiel", "21.11.2026"]);
    const t = await seitenText((await faAbschnitt1Pdf(pdfLib, a1)).bytes);
    expect(t).toContain("Planer Beispiel");
    expect(t).toContain("21.11.2026");
  });
});
