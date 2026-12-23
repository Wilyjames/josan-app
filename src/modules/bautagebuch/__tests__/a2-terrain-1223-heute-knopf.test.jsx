// A2-TERRAIN · 23.12.2026 — lot 6 : le Sakra retrouve « Bautagebuch » sur Heute (perdu à la refonte du 08.11). Données inventées.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const K = { an: true };
vi.mock("../../../data/backendFlag.js", async (o) => { const e = await o(); return { ...e, schalterAn: (k) => (k === "doku:bautagebuch" ? K.an : e.schalterAn(k)) }; });
const S = { wert: null };
vi.mock("../../maHeute/logic.js", async (o) => ({ ...(await o()), heuteSchichten: () => (S.wert ? [S.wert] : []) }));
import { readFileSync } from "node:fs";
import BautagebuchHeute from "../components/BautagebuchHeute.jsx";
import BautagebuchEintrag from "../components/BautagebuchEintrag.jsx";
const schicht = (binSakra) => ({ weekTag: "21.12-27.12.26", block: 0, tag: 2, dd: new Date(2026, 11, 23), von: "07:00", bis: "15:00", baustelle: "Baustelle (erfunden)", funktion: "SA", binSakra, sakra: "Testperson (erfunden)", team: [] });
const huelle = (x) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, x));
const held = (binSakra, x = {}) => { S.wert = binSakra == null ? null : schicht(binSakra); return huelle(h(BautagebuchHeute, { q: { data: {}, me: { id: "p-1" }, ...x }, name: "Testperson (erfunden)", jetzt: new Date(2026, 11, 23, 9, 0) })); };
describe("Heute", () => {
  it("nur der Sakra dieser Schicht sieht den Knopf, nur mit der Klappe an, nie in der Ansicht", () => {
    expect(held(true)).toContain("Bautagebuch"); expect(held(false)).not.toContain("Bautagebuch"); expect(held(true, { nurLesen: true })).not.toContain("Bautagebuch");
    K.an = false; expect(held(true)).not.toContain("Bautagebuch"); K.an = true;
  });
  it("frei : kein Knopf ; die Tür von Heute stellt ihn unter die Karte der Schicht", () => {
    expect(held(null)).toBe("");
    expect(readFileSync(new URL("../../ma-design/MaHeuteTor.jsx", import.meta.url), "utf8")).toMatch(/unterwegs=\{<>\{props\.unterwegs\}<BautagebuchHeute /);
  });
  it("das Blatt : Wetter bricht um, ein Foto in unseren Worten", () => {
    const t = huelle(h(BautagebuchEintrag, { schicht: schicht(true), me: { id: "p-1" } }));
    expect(t).toContain("mx-seg mtz"); expect(t).toContain("Foto hinzufügen"); expect(t).toMatch(/<input id="bt-fotos"[^>]*hidden/);
  });
});
