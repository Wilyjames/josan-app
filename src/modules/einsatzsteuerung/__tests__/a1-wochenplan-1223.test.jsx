// A1-WOCHENPLAN · 23.12.2026 — premier lot, DONNÉES INVENTÉES. Chaque essai est rouge sur 3ad4ba9ac80.
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, leererTag } from "../../../lib/woche.js";
import { leereZeile, qualitaetsZeilen } from "../logic.js";
import { schichtLuecken } from "../../../lib/schichtVollstaendig.js";
import { freiGeworden } from "../../../lib/planung/wochenLots.js";
import { planAnAlleSenden } from "../planSenden.js";
import { nachweisSperre, NACHWEIS_SPERRE_SCHALTER } from "../nachweisSperre1213.js";
import { zuTunVorbeiAn, ZUTUN_VORBEI } from "../zuTunVorbei1223.js";

// 23.12 (ordre du Chef, C2-SPERRE) : le papier vit au registre de la Verwaltung, et la Sperre « 100 SI » y est ACTIVÉE.
const VW = (ablauf) => ({ dokumentTypen: [{ id: "t-sipo", name: "SiPo", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: ["100"] }],
  maDokumente: Object.entries(ablauf).map(([ma, ablaufAm]) => ({ id: `d-${ma}`, mitarbeiterId: ma, typId: "t-sipo", ablaufAm, pruefung: { status: "geprueft" } })) });
const kasten = (tag, status, name = "Anna Muster", fn = "100 SI") => {
  const b = emptyBlock(); const z = leereZeile(); z.perDay[tag] = { ...z.perDay[tag], funktion: fn, gemeldet: name };
  b.titles[tag] = "Musterstadt"; b.pers = [z]; Object.assign(b.days[tag], { uhrzeit: "07:00-15:00", kunde: "Kunde", status }); return b;
};

describe("une Schicht annulée", () => {
  it("n'a rien à compléter, quelle que soit la graphie ; la même, maintenue, garde ses manques", () => {
    for (const s of ["Storniert", " storniert "]) expect(schichtLuecken(kasten(2, s), 2)).toEqual([]);
    expect(schichtLuecken(kasten(2, ""), 2).length).toBeGreaterThan(0);
  });
  it("libère ses personnes, et dit combien de postes sont ouverts CE jour-là", () => {
    const ctxFuer = () => ({ namen: [] });
    const r = freiGeworden({ week: { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [kasten(2, "storniert")] }, ctxFuer });
    expect(r.personen.map((p) => [p.name, p.offeneAmTag])).toEqual([["Anna Muster", 0]]);
  });
});

describe("la question « Nachweis abgelaufen » à l'envoi", () => {
  const WEEK = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [] };
  const E = (id, name, maId, tag, pi) => ({ id, name, maId, block: 0, tag, pi, baustelle: "B1", funktion: "100 SI", weekTag: WEEK.tag });
  const EINS = [E("a-mo", "Anna Muster", "ma-a", 0, 0), E("a-do", "Anna Muster", "ma-a", 3, 0), E("b-mo", "Bernd Beispiel", "ma-b", 0, 1), E("b-do", "Bernd Beispiel", "ma-b", 3, 1)];
  const STAMM = { mitarbeiter: [{ id: "ma-a", name: "Anna Muster" }, { id: "ma-b", name: "Bernd Beispiel" }] };
  beforeEach(async () => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-23T09:00:00Z") }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); await sSet("state:verwaltung", VW({ "ma-a": "2026-12-01", "ma-b": "2026-12-01" }));
    F._readFromFuerBank({ [NACHWEIS_SPERRE_SCHALTER]: "an" }); setVerlaufAkteur({ name: "Test GF", rolle: "Geschäftsführung", drole: "chefin" }); });
  afterEach(() => { vi.useRealTimers(); F._readFromFuerBank({}); setVerlaufAkteur(null); });

  it("ne nomme que les Schichten qui partent, à partir d'aujourd'hui ; le titre dit ce qui part", async () => {
    const boxen = [];
    await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS, nurNeue: true,
      waState: { "21.12-27.12.26_anna muster": "2026-12-19T09:00:00.000Z" },   // Anna a déjà son plan
      setMsgs: () => {}, setWaState: () => {}, toast: () => {}, antraege: [], freigaben: null, statusMap: new Map(), kopieSchreiben: async () => {},
      bestaetigen: async (o) => { boxen.push(o); return o.eingabe ? { ok: true, text: "liegt vor" } : false; } });
    expect(boxen[0].details).toBe("Bernd Beispiel · 24.12. · SiPo");
    expect(boxen[1].titel).toBe("Nicht gesendete Schichten senden?");
    expect(boxen[1].details).toBe("Bernd Beispiel");
  });
  it("qui n'a plus que des Schichten retenues ne reçoit rien et n'est pas compté, même avec un jour passé dans la semaine", async () => {
    const boxen = [], gesagt = []; const marken = [];
    setVerlaufAkteur({ name: "Test EL", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    await sSet("state:verwaltung", VW({ "ma-b": "2026-12-22" }));   // Bernd : lundi valable et passé, jeudi retenu ; Anna : rien à redire
    await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS, nurNeue: true, waState: {},
      setMsgs: () => {}, setWaState: (f) => marken.push(typeof f === "function" ? f({}) : f), toast: (t) => gesagt.push(t), antraege: [], freigaben: null, statusMap: new Map(), kopieSchreiben: async () => {},
      bestaetigen: async (o) => { boxen.push(o); return true; } });
    expect(gesagt.join()).toContain("Nicht gesendet — Nachweis abgelaufen: Bernd Beispiel · 24.12."); expect(boxen[0]).toMatchObject({ details: expect.stringMatching(/^Anna Muster\nZurückgehalten: /), text: "1 eingeplante Person erhält eine App-Mitteilung." });
    expect(JSON.stringify(marken)).not.toMatch(/bernd/i);
  });
  it("avec une Schicht à venir encore valable, la personne reste destinataire : seule la Schicht échue manque", async () => {
    const r = await nachweisSperre({ week: WEEK, eins: [...EINS, E("b-mi", "Bernd Beispiel", "ma-b", 2, 1)], abTag: "2026-12-23", stammdaten: STAMM, akteur: () => ({ drole: "einsatzleiter" }), verwaltungLesen: async () => VW({ "ma-b": "2026-12-23" }) });
    expect(EINS.map((e) => r.gesperrt(e))).toEqual([false, false, false, true]);
  });
  it("sans `abTag`, la garde juge toute la semaine, comme hier", async () => {
    const r = await nachweisSperre({ week: WEEK, eins: EINS, stammdaten: STAMM, akteur: () => ({ drole: "einsatzleiter" }) });
    expect(r.treffer).toHaveLength(4);
  });
});

describe("la bande « Wirkung dieser Änderung »", () => {
  it("reste sous toute fenêtre ouverte, au bureau et au téléphone, et au-dessus du Kasten ouvert", () => {
    const b = fs.readFileSync("src/modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx", "utf8"), css = fs.readFileSync("src/styles.js", "utf8");
    const buero = Number(/\.pwb\{position[^}]*z-index:(\d+)/.exec(b)[1]), telefon = Number(/max-width:620px\)\{\.pwb\{z-index:(\d+)/.exec(b)[1]);
    const fenster = [...css.matchAll(/\.modal-bg\{[^}]*?z-index:(\d+)/g)].map((m) => Number(m[1])), blatt = Number(/\.k2-detail\{position:fixed[^}]*z-index:(\d+)/.exec(css)[1]);
    expect(fenster).toEqual([50, 80]);
    expect(buero).toBeGreaterThan(45); expect(buero).toBeLessThan(fenster[0]);
    expect(telefon).toBeGreaterThan(blatt); expect(telefon).toBeLessThan(fenster[1]);
  });
});

describe("clé planung:zutun_vorbei_1223", () => {
  afterEach(() => F._readFromFuerBank({}));
  it("éteinte par défaut, allumée seulement sur « an », avec sa fiche", () => {
    F._readFromFuerBank({}); expect(zuTunVorbeiAn()).toBe(false);
    F._readFromFuerBank({ [ZUTUN_VORBEI]: "aus" }); expect(zuTunVorbeiAn()).toBe(false);
    F._readFromFuerBank({ [ZUTUN_VORBEI]: "an" }); expect(zuTunVorbeiAn()).toBe(true);
    expect(fs.existsSync("docs/schalter/planung-zutun-vorbei-1223.md")).toBe(true);
    expect(fs.readFileSync("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx", "utf8")).toContain('<details open className="pa2-vorbei"');   // Chef, 24.12. : chaque jour se voit, comme avant
  });
});

describe("« Schicht löschen » et « Tag deaktivieren »", () => {
  it("vident TOUS les champs du jour : le numéro de projet d'avant ne revient pas sur la Schicht suivante", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const leer = [...app.matchAll(/Object\.assign\((?:z\.days\[d\]|D),\{(uhrzeit:"",[^}]*)\}\)/g)].map((m) => m[1].split(",").map((x) => x.split(":")[0]).sort());
    const felder = Object.keys(leererTag("x")).filter((k) => k !== "sid").sort();
    expect(leer).toEqual([felder, felder]);
  });
});

describe("la bande « Planungsqualität »", () => {
  const it0 = (code, text) => ({ code, text, fix: "f" });
  it("un même manque sur une même Schicht ne se dit qu'une fois : rouge l'emporte ; ailleurs, l'avertissement reste", () => {
    const z = qualitaetsZeilen({ schichten: [
      { bi: 0, tag: 0, baustelle: "B", a: [it0("dokument", "SiPo-Schein")], b: [it0("zertifikat", "SiPo-Schein"), it0("zertifikat", "Erste Hilfe")], d: [] },
      { bi: 0, tag: 1, baustelle: "B", a: [], b: [it0("zertifikat", "SiPo-Schein")], d: [] }] });
    expect(z.map((x) => [x.ebene, x.text, x.anzahl])).toEqual([["verboten", "SiPo-Schein", 1], ["warnung", "Erste Hilfe", 1], ["warnung", "SiPo-Schein", 1]]);
  });
  it("chaque ligne a sa propre clé React : deux pièces au même code ne laissent plus de ligne fantôme", () => {
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain('<button key={z.ebene+"|"+z.code+"|"+z.text} className="linkbtn"');
  });
});
