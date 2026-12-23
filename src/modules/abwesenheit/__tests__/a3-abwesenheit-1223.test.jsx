// A3-PERSONAL · 23.12.2026, lot 2 — les défauts des absences et des demandes (inventaire/A3-PERSONAL.md). Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../verwaltung/repository.js";
import { emptyBlock } from "../../../lib/woche.js";
import { leereZeile } from "../../einsatzsteuerung/logic.js";
import { urlaubGenehmigtWirkung, urlaubAenderungWirkung, urlaubStornoWirkung } from "../wirkung.js";
import { auMahnungen } from "../logic.js";
import * as antraege from "../../antraege/logic.js";
import UrlaubAenderungen from "../components/UrlaubAenderungen.jsx";

const NAME = "Alba Beispiel";
const wochen = () => {
  const p = leereZeile(); for (let d = 0; d < 5; d++) p.perDay[d] = { ...p.perDay[d], gemeldet: NAME, maId: "m1", funktion: "SAS" };
  const b = emptyBlock(); b.pers = [p]; b.titles = Array(7).fill("Probeheim");
  for (let d = 0; d < 5; d++) b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "Probe" };
  return [{ tag: "KW 9", monday: "2027-03-01", blocks: [b] }];
};
const A = { id: "u1", typ: "urlaub", art: "Urlaub", name: NAME, maId: "m1", von: "2027-03-01", bis: "2027-03-05", status: "genehmigt" };
const data = () => ({ stammdaten: { mitarbeiter: [{ id: "m1", name: NAME }], baustellen: [] }, weeks: WOCHEN });
let WOCHEN; let texte; let alt;
const lies = () => JSON.parse(JSON.stringify(MEM[VERWALTUNG_KEY]));
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); WOCHEN = wochen(); texte = [];
  alt = [notificationsRepository.sende, notificationsRepository.sendeAlle];
  notificationsRepository.sende = notificationsRepository.sendeAlle = async (x) => { texte.push(...[].concat(x)); return x; };
});
afterEach(() => { [notificationsRepository.sende, notificationsRepository.sendeAlle] = alt; setDemo(false); });

const ruhe = () => new Promise((r) => setTimeout(r, 30));
const freigabe = () => (lies().urlaubFreigaben || {}).u1;

describe("Freigabe der Einsatzleitung", () => {
  it("verkürzt : die Person liest « verkürzt » mit dem neuen Zeitraum, und die Freigabe der übrigen Tage ist wieder offen", async () => {
    await urlaubGenehmigtWirkung(A, { data: data(), akteur: "V" }); await ruhe();
    expect(freigabe()).toMatchObject({ status: "offen", bis: "2027-03-05" });
    texte.length = 0;
    const r = await urlaubAenderungWirkung(A, { ...A, bis: "2027-03-02", aenderung: { grund: "Projekt" } }, { data: data(), akteur: "V" });
    expect(r).toMatchObject({ ok: true, zurueck: 5, neu: 2, delta: 3 });
    const ma = texte.filter((g) => g.an === "ma:m1");
    expect(ma.map((g) => g.titel)).toEqual(["Urlaub verkürzt"]);
    expect(ma[0].text).toMatch(/01\.03\.2027.*02\.03\.2027.*vorher/);
    expect(freigabe()).toMatchObject({ status: "offen", von: "2027-03-01", bis: "2027-03-02" });
  });
  it("wieder geöffnet und neu genehmigt : die Einsatzleitung kann wieder entscheiden, auch nach einer alten Entscheidung", async () => {
    for (const entschieden of [false, true]) {
      delete MEM[VERWALTUNG_KEY];
      await urlaubGenehmigtWirkung(A, { data: data(), akteur: "V" }); await ruhe();
      if (entschieden) await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: "u1", status: "freigegeben", akteur: "EL" });
      await urlaubStornoWirkung(A, { data: data(), akteur: "V", grund: "Versehen" });
      await urlaubGenehmigtWirkung(A, { data: data(), akteur: "V" }); await ruhe();
      expect(freigabe().status, "entschieden=" + entschieden).toBe("offen");
    }
  });
  it("Zeuge : eine Entscheidung ohne Storno wird durch einen zweiten Lauf nicht wieder geöffnet ; ein Storno sagt weiter « storniert »", async () => {
    await urlaubGenehmigtWirkung(A, { data: data(), akteur: "V" }); await ruhe();
    await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: "u1", status: "freigegeben", akteur: "EL" });
    await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: "u1", maId: "m1", maName: NAME, von: A.von, bis: A.bis, schichten: [{}] });
    expect(freigabe().status).toBe("freigegeben");
    texte.length = 0; await urlaubStornoWirkung(A, { data: data(), akteur: "V", grund: "Versehen" });
    expect(texte.filter((g) => g.an === "ma:m1").map((g) => g.titel)).toEqual(["Urlaub storniert"]);
  });
});

describe("Das Motiv bleibt bei dem, der es lesen darf", () => {
  const L = [{ ...A, aenderung: { art: "kuerzen", von: "2027-03-01", bis: "2027-03-02", grund: "GEHEIM", status: "offen" } }];
  const html = (drole) => renderToStaticMarkup(h(UrlaubAenderungen, { antraege: L, schalter: true, drole }));
  it("Änderung : Einsatzleitung und QM sehen wer und wann, nicht warum, und keine Knöpfe ; Verwaltung wie bisher", () => {
    for (const d of ["einsatzleiter", "qm"]) {
      expect(html(d)).toContain(NAME); expect(html(d)).not.toContain("GEHEIM"); expect(html(d)).not.toContain("abw-urlaub-aenderung-annehmen");
    }
    expect(html("verwaltung")).toContain("GEHEIM"); expect(html("verwaltung")).toContain("abw-urlaub-aenderung-annehmen");
  });
  it("Glocke « Neu: … » : das Motiv nur bei wem es gehört", () => {
    const m = (d, t) => antraege.antragGlockenMotiv("dispo:" + d, t, "GEHEIM");
    expect(["verwaltung", "einsatzleiter", "lohn"].map((d) => m(d, "sonstige"))).toEqual(["", "", ""]);
    expect(m("lohn", "krank")).toBe(""); expect(m("einsatzleiter", "urlaub")).toBe("");
    expect(m("teamleiter", "sonstige")).toBe(" — GEHEIM"); expect(m("verwaltung", "urlaub")).toBe(" — GEHEIM"); expect(m("lohn", "vorschuss")).toBe(" — GEHEIM");
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain("+antragGlockenMotiv(an,typ,payload.grund)");
  });
});

describe("AU-Erinnerung bei gleichem Namen", () => {
  const K = { id: "k1", typ: "krank", name: NAME, von: "2026-12-10", bis: "2026-12-11", status: "genehmigt" };
  const an = (a, ma) => auMahnungen([a], ma, new Date("2026-12-15T10:00:00Z")).meldungen.map((g) => g.an).filter((x) => x.startsWith("ma:"));
  const ZWEI = [{ id: "m1", name: NAME }, { id: "m2", name: "alba  beispiel" }];
  it("die Karteikarte des Antrags zählt ; ohne sie bekommt bei zwei Gleichnamigen niemand die Erinnerung des anderen", () => {
    expect(an({ ...K, maId: "m1" }, ZWEI)).toEqual(["ma:m1"]);
    expect(an(K, ZWEI)).toEqual([]);
    expect(an(K, [ZWEI[0]])).toEqual(["ma:m1"]);
  });
});

describe("Änderungs-Glocke (abwesenheit:aenderung_glocke_1223)", () => {
  const ae = { ...A, aenderung: { art: "kuerzen", von: "2027-03-01", bis: "2027-03-02", grund: "GEHEIM", status: "offen" } };
  it("AUS : nichts ; AN : je Entscheider eine Glocke ohne Motiv, und der Person das Nein mit Grund", async () => {
    const G = await import("../aenderungGlocke.js");
    expect(G.aenderungBeantragtMelden(ae)).toBeNull(); expect(G.aenderungEntschiedenMelden(ae, { grund: "x" })).toBeNull();
    await G.aenderungBeantragtMelden(ae, { an: true });
    expect(texte.map((g) => g.an)).toContain("dispo:verwaltung"); expect(texte.map((g) => g.an)).not.toContain("dispo:einsatzleiter");
    expect(JSON.stringify(texte)).not.toContain("GEHEIM"); expect(texte[0].text).toMatch(/verkürzen auf 01\.03\.2027/);
    texte.length = 0; await G.aenderungEntschiedenMelden(ae, { grund: "Personalengpass", an: true });
    expect(texte).toHaveLength(1); expect(texte[0]).toMatchObject({ an: "ma:m1", titel: "Urlaub: Änderung abgelehnt" }); expect(texte[0].text).toMatch(/Personalengpass/);
    expect(G.aenderungAbgelehntGlocke({ ...ae, maId: undefined }, { stammdaten: { mitarbeiter: [{ id: "a", name: NAME }, { id: "b", name: NAME }] } })).toBeNull();
  });
});
