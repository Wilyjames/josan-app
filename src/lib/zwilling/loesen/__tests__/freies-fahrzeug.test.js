// A4 (25.12.2026) — « Fahrzeug fehlt im Wochenplan » und das « Fahrzeug-Problem » einer Fahrgemeinschaft : ein Druck, ein wirklich freies Fahrzeug, und zurück. Echte Register, echte Türen, echte Repositories auf dem Speicher ; alles erfunden.
import { it, expect, vi, beforeEach, afterEach, describe } from "vitest";
import { MEM, setDemo } from "../../../storage.js"; import { schalterLeserSetzen } from "../../../schalterKarte.js";
const KARTE = {}; vi.mock("../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const PLAN = vi.hoisted(() => ({ weeks: [] })); vi.mock("../../../../data/repositories/planung.js", async (o) => ({ ...(await o()), planungRepository: { listWeeks: async () => PLAN.weeks.map((w) => w.tag) }, wochenLesen: async () => PLAN.weeks }));
const POST = vi.hoisted(() => ({ da: [] })); vi.mock("../../../../modules/notifications/repository.js", async (o) => { const m = await o(); return { ...m, notificationsRepository: { ...m.notificationsRepository, sende: async (n) => { POST.da.push(n); return n; }, zurueckziehen: async (id) => { POST.da = POST.da.filter((n) => n.id !== id); } } }; });
schalterLeserSetzen(() => KARTE);
const { LOESUNGEN, ressourcenWissenSetzen } = await import("../u-ressourcen.js"), { TUEREN } = await import("../u-ressourcen-tueren.js"), { loesungenSetzen, knoepfeFuer } = await import("../register.js"), { ausfuehren, zuruecknehmen, tuerenSetzen, machbarLesen } = await import("../ausfuehren.js");
const { FUHRPARK_KEY } = await import("../../../../modules/fuhrpark/repository.js"), { FAHRG_KEY, FAHRGN_KEY, FAHRG_PROBLEM_KEY } = await import("../../../../modules/fahrgemeinschaft/repository.js"), { STAMMDATEN_KEY } = await import("../../../lohnsaetze.js");
const JETZT = new Date("2026-12-24T09:00:00Z"), DO = "2026-12-24", FR = "2026-12-25", st = (k) => { const x = MEM[k]; return typeof x === "string" ? JSON.parse(x) : x; };
const F = () => st(FUHRPARK_KEY), fg = (id) => st(FAHRGN_KEY).fahrgemeinschaften.find((x) => x.id === id), pb = (id) => st(FAHRG_PROBLEM_KEY).probleme.find((x) => x.id === id), neu = () => F().zuordnungen.filter((z) => z.clientRequestId);
const wer = (drole) => ({ drole, name: "Kim Büro", id: "k1", schreibRechte: null, jetzt: new Date() });
const druck = async (loesung, dinge, drole, eingabe) => { const r = await ausfuehren({ ursache: "fahrzeug", loesung, dinge, eingabe, wer: wer(drole) }); return { ...r, weg: () => zuruecknehmen(r.zurueck, r.getan, wer(drole)) }; };
const knoepfe = async (dinge, drole) => { const l = dinge.map((d) => (typeof d === "string" ? { id: d } : d)); return knoepfeFuer("fahrzeug", l, wer(drole), { geht: await machbarLesen({ ursache: "fahrzeug", dinge: l, wer: wer(drole) }) }); };
const A = "stoerungen:kompass:fahrzeug_bedarf:fz-bedarf:2026-12-21:m1:2026-12-24_2026-12-25", B = "fz-bedarf:2026-12-21:m2:2026-12-25_2026-12-25", C = "fz-bedarf:2026-12-21:m3:2026-12-26_2026-12-26";
beforeEach(() => {
  ressourcenWissenSetzen(null); vi.useFakeTimers({ toFake: ["Date"], now: JETZT }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); for (const k of Object.keys(KARTE)) delete KARTE[k]; POST.da = []; loesungenSetzen(LOESUNGEN); tuerenSetzen(TUEREN);
  const zelle = (gemeldet, maId, tage) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet, maId, funktion: "100 SI", auto: "x" } : {})) }), kasten = (ort, pers) => ({ titles: Array(7).fill(ort), days: Array.from({ length: 7 }, () => ({ uhrzeit: "08:00-16:00" })), rows: [], mat: [], pers });
  PLAN.weeks = [{ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [kasten("Hanau Hbf", [zelle("Alba Testmann", "m1", [3, 4])]), kasten("Testdorf BÜ", [zelle("Piet Entwurf", "m2", [4]), zelle("Dario Beispiel", "m3", [5])])] }];
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [["m1", "Alba Testmann"], ["m2", "Piet Entwurf"], ["m3", "Dario Beispiel"], ["m9", "Rosa Muster"]].map(([id, name]) => ({ id, name })) };
  const W = (id, kennzeichen, r = {}) => ({ id, kennzeichen, name: "Kombi", typ: "auto", status: "verfuegbar", tuevBis: "2028-01-01", mitarbeiterId: null, ...r }), S = { nummer: "AB12345", klasse: "B", gueltigBis: "2030-01-10" };
  MEM[FUHRPARK_KEY] = { fahrzeuge: [W("f1", "TT-A 1"), W("f2", "TT-B 2", { status: "werkstatt" }), W("f3", "TT-C 3", { tuevBis: "2026-12-24" }), W("f4", "TT-D 4"), W("f5", "TT-E 5"), W("f6", "TT-F 6", { typ: "bus", name: "Bus" }), W("f7", "TT-G 7", { mitarbeiterId: "m9" })],
    zuordnungen: [{ id: "z7", fahrzeugId: "f7", mitarbeiterId: "m9", mitarbeiterName: "Rosa Muster", von: "2026-12-01", bis: null }], ereignisse: [{ id: "p1", typ: "panne", fahrzeugId: "f4", panneStatus: "gemeldet", datum: "2026-12-20", createdAt: "2026-12-20T08:00:00Z" }], versicherungen: [], fahrzeugAnfragen: [{ id: "a1", maId: "m1", maName: "Alba Testmann", grund: "Baustelle ohne Bahnhof", fahrzeugId: "f6", status: "offen", createdAt: "2026-12-23T08:00:00Z" }, { id: "a3", maId: "m3", maName: "Dario Beispiel", grund: "Frühschicht", status: "offen", createdAt: "2026-12-23T08:00:00Z" }], fuehrerscheine: { m1: S, m2: S, m9: S } };
  const G = (id, r) => ({ id, datum: FR, baustelle: "Hanau Hbf", status: "Bestätigt", fahrer: { maId: "m9", name: "Rosa Muster" }, mitfahrer: [{ maId: "m8", name: "Ute Probe" }], plaetze: 4, ...r });
  MEM[FAHRGN_KEY] = { fahrgemeinschaften: [G("g1", { fahrzeugId: "f5" }), G("g2", { fahrzeugId: "f2", status: "Problem", fahrer: { maId: "m6", name: "Jan Vorlage" }, mitfahrer: ["a", "b", "c"].map((x) => ({ maId: `x${x}`, name: `Gast ${x}` })) })] };
  MEM[FAHRG_PROBLEM_KEY] = { probleme: [{ id: "q1", fgId: "g2", typ: "fahrzeug_problem", text: "Fahrzeug ist in der Werkstatt", status: "offen", ts: "2026-12-23T08:00:00Z" }, { id: "q2", fgId: "g2", typ: "fahrer_ausgefallen", text: "Fahrer fällt aus", status: "geklaert", ts: "2026-12-22T08:00:00Z" }] };
  MEM[FAHRG_KEY] = { fahrten: [] };
}); afterEach(() => { vi.useRealTimers(); loesungenSetzen(null); tuerenSetzen(null); });

describe("Fahrzeug fehlt im Wochenplan", () => {
  it("die Knöpfe : zuteilen oder selbst wählen ; ohne Führerschein erst anfordern ; ohne Recht nur die Aufgabe", async () => {
    const k = (await knoepfe([A], "fuhrpark")).knoepfe; expect(k.map((x) => x.id)).toEqual(["fahrzeug-bedarf-frei", "aufgabe-fahrzeug"]); expect(k[0]).toMatchObject({ haupt: true, knopf: "Freies Fahrzeug zuteilen" });
    expect((await knoepfe([C], "fuhrpark")).knoepfe.map((x) => x.id)).toEqual(["fahrzeug-bedarf-schein", "aufgabe-fahrzeug"]); expect((await knoepfe([A], "statistiker")).knoepfe.map((x) => x.id)).toEqual(["aufgabe-fahrzeug"]);
    const r = await druck("fahrzeug-bedarf-schein", [C], "fuhrpark"); expect(r.getan).toEqual([C]); expect(POST.da).toMatchObject([{ an: "ma:m3", titel: "Führerschein bitte zeigen" }]); await r.weg(); expect(POST.da).toEqual([]);
  });
  it("zur Wahl steht nur, was an allen Tagen frei ist : keine Werkstatt, kein ablaufender TÜV, keine Panne, keine andere Fahrt, kein fremder Fahrer", async () => {
    expect((await TUEREN.rsBedarfWahl({ dinge: [A] }, wer("fuhrpark"))).map((x) => x[0]).sort()).toEqual(["f1", "f6"]);
  });
  it("ein Druck für alle : jede Person ein anderes Fahrzeug, der Bedarf ist gedeckt, und zurück", async () => {
    const r = await druck("fahrzeug-bedarf-frei", [A, B, C], "fuhrpark"); expect(r.getan).toEqual([A, B]); expect(r.nicht).toEqual([[C, expect.stringContaining("keinen gültigen Führerschein")]]); expect(r.text).toMatch(/^2 Fahrzeuge zugeteilt/);
    expect(neu().map((z) => [z.mitarbeiterId, z.von.slice(0, 10), z.bis.slice(0, 10)])).toEqual([["m1", DO, FR], ["m2", FR, FR]]); expect(new Set(neu().map((z) => z.fahrzeugId))).toEqual(new Set(["f1", "f6"])); expect((await druck("fahrzeug-bedarf-frei", [A], "fuhrpark")).text).toBe("Alba Testmann hat inzwischen ein Fahrzeug.");
    expect(await r.weg()).toMatchObject({ ok: true }); expect(neu()).toEqual([]);
  });
  it("die Schicht der Lage meint die Person, der dort das Auto fehlt ; selbst gewählt gilt die Wahl ; ist nichts frei, steht kein Knopf", async () => {
    const r = await druck("fahrzeug-bedarf-wahl", ["schicht:2026-12-21:0-4"], "fuhrpark", "f6"); expect(r.namen).toEqual(["Alba Testmann: TT-F 6, 24.12.2026 bis 25.12.2026"]); expect(neu()).toMatchObject([{ fahrzeugId: "f6", mitarbeiterId: "m1" }]); await r.weg();
    expect((await druck("fahrzeug-bedarf-wahl", [B], "fuhrpark", "f5")).text).toBe("Dieses Fahrzeug ist nicht mehr frei.");
    const f = F(); f.fahrzeuge.forEach((x) => { x.status = "werkstatt"; }); MEM[FUHRPARK_KEY] = f; expect((await knoepfe([A], "fuhrpark")).knoepfe.map((x) => x.id)).toEqual(["aufgabe-fahrzeug"]); expect((await druck("fahrzeug-bedarf-frei", [A], "fuhrpark")).text).toContain("kein passendes Fahrzeug frei");
  });
  it("wer ein gesperrtes Fahrzeug hat, bekommt ein anderes, und damit ist der Bedarf gedeckt", async () => {
    const f = F(); f.zuordnungen.push({ id: "z2", fahrzeugId: "f2", mitarbeiterId: "m1", mitarbeiterName: "Alba Testmann", von: "2026-12-01", bis: null }); f.fahrzeuge[1].mitarbeiterId = "m1"; MEM[FUHRPARK_KEY] = f;
    const r = await druck("fahrzeug-bedarf-frei", [A], "fuhrpark"); expect(r.getan).toEqual([A]); expect((await druck("fahrzeug-bedarf-frei", [A], "fuhrpark")).text).toBe("Alba Testmann hat inzwischen ein Fahrzeug."); await r.weg(); expect(F().zuordnungen.find((z) => z.id === "z2").bis).toBe(null);
  });
});

describe("Fahrzeug-Problem einer Fahrgemeinschaft", () => {
  const P = { id: "problem:q1", name: "Fahrzeug nicht nutzbar" };
  it("ein Druck : freies Fahrzeug mit genug Plätzen, Fahrt bestätigt, Problem geklärt, und alles zurück", async () => {
    expect((await knoepfe([P], "fahrgemeinschaft")).knoepfe.map((x) => x.id)).toEqual(["fahrzeug-fahrt-wagen", "fahrzeug-fahrt-wahl", "aufgabe-fahrzeug"]); expect((await TUEREN.rsFahrtWahl({ dinge: [P.id] }, wer("fahrgemeinschaft"))).map((x) => x[0]).sort()).toEqual(["f1", "f6"]);
    const r = await druck("fahrzeug-fahrt-wagen", [P.id], "fahrgemeinschaft"); expect(r).toMatchObject({ ok: true, getan: [P.id], text: "1 Fahrt hat ein anderes Fahrzeug, 10:00" }); expect(fg("g2").status).toBe("Bestätigt"); expect(["f1", "f6"]).toContain(fg("g2").fahrzeugId); expect(pb("q1").status).toBe("geklaert");
    expect(await r.weg()).toMatchObject({ ok: true }); expect(fg("g2")).toMatchObject({ status: "Problem", fahrzeugId: "f2", plaetze: 4 }); expect(pb("q1").status).toBe("offen");
  });
  it("sind mehr Leute im Auto, kommt nur der Bus in Frage ; ist noch etwas anderes offen, bleibt die Fahrt auf Problem", async () => {
    const g = st(FAHRGN_KEY); g.fahrgemeinschaften[1].mitfahrer = "abcdef".split("").map((x) => ({ maId: `x${x}`, name: `Gast ${x}` })); g.fahrgemeinschaften[1].plaetze = 8; MEM[FAHRGN_KEY] = g; const p = st(FAHRG_PROBLEM_KEY); p.probleme[1].status = "offen"; MEM[FAHRG_PROBLEM_KEY] = p;
    const r = await druck("fahrzeug-fahrt-wagen", [P.id], "fahrgemeinschaft"); expect(fg("g2")).toMatchObject({ fahrzeugId: "f6", plaetze: 8, status: "Problem" }); expect(r.hinweis).toContain("noch etwas anderes offen"); expect([pb("q1").status, pb("q2").status]).toEqual(["geklaert", "offen"]); await r.weg(); expect(fg("g2").fahrzeugId).toBe("f2");
  });
  it("auch ohne gemeldetes Problem : die Fahrt selbst, und eine von Hand eingetragene, deren TÜV vorher endet", async () => {
    MEM[FAHRG_KEY] = { fahrten: [{ id: "h1", datum: FR, baustelle: "Testdorf BÜ", fahrerId: "m2", fahrerName: "Piet Entwurf", fahrzeugId: "f3", plaetze: 4, mitfahrer: [{ maId: "m7", name: "Lia Muster" }] }] }; const h = () => st(FAHRG_KEY).fahrten[0], d = { id: "fahrt:h1", name: "Fahrt nach Testdorf BÜ · TT-C 3", grund: "TÜV endet am 24.12.2026, vor der Fahrt." };
    expect((await knoepfe([d], "fahrgemeinschaft")).knoepfe.map((x) => x.id)).toEqual(["fahrzeug-fahrt-wagen", "fahrzeug-fahrt-wahl", "aufgabe-fahrzeug"]); let r = await druck("fahrzeug-fahrt-wagen", [d], "fahrgemeinschaft"); expect(r.text).toBe("1 Fahrt hat ein anderes Fahrzeug, 10:00"); expect(["f1", "f6"]).toContain(h().fahrzeugId); expect(await r.weg()).toMatchObject({ ok: true }); expect(h()).toMatchObject({ fahrzeugId: "f3", plaetze: 4 });
    r = await druck("fahrzeug-fahrt-wahl", ["fg:g1"], "fahrgemeinschaft", "f6"); expect(fg("g1")).toMatchObject({ fahrzeugId: "f6", status: "Bestätigt" }); await r.weg(); expect(fg("g1")).toMatchObject({ fahrzeugId: "f5", plaetze: 4, status: "Bestätigt" });
  });
  it("eine Fahrt, die inzwischen anders oder schon vorbei ist, bleibt stehen", async () => {
    const r = await druck("fahrzeug-fahrt-wagen", [P.id], "fahrgemeinschaft"), g = st(FAHRGN_KEY); g.fahrgemeinschaften[1].fahrzeugId = "f7"; MEM[FAHRGN_KEY] = g; expect(await r.weg()).toMatchObject({ ok: false, text: expect.stringContaining("inzwischen geändert") }); expect(fg("g2").fahrzeugId).toBe("f7");
    const q = st(FAHRG_PROBLEM_KEY); q.probleme[0].status = "offen"; MEM[FAHRG_PROBLEM_KEY] = q; g.fahrgemeinschaften[1].datum = "2026-12-22"; MEM[FAHRGN_KEY] = g; expect((await druck("fahrzeug-fahrt-wagen", [P.id], "fahrgemeinschaft")).text).toBe("Diese Fahrt ist schon vorbei.");
  });
  it("mit allen Lösungen der App : ein voller Knopf, die anderen Wege daneben, nichts doppelt", async () => {
    loesungenSetzen(null); tuerenSetzen(null); const da = async (d, drole) => (await knoepfe([d], drole)).knoepfe.map((x) => x.id);
    expect(await da(P, "fahrgemeinschaft")).toEqual(["fahrzeug-fahrt-wagen", "fahrzeug-problem-geklaert", "fahrzeug-fahrt-wahl", "aufgabe-fahrzeug"]); expect(await da(A, "fuhrpark")).toEqual(["fahrzeug-bedarf-frei", "fahrzeug-bedarf-geben", "aufgabe-fahrzeug"]);
    const { alleLoesungen } = await import("../register.js"), l = alleLoesungen().map((x) => x.id); expect(LOESUNGEN.filter((x) => l.filter((y) => y === x.id).length !== 1).map((x) => x.id)).toEqual([]);
  });
});

it("ein Fahrzeug in der Werkstatt ohne Fahrer : fahrbereit melden, kein Tausch", async () => { expect((await knoepfe([{ id: "fahrzeug:f2", grund: "Das Fahrzeug steht für Fahrten nicht bereit" }], "fuhrpark")).knoepfe.map((x) => x.id)).toEqual(["fahrzeug-bereit", "aufgabe-fahrzeug"]); });

describe("Eine Person braucht ein Fahrzeug", () => {
  const W = (id, wer1) => ({ id: `anfrage:${id}`, name: `${wer1} braucht ein Fahrzeug` }), in1 = async (u, d, drole) => knoepfeFuer(u, [d], wer(drole), { geht: await machbarLesen({ ursache: u, dinge: [d], wer: wer(drole) }) }).knoepfe.map((x) => x.id);
  it("ihre eigenen Knöpfe, nie die vom Tankgeld ; die Aufgabe geht an den Fuhrpark", async () => {
    for (const u of ["ja", "antwort"]) { expect(await in1(u, W("a1", "Alba Testmann"), "fuhrpark")).toEqual([`${u}-wagen-geben`, `${u}-wagen-nein`, `aufgabe-${u}`]); expect(await in1(u, W("a3", "Dario Beispiel"), "fuhrpark")).toEqual([`${u}-wagen-schein`, `${u}-wagen-nein`, `aufgabe-${u}`]); }
    expect(knoepfeFuer("ja", [W("a1", "Alba Testmann")], wer("kraftstoff")).knoepfe.map((k) => k.knopf)).toEqual(["Aufgabe an den Fuhrpark"]); expect(knoepfeFuer("ja", [{ id: "anfrage:1", name: "Alba Testmann · Hanau Hbf" }], wer("kraftstoff")).knoepfe[0].id).toBe("ja-tankgeld-freigeben");
  });
  it("zugeteilt und zugesagt ; das gewünschte Fahrzeug steht oben ; ablehnen mit Antwort", async () => {
    expect((await TUEREN.rsWunschWahl({ dinge: ["anfrage:a1"] }, wer("fuhrpark")))[0][0]).toBe("f6"); const tun = (l, d, e) => ausfuehren({ ursache: "ja", loesung: l, dinge: [d], eingabe: e, wer: wer("fuhrpark") });
    const r = await tun("ja-wagen-geben", W("a1", "Alba Testmann"), { fahrzeug: "f6", bis: "2026-12-31" }); expect(r).toMatchObject({ ok: true, zurueck: null }); expect(r.hinweis).toContain("im Fuhrpark"); expect(neu()).toMatchObject([{ fahrzeugId: "f6", mitarbeiterId: "m1", von: expect.stringContaining(DO), bis: expect.stringContaining("2026-12-31") }]); expect(F().fahrzeugAnfragen[0]).toMatchObject({ status: "erledigt", entscheidung: "bewilligt", antwort: "Du bekommst TT-F 6 ab heute bis 31.12.2026. Bitte hol es beim Fuhrpark ab." });
    expect((await tun("ja-wagen-geben", W("a3", "Dario Beispiel"), { fahrzeug: "f1", bis: "" })).text).toContain("keinen gültigen Führerschein"); expect((await tun("ja-wagen-nein", W("a3", "Dario Beispiel"), "Es ist keins frei")).text).toBe("1 Anfrage abgelehnt, 10:00"); expect(F().fahrzeugAnfragen[1]).toMatchObject({ status: "erledigt", entscheidung: "abgelehnt", antwort: "Es ist keins frei" });
  });
});

describe("eine Panne : die Person bekommt ein anderes Auto, und ihre Fahrten gehen mit (SMART-4, 25.12.)", () => {
  const SA = "2026-12-26", fahrten = (l) => { MEM[FAHRGN_KEY] = { fahrgemeinschaften: l }; MEM[FAHRG_PROBLEM_KEY] = { probleme: [] }; }, mit = (n) => Array.from({ length: n }, (_, i) => ({ maId: `x${i}`, name: `Gast ${i}` }));
  const R = (id, datum, r = {}) => ({ id, datum, baustelle: "Hanau Hbf", status: "Bestätigt", fahrzeugId: "f7", plaetze: 4, fahrer: { maId: "m9", name: "Rosa Muster" }, mitfahrer: mit(1), ...r }), auto = (id) => F().fahrzeuge.find((x) => x.id === id).mitarbeiterId || null;
  const kaputt = () => { const q = F(); q.fahrzeuge.find((x) => x.id === "f7").status = "werkstatt"; MEM[FUHRPARK_KEY] = q; };
  it("ein Druck : Zuteilung und alle Fahrten ab heute ; ein Rückgängig : beides wie vorher", async () => {
    fahrten([R("a", FR), R("b", SA), R("alt", "2026-12-23"), R("fremd", FR, { fahrzeugId: "f6", fahrer: { maId: "m6", name: "Jan Vorlage" }, mitfahrer: [] })]);
    const r = await druck("fahrzeug-tauschen", [{ id: "fahrzeug:f7" }], "chefin", "f5"); expect(r.nicht).toEqual([]); await vi.waitFor(() => expect(POST.da.some((n) => n.titel === "Fahrgemeinschaft geändert" && /Fahrzeug TT-E 5/.test(n.text))).toBe(true)); expect(POST.da.some((n) => /Fahrzeug f\d/.test(n.text))).toBe(false); expect([auto("f7"), auto("f5")]).toEqual([null, "m9"]); expect(["a", "b", "alt", "fremd"].map((x) => fg(x).fahrzeugId)).toEqual(["f5", "f5", "f7", "f6"]); expect(r.oeffnen).toBeUndefined();
    expect((await r.weg()).ok).toBe(true); expect([auto("f7"), auto("f5")]).toEqual(["m9", null]); expect(["a", "b"].map((x) => [fg(x).fahrzeugId, fg(x).status])).toEqual([["f7", "Bestätigt"], ["f7", "Bestätigt"]]);
  });
  it("das alte steht in der Werkstatt : zurück heißt, das neue ist wieder frei ; keine Fahrt fährt je wieder mit dem defekten", async () => {
    kaputt(); fahrten([R("a", FR)]); const r = await druck("fahrzeug-tauschen", [{ id: "fahrzeug:f7" }], "chefin", "f5"); expect(fg("a").fahrzeugId).toBe("f5"); expect(r.hinweis).toContain("macht das neue Fahrzeug wieder frei");
    const z = await r.weg(); expect(z.ok, JSON.stringify(z)).toBe(true); expect([auto("f7"), auto("f5"), fg("a").fahrzeugId]).toEqual([null, null, null]);
  });
  it("sagt die Fahrgemeinschaft nein, bleibt der Tausch, und die Fahrt wird mit dem Grund genannt", async () => {
    fahrten([R("a", FR), R("doppelt", FR, { fahrzeugId: "f6", fahrer: { maId: "m6", name: "Jan Vorlage" } })]); const r = await druck("fahrzeug-tauschen", [{ id: "fahrzeug:f7" }], "chefin", "f5"); expect(r.ok).toBe(true); expect(auto("f5")).toBe("m9"); expect(r.hinweis).toMatch(/^Noch mit dem alten Fahrzeug: Hanau Hbf, 25\.12\.2026 \(Schon in einer bestätigten/); expect(r.oeffnen.view).toBe("fahrgemeinschaft"); expect((await r.weg()).ok).toBe(true); expect(auto("f7")).toBe("m9");
  });
  it("passt das neue an einem Tag nicht, fährt ein anderes ; passt keins, wird die Fahrt genannt, mit dem Weg dorthin", async () => {
    fahrten([R("a", FR), R("b", SA, { mitfahrer: mit(6), plaetze: 8 })]); let r = await druck("fahrzeug-tauschen", [{ id: "fahrzeug:f7" }], "chefin", "f5"); expect([fg("a").fahrzeugId, fg("b").fahrzeugId]).toEqual(["f5", "f6"]); await r.weg();
    const q = F(); q.fahrzeuge = q.fahrzeuge.filter((x) => x.id !== "f6"); MEM[FUHRPARK_KEY] = q; r = await druck("fahrzeug-tauschen", [{ id: "fahrzeug:f7" }], "chefin", "f5"); expect(r.ok).toBe(true); expect([fg("a").fahrzeugId, fg("b").fahrzeugId]).toEqual(["f5", "f7"]); expect(r.hinweis).toBe("Noch mit dem alten Fahrzeug: Hanau Hbf, 26.12.2026."); expect(r.oeffnen).toEqual({ text: "Fahrgemeinschaft öffnen", view: "fahrgemeinschaft" });
  });
  it("ohne zu wählen : der erste Knopf gibt das passendste freie Auto ; ist das Auto gesund oder niemand damit unterwegs, steht er nicht da", async () => {
    const { wissenLesen } = await import("../ausfuehren.js"), weiss = (dinge) => wissenLesen({ ursache: "fahrzeug", dinge, wer: wer("fuhrpark") }), D = [{ id: "fahrzeug:f7", grund: "Werkstatt" }, { id: "fahrzeug:f2", grund: "Werkstatt" }];
    await weiss([{ id: "fahrzeug:f7" }]); expect((await knoepfe([{ id: "fahrzeug:f7" }], "fuhrpark")).knoepfe.map((x) => x.id)).not.toContain("fahrzeug-ersatz"); kaputt(); fahrten([R("a", FR), R("b", SA, { mitfahrer: mit(6), plaetze: 8 })]);
    await weiss(D); const k = (await knoepfe(D, "fuhrpark")).knoepfe; expect(k[0]).toMatchObject({ id: "fahrzeug-ersatz", haupt: true, dinge: ["fahrzeug:f7"] });
    const r = await druck("fahrzeug-ersatz", [{ id: "fahrzeug:f7", grund: "Werkstatt" }], "chefin"); expect(r.text).toMatch(/^Ersatzfahrzeug für Rosa Muster: TT-F 6, auch für die Fahrten an 2 Tagen, /); expect([auto("f6"), fg("a").fahrzeugId, fg("b").fahrzeugId]).toEqual(["m9", "f6", "f6"]); expect((await r.weg()).ok).toBe(true); expect([auto("f7"), auto("f6"), fg("a").fahrzeugId]).toEqual([null, null, null]);
    const n = await druck("fahrzeug-ersatz", [{ id: "fahrzeug:f7", grund: "Werkstatt" }], "chefin"); expect(n.text).toMatch(/^Ersatzfahrzeug für Rosa Muster: TT-F 6, auch für die Fahrten an 2 Tagen, /); expect([auto("f6"), fg("a").fahrzeugId, fg("b").fahrzeugId]).toEqual(["m9", "f6", "f6"]); expect((await n.weg()).ok).toBe(true); expect([auto("f6"), fg("a").fahrzeugId]).toEqual([null, null]);   // noch einmal : die Fahrten, die seither ohne Auto dastehen, gehen wieder mit
    expect((await TUEREN.rsErsatzGeben({ dinge: ["fahrzeug:f2"] }, wer("chefin"))).text).toBe("Dieses Fahrzeug hat gerade niemand.");
  });
});
