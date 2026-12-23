// A4 · 23.12.2026 — ressourcen:platz_1223 : une seule liste de propositions ; rien de la carte du haut ne se perd, et elle reste entière clé éteinte.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as m } from "react-dom/server";
const S = vi.hoisted(() => ({ an: true }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => k !== "ressourcen:platz_1223" || S.an }));
import { FgAndereTage, FgEchtPlatz, FgStandZeile } from "../components/FgEchtPlatz1223.jsx";
import { FgEcht } from "../../v2/ansicht/fahrgemeinschaft/FgEcht.jsx";
import { fgEchtLesen } from "../../v2/ansicht/fahrgemeinschaft/fgEcht.js";
const T = "2099-01-05", M = "2099-01-06";
const v = (id, datum, mehr = {}) => ({ id, datum, baustelle: "Testdorf BÜ", fahrer: { maId: "a", name: "Joris Übung" }, status: "Vorschlag", ...mehr });
const wert = { vorschlaege: [v("1", T), v("2", M, { fahrzeugId: "f" }), v("3", "2020-01-01")], staende: { [`${T}|testdorf-bü`]: "2099-01-04T10:00:00Z" } }, fuhrpark = { zuordnungen: [{ fahrzeugId: "f", mitarbeiterId: "b", von: "2020-01-01" }] };
const lies = (profil = "fahrgemeinschaft", w = wert) => fgEchtLesen({ profil, stand: { fgVorschlaege: w, fuhrpark } }), echt = (r = lies()) => ({ r, wert, fuhrpark });
const an = (f) => { vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) }); return m(f()); };
afterEach(() => { vi.unstubAllGlobals(); S.an = true; });

describe("Fahrgemeinschaft, une seule liste", () => {
  it("AN : la carte est une ligne, avec le nombre et ce qui est à recalculer", () => {
    const t = an(() => h(FgEchtPlatz, { r: lies(), Karte: FgEcht })); expect(t).toMatch(/^<button[^>]*data-anker="fg.vorschlaege-zeile"/); expect(t).toContain("<b>2 Vorschläge ab heute</b><span>1 neu zu berechnen ›</span>");
  });
  it("chaque phrase de la carte se retrouve dans la section : le jour montré dans sa proposition, l'autre jour par sa ligne", () => {
    const [a, b] = lies().zeilen; expect(an(() => h(FgStandZeile, { echt: echt(), v: wert.vorschlaege[0] }))).toContain(a.text); expect(an(() => h(FgStandZeile, { echt: echt(), v: wert.vorschlaege[1] }))).toContain(b.text);
    const t = an(() => h(FgAndereTage, { echt: echt(), datum: T, onTag: () => {} })); expect(t.match(/<button/g)).toHaveLength(1); expect(t).toContain("06.01. · Testdorf BÜ · Joris Übung");
  });
  it("toucher l'autre jour l'ouvre", () => {
    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) }); const tag = vi.fn(); let el; m(h(() => { el = FgAndereTage({ echt: echt(), datum: T, onTag: tag }); return null; }));
    el.props.children[1][0].props.onClick(); expect(tag).toHaveBeenCalledWith(M);
  });
  it("pas lue : la carte le dit ; sans droit : rien", () => {
    const w = lies("fahrgemeinschaft", null); expect(an(() => h(FgEchtPlatz, { r: w, Karte: FgEcht }))).toContain("nicht gelesen"); expect(an(() => h(FgAndereTage, { echt: echt(w), datum: T, onTag: () => {} }))).toBe("");
    expect(an(() => h(FgEchtPlatz, { r: lies("mitarbeiter"), Karte: FgEcht }))).toBe(""); expect(an(() => h(FgStandZeile, { echt: echt(lies("mitarbeiter")), v: wert.vorschlaege[0] }))).toBe("");
  });
  it("AUS : la carte d'avant à l'octet, et rien de plus dans la section", () => {
    S.an = false; expect(an(() => h(FgEchtPlatz, { r: lies(), Karte: FgEcht }))).toBe(m(h(FgEcht, { r: lies() }))); expect(an(() => h(FgStandZeile, { echt: echt(), v: wert.vorschlaege[0] })) + an(() => h(FgAndereTage, { echt: echt(), datum: T, onTag: () => {} }))).toBe("");
  });
});
