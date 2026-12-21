// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026) · C14 — une perte « verschuldet » va à la Verwaltung, avec son coût.
//   ① AUS (material:verlust_verschuldet_1130 absent) : ni case dans la feuille, ni cloche
//   ② AN : la case n'apparaît qu'avec un porteur ; cochée, UNE cloche dispo:verwaltung (wichtig), prix × quantité
//      en euros, le porteur, le motif ; id fixe par perte
//   ③ jamais de Lohnabzug : la cloche le dit, et le module n'importe ni la paie ni une retenue
//   ④ une cloche qui échoue ne défait pas la perte (false, rien ne lève) ; sans prix : « Wert unbekannt »
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const V = await import("../../modules/material/verlustVerschuldet.js");

const ARTIKEL = { id: "a-1", name: "Warnleuchte", einheit: "Stück", preis: "24,50", bestand: 10 };
const DATEN = {
  inventar: [ARTIKEL], verbrauch: [], verlusteNachtraeglich: [],
  bewegungen: [{ id: "b-1", artikelId: "a-1", typ: "ausgabe", menge: 3, baustelle: "BS-Probe", empfaenger: "Ma Probe", empfaengerId: "m-1", ts: "2026-11-20T08:00:00.000Z" }],
};
afterEach(() => { _readFromFuerBank({}); vi.restoreAllMocks(); });

async function blatt(an) {
  _readFromFuerBank(an ? { "material:verlust_verschuldet_1130": "an", "material:verlust_nachtraeglich": "an" } : { "material:verlust_nachtraeglich": "an" });
  const { VerlustBlatt } = await import("../../modules/material/components/VerlustMelden.jsx");
  return renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}>
    <VerlustBlatt daten={DATEN} akteur={{ name: "Lager", drole: "material" }} vorgabe={{ artikelId: "a-1", baustelle: "BS-Probe", menge: 2 }} onClose={() => {}} />
  </QueryClientProvider>);
}

describe("C14 · Verlust verschuldet → Verwaltung", () => {
  it("① AUS : ni case ni cloche", async () => {
    const h = await blatt(false);
    expect(h).toContain("material-verlust-senden");
    expect(h).not.toContain("material-verlust-verschuldet");
    const glocke = { sende: vi.fn() };
    expect(await V.verlustVerschuldetMelden({ verschuldet: true, ref: "v-1", artikel: ARTIKEL, menge: 2, traeger: "Ma Probe", glocke })).toBe(false);
    expect(glocke.sende).not.toHaveBeenCalled();
  });

  it("② AN : la case (avec porteur), puis UNE cloche à la Verwaltung avec le coût", async () => {
    const h = await blatt(true);
    expect(h).toContain('data-anker="material-verlust-verschuldet"');
    const glocke = { sende: vi.fn(async () => {}) };
    expect(await V.verlustVerschuldetMelden({ an: true, verschuldet: false, ref: "v-1", artikel: ARTIKEL, menge: 2, traeger: "Ma Probe", glocke })).toBe(false);   // non cochée
    expect(await V.verlustVerschuldetMelden({ an: true, verschuldet: true, ref: "v-1", artikel: ARTIKEL, menge: 2, traeger: "", glocke })).toBe(false);   // sans porteur
    expect(await V.verlustVerschuldetMelden({ an: true, verschuldet: true, ref: "v-1", artikel: ARTIKEL, menge: "2", baustelle: "BS-Probe",
      traeger: "Ma Probe", grund: "auf der Baustelle liegen gelassen", gemeldetVon: "Lager", glocke })).toBe(true);
    expect(glocke.sende).toHaveBeenCalledTimes(1);
    const n = glocke.sende.mock.calls[0][0];
    expect(n).toMatchObject({ id: "mat-verlust-verschuldet:v-1", an: "dispo:verwaltung", typ: "material_verlust_verschuldet", prioritaet: "wichtig" });
    expect(n.text).toContain("Warnleuchte · 2 Stück · BS-Probe · Wert 49,00 € · Träger: Ma Probe · Grund: auf der Baustelle liegen gelassen");
    expect(V.verlustWert(ARTIKEL, "2,5")).toBe(61.25);
  });

  it("③ jamais de Lohnabzug automatique", () => {
    const n = V.verlustVerschuldetMeldung({ ref: "v-2", artikel: ARTIKEL, menge: 1, traeger: "Ma Probe" });
    expect(n.text).toMatch(/kein automatischer Lohnabzug/);
    const src = fs.readFileSync("src/modules/material/verlustVerschuldet.js", "utf8").replace(/\/\/[^\n]*/g, "");
    expect(src).not.toMatch(/from\s+["'][^"']*(lohn|abzug|kraftstoff)[^"']*["']/i);
    expect(src).not.toMatch(/dispo:lohn|lohnabzug\(|abzugBuchen|sSet\(/);
  });

  it("④ une cloche qui échoue ne lève pas ; sans prix : « Wert unbekannt »", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const glocke = { sende: async () => { throw new Error("Netz"); } };
    expect(await V.verlustVerschuldetMelden({ an: true, verschuldet: true, ref: "v-3", artikel: ARTIKEL, menge: 1, traeger: "Ma Probe", glocke })).toBe(false);
    const n = V.verlustVerschuldetMeldung({ ref: "v-4", artikel: { ...ARTIKEL, preis: "" }, menge: 1, traeger: "Ma Probe" });
    expect(n.text).toContain("Wert unbekannt (kein Preis hinterlegt)");
  });
});
