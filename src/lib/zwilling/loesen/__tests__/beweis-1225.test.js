// 25.12.2026 · DER BEWEIS (ZWILLING-SMART-3) : die Quelle noch einmal gelesen ; vier Schritte, jeder für sich ; eine gefallene Lesung ist nie ein Erfolg. ERFUNDENE Namen.
import { afterEach, describe, expect, it, vi } from "vitest";
import { beweisAus, bittetNur, naechsteLesung, schrittWort } from "../beweis.js";
import { beweisAlleAus, beweisStarten, dossierSetzen } from "../beweis-lauf.js";
import { lageLesen, leserFuer, QUELLE } from "../beweis-leser.js";
import { ausfuehren, tuerenSetzen } from "../ausfuehren.js";
import { loesungenSetzen } from "../register.js";
import * as M from "../../../../modules/zwillingFolgen/ersatzLoesen.js";

const am = new Date("2026-12-28T13:05:00Z"), M1 = (o) => new Map(Object.entries(o));
afterEach(() => { beweisAlleAus(); dossierSetzen(null); });

describe("der Stand", () => {
  it("weg : gelöst mit Uhrzeit ; die Uhrzeit bleibt bei der nächsten Lesung", () => {
    const b = beweisAus({ ids: ["a"], lagen: M1({ a: { offen: false, eingetragen: true, gesendet: true, zugesagt: false } }), porte: "ersatzEinsetzen", am }); expect(b).toMatchObject({ stand: "geprueft", satz: "Gelöst um 14:05 · geprüft" });
    expect(b.schritte.map(schrittWort)).toEqual(["Eingetragen", "Gesendet", "Zusage fehlt", "Geprüft"]);
    expect(beweisAus({ ids: ["a"], lagen: M1({ a: { offen: false } }), am: new Date("2026-12-28T14:00:00Z"), vor: b }).satz).toBe("Gelöst um 14:05 · geprüft");
  });
  it("nicht gelesen, auch nur eine von zweien : nie ein Erfolg", () => {
    expect(beweisAus({ ids: ["a"], lagen: null, am }).stand).toBe("ungelesen"); const b = beweisAus({ ids: ["a", "b"], lagen: M1({ a: { offen: false }, b: null }), am }); expect(b.stand).toBe("ungelesen"); expect(b.satz).not.toMatch(/Gelöst|· geprüft/); expect(b.schritte.at(-1).da).toBe(false); expect(beweisAus({ ids: [], lagen: M1({}), am }).stand).toBe("ungelesen");
  });
  it("noch da : nach einer Lösung « Noch offen », nach einer Bitte Warten ; war es gelöst, « Wieder offen »", () => {
    const l = M1({ a: { offen: true, grund: "Hier fehlt noch jemand." } }); expect(beweisAus({ ids: ["a"], lagen: l, porte: "ersatzEinsetzen", am }).satz).toBe("Noch offen: Hier fehlt noch jemand."); expect(beweisAus({ ids: ["a"], lagen: l, porte: "aufgabeGeben", am })).toMatchObject({ stand: "wartet", satz: "Hier fehlt noch jemand." });
    expect(beweisAus({ ids: ["a"], lagen: l, porte: "aufgabeGeben", am, vor: { stand: "geprueft", zeit: "14:00", warFertig: true } }).satz).toBe("Wieder offen: Hier fehlt noch jemand.");
    for (const p of ["planZusageErinnern", "belegErinnern", "rsScheinFragen", "vwNachweisAnfordern", "planSchichtenSenden", "bueroAufgabeUebergeben", "rsBestellAufgabe"]) expect(bittetNur(p), p).toBe(true); for (const p of ["ersatzEinsetzen", "planZusageBestaetigen", "rsBelegFreigeben", "vwAntragGenehmigen"]) expect(bittetNur(p), p).toBe(false);
  });
  it("die Blicke enden", () => { for (const s of ["geprueft", "wartet", "offen", "ungelesen"]) { let n = 0; while (naechsteLesung(s, n) != null) n += 1; expect(n).toBeLessThan(6); } });
});

describe("Abweichung", () => {
  it("eine Maßnahme heißt nie gelöst : es wartet, bis geschlossen ist ; nicht gelesen ist kein Urteil", async () => {
    let R = [{ id: "NK-20261222-1", massnahmen: [] }]; const Q = { lies: async () => R }, D = [{ id: "abweichung:NK-20261222-1" }], lies = async () => (await lageLesen("abweichung", D, Q)).get(D[0].id); expect(leserFuer("abweichung", D)).toBeTruthy();
    expect(await lies()).toMatchObject({ offen: true, eingetragen: false, wartet: false }); R = [{ ...R[0], massnahmen: [{ id: "m1" }] }]; const l = await lies(); expect(l).toMatchObject({ offen: true, eingetragen: true, wartet: true }); expect(beweisAus({ ids: [D[0].id], lagen: M1({ [D[0].id]: l }), porte: "qualitaetTun", am }).stand).toBe("wartet");
    R = [{ ...R[0], massnahmen: [{ id: "m1", gemeldetAm: "x" }] }]; expect((await lies()).grund).toBe("Die Wirkung muss noch geprüft werden."); R = [{ ...R[0], abschluss: { am: "x" } }]; expect(await lies()).toMatchObject({ offen: false }); R = null; await expect(lies()).rejects.toThrow();
  });
});

describe("der Lauf", () => {
  const nl = { ursache: "person", porte: "ersatzEinsetzen", dinge: [{ id: "schicht:2026-12-28:0-1", von: ["meldung:1"] }] }, uhrwerk = () => { const l = []; return { warte: (f, ms) => { l.push([f, ms]); return l.length; }, stopp: () => {}, weiter: async () => { const [f] = l.shift(); f(); for (let i = 0; i < 12; i++) await Promise.resolve(); }, l }; };
  it("liest nach, dann « geprüft » ; kommt das Problem zurück, liest er zweimal, bevor er es sagt, und nennt die Zeile der Seite", async () => {
    let offen = false; const lagen = vi.fn(async () => M1({ [nl.dinge[0].id]: offen ? { offen: true, grund: "Hier fehlt noch jemand." } : { offen: false } })), u = uhrwerk(), s = []; await beweisStarten(nl, (b) => s.push(b), { lesen: lagen, ...u, jetzt: () => am });
    expect(s[0].stand).toBe("liest"); await u.weiter(); expect(s.at(-1).satz).toBe("Gelöst um 14:05 · geprüft"); expect(u.l[0][1]).toBe(300000); offen = true; await u.weiter(); expect(s).toHaveLength(2); await u.weiter(); expect(lagen).toHaveBeenCalledTimes(3); expect(s.at(-1)).toMatchObject({ stand: "offen", satz: "Wieder offen: Hier fehlt noch jemand.", offen: [["meldung:1", "Hier fehlt noch jemand."]] });
  });
  it("nur erinnert, und beim ersten Blick schon gelöst : erst ein zweiter Blick darf es sagen", async () => {
    let n = 0; const u = uhrwerk(), s = []; await beweisStarten({ ...nl, porte: "rsScheinFragen" }, (b) => s.push(b), { lesen: async () => { n += 1; return M1({ [nl.dinge[0].id]: n < 2 ? { offen: false } : { offen: true, grund: "Der Führerschein läuft bald ab." } }); }, ...u, jetzt: () => am }); await u.weiter(); expect(s).toHaveLength(1); await u.weiter(); expect(s.at(-1)).toMatchObject({ stand: "wartet", satz: "Der Führerschein läuft bald ab." });
  });
  it("die Lesung fällt : ungelesen, nie gelöst ; « Neu lesen » liest sofort ; aus : Schluss", async () => {
    let n = 0; const u = uhrwerk(), s = [], x = await beweisStarten(nl, (b) => s.push(b), { lesen: async () => { n += 1; if (n < 2) throw new Error("weg"); return M1({ [nl.dinge[0].id]: { offen: false } }); }, ...u, jetzt: () => am }); await u.weiter(); expect(s.at(-1).stand).toBe("ungelesen"); await x.neu(); expect(s.at(-1).stand).toBe("geprueft"); const m = s.length; x.aus(); while (u.l.length) await u.weiter(); expect(s).toHaveLength(m);
  });
  it("eine Lesung, die hängen bleibt, sperrt nichts : nach der Frist ungelesen, und « Neu lesen » geht", async () => {
    vi.useFakeTimers(); try { let n = 0; const s = [], x = await beweisStarten(nl, (b) => s.push(b), { lesen: () => { n += 1; return n < 2 ? new Promise(() => {}) : Promise.resolve(M1({ [nl.dinge[0].id]: { offen: false } })); }, jetzt: () => am }); await vi.advanceTimersByTimeAsync(2000); expect(s.at(-1).stand).toBe("liest"); await vi.advanceTimersByTimeAsync(25000); expect(s.at(-1).stand).toBe("ungelesen"); await x.netz(); expect(s.at(-1).stand).toBe("geprueft"); const m = n; x.netz(); expect(n).toBe(m); x.aus(); } finally { vi.useRealTimers(); }
  });
  it("eine Ursache ohne Leser : nichts, keine Behauptung", async () => { const f = vi.fn(); expect(await beweisStarten({ ursache: "zuordnung", porte: "x", dinge: [{ id: "kosten:1" }] }, f)).toBe(null); expect(f).not.toHaveBeenCalled(); });
});

describe("die Leser", () => {
  const Q = (o) => ({ ...QUELLE, jetzt: () => am, lies: async (k, leer) => { if (!(k in o)) return leer; if (o[k] instanceof Error) throw o[k]; return o[k]; } });
  it("Antrag, Tankanfrage, Tankbeleg : die Regel des Schirms ; unbekannt : kein Urteil ; gefallen : wirft", async () => {
    const A = [{ id: "a1", typ: "urlaub", status: "in_pruefung" }, { id: "a2", typ: "urlaub", status: "genehmigt" }, { id: "a3", typ: "urlaub", status: "etwas_neues" }]; let r = await lageLesen("ja", [{ id: "antrag:a1" }, { id: "antrag:a2" }, { id: "antrag:a3" }, { id: "antrag:a9" }], Q({ "state:antraege": A })); expect(r.get("antrag:a1").offen).toBe(true); expect(r.get("antrag:a2").offen).toBe(false); expect(r.get("antrag:a3")).toBe(null); expect(r.get("antrag:a9")).toBe(null);
    r = await lageLesen("pruefen", [{ id: "anfrage:1" }, { id: "anfrage:2" }], Q({ "state:fuelreq": { anfragen: [{ id: 1, status: "eingereicht" }, { id: 2, status: "ausgezahlt" }] } })); expect([...r.values()].map((x) => x.offen)).toEqual([true, false]);   // die Wörter des Schirms : freigegeben heißt dort « angenommen », dann « ausgezahlt »
    const beleg = { anfragen: [1, 2].map((id) => ({ id: `t${id}`, status: "beleg_ausstehend", schichtDatum: "2026-12-20", betragFreigegeben: 40 })), transaktionen: [1, 2].map((id) => ({ id: `x${id}`, anfrageId: `t${id}`, betrag: 40, status: "gesendet" })), belege: [{ id: "b2", transaktionId: "x2", status: "eingereicht" }] };   // so liegt es im Speicher : nebeneinander
    r = await lageLesen("beleg", [{ id: "anfrage:t1" }, { id: "anfrage:t2" }], Q({ "state:fuelreq": beleg })); expect([...r.values()].map((x) => x.offen)).toEqual([true, false]);
    await expect(lageLesen("ja", [{ id: "antrag:a1" }], Q({ "state:antraege": new Error("weg") }))).rejects.toThrow(); await expect(lageLesen("pruefen", [{ id: "anfrage:1" }], Q({}))).rejects.toThrow(/nicht gelesen/);
    expect(leserFuer("rechnung", [{ id: "rechnung:1" }])).toBe(null); expect(leserFuer("person", [{ id: "schicht:2026-12-28:0-1" }, { id: "ln:x" }])).toBe(null);
  });
  it("Tankbeleg : die Überweisung liegt neben der Anfrage ; nach dem Erinnern fehlt der Beleg noch, erst mit Beleg ist es gelöst", async () => {
    const S = (belege) => ({ "state:fuelreq": { anfragen: [{ id: "f1", status: "gesendet", schichtDatum: "2026-12-01" }], transaktionen: [{ id: "t1", anfrageId: "f1", betrag: 40, gesendetAm: "2026-12-01T08:00:00Z" }], belege } }), d = [{ id: "anfrage:f1" }];
    let r = await lageLesen("beleg", d, Q(S([]))); expect(r.get("anfrage:f1")).toEqual({ offen: true, grund: "Der Tankbeleg fehlt noch." });
    expect(beweisAus({ ids: ["anfrage:f1"], lagen: r, porte: "belegErinnern", am })).toMatchObject({ stand: "wartet", satz: "Der Tankbeleg fehlt noch." });
    r = await lageLesen("beleg", d, Q(S([{ id: "b1", transaktionId: "t1", status: "eingereicht" }]))); expect(r.get("anfrage:f1").offen).toBe(false);
  });
  it("eine Person fehlt : das Urteil des Motors auf dem frischen Plan ; « nicht gerechnet » ist kein Urteil ; der Plan fällt : wirft", async () => {
    const w = { tag: "28.12-03.01.27", monday: "2026-12-27T23:00:00.000Z", blocks: [] }, id = "schicht:2026-12-28:0-1", mit = (je, mehr = {}) => ({ ...Q({}), wochen: async () => [w], stand: async () => ({ weeks: [{ ...w, alt: true }], sd: { mitarbeiter: [] } }), motor: async () => ({ ...M, ersatzWege: async (_d, o) => { expect(o.standVon().weeks).toEqual([w]); return je && { je: { [id]: je } }; } }), ...mehr });
    const l = async (je, m) => (await lageLesen("person", [{ id }], mit(je, m))).get(id); expect(await l({ wege: [], grund: M.SCHON })).toMatchObject({ offen: false, eingetragen: true }); expect(await l({ wege: [{}] })).toMatchObject({ offen: true }); expect(await l({ wege: [], grund: M.KEIN_ERSATZ })).toMatchObject({ offen: true }); expect(await l({ wege: [], grund: M.UNGERECHNET })).toBe(null); expect(await l({ wege: [], grund: M.NUR_MITTEL })).toMatchObject({ offen: false, eingetragen: true, rest: { fehlt: ["Fahrzeug oder Unterkunft"] } });
    await expect(l(null)).rejects.toThrow(/nicht gelesen/); await expect(l({ wege: [], grund: M.SCHON }, { wochen: async () => { throw new Error("Plan nicht gelesen"); } })).rejects.toThrow();
  });
  it("Leistungsnachweis : fehlt, da, zu prüfen ; ein Kasten, der keinen braucht, ist kein Urteil", async () => {
    const pers = (n) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === 0 ? { fn: "100 SI", gemeldet: n } : {})) }), kasten = (t) => ({ titles: [t, "", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => (i ? {} : { uhrzeit: "07:00-15:00" })), pers: [pers("Alba Testmann")], mat: [] });
    const w = { tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [kasten("Testdorf BÜ")] }, q = (ln) => ({ ...Q({ "state:ln": ln, "app:stammdaten": { mitarbeiter: [] } }), wochen: async (m) => { expect(m).toEqual(["2026-12-21"]); return [w]; } }), MG = await import("../../../../modules/ln/management.js"), box = MG.lnBaustellenboxen(w, {}, { mitarbeiter: [] }, null)[0], id = "ln:2026-12-21:0-0";
    const r = await lageLesen("ln", [{ id }, { id: "ln:2026-12-21:7-0" }], q({})); expect(box).toBeTruthy(); expect(r.get(id)).toEqual(box.zaehlt ? { offen: true, grund: "Der Leistungsnachweis fehlt noch." } : null); expect(r.get("ln:2026-12-21:7-0")).toBe(null); expect((await lageLesen("pruefen", [{ id }], q({}))).get(id)).toBe(null); expect(box.zaehlt).toBe(true);
  });
});

describe("der Druck", () => {
  it("Schlüssel aus : das Ergebnis von gestern ; an : er sagt, was nachzulesen ist, nur für das Getane", async () => {
    loesungenSetzen([{ id: "ja-test", ursache: "ja", haupt: true, recht: null, porte: "t", knopf: () => "Ja", wirkung: () => "x" }]); tuerenSetzen({ t: async () => ({ getan: ["antrag:1"], nicht: [["antrag:2", "Nein."]], text: "Getan", zurueck: null }) });
    const tun = () => ausfuehren({ ursache: "ja", loesung: "ja-test", dinge: [{ id: "antrag:1" }, { id: "antrag:2" }], wer: { drole: "chefin", name: "T", schreibRechte: null, jetzt: am } }); dossierSetzen(false); expect(await tun()).not.toHaveProperty("nachlesen"); dossierSetzen(true); expect((await tun()).nachlesen).toEqual({ ursache: "ja", porte: "t", dinge: [expect.objectContaining({ id: "antrag:1" })] });
  });
});
