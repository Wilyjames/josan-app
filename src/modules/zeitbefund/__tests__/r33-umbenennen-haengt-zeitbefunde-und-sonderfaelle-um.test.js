// R3.3 — Befund aus Produktion (Koordinator, 27.10.2026): nach einer
// Namenskorrektur (´ → ’) hingen die Zeitbefunde der Person nicht mehr an ihr
// (zeitbefundId trägt den Namen); dasselbe für die Lohn-Sonderfälle
// (lohnSonderfallKey). Die Umbenennungs-Kaskade kopiert jetzt beide unter den
// neuen Schlüssel — die alten bleiben, nichts wird überschrieben, Homonyme
// werden nicht angefasst.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { zeitbefundId, ZEITBEFUND_KEY } from "../logic.js";
import { zeitbefundNamenRepository, zeitbefundeUmhaengen } from "../namenUmhaengen.js";
import { sonderfallNamenRepository, sonderfaelleUmhaengen } from "../../lohn/sonderfallNamen.js";
import { LOHN_SONDERFALL_KEY } from "../../lohn/sonderfall.js";
import { lohnSonderfallKey, lohnSonderfall } from "../../lohn/logic.js";

const ALT = "Zoë D´Angelo", NEU = "Zoë D’Angelo";
const MA = [{ id: "m-zoe", name: ALT }, { id: "m-bob", name: "Bob Bau" }];
const sAlt = zeitbefundId({ sid: "S-1", person: { name: ALT } });
const tAlt = zeitbefundId({ tag: "2026-10-12", person: { name: ALT } });
const bob = zeitbefundId({ sid: "S-1", person: { name: "Bob Bau" } });
const ZB = () => ({
  [sAlt]: { id: sAlt, sid: "S-1", tag: "2026-10-13", person: { name: ALT, maId: "m-zoe" },
    korrekturen: [{ minuten: 480, kategorie: "arbeit" }], quellen: { ist: { wer: "Lena" } } },
  [tAlt]: { sid: null, tag: "2026-10-12", person: { name: ALT, maId: null }, quellen: { abwesenheit: { wer: "Lena" } } },
  [bob]: { sid: "S-1", person: { name: "Bob Bau" }, korrekturen: [] },
});
const SF = () => ({ [lohnSonderfallKey(ALT, "2026-10-13")]: { grund: "Schulung", akteur: "Lena", ts: "x" },
  [lohnSonderfallKey("Bob Bau", "2026-10-13")]: { grund: "y", akteur: "Lena", ts: "x" } });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); });

describe("R3.3 Umbenennung: Zeitbefunde", () => {
  it("der Fehler: nach ´ → ’ findet der neue Name keinen Befund", () => {
    expect(zeitbefundId({ sid: "S-1", person: { name: NEU } })).not.toBe(sAlt);
  });
  it("umhängen: neue Schlüssel mit neuem Namen, alte bleiben, Bob unberührt", async () => {
    MEM[ZEITBEFUND_KEY] = ZB();
    const r = await zeitbefundNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" });
    expect(r).toEqual({ zahl: 2, geteilt: false });
    const k = await sGet(ZEITBEFUND_KEY, {});
    const sNeu = zeitbefundId({ sid: "S-1", person: { name: NEU } });
    const tNeu = zeitbefundId({ tag: "2026-10-12", person: { name: NEU } });
    expect(k[sNeu]).toMatchObject({ id: sNeu, person: { name: NEU, maId: "m-zoe" }, korrekturen: [{ minuten: 480, kategorie: "arbeit" }] });
    expect(k[tNeu]).toMatchObject({ tag: "2026-10-12", person: { name: NEU } });
    expect(k[sAlt]).toEqual(ZB()[sAlt]);
    expect(k[tAlt]).toEqual(ZB()[tAlt]);
    expect(k[bob]).toEqual(ZB()[bob]);
  });
  it("idempotent: der zweite Lauf schreibt nichts und hinterlässt eine einzige Verlaufszeile", async () => {
    MEM[ZEITBEFUND_KEY] = ZB();
    await zeitbefundNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" });
    const nach1 = JSON.stringify(await sGet(ZEITBEFUND_KEY, {}));
    expect(await zeitbefundNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).toEqual({ zahl: 0, geteilt: false });
    expect(JSON.stringify(await sGet(ZEITBEFUND_KEY, {}))).toBe(nach1);
    expect((await verlaufListe()).filter((z) => z.aktion === "zeitbefunde_umbenannt")).toHaveLength(1);
  });
  it("nichts wird überschrieben: ein schon vorhandener Befund unter dem neuen Namen bleibt", () => {
    const sNeu = zeitbefundId({ sid: "S-1", person: { name: NEU } });
    const k = { ...ZB(), [sNeu]: { sid: "S-1", person: { name: NEU }, korrekturen: [{ minuten: 60 }] } };
    const r = zeitbefundeUmhaengen(k, ALT, NEU);
    expect(r.karte[sNeu].korrekturen).toEqual([{ minuten: 60 }]);
    expect(r.zahl).toBe(1);
  });
  it("Homonym (der neue Name gehört schon jemand anderem): nichts, und es wird gemeldet", async () => {
    MEM[ZEITBEFUND_KEY] = ZB();
    const r = await zeitbefundNamenRepository.umhaengen(ALT, "Bob Bau", { mitarbeiter: MA, id: "m-zoe" });
    expect(r).toEqual({ zahl: 0, geteilt: true });
    expect(await sGet(ZEITBEFUND_KEY, {})).toEqual(ZB());
  });
  it("das Recht ist das der Personalakte", async () => {
    MEM[ZEITBEFUND_KEY] = ZB();
    setVerlaufAkteur({ name: "Petra Sommer", drole: "einsatzleiter" });
    await expect(zeitbefundNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).rejects.toThrow(/Keine Berechtigung/);
    setVerlaufAkteur({ name: "Vera Klein", drole: "verwaltung" });
    expect((await zeitbefundNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).zahl).toBe(2);
  });
});

describe("R3.3 Umbenennung: Lohn-Sonderfälle", () => {
  it("der Sonderfall gilt nach der Umbenennung weiter, alter Schlüssel bleibt, idempotent", async () => {
    MEM[LOHN_SONDERFALL_KEY] = SF();
    expect(await sonderfallNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).toEqual({ zahl: 1, geteilt: false });
    const k = await sGet(LOHN_SONDERFALL_KEY, {});
    expect(k[lohnSonderfallKey(NEU, "2026-10-13")]).toEqual(SF()[lohnSonderfallKey(ALT, "2026-10-13")]);
    expect(k[lohnSonderfallKey(ALT, "2026-10-13")]).toBeTruthy();
    expect(lohnSonderfall(NEU, "2026-10-13")).toBeTruthy();   // der Modul-Spiegel kennt ihn sofort
    expect((await sonderfallNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).zahl).toBe(0);
  });
  it("Homonym: nichts", async () => {
    MEM[LOHN_SONDERFALL_KEY] = SF();
    expect(await sonderfallNamenRepository.umhaengen("Bob Bau", ALT, { mitarbeiter: MA, id: "m-bob" })).toEqual({ zahl: 0, geteilt: true });
    expect(await sGet(LOHN_SONDERFALL_KEY, {})).toEqual(SF());
  });
  it("rein: ein Name mit „|“-ähnlichem Ende bleibt korrekt getrennt", () => {
    expect(sonderfaelleUmhaengen(SF(), ALT, NEU).zahl).toBe(1);
  });
});

describe("R3.3 die Stammdaten-Umbenennung ruft beide auf (außer bei Homonymen)", () => {
  it("App.jsx hängt sie neben bestaetigungNamenRepository.umhaengen ein", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const i = app.indexOf("const mitarbeiterUmbenennen=");
    const zeile = app.slice(i, app.indexOf("\n", i));
    expect(zeile).toContain("zeitbefundNamenRepository.umhaengen(alt,neu,{mitarbeiter:data&&data.stammdaten&&data.stammdaten.mitarbeiter,id:mid})");
    expect(zeile).toContain("sonderfallNamenRepository.umhaengen(alt,neu,{mitarbeiter:data&&data.stammdaten&&data.stammdaten.mitarbeiter,id:mid})");
    expect(zeile).toContain("if(!p.geteilt){zeitbefundNamenRepository.umhaengen(");
  });
});
