// A3-PERSONAL (23.12.2026) — trois restes : la corbeille d'une pièce médicale sans droit d'écrire, le repli PSA aux noms
// des profils de l'écran, la phrase du Verbandbuch égale aux droits de la production.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setRechteZeilen, ROLLE_ZU_DROLE } from "../../../lib/rechteSpeicher.js";

const STAND = vi.hoisted(() => ({ wache: null }));
vi.mock("../components/schreibWache.js", async (echt) => ({ ...(await echt()), useSchreibWache: () => STAND.wache }));
const VW = { laedt: false, medizinischZugriffe: [],
  dokumentTypen: [{ id: "T1", name: "Vorsorge Probe", kategorie: "medizinisch", aktiv: true }],
  maDokumente: [{ id: "D1", mitarbeiterId: "M1", typId: "T1", ausgestelltAm: "2026-01-01", ablaufAm: "2027-06-01" }] };
const { MedizinischTab } = await import("../components/VerwaltungBereich.jsx");
const { psaAusgabeSchreibrecht } = await import("../psaAusgabe.js");

afterEach(() => { STAND.wache = null; setRechteZeilen([]); });
const bild = () => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(MedizinischTab, { vw: VW, mitarbeiter: [{ id: "M1", name: "Probe Person" }], toast: () => {}, akteur: "x" })));
const produktion = (recht) => JSON.parse(readFileSync(new URL("../../../../supabase/baseline/rollenrechte-produktion.json", import.meta.url), "utf8"))
  .zeilen.filter((z) => z[1] === recht).map((z) => ROLLE_ZU_DROLE[z[0]]).sort();

describe("A3 · trois restes du 23.12.", () => {
  it("pièce médicale : la corbeille suit la même garde que « Speichern »", () => {
    const darf = bild(); expect(darf).toContain('data-dokument="D1"'); expect(darf).toContain('title="Dokument löschen"');
    STAND.wache = "kein Schreibrecht";
    const nur = bild(); expect(nur).toContain('data-dokument="D1"'); expect(nur).not.toContain('title="Dokument löschen"');
    expect(nur).toContain("verwaltung-medizinisch-oeffnen");
  });
  it("PSA : sans table lue, le repli est exactement la production, avec les noms de l'écran", () => {
    setRechteZeilen([]);
    expect(Object.values(ROLLE_ZU_DROLE).filter((d) => psaAusgabeSchreibrecht(d)).sort()).toEqual(produktion("psa.write"));
  });
  it("Verbandbuch : la phrase nomme les quatre profils qui le lisent", () => {
    expect(produktion("lesen.verbandbuch")).toEqual(["chefin", "lohn", "master", "verwaltung"]);
    const q = readFileSync(new URL("../../arbeitsunfall/components/Verbandbuch.jsx", import.meta.url), "utf8");
    expect(q).toContain("Nur Verwaltung, Lohn, Geschäftsführung und Administration sehen diese Liste.");
  });
});
