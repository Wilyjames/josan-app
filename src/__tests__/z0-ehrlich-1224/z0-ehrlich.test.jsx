// 24.12.2026 (Z0) — deux phrases trop calmes : « Alle messbaren Ziele erreicht » au-dessus de « LN fehlt », et la bande « 0 · ruhig » au-dessus d'une BG-Anzeige ouverte. Données INVENTÉES.
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const D = vi.hoisted(() => ({ z: null }));
vi.mock("../../modules/zwillingRegler/q2/zieleDesTages.js", () => ({ zieleDesTages: () => D.z }));
import ZieleDesTages from "../../modules/zwillingRegler/q2/ZieleDesTages.jsx";
import { unfallBefund } from "../../modules/arbeitsunfall/unfallLage.js";
import { befundKurz, befundSetzen } from "../../modules/zwillingRegler/verhalten/befundStand1224.js";
import BandPremium from "../../modules/zwillingRegler/premium/BandPremium.jsx";

const text = (e) => renderToStaticMarkup(e).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const Z = (x) => { D.z = { stand: "gemessen", rolle: "Teamleiter", ziele: [], offen: 0, gesamt: 4, aktionen: [], themaId: null, uebernehmbar: false, ...x }; return text(<ZieleDesTages drole="teamleiter" />); };
const A = (id) => ({ id, text: "LN fehlt", ort: "Musterstadt", anzahl: 1, stunden: null, geschaetzt: false, zeile: "LN fehlt" });

describe("Ziele des Tages", () => {
  it("Schritte offen : der Satz sagt es mit", () => {
    expect(Z({ aktionen: [A("a"), A("b")] })).toContain("Messbare Ziele erreicht · 2 Schritte offen");
    expect(Z({ aktionen: [A("a")] })).toContain("1 Schritt offen");
  });
  it("nichts offen ; nichts messbar ; Abweichung wie gestern", () => {
    expect(Z({})).toMatch(/Messbare Ziele erreicht (?!·)/);
    const t = Z({ gesamt: 0 }); expect(t).toContain("Heute ist kein Ziel messbar"); expect(t).not.toContain("erreicht");
    expect(Z({ offen: 1, ziele: [{ id: "x", text: "Ziel" }], aktionen: [A("a")] })).toContain("1 von 4 Zielen mit Abweichung");
  });
});

describe("Verbandbuch und Bande", () => {
  afterEach(() => befundSetzen("verbandbuch", null));
  const S0 = { modul: "Vorsorge", satz: "Fällige Vorsorge vor der Schicht", anzahl: 0, faelle: [], stunden: null, ungemessen: 0 };
  const bande = (liste, mehr) => { befundSetzen("verbandbuch", befundKurz(unfallBefund(liste, "2026-12-24"))); return text(<BandPremium s={{ ...S0, ...mehr }} view="medizinisch" drole="verwaltung" />); };
  const OFFEN = { id: "u1", ma_name: "Testperson", baustelle: "Musterstadt", datum: "2026-12-10", unfall_am: "2026-12-10", arbeitsunfaehig: true, bg_anzeige: null, bearbeitet_am: null };
  it("BG-Anzeige offen : die Zahl, nie der Name ; Lohn bleibt unberührt", () => {
    const t = bande([OFFEN]); expect(t).toContain("Arbeitsunfall offen"); expect(t).not.toContain("ruhig"); expect(t).not.toContain("Testperson");
    expect(bande([OFFEN], { schutz: "lohn" })).not.toContain("Arbeitsunfall");
  });
  it("nichts gelesen, nichts gemeldet : wie gestern", () => { expect(unfallBefund(null, "2026-12-24")).toBe(null); expect(bande([])).toContain("ruhig"); });
});

describe("Zahlen-Cockpit : ein nicht gelesener Plan ist kein Umsatz von 0 €", async () => {
  const { gfPlanFehlt, periodeGrenzen } = await import("../../modules/koordination/gfPeriode.js");
  const { wocheUngelesenMelden, wocheGelesen, planLeerMelden } = await import("../../lib/planUngelesen.js");
  const tag = (d) => d.toISOString().slice(0, 10), W = "14.12-20.12.26", am = new Date("2026-12-24T10:00:00Z");
  afterEach(() => { wocheGelesen(W); planLeerMelden(false); });
  it("die Grenzen der Periode", () => {
    const g = (p, a = am) => { const { von, bis } = periodeGrenzen(p, a); return `${tag(von)} ${tag(bis)}`; };
    expect([g("jahr"), g("quartal"), g("monat"), g("monat", new Date("2026-02-10T10:00:00Z"))]).toEqual(["2026-01-01 2026-12-31", "2026-10-01 2026-12-31", "2026-12-01 2026-12-31", "2026-02-01 2026-02-28"]);
  });
  it("eine Woche fehlt : nur ihre Periode ist nicht gemessen ; gelesen : wie gestern", () => {
    const andere = [{ tag: "07.12-13.12.26" }];
    expect(gfPlanFehlt(andere, "jahr", am)).toBe(false);
    wocheUngelesenMelden(W);
    expect(gfPlanFehlt(andere, "jahr", am)).toBe(true); expect(gfPlanFehlt(andere, "monat", am)).toBe(true);
    expect(gfPlanFehlt(andere, "monat", new Date("2026-10-10T10:00:00Z"))).toBe(false);
    expect(gfPlanFehlt([...andere, { tag: W }], "jahr", am)).toBe(false);
  });
});
