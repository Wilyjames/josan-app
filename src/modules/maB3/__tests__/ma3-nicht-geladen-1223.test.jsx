// 23.12.2026 · MA-3 — eine gefallene Lesung ist nicht « 0 », « 0,00 € » oder « kein Material bei dir ».
import { describe, it, expect, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import TankMa from "../TankMa.jsx";
import MaterialMa from "../MaterialMa.jsx";
import { lohnStand, verfNichtGeladen, NICHT_GELADEN } from "../../ma-design/nichtGeladenStand.js";
import { leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from "../../../lib/leseFehler.js";

const ME = { id: "ma-erika", name: "Erika Muster" };
const html = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const tank = (anfragen = []) => { queryClient.setQueryData(["kraftstoff", "uebersicht", ME.id], { anfragen, bewegungen: [], saldo: 0, chats: [], lohnabzuege: [] }); return html(<TankMa me={ME} name={ME.name} sd={{}} toast={() => {}} />); };
const material = () => { queryClient.setQueryData(["material", "inventar"], { inventar: [{ id: "a", name: "Lampe" }], bewegungen: [], rueckgaben: [] }); return html(<MaterialMa maId={ME.id} maName={ME.name} weeks={[]} toast={() => {}} />); };
const gefallen = (k) => leseFehlerMelden(k, new Error("statement timeout"));
afterEach(() => { _leseFehlerVergessen(); queryClient.clear(); vi.restoreAllMocks(); });

describe("Tank", () => {
  it("gelesen und leer : 0 bleibt 0", () => {
    const h = tank(); expect(h).toContain("0,00"); expect(h).not.toContain(NICHT_GELADEN.tank);
  });
  it("nicht gelesen : kein Betrag, kein « 0 », der Satz und « Erneut laden » ; gelesen, ist er weg", () => {
    gefallen("state:fuelreq");
    const h = tank(); expect(h).toContain(NICHT_GELADEN.tank); expect(h).toContain("Erneut laden");
    expect(h).not.toContain("0,00"); expect(h).not.toContain("Kein offener Betrag"); expect(h).not.toContain("noch keine Buchung");
    leseFehlerFrei("state:fuelreq"); expect(tank()).not.toContain(NICHT_GELADEN.tank);
  });
  it("der letzte Stand ist noch da : er wird weiter gezeigt", () => {
    gefallen("state:fuelreq");
    const h = tank([{ id: "x", maId: ME.id, status: "eingereicht", createdAt: "2026-12-20T10:00:00Z" }]);
    expect(h).not.toContain(NICHT_GELADEN.tank);
  });
});

describe("Material", () => {
  it("gelesen und leer", () => { const h = material(); expect(h).toContain("Gerade ist kein Material bei dir."); expect(h).not.toContain(NICHT_GELADEN.material); });
  it("nicht gelesen : nie « kein Material bei dir » (der Katalog allein zählt nicht als gelesen)", () => {
    gefallen("state:material");
    const h = material(); expect(h).toContain("Dein Material konnte gerade nicht geladen werden."); expect(h).not.toContain("Gerade ist kein Material"); expect(h).not.toContain("Noch bei mir (0)");
  });
});

describe("Profil", () => {
  it("Verfügbarkeit : nicht gelesen → nicht antippbar ; mit eigenem Stand → wie immer", () => {
    expect(verfNichtGeladen({}, ME.id)).toBe(false);
    gefallen("state:verf");
    expect(verfNichtGeladen({}, ME.id)).toBe(true);
    expect(verfNichtGeladen({ [ME.id]: { "2026-12-24": "nein" } }, ME.id)).toBe(false);
  });
  it("Lohnabrechnungen : eine gelesene leere Liste ist leer ; ohne Server zählt der Speicher", () => {
    expect(lohnStand([], 0)).toBe("da"); expect(lohnStand(null, 2)).toBe("da"); expect(lohnStand(null, 0)).toBe("da");
  });
});
