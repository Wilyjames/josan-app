import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { beiDirRechnen, standSetzen, standLeeren } from "../../../zwillingMa/beiDir1222.js";
vi.mock("../../../zwillingMa/quellen.js", () => ({ maAusStamm: () => null, useZwillingQuellen: () => ({ schichten: { ok: true, daten: { faellige: [], bestaetigt: 1 } }, ln: { ok: false, grund: "42501" },
  antraege: { ok: true, daten: { alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2030-02-01", erstellt: "2030-01-02" }], sonstige: [] } } }) }));
const { MeinStand } = await import("../../../zwillingMa/ZwillingMaAnsicht.jsx"), { default: MaSeite } = await import("../MaSeite.jsx"), { schichtenVon } = await import("../MaSeiteTor.jsx");
const KARTE = { "ma:zwilling_einfach_1213": "an", "ma:mein_zwilling_sichtbar_1214": "an" }, NEU = { ...KARTE, "zwilling:nach_planspiel_1223": "an" };
const mit = (k) => { schalterLeserSetzen(() => k); return renderToStaticMarkup(<MeinStand daten={{ weeks: [], stammdaten: { mitarbeiter: [] } }} meId="ma-1" name="Erika Beispiel" />); };
afterEach(() => { schalterLeserSetzen(null); standLeeren(); });
const Z = (n) => beiDirRechnen({ aufgaben: Array.from({ length: n }, (_, i) => ({ id: `t${i}`, g: i ? 1 : 0, verb: `Aufgabe ${i}`, sub: "Musterstadt", due: i ? "offen" : "vor Beginn", tuer: () => {} })) });
const bild = (p) => renderToStaticMarkup(<MaSeite stand={Z(7)} bereiche={[]} schichten={[]} onTun={() => {}} onHeute={() => {}} {...p} />);

describe("Mein digitaler Zwilling, Mitarbeiter (Z1)", () => {
  it("Schlüssel AUS: genau die Ansicht von gestern; AN: die neue Seite, die alte erst auf Wunsch", () => {
    standSetzen("ma-1", Z(2)); const aus = mit(KARTE), an = mit(NEU), plan = mit({ ...KARTE, "planspiel:plan_konzept_1222": "an" });
    expect(aus).toContain('data-anker="zwilling-ma.mein-stand"'); expect(plan).toContain('data-anker="ein-stand"'); expect(plan).not.toContain("ma-zwilling-neu"); expect(aus).not.toContain("ma-zwilling-neu");
    expect(an).toContain('data-anker="ma-zwilling-neu"'); expect(an).toContain("Alles, was über dich läuft"); expect(an).not.toContain('data-anker="ein-stand"');
    expect(mit({ "zwilling:nach_planspiel_1223": "an" })).not.toContain("ma-zwilling-neu");   // sans la carte de Heute : la vue d'hier
  });
  it("dieselbe Liste und dieselbe Zahl wie auf Heute; nie die eines anderen Kontos", () => {
    standSetzen("ma-1", Z(7)); const h = mit(NEU); expect((h.match(/data-eintrag=/g) || []).length).toBe(5); expect(h).toContain("5 von 7"); expect((h.match(/data-art="haupt"/g) || []).length).toBe(1);
    standSetzen("ma-2", Z(3)); expect(mit(NEU)).not.toContain("data-eintrag"); expect(mit(NEU)).toContain("„Heute“ öffnen");
  });
  it("die Präsenz des Teams steht einmal da, auch wenn der Weg sie ebenfalls nennt", () => {
    const r = beiDirRechnen({ aufgaben: [{ id: "praesenz-1", g: 0, verb: "Präsenz deines Teams melden" }], weg: { verb: "Präsenz deines Teams melden", halt: "vorort" } }); expect(r.anzahl).toBe(1);
  });
  it("was das Büro für ihn macht; eine Quelle ohne Antwort ist kein « nichts »", () => {
    standSetzen("ma-1", Z(1)); const h = mit(NEU); expect(h).toContain("Was das Büro für dich macht"); expect(h).toContain("Urlaub"); expect(h).not.toMatch(/42501|nicht lesbar|Lohn/);
    expect(bild({ luecke: true })).toContain("Nichts in Arbeit, soweit gelesen."); expect(bild({ laedt: true })).toContain("Wird gelesen"); expect(bild({ schichten: null })).toContain("Dein Plan ist noch nicht gelesen.");
    expect(bild({ stand: { ...Z(0), nichtGelesen: ["Material"] } })).toContain("Nichts offen, soweit gelesen."); expect(bild({ stand: Z(0) })).toContain("Gerade liegt nichts bei dir."); expect(bild({ stand: null })).not.toMatch(/liegt nichts|Nichts offen/);
  });
  it("ohne gelesenen Plan keine leere Schichtliste", () => { expect(schichtenVon({}, "Erika Beispiel", "ma-1")).toBeNull(); expect(schichtenVon({ weeks: [] }, "Erika Beispiel", "ma-1")).toEqual([]); });
  it("nach 20 s ohne Antwort: « nicht gelesen » und die bisherige Ansicht, nie ein ewiges Lesen", () => {
    const h = bild({ stand: null, zuLange: true, weiteres: () => <p>GESTERN</p> }); expect(h).toContain("nicht gelesen"); expect(h).toContain("GESTERN"); expect(h).not.toContain("werden gelesen");
    const w = bild({ stand: null, weiteres: () => <p>GESTERN</p> }); expect(w).toContain("werden gelesen"); expect(w).not.toContain("GESTERN");
  });
});
