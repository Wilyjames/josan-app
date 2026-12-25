// JUMEAU-2 (25.12.2026) · Fahrgemeinschaft und Aufgaben : jedes Ding hat seinen echten Knopf, jeder Druck schreibt durch die Tür der App, jeder Rückweg geht.
import { afterAll, beforeEach, describe, it, expect } from "vitest";
import { knoepfeFuer } from "../register.js";
import { LOESUNGEN } from "../u-fahrt.js"; import { FA_HAUS, TUEREN } from "../u-fahrt-tueren.js";
import { LOESUNGEN as TL } from "../u-todo.js"; import { TODO_HAUS, TUEREN as TT } from "../u-todo-tueren.js";
import { berlinTag, berlinTagPlus } from "../../../dates.js";
const echt = { ...FA_HAUS }, echtT = { ...TODO_HAUS }; afterAll(() => { Object.assign(FA_HAUS, echt); Object.assign(TODO_HAUS, echtT); });
const heute = berlinTag(new Date()), morgen = berlinTagPlus(heute, 1), wer = { drole: "chefin", name: "Test", jetzt: new Date() };
let W, P, rufe, Z;
beforeEach(() => {
  rufe = []; Z = []; P = [{ id: "p1", status: "offen" }, { id: "p2", status: "geklaert" }];
  W = { vorschlaege: [{ id: "v1" }], fgs: [{ id: "f1", datum: morgen, baustelle: "Testort Bf", status: "Bestätigt", fahrzeugId: "z1", kennzeichen: "XX-UE 1", fahrer: { maId: "a", name: "Ada" }, mitfahrer: [{ maId: "b", name: "Bo" }, { maId: "c", name: "Cy" }], empfangen: { c: "x" } }, { id: "f2", datum: morgen, status: "Bestätigt", fahrzeugId: "z3", fahrer: { maId: "d", name: "Di" }, mitfahrer: [] }],
    fuhr: { zuordnungen: [], protokolle: [], fuehrerscheine: {}, fahrzeuge: [{ id: "z1", kennzeichen: "XX-UE 1", tuevBis: "2020-01-01", sitze: 5 }, { id: "z2", kennzeichen: "XX-UE 2", tuevBis: "2099-01-01", sitze: 5 }, { id: "z3", kennzeichen: "XX-UE 3", tuevBis: "2099-01-01", sitze: 5 }] } };
  const ja = (n) => async (...a) => { rufe.push([n, ...a]); return { ok: true, neu: true }; };
  Object.assign(FA_HAUS, { welt: async () => W, probleme: async () => P, sende: ja("sende"), zieh: ja("zieh"), zusage: ja("zusage"), zusageWeg: ja("zusageWeg"), tueren: async () => Object.fromEntries(["fahrtWagenSetzen", "fahrtWagenSetzenZurueck", "fahrtProblemGeklaert", "fahrtProblemWiederOffen", "fahrtMitfahrerSetzen", "fahrtMitfahrerSetzenZurueck", "fahrtFahrerSetzen", "fahrtFahrerSetzenZurueck"].map((x) => [x, ja(x)])),
    korb: async () => ({ vorschlagKorbAn: () => true, vorschlagKorb: { entfernen: async (id) => { rufe.push(["weg", id]); return "T1"; }, wiederherstellen: ja("wieder") } }) });
});
const ids = (u, d, w = wer) => knoepfeFuer(u, [d], w).knoepfe.map((x) => x.id);
describe("Der Zwilling löst · Fahrgemeinschaft", () => {
  it("jedes Ding hat seinen Knopf, jede Tür gibt es", () => {
    expect(ids("zusage", { id: "fahrgemeinschaft:f1", grund: "Die Zusage fehlt noch von Bo." })).toContain("zusage-fahrt-erinnern"); expect(ids("fahrzeug", { id: "fahrgemeinschaft:f1", grund: "TÜV endet am 01.01.2020, vor der Fahrt." }).slice(0, 2)).toEqual(["fahrzeug-fahrt-wagen", "fahrzeug-fahrt-auto"]);
    expect(ids("fahrzeug", { id: "vorschlag:v1" })[0]).toBe("fahrzeug-vorschlag-weg"); expect(ids("fahrzeug", { id: "stoerungen:schirm:problem:p1" })).toContain("fahrzeug-problem-geklaert"); expect(ids("fahrzeug", { id: `stoerungen:kompass:fahrzeug_bedarf:fz-bedarf:${heute}:ada-x:${heute}_${morgen}` }).slice(0, 2)).toEqual(["fahrzeug-bedarf-frei", "fahrzeug-bedarf-geben"]);   // A4 25.12 : der volle Knopf nimmt das passendste freie, die Wahl steht daneben
    for (const [l, T] of [...LOESUNGEN.map((x) => [x, TUEREN]), ...TL.map((x) => [x, TT])]) for (const t of [l.porte, l.kann, l.eingabe && l.eingabe.quelle]) if (t) expect(typeof T[t], t).toBe("function");
  });
  it("Auto : nur eines mit TÜV, das an dem Tag keine andere Fahrt hat ; ein Auto ohne TÜV kommt nicht zurück", async () => {
    expect((await TUEREN.faAutoWahl({ dinge: ["fahrgemeinschaft:f1"] }, wer)).map((x) => x[0])).toEqual(["z2"]); const r = await TUEREN.faAuto({ dinge: ["fahrgemeinschaft:f1"], eingabe: "z2" }, wer);
    expect(r.getan).toEqual(["fahrgemeinschaft:f1"]); expect(rufe[0]).toMatchObject(["fahrtWagenSetzen", { id: "f1", fahrzeugId: "z2", vorher: { fahrzeugId: "z1" } }]); expect(r.zurueck).toBeNull(); expect(r.hinweis).toContain("darf an dem Tag nicht fahren"); expect((await TUEREN.faAuto({ dinge: ["fahrgemeinschaft:f1"], eingabe: "z3" }, wer)).getan).toEqual([]);
  });
  it("Zusage : nur wer noch nicht geantwortet hat ; eintragen und zurück", async () => {
    expect(await TUEREN.faZusageKann({ dinge: ["fahrgemeinschaft:f1", "fahrgemeinschaft:f2"] }, wer)).toEqual(["fahrgemeinschaft:f1"]); const e = await TUEREN.faZusageErinnern({ dinge: ["fahrgemeinschaft:f1"] }, wer); expect(e.namen).toEqual(["Bo"]); expect(rufe[0][1].an).toBe("ma:b"); expect((await TUEREN.faZurueck(e.zurueck.args, wer)).getan).toEqual(["fahrgemeinschaft:f1"]);
    const r = await TUEREN.faZusageEintragen({ dinge: ["fahrgemeinschaft:f1"] }, wer); expect(r.text).toMatch(/^Bo fährt mit, \d\d:\d\d$/); await TUEREN.faZurueck(r.zurueck.args, wer); expect(rufe.at(-1)[0]).toBe("zusageWeg");
  });
  it("Vorschlag und Problem : weg und zurück ; nicht gelesen : der Knopf bleibt", async () => {
    expect(await TUEREN.faProblemKann({ dinge: ["problem:p1", "problem:p2", "problem:uk9"] }, wer)).toEqual(["problem:p1"]); const r = await TUEREN.faProblemKlar({ dinge: ["stoerungen:schirm:problem:p1"] }, wer); expect(rufe.at(-1)[1].id).toBe("p1"); expect((await TUEREN.faZurueck(r.zurueck.args, wer)).nicht).toEqual([]);
    const v = await TUEREN.faVorschlagWeg({ dinge: ["vorschlag:v1"] }, wer); await TUEREN.faZurueck(v.zurueck.args, wer); expect(rufe.at(-1)[1]).toMatchObject({ id: "v1", geloeschtAm: "T1" }); W = null; P = null; expect(await TUEREN.faVorschlagKann({ dinge: ["vorschlag:v1"] }, wer)).toBeNull(); expect(await TUEREN.faProblemKann({ dinge: ["problem:p1"] }, wer)).toBeNull();
  });
  it("Gemeldetes Problem : Platz frei, anderer Fahrer ; danach geklärt, und alles zurück", async () => {
    P = [{ id: "a", status: "offen", typ: "passagier_offen", fgId: "f1", text: "Bo ist nicht mehr eingeplant — Platz prüfen" }, { id: "b", status: "offen", typ: "fahrer_ausgefallen", fgId: "f1", text: "Fahrer Ada ist nicht mehr da" }, { id: "c", status: "offen", typ: "fahrzeug_problem", fgId: "f1", text: "TÜV abgelaufen" }, { id: "d", status: "offen", typ: "passagier_offen", fgId: "f1", text: "Zed ist nicht mehr eingeplant" }];
    const alle = ["problem:a", "problem:b", "problem:c", "problem:d"]; W.fuhr.fuehrerscheine = { c: { nummer: "T1", gueltigBis: "2099-01-01" } };
    expect(await TUEREN.faPlatzKann({ dinge: alle }, wer)).toEqual(["problem:a"]);
    const r = await TUEREN.faPlatzFrei({ dinge: ["problem:a"] }, wer); expect(r.text).toMatch(/^Platz von Bo ist frei, /); expect(rufe[0]).toMatchObject(["fahrtMitfahrerSetzen", { id: "f1", mitfahrer: [{ maId: "c", name: "Cy" }] }]); expect(rufe[1][0]).toBe("fahrtProblemGeklaert");
    rufe = []; expect((await TUEREN.faZurueck(r.zurueck.args, wer)).getan).toEqual(["problem:a"]); expect(rufe.map((x) => x[0])).toEqual(["fahrtMitfahrerSetzenZurueck", "fahrtProblemWiederOffen"]);
    Object.assign(FA_HAUS, { plan: async () => ({ stammdaten: { mitarbeiter: [{ id: "e", name: "Eva" }] }, weeks: [{ tag: "KW", monday: new Date(`${berlinTagPlus(morgen, -((new Date(`${morgen}T12:00:00Z`).getUTCDay() + 6) % 7))}T12:00:00`), blocks: [{ titles: Array(7).fill("Testort Bf"), days: Array(7).fill({}), pers: [{ perDay: Array(7).fill({ gemeldet: "Eva" }) }, { perDay: Array(7).fill({ gemeldet: "Ada", maId: "a" }) }] }] }] }) }); W.fuhr.fuehrerscheine.e = W.fuhr.fuehrerscheine.a = W.fuhr.fuehrerscheine.c; const w = await TUEREN.faNeuerFahrerWahl({ dinge: ["problem:b"] }, wer); expect(await TUEREN.faNeuerFahrerKann({ dinge: ["problem:b"] }, wer)).toEqual(["problem:b"]); expect(w.map((x) => x[0])).toEqual(["c", "e"]); W.hand = [{ id: "h1", datum: morgen, baustelle: "Testort Bf", fahrerId: "a", fahrerName: "Ada", mitfahrer: [{ maId: "c", name: "Cy" }] }]; expect(await TUEREN.faNeuerFahrerKann({ dinge: ["problem:b"] }, wer)).toEqual([]); W.hand = []; const f = await TUEREN.faNeuerFahrer({ dinge: ["problem:b"], eingabe: "c" }, wer); expect(f.text).toMatch(/^Cy fährt, /); expect(f.zurueck.args.schritte[0].args.ergebnis.alt).toEqual({ maId: "a", name: "Ada" });
  });
  it("Fahrzeug fehlt im Plan : nach derselben Rechnung wie der Schirm, und zurück", async () => {
    const id = `stoerungen:kompass:fahrzeug_bedarf:fz-bedarf:${heute}:ada:${heute}_${morgen}`, b = { status: "offen", maId: "a", name: "Ada", von: heute, bis: morgen, motive: ["kein_fahrzeug"], schluessel: `fz-bedarf:${heute}:ada:${heute}_${morgen}`, vorschlaege: [{ fahrzeugId: "z2" }] };
    Object.assign(FA_HAUS, { plan: async () => ({ weeks: [], stammdaten: { mitarbeiter: [] } }), autos: async () => ({ fahrzeugBedarf: () => [b], bedarfSchluessel: (x) => x.schluessel }), fuhrpark: async () => ({ zuordnungPeriodeSpeichern: async (a) => { Z.push({ id: "n1", ...a }); }, uebersicht: async () => ({ zuordnungen: Z }), zuordnungPeriodeLoeschen: async ({ id: x }) => { Z = Z.filter((z) => z.id !== x); } }) });
    const r = await TUEREN.faFahrzeugGeben({ dinge: [id], eingabe: "z2" }, wer); expect(r.text).toMatch(/^Ada hat XX-UE 2 bis /); expect(Z[0]).toMatchObject({ fahrzeugId: "z2", mitarbeiterId: "a", von: heute, bis: morgen }); expect((await TUEREN.faZurueck(r.zurueck.args, wer)).getan).toEqual([id]); expect(Z).toEqual([]); b.status = "gedeckt"; expect(await TUEREN.faBedarfKann({ dinge: [id] }, wer)).toEqual([]);
  });
});
describe("Der Zwilling löst · Aufgaben", () => {
  let T;
  beforeEach(() => { T = [{ id: "t1", titel: "Eins", status: "offen", besitzerRolle: "material" }, { id: "t2", titel: "Zwei", status: "erledigt", besitzerRolle: "material" }];
    Object.assign(TODO_HAUS, { repo: async () => ({ uebersicht: async () => ({ todos: T }), todoStatus: async ({ id, status }) => { T = T.map((t) => (t.id === id ? { ...t, status } : t)); }, todoSpeichern: async ({ id, ...x }) => { T = T.map((t) => (t.id === id ? { ...t, ...x } : t)); } }), tueren: async () => ({ aufgabeStandZurueck: async ({ id, vorher }) => { T = T.map((t) => (t.id === id ? { ...t, status: vorher } : t)); return { ok: true }; } }) }); });
  it("keine Aufgabe über eine Aufgabe ; echte Knöpfe, jeder einmal", () => { const k = ids("todo", { id: "aufgabe:t1", name: "Aufgabe: Eins" }); expect(k).toContain("todo-vorgang-erinnern"); expect(k.some((x) => x.startsWith("aufgabe-"))).toBe(false); });
  it("mit Nachweis erledigt, und zurück ; eine fertige fasst keiner an", async () => {
    const r = await TT.todoErledigt({ dinge: ["aufgabe:t1", "aufgabe:t2"], eingabe: "Foto liegt in der Akte" }, wer); expect(r.getan).toEqual(["aufgabe:t1"]); expect(r.nicht[0][1]).toMatch(/schon abgeschlossen/); await TT.todoZurueck(r.zurueck.args, wer); expect(T[0].status).toBe("offen");
  });
});
