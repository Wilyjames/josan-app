// Z4 (24.12.2026) · der Zwilling löst : Lohn-Monat und andere Stunden. Erfundene Welt ; das Haus (Lesen und Schreiben) ist nachgebaut, die Regeln sind die echten.
import { afterEach, describe, expect, it, vi } from "vitest";
import { LOESUNGEN, LOHN_LOESEN_TUER, lohnDing } from "../u-lohn.js";
import { ergebnisRein } from "../ausfuehren.js"; import { knoepfeFuer } from "../register.js";
import { lohnLoesenTueren } from "../u-lohn-tueren.js";

const JETZT = Date.parse("2026-12-24T12:00:00+01:00"), LO = { drole: "lohn", name: "Test Lohn" }, EL = { drole: "einsatzleiter", name: "Test Leitung" };
const s = (maId, name, datum, m = {}) => ({ maId, name, datum, baustelle: "Test Strecke Nord", ...m });
const fall = (id, m = {}) => ({ id, sid: `sid-${id}`, tag: "2026-12-08", monat: "2026-12", person: { name: `Test ${id}`, maId: `ma-${id}` }, baustelle: "Test Strecke Nord", minuten: 660, vorschlag: 660, diff: 60, einzeln: "", zu: false, ...m });
function haus({ offen = {}, aktuell = "stunden", schritte = {}, stunden = [], faelle = [], ohne = [] } = {}) {
  const tat = [], liste = faelle.map((f) => ({ ...f }));
  const alle = ["stunden", "abwesenheit", "pruefung", "freigabe"].map((id) => ({ id, name: id, stand: "offen", grund: [`${id} offen`], geste: { text: "Öffnen", view: "lohnauto", lohnSeg: "monat", anker: null }, personen: [], ...(schritte[id] || {}) }));
  const setz = (id, m) => { Object.assign(liste.find((f) => f.id === id), m); };
  return { tat, liste, jetzt: () => JETZT, ohneKonto: async () => ohne,
    monat: async () => ({ D: { darf: true, monat: "2026-12", offen: { istFehlt: [], istOffen: [], bestaetigung: [], ...offen }, stunden: async () => stunden }, kette: { aktuell: alle.find((x) => x.id === aktuell) || null, schritte: alle } }),
    anforderungen: async () => ({ stellen: async (a) => { tat.push(["anfrage", a]); return { neu: true }; }, zurueckziehen: async (id) => tat.push(["zurueckgezogen", id]) }),
    klaerung: async () => ({ liste: async () => liste, fragen: async (id, f) => { tat.push(["frage", id, f]); setz(id, { status: "Frage gesendet" }); }, geklaert: async (id, e) => { tat.push(["geklaert", id, e]); setz(id, { status: "geklärt" }); }, freigeben: async (id) => { tat.push(["frei", id]); setz(id, { status: "für Lohn freigegeben" }); }, freigabeZuruecknehmen: async (id) => tat.push(["wieder", id]) }),
    freigaben: async () => ({ loehneFreigeben: async ({ wahl, ...p }) => { const w = await wahl(); if (w.abbruch) return w.abbruch; tat.push(["loehne", { ...p, monat: w.D.monat, ids: w.ids, bruttos: w.bruttos }]); return { ok: true, neu: w.ids.map((id) => [id, "ts"]) }; }, loehneFreigebenZurueck: async (p) => { tat.push(["loehneZurueck", p]); return { ok: true }; } }),
    abrechnen: async ({ faelle: l, kategorie, text, geschrieben }) => { tat.push(["abrechnen", l.map((f) => [f.id, f.minuten]), kategorie, text]); for (const f of l) geschrieben(f, { id: `ab-${f.id}` }); return { fertig: l.map((f) => f.id), nicht: [] }; },
    zeitbefund: async () => ({ abrechnungZuruecknehmen: async (p) => tat.push(["abrechnungWeg", p.id, p.abrechnungId]) }),
    koordination: async () => ({ todoSpeichern: async (t) => { tat.push(["aufgabe", t]); return { id: "t1" }; }, uebersicht: async () => ({ todos: [{ id: "t1", status: "offen" }] }), todoLoeschen: async (id) => tat.push(["aufgabeWeg", id]) }) };
}
const anfragen = (H) => H.tat.filter((x) => x[0] === "anfrage").map((x) => x[1]);
afterEach(() => vi.restoreAllMocks());

describe("Der Zwilling löst · Lohn", () => {
  it("jede Lösung hat ihre Tür, ein Hauptknopf je Ursache, und kein Knopf ist je ohne Lösung", () => {
    const T = lohnLoesenTueren(haus()); for (const l of LOESUNGEN) expect(typeof T[l.porte], l.id).toBe("function"); expect(Object.values(LOHN_LOESEN_TUER).every((t) => T[t])).toBe(true);
    for (const u of ["lohn", "stunden"]) expect(LOESUNGEN.filter((l) => l.ursache === u && l.haupt && !["stunden-anfordern", "lohn-freigeben"].includes(l.id))).toHaveLength(1);   // diese zwei gelten für andere Dinge (eine Schicht, der Schritt Freigabe)
    for (const [u, id] of [["lohn", "haus:lohn"], ["lohn", "zahl:lohn"], ["lohn", "lohnschritt:stunden"], ["lohn", "klaerung:k1"], ["lohn", "lohnperson:ma-1"], ["stunden", "kompass:lohn_ist_abweichung:alle"]]) expect(LOESUNGEN.filter((l) => l.ursache === u && l.recht && l.passt(id)).length, id).toBeGreaterThan(0);
  });
  it("die Zahl im Knopf : je Schicht, und bei der einen Zeile für alle die gelesene Zahl oder keine", () => {
    const k = LOESUNGEN.find((l) => l.id === "stunden-ist").knopf; expect(k(1, ["kompass:lohn_ist_abweichung:x"])).toBe("Ist-Stunden übernehmen"); expect(k(3, ["a", "b", "c"].map((x) => `kompass:lohn_ist_abweichung:${x}`))).toBe("Bei 3 Schichten die Ist-Stunden übernehmen");
    expect(k(1, [{ id: "kompass:lohn_ist_abweichung:alle", daten: { anzahl: 17 } }])).toBe("Bei 17 Schichten die Ist-Stunden übernehmen"); expect(k(1, ["kompass:lohn_ist_abweichung:alle"])).toBe("Überall die Ist-Stunden übernehmen");
    expect(lohnDing("gruppe:lohn_ist_abweichung|2026-12")).toEqual({ art: "stunden", schluessel: "monat:2026-12" }); expect(lohnDing("haus:lohn").art).toBe("monat");
  });
  it("freigeben : der Monat, beim Druck schon gelesen, gilt für diesen einen Druck ; ungelesen oder ohne Recht zählt er nicht", async () => {
    const bereit = { stand: "offen", bereite: [{ mitarbeiterId: "ma-1", name: "Test A", brutto: 10 }] }, H = haus({ schritte: { freigabe: bereit } }), lies = H.monat; let n = 0, tot = false;
    H.monat = async () => { n += 1; const M = await lies(); return tot ? { ...M, kette: { ...M.kette, schritte: M.kette.schritte.map((x) => ({ ...x, stand: "nicht_gelesen" })) } } : M; };
    const T = lohnLoesenTueren(H), F = LOHN_LOESEN_TUER.FREI, d = { dinge: ["lohnschritt:freigabe"] };
    await T[`${F}Vorab`](d, EL); expect(n).toBe(0); await T[`${F}Vorab`](d, LO); expect([n, H.tat.length]).toEqual([1, 0]);
    expect((await T[F](d, LO)).getan).toEqual(["lohnschritt:freigabe"]); expect(n).toBe(1); await T[F](d, LO); expect(n).toBe(2);
    await T[`${F}Vorab`](d, LO); await T[`${F}Vorab`](d, LO); expect(n).toBe(3); await T[F](d, LO); expect(n).toBe(3); n = 2;   // der Knopf erscheint und wird gleich gedrückt : ein Lesen, nicht zwei
    tot = true; await T[`${F}Vorab`](d, LO); tot = false; expect((await T[F](d, LO)).getan).toEqual(["lohnschritt:freigabe"]); expect(n).toBe(4);
  });
  it("nächster Schritt « Stunden » : je Person eine Anfrage mit ihren eigenen Schichten, und zurück", async () => {
    const H = haus({ offen: { istFehlt: [s("ma-1", "Test A", "2026-12-08"), s("ma-1", "Test A", "2026-12-09"), s("ma-2", "Test B", "2026-12-09"), s("ma-3", "Test C", "2026-12-09")] }, ohne: ["ma-3"] }), T = lohnLoesenTueren(H), r = await T.lohnNaechsterSchritt({ dinge: ["haus:lohn"] }, LO);
    expect(anfragen(H).map((a) => a.an)).toEqual([["ma:ma-1"], ["ma:ma-2"]]); expect(anfragen(H)[0].details.text).toContain("08.12.2026"); expect(anfragen(H)[0].details.text).toContain("09.12.2026"); expect(r.getan).toEqual(["haus:lohn"]); expect(r.text).toContain("2 Personen"); expect(r.text).toContain("Test C: hat kein Konto");
    await T[r.zurueck.porte](r.zurueck.args, LO); expect(H.tat.filter((x) => x[0] === "zurueckgezogen")).toHaveLength(2);
  });
  it("Ist-Zeiten da : die Bestätigungen, nie wer schon abgelehnt hat ; danach die Einsatzleitung, ohne Namen und Betrag", async () => {
    const H = haus({ offen: { bestaetigung: [s("ma-1", "Test A", "2026-12-08"), s("ma-2", "Test B", "2026-12-08", { abgelehnt: true }), s("ma-4", "Test D", "2026-12-28")] } }); await lohnLoesenTueren(H).lohnNaechsterSchritt({ dinge: ["zahl:lohn"] }, LO); expect(anfragen(H).map((a) => a.an[0])).toEqual(["ma:ma-1"]);
    const G = haus({ schritte: { stunden: { personen: [{ maId: "ma-1", name: "Test Geheim" }] } } }), T = lohnLoesenTueren(G), r = await T.lohnNaechsterSchritt({ dinge: ["haus:lohn"] }, LO), t = G.tat.find((x) => x[0] === "aufgabe")[1]; expect(t.besitzerRolle).toBe("einsatzleiter"); expect(JSON.stringify(t)).not.toMatch(/Geheim|€|\d,\d\d/u);
    await T[r.zurueck.porte](r.zurueck.args, LO); expect(G.tat.at(-1)).toEqual(["aufgabeWeg", "t1"]);
  });
  it("« Nächsten Schritt erledigen » steht nur da, wo er mehr als einen Satz bringt ; nicht gelesen : er bleibt", async () => {
    const mit = (o) => lohnLoesenTueren(haus(o)).lohnSchrittKann({ dinge: ["haus:lohn"] }, LO); expect(await mit({ aktuell: "stunden" })).toEqual(["haus:lohn"]);
    expect(await mit({ aktuell: "pruefung", schritte: { pruefung: { grund: ["165 Schichten haben keinen Stundensatz"] } } })).toEqual([]);
    const H = haus(); H.monat = async () => null; expect(await lohnLoesenTueren(H).lohnSchrittKann({ dinge: ["haus:lohn"] }, LO)).toBeNull();
  });
  it("ein Schritt, den nur ein Mensch im Lohn entscheidet, öffnet seine Stelle und tut nichts", async () => { const H = haus({ aktuell: "pruefung" }), r = await lohnLoesenTueren(H).lohnNaechsterSchritt({ dinge: ["haus:lohn"] }, LO); expect(H.tat).toEqual([]); expect(r.getan).toEqual([]); expect(r.oeffnen.view).toBe("lohnauto"); });
  it("Prüfung mit fehlenden Stundensätzen : je Person ihr Knopf, die meisten Schichten zuerst, und die Stelle mit ihrem Monat ; ohne Lücke bleibt nur die Stelle", async () => {
    const H = haus({ aktuell: "pruefung" }), m = H.monat, rows = [{ name: "Test A", maId: "ma-1", ohneSatz: 2 }, { name: "Test B", ohneSatz: 5 }, { name: "Test C", maId: "ma-3", ohneSatz: 0 }, { name: "Test D", ohneSatz: 1 }]; H.person = async (_sd, A) => (A.name === "Test D" ? null : { id: A.maId || "ma-9", name: A.name }); H.monat = async () => { const x = await m(); return { ...x, D: { ...x.D, res: { rows } } }; };
    const r = ergebnisRein(await lohnLoesenTueren(H).lohnNaechsterSchritt({ dinge: ["lohnschritt:pruefung"] }, LO), ["lohnschritt:pruefung"]); expect(H.tat).toEqual([]); expect(r.ok).toBe(false); expect(r.text).toMatch(/^3 Personen haben im Lohn-Monat 12\.2026 keinen Stundensatz \(Stand \d\d:\d\d\)\. Trag ihn hier ein\. Nicht im Personal: Test D\.$/u); expect(r.oeffnen).toMatchObject({ view: "lohnauto", monat: "2026-12" });
    expect(r.weiter.dinge.map((d) => [d.id, d.name])).toEqual([["lohnschritt:satz:ma-9:2026-12-01", "Test B"], ["lohnschritt:satz:ma-1:2026-12-01", "Test A"]]); expect(knoepfeFuer("lohn", [r.weiter.dinge[0]], LO).knoepfe.find((k) => k.haupt)).toMatchObject({ id: "lohn-satz-person", knopf: "Stundensatz eintragen" });
    rows.length = 0; const leer = ergebnisRein(await lohnLoesenTueren(H).lohnNaechsterSchritt({ dinge: ["lohnschritt:pruefung"] }, LO), ["lohnschritt:pruefung"]); expect(leer.weiter).toBe(undefined); expect(leer.oeffnen.view).toBe("lohnauto");
  });
  it("nicht gelesen ist nicht « nichts offen » ; ohne Recht wird nichts gelesen und nichts geschrieben", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {}); const H = haus(); H.monat = async () => { throw new Error("weg"); }; for (const p of ["lohnNaechsterSchritt", "lohnIstAnfordern", "lohnFertigeFreigeben", "lohnStundenEntscheiden"]) { const r = await lohnLoesenTueren(H)[p]({ dinge: ["haus:lohn"], wahl: "ist" }, LO); expect(r.getan, p).toEqual([]); expect(r.text, p).toContain("nicht gelesen"); }
    const G = haus(); G.monat = async () => { throw new Error("darf nicht lesen"); }; for (const l of LOESUNGEN) { const r = await lohnLoesenTueren(G)[l.porte]({ dinge: ["haus:lohn"], entscheidung: "x" }, { ...EL, drole: "verwaltung" }); expect(r.text, l.id).toContain("Dein Profil"); } expect(G.tat).toEqual([]);
  });
  it("Freigabe : nur wer fertig ist, und zurück", async () => {
    const H = haus({ schritte: { freigabe: { bereite: [{ mitarbeiterId: "ma-1", name: "Test A", brutto: 10 }, { mitarbeiterId: "ma-2", name: "Test B", brutto: 11 }] } } }), T = lohnLoesenTueren(H), r = await T.lohnFertigeFreigeben({ dinge: ["lohnperson:ma-2"] }, LO); expect(H.tat[0][1].ids).toEqual(["ma-2"]); expect(r.text).toContain("1 Lohn für 12.2026 freigegeben");
    await T[r.zurueck.porte](r.zurueck.args, LO); expect(H.tat.at(-1)[1].ergebnis.neu).toEqual([["ma-2", "ts"]]); expect((await lohnLoesenTueren(haus()).lohnFertigeFreigeben({ dinge: ["haus:lohn"] }, LO)).getan).toEqual([]);
  });
  it("Klärung : alle ungefragten des Monats, kein Betrag in der Frage ; geklärt gibt frei und geht zurück", async () => {
    const f = [{ id: "k1", monat: "2026-12", status: "Klärung erforderlich", grund: "Schicht ohne Nachweis" }, { id: "k2", monat: "2026-12", status: "Klärung erforderlich", grund: "Es fehlen 120,00 €" }, { id: "k3", monat: "2026-12", status: "Frage gesendet", grund: "x" }, { id: "k4", monat: "2026-11", status: "Klärung erforderlich", grund: "x" }];
    const H = haus({ faelle: f }), T = lohnLoesenTueren(H), r = await T.lohnKlaerungFragen({ dinge: ["haus:lohn"] }, LO); expect(H.tat.map((x) => x[1])).toEqual(["k1", "k2"]); expect(H.tat[1][2]).not.toContain("120"); expect(r.text).toContain("2 Klärungen");
    expect((await T.lohnKlaerungGeklaert({ dinge: ["klaerung:k1"], entscheidung: "" }, LO)).getan).toEqual([]); const g = await T.lohnKlaerungGeklaert({ dinge: ["klaerung:k1"], entscheidung: "Schicht war da" }, LO); expect(H.tat.slice(-2).map((x) => x[0])).toEqual(["geklaert", "frei"]); await T[g.zurueck.porte](g.zurueck.args, LO); expect(H.tat.at(-1)).toEqual(["wieder", "k1"]);
    expect((await T.lohnKlaerungFragen({ dinge: ["klaerung:weg"] }, LO)).nicht[0][1]).toContain("nicht mehr offen");
  });
  it("Ist übernehmen : genau die gezeigte Schicht ; was einzeln zu entscheiden ist, bleibt mit seinem Grund ; und zurück", async () => {
    const H = haus({ stunden: [fall("a"), fall("b", { einzeln: "Der Tag liegt unter 8 Stunden: einzeln entscheiden" }), fall("c", { zu: true })] }), T = lohnLoesenTueren(H), id = "kompass:lohn_ist_abweichung:sid-a", r = await T.lohnStundenEntscheiden({ dinge: [id], wahl: "ist" }, LO);
    expect(H.tat[0][1]).toEqual([["a", 660]]); expect(r.getan).toEqual([id]); await T[r.zurueck.porte](r.zurueck.args, LO); expect(H.tat.at(-1)).toEqual(["abrechnungWeg", "a", "ab-a"]);
    const x = await T.lohnStundenEntscheiden({ dinge: ["kompass:lohn_ist_abweichung:alle"], wahl: "ist" }, LO); expect(x.getan).toEqual([]); expect(x.nicht).toHaveLength(2); expect(x.text).toContain("Bei 1 Schicht die Ist-Stunden übernommen"); expect(x.text).toContain("2 Schichten bleiben offen");
  });
  it("Nachfragen steht nur da, wo jemand antworten kann ; nicht gelesen : der Knopf bleibt", async () => {
    const stunden = [fall("a"), fall("b")], je = ["a", "b"].map((x) => `kompass:lohn_ist_abweichung:sid-${x}`), kann = (m, dinge) => lohnLoesenTueren({ ...haus({ stunden }), ...m }).lohnNachfragenKann({ dinge }, LO);
    expect(await kann({ ohneKonto: async () => ["ma-a"] }, je)).toEqual([je[1]]); expect(await kann({ ohneKonto: async () => ["ma-a"] }, ["kompass:lohn_ist_abweichung:alle"])).toEqual(["kompass:lohn_ist_abweichung:alle"]); expect(await kann({ ohneKonto: async () => ["ma-a", "ma-b"] }, je)).toEqual([]);
    expect(await kann({ ohneKonto: async () => null }, je)).toBe(null); expect(await kann({ ohneKonto: async () => { throw new Error("weg"); } }, je)).toBe(null); expect(Array.isArray(await kann({ monat: async () => null }, je))).toBe(false);
  });
  it("Plan übernehmen schreibt die Minuten des Plans ; Nachfragen geht an die Person dieser Schicht", async () => {
    const H = haus({ stunden: [fall("a"), fall("b", { monat: "2026-11" })] }), T = lohnLoesenTueren(H); await T.lohnStundenEntscheiden({ dinge: ["gruppe:lohn_ist_abweichung|2026-12"], wahl: "plan" }, LO); expect(H.tat[0][1]).toEqual([["a", 600]]);
    const r = await T.lohnStundenNachfragen({ dinge: ["kompass:lohn_ist_abweichung:sid-b"] }, LO); expect(anfragen(H).map((a) => a.an[0])).toEqual(["ma:ma-b"]); expect(r.text).toContain("1 Person nach ihren Zeiten gefragt"); expect((await T.lohnStundenNachfragen({ dinge: ["kompass:lohn_ist_abweichung:weg"] }, LO)).text).toContain("schon entschieden");
  });
});
