// Bank K4-GPT-PERF-D2 (#43 6517876057 Punkt 5) : DIE UMGEHER DES LISTEN-LESERS.
//
// Befund 33-egress M (Audit 30.10) : `useLnManagement` (ln/hooks.js) und das
// Formular « Abrechnung » der Zeiterfassung lasen `["dokumente"]` über
// `dokumentAblage.liste()` und nicht über `listenLeser.js` — unter
// `read_from["kvs:dokumente"] = tables` holten sie weiter die GANZE Zeile.
// Dazu (22-datencenter H1) die Quelle `state:dokumente` des Datencenters und
// (Echo-Wurzel `["erfahrung"]`) die Erfahrungs-Quellen mit LN.
//
// Regel je Leser :
//   · kv / dual → wie heute : die Zeile (Schlüssel ["dokumente"] bzw. sGet) ;
//   · tables    → die Köpfe (Tür `dokumente_koepfe_stand_lesen`, geteilter
//                 Schlüssel ["dokumente","koepfe"]), NIE die Zeile.
// Gezählt wird, wer die Zeile liest (`dokumentAblage.liste()` und
// `sGet("state:dokumente")`) und wer die Köpfe liest.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";

const h = vi.hoisted(() => ({ modus: "kv", erfasst: [], katalog: [], koepfe: [], zaehler: { katalog: 0, koepfe: 0, sGetZeile: 0 } }));

vi.mock("@tanstack/react-query", async (orig) => {
  const m = await orig();
  const leer = { data: undefined, isFetching: false, isLoading: true, isSuccess: false, isError: false, error: null, refetch: () => {} };
  return {
    ...m,
    useQuery: (o) => { h.erfasst.push(o); return leer; },
    useQueries: ({ queries = [] } = {}) => queries.map((o) => { h.erfasst.push(o); return leer; }),
    useQueryClient: () => ({ invalidateQueries() {}, setQueryData() {}, getQueryData() {}, refetchQueries() {} }),
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => {
  const m = await orig();
  return { ...m, modusFuer: (d) => (d === "kvs:dokumente" ? h.modus : m.modusFuer(d)) };
});
vi.mock("../../lib/dokument/koepfe.js", async (orig) => {
  const m = await orig();
  return { ...m, dokumenteKoepfe: async () => { h.zaehler.koepfe += 1; return h.koepfe; } };
});
vi.mock("../../lib/storage.js", async (orig) => {
  const m = await orig();
  return { ...m, sGet: async (k, d) => { if (k === "state:dokumente") { h.zaehler.sGetZeile += 1; return h.katalog; } return d === undefined ? null : d; } };
});

const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { dokumentKopf } = await import("../../lib/dokument/koepfe.js");
const { normDokument } = await import("../../lib/dokument/objekt.js");
dokumentAblage.liste = async () => { h.zaehler.katalog += 1; return h.katalog; };

const { useLnManagement } = await import("../../modules/ln/hooks.js");
const { datencenterRepository } = await import("../../modules/datencenter/repository.js");
const { erfahrungsQuellenLesen } = await import("../../lib/erfahrung/lesen.js");

const fiche = (i) => normDokument({
  id: `dok-${i}`, wurzel: `dok-${i}`, version: 1, vorlage: "LNW-INFRAGO", zustand: i % 2 ? "gesendet" : "entwurf",
  akte: `AKTE-${i % 5}`, baustelle: `40|${i % 3}`, sids: [`s-${i}`],
  zeitraum: { von: "2026-09-28", bis: "2026-10-04" },
  ausgabe: i % 2 ? { dateiId: `f-${i}`, name: `LN ${i}.pdf`, am: "2026-10-01T10:00:00Z", von: "lnb" } : undefined,
  felder: { anr: { wert: `A-${i}` }, lnNr: { wert: `LN-${i}` }, baustelle: { wert: "Muster" }, bemerkung: { wert: "x".repeat(300) } },
  tabellen: { zeilen: Array.from({ length: 20 }, (_, t) => ({ tag: t, menge: 130, text: "Gleisbau ".repeat(6) })) },
  zuErgaenzen: [{ feld: "lnNr", label: "LN-Nummer", pflicht: true }],
});
h.katalog = Array.from({ length: 40 }, (_, i) => fiche(i));
h.koepfe = h.katalog.map((d) => normDokument(dokumentKopf(d)));

beforeEach(() => { h.zaehler.katalog = 0; h.zaehler.koepfe = 0; h.zaehler.sGetZeile = 0; });
const zeileGelesen = () => h.zaehler.katalog + h.zaehler.sGetZeile;

// ---------------------------------------------------------------- LN-Management
const istDok = (o) => o && Array.isArray(o.queryKey) && o.queryKey[0] === "dokumente";
function LnM() { useLnManagement({ weeks: [], stammdaten: { mitarbeiter: [] } }, null, 0, {}); return null; }
function lnAbfragen() {
  h.erfasst = [];
  try { renderToStaticMarkup(createElement(LnM)); } catch { /* le rendu peut s'arrêter plus loin : la requête est déjà posée */ }
  return h.erfasst.filter(istDok);
}

describe("D2 · useLnManagement (ln/hooks.js) über den Listen-Leser", () => {
  for (const modus of ["kv", "dual"]) {
    it(`${modus} : wie heute — Schlüssel ["dokumente"], die ganze Zeile`, async () => {
      h.modus = modus;
      const q = lnAbfragen();
      expect(q.map((o) => o.queryKey)).toEqual([["dokumente"]]);
      expect(await q[0].queryFn()).toBe(h.katalog);
      expect(h.zaehler.katalog).toBe(1);
      expect(h.zaehler.koepfe).toBe(0);
    });
  }
  it("tables : die Köpfe (geteilter Schlüssel mit dem Menü), nie die Zeile", async () => {
    h.modus = "tables";
    const q = lnAbfragen();
    expect(q.map((o) => o.queryKey)).toEqual([["dokumente", "koepfe"]]);
    expect(await q[0].queryFn()).toBe(h.koepfe);
    expect(zeileGelesen(), "keine Lesung von state:dokumente").toBe(0);
  });
});

// ---------------------------------------------------------------- Zeiterfassung (Formular « Abrechnung »)
describe("D2 · Zeiterfassung, Beleg-Auswahl über den Listen-Leser", () => {
  const quelle = fs.readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
  const zelle = quelle.slice(quelle.indexOf("function AbrechnungZelle("));
  it("die Abfrage der Belege ist dokumenteListeAbfrage() (kv : Zeile, tables : Köpfe), erst beim Öffnen", () => {
    expect(zelle).toMatch(/useQuery\(\{\s*\.\.\.dokumenteListeAbfrage\(\),\s*enabled:\s*!!offen\s*\}\)/);
  });
  it("keine eigene Lesung der Zeile mehr in der Datei", () => {
    expect(quelle).not.toMatch(/dokumentAblage\.liste\(\)/);
    expect(quelle).not.toMatch(/queryKey:\s*\["dokumente"\]/);
  });
  it("belegOptionen liest nur Kopf-Felder : Köpfe und Zeile geben dieselbe Auswahl", async () => {
    const { belegOptionen } = await import("../../modules/zeitbefund/abrechnung.js");
    expect(belegOptionen(h.koepfe, { baustelle: "40|1" })).toEqual(belegOptionen(h.katalog, { baustelle: "40|1" }));
  });
});

// ---------------------------------------------------------------- Datencenter (Quelle state:dokumente)
describe("D2 · Datencenter, Quelle state:dokumente", () => {
  const lesen = () => datencenterRepository.quellen({ nur: ["state:dokumente"] });
  for (const modus of ["kv", "dual"]) {
    it(`${modus} : wie heute — sGet("state:dokumente"), die Zeile`, async () => {
      h.modus = modus;
      const q = await lesen();
      expect(h.zaehler.sGetZeile).toBe(1);
      expect(h.zaehler.koepfe).toBe(0);
      expect(q.ausgangsdokumente).toEqual(h.katalog);
    });
  }
  it("tables : die Köpfe, nie die Zeile ; die Pièces des Centers bleiben dieselben", async () => {
    h.modus = "tables";
    const q = await lesen();
    expect(zeileGelesen(), "keine Lesung von state:dokumente").toBe(0);
    expect(h.zaehler.koepfe).toBe(1);
    expect(q.ausgangsdokumente).toEqual(h.koepfe);
    const { sammleDokumente } = await import("../../modules/datencenter/logic.js");
    const a = sammleDokumente({ ausgangsdokumente: h.katalog });
    const b = sammleDokumente({ ausgangsdokumente: h.koepfe });
    expect(b).toEqual(a);
    expect(a.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------- Erfahrung (Echo-Wurzel ["erfahrung"])
describe("D2 · Erfahrungs-Quellen mit LN", () => {
  for (const modus of ["kv", "dual"]) {
    it(`${modus} : wie heute — dokumentAblage.liste()`, async () => {
      h.modus = modus;
      const q = await erfahrungsQuellenLesen({ mitLn: true });
      expect(h.zaehler.katalog).toBe(1);
      expect(q.dokumente).toBe(h.katalog);
    });
  }
  it("tables : die Köpfe, nie die Zeile", async () => {
    h.modus = "tables";
    const q = await erfahrungsQuellenLesen({ mitLn: true });
    expect(zeileGelesen()).toBe(0);
    expect(q.dokumente).toBe(h.koepfe);
  });
});
