// ZWILLING-SMART-2 (24.12.2026) · « Der Zwilling löst » : eine Person fehlt. Erfundene Welt, keine Datenbank.
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { voll, KARTE, materialWerkzeuge, TAG, SUED, MI } from "../../../../modules/planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js"; import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../modules/v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre } from "../../../../modules/fuhrpark/logic.js";
import { _workerFabrik } from "../../../../modules/zwillingFolgen/rechnen.js"; import { dingeRein } from "../vertrag.js"; import { ersatzWege, wegeTun, wegeZurueck, kommendeSchichten, schichtenVon, doppeltWege, keineSchichtSatz, laufendeSchicht, restVonGestern, wochenMitRest, auchAbgelehnt, NUR_MITTEL } from "../../../../modules/zwillingFolgen/ersatzLoesen.js";
import { LOESUNGEN, ersatzGrund, ersatzRest, ENDE_ERFASSEN, ersatzWissenSetzen } from "../u-ersatz.js"; import { knoepfeFuer } from "../register.js"; import { loesungFehler } from "../vertrag.js";
const JETZT = Date.parse("2026-12-21T08:00:00Z"), EL = { drole: "einsatzleiter", name: "Test", jetzt: new Date(JETZT) }, ohne = async () => ({}), nein = (...n) => async (S) => Object.fromEntries(S.map((s) => [s.id, s.leute.filter((p) => n.includes(p.name))]));
let z; beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, ...materialWerkzeuge }); z = _workerFabrik(null); }); afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); z(); }); beforeEach(() => ersatzWissenSetzen("", null));
const leer = (st, b, name) => { for (const p of st.weeks[0].blocks[b].pers) for (const c of p.perDay) if (c && c.gemeldet === name) { c.gemeldet = ""; c.maId = ""; } return st; };
const D = { id: "schicht:1-2", name: "Süd", tag: MI };

describe("was die Zeile im Plan meint", () => {
  it("Schicht, Baustelle, Person, Meldung mit Tag ; was begonnen hat, zählt nicht", () => {
    const w = voll().weeks, alle = kommendeSchichten(w, JETZT), S = (d) => schichtenVon(d, alle, w, { heute: "2026-12-21" }).map((s) => s.id);
    expect(S(D)).toEqual([SUED]); expect(S({ id: "schicht:2026-12-21:1-2" })).toEqual([SUED]); expect(S({ id: "schicht:2026-12-28:1-2" })).toEqual([]); expect(S({ id: "baustelle:9", name: "Süd" })).toEqual([SUED]);
    for (const id of ["ohne-sakra:2026-12-21:1-2", "sakra:2026-12-21:1-2-0", "stoerungen:schirm:schicht:1-2", `voraus:schirm:posten:${SUED}`]) expect(S({ id }), id).toEqual([SUED]);
    expect(S({ id: "mitarbeiter:p3" })).toEqual([SUED]); expect(S({ id: "signal:x", name: "1 Posten ohne Person: Süd", tag: MI })).toEqual([SUED]); expect(S({ id: "signal:x", name: "etwas" })).toEqual([]);
    expect(kommendeSchichten(w, Date.parse("2026-12-23T06:00:00Z")).some((s) => s.id === SUED)).toBe(false);
  });
  it("eine Abwesenheit meint nur die Schichten dieser Person in ihren Tagen, nie den ganzen Tag ; nicht gelesen : keine", () => {
    const w = voll().weeks, alle = kommendeSchichten(w, JETZT), S = (a) => schichtenVon({ id: "abwesenheit:a1", name: "Abwesenheit", tag: MI }, alle, w, { heute: "2026-12-21", antraege: a }).map((s) => s.id), A = (m) => [{ id: "a1", maId: "p3", name: "Person p3", von: MI, bis: MI, ...m }];
    expect(S(A())).toEqual([SUED]); expect(S(A({ maId: "fremd", name: "Fremd" }))).toEqual([]); expect(S(A({ von: "2026-12-24", bis: "2026-12-24" }))).not.toContain(SUED); expect(S(null)).toEqual([]);
  });
});
describe("die Schicht von heute hat schon begonnen", () => {
  it("der Grund nennt sie mit ihrer Uhrzeit, statt « keine kommende Schicht » ; vorbei heißt vorbei, und kein Ersatz wird versprochen", async () => {
    const w = voll().weeks, mit = (uhr) => { const st = leer(voll(), 1, "Person p3"); st.weeks[0].blocks[1].days[2].uhrzeit = uhr; return st; }, um = Date.parse("2026-12-23T11:00:00Z");
    const g = async (uhr, d = D) => (await ersatzWege([d], { standVon: () => mit(uhr), jetzt: um, absagen: ohne })).je[d.id];
    const x = await g("08:00-18:00"); expect(x.wege).toEqual([]); expect(x.rest).toBe(true); expect(x.grund).toMatch(/^Die Schicht Süd läuft seit 08:00, Ersatz ab jetzt möglich bis 18:00\. Frei: Person p\d.*\. Die Anfahrt ist nicht berechnet\.$/);
    const st = mit("08:00-18:00"), alt = JSON.stringify(st.weeks); await ersatzWege([D], { standVon: () => st, jetzt: um, absagen: ohne }); expect(JSON.stringify(st.weeks)).toBe(alt); expect(wochenMitRest(st.weeks, [{ ...laufendeSchicht(D, st.weeks, um, { heute: MI }) }])[0].blocks[1].days[2].uhrzeit).toBe("12:01-18:00");
    ersatzWissenSetzen("person", { [D.id]: x }); expect(ersatzGrund("person", [D])).toBe(x.grund); const { knoepfe } = knoepfeFuer("person", [D], EL); expect(knoepfe.some((q) => /einsetzen/.test(q.knopf))).toBe(false); expect(knoepfe.find((q) => q.id === "aufgabe-person").wirkung).toMatch(/mit Frist heute/); expect(ersatzRest("person", [D])).toBe(`${x.grund}\n${ENDE_ERFASSEN}`); ersatzWissenSetzen("", null); expect(ersatzRest("person", [D])).toBe("");
    expect((await g("05:00-11:00")).grund).toBe("Die Schicht Süd ist seit 11:00 vorbei."); expect((await g("11:30-02:00")).grund).toMatch(/läuft seit 11:30.*02:00/);
    expect((await g("08:00-18:00", { id: "signal:x", name: "etwas" })).grund).toBe("Dieser Eintrag ist keine kommende Schicht im Plan.");
    expect(keineSchichtSatz({ id: "schicht:1-1" }, w, um, { heute: MI })).toBe("Dieser Eintrag ist keine kommende Schicht im Plan.");
  });
});
it("`fehlt` : der Schirm weiß, wer in der laufenden Schicht fehlt, der Plan noch nicht ; ohne das fehlt dort niemand", async () => {
  const st = voll(); st.weeks[0].blocks[1].days[2].uhrzeit = "08:00-18:00"; const alt = JSON.stringify(st.weeks), um = Date.parse("2026-12-23T11:00:00Z"), g = async (d) => (await ersatzWege([d], { standVon: () => st, jetzt: um, absagen: ohne })).je[D.id];
  expect((await g(D)).rest).toBe(undefined); const x = await g(dingeRein([{ ...D, fehlt: "Person p3" }])[0]); expect(x.rest).toBe(true); expect(x.grund).toMatch(/^Die Schicht Süd läuft seit 08:00/); expect(x.grund).not.toMatch(/Person p3\b/); expect(JSON.stringify(st.weeks)).toBe(alt);
});
it("der Grund steht vor dem Druck da : einer für alle, sonst keiner ; ein Eintrag, der keine Schicht ist, sagt nichts", () => {
  const L1 = "Die Schicht Süd läuft schon seit 08:00. Ein Ersatz dafür ist hier nicht gerechnet.", D2 = { id: "schicht:2-3" }, g = (ursache, a, b) => { ersatzWissenSetzen("", null); ersatzWissenSetzen(ursache, { [D.id]: { wege: [], grund: a }, ...(b === undefined ? {} : { [D2.id]: { wege: [], grund: b } }) }); return ersatzGrund(ursache, b === undefined ? [D] : [D, D2]); };
  expect(g("person", L1)).toBe(L1); expect(g("anders", L1)).toBe(L1); expect(g("person", "Dafür ist gerade niemand frei.", "Dafür ist gerade niemand frei.")).toBe("Dafür ist gerade niemand frei."); expect(g("person", L1, "Dafür ist gerade niemand frei.")).toBe("");
  expect(g("person", "Hier fehlt niemand mehr.")).toBe("Hier fehlt niemand mehr."); expect(g("offen", "Hier fehlt niemand mehr.")).toBe(""); expect(g("person", "Dieser Eintrag ist keine kommende Schicht im Plan.")).toBe(""); expect(ersatzGrund("person", [])).toBe("");
});
it("die Nacht von gestern läuft noch : der Rest gehört zu heute, die Kopie trägt ihn dort, der Plan bleibt", async () => {
  const st = leer(voll(), 1, "Person p3"); st.weeks[0].blocks[1].days[2].uhrzeit = "22:00-06:00"; const alt = JSON.stringify(st.weeks), um = Date.parse("2026-12-24T01:30:00Z"), r = (jetzt, absagen = ohne) => ersatzWege([D], { standVon: () => st, jetzt, absagen }).then((e) => e.je[D.id]);
  const x = await r(um); expect(x.rest).toBe(true); expect(x.grund).toMatch(/^Die Schicht Süd läuft seit gestern 22:00(, Ersatz ab jetzt möglich bis 06:00\. Frei: |\. Bis 06:00 ist gerade niemand frei\.)/); expect(JSON.stringify(st.weeks)).toBe(alt);
  expect((await r(Date.parse("2026-12-24T05:30:00Z"))).grund).toBe("Dieser Eintrag ist keine kommende Schicht im Plan."); expect(kommendeSchichten(st.weeks, um).some((s) => s.id === SUED)).toBe(false);
  const g = restVonGestern(st.weeks, laufendeSchicht(D, st.weeks, um, { heute: "2026-12-24" }), [{ name: "Person p4" }]), w = g.weeks[0], neu = w.blocks.at(-1); expect(g.id).toBe(`schicht:2026-12-21:${w.blocks.length - 1}-3`); expect(neu.titles[3]).toBe("Süd"); expect(neu.days[3].uhrzeit).toBe("02:31-06:00"); expect(JSON.stringify(neu.pers)).not.toMatch(/Person p4/); expect(w.blocks[1].titles[2]).toBe("");
});
it("eine zweite Absage in derselben Schicht steht dabei ; die eigene und eine andere Schicht nicht", async () => {
  const w = voll().weeks, f = (ids, ohneWen, weg) => auchAbgelehnt(ids, ohneWen, w, { jetzt: JETZT, lesen: async () => weg }), A = { [SUED]: [{ name: "Person p3", maId: "p3" }, { name: "Person p4", maId: "p4" }] };
  expect(await f([SUED], ["p3"], A)).toBe("Auch Person p4 hat dort abgelehnt. Diese Stelle braucht einen eigenen Ersatz."); expect(await f([SUED], ["p3", "name:Person p4"], A)).toBe(""); expect(await f([SUED], ["x"], A)).toBe("Auch Person p3 und Person p4 haben dort abgelehnt. Diese Stellen brauchen einen eigenen Ersatz."); expect(await f(["fremd|0|0"], ["p3"], A)).toBe(""); expect(await f([SUED], ["p3"], {})).toBe("");
});
describe("die Wege", () => {
  it("Posten leer : die beste Person mit Namen, andere daneben ; der Plan der App bleibt unberührt", async () => {
    const st = leer(voll(), 1, "Person p3"), vorher = JSON.stringify(st.weeks), r = await ersatzWege([D], { standVon: () => st, jetzt: JETZT, absagen: ohne }), w = r.je[D.id].wege;
    expect(JSON.stringify(st.weeks)).toBe(vorher); expect(w.length).toBeGreaterThan(0); for (const x of w) { expect(x.g.schichten.map((s) => s.id)).toEqual([SUED]); }
    expect(new Set(w.map((x) => x.namen.join())).size).toBe(w.length);
    ersatzWissenSetzen("person", r.je); const { knoepfe, zeilen } = knoepfeFuer("person", [D], EL); expect(knoepfe[0].knopf).toMatch(/^Person p\d.* einsetzen$/); expect(zeilen[D.id][0].haupt).toBe(true);
    expect(knoepfe.filter((x) => /^Lieber /.test(x.knopf)).length).toBe(Math.min(2, w.length - 1)); expect(knoepfe.at(-1).id).toBe("aufgabe-person");
  });
  it("drei Zeilen, eine Schicht : der Knopf nennt die Person ; zwei Schichten : ihre Zahl", async () => {
    const st = leer(voll(), 1, "Person p3"), l = [D, { id: "ohne-sakra:2026-12-21:1-2" }, { id: "baustelle:Süd", name: "Süd" }], r = await ersatzWege(l, { standVon: () => st, jetzt: JETZT, absagen: ohne }); ersatzWissenSetzen("person", r.je);
    expect(knoepfeFuer("person", l, EL).knoepfe[0].knopf).toMatch(/^Person p\d einsetzen$/); expect(knoepfeFuer("person", l, EL).zeilen[D.id][0].kurz).toMatch(/ einsetzen$/);
  });
  it("abgelehnt : die Person steht noch im Plan, der Ersatz kommt an IHRE Stelle ; niemand schlägt sie wieder vor", async () => {
    const st = voll(), r = await ersatzWege([D], { standVon: () => st, jetzt: JETZT, absagen: nein("Person p3") }), w = r.je[D.id].wege[0];
    expect(w).toBeTruthy(); expect(w.namen).not.toContain("Person p3"); expect(w.g.faelltAus).toEqual([{ name: "Person p3", id: "p3", von: MI, bis: MI }]);
    expect((await ersatzWege([{ id: "mitarbeiter:p4", name: "Person p4" }], { standVon: () => st, jetzt: JETZT, absagen: nein("Person p3") })).je["mitarbeiter:p4"].grund).toBe("Hier fehlt niemand mehr.");
  });
  it("ein offener Antrag nimmt niemanden heraus, ein genehmigter schon : ersetzt wird genau, wer fehlt", async () => {
    const mit = (status) => { const st = voll(); st.antraege = [{ id: "a1", typ: "urlaub", status, name: "Person p4", mitarbeiterId: "p4", maId: "p4", von: MI, bis: MI }]; return ersatzWege([D], { standVon: () => st, jetzt: JETZT, absagen: nein("Person p3") }); };
    expect((await mit("offen")).je[D.id].wege[0].g.faelltAus.map((x) => x.name)).toEqual(["Person p3"]); expect((await mit("genehmigt")).je[D.id].wege.flatMap((w) => w.g.faelltAus.map((x) => x.name))).toEqual(expect.arrayContaining(["Person p3", "Person p4"]));
  });
  it("alles besetzt : kein leerer Knopf, der Grund ; die Aufgabe bleibt", async () => {
    const r = await ersatzWege([D], { standVon: () => voll(), jetzt: JETZT, absagen: ohne }); expect(r.je[D.id]).toMatchObject({ wege: [], grund: "Hier fehlt niemand mehr." }); ersatzWissenSetzen("person", r.je);
    expect(knoepfeFuer("person", [D], EL).knoepfe.map((k) => k.id)).toEqual(["aufgabe-person"]);
  });
  it("« 1 Posten ohne Person » als Meldung oder mit Frist : derselbe Knopf ; andere Meldungen nicht", () => {
    for (const u of ["termin", "offen", "spaet"]) { const k = (name) => knoepfeFuer(u, [{ id: "signal:1", name, tag: MI }], EL).knoepfe.map((x) => x.id); expect(k("1 Posten ohne Person: Süd")).toContain(`${u}-beste-loesung`); expect(k("TÜV läuft ab: XX-UE 102")).not.toContain(`${u}-beste-loesung`); }
  });
  it("ein leerer Posten der NÄCHSTEN Woche : gerechnet wird bis dorthin, nie « hier fehlt niemand »", async () => {
    const st = voll(), w = structuredClone(st.weeks[0]); w.tag = "KW53-2026"; w.monday = "2026-12-28T11:00:00.000Z"; st.weeks.push(w); for (const v of Object.values(st.verf)) for (const t of ["2026-12-29", "2026-12-30", "2026-12-31"]) v[t] = "ja"; for (const p of w.blocks[1].pers) for (const c of p.perDay) if (c.gemeldet === "Person p3") { c.gemeldet = ""; c.maId = ""; }
    const x = (await ersatzWege([{ id: "schicht:2026-12-28:1-2" }], { standVon: () => st, jetzt: JETZT, absagen: ohne })).je["schicht:2026-12-28:1-2"]; expect(x.grund).toBeUndefined(); expect(x.wege[0].g.schichten.map((s) => s.id)).toEqual(["KW53-2026|1|2"]);
  });
  it("alle da, nur das Fahrzeug fehlt : « niemand frei » wäre falsch, es steht, was wirklich zu klären ist", async () => {
    const st = voll(); for (const f of st.fuhrpark.fahrzeuge) f.status = "werkstatt"; const r = await ersatzWege([{ id: "schicht:1-2" }], { standVon: () => st, jetzt: JETZT, absagen: ohne }); expect(r.je["schicht:1-2"]).toMatchObject({ wege: [], grund: NUR_MITTEL });
    const gut = await ersatzWege([{ id: "schicht:1-2" }], { standVon: () => ({ ...voll(), material: null, fuhrpark: null, unterkuenfte: null }), jetzt: JETZT, absagen: ohne }); expect(gut.je["schicht:1-2"].grund).toBe("Hier fehlt niemand mehr.");
  });
  it("vor dem Rechnen und für mehrere : derselbe Knopf, mit der Zahl", () => {
    expect(knoepfeFuer("absage", [D], EL).knoepfe[0].knopf).toBe("Beste Lösung übernehmen"); expect(knoepfeFuer("absage", [D, { id: "schicht:2-3" }], EL).knoepfe[0].knopf).toBe("Beste Lösungen übernehmen");
    const w = (name, id, rest = 0) => ({ wege: [{ kennung: id, namen: [name], folgen: [], rest, schichten: [id] }] }), D2 = { id: "schicht:2-3" }, kn = (je) => { ersatzWissenSetzen("", null); ersatzWissenSetzen("absage", je); return knoepfeFuer("absage", [D, D2], EL).knoepfe[0]; };
    expect(kn({ [D.id]: w("Ada", "a"), [D2.id]: w("Bea", "b") }).knopf).toBe("Beste Lösung für alle 2 übernehmen"); expect(kn({ [D.id]: w("Ada", "a", 1), [D2.id]: w("Bea", "b") })).toMatchObject({ knopf: "Beste Lösung für 2 Schichten übernehmen" });
    expect(kn({ [D.id]: w("Ada", "a"), [D2.id]: { wege: [], grund: "Dafür ist gerade niemand frei." } }).knopf).toBe("Ada einsetzen"); ersatzWissenSetzen("", null);
    for (const l of LOESUNGEN) expect(loesungFehler(l)).toEqual([]); expect(knoepfeFuer("person", [D], { drole: "material", jetzt: new Date() }).knoepfe[0].id).toBe("aufgabe-person");
  });
  it("doppelt zur selben Zeit : sie behält eine Baustelle, die andere bekommt einen Ersatz (ohne den Schalter des Wochenplans)", async () => {
    const st = voll(), w = st.weeks[0], neu = structuredClone(w.blocks[1]); neu.titles = neu.titles.map((t) => (t ? "Ost" : "")); for (const p of neu.pers) if (p.perDay[2].gemeldet === "Person p4") Object.assign(p.perDay[2], { gemeldet: "Person p6", maId: "p6" }); w.blocks.push(neu);
    const r = await doppeltWege([{ id: "mitarbeiter:p3", name: "Person p3" }, { id: "schicht:0-0" }], { standVon: () => st, jetzt: JETZT }), x = r.je["mitarbeiter:p3"].wege[0]; expect(x.bleibt).toMatch(/^Person p3 bleibt auf (Süd|Ost)$/); expect(x.namen).not.toContain("Person p3"); expect(r.je["schicht:0-0"].wege).toEqual([]);
  });
});
describe("tun und zurücknehmen", () => {
  const ART = { besetzen: "b", ersatz: "e", planSenden: "s", aufgabe: "a" }, STAND = { erledigt: "erledigt", zurueck: "z" };
  const hand = (halt = []) => { const ruf = [], H = { ART, STAND, kannZurueck: (s) => s.stand === "erledigt", handPlan: async (l) => ({ l }), handAusfuehren: async (p) => { ruf.push(p.l.map((a) => a.art).join("")); return { schritte: p.l.map((aktion) => ({ aktion, titel: "Aufgabe", ...(halt.includes(aktion.werte.name) ? { stand: "gesperrt", grund: "Nachweis fehlt." } : { stand: "erledigt" }) })) }; }, handZurueck: async (e) => { ruf.push("zurück"); return { schritte: e.schritte.map((s) => ({ ...s, stand: "z" })) }; } };
    const f = async () => ({ H, porten: { fenster: () => ({ weeks: [{ tag: TAG }] }) }, V: { KANAL: "k", VERSION: 1, wahlLesen: (x) => ({ ok: true, wahl: x }) }, U: { uebersetzen: async (w) => ({ selbst: [], aktionen: [...w.schichten.map((s) => ({ art: "b", objekt: { id: s.id }, werte: { name: s.personen[0].name, maId: "x", block: 1, tag: 2, pi: 0 } })), { art: "s", objekt: {}, werte: {} }, { art: "a", objekt: {}, werte: {} }] }) } }); return { f, ruf }; };
  const weg = (id, name) => ({ g: { schichten: [{ id, bau: "Süd", personen: [{ name }] }], offen: [], faelltAus: [] }, rest: 0 });
  it("jede Schicht für sich : eine geht nicht, die andere schon ; der Plan geht nur an die neue Person ; ein Rückgängig nimmt alles zurück", async () => {
    const h = hand(["Bea"]), an = [], r = await wegeTun([{ ding: "d1", weg: weg(SUED, "Ada") }, { ding: "d2", weg: weg(`${TAG}|2|3`, "Bea") }], { hand: h.f, senden: async (p) => { an.push(p.name); return ""; } });
    expect(r.getan).toEqual(["d1"]); expect(r.nicht).toEqual([["d2", "Nachweis fehlt."]]); expect(an).toEqual(["Ada"]); expect(h.ruf).toEqual(["b", "b", "a"]); expect(r.eingesetzt[0]).toMatchObject({ name: "Ada", gesendet: true });
    const ge = []; expect(await wegeZurueck(r, { hand: h.f, sagen: async (p) => ge.push([p.name, p.zugesagt]) })).toEqual([]); expect(ge).toEqual([["Ada", true]]); expect(h.ruf.filter((x) => x === "zurück")).toHaveLength(2);
  });
  it("das Fahrzeug ohne Recht im Fuhrpark : eine einzige Aufgabe für alle Fahrzeuge, keine Absage je Schritt ; mit dem Recht wird übergeben (Z4, V2)", async () => {
    const fz = (n, wer) => ({ art: "fz", objekt: { typ: "fahrzeug", id: n, name: n }, werte: { fahrzeugId: n, mitarbeiterId: wer ? "x" : "", mitarbeiterName: wer } }), spiel = async (darf) => { const h = hand(), taten = [], f = async () => { const x = await h.f(), H = { ...x.H, ART: { ...ART, fahrzeug: "fz" }, handAusfuehren: async (p) => { taten.push(...p.l.filter((a) => a.art !== "b")); return x.H.handAusfuehren(p); } };
      return { ...x, H, porten: { ...x.porten, wer: () => ({ drole: "einsatzleiter" }), darf: (b) => b !== "fuhrpark" || darf }, U: { uebersetzen: async (w) => { const T = await x.U.uebersetzen(w); return { ...T, aktionen: [...T.aktionen.filter((a) => a.art !== "a"), fz("XX-UE 1", ""), fz("XX-UE 2", "Ada")] }; } } }; }; return { r: await wegeTun([{ ding: "d1", weg: weg(SUED, "Ada") }], { hand: f, senden: async () => "" }), taten }; };
    const nein = await spiel(false); expect(nein.taten.map((a) => a.art === "fz" ? "fz" : a.objekt.id)).toEqual(["fuhrpark"]); expect(nein.taten[0].werte.beschreibung).toContain("XX-UE 1 zurücknehmen\n- XX-UE 2 an Ada geben"); expect(nein.r.hinweise).toEqual([]); expect(nein.r.dazu).toEqual([]);
    const ja = await spiel(true); expect(ja.taten.map((a) => a.art)).toEqual(["fz", "fz"]); expect(ja.r.dazu).toEqual(["Fahrzeug"]);
  });
  it("zwei Wochen in einem Druck : die Aufgabe ohne genannte Schicht geht einmal hinaus, nicht je Woche", async () => {
    const gesehen = [], h = hand(), f = async (tag) => { const x = await h.f(); return { ...x, porten: { fenster: () => ({ weeks: [{ tag }] }) }, U: { uebersetzen: async (w) => { gesehen.push(w.offen.map((o) => o.text)); const T = await x.U.uebersetzen(w); return { ...T, aktionen: [...T.aktionen.filter((a) => a.art === "b"), ...w.offen.map((o) => ({ art: "a", objekt: { id: o.profil }, werte: {} }))] }; } } }; };
    const o = [{ profil: "unterkunft", text: "Unterkunft suchen" }], mit = (id, name) => { const w = weg(id, name); return { ...w, g: { ...w.g, offen: o } }; };
    await wegeTun([{ ding: "d1", weg: mit(SUED, "Ada") }, { ding: "d2", weg: mit("KW53-2026|1|0", "Bea") }], { hand: f, senden: async () => "" }); expect(gesehen).toEqual([["Unterkunft suchen"], []]);
  });
  it("der Plan ging nicht hinaus : eingesetzt, und es steht da", async () => { const h = hand(), r = await wegeTun([{ ding: "d1", weg: weg(SUED, "Ada") }], { hand: h.f, senden: async () => "kein Konto in der App" }); expect(r.getan).toEqual(["d1"]); expect(r.hinweise).toEqual(["Ada hat den Plan noch nicht: kein Konto in der App"]); });
});
