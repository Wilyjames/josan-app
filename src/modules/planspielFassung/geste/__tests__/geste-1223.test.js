// PLANSPIEL-FASSUNG · GESTE — le contrat du message, et la traduction en gestes. Portes factices, monde inventé, jamais la vraie base.
import { describe, it, expect } from "vitest";
import { wahlLesen, ablageNehmen, vonDerSeite, ort, antwort, ABLAGE, ganzeWorte, wegFuerVerlauf } from "../vertrag.js";
import { uebersetzen, gleicheFunktion } from "../uebersetzen.js";
import { fassungGesteAn, FASSUNG_GESTE_SCHALTER } from "../schalter.js";
import { handFensterMelden, handFenster } from "../../../planspiel1215/host/plan1222/hand/fenster.js";
import { handPlan, handAusfuehren, handZurueck } from "../../../planspiel1215/host/plan1222/hand/index.js";
import { frage, frageHostSetzen, _frageZuruecksetzen } from "../../../../lib/frage.js";
import { falscheWelt } from "../../../planspiel1215/host/plan1222/hand/__tests__/_falsch.js";
import { planSenden } from "../../../planspiel1215/host/plan1222/hand/handgriffe/plan.js";
import { planSendenLage } from "../../../einsatzsteuerung/planSenden.js";

const M = (mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf: "r1", titel: "Weg A", grund: "Erster Weg", schichten: [], ...mehr });
/** Une semaine inventée : cells[bloc][tag] = [[personne, fonction], …] ; lage la relit comme l'app. */
function welt(bloecke, mehr = {}) {
  const x = falscheWelt(mehr), { fenster, p } = x;
  fenster.week = { tag: "KW52", monday: new Date(2026, 11, 21), blocks: bloecke.map((b) => ({ titles: b.titel, pers: Array.from({ length: Math.max(...Object.values(b.z).map((l) => l.length)) }, () => ({})) })) };
  fenster.weeks = [fenster.week];
  p.woche = async (t) => (t === "KW52" ? fenster.week : null);
  p.plan = async () => ({ lage: (w, o) => { const c = ((bloecke[o.block] || { z: {} }).z[o.tag] || [])[o.pi]; return c ? { abwesender: c[0], funktion: c[1] } : { abwesender: "", funktion: "" }; } });
  return x;
}
const titel = (t, n = "Halle") => Array.from({ length: 7 }, (_, i) => (i === t ? n : ""));
const S = (o) => ({ id: "KW52|0|1", bau: "Halle", personen: [{ name: "Berta Muster", funktion: "150" }], ...o });
const lies = (m) => { const r = wahlLesen(m); expect(r.ok, r.grund).toBe(true); return r.wahl; };
const arten = (r) => r.aktionen.map((a) => a.art);

describe("Vertrag", () => {
  it("nimmt nur unsere Nachricht, und nur was lesbar ist", () => {
    expect(ort("21.12-27.12.26|6|4")).toEqual({ weekTag: "21.12-27.12.26", block: 6, tag: 4 }); expect(ort("x|1|7")).toBe(null);
    for (const m of [null, {}, M({ v: 2, schichten: [S()] }), M({ ruf: "" }), M(), M({ schichten: [{ id: "kaputt" }] }), M({ schichten: [S({ personen: [{ name: 5 }] })] }), M({ schichten: Array(61).fill(S()) })]) expect(wahlLesen(m).ok).toBe(false);
    const w = lies(M({ boese: 1, schichten: [S({ extra: { a: 1 }, personen: [{ name: " Berta  Muster ", funktion: "150", lohn: 9 }] })], offen: [{ profil: "lohn", text: "x" }, { profil: "fuhrpark", text: "Reifen" }] }));
    expect(w.schichten[0].personen).toEqual([{ name: "Berta Muster", id: "", funktion: "150" }]); expect(w.offen).toEqual([{ profil: "fuhrpark", text: "Reifen", z: "w", hand: true, name: "", titel: "", ids: null, vorSenden: false }]); expect(JSON.stringify(w)).not.toMatch(/boese|extra|lohn/);
  });
  it("die Ablage gilt einmal, und nur kurz", () => {
    const m = new Map(), sp = { getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k) }, leg = (am) => m.set(ABLAGE, JSON.stringify({ am, geste: M({ schichten: [S()] }) }));
    expect(ablageNehmen(sp, 1000)).toBe(null);
    leg(1000); expect(ablageNehmen(sp, 2000).ok).toBe(true); expect(ablageNehmen(sp, 2000)).toBe(null);
    leg(1000); expect(ablageNehmen(sp, 1000 + 11 * 60000)).toMatchObject({ ok: false }); expect(m.size).toBe(0);
    m.set(ABLAGE, "{"); expect(ablageNehmen(sp).ok).toBe(false);
    for (const [zurueck, soll] of [["/entscheidungen", "/entscheidungen"], ["//boese.example", undefined], ["https://boese.example", undefined], [undefined, undefined]]) { m.set(ABLAGE, JSON.stringify({ am: 1000, geste: M({ schichten: [S()] }), zurueck })); expect(ablageNehmen(sp, 2000).zurueck).toBe(soll); }
  });
  it("nur aus unserem Rahmen, gleiche Herkunft, richtiger Pfad", () => {
    const s = { location: { pathname: "/planspiel-fassung/" } }, f = { location: { pathname: "/anders/" } }, w = { location: { origin: "https://a" }, document: { querySelectorAll: () => [{ contentWindow: s }, { contentWindow: f }] } };
    expect(vonDerSeite({ origin: "https://a", source: s }, w)).toBe(true);
    for (const e of [{ origin: "https://b", source: s }, { origin: "https://a", source: f }, { origin: "https://a", source: {} }, { origin: "https://a", source: null }]) expect(vonDerSeite(e, w)).toBe(false);
    expect(antwort("r1", "ganz", "ok")).toEqual({ kanal: "josan-planspiel", v: 1, art: "stand", ruf: "r1", stand: "ganz", satz: "ok" });
  });
});

describe("Schalter", () => {
  it("AUS: das Fenster bleibt leer und nichts wird gezeichnet ; AN: beides", () => {
    expect(fassungGesteAn(() => false)).toBe(false); expect(fassungGesteAn(() => "an")).toBe(false);
    expect(handFensterMelden({ a: 1 }, () => false)).toBe(null); expect(handFenster()).toBe(null);
    expect(handFensterMelden({ a: 1 }, (k) => k === FASSUNG_GESTE_SCHALTER, () => "chefin")).not.toBe(null); expect(handFenster()).toEqual({ a: 1 });
    expect(handFensterMelden({ a: 1 }, (k) => k === "planspiel:plan_konzept_1222")).toBe(null); handFensterMelden(null, () => false);
  });
});

describe("Vom Weg zum Schritt", () => {
  it("Funktion: Code, Kürzel oder Name, nie geraten", () => { expect(gleicheFunktion("150", "150 SA")).toBe(true); expect(gleicheFunktion("", "150")).toBe(false); expect(gleicheFunktion("100", "150")).toBe(false); });
  it("wer als abwesend gemeldet ist, wird ersetzt ; der Plan geht zuletzt hinaus", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"]] } }]), r = await uebersetzen(lies(M({ schichten: [S()] })), x.p);
    expect(arten(r)).toEqual(["plan.ersatz", "plan.senden"]); expect(r.selbst).toEqual([]);
    expect(r.aktionen[0].werte).toEqual({ weekTag: "KW52", block: 0, tag: 1, pi: 0, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" });
  });
  it("T2 lot 17 : die Zeile ist gelöscht : sie kommt mit ihrer Funktion am Ende des Kastens zurück ; ohne Angabe oder mit anderer Funktion bleibt es bei der Hand", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Carl Probe", "100"]] } }]); x.fenster.antraege = [];
    const r = await uebersetzen(lies(M({ schichten: [S({ platzWeg: ["150 SA"] })] })), x.p);
    expect(arten(r)).toEqual(["plan.besetzen", "plan.senden"]); expect(r.selbst).toEqual([]);
    expect(r.aktionen[0].werte).toEqual({ weekTag: "KW52", block: 0, tag: 1, pi: 1, name: "Berta Muster", maId: "m2", neueZeile: "150 SA" });
    for (const s of [S(), S({ platzWeg: ["100 SI"] })]) { const q = await uebersetzen(lies(M({ schichten: [s] })), x.p); expect(arten(q)).not.toContain("plan.besetzen"); expect(q.selbst[0].grund).toBe("Die App findet dafür keinen eindeutigen Platz im Wochenplan."); }
  });
  it("wer nur in der Probe ausfällt: Einplanen statt ; freie Zeile: Einplanen", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"], ["", "100"]] } }]); x.fenster.antraege = [];
    const r = await uebersetzen(lies(M({ schichten: [S({ personen: [{ name: "Berta Muster", funktion: "150" }, { name: "Carl Probe", funktion: "100" }] })], faelltAus: [{ name: "Anton Beispiel", von: "2026-12-22", bis: "2026-12-22" }] })), x.p);
    expect(arten(r)).toEqual(["plan.besetzen", "plan.besetzen", "plan.senden"]); expect(r.aktionen[0].werte.statt).toBe("Anton Beispiel"); expect(r.aktionen[1].werte).not.toHaveProperty("statt"); expect(r.aktionen[1].werte.pi).toBe(1);
  });
  it("nichts wird geraten: besetzter Platz, andere Baustelle, unbekannter oder doppelter Name, fremde Woche", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Carl Probe", "150"]] } }]);
    const eins = async (s, f) => { if (f) f(); const r = await uebersetzen(lies(M({ schichten: [S(s)] })), x.p); expect(r.aktionen).toEqual([]); return r.selbst[0]; };
    expect((await eins({})).grund).toContain("keinen eindeutigen Platz"); expect((await eins({ bau: "Brücke" })).grund).toContain("steht im Wochenplan jetzt Halle"); expect((await eins({ id: "KW52|0|3" })).grund).toContain("keine Schicht mehr");
    expect((await eins({ id: "KW51|0|1" })).grund).toContain("nicht gelesen"); expect((await eins({ personen: [{ name: "Niemand", funktion: "150" }] })).grund).toContain("nicht in den Stammdaten");
    const d = await eins({}, () => x.fenster.stammdaten.mitarbeiter.push({ id: "m9", name: "Berta Muster" })); expect(d.grund).toBe("Es gibt 2 Personen mit dem Namen Berta Muster."); expect(d.ziel).toEqual({ view: "plan", weekTag: "KW52", bi: 0 });
  });
  it("bleibt ein Schritt offen, wird er genannt ; „Plan senden“ steht trotzdem in der Liste", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"]] } }]);
    const r = await uebersetzen(lies(M({ schichten: [S({ personen: [{ name: "Berta Muster", funktion: "150" }, { name: "Carl Probe", funktion: "100" }] })] })), x.p);
    expect(arten(r)).toEqual(["plan.ersatz", "plan.senden"]); expect(r.fehlt).toEqual(["Carl Probe ist noch nicht eingeplant"]); expect(r.selbst).toHaveLength(1);
  });
  it("wer am selben Tag woanders steht, kommt erst nach seinem Weggang ; ohne Weggang von Hand", async () => {
    const bl = [{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"]] } }, { titel: titel(1, "Brücke"), z: { 1: [["Berta Muster", "150"]] } }], x = welt(bl);
    const zwei = S({ id: "KW52|1|1", bau: "Brücke", personen: [{ name: "Carl Probe", funktion: "150" }], bleiben: [] });
    const r = await uebersetzen(lies(M({ schichten: [S(), zwei] })), x.p); expect(r.aktionen.map((a) => a.werte.name || a.werte.ersatz || "-")).toEqual(["Carl Probe", "Berta Muster", "-"]);
    const o = await uebersetzen(lies(M({ schichten: [S()] })), x.p); expect(o.aktionen).toEqual([]); expect(o.selbst[0].grund).toContain("schon woanders eingeplant");
  });
  it("steht die Person schon dort und hat den Plan: nichts zu tun", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Berta Muster", "150"]] } }], { gesendet: true }), r = await uebersetzen(lies(M({ schichten: [S()] })), x.p); expect(r).toMatchObject({ aktionen: [], selbst: [] });
  });
  it("nach einer Panne: die Person steht schon dort, der Plan ist nicht gesendet → der Rest nennt „Plan senden“, und wer ihn öffnet, macht ihn fertig", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Berta Muster", "150"]] } }]), r = await uebersetzen(lies(M({ schichten: [S()] })), x.p);
    expect(arten(r)).toEqual(["plan.senden"]); expect(r.punkte[0].titel).toBe("Berta Muster hat noch nicht zugesagt");
    const erg = await handAusfuehren(await handPlan(r.aktionen, { porten: x.p, schonFertig: true }), { ja: true, porten: x.p });
    expect(erg.stand).toBe("ganz"); expect(x.namen()).toContain("senden"); expect((await uebersetzen(lies(M({ schichten: [S()] })), x.p)).aktionen).toEqual([]);
  });
  it("der Bildschirm der zweiten Person ist älter als der Server: erst nachziehen, dann sagen, ob der Plan noch hinaus muss", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Berta Muster", "150"]] } }]), alt = x.fenster.week, neu = { ...alt, blocks: [{ ...alt.blocks[0], frisch: true }] };
    x.p.woche = async () => neu; x.fenster.updateWeek = (t, f) => { const c = { ...x.fenster.week }; f(c); x.fenster.week = c; x.fenster.weeks = [c]; };
    const s0 = x.p.senden; x.p.senden = async () => ({ ...(await s0()), lage: ({ week }) => ({ zuSenden: week.blocks[0].frisch ? ["Berta Muster"] : [], einsaetze: [] }) });
    expect(arten(await uebersetzen(lies(M({ schichten: [S()] })), x.p))).toEqual(["plan.senden"]);
    x.fenster.week = alt; x.fenster.weeks = [alt]; x.p.tippt = async () => true; const r = await uebersetzen(lies(M({ schichten: [S()] })), x.p); expect(r.aktionen).toEqual([]); expect(r.selbst).toHaveLength(1);
  });
  it("wartet nur jemand anderes auf den Plan: kein Schritt von diesem Weg ; Sendestand nicht gelesen: es wird gesagt, nie „nichts zu tun“", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Berta Muster", "150"]] } }], { gesendet: true, gesperrt: ["Anton Beispiel"] }); expect((await uebersetzen(lies(M({ schichten: [S()] })), x.p)).aktionen).toEqual([]);
    x.fenster.waState = null; const r = await uebersetzen(lies(M({ schichten: [S()] })), x.p); expect(r.aktionen).toEqual([]); expect(r.selbst[0]).toMatchObject({ text: "Plan senden", grund: expect.stringContaining("weiß gerade nicht") });
  });
  it("Fahrzeug: nur mit eindeutigem Kennzeichen und Fahrer ; wer es schon hat, bekommt keinen Schritt", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [] } }]), los = async (f) => uebersetzen(lies(M({ schichten: [S({ personen: [], fahrzeug: f })] })), x.p);
    const r = await los({ name: "Bus B XX-1", fahrer: "Berta Muster" }); expect(r.aktionen[0]).toMatchObject({ art: "fahrzeug.zuordnen", werte: { fahrzeugId: "f1", mitarbeiterId: "m2" }, basis: { maId: "m1" } }); expect(r.aktionen[0].werte).not.toHaveProperty("grund");
    expect((await los({ name: "B-XX 1", fahrer: "Anton Beispiel" })).aktionen).toEqual([]); expect((await los({ name: "Z-9", fahrer: "Berta Muster" })).selbst[0].grund).toContain("nicht im Fuhrpark"); expect((await los({ name: "B-XX 1" })).selbst[0].grund).toContain("keinen Fahrer");
  });
  it("offene Punkte: jeder wird genannt ; fehlendes Bett oder unmöglicher Weg steht neben „Plan senden“, nichts hält ihn auf", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"]] } }]), O = (z, mehr) => ({ profil: "unterkunft", name: "Unterkunft", z, titel: "Bett fehlt: 6 Nächte (Berta Muster)", text: "Kein Bett vergeben.", ids: ["KW52|0|1"], ...mehr });
    const los = (...offen) => uebersetzen(lies(M({ schichten: [S()], offen })), x.p);
    const f = await los(O("f")); expect(arten(f)).toEqual(["plan.ersatz", "plan.senden", "aufgabe.zuweisen"]); expect(f.fehlt).toEqual(["Bett fehlt: 6 Nächte (Berta Muster)"]); expect(f.aktionen[2].werte.beschreibung).toContain("Bett fehlt: 6 Nächte");
    expect(f.punkte.map((q) => q.titel)).toEqual(["Berta Muster hat noch nicht zugesagt", "Bett fehlt: 6 Nächte (Berta Muster)"]);
    const w = await los(O("w", { profil: "fahrgemeinschaft", name: "Weg", titel: "Fahrzeit nicht gelesen (Berta Muster)" })); expect(arten(w)).toEqual(["plan.ersatz", "plan.senden"]); expect(w.fehlt).toEqual([]); expect(w.punkte).toHaveLength(2);   // dit, mais personne n'est chargé
    const u = await los(O("x", { profil: "fahrgemeinschaft", name: "Weg", titel: "Schicht nicht zu erreichen" })); expect(arten(u)).toEqual(["plan.ersatz", "plan.senden"]); expect(u.fehlt).toHaveLength(1);
    expect((await los(O("f", { profil: "material", titel: "Material fehlt" }))).fehlt).toEqual([]);   // le matériel se dit plus haut, dans les points
    expect((await los(O("f", { ids: ["KW51|0|1"] }))).fehlt).toEqual([]);   // une autre semaine
    expect((await los({ profil: "unterkunft", text: "Bett klären" })).fehlt).toEqual(["Bett klären"]);
    expect(wahlLesen(M({ schichten: [S()], offen: Array(301).fill(O("w")) })).ok).toBe(false);
  });
  it("ein Fahrzeug, das der Fuhrpark ablehnt, wird genannt ; der Plan bleibt sendbar", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"]] } }]), los = async () => uebersetzen(lies(M({ schichten: [S({ fahrzeug: { name: "B-XX 1", fahrer: "Berta Muster" } })] })), x.p);
    expect(arten(await los())).toEqual(["plan.ersatz", "fahrzeug.zuordnen", "plan.senden"]);
    const darf = x.p.darf; x.p.darf = (b, d) => b !== "fuhrpark" && darf(b, d); const o = await los(); expect(arten(o)).toEqual(["plan.ersatz", "fahrzeug.zuordnen", "plan.senden"]); expect(o.fehlt[0]).toContain("kann nicht übergeben werden"); x.p.darf = darf;   // sans le droit « Fuhrpark », le véhicule ne part pas : c'est dit, le plan reste proposé
    x.welt.fz[0].tuevBis = "2026-01-01"; const r = await los(); expect(arten(r)).toEqual(["plan.ersatz", "fahrzeug.zuordnen", "plan.senden"]); expect(r.fehlt[0]).toContain("kann nicht übergeben werden");
    x.welt.fz[0].tuevBis = ""; x.welt.fz[0].status = "werkstatt"; const y = await los(); expect(arten(y)).toContain("plan.senden");
    const plan = await handPlan(y.aktionen, { porten: x.p }); expect(plan.schritte.find((q) => q.art === "fahrzeug.zuordnen")).toMatchObject({ stand: "bereit", satz: expect.stringContaining("Achtung: Fahrzeug in der Werkstatt") });
    expect(plan.schritte.find((q) => q.art === "fahrzeug.zuordnen").satz).toMatch(/Der Wechsel gilt sofort, geplant ist er für \d\d\.\d\d\.\d{4}\.$/);   // der Fuhrpark kennt kein « ab » : gesagt vor dem Ja
  });
  it("die Person, die der Fall nennt, geht vor einer anderen Kranken derselben Schicht", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"], ["Cora Probe", "150"]] } }]), los = async (faelltAus) => (await uebersetzen(lies(M({ schichten: [S()], faelltAus })), x.p)).aktionen[0];
    expect(await los([])).toMatchObject({ art: "plan.ersatz", werte: { abwesender: "Anton Beispiel" } });   // sans nom dans le cas : la personne malade
    expect(await los([{ name: "Cora Probe", von: "2026-12-22", bis: "2026-12-22" }])).toMatchObject({ art: "plan.besetzen", werte: { pi: 1, statt: "Cora Probe", name: "Berta Muster" } });
  });
  it("Fahrzeug ohne TÜV: der Fahrer gibt es zuerst zurück, dann bekommt er das neue ; eines in Ordnung bleibt bei ihm", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [] } }]); x.welt.fz.push({ id: "f9", kennzeichen: "B-XX 9", name: "Bus 9", mitarbeiterId: "m2", tuevBis: "2026-01-01" }); x.welt.fzWer.f9 = "Berta Muster"; x.welt.fz[0].mitarbeiterId = null;
    const los = () => uebersetzen(lies(M({ schichten: [S({ personen: [], fahrzeug: { name: "B-XX 1", fahrer: "Berta Muster" } })] })), x.p), porten = { ...x.p, accord: true };
    const r = await los(); expect(r.aktionen.map((a) => [a.werte.fahrzeugId, a.werte.mitarbeiterId])).toEqual([["f9", ""], ["f1", "m2"]]);
    const plan = await handPlan(r.aktionen, { porten }); expect(plan.schritte.map((q) => [q.stand, q.zurueck.moeglich])).toEqual([["bereit", false], ["bereit", true]]);
    const erg = await handAusfuehren(plan, { ja: true, porten, accord: true }); expect(erg.stand).toBe("ganz"); expect(x.welt.fz.map((f) => f.mitarbeiterId).slice(-1)).toEqual([null]); expect(x.welt.fz[0].mitarbeiterId).toBe("m2");
    x.welt.fz[0].mitarbeiterId = null; Object.assign(x.welt.fz[x.welt.fz.length - 1], { mitarbeiterId: "m2", tuevBis: "2030-01-01" }); const y = await los(); expect(y.aktionen).toHaveLength(1);
    expect((await handPlan(y.aktionen, { porten })).schritte[0].grund).toContain("fährt bereits B-XX 9");
  });
  it("die Aufgabe nennt Baustelle, Tag und Sache ; zwei Schichten haben nie denselben Titel", async () => {
    const x = welt([{ titel: ["", "Halle", "Halle", "", "", "", ""], z: { 1: [["Anton Beispiel", "150"]], 2: [["Anton Beispiel", "150"]] } }]), O = (id, mehr) => ({ profil: "unterkunft", name: "Unterkunft", z: "w", titel: "Bett: Bedarf nicht geprüft (Berta Muster → Baustelle)", text: "Die Entfernung ist nicht gelesen.", ids: [id], ...mehr });
    const titelVon = async (tag, offen) => (await uebersetzen(lies(M({ schichten: [S({ id: `KW52|0|${tag}` })], offen })), x.p)).aktionen.find((a) => a.art === "aufgabe.zuweisen").werte.titel;
    const a = await titelVon(1, [O("KW52|0|1")]), b = await titelVon(2, [O("KW52|0|2")]);
    expect(a).toMatch(/, Di \d\d\.\d\d\. · Bett: Bedarf nicht geprüft$/); expect(b).toMatch(/, Mi \d\d\.\d\d\. · Bett: Bedarf nicht geprüft$/); expect(a).not.toBe(b);
    expect(await titelVon(1, [O("KW52|0|1"), O("KW52|0|1", { titel: "Schlüssel fehlt" })])).toMatch(/, Di \d\d\.\d\d\.: 2 Punkte klären$/);
  });
  it("der Rest wird eine Aufgabe je Profil ; ohne Fenster: nicht gelesen", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Berta Muster", "150"]] } }]), r = await uebersetzen(lies(M({ offen: [{ profil: "unterkunft", text: "Bett klären" }, { profil: "unterkunft", text: "Schlüssel" }] })), x.p);
    expect(r.aktionen).toHaveLength(1); expect(r.aktionen[0].werte).toMatchObject({ besitzerRolle: "unterkunft", titel: "Weg A: 2 Punkte klären" });
    x.p.fenster = () => null; expect((await uebersetzen(lies(M({ schichten: [S()] })), x.p)).nichtGelesen).toBeTruthy();
  });
});

describe("Vor und nach dem Ja", () => {
  it("„Plan senden“ nennt genau die, die die App danach fragt : Rechnung der App auf der Woche NACH den Schritten davor", async () => {
    const zelle = (g) => ({ gemeldet: g, abgerechnet: "", maId: "", funktion: "150" }), leer = () => ({ gemeldet: "", abgerechnet: "", funktion: "" }), zeile = (z) => ({ perDay: Array.from({ length: 7 }, (_, d) => (z[d] === undefined ? leer() : zelle(z[d]))) });
    const block = (pers) => ({ titles: Array(7).fill("Halle"), days: Array.from({ length: 7 }, () => ({ start: "08:00", ende: "16:00" })), pers }), w = { weekTag: "KW52" }, MA = ["Anton Beispiel", "Berta Muster", "Clara Probe"].map((name, i) => ({ id: `m${i + 1}`, name }));
    const lesen = async (blocks, davor) => { const x = falscheWelt(), vorher = JSON.stringify(blocks); Object.assign(x.fenster, { weeks: [{ tag: "KW52", monday: new Date(2026, 11, 21), blocks }], stammdaten: { mitarbeiter: MA } }); x.p.senden = async () => ({ lage: planSendenLage }); const q = { ...x.p, davor }, l = await planSenden.lesen(w, q), an = await planSenden.vorschau(w, l, q); expect(JSON.stringify(blocks)).toBe(vorher); expect(await planSenden.lesen(w, x.p)).toEqual(l); const namen = planSenden.betroffen(w, l, q, an); expect(planSenden.satz(w, l, q, an)).toContain(`geht an ${namen.length} Person`); return { offen: namen.length, namen: namen.join(", ") }; };
    const E = (tag, name, statt, pi = 0) => (statt ? { art: "plan.ersatz", werte: { ...w, block: 0, tag, pi, abwesender: statt, ersatz: name, ersatzMaId: "m2" } } : { art: "plan.besetzen", werte: { ...w, block: 0, tag, pi, name, maId: "m2" } });
    // Ein Platz ist frei, eine andere Person wartet schon : beide bekommen den Plan.
    const frei = [block([zeile({ 3: "" }), zeile({ 4: "Anton Beispiel" })])];
    expect(await lesen(frei, [])).toEqual({ offen: 1, namen: "Anton Beispiel" }); expect(await lesen(frei, [E(3, "Berta Muster")])).toEqual({ offen: 2, namen: "Anton Beispiel, Berta Muster" });
    // Eine Person wird in allen ihren Schichten ersetzt : sie bekommt nichts mehr, nur die neue. Behält sie eine Schicht, bekommt sie den Plan weiter.
    const zwei = () => [block([zeile({ 3: "Anton Beispiel", 5: "Anton Beispiel" })])], beide = [E(3, "Berta Muster", "Anton Beispiel"), E(5, "Berta Muster", "Anton Beispiel")];
    expect(await lesen(zwei(), beide)).toEqual({ offen: 1, namen: "Berta Muster" }); expect(await lesen(zwei(), beide.slice(0, 1))).toEqual({ offen: 2, namen: "Anton Beispiel, Berta Muster" });
    // Schon eingetragen (die Schritte davor sind gemacht) : dieselbe Antwort, nichts doppelt. Eine andere Woche zählt nicht.
    expect(await lesen([block([zeile({ 3: "Berta Muster" })])], [E(3, "berta muster")])).toEqual({ offen: 1, namen: "Berta Muster" }); expect(await lesen(frei, [{ art: "plan.besetzen", werte: { weekTag: "KW51", block: 0, tag: 3, pi: 0, name: "Clara Probe" } }])).toEqual({ offen: 1, namen: "Anton Beispiel" });
  });
  it("das Ja gilt für diese Liste : der Blick nach vorn macht den Stand nicht „geändert“, alle Schritte laufen ; auch wenn einer weggelassen wird", async () => {
    const zelle = (g) => ({ gemeldet: g, abgerechnet: "", maId: "", funktion: "150" }), w = { weekTag: "KW52" }, akt = [{ id: "a", art: "plan.ersatz", werte: { ...w, block: 0, tag: 1, pi: 0, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" } }, { id: "b", art: "plan.senden", werte: w }];
    const neu = () => { const x = falscheWelt(), s = x.p.senden; Object.assign(x.fenster.week, { blocks: [{ titles: Array(7).fill("Halle"), days: Array.from({ length: 7 }, () => ({})), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => zelle(d === 1 ? "Anton Beispiel" : "")) }] }] }); x.p.senden = async () => ({ ...(await s()), lage: planSendenLage }); return x; };
    const x = neu(), plan = await handPlan(akt, { porten: x.p }); expect(plan.schritte[1]).toMatchObject({ stand: "bereit", betroffen: ["Berta Muster"], lage: { offen: 1, namen: "Anton Beispiel" }, satz: expect.stringContaining("geht an 1 Person.") });
    const erg = await handAusfuehren(plan, { ja: true, porten: x.p }); expect(erg.schritte.map((s) => [s.art, s.stand, s.grund])).not.toContainEqual(["plan.senden", "veraltet", "Der Stand hat sich gerade geändert."]); expect(erg.schritte[0].stand).toBe("erledigt"); expect(x.namen()).toContain("senden");
    const y = neu(), p2 = await handPlan(akt, { porten: y.p }), ohne = await handAusfuehren(p2, { ja: true, ohne: ["a"], porten: y.p }); expect(ohne.schritte[0].stand).toBe("ausgelassen"); expect(y.namen()).toContain("senden");
  });
  it("wer diese Schicht schon abgelehnt hat, wird im Satz genannt", async () => {
    const x = falscheWelt(), alt = x.p.einplanen; x.p.einplanen = async () => ({ ...(await alt()), hatAbgelehnt: async (w, o, name) => (name === "Berta Muster" ? { am: "2026-12-21", grund: "Termin." } : null) });
    const akt = [{ id: "a", art: "plan.ersatz", werte: { weekTag: "KW52", block: 0, tag: 1, pi: 0, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" } }], plan = await handPlan(akt, { porten: x.p });
    expect(plan.schritte[0].stand).toBe("bereit"); expect(plan.schritte[0].satz).toContain("Berta Muster hat diese Schicht schon abgelehnt (21.12.2026). Grund: Termin.");
  });
  it("zweites Senden: zählt, was der Server hat, nicht den alten Bildschirm ; wer wirklich fehlt, bleibt genannt", async () => {
    const x = falscheWelt(), server = { ...x.fenster.week, frisch: true }, namen = ["Anton Beispiel", "Berta Muster"]; let weg = false; x.p.woche = async () => server;
    const p0 = await x.p.senden(); let da = []; x.p.senden = async () => ({ ...p0, lage: ({ week }) => ({ zuSenden: weg && week.frisch ? da : namen, einsaetze: [] }), senden: async () => { weg = true; return true; }, melden() {} });
    const los = async () => { weg = false; return (await handAusfuehren(await handPlan([{ id: "a", art: "plan.senden", werte: { weekTag: "KW52" } }], { porten: x.p }), { ja: true, porten: x.p })).schritte[0]; };
    expect(await los()).toMatchObject({ stand: "erledigt", grund: "Gesendet an 2 von 2." });
    da = ["Berta Muster"]; expect((await los()).grund).toBe("Gesendet an 1 von 2. Nicht gesendet an: Berta Muster.");
  });
});

describe("Was die App unterwegs fragt, und was zurückgeht", () => {
  it("die Feuille leiht sich die Frage der App und gibt sie zurück", async () => {
    _frageZuruecksetzen(); const wer = [], app = frageHostSetzen((e) => { wer.push("app"); e.aufloesen(true); }), blatt = frageHostSetzen((e) => { wer.push("blatt"); e.aufloesen(true); });
    await frage({}); blatt(); await frage({}); expect(wer).toEqual(["blatt", "app"]);
    const b2 = frageHostSetzen((e) => { wer.push("b2"); e.aufloesen(true); }); app(); await frage({}); b2(); expect(wer.at(-1)).toBe("b2");
    let still = true; frage({}).then(() => { still = false; }); await Promise.resolve(); expect(still).toBe(true); _frageZuruecksetzen();   // plus personne : la question attend, jamais un hôte parti
  });
  it("eine Aufgabe trägt das Profil, das sie gibt ; bleibt sie liegen, geht der Plan trotzdem zurück", async () => {
    const x = falscheWelt(), akt = [{ id: "a", art: "plan.ersatz", werte: { weekTag: "KW52", block: 0, tag: 1, pi: 0, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" } }, { id: "b", art: "aufgabe.zuweisen", werte: { besitzerRolle: "fuhrpark", titel: "Reifen", deadline: "2027-01-08" } }];
    const erg = await handAusfuehren(await handPlan(akt, { porten: x.p }), { ja: true, porten: x.p }); expect(erg.stand).toBe("ganz");
    expect(x.ruf.find((r) => r[0] === "todoSpeichern")[1]).toMatchObject({ gesetztVon: "chefin", zugewiesenVon: "Dora Leitung" });
    x.welt.kaputt.todoLoeschen = "Nur wer die Aufgabe gegeben hat, kann sie löschen"; const z = await handZurueck(erg, { porten: x.p });
    expect(z.stand).toBe("teilweise"); expect(x.welt.zelle.abwesender).toBe("Anton Beispiel"); expect(z.schritte[1].grund).toContain("Rückgängig ging nicht");
  });
});

describe("Das Entscheidungs-Journal kennt den Weg und seinen Grund", () => {
  const GRUND = "22,5 Std. werden frei; 135 Std. bleiben offen. Davon 22,5 Std. erst nach Bestätigung: Clara Drittel (150: Nachweis offen); Berta Muster (200: Nachweis offen).";
  const wahl = () => lies(M({ titel: "Vorschlag A: Berta Muster springt ein (Halle)", grund: GRUND, schichten: [S({ personen: [{ name: "Berta Muster", funktion: "200" }] })] }));
  it("Titel und Grund gehen mit, ohne einen einzigen Namen", () => {
    expect(wegFuerVerlauf(wahl())).toEqual({ titel: "Vorschlag A: die Person springt ein (Halle)", grund: "22,5 Std. werden frei; 135 Std. bleiben offen." });
    expect(wegFuerVerlauf({ ...wahl(), grund: "Anna Eins: fällt aus." }).grund).toBe(""); expect(wegFuerVerlauf({ ...wahl(), grund: "Berta Muster ist frei." }).grund).toBe("die Person ist frei.");
  });
  it("die Zeile im Verlauf trägt beides", async () => {
    const x = falscheWelt(), akt = [{ id: "a", art: "plan.ersatz", werte: { weekTag: "KW52", block: 0, tag: 1, pi: 0, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" } }], zeilen = []; x.p.verlauf = async (z) => { zeilen.push(z); };
    await handAusfuehren(await handPlan(akt, { porten: x.p, weg: wegFuerVerlauf(wahl()) }), { ja: true, porten: x.p });
    const z = zeilen.find((y) => y.aktion === "planspiel_geste"); expect(z.grund).toBe("22,5 Std. werden frei; 135 Std. bleiben offen."); expect(z.details.weg).toBe("Vorschlag A: die Person springt ein (Halle)"); expect(JSON.stringify(z)).not.toMatch(/Berta|Clara|Anton/);
  });
  it("ein langer Grund endet nie mitten im Wort", () => {
    const t = ganzeWorte("Mitarbeiter ".repeat(60).trim(), 400); expect(t.length).toBeLessThanOrEqual(400); expect(t).toMatch(/Mitarbeiter …$/); expect(ganzeWorte("kurz", 400)).toBe("kurz");
  });
});
