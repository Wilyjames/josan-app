// A4 · 23.12.2026 — ressourcen:platz_1223, deuxième lot : Unterkunft. Le compte d'une ligne fermée est entier, jamais celui d'une liste coupée à huit.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
const S = vi.hoisted(() => ({ an: true }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => k === "ressourcen:platz_1223" && S.an }));
vi.mock("../../../lib/leseFehlerHook.js", () => ({ useLeseFehler: () => null }));
vi.mock("../../unterkunft/ukBedarf.js", async (o) => ({ ...(await o()), neueAnfragen: () => Array.from({ length: 11 }, (_, i) => ({ id: `m${i}`, name: `Übung ${i}`, baustelle: "Musterstadt Gbf", ort: "", kw: "2026-52", kwLabel: "KW 52 · x", status: "offen", tageText: "Mo", zeiten: [] })) }));
import { NeueAnfragen } from "../../unterkunft/components/UnterkunftBedarf.jsx";
const html = () => { vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) }); return r(h(NeueAnfragen, {})); };
afterEach(() => { vi.unstubAllGlobals(); S.an = true; });

describe("Unterkunft, « Eingeplant, noch ohne Unterkunft »", () => {
  it("AN : une ligne par Baustelle, avec toutes ses personnes", () => {
    expect(html()).toMatch(/<summary><b>Musterstadt Gbf<\/b><span>11 Personen<\/span><\/summary>/); expect(html().match(/class="ukb-anfrage"/g)).toHaveLength(11);
  });
  it("AUS : la liste d'avant, huit lignes, aucun pli", () => { S.an = false; expect(html()).not.toContain("<details"); expect(html().match(/class="ukb-anfrage"/g)).toHaveLength(8); });
});
