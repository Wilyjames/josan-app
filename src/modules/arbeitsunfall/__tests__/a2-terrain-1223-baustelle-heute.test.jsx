// A2-TERRAIN · 23.12.2026 — la Baustelle du jour proposée, derrière sa clé. Données inventées.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const K = vi.hoisted(() => ({ an: false }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (d) => (d === "arbeitsunfall:baustelle_heute_1223" ? K.an : o.schalterAn(d)) }; });
vi.mock("../../maHeute/logic.js", async (orig) => ({ ...(await orig()), heuteSchichten: (data) => { if (!data) throw new Error("Plan nicht gelesen"); return data.heute; } }));
import ArbeitsunfallMelden from "../components/ArbeitsunfallMelden.jsx";
const bild = (plan) => renderToStaticMarkup(h(ArbeitsunfallMelden, { plan, jetzt: () => new Date(2026, 11, 23, 9, 0) }));
const plan = { data: { heute: [{ baustelle: "Musterstadt Gbf" }, { baustelle: "Musterstadt Gbf" }, { baustelle: "" }] }, name: "Probe", maId: "p1" };
const anzahl = (t) => (t.match(/arbeitsunfall\.baustelle-heute/g) || []).length;
describe("Unfall: Baustelle von heute", () => {
  beforeEach(() => { K.an = false; });
  it("AUS : der Schirm von gestern, Zeichen für Zeichen", () => { expect(anzahl(bild(plan))).toBe(0); expect(bild(plan)).toBe(bild(null)); });
  it("AN : jede Baustelle einmal, das Feld bleibt leer bis zum Antippen", () => {
    K.an = true; const t = bild(plan); expect(anzahl(t)).toBe(1); expect(t).toMatch(/Heute(<!-- -->)?: (<!-- -->)?Musterstadt Gbf/); expect(t).toMatch(/id="au-bs"[^>]*value=""/);
  });
  it("AN, Plan nicht gelesen oder heute frei : nichts erfunden", () => { K.an = true; expect(anzahl(bild({ data: null, name: "Probe" }))).toBe(0); expect(anzahl(bild({ ...plan, data: { heute: [] } }))).toBe(0); });
});
