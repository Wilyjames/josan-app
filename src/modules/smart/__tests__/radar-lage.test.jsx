// ============================================================
//  12.11.2026 · SMART CH6 — le Radar dans la Lage, côté écran (interrupteur smart.radar_lage).
//  AUS (défaut) : aucune carte, aucun appel — la Lage au bit près comme avant.
//  EIN : les six profils (Admin, GF, TL, QM, LN-Management, PM) ont la carte ; les autres non ;
//  « Radar : <score> %, <n> Lücken » quand une probe est rangée, « nicht gemessen » sinon ;
//  l'Akte range le verdict des six points, et lui seul.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

let KARTE = {};
vi.mock("../../../data/backendFlag.js", () => ({ readFromKarte: () => KARTE }));
let LIVE = null;   // null = table des droits pas lue → standard du code
vi.mock("../../../lib/rechteSpeicher.js", async (orig) => ({ ...(await orig()), rechtOderStandard: (r, d, std) => (r === "sonder.smart_radar" && LIVE ? LIVE.includes(d) : (std || []).includes(d)) }));
const { default: Lage, RadarKarte } = await import("../components/Lage.jsx");
const { radarAblegen, radarZusammenfassung, radarLageLesen, radarRecht } = await import("../radarRepository.js");
/** Les six profils du plan CH6 : le standard du droit sonder.smart_radar (déclaré ici, plus exporté du code). */
const SECHS = ["master", "chefin", "teamleiter", "qm", "lnb", "projektmanager"];
const { lageFuer } = await import("../../../lib/smart/lage.js");
const { auditProbe } = await import("../../../lib/audit/probe.js");

const JETZT = "2026-11-12T08:00:00.000Z";
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const rendu = (drole) => renderToStaticMarkup(createElement(Lage, { lage: lageFuer(drole, null, { jetzt: JETZT }), drole, jetzt: JETZT, radarLaden: () => [] }));
const ABLAGE = [
  { ziel_art: "akte", ziel_id: "A-1", bezeichnung: "Baustelle Nord", gedeckt: 3, gesamt: 6, score: 50, luecken: 3 },
  { ziel_art: "akte", ziel_id: "A-2", bezeichnung: "Baustelle Süd", gedeckt: 6, gesamt: 6, score: 100, luecken: 0 },
];

describe("CH6 · AUS", () => {
  beforeEach(() => { KARTE = {}; });
  it("aucune carte Radar, pour aucun des quinze profils", () => {
    for (const d of ALLE) expect(rendu(d)).not.toContain('data-anker="lage.radar"');
  });
  it("l'Akte n'appelle rien", async () => {
    const rpc = vi.fn();
    expect(await radarAblegen({ ziel: { art: "akte", id: "A-1" }, zeilen: [] }, { rpc })).toBeUndefined();
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("CH6 · EIN", () => {
  beforeEach(() => { KARTE = { "smart.radar_lage": "ein" }; LIVE = null; });
  it("la carte suit le droit réglable sonder.smart_radar, pas une liste de rôles", () => {
    LIVE = ["einsatzleiter", "master"];
    expect(rendu("einsatzleiter")).toContain('data-anker="lage.radar"');
    expect(rendu("teamleiter")).not.toContain('data-anker="lage.radar"');
    LIVE = null;
  });
  it("les six profils ont la carte, les neuf autres non", () => {
    expect(ALLE.filter((d) => radarRecht(d)).sort()).toEqual([...SECHS].sort());
    for (const d of ALLE) {
      const h = rendu(d);
      if (SECHS.includes(d)) expect(h, d).toContain('data-anker="lage.radar"');
      else expect(h, d).not.toContain('data-anker="lage.radar"');
    }
  });
  it("avant la lecture : « nicht gemessen », jamais un zéro", () => {
    expect(rendu("qm")).toContain('data-anker="lage.radar.stumm"');
    expect(rendu("qm")).not.toContain("0 %");
  });
  it("« Radar : 75 %, 3 Lücken » d'après les probes rangées ; la plus faible d'abord", () => {
    const r = radarZusammenfassung(ABLAGE);
    expect(r).toMatchObject({ gelesen: true, gemessen: true, score: 75, luecken: 3, baustellen: 2 });
    const h = renderToStaticMarkup(createElement(RadarKarte, { r, onGehZu: () => {} }));
    expect(h).toContain("Radar: <b>75 %</b>, <b>3</b> Lücken");
    expect(h.indexOf("Baustelle Nord")).toBeLessThan(h.indexOf("Baustelle Süd"));
  });
  it("lu et vide : « noch keine Audit-Probe » ; illisible : « nicht gemessen »", async () => {
    expect(renderToStaticMarkup(createElement(RadarKarte, { r: radarZusammenfassung([]) }))).toContain('data-anker="lage.radar.leer"');
    expect(await radarLageLesen({ rpc: async () => { throw new Error("503"); } })).toBeNull();
    expect(renderToStaticMarkup(createElement(RadarKarte, { r: radarZusammenfassung(null) }))).toContain('data-anker="lage.radar.stumm"');
  });
  it("l'Akte range le verdict des six points, et lui seul", async () => {
    const probe = auditProbe({ ziel: { art: "akte", id: "A-9", bezeichnung: "Baustelle Ost" }, quellen: { verlauf: [{ id: "v1" }] }, jetzt: JETZT });
    const rpc = vi.fn(async () => ({ score: 0 }));
    await radarAblegen(probe, { rpc });
    expect(rpc).toHaveBeenCalledTimes(1);
    const [name, args] = rpc.mock.calls[0];
    expect(name).toBe("audit_probe_ablegen");
    expect(args.p_ziel_id).toBe("A-9");
    expect(args.p_punkte).toHaveLength(6);
    for (const p of args.p_punkte) expect(Object.keys(p).sort()).toEqual(["gedeckt", "punkt"]);
  });
});
