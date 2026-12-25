// MA-1 · 24.12.2026 — Wily fragt das Büro, sagt jeden Abend Bescheid und erklärt, was auf Heute steht. Nur Logik, nichts wird gesendet.
import { describe, it, expect, vi, beforeEach } from "vitest";
const h = vi.hoisted(() => ({ st: null }));
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
vi.mock("../../lib/woche.js", async (o) => { const w = await o(); return { ...w, weekEinsaetze: (x) => (x && x.test ? x.test : w.weekEinsaetze(x)) }; });
vi.mock("../../modules/bestaetigung/repository.js", () => ({ bestaetigungRepository: { list: async () => { if (h.st === "aus") throw new Error("weg"); return { conf: {}, conf2: {} }; } } }));
vi.mock("../../modules/bestaetigung/logic.js", async (o) => ({ ...(await o()), wochenStatus: () => ({ get: () => ({ st: h.st }) }) }));
vi.mock("../../modules/bestaetigung/befehle.js", async (o) => ({ ...(await o()), schichtBestaetigen: vi.fn(async () => ({ auswirkungen: null })) }));
import { nachfrageFuer } from "../../lib/assistent/wissen/fragen/nachfrage1224.js";
import { MA2_GESTEN, bueroFrage, ABEND_SATZ } from "../../modules/assistent/voll1224/ma2.js";
import { maGeste } from "../../modules/assistent/voll1224/ma.js";
import { warumDa, WARUM_DA } from "../../modules/assistent/maWarumDa1224.js";
import { formulieren } from "../../lib/assistent/formulierung.js";
import { folgeLesen } from "../../lib/assistent/wissen/fragen/faden1224.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AuftragKarte from "../../modules/assistent/components/AuftragKarte.jsx";
import { unterwegs } from "../../modules/assistent/unterwegs.js";
import { maTueren } from "../../modules/assistent/voll1224/maTueren.js";
import { offenMerken } from "../../modules/maHeute/offenMerken1224.js";

const M = { maId: "m1", name: "Max Muster", antraege: [] }, geste = (satz) => maGeste(satz), jetzt = new Date("2026-12-24T10:00:00Z");
const lese = (satz, mehr = {}) => geste(satz).lesen({ satz, jetzt, welt: { ma: { ...M, ...(mehr.ma || {}) } }, lesen: { maAbend: async () => (mehr.da === undefined ? [] : mehr.da) } });

describe("gelesen und leer : Wily bietet an, das Büro zu fragen", () => {
  it("wer es einträgt, und eine Frage, die danach wirklich losgeht", () => {
    for (const [id, kopf] of [["ma-f6", "Dein Urlaubsanspruch ist noch nicht eingetragen, deshalb gibt es keinen Rest."], ["ma-f13", "Deine Lohnabrechnung ist noch nicht da."], ["ma-f14", "Für dich ist kein Führerschein hinterlegt."], ["ma-f14", "In deinem Profil ist kein Nachweis hinterlegt."], ["ma-f23", "Auf deinen Namen ist keine Schutzausrüstung eingetragen."],
      ["ma-f22", "In deiner App steht gerade keine Nummer."], ["ma-f28", "Für dich ist keine kommende Schulung eingetragen."], ["ma-f2", "Du hast keine kommende Schicht im Plan, also auch keinen Treffpunkt."], ["ma-f17", "Du hast keine kommende Schicht im Plan."], ["ma-f11", "Es ist keine kommende Schicht für dich geplant."]]) {
      const n = nachfrageFuer(id, { gemessen: true, kopf }); expect([kopf, !!n]).toEqual([kopf, true]); expect(n.frage).toBe("Soll ich das Büro fragen?"); expect(n.sofort).toBe(true); expect(geste(n.satz).id).toBe("ma_frage");
    }
  });
  it("ein freier Tag, eine volle Antwort und « nicht gelesen » : kein Angebot ; was man selbst beantragt, bietet Wily an", () => {
    for (const [id, a] of [["ma-f1", { gemessen: true, kopf: "Wochenende: Du hast keine Schicht im Plan." }], ["ma-f6", { gemessen: true, kopf: "Du hast 2026 noch 30 Tage Urlaub." }], ["ma-f13", { gemessen: false, kopf: "Meine Lohnabrechnungen: noch nicht da" }], ["ma-f21", { gemessen: true, kopf: "Du hast kein Material mehr." }]]) expect(nachfrageFuer(id, a)).toBe(null);
    expect(nachfrageFuer("ma-f27", { gemessen: true, kopf: "Du hast keine Tankanfrage gestellt." })).toMatchObject({ text: "Ja, Tankgeld" }); expect(nachfrageFuer("ma-f16", { gemessen: true, kopf: "Du hast keinen Vorschuss beantragt." }).sofort).toBeUndefined();
  });
});
describe("« Frag das Büro nach meinem Vertrag »", () => {
  it("wird eine Frage in ganzen Sätzen", () => {
    expect(bueroFrage("Frag das Büro nach meinem Vertrag")).toBe("Ich habe eine Frage zu meinem Vertrag."); expect(bueroFrage("Frag mal die Verwaltung, wann mein Vertrag endet")).toBe("Ich möchte wissen, wann mein Vertrag endet.");
    expect(bueroFrage("Frag das Büro nach meinem Urlaubsanspruch: Er ist in der App noch nicht eingetragen")).toBe("Ich habe eine Frage zu meinem Urlaubsanspruch. Er ist in der App noch nicht eingetragen."); expect(bueroFrage("Frag Max nach dem Bus")).toBe("");
  });
  it("geht als Anliegen ins Büro ; dieselbe offene Frage nicht zweimal", async () => {
    const r = await lese("Frag das Büro nach meinem Vertrag"); expect(r.schritt.porte).toBe("maAnliegen"); expect(r.schritt.args.text).toBe("Ich habe eine Frage zu meinem Vertrag");
    expect((await lese("Frag das Büro nach meinem Vertrag", { ma: { antraege: [{ status: "eingereicht", detail: "Ich habe eine Frage zu meinem Vertrag" }] } })).halt).toContain("liegt schon beim Büro"); expect((await lese("Frag das Büro nach meinem Vertrag", { ma: { antraege: [{ status: "genehmigt", detail: "Ich habe eine Frage zu meinem Vertrag" }] } })).schritt).toBeTruthy();
  });
});
describe("« Sag mir jeden Abend, wo ich morgen arbeite »", () => {
  it("19 Uhr, oder die Uhrzeit, die man sagt", async () => {
    for (const [s, u] of [["Sag mir jeden Abend, wo ich morgen arbeite", "19:00"], ["Sag mir jeden Abend um 8, wo ich morgen arbeite", "20:00"], ["Schick mir täglich um 17:30 Uhr meine Schicht von morgen", "17:30"]]) { expect(geste(s).id).toBe("ma_abend"); expect((await lese(s)).schritte).toEqual([expect.objectContaining({ porte: "dauerAnlegen", args: { satz: ABEND_SATZ, rhythmus: { taeglich: true, uhrzeit: u } } })]); }
  });
  it("läuft schon : nichts doppelt ; neue Uhrzeit : die alte endet ; nicht gelesen : nichts", async () => {
    const da = [{ id: "d1", stand: "aktiv", satz: ABEND_SATZ, rhythmus: { taeglich: true, uhrzeit: "19:00" } }]; expect((await lese("Sag mir jeden Abend, wo ich morgen arbeite", { da })).halt).toContain("läuft schon");
    expect((await lese("Sag mir jeden Abend um 20 Uhr, wo ich morgen arbeite", { da })).schritte.map((x) => x.porte)).toEqual(["dauerBeenden", "dauerAnlegen"]); expect((await lese("Sag mir jeden Abend, wo ich morgen arbeite", { da: null })).halt).toContain("laden gerade nicht");
    expect(geste("Sag mir nicht mehr jeden Abend, wo ich morgen arbeite").id).toBe("ma_abend_aus"); expect((await lese("Stopp die Nachricht am Abend", { da })).schritte[0].args.ergebnis).toEqual({ id: "d1" });
  });
  it("andere Sätze bleiben, was sie sind", () => { for (const s of ["Wo arbeite ich morgen?", "Sag mir, wo ich morgen arbeite", "Sag der Disposition, dass ich später komme"]) expect((geste(s) || {}).id || "").not.toMatch(/ma_abend|ma_frage/); expect(MA2_GESTEN.length).toBeGreaterThan(8); });
});
describe("« Warum steht das da? »", () => {
  const F = (kopf, o = {}) => ({ kopf, ...o }), o = { maId: "m1", F, heute: { id: "heute" } }; beforeEach(() => offenMerken("m1", [], false));
  it("eine Sache : ihr Grund ; mehrere : welche ; keine und nicht gelesen sind zwei Antworten", () => {
    expect(warumDa("Warum steht das da?", o).kopf).toContain("lädt gerade nicht"); offenMerken("m1", [], true); expect(warumDa("Warum steht das da?", o).kopf).toBe("Auf Heute ist gerade nichts offen.");
    offenMerken("m1", [{ id: "psa-1", verb: "PSA & Kleidung bestätigen", sub: "8 Punkte" }], true); expect(warumDa("Warum steht das da?", o)).toMatchObject({ kopf: "PSA & Kleidung bestätigen: 8 Punkte." }); expect(warumDa("Warum steht das da?", o).mehr[0]).toContain("Nach deiner Bestätigung geht die Zeile weg");
    offenMerken("m1", [{ id: "psa-1", verb: "PSA & Kleidung bestätigen" }, { id: "ln", verb: "Leistungsnachweise offen", sub: "4" }], true); const w = warumDa("Warum steht das da?", o); expect(w.frage).toBe("Welche meinst du?"); expect(warumDa(w.chips[1].frage, o).mehr[0]).toContain("Leistungsnachweis"); expect(WARUM_DA.test("Warum ist die Ampel rot?")).toBe(false);
  });
});
describe("der Satz auf dem Schirm", () => {
  const n = nachfrageFuer("ma-f13", { gemessen: true, kopf: "Deine Lohnabrechnung ist noch nicht da." }), f = formulieren({ antwort: { art: "wissen", titel: "Lohn", gemessen: true, kopf: "Deine Lohnabrechnung ist noch nicht da.", nachfrage: n }, frage: { id: "ma-f13" } });
  it("wer, Frage, ein Knopf ; « Ja » schickt den Satz los, « Nein » lässt es", () => {
    if (!f.nachfrage) throw new Error(JSON.stringify(f)); expect(f.saetze.map((x) => x.text).slice(-2)).toEqual([n.wer, "Soll ich das Büro fragen?"]); expect(f.vorschlaege).toEqual([{ text: n.text, frage: n.satz, sofort: true }]);
    const o = { kontext: { drole: null }, welt: { ma: M }, faden: [{ id: "a", f }], jetzt }; expect(unterwegs("Ja", o)).toMatchObject({ satz: n.satz, sofort: true }); expect(unterwegs("Nein", o).f.saetze[0].text).toBe("Gut, ich frage nicht.");
  });
  it("« warum? » wiederholt das Angebot nicht ; nach einem Nein gilt « Warum steht das da? » wieder für Heute", () => {
    const G = { kopf: "Dein Urlaubsanspruch ist noch nicht eingetragen.", zeilen: ["Den Anspruch trägt die Verwaltung ein.", "Soll ich das Büro fragen?"], quelle: "Mein Urlaubskonto" }, z = { drole: null };
    expect(JSON.stringify(folgeLesen("Warum?", G, { z }))).not.toContain("Soll ich"); expect(folgeLesen("Warum steht das da?", { kopf: "Gut, ich mache nichts.", zeilen: [] }, { z })).toBe(null);
  });
  it("schon erledigt : ruhige Karte ohne Ja und ohne Nein", () => {
    const h = renderToStaticMarkup(createElement(AuftragKarte, { befehl: { auftrag: { titel: "Schicht bestätigen", vorschau: [] }, wartetAufJa: true, blockiert: true, buero: true, entwurf: { art: "x", zeilen: [["Schicht", "morgen"]] }, pruefungen: [{ art: "halt", stand: "verweigert", text: "Alles ist schon bestätigt.", fertig: true }] }, onJa: () => {}, onNein: () => {} }));
    expect(h).toContain("Schon erledigt"); expect(h).not.toContain("so nicht möglich"); expect(h).not.toContain("befehl.nein"); expect(h).not.toContain("befehl.ja");
  });
});
describe("« Ausgeführt » erst nach dem Nachlesen", () => {
  const e = { id: "fr", tag: 4, von: "07:00", bis: "15:00", name: "Max Muster", maId: "m1", baustelle: "Fulda", block: 0, status: "geplant" }, week = { tag: "KW01", monday: "2027-01-04", blocks: [], test: [e] };
  const tuer = maTueren({ name: "Max Muster", me: { id: "m1" }, nurLesen: false, data: { weeks: [week] } }), ja = () => tuer.maSchichtBestaetigen({ weekTag: "KW01", sid: "fr" });
  it("steht im Plan : ok ; steht nicht da : ehrlich gesagt ; nicht lesbar : zweimal versucht, dann gesagt", async () => {
    h.st = "bestaetigt"; expect(await ja()).toEqual({ ok: true }); h.st = "offen"; expect(await ja()).toMatchObject({ ok: false }); expect(JSON.stringify(await ja())).toContain("steht noch nicht im Plan"); h.st = "aus"; expect(JSON.stringify(await ja())).toContain("noch nicht im Plan nachlesen");
  });
});
describe("die Glocke am Abend", () => { it("der Klick liest die Woche neu", async () => { const { glockeNeuLesen, maZielTab } = await import("../../modules/notifications/maZiel.js"); const g = []; const n = { typ: "schicht_morgen_abend", ziel: { tab: "plan", weekTag: "W1", block: 0, tag: 4 } }; glockeNeuLesen(n, { zustand: (k) => g.push(k) }); expect(g).toEqual([["plan:week:W1", "state:wa"]]); expect(maZielTab(n.ziel)).toBe("plan"); }); });
