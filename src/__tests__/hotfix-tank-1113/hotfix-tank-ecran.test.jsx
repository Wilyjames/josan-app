// ============================================================
//  HOTFIX TANK (13.11.2026, M4.hotfix-tank) — L'ÉCRAN de l'assistant KraftstoffAnfrage (rendu serveur, hooks doublés).
//  (B) sous EIN, la Schicht qui a une demande offen ou genehmigt du MA est grisée, avec la pastille ROUGE et le motif
//      allemand en title ; AUS : la pastille orange d'aujourd'hui, rien de grisé.
//  (C) `korrektur` : l'assistant s'ouvre à l'étape ② avec la demande d'origine (adresses), sans toucher au brouillon.
//  La feuille Tank du MA : le bouton « Anfrage korrigieren » n'existe que sous EIN et pour une demande offen.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const SCHICHT = { schichtId: "w46-mo-1", datum: new Date("2026-11-09T00:00:00"), tag: 0, baustelle: "BS-021 Hafenblock", uhrzeit: "07:00", funktion: "SI", bestaetigt: true, weekTag: "w46", block: 0, tp: "" };
const ANDERE = { ...SCHICHT, schichtId: "w46-di-1", datum: new Date("2026-11-10T00:00:00"), tag: 1, baustelle: "BS-030 Nordkai" };
let KF = { anfragen: [] };
vi.mock("../../modules/kraftstoff/hooks.js", () => ({
  useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [] }),
  useMeineSchichten: () => ({ schichten: [SCHICHT, ANDERE], laedt: false }), VERBRAUCH_REGELN_QK: ["kraftstoff", "regeln"],
}));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useVerbrauchEinstellungen: () => ({}) }));
const { default: KraftstoffAnfrage } = await import("../../modules/kraftstoff/components/KraftstoffAnfrage.jsx");
const { SCHICHT_BELEGT_TEXT } = await import("../../modules/kraftstoff/anfrageKorrektur.js");

const ME = { id: "m-1", name: "Anna Muster" };
const OFFEN = { id: "ka-1", maId: "m-1", name: "Anna Muster", status: "eingereicht", schichtId: "w46-mo-1", besonderheit: false,
  startAdresse: "Hauptstraße 1, 30159 Hannover", zielAdresse: "Am Kai 4, 20457 Hamburg", betragVorschlag: 31.2, hinRueck: true, umwege: [] };
const html = (props = {}) => renderToStaticMarkup(
  <QueryClientProvider client={new QueryClient()}><KraftstoffAnfrage me={ME} name="Anna Muster" sd={{}} {...props} /></QueryClientProvider>);
const schalter = (w) => _readFromFuerBank(w == null ? {} : { "kraftstoff:anfrage_korrektur": w });
afterEach(() => { _readFromFuerBank(null); KF = { anfragen: [] }; try { localStorage.clear(); } catch { /* ok */ } });

describe("HOTFIX TANK · écran de l'assistant", () => {
  it("(B) AUS : la Schicht demandée garde la pastille orange, rien de grisé (aujourd'hui)", () => {
    schalter(null); KF = { anfragen: [OFFEN] };
    const h = html();
    expect(h).toContain('data-anker="kraftstoff.schicht-schon-angefragt"');
    expect(h).not.toContain("kraftstoff.schicht-gesperrt");
    expect(h).not.toContain('aria-disabled="true"');
  });

  it("(B) EIN : offen → grisée, pastille ROUGE, motif allemand ; l'autre Schicht reste libre", () => {
    schalter("ein"); KF = { anfragen: [OFFEN] };
    const h = html();
    expect(h).toContain('data-anker="kraftstoff.schicht-gesperrt"');
    expect(h).not.toContain('data-anker="kraftstoff.schicht-schon-angefragt"');
    expect(h).toContain(SCHICHT_BELEGT_TEXT);
    expect((h.match(/aria-disabled="true"/g) || []).length).toBe(1);
  });

  it("(A) EIN : la demande refusée ne bloque pas la Schicht", () => {
    schalter("ein"); KF = { anfragen: [{ ...OFFEN, status: "abgelehnt", ablehnungsgrund: "km zu hoch", bearbeiter: "KM" }] };
    const h = html();
    expect(h).not.toContain("kraftstoff.schicht-gesperrt");
    expect(h).not.toContain('aria-disabled="true"');
  });

  it("(C) `korrektur` : l'étape ② s'ouvre avec les adresses de la demande", () => {
    schalter("ein"); KF = { anfragen: [OFFEN] };
    const h = html({ korrektur: OFFEN });
    expect(h).toContain('value="Hauptstraße 1, 30159 Hannover"');
    expect(h).toMatch(/class="kfs-dot on"[^>]*><i>2<\/i>/);
    expect(h).not.toContain("kraftstoff.schicht-gesperrt");
  });
});

describe("HOTFIX TANK · style : un bouton fermé de l'assistant palette en a l'air", () => {
  const CSS = readFileSync(fileURLToPath(new URL("../../modules/maB3/ma-b3.css", import.meta.url)), "utf8");
  it(".maapp .mxb3-nk .btn-prim:disabled existe, APRÈS la règle de base (même spécificité), avec opacité et curseur", () => {
    const basis = CSS.indexOf(".maapp .mxb3-nk .btn-prim{");
    const zu = CSS.indexOf(".maapp .mxb3-nk .btn-prim:disabled{");
    expect(basis).toBeGreaterThan(-1);
    expect(zu).toBeGreaterThan(basis);
    const regel = CSS.slice(zu, CSS.indexOf("}", zu));
    expect(regel).toMatch(/opacity:\.6/);
    expect(regel).toMatch(/cursor:not-allowed/);
  });
});

describe("HOTFIX TANK · feuille Tank du MA (source)", () => {
  const TANK = readFileSync(fileURLToPath(new URL("../../modules/maB3/TankMa.jsx", import.meta.url)), "utf8");
  it("le bouton « Anfrage korrigieren » est gardé par l'interrupteur ET par « offen »", () => {
    expect(TANK).toMatch(/const korr = !nurLesen && korrekturAn\(\);/);
    expect(TANK).toMatch(/blatt\.art === "det" && korr && korrigierbar\([\s\S]{0,300}data-a="tkAnfrageKorrigieren"/);
    expect(TANK).toMatch(/blatt\.art === "korr" && korr && korrigierbar\(/);
  });
});
