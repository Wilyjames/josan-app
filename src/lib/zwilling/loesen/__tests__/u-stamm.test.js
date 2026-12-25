// JUMEAU-3 (25.12.2026) · der Zwilling löst, Stammdaten und Lager. Erfundenes Haus, keine Datenbank.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { LOESUNGEN, planAdressenSetzen } from "../u-stamm.js"; import { LOESUNGEN as BUERO, kontoWissenSetzen } from "../u-buero.js"; import { teile } from "../u-ressourcen.js";
import { adressenImPlan, stammTueren } from "../u-stamm-tueren.js"; import { knoepfeFuer, loesungenSetzen } from "../register.js"; import { ausfuehren, tuerenSetzen, zuruecknehmen } from "../ausfuehren.js"; import { loesungFehler } from "../vertrag.js";

const jetzt = new Date("2026-12-25T09:00:00Z"), VERW = { drole: "verwaltung", name: "Probe", jetzt }, MAT = { ...VERW, drole: "material" }, LOHN = { ...VERW, drole: "lohn" };
const D = (p, o, grund = "Es fehlt: Baustellen-Adresse.") => ({ id: `bedarf:${p}:${o}`, name: p, grund });
const haus = (plan = []) => { const Z = { sd: { mitarbeiter: [{ id: "m1", name: "Tom Muster", start: "" }], baustellenAdr: { "Testdorf BÜ": "Bahnhof" } }, spur: [], weg: [], stumm: false };
  Z.T = stammTueren({ wochen: async () => plan, stamm: async () => structuredClone(Z.sd), spur: async (z) => { Z.spur.push(z); }, strecken: async (alt, neu) => { Z.weg.push([alt, neu]); }, feld: async (a) => { const m = Z.sd.mitarbeiter[0]; if (m.start !== a.vorher) return { ok: false, refus: { text: "geändert" } }; m.start = a.neu; return { ok: true }; },
    aendern: async (_p, f) => { const n = f(structuredClone(Z.sd)); if (n.refus) return n; if (!Z.stumm) Z.sd = n; return { ok: true }; } }); tuerenSetzen(Z.T); return Z; };
const druck = (loesung, dinge, eingabe, wer = VERW) => ausfuehren({ ursache: "adresse", loesung, dinge, eingabe, wer }), kn = (u, l, w) => knoepfeFuer(u, l, w).knoepfe;
const PLAN = [{ blocks: [{ addr: "Gleisweg 1, 12345 Musterstadt", titles: ["Musterstadt Gbf", "—"] }, { addr: "Weg 2, 23456 Ort", titles: ["A", "B"] }, { addr: "Treffpunkt", titles: ["Testdorf BÜ"] }] }];

beforeEach(() => { loesungenSetzen([...LOESUNGEN, ...BUERO]); planAdressenSetzen({}); });
afterEach(() => { loesungenSetzen(null); tuerenSetzen(null); });

describe("Adresse", () => {
  it("jede Lösung hält den Vertrag", () => { for (const l of LOESUNGEN) expect(loesungFehler(l), l.id).toEqual([]); });
  it("eine Baustelle: direkt eintragen ; mehrere: erst wählen ; jede Zeile direkt ; wer es nicht darf, fragt nach", () => {
    expect(kn("adresse", [D("a", "X"), D("b", "X")], VERW)[0].knopf).toBe("Adresse von X eintragen"); const zwei = knoepfeFuer("adresse", [D("a", "X"), D("b", "Y")], VERW); expect(zwei.knoepfe[0].knopf).toBe("Eine von 2 Adressen eintragen"); expect(zwei.knoepfe[0].eingabe[0].wahl).toEqual([["X", "X", "", "Adresse von X eintragen"], ["Y", "Y", "", "Adresse von Y eintragen"]]);
    expect(zwei.zeilen["bedarf:b:Y"][0]).toMatchObject({ knopf: "Adresse von Y eintragen", kurz: "Eintragen" }); expect(kn("adresse", [D("a", "X")], LOHN).map((k) => k.id)).toEqual(["adresse-fragen", "aufgabe-adresse"]);
  });
  it("eintragen schreibt Text und Felder, behält den Rest, nennt die Baustelle ; Rückgängig stellt genau den alten Text wieder her", async () => {
    const Z = haus(), l = [D("a", "Testdorf BÜ"), D("b", "Testdorf BÜ")], r = await druck("adresse-eintragen", l, { strasse: "Am Damm 4", plz: "34567", ort: "Testdorf" }); expect(r).toMatchObject({ ok: true, namen: ["Testdorf BÜ"] }); expect(r.getan).toHaveLength(2);
    expect(Z.sd.baustellenAdr["Testdorf BÜ"]).toBe("Am Damm 4, 34567 Testdorf"); expect(Z.sd.mitarbeiter).toHaveLength(1); await zuruecknehmen(r.zurueck, r.getan, VERW); expect(Z.sd.baustellenAdr["Testdorf BÜ"]).toBe("Bahnhof"); expect(Z.spur).toHaveLength(2); expect(Z.weg).toEqual([["Bahnhof", "Am Damm 4, 34567 Testdorf"], ["Am Damm 4, 34567 Testdorf", "Bahnhof"]]);
  });
  it("neu, ohne alte Adresse: Rückgängig nimmt den Eintrag weg ; inzwischen geändert: es wird nichts überschrieben", async () => {
    const Z = haus(), e = { strasse: "", plz: "12345", ort: "Neu" }; let r = await druck("adresse-eintragen", [D("a", "Neu Gbf")], e); await zuruecknehmen(r.zurueck, r.getan, VERW); expect(Z.sd.baustellenAdr["Neu Gbf"] || "").toBe("");
    r = await druck("adresse-eintragen", [D("a", "Neu Gbf")], e); Z.sd.baustellenAdr["Neu Gbf"] = "Anders 1, 11111 X"; const z = await zuruecknehmen(r.zurueck, r.getan, VERW); expect(z.ok).toBe(false); expect(Z.sd.baustellenAdr["Neu Gbf"]).toBe("Anders 1, 11111 X");
    expect((await druck("adresse-eintragen", [D("a", "Neu Gbf")], e)).text).toContain("inzwischen eine vollständige");
    const w = await druck("adresse-wahl", [D("a", "P"), D("b", "Q")], { baustelle: "P", ...e }); expect(w.nicht).toEqual([["bedarf:b:Q", "Bei einer Person fehlt noch die Adresse einer anderen Baustelle."]]);
  });
  it("falsche Postleitzahl, stummer Server: es heißt nie « eingetragen »", async () => {
    const Z = haus(); expect((await druck("adresse-eintragen", [D("a", "X")], { plz: "12", ort: "O" })).text).toBe("Die Postleitzahl hat fünf Ziffern."); Z.stumm = true; const r = await druck("adresse-eintragen", [D("a", "X")], { plz: "12345", ort: "O" }); expect(r).toMatchObject({ ok: false, text: "Der Server hat die Adresse nicht angenommen.", zurueck: null });
  });
  it("aus dem Plan: nur vollständige, eindeutige Adressen eines Kastens mit einer Baustelle", async () => {
    expect(adressenImPlan(PLAN, ["Musterstadt Gbf", "A", "Testdorf BÜ"])).toEqual({ "Musterstadt Gbf": "Gleisweg 1, 12345 Musterstadt" }); expect(adressenImPlan([...PLAN, { blocks: [{ addr: "Weg 9, 99999 Z", titles: ["Musterstadt Gbf"] }] }], ["Musterstadt Gbf"])).toEqual({});
    const Z = haus(PLAN), l = [D("a", "Musterstadt Gbf"), D("b", "Testdorf BÜ")]; await Z.T.stammWissen({ dinge: l }); expect(kn("adresse", l, VERW)[0]).toMatchObject({ knopf: "Adresse aus dem Plan übernehmen", n: 1 });
    const r = await druck("adresse-plan", l); expect(r.getan).toEqual(["bedarf:a:Musterstadt Gbf"]); expect(Z.sd.baustellenAdr["Musterstadt Gbf"]).toBe("Gleisweg 1, 12345 Musterstadt");
  });
  it("steht bei der Person nur ein Ort ohne Postleitzahl, wird er ergänzt, und Rückgängig bringt ihn zurück ; eine mit Postleitzahl bleibt unberührt", async () => {
    const Z = haus(), l = [D("m1", "X", "Es fehlt: PLZ/Ort der Startadresse.")], e = { strasse: "", plz: "12345", ort: "Neustadt" }; Z.sd.mitarbeiter[0].start = "Neustadt"; expect(kn("adresse", l, VERW).map((k) => k.id)).toEqual(["adresse-person", "aufgabe-adresse"]);
    const r = await druck("adresse-person", l, e); expect(Z.sd.mitarbeiter[0].start).toBe("12345 Neustadt"); expect((await druck("adresse-person", l, e)).ok).toBe(false); await zuruecknehmen(r.zurueck, r.getan, VERW); expect(Z.sd.mitarbeiter[0].start).toBe("Neustadt");
  });
  it("fehlt die Startadresse der Person, geht sie in die Personalakte ; Rückgängig leert sie wieder", async () => {
    const Z = haus(), l = [D("m1", "X", "Es fehlt: Startadresse.")]; expect(kn("adresse", l, VERW).map((k) => k.id)).toEqual(["adresse-person", "aufgabe-adresse"]); const r = await druck("adresse-person", l, { strasse: "Hof 1", plz: "12345", ort: "O" }); expect(Z.sd.mitarbeiter[0].start).toBe("Hof 1, 12345 O"); await zuruecknehmen(r.zurueck, r.getan, VERW); expect(Z.sd.mitarbeiter[0].start).toBe("");
  });
});
describe("Zeilen unter einer anderen Ursache", () => {
  it("Bestand unter « Ausgabe fehlt »: nachbestellen, auch mit dem Namen des Signals", () => {
    expect(["stoerungen:schirm:artikel:a1", "stoerungen:kompass:bestand_niedrig:a1", "artikel:a1"].map((id) => teile(id))).toEqual(Array(3).fill({ art: "artikel", id: "a1" })); expect(teile("voraus:kompass:fahrzeug_tuev_laeuft_ab:f1")).toEqual({ art: "fahrzeug", id: "f1" }); expect(teile("bedarf:Testdorf BÜ|a1")).toEqual({ art: "bedarf", id: "Testdorf BÜ|a1" });
    expect(kn("lager", [{ id: "stoerungen:schirm:artikel:a1" }, { id: "stoerungen:kompass:bestand_niedrig:a2" }], MAT)[0]).toMatchObject({ id: "lager-bestellen", knopf: "2 Artikel nachbestellen", haupt: true });
  });
  it("« nicht planbar »: Nachweise anfordern ; andere Prüfungen nicht", () => { expect(kn("pruefen", [{ id: "stoerungen:kompass:ma_nicht_planbar:gesamt" }], VERW)[0].id).toBe("pruefen-nachweis"); expect(kn("pruefen", [{ id: "ln-woche:2026-12-14:1:X" }], VERW).map((k) => k.id)).toEqual(["aufgabe-pruefen"]); });
  it("fehlende E-Mail: die Verwaltung liest « meine Liste », die anderen « eintragen lassen »", () => { kontoWissenSetzen({ "zugang:x9": { ohneMail: true } }); const w = (x) => kn("konto", [{ id: "zugang:x9" }], x).map((k) => k.knopf); expect(w(VERW)).toContain("Fehlende E-Mail auf meine Liste"); expect(w({ ...VERW, drole: "chefin" })).toContain("E-Mail eintragen lassen"); });
});
