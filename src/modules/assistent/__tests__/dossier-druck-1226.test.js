// SMART-1 · 26.12.2026 — nach dem Druck weiß Wily, was in der Quelle nachgelesen wurde (Concept 2, n° 10). Alles erfunden.
import { describe, it, expect, beforeEach } from "vitest";
import { dossierFrage, dossierSagt } from "../dossierGespraech1225.js";
import { dossierRein } from "../../../lib/zwilling/dossier1225.js";
import { erledigtLeer, erledigtLegen, gedrucktVon, schluessel } from "../../../components/loesen/erledigt.js";
const WER = { drole: "einsatzleiter", id: "p1" }, D = dossierRein({ art: "person", titel: "Schicht ohne Person", dinge: [{ id: "schicht:2026-12-28:0-0", name: "Testdorf", tag: "2026-12-28" }, { id: "schicht:2026-12-28:0-1", name: "Testdorf", tag: "2026-12-29" }] });
const [A, B] = D.dinge, drueck = (ursache, dinge, mehr) => erledigtLegen(schluessel(ursache, dinge, WER), { ok: true, getan: dinge.map((x) => x.id), nicht: [], text: "Person eingetragen", ...mehr });
const sagt = () => dossierFrage("ist das erledigt?", D, { jetzt: new Date("2026-12-26T12:00:00Z"), gedrueckt: gedrucktVon(WER) }).f.saetze.map((x) => x.text);
beforeEach(erledigtLeer);
describe("« ist das erledigt? » nach dem Druck", () => {
  it("nichts gedrückt : noch offen", () => expect(sagt()).toEqual(["Nein, das ist noch offen."]));
  it("alles geprüft : ja, mit der Uhrzeit des Beweises", () => { drueck("person", [A, B], { beweis: { stand: "geprueft", satz: "Gelöst um 14:05 · geprüft" } }); expect(sagt()).toEqual(["Ja. Ich habe nachgelesen: Es ist geregelt.", "Gelöst um 14:05 · geprüft."]); });
  it("die Person steht, die Fahrt fehlt : nicht « geregelt »", () => { drueck("person", [A, B], { beweis: { stand: "geprueft", rest: "x", satz: "Person eingeteilt · geprüft. Fahrt fehlt noch." } }); expect(sagt()).toEqual(["Noch nicht ganz.", "Person eingeteilt · geprüft. Fahrt fehlt noch."]); });
  it("nur ein Teil, in der Stadt unter anderem Namen gedrückt : der Rest steht mit Tag da", () => { drueck("absage", [A], { beweis: { stand: "geprueft", satz: "Gelöst um 14:05 · geprüft" } }); const s = sagt(); expect(s[0]).toBe("1 von 2 Sachen sind angestoßen."); expect(s[2]).toMatch(/^Noch offen: Testdorf · .*29\.12\.2026\.$/); });
  it("kein Leser, noch beim Lesen, zurückgenommen, wieder offen", () => {
    drueck("person", [A, B]); expect(sagt()).toEqual(["Noch nicht ganz.", "Person eingetragen. Nachgelesen habe ich das nicht."]);
    drueck("person", [A, B], { beweis: { stand: "liest", satz: "Wird nachgelesen …" } }); expect(sagt()[1]).toBe("Ich lese gerade nach.");
    drueck("person", [A, B], { zurueckgenommen: true }); expect(sagt()).toEqual(["Nein, das ist noch offen."]);
    drueck("person", [A, B], { beweis: { stand: "offen", satz: "Wieder offen: Hier fehlt noch jemand." } }); expect(sagt()).toEqual(["Nein, das ist noch offen.", "Wieder offen: Hier fehlt noch jemand."]);
  });
});
describe("« Ist das erledigt? » ohne Dossier : der letzte Druck", () => {
  const frag = (o = {}) => { const r = dossierSagt("Ist das erledigt?", { faden: [], dossier: null, gedrueckt: gedrucktVon(WER), jetzt: new Date(Date.now() + 1000), ...o }); return r && r.f ? r.f.saetze.map((x) => x.text) : null; };
  it("nichts gedrückt : dazu weiß ein anderer mehr", () => expect(frag()).toBe(null));
  it("beim Lesen, geprüft, mit Rest", () => {
    drueck("fahrzeug", [A], { text: "Ersatzfahrzeug für Ada Muster: XX-UE 107", beweis: { stand: "liest", satz: "Wird nachgelesen …" } }); expect(frag()).toEqual(["Noch nicht ganz.", "Ersatzfahrzeug für Ada Muster: XX-UE 107.", "Ich lese gerade nach."]);
    drueck("fahrzeug", [A], { text: "Ersatzfahrzeug für Ada Muster: XX-UE 107", beweis: { stand: "geprueft", satz: "Gelöst um 14:05 · geprüft" } }); expect(frag()).toEqual(["Ja. Ich habe nachgelesen: Es ist geregelt.", "Ersatzfahrzeug für Ada Muster: XX-UE 107.", "Gelöst um 14:05 · geprüft."]);
    drueck("fahrzeug", [A], { nicht: [[B.id, "kein Fahrzeug frei"]], beweis: { stand: "geprueft", satz: "Gelöst um 14:05 · geprüft" } }); expect(frag()[0]).toBe("Noch nicht ganz."); expect(frag().at(-1)).toBe("Eine Sache ist noch offen.");
  });
  it("seitdem über anderes geredet, oder eine Stunde her : nicht mehr gemeint", () => {
    drueck("fahrzeug", [A]); const spaeter = { zeit: new Date(Date.now() + 500).toISOString(), text: "Wer arbeitet morgen?", f: { saetze: [{ text: "Drei Personen." }] } };
    expect(frag({ faden: [spaeter] })).toBe(null); expect(frag({ jetzt: new Date(Date.now() + 36e5) })).toBe(null);
  });
  it("zurückgenommen : nicht mehr gemeint", () => { drueck("fahrzeug", [A], { zurueckgenommen: true }); expect(frag()).toBe(null); });
});
