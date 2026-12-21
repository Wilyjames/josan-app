// ============================================================
//  17.11.2026 · PROJEKTIERUNG · BANC DE LA PAGE DU LAGEPLAN GARDÉE
//
//  lageplanAblage.js, clé `projektierung:lageplan_behalten` (éteinte par
//  défaut). Données inventées ; le magasin de fichiers est un faux en mémoire.
//    ① l'extrait : même nombre de pages, la page gardée à son numéro, les
//       autres vides ; les refus ;
//    ② garder, relire, retirer — par les portes du magasin ;
//    ③ le renvoi dans le dossier : jamais d'octets, en Entwurf seulement ;
//    ④ la clé, et l'écran qui ne change pas sans elle.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import * as ABLAGE from "../lageplanAblage.js";
import { lageplanTueren } from "../lageplanAblage.js";
import { LAGEPLAN_ABLAGE_FEHLER as F, LAGEPLAN_ABLAGE_TEXT, lageplanAuszug, lageplanBehalten, lageplanDateiId, lageplanHolen, lageplanSeitenVon } from "../lageplanAblage.js";
import { dossierAnlegen, lageplanDateiSetzen, ZUSTAND } from "../dossier.js";
import { siplaModell } from "../siplaModell.js";
import { SCHALTER_LAGEPLAN_BEHALTEN, lageplanBehaltenAn } from "../schalter.js";
import { SPUR_WORT } from "../components/DossierAblauf.jsx";
import LageplanAbschnitt from "../components/LageplanAbschnitt.jsx";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { DATEI_DATA_URL_MAX } from "../../../lib/dateiGrenze.js";
import { schulfall } from "./siplaFixture.js";

afterEach(() => { _readFromFuerBank(null); });

const { PDFDocument, rgb } = pdfLib;
/** Un « Sicherungsplan » de cinq pages : chaque page porte un trait, et sa taille propre. */
async function planPdf(seiten = 5) {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= seiten; i += 1) {
    const p = doc.addPage(i === 4 ? [842, 595] : [595, 842]);
    p.drawLine({ start: { x: 50, y: 300 }, end: { x: 400 + i, y: 300 }, thickness: 2, color: rgb(0, 0, 0) });
  }
  return doc.save();
}
const inhalt = (page) => { const c = page.node.Contents(); return c ? (c.asArray ? c.asArray().length : 1) : 0; };
/** Le magasin de fichiers, en mémoire. */
const magasin = () => {
  const dateien = new Map();
  return {
    dateien,
    tueren: {
      saveFile: async (id, f) => { dateien.set(id, { ...f }); return id; },
      getFileStand: async (id) => (dateien.has(id) ? { datei: dateien.get(id), stand: "da" } : { datei: null, stand: "fehlt" }),
      dateiEntfernen: async (id) => { dateien.delete(id); },
    },
  };
};
const AKTEUR = { id: "Planerin Banc", name: "Planerin Banc" };
const T = (n) => `2026-11-17T09:0${n}:00.000Z`;
const dossierNeu = () => dossierAnlegen({ id: "pj-banc-1", modell: siplaModell(schulfall()), datei: { name: "plan.pdf" }, akteur: AKTEUR, zeit: T(1) }).dossier;

describe("① l'extrait", () => {
  it("même nombre de pages, la page gardée à son numéro et à sa taille, les autres vides", async () => {
    const r = await lageplanAuszug(pdfLib, await planPdf(), [4, 4, 9, 0]);
    expect(r.seiten).toEqual([4]);
    expect(r.seitenzahl).toBe(5);
    const doc = await PDFDocument.load(r.bytes);
    expect(doc.getPageCount()).toBe(5);
    expect(doc.getPages().map((p) => [Math.round(p.getWidth()), Math.round(p.getHeight())])).toEqual([[595, 842], [595, 842], [595, 842], [842, 595], [595, 842]]);
    expect(doc.getPages().map((p) => inhalt(p) > 0)).toEqual([false, false, false, true, false]);
    const zwei = await lageplanAuszug(pdfLib, (await planPdf()).buffer, [5, 2]);
    expect(zwei.seiten).toEqual([2, 5]);
  });
  it("les refus sont des valeurs, et chacun a sa phrase", async () => {
    expect(await lageplanAuszug(pdfLib, null, [1])).toEqual({ fehler: F.DATEI_FEHLT });
    expect(await lageplanAuszug(pdfLib, new Uint8Array([1, 2, 3, 4]), [1])).toEqual({ fehler: F.UNLESBAR });
    expect(await lageplanAuszug(pdfLib, await planPdf(), [])).toEqual({ fehler: F.SEITE_FEHLT });
    expect(await lageplanAuszug(pdfLib, await planPdf(), [9])).toEqual({ fehler: F.SEITE_FEHLT });
    for (const code of Object.values(F)) expect(LAGEPLAN_ABLAGE_TEXT[code].length, code).toBeGreaterThan(20);
  });
  it("les pages à garder : celles des dessins et la page de plan de voies du plan lu", () => {
    const modell = { anlagen: [{ seite: 7, zu: "Abschnitt 1", inhaltKasten: { x0: 0, y0: 0, x1: 100, y1: 100 } }] };
    expect(lageplanSeitenVon({ zeichnungen: {} }, modell)).toEqual([7]);
    expect(lageplanSeitenVon({ zeichnungen: { 0: { seite: 9 }, 1: { seite: 3 }, 2: { seite: null } } }, modell)).toEqual([3, 7, 9]);
    expect(lageplanSeitenVon({ zeichnungen: { 0: { seite: 9 } } }, { anlagen: [] })).toEqual([9]);
    expect(lageplanSeitenVon(null, null)).toEqual([]);
  });
});

describe("② garder, relire, retirer", () => {
  it("la page va au magasin sous l'id du dossier ; relue, c'est le même extrait ; retirée, elle n'y est plus", async () => {
    const m = magasin();
    const dossier = dossierNeu();
    const r = await lageplanBehalten({ pdfLib, planBytes: await planPdf(), dossier, seiten: [4], zeit: T(2) }, m.tueren);
    expect(r.zeiger).toMatchObject({ dateiId: "pj-lageplan-pj-banc-1", seiten: [4], seitenzahl: 5, name: `Lageplan ${dossier.nummer}.pdf`, zeit: T(2) });
    expect(r.zeiger.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(lageplanDateiId("pj-banc-1")).toBe(r.zeiger.dateiId);
    const gespeichert = m.dateien.get(r.zeiger.dateiId);
    expect(gespeichert.type).toBe("application/pdf");
    expect(gespeichert.data.startsWith("data:application/pdf;base64,")).toBe(true);
    expect(gespeichert.data.length).toBeLessThan(DATEI_DATA_URL_MAX);
    const g = await lageplanHolen(r.zeiger, m.tueren);
    expect(g.bytes.length).toBe(r.zeiger.groesse);
    expect((await PDFDocument.load(g.bytes)).getPageCount()).toBe(5);
    expect(g).toMatchObject({ seiten: [4], seitenzahl: 5 });
    // garder de nouveau remplace le même fichier
    await lageplanBehalten({ pdfLib, planBytes: await planPdf(), dossier, seiten: [2, 4] }, m.tueren);
    expect(m.dateien.size).toBe(1);
    // « Entfernen » ne retire que le renvoi du dossier : ce module n'a aucune porte de suppression, le fichier reste au magasin.
    expect(Object.keys(await lageplanTueren()).sort()).toEqual(["getFileStand", "saveFile"]);
    expect(Object.keys(ABLAGE).some((k) => /vergessen|entfernen|loeschen/i.test(k))).toBe(false);
    expect(m.dateien.size).toBe(1);
    expect((await lageplanHolen(r.zeiger, m.tueren)).bytes.length).toBeGreaterThan(0);
    expect(await lageplanHolen({ dateiId: "pj-lageplan-inconnu" }, m.tueren)).toEqual({ fehler: F.NICHT_DA });
    expect(await lageplanHolen(null, m.tueren)).toEqual({ fehler: F.NICHT_DA });
  });
  it("un magasin qui refuse, une page trop lourde : rien n'est gardé et c'est dit", async () => {
    const dossier = dossierNeu();
    const kaputt = { saveFile: async () => { throw new Error("Keine Berechtigung"); }, getFileStand: async () => { throw new Error("réseau"); }, dateiEntfernen: async () => {} };
    expect(await lageplanBehalten({ pdfLib, planBytes: await planPdf(), dossier, seiten: [4] }, kaputt)).toMatchObject({ fehler: F.SPEICHER });
    expect(await lageplanHolen({ dateiId: "x" }, kaputt)).toEqual({ fehler: F.NICHT_DA });
    // une page lourde : une image de bruit de 3 Mo collée sur la page
    const doc = await PDFDocument.create();
    const seite = doc.addPage([595, 842]);
    const laut = new Uint8Array(3200000);
    for (let i = 0; i < laut.length; i += 1) laut[i] = (i * 7919 + (i >> 3)) & 255;
    const strom = doc.context.stream(laut);
    seite.node.set(pdfLib.PDFName.of("BancBruit"), doc.context.register(strom));
    const m = magasin();
    expect(await lageplanBehalten({ pdfLib, planBytes: await doc.save({ useObjectStreams: false }), dossier, seiten: [1] }, m.tueren)).toMatchObject({ fehler: F.ZU_GROSS });
    expect(m.dateien.size).toBe(0);
    expect(await lageplanBehalten({ pdfLib, planBytes: await planPdf(), dossier: null, seiten: [1] }, m.tueren)).toEqual({ fehler: F.DATEI_FEHLT });
  });
});

describe("③ le renvoi dans le dossier", () => {
  const zeiger = { dateiId: "pj-lageplan-pj-banc-1", sha256: "ab".repeat(32), seiten: [4], seitenzahl: 5, groesse: 1234, name: "Lageplan XX9-26-00001.pdf", zeit: T(2) };
  it("posé puis retiré, avec sa ligne au fil ; jamais d'octets ; en Entwurf seulement", () => {
    const d0 = dossierNeu();
    const d1 = lageplanDateiSetzen(d0, { zeiger, akteur: AKTEUR, zeit: T(3) }).dossier;
    expect(d1.lageplanDatei).toEqual(zeiger);
    expect(d1.spur[d1.spur.length - 1]).toMatchObject({ aktion: "lageplan_gespeichert", seiten: [4], zeit: T(3) });
    expect(d0.lageplanDatei).toBeUndefined();
    const d2 = lageplanDateiSetzen(d1, { zeiger: null, akteur: AKTEUR, zeit: T(4) }).dossier;
    expect("lageplanDatei" in d2).toBe(false);
    expect(d2.spur[d2.spur.length - 1]).toMatchObject({ aktion: "lageplan_entfernt", zeit: T(4) });
    expect(lageplanDateiSetzen(d0, { zeiger: null, akteur: AKTEUR, zeit: T(4) }).dossier).toBe(d0);
    for (const schlecht of [{ ...zeiger, data: "data:application/pdf;base64,AAAA" }, { ...zeiger, bytes: [1] }, { ...zeiger, seiten: [] }, { ...zeiger, seiten: [0] }, { ...zeiger, dateiId: "" }, "x"]) {
      expect(lageplanDateiSetzen(d0, { zeiger: schlecht, akteur: AKTEUR, zeit: T(3) })).toEqual({ fehler: "wert_ungueltig" });
    }
    expect(lageplanDateiSetzen(d0, { zeiger, akteur: null, zeit: T(3) })).toEqual({ fehler: "akteur_fehlt" });
    expect(lageplanDateiSetzen({ ...d0, zustand: ZUSTAND.GEPRUEFT }, { zeiger, akteur: AKTEUR, zeit: T(3) })).toEqual({ fehler: "falscher_zustand" });
    expect(SPUR_WORT.lageplan_gespeichert).toBe("Lageplan-Seite mit der Projektierung gespeichert");
    expect(SPUR_WORT.lageplan_entfernt).toBe("Gespeicherte Lageplan-Seite entfernt");
  });
});

describe("④ la clé et l'écran", () => {
  it("la clé est éteinte par défaut ; elle demande aussi le module", () => {
    expect(SCHALTER_LAGEPLAN_BEHALTEN).toBe("projektierung:lageplan_behalten");
    expect(lageplanBehaltenAn()).toBe(false);
    _readFromFuerBank({ "projektierung:lageplan_behalten": "an" });
    expect(lageplanBehaltenAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", "projektierung:lageplan_behalten": "an" });
    expect(lageplanBehaltenAn()).toBe(true);
  });
  it("sans `behalten`, l'écran du Lageplan est celui d'avant ; avec, il dit ce qui est gardé et offre les deux gestes", () => {
    const blaetter = [{ schutzgleise: ["9999-2"] }];
    const basis = { datei: { arrayBuffer: async () => new ArrayBuffer(0) }, onDatei: () => {}, anlagen: [{ seite: 4, zu: "Abschnitt 1" }], seitenzahl: 5, blaetter, zeichnungen: {}, onZeichnungen: () => {}, nurLesen: false };
    const html = (mehr) => renderToStaticMarkup(createElement(LageplanAbschnitt, { ...basis, ...mehr }));
    const ohne = html({});
    expect(ohne).not.toContain("projektierung-lageplan-behalten");
    expect(html({ behalten: null })).toBe(ohne);
    const offen = html({ behalten: { zeiger: null, ausAuszug: false, laeuft: false, onBehalten: () => {}, onEntfernen: () => {} } });
    expect(offen).toContain("Diese Lageplan-Seite mit der Projektierung speichern");
    expect(offen).not.toContain("projektierung-lageplan-behalten-stand");
    const zeiger = { dateiId: "x", seiten: [4], seitenzahl: 5, groesse: 524288 };
    const gehalten = html({ behalten: { zeiger, ausAuszug: false, laeuft: false, onBehalten: () => {}, onEntfernen: () => {} } });
    expect(gehalten).toContain("Mit der Projektierung gespeichert");
    expect(gehalten).toContain("0,5 MB");
    expect(gehalten).toContain("Gespeicherte Seite entfernen");
    expect(gehalten).not.toContain("projektierung-lageplan-behalten-knopf");            // la page montrée est déjà gardée
    const ausAuszug = html({ behalten: { zeiger, ausAuszug: true, laeuft: false, onBehalten: () => {}, onEntfernen: () => {} } });
    expect(ausAuszug).toContain("aus dieser gespeicherten Seite gezeigt");
    expect(ausAuszug).toContain('data-anker="projektierung-lageplan-datei-neu"');
    const gesperrt = html({ nurLesen: true, behalten: { zeiger, ausAuszug: true, laeuft: false, onBehalten: () => {}, onEntfernen: () => {} } });
    expect(gesperrt).not.toContain("Gespeicherte Seite entfernen");
  });
});
