// 25.12.2026 · « Offener Fall » in Wilys Fenster (zwilling:dossier_1225). Nur erfundene Angaben.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { dossierBeweis, dossierOeffnen, dossierWahl } from "../../../lib/zwilling/dossier1225.js";
import { beweisZeile, dingZeile, gelesenZeile, geloestIst, liegtSatz, schonGedrueckt, wirkungenVon } from "../dossier/sicht.js";
import DossierKarte from "../dossier/DossierKarte.jsx";

const D = (mehr = {}) => dossierOeffnen({ art: "beleg", titel: "2 Tankbelege", ort: "Kraftstoff", dinge: [{ id: "auszahlung:1", name: "Beispiel Ben", tag: "2026-12-19" }, { id: "auszahlung:2", name: "Muster Mia", tag: "2026-12-21" }], loesungen: [{ id: "beleg-erinnern", knopf: "Erinnern", wirkung: "Beide bekommen eine Nachricht.", beste: true }], gelesenAm: "2026-12-25T09:00:00Z", ...mehr });
const am = "2026-12-25T13:05:00Z", b = (ding, stand) => ({ ding, stand, am, quelle: "" });
const bild = (d) => renderToStaticMarkup(<DossierKarte haus={{ lesen: () => d, merken: () => null, hoeren: () => () => {}, wer: () => ({ drole: "chefin", id: "x", jetzt: new Date(am) }) }} />);

describe("der Beweis in einer Zeile", () => {
  it("nichts getan : keine Zeile ; alles nachgelesen : « Gelöst um …, geprüft »", () => {
    expect(beweisZeile(D())).toBeNull(); expect(beweisZeile(dossierBeweis(D(), [b("auszahlung:1", "geprueft"), b("auszahlung:2", "geprueft")]))).toEqual({ satz: "Gelöst um 14:05, geprüft", ton: "ok" });
  });
  it("eingetragen, gesendet, zugesagt bleiben getrennt ; was fehlt, steht dabei ; ein misslungenes Nachlesen ist nie « gelöst »", () => {
    expect(beweisZeile(dossierBeweis(D(), [b("auszahlung:1", "gesendet")])).satz).toBe("1 gesendet, 1 offen, 14:05");
    const x = beweisZeile(dossierBeweis(D(), [b("auszahlung:1", "geprueft"), b("auszahlung:2", "nicht_gelesen")])); expect(x.ton).toBe("unbekannt"); expect(x.satz).not.toMatch(/gelöst/i);
  });
  it("kein zweiter Druck, wenn für alles Gewählte schon etwas getan ist", () => {
    const d = dossierBeweis(D(), [b("auszahlung:1", "gesendet")]); expect(schonGedrueckt(d)).toBe(false); expect(schonGedrueckt(dossierWahl(d, { nur: ["auszahlung:1"] }))).toBe(true);
  });
});
describe("die Karte", () => {
  it("kein Dossier : nichts", () => expect(bild(null)).toBe(""));
  it("jede Sache mit ihrem Haken ; « Fall schließen » ist da", () => { const h = bild(D()); expect(h.match(/type="checkbox"/g)).toHaveLength(2); for (const w of ["2 Tankbelege", "Beispiel Ben", "Muster Mia", "Fall schließen"]) expect(h).toContain(w); });
  it("höchstens ein voller Knopf", () => { expect((bild(D()).match(/loes-ja/g) || []).length).toBeLessThanOrEqual(1); });
  it("alles abgewählt, Probe, geprüft : kein Knopf, und der Grund", () => {
    const leer = bild(dossierWahl(D(), { nur: [] })), probe = bild(D({ modus: "simulation" })), gut = bild(dossierBeweis(D(), [b("auszahlung:1", "geprueft"), b("auszahlung:2", "geprueft")]));
    for (const h of [leer, probe, gut]) expect(h).not.toContain("loes-ja"); expect(leer).toContain("Wähl mindestens eine Sache aus."); expect(probe).toContain("Am Plan ändert sich nichts."); expect(gut).toContain("Gelöst um 14:05, geprüft");
  });
  it("nur, was im Dossier steht", () => { expect(liegtSatz(D())).toBe(""); expect(liegtSatz(D({ liegtBei: { dienst: "kraftstoff", seit: am } }))).toBe("Liegt bei: Kraftstoff, seit 14:05"); expect(dingZeile({ id: "a" }).rest).toBe(""); expect(wirkungenVon(D())).toEqual({ "beleg-erinnern": "Beide bekommen eine Nachricht." }); });
});
it("ein Schlüssel der Datenbank steht nie da ; Zeilen ohne Wort werden gezählt, nicht als leere Kästchen gezeigt", () => {
  const h = bild(D({ dinge: [{ id: "x:1", name: "p-rolle-beispiel" }, { id: "x:2" }] })); expect(h).not.toContain("p-rolle"); expect(h).not.toContain("checkbox"); expect(h).toContain("2 Sachen"); expect(dingZeile({ id: "a", name: "Probst-Probe" }).name).toBe("Probst-Probe");
});
it("Schalter aus : LadeInhalt lädt die Karte nicht", () => { const q = readFileSync("src/modules/wilyPlattform1224/LadeInhalt.jsx", "utf8"); expect(q).toContain("dossierAn() ? <DossierKarte"); expect(q).not.toMatch(/^import .*DossierKarte/m); });
it("« Schon gelöst » bei einer Zusage nur, wenn wirklich zugesagt ist : eine Schicht ohne Leute ist es nicht", () => {
  expect(geloestIst("zusage", { offen: false, gesendet: false })).toBe(false); expect(geloestIst("zusage", { offen: false, zugesagt: true })).toBe(true);
  expect(geloestIst("beleg", { offen: false })).toBe(true); expect(geloestIst("beleg", { offen: true })).toBe(false); expect(geloestIst("beleg", null)).toBe(false);
});
it("die Karte sagt nicht « gelöst », wenn der Person noch die Fahrt oder das Bett fehlt", () => {
  const zu = { offen: false }, z = (l, selbst) => gelesenZeile("person", l, "14:05", selbst);
  expect(z([zu])).toEqual({ satz: "Schon gelöst, 14:05 geprüft", ton: "ok" }); expect(z([zu], true).satz).toBe("Gelöst, 14:05 geprüft");
  expect(z([zu, { offen: false, rest: { fehlt: ["Fahrt"], unklar: [] } }])).toEqual({ satz: "Person eingeteilt · geprüft. Fahrt fehlt noch.", ton: "offen" });
  expect(z([{ offen: false, rest: { fehlt: ["Bett"], unklar: ["Fahrt"] } }]).satz).toBe("Person eingeteilt · geprüft. Bett fehlt noch. Fahrt nicht gelesen.");
  expect(z([zu, { offen: true }])).toBeNull(); expect(z([zu, null])).toBeNull(); expect(z([])).toBeNull();
});
it("jede Zeile sagt zuerst, um wen es geht, dann den Ort ; der Tag aus dem Titel steht nicht noch einmal da", () => {
  const z = dingZeile({ id: "schicht:1", name: "Testdorf BÜ", namen: ["Alba Testmann", "Gesa Platzhalter", "Enno Sandmark"], tag: "2026-12-26" }); expect([z.name, z.wo, z.tag]).toEqual(["Alba Testmann, Gesa Platzhalter +1", "Testdorf BÜ", "26.12.2026"]);
  expect(dingZeile({ id: "a", name: "Alba Testmann", namen: ["Alba Testmann"] })).toMatchObject({ name: "Alba Testmann", wo: "" });
  const h = bild(D({ titel: "Der Vertrag endet am 31.12.2026", ort: "Pension Probe", dinge: [{ id: "vertrag:1", name: "Pension Probe", tag: "2026-12-31" }] })); expect(h.split("31.12.2026")).toHaveLength(bild(D({ titel: "Der Vertrag endet am 31.12.2026", ort: "Pension Probe", dinge: [{ id: "vertrag:1", name: "Pension Probe" }] })).split("31.12.2026").length);
});
