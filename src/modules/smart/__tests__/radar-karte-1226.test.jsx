// COMPLIANCE-RADAR (Z4, 26.12.2026, clé smart:radar_1226) : la date de la mesure, « Öffnen » vers le bon dossier, la relecture en direct.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const K = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => K.an.has(k) }));
import { radarKurz } from "../../zwillingRegler/r36/gedaechtnis.js";
import { RadarPremium } from "../../zwillingRegler/premium/R36Premium.jsx";
import { RadarKarte } from "../components/Lage.jsx";
import { akteTuer } from "../lageAkte.js";
import { zieleDerTabelle } from "../../../data/tabellenZiele1226.js";
import { RADAR_LAGE_QK } from "../radarRepository.js";
const WEEKS = [{ tag: "KW52", monday: new Date(2026, 11, 21, 12), blocks: ["Baustelle Nord", "Baustelle Sued"].map((t) => ({ titles: Array(7).fill(t), days: Array.from({ length: 7 }, () => ({ uhrzeit: "08:00-16:00" })), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: "Anna Muster", funktion: "Sipo" } : {})) }] })) }];
const X = { ziel_art: "akte", ziel_id: "B-77", bezeichnung: "Baustelle Nord", score: 50, luecken: 3, gemessen_am: "2026-12-24T23:30:00Z" };
const R = { gelesen: true, gemessen: true, score: 80, luecken: 3, gedeckt: 5, gesamt: 6, baustellen: 1, schwaechste: [X] };
beforeEach(() => K.an.clear());
/** Le bouton d'un arbre React, sans navigateur. */
const knopf = (el, anker) => { if (!el || typeof el !== "object") return null; if (Array.isArray(el)) { for (const x of el) { const r = knopf(x, anker); if (r) return r; } return null; } if (el.props && el.props["data-anker"] === anker) return el; return knopf(el.props && el.props.children, anker); };

describe("la carte", () => {
  it("AUS : la carte d'hier, sans date, vers les Projekte", () => {
    const k = radarKurz(R, { recht: true }), geh = vi.fn(); expect(k.schwaechste).toEqual({ name: "Baustelle Nord", score: 50 });
    expect(renderToStaticMarkup(h(RadarPremium, { k, onGehZu: geh }))).not.toMatch(/Geprüft am/);
    knopf(RadarPremium({ k, onGehZu: geh }), "lage.radar-kurz.oeffnen").props.onClick(); expect(geh).toHaveBeenCalledWith({ view: "projekte", anker: null });
  });
  it("AN : la date de Berlin, et le bouton nomme la Baustelle", () => {
    K.an.add("smart:radar_1226"); const k = radarKurz(R, { recht: true }), geh = vi.fn(), akteVon = { id: "B-77", name: "Baustelle Nord" };
    expect(renderToStaticMarkup(h(RadarPremium, { k, onGehZu: geh }))).toMatch(/Geprüft am Fr 25\.12\.2026/);
    knopf(RadarPremium({ k, onGehZu: geh }), "lage.radar-kurz.oeffnen").props.onClick(); expect(geh).toHaveBeenCalledWith({ view: "projekte", anker: null, akteVon });
    const alt = renderToStaticMarkup(h(RadarKarte, { r: R, onGehZu: geh })); expect(alt).toMatch(/geprüft am Fr 25\.12\.2026/);
  });
});

describe("le dossier", () => {
  it("un numéro de Baustelle : le Kasten du plan qui porte ce nom", () => { const auf = vi.fn(() => null); expect(akteTuer({ akteVon: { id: "B-77", name: "Baustelle Nord" } }, WEEKS, auf)).toBe(true); expect(auf.mock.calls[0][0]).toMatchObject({ schirm: "akte" }); expect(auf.mock.calls[0][0].baustelleKey).toMatch(/\|0$/); });
  it("inconnue du plan, ou sans demande : l'appelant fait comme hier", () => { const auf = vi.fn(() => null); expect(akteTuer({ akteVon: { id: "B-9", name: "Nirgends" } }, WEEKS, auf)).toBe(false); expect(akteTuer({ view: "projekte" }, WEEKS, auf)).toBe(false); expect(auf).not.toHaveBeenCalled(); });
  it("un refus de la porte n'est pas un succès", () => expect(akteTuer({ akteVon: { id: "B-77", name: "Baustelle Nord" } }, WEEKS, () => ({ refus: { code: "x" } }))).toBe(false));
});
it("la sonnette de la table relit la bonne requête", () => expect(zieleDerTabelle("audit_probe_ablage")).toEqual([[...RADAR_LAGE_QK]]));
