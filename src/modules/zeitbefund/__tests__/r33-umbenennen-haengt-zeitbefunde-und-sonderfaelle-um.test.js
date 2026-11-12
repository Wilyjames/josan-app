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
import { sonderfallNamenRepository, sonderfaelleUmhaengen, freigabenUmhaengen } from "../../lohn/sonderfallNamen.js";
import { LOHN_SONDERFALL_KEY } from "../../lohn/sonderfall.js";
import { lohnSonderfallKey, lohnSonderfall, lohnFreigabeId } from "../../lohn/logic.js";
import { LOHN_FREIGABE_KEY, istFreigegeben } from "../../lohn/repository.js";
import { namensSchluessel } from "../../../lib/format.js";
import { umbenennenAmServer, istTransportFehler } from "../../../lib/bugs947/umbenennenServer.js";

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
  it("das Recht ist das des Speichers (Repli der Demo) — die Verwaltung geht über den Server", async () => {
    // 27.10.2026 (Koordinator) : keine neuen Schreibrechte für die Verwaltung
    // auf zeitbefund/lohn ; in Team-Betrieb renommiert sie über
    // mitarbeiter_umbenennen (Recht schreiben.verwaltung, PGlite-Bank
    // r33-mitarbeiter-umbenennen-pglite). Die Client-Porte trägt das Recht
    // ihres Speichers, wie dessen eigene Pforten.
    MEM[ZEITBEFUND_KEY] = ZB();
    setVerlaufAkteur({ name: "Vera Klein", drole: "verwaltung" });
    await expect(zeitbefundNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).rejects.toThrow(/Keine Berechtigung/);
    expect(await sGet(ZEITBEFUND_KEY, {})).toEqual(ZB());
    setVerlaufAkteur({ name: "Carla Chef", drole: "chefin" });
    expect((await zeitbefundNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).zahl).toBe(2);
  });
});

describe("R3.3 Umbenennung: Lohn-Sonderfälle", () => {
  it("der Sonderfall gilt nach der Umbenennung weiter, alter Schlüssel bleibt, idempotent", async () => {
    MEM[LOHN_SONDERFALL_KEY] = SF();
    expect(await sonderfallNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).toEqual({ zahl: 1, freigaben: 0, geteilt: false });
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
  it("Lohnfreigabe-Altbestand ohne id (<monat>|<name>) zieht mit; eine Freigabe unter der id bleibt", async () => {
    const a = namensSchluessel(ALT), b = namensSchluessel(NEU);
    MEM[LOHN_FREIGABE_KEY] = {
      [`2026-10|${a}`]: { status: "freigegeben", mitarbeiterId: a, name: ALT },
      "2026-10|m-bob": { status: "freigegeben", mitarbeiterId: "m-bob" },
      [`2026-11|${b}`]: { status: "freigegeben", mitarbeiterId: b, name: NEU, schon: true },
      [`2026-11|${a}`]: { status: "zurückgenommen", mitarbeiterId: a },
    };
    const r = await sonderfallNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" });
    expect(r.freigaben).toBe(1);
    const f = await sGet(LOHN_FREIGABE_KEY, {});
    expect(f[`2026-10|${b}`]).toEqual({ status: "freigegeben", mitarbeiterId: b, name: NEU });
    expect(f[`2026-10|${a}`]).toBeTruthy();                       // der alte bleibt
    expect(f[`2026-11|${b}`].schon).toBe(true);                    // nie überschrieben
    expect(f["2026-10|m-bob"]).toEqual({ status: "freigegeben", mitarbeiterId: "m-bob" });
    expect(istFreigegeben(f, "2026-10", lohnFreigabeId({}, NEU))).toBe(true);
    expect((await sonderfallNamenRepository.umhaengen(ALT, NEU, { mitarbeiter: MA, id: "m-zoe" })).freigaben).toBe(0);
    expect(freigabenUmhaengen(f, ALT, NEU).zahl).toBe(0);
  });
});

describe("R3.3 die Stammdaten-Umbenennung: Server zuerst, Client nur als Rückfall", () => {
  it("App.jsx ruft mitarbeiter_umbenennen und hält die Client-Kaskade als Rückfall (außer bei Homonymen)", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const i = app.indexOf("const mitarbeiterUmbenennen=");
    const zeile = app.slice(i, app.indexOf("\n", i));
    expect(zeile).toContain("umbenennenAmServer(mid,alt,neu).then(r=>{if(r===null){imClient();return true;}");
    expect(zeile).toContain("const imClient=()=>{p.wochen.forEach(x=>updateWeek(x.tag,w=>{wocheUmbenennen(w,alt,neu,mid);}));if(p.zahlen.conf)setConf(p.conf);");   // LOT C 11.11 (P019-F1b) : les semaines font partie du Rückfall — le serveur d'abord, pour TOUTE la cascade
    expect(zeile).toContain("zeitbefundNamenRepository.umhaengen(alt,neu,{mitarbeiter:data&&data.stammdaten&&data.stammdaten.mitarbeiter,id:mid})");
    expect(zeile).toContain("sonderfallNamenRepository.umhaengen(alt,neu,{mitarbeiter:data&&data.stammdaten&&data.stammdaten.mitarbeiter,id:mid})");
    expect(zeile).toContain("if(!p.geteilt){zeitbefundNamenRepository.umhaengen(");
    // le plan reste au client, avant tout
    expect(zeile.indexOf("p.wochen.forEach(")).toBeLessThan(zeile.indexOf("umbenennenAmServer("));
  });
});

describe("R3.3 umbenennenAmServer", () => {
  it("Demo: kein Server, null — die Client-Kaskade läuft", async () => {
    expect(await umbenennenAmServer("m-zoe", ALT, NEU)).toBeNull();
  });
  it("nur ein Transportfehler erlaubt den Rückfall; ein Server-Nein nie", () => {
    expect(istTransportFehler({ message: "TypeError: Failed to fetch" })).toBe(true);
    expect(istTransportFehler({ code: "PGRST202", message: "Could not find the function" })).toBe(true);
    expect(istTransportFehler({ code: "42501", message: "Keine Berechtigung" })).toBe(false);
    expect(istTransportFehler({ code: "PT409", message: "geändert" })).toBe(false);
    expect(istTransportFehler({ code: "22P02", message: "network nicht lesbar" })).toBe(false);
    expect(istTransportFehler(null)).toBe(false);
  });
});
