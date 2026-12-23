// NUIT 21.11.2026 · M8.material — LE « STAND » DU VERBANDBUCH EST LE JOUR DE BERLIN.
// `jetzt.toISOString().slice(0, 10)` rend le jour UTC : entre 00:00 et 01:00 (02:00 l'été)
// à Berlin, le PDF portait la VEILLE dans « Stand » et dans son nom de fichier.
import { describe, it, expect, vi } from "vitest";
import { verbandbuchPdf } from "../verbandbuchPdf.js";

const stand = (dok) => dok.meta.find((m) => m[0] === "Stand")[1];

describe("Verbandbuch-PDF · le jour imprimé est celui de Berlin", () => {
  it("00:30 à Berlin le 21.11 (23:30Z le 20.11) : Stand et nom de fichier disent le 21", async () => {
    const dok = await verbandbuchPdf([], { erzeuge: vi.fn(async () => true), jetzt: new Date("2026-11-20T23:30:00Z") });
    expect(stand(dok)).toBe("21.11.2026");   // A6 23.12 : le jour de Berlin, écrit à l'allemande
    expect(dok.dateiname).toBe("Verbandbuch_2026-11-21.pdf");
  });
  it("01:30 à Berlin en été (23:30Z la veille) : le jour de Berlin aussi", async () => {
    const dok = await verbandbuchPdf([], { erzeuge: vi.fn(async () => true), jetzt: new Date("2026-07-14T23:30:00Z") });
    expect(dok.dateiname).toBe("Verbandbuch_2026-07-15.pdf");
  });
  it("en journée, rien ne change", async () => {
    const dok = await verbandbuchPdf([], { erzeuge: vi.fn(async () => true), jetzt: new Date("2026-11-12T08:00:00Z") });
    expect(dok.dateiname).toBe("Verbandbuch_2026-11-12.pdf");
  });
});
