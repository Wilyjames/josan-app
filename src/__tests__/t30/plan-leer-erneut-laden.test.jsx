// ============================================================
//  T30 (12.11.2026) — « ERNEUT LADEN » AUF DEM LEEREN PLAN-SCHIRM.
//
//  Der Schirm von App.jsx:3092-3093 (Konto ohne Daten, Rolle ≠ disposition)
//  hatte nur « Abmelden ». Dieses Stück gibt ihm eine Tür — hinter dem
//  Schalter `read_from["ui:plan_leer_neu_laden"]`, der auf der Prod FEHLT :
//  ohne ihn zeigt es nichts, der Schirm bleibt der von heute.
//
//  Ohne DOM (keine jsdom, kein Browser) : der Schirmteil wird als Element
//  ausgewertet — der Knopf trägt seinen `onClick`, und der Bank drückt ihn,
//  indem er ihn aufruft.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import PlanLeerNeuLaden from "../../components/PlanLeerNeuLaden.jsx";
import { PLAN_LEER_SCHALTER, planLeerAn, planLeerHinweis, planLeerTuer } from "../../components/planLeerTuer.js";

/** Alle Knoten eines Element-Baums, flach. */
function knoten(n, aus = []) {
  if (n === null || n === undefined || typeof n === "boolean" || typeof n === "string" || typeof n === "number") return aus;
  if (Array.isArray(n)) { for (const x of n) knoten(x, aus); return aus; }
  if (typeof n === "object" && n.props) { aus.push(n); knoten(n.props.children, aus); }
  return aus;
}
const anker = (el, name) => knoten(el).find((k) => k.props && k.props["data-anker"] === name) || null;

afterEach(() => { _readFromFuerBank(null); });

describe("T30 ① ohne Schalter zeigt der Schirm genau das von heute", () => {
  it("Schalter fehlt : nichts gezeichnet", () => {
    _readFromFuerBank(null);
    expect(planLeerAn()).toBe(false);
    expect(renderToStaticMarkup(<PlanLeerNeuLaden />)).toBe("");
  });
  it("irgendein anderer Wert zählt nicht als « an »", () => {
    _readFromFuerBank({ [PLAN_LEER_SCHALTER]: "aus" });
    expect(planLeerAn()).toBe(false);
    expect(renderToStaticMarkup(<PlanLeerNeuLaden />)).toBe("");
  });
});

describe("T30 ② mit Schalter : ein Knopf « Erneut laden » und ein Satz", () => {
  it("der Knopf und der Hinweis stehen da", () => {
    _readFromFuerBank({ [PLAN_LEER_SCHALTER]: "an" });
    const html = renderToStaticMarkup(<PlanLeerNeuLaden ohneNetz={false} />);
    expect(html).toContain("Erneut laden");
    expect(html).toContain("Der Plan liegt auf dem Server");
    expect(html).toContain('data-anker="plan-leer.erneut"');
  });
});

describe("T30 ③ der Knopf lädt neu", () => {
  it("drücken ruft die Tür genau einmal", () => {
    const rufe = [];
    const el = PlanLeerNeuLaden({ an: true, ohneNetz: false, neuLaden: () => rufe.push(1) });
    const knopf = anker(el, "plan-leer.erneut");
    expect(knopf).not.toBe(null);
    expect(typeof knopf.props.onClick).toBe("function");
    knopf.props.onClick();
    expect(rufe.length).toBe(1);
  });
  it("die Tür ist « die Seite neu laden » : location.reload()", () => {
    let n = 0;
    planLeerTuer({ location: { reload: () => { n += 1; } } });
    expect(n).toBe(1);
    expect(() => planLeerTuer(null)).not.toThrow();
    expect(() => planLeerTuer({ location: {} })).not.toThrow();
  });
});

describe("T30 ④ Hilfe ohne Netz", () => {
  it("ohne Netz sagt der Satz es, und der Knopf bleibt drückbar", () => {
    _readFromFuerBank({ [PLAN_LEER_SCHALTER]: "an" });
    const html = renderToStaticMarkup(<PlanLeerNeuLaden ohneNetz />);
    expect(html).toContain("offline");
    expect(html).toContain("Erneut laden");
    const el = PlanLeerNeuLaden({ an: true, ohneNetz: true, neuLaden: () => {} });
    expect(anker(el, "plan-leer.erneut").props.disabled).toBe(undefined);
  });
  it("die zwei Sätze sind nicht derselbe", () => {
    expect(planLeerHinweis(true)).not.toBe(planLeerHinweis(false));
    expect(planLeerHinweis(true)).toMatch(/offline/);
  });
});
