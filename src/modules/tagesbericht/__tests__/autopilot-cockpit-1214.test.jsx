// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — le Cockpit sous l'autopilote (clé maîtresse zwilling:autopilot_1214, côté serveur :
//  netz_automatik_heute rend « autopilot: true »). Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES.
//   ① cockpitSicht : sans « autopilot » = la vue d'hier à l'octet ; avec : « Wartet auf dich » = lohn, non classé, Einspruch
//   ② rendu : la carte « Das Netz arbeitet selbst » (Heute automatisch erledigt, Std.) ; AUS : jamais montée
//   ③ le texte : allemand, sans mot technique, sans px ni #000, durées en « Std. »
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { netzVorschlaegeFolgenAn } from "../schalter.js";
import { cockpitSicht, autopilotSicht, AUTOPILOT_TEXT } from "../netzCockpit.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, JETZT } from "./_netz-cockpit-daten.js";

const J = (x) => JSON.stringify(x);
const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
const AN = { netz: true, leitung: true, steuerung: true, echt: true, automatik: true };
const ALT = { motor_heute: 4, vorschlaege_heute: 31, laeuft: 6 };
const AUTO = { ...ALT, autopilot: true, automatisch_heute: 57, einspruch: 2, einspruch_stunden: 24,
  mensch: [{ id: VORSCHLAEGE[0].id, grund: "einspruch" }] };
function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name];
    return { data: a === undefined ? {} : a, error: null }; } };
}
beforeEach(() => {
  zuruecksetzen();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } };
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("① cockpitSicht", () => {
  const basis = { laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, modelle: M, funktionen: F, heute: "2026-12-02" };
  it("sans « autopilot » (clé AUS, lecture d'hier, erreur) : la vue d'hier à l'octet", () => {
    for (const a of [ALT, null, { fehler: "x" }, { ...ALT, autopilot: "ja" }]) {
      expect(autopilotSicht(a)).toBeNull();
      expect(J(cockpitSicht({ ...basis, automatik: a }))).toBe(J(cockpitSicht({ ...basis, automatik: a && a.autopilot === "ja" ? ALT : a })));
    }
    expect(J(cockpitSicht({ ...basis, automatik: ALT }))).not.toContain("autopilot");
  });
  it("avec : ne restent que la proposition en Einspruch et le geste de paie ; erledigt = automatisch_heute", () => {
    const hier = cockpitSicht({ ...basis, automatik: ALT });
    const s = cockpitSicht({ ...basis, automatik: AUTO });
    expect(hier.warten.length).toBe(5);
    expect(s.warten.map((k) => [k.key, k.autopilotGrund])).toEqual([[`v:${VORSCHLAEGE[0].id}`, "einspruch"], ["m:pt_cccccccccccc", "lohn"]]);
    expect(s.warten[1].stufe).toBe("lohn");
    expect(s.zahlen.erledigt - hier.zahlen.erledigt).toBe(57 - 35);
    expect(s.zahlen.warten).toBe(2);
    expect(s.autopilot).toEqual({ automatisch: 57, einspruch: 2, stunden: 24, warten: 2, probleme_automatisch: 0 });
    expect(s.probleme).toEqual(hier.probleme);   // le serveur ne rend pas « menschlich » : la liste d'hier
  });
  it("« menschlich » : les Probleme ne gardent que les Abläufe humains ; un geste Projekte reste, avec sa raison", () => {
    const hier = cockpitSicht({ ...basis, automatik: ALT });
    const keinMensch = cockpitSicht({ ...basis, automatik: { ...AUTO, menschlich: [] } });
    const auto = hier.probleme.filter((p) => ["weitergeben", "details"].includes(p.art)).length;
    expect(auto).toBeGreaterThan(0);
    expect(keinMensch.probleme.length).toBe(hier.probleme.length - auto);
    expect(keinMensch.autopilot.probleme_automatisch).toBe(auto);
    expect(keinMensch.probleme.every((p) => !["weitergeben", "details"].includes(p.art))).toBe(true);
    const mensch = cockpitSicht({ ...basis, automatik: { ...AUTO, menschlich: [{ ablauf: "urlaubsantrag", grund: "lohn" }, { ablauf: "krankmeldung", grund: "projekte" }] } });
    expect(mensch.probleme.filter((p) => p.art === "details").length).toBe(hier.probleme.filter((p) => p.art === "details").length);
    expect(mensch.warten.map((k) => [k.key, k.autopilotGrund])).toEqual([[`v:${VORSCHLAEGE[0].id}`, "einspruch"], ["m:pt_bbbbbbbbbbbb", "projekte"], ["m:pt_cccccccccccc", "lohn"]]);
    expect(mensch.warten[1].autopilotText).toBe(AUTOPILOT_TEXT.grund.projekte);
  });
  it("un grund inconnu devient « frage » ; une liste mensch illisible : rien n'attend", () => {
    expect(autopilotSicht({ ...AUTO, mensch: [{ id: "a", grund: "<x>" }] }).mensch.get("a")).toBe("frage");
    expect(cockpitSicht({ ...basis, automatik: { ...AUTO, mensch: "kaputt" } }).warten.map((k) => k.autopilotGrund)).toEqual(["lohn"]);
  });
});

describe("② rendu", () => {
  it("AN : la carte de l'autopilote, « Heute automatisch erledigt », l'Einspruch en Std., la raison sur chaque carte", async () => {
    _bancNetzClientSetzen(client({ ...LESEN, netz_automatik_heute: AUTO }));
    zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: AN, jetzt: JETZT })); await ruhe();
    const r = zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: AN, jetzt: JETZT }));
    const t = r.allesText();
    expect(r.finde((k) => k.props && k.props["data-cockpit"] === "autopilot").length).toBe(1);
    expect(t).toContain("Das Netz arbeitet selbst");
    expect(t).toContain("Heute automatisch erledigt");
    expect(t).toContain("Ohne Nein macht das Netz es nach 24 Std. selbst.");
    expect(t).toContain(AUTOPILOT_TEXT.grund.lohn);
    expect(t).toContain(AUTOPILOT_TEXT.grund.einspruch);
    expect(t).not.toMatch(/autopilot_1214|zwilling:|null|undefined|NaN/);
  });
  it("AUS (réponse d'hier) : la carte n'est jamais montée, « Heute erledigt » comme hier", async () => {
    _bancNetzClientSetzen(client({ ...LESEN, netz_automatik_heute: ALT }));
    zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: AN, jetzt: JETZT })); await ruhe();
    const r = zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an: AN, jetzt: JETZT }));
    expect(r.finde((k) => k.props && k.props["data-cockpit"] === "autopilot").length).toBe(0);
    expect(r.allesText()).not.toContain("automatisch erledigt");
  });
  it("schalter : netzVorschlaegeFolgenAn vrai sous la maîtresse (avec tagesbericht:netz), faux sans", () => {
    const karte = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
    schalterLeserSetzen(() => karte);
    const ohne = netzVorschlaegeFolgenAn();
    schalterLeserSetzen(() => ({ ...karte, "zwilling:autopilot_1214": "an" }));
    expect([ohne, netzVorschlaegeFolgenAn()]).toEqual([false, true]);
    schalterLeserSetzen(() => ({ "zwilling:autopilot_1214": "an" }));
    expect(netzVorschlaegeFolgenAn()).toBe(false);
  });
});

describe("③ le texte et le style", () => {
  it("allemand, Std., aucun px hors 1px, aucun #000, aucun select / input date", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/AutopilotKarte.jsx"), "utf8");
    expect(src).not.toMatch(/\b(?!1px)\d+px\b|#000\b|<select|type="(date|time)"/);
    for (const v of Object.values(AUTOPILOT_TEXT)) if (typeof v === "string") expect(v).not.toMatch(/[a-z]+_[a-z]+|Stunden\b/);
    expect(AUTOPILOT_TEXT.einspruchFuss(24)).toContain("24 Std.");
  });
});
