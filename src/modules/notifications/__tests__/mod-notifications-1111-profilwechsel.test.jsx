// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — DER PROFILWECHSEL IST KEINE ANKUNFT.
//
//  Die Glocke der Disposition bleibt montiert, wenn das Konto das Profil
//  wechselt (App.jsx : `setSession({role:"dispo",drole:…})`, dieselbe
//  <Dispo>). Sie behielt die « schon gesehen »-Menge des Profils von VORHER :
//  jede ungelesene Glocke des Profils von NACHHER galt als eben angekommen.
//  Eingang : Profil Lohn (1 ungelesen) → Wechsel auf Verwaltung (2 ungelesene,
//  drei Tage alt). Vorher : die Glocke schwingt, Karte « 2 neue
//  Benachrichtigungen ». Erwartet : nichts — wie beim Laden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("react", async (orig) => (await import("./mod-notifications-1111-baum.js")).reactErsatz(await orig()));
const welt = vi.hoisted(() => ({ liste: [], bereit: true }));
vi.mock("../hooks.js", () => ({
  useNotifications: () => ({ list: welt.liste, laedt: !welt.bereit, bereit: welt.bereit, lesemarkierungOffen: false,
    markGelesen: async () => {}, markAlleGelesen: async () => {}, bestaetigen: async () => {}, ablehnen: async () => {},
    erinnern: async () => {}, refresh: async () => {}, markUngelesen: async () => {}, quittungZuruecknehmen: async () => {},
    letzteLesemarkierungZuruecknehmen: async () => {}, ablehnungGrundKorrigieren: async () => {} }),
}));
vi.mock("../postfach.js", () => ({ usePostfach: () => ({ fremd: false, boxen: [], liste: null, laedt: false }) }));
vi.mock("../../../hooks/useAnkerUnterkante.js", () => ({ useAnkerUnterkante: () => ({ current: null }) }));
vi.mock("../components/NotificationCenter.jsx", () => ({ default: () => null }));
vi.mock("../components/PushErreichbarkeit.jsx", () => ({ default: () => null }));

const { createElement } = await import("react");
const { stabilMalen, alle, text, zellenLeeren } = await import("./mod-notifications-1111-baum.js");
const { ankunftFuer } = await import("../ankunft.js");
const { default: NotificationBell } = await import("../components/NotificationBell.jsx");

const m = (id, an, o = {}) => ({ id, an, typ: "nachricht", prioritaet: "wichtig", titel: "Titel " + id, text: "",
  created_at: "2026-11-08T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null, ...o });
const LOHN = { art: "dispo", drole: "lohn", kontoId: "k1" };
const VERW = { art: "dispo", drole: "verwaltung", kontoId: "k1" };
const male = (who, liste) => { welt.liste = liste; return stabilMalen(createElement(NotificationBell, { who, toast: () => {}, onOpen: () => {} })); };
const karte = (b) => alle(b, (x) => x.props && x.props["data-anker"] === "schale-glocke-ruf");
const knopf = (b) => alle(b, (x) => x.props && x.props["data-anker"] === "schale-glocke-knopf")[0];

beforeEach(() => {
  zellenLeeren(); welt.bereit = true;
  vi.stubGlobal("window", { location: { href: "https://app.example/" } });
  vi.stubGlobal("document", { title: "Josan" });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("die Glocke bei einem Profilwechsel desselben Kontos", () => {
  it("Kontrolle : im SELBEN Profil ist eine neue ungelesene Glocke eine Ankunft (Karte, Schwingen)", () => {
    const l1 = [m("a", "dispo:lohn")];
    expect(karte(male(LOHN, l1)).length, "beim Laden : keine Ankunft").toBe(0);
    const b = male(LOHN, [m("neu", "dispo:lohn", { created_at: "2026-11-11T09:00:00.000Z" }), ...l1]);
    expect(karte(b).length).toBe(1);
    expect(text(karte(b)[0])).toContain("Titel neu");
    expect(knopf(b).props.className).toMatch(/ruft-/);
  });
  it("Lohn → Verwaltung : die alten ungelesenen Glocken des neuen Profils sind KEINE Ankunft", () => {
    male(LOHN, [m("a", "dispo:lohn")]);
    const b = male(VERW, [m("v1", "dispo:verwaltung"), m("v2", "dispo:verwaltung")]);
    expect(karte(b).length, "keine Karte « 2 neue Benachrichtigungen »").toBe(0);
    expect(knopf(b).props.className).not.toMatch(/ruft-/);
    expect(knopf(b).props["aria-label"], "der Zähler stimmt trotzdem").toContain("(2)");
  });
  it("nach dem Wechsel zählt wieder, was WIRKLICH ankommt — und der Weg zurück läutet auch nicht", () => {
    male(LOHN, [m("a", "dispo:lohn")]);
    const lv = [m("v1", "dispo:verwaltung")];
    male(VERW, lv);
    const b = male(VERW, [m("v9", "dispo:verwaltung", { created_at: "2026-11-11T10:00:00.000Z" }), ...lv]);
    expect(text(karte(b)[0] || null)).toContain("Titel v9");
    const zurueck = male(LOHN, [m("a", "dispo:lohn"), m("b", "dispo:lohn")]);
    expect(karte(zurueck).length, "die Karte des anderen Profils geht, keine neue kommt").toBe(0);
  });
  it("die Regel, rein : anderer Schlüssel = erste Liste ; gleicher Schlüssel = Vergleich", () => {
    const a = ankunftFuer(null, "dispo:lohn|konto:k1", [m("a")]);
    expect(a.neu).toEqual([]);
    expect(ankunftFuer(a, "dispo:verwaltung|konto:k1", [m("v1"), m("v2")]).neu).toEqual([]);
    expect(ankunftFuer(a, "dispo:lohn|konto:k1", [m("a"), m("c")]).neu.map((n) => n.id)).toEqual(["c"]);
    expect(ankunftFuer(a, "dispo:lohn|konto:k1", [m("a"), m("c", "dispo:lohn", { gelesen_am: "x" })]).neu, "gelesen ist keine Ankunft").toEqual([]);
  });
});
