// ============================================================
//  17.11.2026 · HF22 — hotfix propriétaire (16:37Z, via M6) : « les PDF des Leistungsnachweise viennent souvent
//  penchés — on doit avoir un outil pour tourner le Leistungsnachweis ».
//  Le moteur (lib/dateiDrehen.js) et la porte (modules/ln/lnDrehen.js), derrière la clé NEUVE ln:drehen (AUS).
//  Pièces et noms inventés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { PDFDocument } from "pdf-lib";
import { setDemo, sGet, sSet } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { gradNorm, schritteListe, drehungText, pdfDrehen, pdfSeitenDrehung, dateiDrehen } from "../../lib/dateiDrehen.js";
import { lnDrehen, lnDrehenAn, lnDrehenDarf, lnDrehZiel, LN_DREHEN_SCHALTER, LN_DREHEN_AUS, LN_DREHEN_KEIN_RECHT, LN_DREHEN_UNBEKANNT } from "../../modules/ln/lnDrehen.js";
import { LN_KEY } from "../../modules/ln/repository.js";
import { VERLAUF_LABEL } from "../../modules/ln/management.js";

const pdf = async (seiten = 2) => {
  const doc = await PDFDocument.create();
  for (let i = 0; i < seiten; i += 1) doc.addPage([595, 842]).drawText("Leistungsnachweis Seite " + (i + 1), { x: 40, y: 780, size: 14 });
  return doc.saveAsBase64({ dataUri: true });
};
const FOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQ==";
const KEY = "09.11-15.11.26|0|1";
const an = () => _readFromFuerBank({ [LN_DREHEN_SCHALTER]: "an" });
const als = (drole, name = "Anna Beispiel") => setVerlaufAkteur(drole ? { name, drole } : null);

beforeEach(async () => {
  setDemo(true); _readFromFuerBank({}); als(null);
  await sSet("file:f-alt", { name: "ln-scan.pdf", type: "application/pdf", data: await pdf(2) });
  await sSet("file:f-foto", { name: "foto.jpg", type: "image/jpeg", data: FOTO });
  await sSet(LN_KEY, {
    [KEY]: { st: "hochgeladen", quelle: "sakra", fileId: "f-alt", fname: "ln-scan.pdf", wer: "Bert Muster", ts: "2026-11-10T08:00:00.000Z", zeitraum: { von: "2026-11-10", bis: "2026-11-10" } },
    "09.11-15.11.26|1|2": { st: "geprueft", fileId: "f-a", fname: "a.pdf", dateien: [{ fileId: "f-a", fname: "a.pdf" }, { fileId: "f-foto", fname: "foto.jpg" }], wer: "Bert Muster", pruefer: "Anna Beispiel" },
  });
});
afterEach(() => { _readFromFuerBank({}); als(null); });

describe("HF22 · le moteur : une page tournée, rien d'autre", () => {
  it("les angles se ramènent à 0/90/180/270 ; les tours nuls ne comptent pas ; le texte du Verlauf", () => {
    expect([90, -90, 450, 180, 360, 44].map(gradNorm)).toEqual([90, 270, 90, 180, 0, 0]);
    expect(schritteListe({ 2: 90, 1: 0, 3: 360 })).toEqual([{ seite: 2, grad: 90 }]);
    expect(drehungText({ 2: 90 })).toBe("90°, Seite 2");
    expect(drehungText({ 1: 90, 2: 90 })).toBe("90°, Seiten 1, 2");
    expect(drehungText({ 1: 90, 2: 180 })).toBe("Seite 1: 90°, Seite 2: 180°");
  });
  it("PDF inventé de 2 pages : la page 2 tournée de 90° se relit /Rotate = 90, la page 1 reste à 0, l'original n'est pas touché", async () => {
    const original = await pdf(2);
    const gedreht = await pdfDrehen(original, { 2: 90 });
    expect(gedreht).not.toBe(original); expect(gedreht.startsWith("data:application/pdf;base64,")).toBe(true);
    expect(await pdfSeitenDrehung(gedreht)).toEqual([{ seite: 1, grad: 0 }, { seite: 2, grad: 90 }]);
    expect(await pdfSeitenDrehung(original)).toEqual([{ seite: 1, grad: 0 }, { seite: 2, grad: 0 }]);
    // le tour s'AJOUTE à celui que la page porte : 90 puis 270 = droit
    expect(await pdfSeitenDrehung(await pdfDrehen(gedreht, { 2: 270, 1: 180 }))).toEqual([{ seite: 1, grad: 180 }, { seite: 2, grad: 0 }]);
    // la page garde sa taille et son contenu : même nombre de pages, même MediaBox
    const doc = await PDFDocument.load(gedreht); expect(doc.getPageCount()).toBe(2); expect(doc.getPage(1).getSize()).toEqual({ width: 595, height: 842 });
  });
  it("une page qui n'existe pas est un refus ; sans tour, rien ne change", async () => {
    const original = await pdf(1);
    await expect(pdfDrehen(original, { 3: 90 })).rejects.toThrow("Seite 3 gibt es in dieser Datei nicht");
    expect(await pdfDrehen(original, { 1: 360 })).toBe(original);
    await expect(dateiDrehen({ name: "x.pdf", type: "application/pdf", data: original }, {})).rejects.toThrow("Keine Drehung gewählt");
  });
  it("photo inventée : tournée par le canvas de l'appareil (ici remplacé), une seule « page », le nom reste ; un autre type se refuse", async () => {
    const gerufen = [];
    const r = await dateiDrehen({ name: "foto.jpg", type: "image/jpeg", data: FOTO }, { 1: 270 }, { bild: async (d, g) => { gerufen.push([d, g]); return "data:image/jpeg;base64,GEDREHT"; } });
    expect(gerufen).toEqual([[FOTO, 270]]);
    expect(r).toEqual({ datei: { name: "foto.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,GEDREHT" }, liste: [{ seite: 1, grad: 270 }] });
    await expect(dateiDrehen({ name: "x.txt", type: "text/plain", data: "data:text/plain;base64,QQ==" }, { 1: 90 })).rejects.toThrow("Nur PDF oder Foto");
  });
});

describe("HF22 · la porte lnDrehen", () => {
  it("clé éteinte (défaut) : refus, rien n'est écrit", async () => {
    als("lnb"); expect(lnDrehenAn()).toBe(false);
    const vorher = JSON.stringify(await sGet(LN_KEY, {}));
    await expect(lnDrehen({ fileId: "f-alt", schritte: { 1: 90 } })).rejects.toThrow(LN_DREHEN_AUS);
    expect(JSON.stringify(await sGet(LN_KEY, {}))).toBe(vorher);
    for (const w of ["ein", "aus", "", "true"]) { _readFromFuerBank({ [LN_DREHEN_SCHALTER]: w }); expect(lnDrehenAn(), w).toBe(false); }
  });
  it("le droit : celui de déposer un LN (« dateien ») — statistiker, material, un Mitarbeiter, une session sans profil : refus, rien n'est écrit", async () => {
    an();
    const vorher = JSON.stringify(await sGet(LN_KEY, {}));
    for (const drole of ["statistiker", "material", "mitarbeiter", null]) {
      als(drole); expect(lnDrehenDarf(), String(drole)).toBe(false);
      // un profil hors domaine : le refus de la garde de la maison (tracé) ; un Mitarbeiter, une session sans profil : celui de la porte
      await expect(lnDrehen({ fileId: "f-alt", schritte: { 1: 90 } }), String(drole)).rejects.toThrow(drole && drole !== "mitarbeiter" ? "Keine Berechtigung: Rolle" : LN_DREHEN_KEIN_RECHT);
    }
    expect(JSON.stringify(await sGet(LN_KEY, {}))).toBe(vorher);
    for (const drole of ["lnb", "master", "chefin"]) { als(drole); expect(lnDrehenDarf(), drole).toBe(true); }
  });
  it("clé allumée, LN-Management : la pièce tournée est une Fassung NEUVE, l'ancienne reste rangée et nommée, le statut ne bouge pas, le Verlauf le dit", async () => {
    an(); als("lnb", "Anna Beispiel");
    const original = (await sGet("file:f-alt", null)).data;
    const r = await lnDrehen({ fileId: "f-alt", schritte: { 1: 90 }, baustelle: "Musterstadt Bf" });
    expect(r.key).toBe(KEY); expect(r.vorher).toBe("f-alt"); expect(r.dateiId).not.toBe("f-alt");
    const rec = (await sGet(LN_KEY, {}))[KEY];
    expect(rec.fileId).toBe(r.dateiId);
    expect({ st: rec.st, quelle: rec.quelle, wer: rec.wer, ts: rec.ts, zeitraum: rec.zeitraum, fname: rec.fname })
      .toEqual({ st: "hochgeladen", quelle: "sakra", wer: "Bert Muster", ts: "2026-11-10T08:00:00.000Z", zeitraum: { von: "2026-11-10", bis: "2026-11-10" }, fname: "ln-scan.pdf" });
    expect(rec.fassungen).toHaveLength(1);
    expect(rec.fassungen[0]).toMatchObject({ fileId: "f-alt", fname: "ln-scan.pdf", nachfolger: r.dateiId, gedreht: [{ seite: 1, grad: 90 }], von: "Anna Beispiel" });
    // l'ancienne pièce est toujours au magasin, octet pour octet ; la neuve se relit tournée
    expect((await sGet("file:f-alt", null)).data).toBe(original);
    const neu = await sGet("file:" + r.dateiId, null);
    expect(neu.name).toBe("ln-scan.pdf"); expect(neu.type).toBe("application/pdf");
    expect(await pdfSeitenDrehung(neu.data)).toEqual([{ seite: 1, grad: 90 }, { seite: 2, grad: 0 }]);
    // l'autre Nachweis n'a pas bougé
    expect((await sGet(LN_KEY, {}))["09.11-15.11.26|1|2"].fileId).toBe("f-a");
    const zeile = (await verlaufListe()).find((e) => e.aktion === "ln_gedreht");
    expect(zeile).toMatchObject({ akteur: "Anna Beispiel", ref: KEY, vorher: "f-alt", nachher: r.dateiId });
    expect(zeile.details).toMatchObject({ baustelle: "Musterstadt Bf", drehung: "90°, Seite 1", fname: "ln-scan.pdf" });
    expect(VERLAUF_LABEL.ln_gedreht.label).toBe("LN gedreht");
    // un second tour : la Fassung d'avant s'ajoute, la première reste
    const r2 = await lnDrehen({ fileId: r.dateiId, schritte: { 1: 270 } });
    const rec2 = (await sGet(LN_KEY, {}))[KEY];
    expect(rec2.fassungen.map((f) => f.fileId)).toEqual(["f-alt", r.dateiId]); expect(rec2.fileId).toBe(r2.dateiId);
    expect(await pdfSeitenDrehung((await sGet("file:" + r2.dateiId, null)).data)).toEqual([{ seite: 1, grad: 0 }, { seite: 2, grad: 0 }]);
  });
  it("une pièce qui n'appartient à aucun Nachweis se refuse ; l'ancienne id, après le tour, aussi", async () => {
    an(); als("master");
    await sSet("file:f-fremd", { name: "tank.pdf", type: "application/pdf", data: await pdf(1) });
    await expect(lnDrehen({ fileId: "f-fremd", schritte: { 1: 90 } })).rejects.toThrow(LN_DREHEN_UNBEKANNT);
    await lnDrehen({ fileId: "f-alt", schritte: { 2: 180 } });
    await expect(lnDrehen({ fileId: "f-alt", schritte: { 2: 180 } })).rejects.toThrow(LN_DREHEN_UNBEKANNT);
    expect(lnDrehZiel(await sGet(LN_KEY, {}), "")).toBe(null);
  });
});
