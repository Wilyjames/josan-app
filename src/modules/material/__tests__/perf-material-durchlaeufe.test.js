// ============================================================
//  30.10.2026 · K4-PERF-MATERIAL (Koordinator #43) — « Die App ist immer
//  noch sehr langsam: … Material … ».
//
//  Der Material-Schirm (`MaterialView`, App.jsx) rechnet bei JEDER Änderung
//  der Wochen (jede Eingabe im Segment « Woche »), bei jeder Lesung von
//  `state:material` und jede Minute dieselbe Kette neu: `materialVerlauf`,
//  `materialDokumentVerlauf`, `materialEngpass`. Gemessen (lokal, Staging-
//  Größe: 35 Artikel, 93 Bewegungen, 12 Wochen, 600 Planzeilen) 93 ms je
//  Durchgang auf einer schnellen CPU, bei vierfacher Menge 840 ms: die Kette
//  wuchs QUADRATISCH, weil jede Planzeile alle Bewegungen, das Inventar und
//  alle Wochen erneut durchlief.
//
//  Diese Bank misst DURCHLÄUFE, keine Zeit (keine Wackel-Schwelle):
//   ① `materialVerlauf` liest die Bewegungen je (Artikel, Name, Baustelle),
//     nicht je Planzeile — 40 gleiche Zeilen kosten so viel wie 5 ;
//   ② `lagerPositionen` fragt `ende` je Baustelle und das Inventar je Name,
//     nicht je Zeile ;
//   ③ `materialDokumentVerlauf` nimmt den schon gerechneten Plan-Verlauf
//     (`plan`) und rechnet ihn nicht ein zweites Mal ; der Schirm reicht ihn.
//  Und das Ergebnis bleibt Zeile für Zeile dasselbe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { materialVerlauf, materialDokumentVerlauf, materialPlanStatus, baustelleEnde, keinMaterialAusgang, mengeZahl } from "../logic.js";
import { lagerPositionen } from "../lagerBedarf.js";

const METHODEN = new Set(["forEach", "filter", "find", "findIndex", "some", "every", "map", "reduce", "flatMap", "entries"]);
/** Ein Array, das zählt, wie oft es durchlaufen wird (Iterator oder Array-Methode). */
function zaehlend(arr) {
  const z = { n: 0 };
  const p = new Proxy(arr, {
    get(t, k, r) {
      if (k === Symbol.iterator || METHODEN.has(k)) z.n += 1;
      return Reflect.get(t, k, r);
    },
  });
  return [p, z];
}

const INVENTAR = [
  { id: "inv-kegel", name: "Leitkegel", einheit: "Stück", bestand: 40 },
  { id: "inv-bake", name: "Leitbake", einheit: "Stück", bestand: 20 },
  { id: "inv-atws", name: "ATWS-Anlage", kategorie: "atws", einheit: "Stück", bestand: 4 },
];
const BEWEGUNGEN = [
  { id: "b1", artikelId: "inv-kegel", typ: "ausgabe", menge: 6, baustelle: "Baustelle A", empfaenger: "MA Eins", ts: "2026-10-05T07:00:00.000Z" },
  { id: "b2", artikelId: "inv-kegel", typ: "rueckgabe", menge: 2, baustelle: "Baustelle A", ts: "2026-10-06T07:00:00.000Z" },
  { id: "b3", artikelId: "inv-bake", typ: "ausgabe", menge: 3, baustelle: "Baustelle B", uebergabeArt: "depot", ts: "2026-10-06T08:00:00.000Z" },
  { id: "b4", artikelId: "inv-atws", typ: "ausgabe", menge: 1, baustelle: "Baustelle B", ts: "2026-10-07T08:00:00.000Z" },
];
const RUECKGABEN = [{ id: "r1", artikelId: "inv-kegel", baustelle: "Baustelle A", menge: 1, status: "offen", createdAt: "2026-10-08T07:00:00.000Z" }];

const tag = (d) => ({ uhrzeit: "07:00", kunde: "K", status: d === 3 ? "storniert" : "" });
/** Eine Woche, zwei Kästen (A, B), `n` Materialzeilen je Kasten. */
function wochen(n, { gemischt = false } = {}) {
  const namen = ["Leitkegel", "Leitbake", "ATWS-Anlage", "Unbekanntes Teil", "leitkegel "];
  const kasten = (titel, versatz) => ({
    titles: Array.from({ length: 7 }, (_, d) => (d < 5 ? titel : "")),
    days: Array.from({ length: 7 }, (_, d) => (d < 5 ? tag(d) : {})),
    mat: Array.from({ length: n }, (_, i) => ({
      name: gemischt ? namen[(i + versatz) % namen.length] : "Leitkegel",
      artikelId: gemischt && i % 4 === 1 ? "inv-bake" : "",
      menge: String(1 + (i % 3)), tag: i % 5, einheit: "Stück",
      ...(gemischt && i % 5 === 2 ? { boxen: 2 } : {}),
    })),
  });
  return [
    { tag: "KW41", monday: "05.10.2026", blocks: [kasten("Baustelle A", 0), kasten("Baustelle B", 2)] },
    { tag: "KW42", monday: "12.10.2026", blocks: [kasten("Baustelle A", 1)] },
  ];
}

describe("K4-PERF-MATERIAL — Durchläufe der Material-Kette", () => {
  it("① materialVerlauf: die Bewegungen werden je (Artikel, Baustelle) gelesen, nicht je Planzeile", () => {
    const durchlaeufe = (n) => {
      const [bew, z] = zaehlend(BEWEGUNGEN);
      materialVerlauf(wochen(n), { inventar: INVENTAR, bewegungen: bew, rueckgaben: RUECKGABEN });
      return z.n;
    };
    const fuenf = durchlaeufe(5), vierzig = durchlaeufe(40);
    expect(fuenf).toBeGreaterThan(0);
    expect(vierzig).toBe(fuenf);
  });

  it("① … und jede Zeile trägt dasselbe Urteil wie materialPlanStatus allein", () => {
    const weeks = wochen(12, { gemischt: true });
    const zeilen = materialVerlauf(weeks, { inventar: INVENTAR, bewegungen: BEWEGUNGEN, rueckgaben: RUECKGABEN });
    expect(zeilen.length).toBe(36);
    for (const v of zeilen) {
      const m = weeks[v.wi].blocks[v.bi].mat[v.mi];
      const a = materialPlanStatus(m, v.baustelle, INVENTAR, BEWEGUNGEN, RUECKGABEN);
      expect([v.statusAutomatisch, v.artikelId, v.standort]).toEqual([a.status, m.artikelId || a.artikelId || null, m.standort || a.standort]);
    }
  });

  it("② lagerPositionen: `ende` je Baustelle, das Inventar je Name — nicht je Zeile", () => {
    const lauf = (n) => {
      const weeks = wochen(n, { gemischt: true });
      const [inv, z] = zaehlend(INVENTAR);
      let ende = 0;
      const pos = lagerPositionen(materialVerlauf(weeks), inv, {
        weeks, now: new Date("2026-10-01T00:00:00Z"), ohneAusgang: keinMaterialAusgang, mengeZahl,
        ende: (bs) => { ende += 1; return baustelleEnde(weeks, bs); },
      });
      return { ende, inventar: z.n, pos };
    };
    const a = lauf(20), b = lauf(80);   // Namen ×5, Ids ×4 : ab 20 Zeilen dieselben Schlüssel
    expect(b.ende).toBeLessThanOrEqual(2);
    expect(b.inventar).toBe(a.inventar);
    expect(b.pos.length).toBeGreaterThan(0);
  });

  it("③ materialDokumentVerlauf nimmt den gereichten Plan-Verlauf und rechnet ihn nicht neu — gleiches Ergebnis", () => {
    const weeks = wochen(12, { gemischt: true });
    const opt = { inventar: INVENTAR, bewegungen: BEWEGUNGEN, rueckgaben: RUECKGABEN, audit: [] };
    const plan = materialVerlauf(weeks, opt);
    const [bew, z] = zaehlend(BEWEGUNGEN);
    const mitPlan = materialDokumentVerlauf(weeks, { ...opt, bewegungen: bew, plan });
    expect(z.n).toBeLessThanOrEqual(1);   // nur die QR-Zeilen selbst
    expect(mitPlan).toEqual(materialDokumentVerlauf(weeks, opt));
  });

  it("③ der Material-Schirm reicht `plan:planVerlauf` an materialDokumentVerlauf", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const i = app.indexOf("const verlauf=useMemo(()=>materialDokumentVerlauf(data.weeks,");
    expect(i).toBeGreaterThan(0);
    const zeile = app.slice(i, app.indexOf("\n", app.indexOf("\n", i) + 1));
    expect(zeile).toContain("plan:planVerlauf");
    expect(zeile).toMatch(/\[[^\]]*planVerlauf[^\]]*\]\);/);
  });
});
