// Lot c3/v2-assistent-deckung-1220 — concept 15.3 (l. 1178, 15-30 et 15-32) : « le bouton ouvre le contrôle commun avec la semaine sélectionnée » ;
// « la conclusion sur un besoin durable reste ouverte seulement si les semaines suivantes sont illisibles ».
// AUS : IDENTITÉ (les fonctions enveloppantes rendent le même objet) et rendu identique à l'exécution entre clé absente, « aus » et lecteur illisible.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { echtStand, echtWoche } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Antworten } from "../assistent.js";
import { folgewochenLesen, deckungMit, deckungAn, DECKUNG_SCHALTER } from "../assistentDeckung1220.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");

// Référence « avant » = la MÊME fonction, clé absente (AUS) : calculée à l'exécution, rien de figé.
let aktuell = null;
const karte = (k) => { aktuell = k; schalterLeserSetzen(() => k); };
const prodAntworten = (p, w) => { schalterLeserSetzen(null); try { return v2Antworten(p, w); } finally { schalterLeserSetzen(aktuell ? () => aktuell : null); } };
afterEach(() => { aktuell = null; schalterLeserSetzen(null); });

const DI_MITTAG = Date.parse("2026-12-15T11:00:00Z");
const MITTWOCH_NEIN = (mitFolge) => {
  const s = echtStand();
  for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein";
  if (mitFolge) {
    const w2 = { ...echtWoche(), tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z" };
    s.weeks = [...s.weeks, w2];
    for (const t of Object.values(s.verf)) for (const d of ["21", "22", "23", "24"]) t[`2026-12-${d}`] = "ja";
  }
  return s;
};
const welt = (s) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(DI_MITTAG) });
const EINSTELLEN = ["Personal einstellen?", "Soll ich neue Mitarbeiter einstellen?", "Als Übung: mehr Personal einstellen"];

describe("AUS = octet de la prod", () => {
  it("clé absente, « aus » ou lecteur illisible : même rendu à l'exécution", () => {
    const s = MITTWOCH_NEIN(true);
    const f = () => JSON.stringify(EINSTELLEN.map((text) => v2Antworten({ text }, welt(s))));
    const absent = f();
    karte({ [DECKUNG_SCHALTER]: "aus" }); expect(f()).toBe(absent);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(f()).toBe(absent);
  });
  it("la clé est AUS par défaut ; fw = null ; deckungMit rend le MÊME objet", () => {
    expect(deckungAn()).toBe(false);
    expect(folgewochenLesen(MITTWOCH_NEIN(true), { von: "2026-12-14", tag: "KW51-2026" }, null)).toBeNull();
    const a = { gemessen: true, zeilen: [{ text: "Gemeinsame Prüfung dieser Woche öffnen", ziel: { view: "plan", anker: "v2.dossier.172" } }] };
    expect(deckungMit(a, { von: "2026-12-14", tag: "KW51-2026" }, () => false)).toBe(a);
    expect(deckungMit(a, { von: "2026-12-14" }, () => { throw new Error("x"); })).toBe(a);
  });
  for (const mitFolge of [false, true]) for (const text of EINSTELLEN) it(`« ${text} » (${mitFolge ? "2 semaines" : "1 semaine"}) : même JSON, clé absente (référence calculée à l'exécution)`, () => {
    const s = MITTWOCH_NEIN(mitFolge);
    expect(JSON.stringify(v2Antworten({ text }, welt(s)))).toBe(JSON.stringify(prodAntworten({ text }, welt(s))));
  });
  it("clé AN mais une autre question : même JSON que clé absente", () => {
    karte({ [DECKUNG_SCHALTER]: "an" });
    const s = MITTWOCH_NEIN(true);
    for (const text of ["Welche Schichten sind diese Woche nicht möglich?", "verdikte", "Lohnt es sich, mehr Personal kaufen zu investieren?"]) expect(JSON.stringify(v2Antworten({ text }, welt(s)))).toBe(JSON.stringify(prodAntworten({ text }, welt(s))));
  });
});

describe("AN : la semaine dans le geste (15-30)", () => {
  it("le geste et le ziel portent la semaine ; le reste de la réponse est celui de la prod", () => {
    karte({ [DECKUNG_SCHALTER]: "an" });
    const s = MITTWOCH_NEIN(false);
    const a = v2Antworten({ text: "Personal einstellen?" }, welt(s)), v = prodAntworten({ text: "Personal einstellen?" }, welt(s));
    expect(a.ziel).toEqual({ view: "plan", anker: "v2.dossier.172", montag: "2026-12-14", weekTag: "KW51-2026" });
    const gemeinsam = a.zeilen.filter((z) => z.ziel && z.ziel.anker === "v2.dossier.172");
    expect(gemeinsam.length).toBeGreaterThan(0);
    for (const z of gemeinsam) expect(z.ziel).toMatchObject({ montag: "2026-12-14", weekTag: "KW51-2026" });
    expect(a.zeilen.some((z) => z.text === "Gemeinsame Prüfung der Woche ab 14.12.2026 öffnen")).toBe(true);
    expect(a.zeilen.some((z) => z.text === "Gemeinsame Prüfung dieser Woche öffnen")).toBe(false);
    expect(a.rahmen.aktion.text).toBe("Gemeinsame Prüfung der Woche ab 14.12.2026 öffnen");
    expect(a.zeilen).toHaveLength(v.zeilen.length);
    expect(a.rahmen.ausgefuehrt).toBe(false);
  });
});

describe("AN : les Folgewochen (15-32) — ouverte seulement si illisibles", () => {
  it("aucune semaine suivante dans l'état : « Folgewochen nicht gelesen », la conclusion reste ouverte (comme la prod)", () => {
    karte({ [DECKUNG_SCHALTER]: "an" });
    const s = MITTWOCH_NEIN(false);
    const a = v2Antworten({ text: "Personal einstellen?" }, welt(s));
    expect(a.offen).toBe(true);
    expect(a.rahmen.fehlendeDaten).toContain("Folgewochen nicht gelesen");
    expect(a.zeilen.some((z) => /Folgewoche ab/.test(z.text))).toBe(false);
  });
  it("une semaine suivante lue : sa ligne (moteur), la conclusion n'est plus « ouverte », la donnée n'est plus manquante", () => {
    karte({ [DECKUNG_SCHALTER]: "an" });
    const s = MITTWOCH_NEIN(true);
    const a = v2Antworten({ text: "Personal einstellen?" }, welt(s));
    const fol = a.zeilen.filter((z) => /^Folgewoche ab /.test(z.text));
    expect(fol).toHaveLength(1);
    expect(fol[0].text).toMatch(/^Folgewoche ab 21\.12\.2026: (alle \d+ Schichten gemeinsam besetzbar|\d+ von \d+ Schichten nicht gemeinsam besetzbar)$/);
    expect(a.offen).toBe(false);
    expect(a.rahmen.fehlendeDaten).not.toContain("Folgewochen nicht gelesen");
    expect(a.zeilen.some((z) => /In 1 gelesenen Folgewochen prüfen/.test(z.text))).toBe(true);
    expect(a.zeilen.some((z) => /bleibt offen/.test(z.text))).toBe(false);
  });
  it("une semaine suivante présente mais sans blocs (illisible) : pas comptée, conclusion ouverte", () => {
    const s = MITTWOCH_NEIN(true); s.weeks[1] = { tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z" };
    expect(folgewochenLesen(s, { von: "2026-12-14", tag: "KW51-2026" }, null, () => true)).toEqual({ gelesen: 0, zeilen: [] });
  });
  it("aucune écriture, aucun réseau : le module est pur", () => {
    expect(/fetch|supabase|localStorage|sessionStorage|insert|update\(/.test(readFileSync(new URL("../assistentDeckung1220.js", import.meta.url), "utf8"))).toBe(false);
  });
});
