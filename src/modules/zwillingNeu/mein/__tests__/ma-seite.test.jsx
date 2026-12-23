import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { beiDirRechnen, standSetzen, standLeeren } from "../../../zwillingMa/beiDir1222.js";
vi.mock("../../../zwillingMa/quellen.js", () => ({ NETZ_NICHT_LESBAR: "Abläufe: nie lesbar", maAusStamm: () => null, useZwillingQuellen: () => ({ schichten: { ok: true, daten: { faellige: [], bestaetigt: 1 } }, ln: { ok: false, grund: "42501" },
  antraege: { ok: true, daten: { alt: [{ id: "u", typ: "urlaub", status: "beantragt", von: "2030-02-01", erstellt: "2030-01-02" }], sonstige: [] } } }) }));
const { default: MaSeiteTor } = await import("../MaSeiteTor.jsx"), { mehrBekannt } = await import("../../kern/info.js"), { InfoAntworten } = await import("../../../gemeinsam/info/InfoZeile.jsx");
const { MeinStand } = await import("../../../zwillingMa/ZwillingMaAnsicht.jsx"), { default: MaSeite } = await import("../MaSeite.jsx"), { ZnGrosseKarte } = await import("../../kern/Karten.jsx"), { schichtenVon } = await import("../MaSeiteTor.jsx");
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
    standSetzen("ma-1", Z(7)); const h = mit(NEU); expect((h.match(/data-eintrag=/g) || []).length).toBe(5); expect(h.replace(/<!-- -->/g, "")).toContain("Alle zeigen (7)"); expect((h.match(/data-art="haupt"/g) || []).length).toBe(1);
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
  it("« Mehr dazu » nur mit dem, was man weiß; nichts mehr zu sagen: kein Knopf, die Frist bleibt in der Zeile", () => {
    const leer = bild({ stand: beiDirRechnen({ aufgaben: [{ id: "fg", g: 0, verb: "Fahrgemeinschaft: Ich komme?", sub: "Musterstadt", due: "überfällig" }] }) }); expect(leer).not.toMatch(/Mehr dazu|nicht eingetragen/); expect(leer).toContain("überfällig");
    const mit1 = bild({ stand: beiDirRechnen({ aufgaben: [{ id: "ln", g: 0, verb: "Leistungsnachweis offen", sub: "Musterstadt", due: "überfällig", seit: "2030-01-02" }] }) }); expect(mit1).toContain('class="zn-zeile"'); expect(mit1).not.toContain("Mehr dazu");   // la ligne se tait ; la feuille le dit
    const blatt = (x) => renderToStaticMarkup(<ZnGrosseKarte eintrag={{ id: "ln", was: "Leistungsnachweis offen", wann: "überfällig", geste: "Öffnen", schwere: "rot", nurBekannt: true, warumDu: "", ...x }} />);
    expect(blatt({ seit: "2030-01-02" })).toContain("Mehr dazu"); expect(blatt({})).not.toContain("Mehr dazu");
    const nur = mehrBekannt({ id: "ln", was: "x", wann: "überfällig", seit: "2030-01-02", geste: "Öffnen" }), h = renderToStaticMarkup(<InfoAntworten nur={nur} punkt={{}} />);
    expect(h).toContain("seit 02.01.2030, überfällig"); expect(h).not.toMatch(/nicht eingetragen/); expect(nur).toHaveLength(1);
  });
  it("die Abläufe liest ein Mitarbeiter-Konto nie: das ist keine Lücke; eine andere Quelle ohne Antwort schon", () => {
    const kette = (grund) => ({ bereiche: [{ bereich: "netz", titel: "Abläufe", lesbar: false, grund, faeden: [] }, { bereich: "antraege", titel: "Anträge", lesbar: true, faeden: [] }], brueche: [], zusammenfassung: { nichtLesbar: ["netz"] } });
    standSetzen("ma-1", Z(1)); const tor = (g) => renderToStaticMarkup(<MaSeiteTor kette={kette(g)} daten={{ weeks: [] }} meId="ma-1" name="Erika Beispiel" />);
    expect(tor("Abläufe: nie lesbar")).toContain("Gerade ist nichts in Arbeit."); expect(tor("42501")).toContain("Nichts in Arbeit, soweit gelesen.");
  });
  it("eine Zeile je Sache (Chef 23.12.): Titel und Frist; das Detail steht im Blatt; was nur informiert, ist zu und ganz unten", () => {
    const z = { id: "s", g: 0, verb: "Schein erneuern", sub: "sonst fällt deine Schicht weg", due: "dringend" }, h = bild({ stand: { ...beiDirRechnen({ aufgaben: [z] }), nichtGelesen: ["Material"] }, bereiche: [{ faeden: [{ id: "f", am: "buero", titel: "Urlaub", detail: "", zustand: "beantragt" }] }], weiteres: () => null }).replace(/<!-- -->/g, "");
    expect(h).toContain("Schein erneuern"); expect(h).toContain("dringend"); expect(h).not.toContain("sonst fällt deine Schicht weg"); expect(h).toContain("nicht alles gelesen");
    expect(renderToStaticMarkup(<ZnGrosseKarte eintrag={{ id: "s", was: z.verb, wann: z.due, warumDu: z.sub, geste: "Öffnen", nurBekannt: true }} />)).toContain(z.sub);
    expect(h).not.toMatch(/<details[^>]* open/); expect(h.indexOf("zn.ma.danach")).toBeLessThan(h.indexOf("zn.ma.buero")); expect(h).toMatch(/Was das Büro für dich macht<small>1</); expect(h.match(/zn\.(ma\.buero|ma\.ungelesen|weiteres)/g)).toHaveLength(3);
  });
  it("mehrere offene Leistungsnachweise: offen seit dem ältesten, auch wenn die Zeile den neuesten nennt", async () => {
    const { heuteBasis } = await import("../../../ma-design/heuteBasis.js"), ln = heuteBasis({ lnFehlt: [{ datum: "2030-01-15", baustelle: "Musterstadt" }, { datum: "2030-01-22", baustelle: "Musterstadt" }] }).find((z) => z.id === "ln");
    expect([ln.seit, ln.aeltester]).toEqual(["2030-01-22", "2030-01-15"]);
  });
  it("der Ablauf bleibt in der Zeile lesbar; ein zu langer Titel wird gekürzt, die Frist nie", () => {
    const zeile = (verb, sub, due) => bild({ stand: beiDirRechnen({ aufgaben: [{ id: "x", g: 1, verb, sub, due }] }) }).replace(/<!-- -->/g, "").replace(/\u00a0/g, " ");
    expect(zeile("Führerschein verlängern", "Läuft in 12 Tagen ab — dann neu vorzeigen", "bitte prüfen")).toContain("Führerschein verlängern</strong><small><b>läuft in 12 Tagen ab</b>");
    expect(zeile("Schein erneuern", "Läuft am 01.01.2030 ab — sonst fällt deine Schicht weg", "dringend")).toContain("<b>läuft am 01.01. ab</b>");
    const lang = zeile("Bescheinigung über die Unterweisung im Gleisbereich erneuern", "Läuft morgen ab", "dringend"); expect(lang).toContain("…</strong><small><b>läuft morgen ab</b>"); expect(zeile("Mitfahrt klären", "abgesagt", "bitte prüfen")).toContain("<b>bitte prüfen</b>");
  });
  it("ohne gelesenen Plan keine leere Schichtliste", () => { expect(schichtenVon({}, "Erika Beispiel", "ma-1")).toBeNull(); expect(schichtenVon({ weeks: [] }, "Erika Beispiel", "ma-1")).toEqual([]); });
  it("nach 20 s ohne Antwort: « nicht gelesen » und die bisherige Ansicht, nie ein ewiges Lesen", () => {
    const h = bild({ stand: null, zuLange: true, weiteres: () => <p>GESTERN</p> }); expect(h).toContain("nicht gelesen"); expect(h).toContain("GESTERN"); expect(h).not.toContain("werden gelesen");
    const w = bild({ stand: null, weiteres: () => <p>GESTERN</p> }); expect(w).toContain("werden gelesen"); expect(w).not.toContain("GESTERN");
  });
});
