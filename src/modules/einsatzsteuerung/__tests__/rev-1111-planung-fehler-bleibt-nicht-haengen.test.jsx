// ============================================================
//  REVUE einsatzsteuerung 11.11 · R10 — UN CALCUL QUI LÈVE NE LAISSE PLUS
//  « Pflichtnachweise werden geprüft … » À L'ÉCRAN.
//
//  `vorschlagen` posait « wird geprüft », attendait `medizinVorab` sans
//  `catch` : si le calcul levait, la phrase restait pour toujours et la
//  promesse rejetée partait sans personne. Même trou pour « Ersatz
//  vorschlagen » et le relais. Profil sans pièces médicales (Einsatzleitung),
//  calcul forcé à lever. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.mock("react", async (orig) => (await import("./mod-1111-mini.js")).reactMock(await orig()));
let wirft = false;
vi.mock("../../../lib/planung/wochenVorschlag.js", async (orig) => {
  const vrai = await orig();
  return { ...vrai, wochenVorschlag: (...a) => { if (wirft) throw new Error("Testfehler"); return vrai.wochenVorschlag(...a); } };
});
import { zeichnen, zuruecksetzen, ruhe } from "./mod-1111-mini.js";
import PlanungsPanel from "../components/PlanungsPanel.jsx";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen } from "../../verwaltung/medizinUrteil.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
const week = { tag: "KWt", monday: new Date(2026, 10, 16), blocks: [{ addr: "", rechnr: "", titles: Array(7).fill(""), days: leer7(),
  pers: [{ perDay: leer7() }] }] };
const ctxFuer = () => ({ stammdaten: { mitarbeiter: [] }, sd: { mitarbeiter: [] }, qualis: [], monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "" });

beforeEach(() => { zuruecksetzen(); medizinZuruecksetzen(); wirft = false;
  medizinProfilSetzen("einsatzleiter"); medizinRpcSetzen(async (f) => f.map((x) => ({ maId: x.maId, datum: x.datum, planbar: true, gruende: [] }))); });
afterEach(() => medizinZuruecksetzen());

describe("R10 · « Woche vorschlagen » qui lève", () => {
  it("la phrase « wird geprüft » s'en va et l'échec se dit ; aucune promesse rejetée", async () => {
    wirft = true;
    const el = <PlanungsPanel week={week} ctxFuer={ctxFuer} />;
    let r = zeichnen(el);
    const knopf = r.anker("planung.woche-vorschlagen")[0];
    expect(knopf).toBeTruthy();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(knopf.props.onClick()).resolves.toBeUndefined();
    warn.mockRestore();
    await ruhe();
    r = zeichnen(el);
    const text = r.allesText();
    expect(text).not.toMatch(/Pflichtnachweise werden geprüft/);
    expect(text).toMatch(/Der Vorschlag ließ sich nicht berechnen\./);
  });
  it("sans erreur : pas de phrase d'échec", async () => {
    const el = <PlanungsPanel week={week} ctxFuer={ctxFuer} />;
    let r = zeichnen(el);
    await r.anker("planung.woche-vorschlagen")[0].props.onClick();
    await ruhe();
    r = zeichnen(el);
    expect(r.allesText()).not.toMatch(/ließ sich nicht berechnen/);
  });
});
