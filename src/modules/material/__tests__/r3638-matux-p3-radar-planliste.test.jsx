// ============================================================
//  r3638 · K1-BAU-MATUX · Punkt 3 — « Vorschläge des Radars » : bei jedem
//  Vorschlag die Materialien, die der Plan für DIESE Baustelle vorsieht —
//  Artikel, Menge, Einheit, Regel, ausgegeben / zurück.
//  ① planListeJeBaustelle : nur aus vorhandenen Daten (Plan + Bewegungen),
//    gleiche Faltregel wie der Radar (Vorhaltung = größter Tag, täglich = Summe).
//  ② der Radar und die Liste lesen DIESELBE Faltung (planBedarfJeArtikelBaustelle).
//  ③ der Schirm malt die Liste in jeder Karte mit Baustelle — EINE Rechnung
//    für alle Karten (useMemo außerhalb der Karten), kein Request je Karte.
//  Rot vor dem Bau : radarPlan.js fehlt, die Karte zeigt keine Liste.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { materialVorschlaege } from "../logic.js";
import * as RP from "../radarPlan.js";

const ici = dirname(fileURLToPath(import.meta.url));
const JSX = readFileSync(join(ici, "..", "components", "MaterialVorschlaege.jsx"), "utf8");
const JETZT = new Date("2026-11-01T08:00:00Z");
const TAG = { status: "Geplant", uhrzeit: "07-15" };
const WOCHE = [{ tag: "KW10", monday: "2027-03-08", blocks: [
  { titles: ["Mannheim Strecke", "Mannheim Strecke", "Mannheim Strecke", "", "", "", ""], days: [TAG, TAG, TAG, {}, {}, {}, {}],
    mat: [{ name: "Leitkegel", menge: "10", einheit: "Stück", tag: 0 }, { name: "Leitkegel", menge: "10", einheit: "Stück", tag: 1 },
      { name: "Absperrgitter", menge: "4", einheit: "Stück", regel: "taeglich", tag: 0 }, { name: "Absperrgitter", menge: "4", einheit: "Stück", regel: "taeglich", tag: 1 }] },
  { titles: ["Karlsruhe Gbf", "", "", "", "", "", ""], days: [TAG, {}, {}, {}, {}, {}, {}],
    mat: [{ name: "Funkgerät", menge: "2", einheit: "Stück", tag: 0 }] },
] }];
const INV = [{ id: "a1", name: "Leitkegel", bestand: 40, einheit: "Stück" }, { id: "a2", name: "Absperrgitter", bestand: 20, einheit: "Stück" },
  { id: "a3", name: "Funkgerät", bestand: 5, einheit: "Stück" }];
const BEW = [
  { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 6, baustelle: "Mannheim Strecke", empfaenger: "Test Person", ts: "2026-10-30T07:00:00Z" },
  { id: "b2", artikelId: "a1", typ: "rueckgabe", menge: 2, baustelle: "Mannheim Strecke", ts: "2026-10-31T07:00:00Z" },
  { id: "b3", artikelId: "a3", typ: "ausgabe", menge: 1, baustelle: "Karlsruhe Gbf", empfaenger: "Test Person", ts: "2026-10-30T07:00:00Z" },
];

describe("① die Liste je Baustelle, nur aus dem Plan und den Bewegungen", () => {
  it("Mannheim : Leitkegel 10 Vorhaltung (6 aus, 2 zurück), Absperrgitter 8 täglich (0/0)", () => {
    const m = RP.planListeJeBaustelle(WOCHE, INV, BEW);
    const z = RP.planListeFuer(m, "mannheim strecke");
    expect(z.map((r) => r.name)).toEqual(["Absperrgitter", "Leitkegel"]);
    const kegel = z.find((r) => r.name === "Leitkegel");
    expect(kegel).toMatchObject({ artikelId: "a1", menge: 10, einheit: "Stück", regel: "vorhaltung", ausgegeben: 6, zurueck: 2 });
    const gitter = z.find((r) => r.name === "Absperrgitter");
    expect(gitter).toMatchObject({ artikelId: "a2", menge: 8, einheit: "Stück", regel: "taeglich", ausgegeben: 0, zurueck: 0 });
  });
  it("Karlsruhe hat nur sein Funkgerät ; eine Baustelle ohne Plan hat keine Liste", () => {
    const m = RP.planListeJeBaustelle(WOCHE, INV, BEW);
    expect(RP.planListeFuer(m, "Karlsruhe Gbf").map((r) => [r.name, r.menge, r.ausgegeben])).toEqual([["Funkgerät", 2, 1]]);
    expect(RP.planListeFuer(m, "Nirgendwo")).toEqual([]);
  });
});

describe("② dieselbe Faltung wie der Radar", () => {
  it("der Vorschlag nennt dieselbe Plan-Menge wie die Liste", () => {
    const v = materialVorschlaege(INV, BEW, WOCHE, { now: JETZT }).filter((x) => x.typ === "ausgeben_geplant");
    const m = RP.planListeJeBaustelle(WOCHE, INV, BEW);
    expect(v.length).toBeGreaterThan(0);
    for (const x of v) {
      const r = RP.planListeFuer(m, x.baustelle).find((y) => y.artikelId === x.artikelId);
      expect(r, x.key).toBeTruthy();
      expect(`${r.menge} ${r.einheit}`).toBe(x.fakten.find(([f]) => f === "Im Plan")[1]);
    }
  });
});

describe("③ der Schirm malt die Liste in der Karte", () => {
  it("jede Karte mit Baustelle zeigt ihre Plan-Liste", async () => {
    const { default: MaterialVorschlaege } = await import("../components/MaterialVorschlaege.jsx");
    const mat = { inventar: INV, bewegungen: BEW, vorschlagEntscheidungen: {}, rueckgaben: [] };
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
      createElement(MaterialVorschlaege, { mat, weeks: WOCHE, mitarbeiter: [], wer: "Test", toast: () => {} })));
    expect(html).toContain('data-anker="material-radar-planliste"');
    expect(html).toContain("Im Plan für diese Baustelle");
    expect(html).toMatch(/Vorhaltung/);
    expect(html).toMatch(/Täglich/);
    expect(html).toMatch(/6 \/ 2/);
  });
  it("eine Rechnung für alle Karten, kein Request je Karte", () => {
    expect(JSX).toMatch(/const planListe = useMemo\(\(\) => planListeJeBaustelle\(/);
    const karte = JSX.slice(JSX.indexOf("vorschlaege.map((v) =>"));
    expect(karte).not.toMatch(/planListeJeBaustelle\(/);
    expect(JSX).not.toMatch(/useQuery|repository\.js|fetch\(/);
  });
});
