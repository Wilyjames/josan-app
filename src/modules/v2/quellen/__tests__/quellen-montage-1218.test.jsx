// QUELLEN · montage (LISTE-RESTE-V2-1218 §A E4, §B R3 ; concept 13.3) — le tampon « Stand hh:mm · Quelle » posé sur les
// éléments des écrans V2 (VerdiktBlock = Lage, Wochenplan, Dossier, MZ, Krise, Stadt ; Lage voll ; Terrain Leitung / MA ;
// Selbst ; MZ Vertretung). Clé concept:v2_quellen_1218 AUS = rien rendu (identique à l'octet) ; copie = jamais d'heure.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../../anschluss/appStand.js";
import { VerdiktBlock } from "../../ansicht/Teile.jsx";
import { stempelDazu, stempelEinzeln, standOder, elementStempel, leseMinute, KOPIE_STEMPEL, quellenKopf, quellenKopfDazu } from "../montage.jsx";

const AN = () => true;
const T0 = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000);   // 15.12. 08:30 Berlin
const V = { id: "v:A", kurz: "A1", zustand: "zu_bestaetigen", baustelle: "A", gruende: ["Posten offen"], quellen: { Wochenplan: "gelesen", Stammdaten: "gelesen", Material: "nicht gelesen" } };
const schalter = (k) => schalterLeserSetzen(() => k);
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(Date.UTC(2026, 11, 15, 10, 0))); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); _appStandLeeren(); });

describe("clé AUS = identique à l'octet", () => {
  it("VerdiktBlock sans tampon ; les aides rendent null / l'ancien élément", () => {
    schalter({ "concept:v2_echte_daten_1217": "an" });
    const html = r(h(VerdiktBlock, { v: V }));
    expect(html).not.toContain("data-v2-stempel");
    expect(stempelDazu(V.quellen)).toBe(null);
    expect(stempelEinzeln({ quelle: "Vertretungsplan", gelesen: true })).toBe(null);
    const alt = h("span", { className: "v2t-stand" }, "Stand 08:30");
    expect(standOder(alt, { quelle: "Bestätigungen", gelesen: true })).toBe(alt);
    expect(standOder(null, { quelle: "Bestätigungen", gelesen: true })).toBe(null);
  });
  it("chaque montage passe par une aide gardée (aucune logique dans l'écran, aucune épingle)", () => {
    const V2 = path.resolve(__dirname, "../..");
    const orte = {
      "ansicht/Teile.jsx": "stempelDazu(v.quellen)", "ansicht/lage/V2LageVoll.jsx": "stempelDazu(eq, { kopie: q.kopie })",   // 21.12 (C2-ROUGES-SUITE) : eq = e.quellen sans doublon (36437249fe4, fix:v2_lage_quellen_doppelt_1221 ; AUS : le même tableau)
      "ansicht/terrain/V2TerrainLeitung.jsx": "stempelDazu({ Wochenplan", "ansicht/terrain/V2TerrainMa.jsx": "standOder(",
      "ansicht/selbst/SelbstFaelle.jsx": "stempelEinzeln({ quelle: \"Fälle je Bereich\"", "ansicht/mz/V2MeinZwilling.jsx": "stempelEinzeln({ quelle: \"Vertretungsplan\"",
    };
    for (const [f, aufruf] of Object.entries(orte)) expect(fs.readFileSync(path.join(V2, f), "utf8"), f).toContain(aufruf);
  });
});

describe("clé AN : le tampon sur chaque élément lu", () => {
  it("VerdiktBlock (données réelles) : heure du relais, état le moins sûr", () => {
    schalter({ "concept:v2_echte_daten_1217": "an", "concept:v2_quellen_1218": "an" });
    appStandMelden({ weeks: [], sd: {} }, { an: AN, jetzt: () => T0 });
    expect(leseMinute("Wochenplan")).toBe(T0);
    const html = r(h(VerdiktBlock, { v: V }));
    expect(html).toContain('data-v2-stempel=""');
    expect(html).toContain('data-zustand="nicht gelesen"');
    expect(html).toContain("Stand 08:30 · Wochenplan + Stammdaten + Material · nicht gelesen");
  });
  it("tout lu : « Stand hh:mm · Quelle » sans état ajouté", () => {
    schalter({ "concept:v2_echte_daten_1217": "an", "concept:v2_quellen_1218": "an" });
    appStandMelden({ weeks: [] }, { an: AN, jetzt: () => T0 });
    expect(elementStempel({ Wochenplan: "gelesen" }).text).toBe("Stand 08:30 · Wochenplan");
    expect(elementStempel([{ k: "Wochenplan", s: "gelesen" }]).text).toBe("Stand 08:30 · Wochenplan");
  });
  it("copie (données réelles AUS) : jamais d'heure, « Kopie · keine echte Quelle gelesen »", () => {
    schalter({ "concept:v2_quellen_1218": "an" });
    const html = r(h(VerdiktBlock, { v: V }));
    expect(html).toContain("Kopie · keine echte Quelle gelesen");
    expect(html).not.toMatch(/Stand \d/);
    expect(r(stempelEinzeln({ quelle: "Bestätigungen", gelesen: true, um: T0, kopie: true }))).toContain(KOPIE_STEMPEL.text);
  });
  it("source lue par l'écran (Terrain MA, Selbst, MZ) : heure donnée, ou « nicht gemessen »", () => {
    schalter({ "concept:v2_quellen_1218": "an" });
    expect(r(standOder(null, { quelle: "Bestätigungen", gelesen: true, um: T0 }))).toContain("Stand 08:30 · Bestätigungen");
    expect(r(stempelEinzeln({ quelle: "Fälle je Bereich", gelesen: false }))).toContain("Stand nicht gemessen · Fälle je Bereich · nicht gelesen");
    expect(r(stempelEinzeln({ quelle: "Vertretungsplan", gelesen: true }))).toContain("Stand nicht gemessen · Vertretungsplan");
  });
  it("paie : même en tant qu'élément, « nicht gelesen » sans heure", () => {
    schalter({ "concept:v2_echte_daten_1217": "an", "concept:v2_quellen_1218": "an" });
    expect(elementStempel({ Lohn: "gelesen" }).text).toBe("Lohn · nicht gelesen");
  });
});

describe("concept 10.2 — « État des sources » dans l'en-tête de la Lage", () => {
  it("AUS : rien ; AN : le compte par état, déplié : un tampon par source ; copie : la phrase de la copie", () => {
    schalter({ "concept:v2_echte_daten_1217": "an" });
    expect(quellenKopfDazu({ Wochenplan: "gelesen" })).toBe(null);
    schalter({ "concept:v2_echte_daten_1217": "an", "concept:v2_quellen_1218": "an" });
    appStandMelden({ weeks: [], sd: {} }, { an: AN, jetzt: () => T0 });
    const k = quellenKopf({ Wochenplan: "gelesen", Stammdaten: "gelesen", Material: "nicht gelesen" });
    expect(k.satz).toBe("Quellen: 2 gelesen · 1 nicht gelesen");
    const html = r(quellenKopfDazu({ Wochenplan: "gelesen", Material: "nicht gelesen" }));
    expect(html).toContain("data-v2-quellen-kopf");
    expect(html).toContain("Stand 08:30 · Wochenplan");
    expect(quellenKopf({}).satz).toBe("Quellen: nicht gelesen");
    expect(quellenKopf({ Wochenplan: "gelesen" }, { kopie: true }).satz).toBe(KOPIE_STEMPEL.text);
    expect(fs.readFileSync(path.resolve(__dirname, "../../ansicht/lage/V2LageVoll.jsx"), "utf8")).toContain("quellenKopfDazu(q.quellen, { kopie: q.kopie })");
  });
});
