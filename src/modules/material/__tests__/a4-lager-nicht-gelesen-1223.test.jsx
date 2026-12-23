// A4 (23.12.2026) : fällt die Lesung des Lagers, kommt nur der Grundkatalog — das ist kein gelesenes, leeres Lager.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

let gefallen = null;
vi.mock("../../../lib/leseFehlerHook.js", () => ({ useLeseFehler: () => gefallen, quelleNeuLaden: async () => {} }));
const { materialPlanStatus, materialEngpass } = await import("../logic.js");
const { useMaterial } = await import("../hooks.js");
const { NeueAnfragen, default: UnterkunftBedarf } = await import("../../unterkunft/components/UnterkunftBedarf.jsx");
const UnterkunftZwilling = (await import("../../zwillingRegler/verhalten/UnterkunftZwilling.jsx")).default;

function lesen(data) {
  const client = new QueryClient(); if (data !== undefined) client.setQueryData(["material", "inventar"], data);
  let mat; const Probe = () => { mat = useMaterial(); return null; };
  renderToStaticMarkup(h(QueryClientProvider, { client }, h(Probe))); return mat;
}
const KATALOG = { inventar: [{ id: "k", name: "Katalog", bestand: 0 }], ohneStand: true };
beforeEach(() => { gefallen = null; });

describe("Lager und Unterkunft : Lesung gefallen ≠ leer", () => {
  it("nur der Katalog NACH einem Lesefehler : nicht gelesen, Fehler, kein « nichts fehlt »", () => {
    gefallen = { key: "state:material" };
    expect(lesen(KATALOG)).toMatchObject({ gelesen: false, fehler: true, nichtErhalten: null });
    const { inventar } = lesen(KATALOG);
    expect(materialPlanStatus({ name: "Unbekannt" }, "A", inventar).status).toBe("nicht gelesen");
    const plan = [{ monday: "2026-12-21", blocks: [{ titles: ["A"], mat: [{ name: "Unbekannt", menge: 2, tag: 4 }] }] }];
    const now = new Date("2026-12-23T10:00:00");
    expect(materialEngpass(inventar, [], plan, { now })).toEqual([]);
    expect(materialEngpass([...inventar], [], plan, { now })).toHaveLength(1);
  });
  it("ein wirklich leeres Lager (kein Fehler) bleibt gelesen", () => {
    expect(lesen(KATALOG)).toMatchObject({ gelesen: true, fehler: false, nichtErhalten: [] });
  });
  it("der zuletzt bekannte Stand bleibt sichtbar, auch wenn die neue Lesung fällt", () => {
    gefallen = { key: "state:material" };
    expect(lesen({ ...KATALOG, ohneStand: false })).toMatchObject({ gelesen: true, fehler: false });
  });
  it("Unterkunft : ohne gelesene Häuser weder Anfragen-Zahl noch Zwilling-Urteil", () => {
    const uk = () => renderToStaticMarkup(h("div", null, h(NeueAnfragen, {}), h(UnterkunftBedarf, {}), h(UnterkunftZwilling, { an: true, unterkuenfte: [], weeks: [], heute: "2026-12-23" })));
    expect(uk()).toContain("Eingeplant, noch ohne Unterkunft");
    gefallen = { key: "state:unterkunft" };
    expect(uk()).toBe("<div></div>");
  });
});
