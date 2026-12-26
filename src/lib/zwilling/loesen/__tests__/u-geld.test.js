// FONCTIONS-1 (24.12.2026) · der Zwilling löst : Rechnung, Zahlung, Kosten. Echte Regeln, erfundene Welt ; das Haus (Lesen und Schreiben) ist nachgebaut.
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../../../data/backendFlag.js";
import { emptyBlock } from "../../../woche.js";
import { lnKey } from "../../../../modules/ln/logic.js";
import { DISPO_ALLOW } from "../../../roles.js";
import { LOESUNGEN, GELD_TUER, dingTeile } from "../u-geld.js";
import { dingLesen } from "../u-nachweise.js"; import { knoepfeFuer } from "../register.js";
import { geldTueren, offeneWochen } from "../u-geld-tueren.js"; import { rechnungFehltAlleWochen } from "../../../../modules/ln/rechnungKreis1213.js";

afterEach(() => F._readFromFuerBank({}));
const W1 = "30.11-06.12.26", W2 = "07.12-13.12.26", HEUTE = "2026-12-24";
const woche = (tag, mo, ort) => { const b = emptyBlock(); b.titles[0] = ort; b.titles[1] = ort; for (const d of [0, 1]) b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Test Kunde", anr: "A-1", ln: "X" }; b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d < 2 ? "100 SI" : "", gemeldet: d < 2 ? "Test Anna" : "", abgerechnet: "", auto: "" })) }]; return { tag, monday: mo.toISOString(), blocks: [b] }; };
const ORT = "Test Strecke Nord", weeks = () => [woche(W1, new Date(2026, 10, 30), ORT), woche(W2, new Date(2026, 11, 7), ORT)];
const lnState = Object.fromEntries([W1, W2].flatMap((t) => [0, 1].map((d) => [lnKey(t, 0, d), { st: "geprueft" }])));
const re = (nr, von, bis, m = {}) => ({ nr, von, bis, netto: 100, eingNetto: 0, eingB: 0, brutto: 119, offen: 119, status: "offen", baustelle: ORT, kunde: "Test Kunde", faellig: "2026-12-20", ...m });
function haus(m = {}) {
  const tat = [], sag = (n) => async (p) => { tat.push([n, p]); return n === "todo" ? { id: "t1" } : {}; };
  return { tat, heute: () => HEUTE, baustellen: async () => [{ id: "b-1", name: ORT }], projekte: async () => [{ id: "p-1", baustellen: [ORT] }],
    fakten: async (ids) => ids.map((id) => ({ id, regel: "rechnung_fehlt", daten: { baustelle: ORT, ursache: "2 ältere Wochen ohne Rechnungsnummer: KW 49. Gibt es …" } })),
    rechnungen: async () => ({ weeks: weeks(), rechnreg: { rows: [re("RE-1", "2026-11-30", "2026-12-06"), re("RE-9", "2026-12-07", "2026-12-13", { faellig: "2027-01-15" })] }, zuordnung: {}, lnState, dokumente: [] }),
    zuordnen: sag("zuordnen"), aufheben: sag("aufheben"), bezahlt: sag("bezahlt"), koordination: async () => ({ todoSpeichern: sag("todo"), uebersicht: async () => ({ todos: [{ id: "t1", status: "offen" }] }), todoLoeschen: async (id) => tat.push(["weg", id]) }),
    wochen: async () => weeks(), kosten: async () => ({ alleKosten: [{ id: "k1", kategorie: "material", betrag: 5, bezeichnung: "Gitter", baustelle: ORT, datum: "2026-12-08" }, { id: "k2", kategorie: "sonstiges", betrag: 7, bezeichnung: "Halle", datum: "2026-12-09" }], zuordnungen: {}, einstellungen: null }),
    statistik: async () => ({ zuordnungenEntscheiden: async (p) => { tat.push(["entscheiden", p]); return { entschieden: p.kostenIds.map((kostenId) => ({ kostenId })), gesperrt: [] }; }, zuordnungSetzen: sag("setzen"), zuordnungenZuruecksetzen: async (p) => { tat.push(["zurueck", p]); return {}; } }), ...m };
}
const LN = { drole: "lnb", name: "Test Lea" }, ST = { drole: "statistiker", name: "Test Stat" };

describe("Der Zwilling löst · Geld", () => {
  it("jede Lösung hat ihre Tür, ein Hauptknopf je Ursache, und jeder Knopf sagt seine Zahl", () => {
    const T = geldTueren(haus()); for (const l of LOESUNGEN) expect(typeof T[l.porte], l.id).toBe("function");
    for (const u of ["rechnung", "zahlung", "zuordnung"]) expect(LOESUNGEN.filter((l) => l.ursache === u && l.haupt)).toHaveLength(1);
    expect(LOESUNGEN.find((l) => l.id === "zuordnung-annehmen").knopf(12)).toBe("Alle 12 Vorschläge annehmen"); expect(LOESUNGEN.find((l) => l.id === "zuordnung-annehmen").knopf(2, [{ id: "kosten-gruppe:alle", name: "5 Kosten ohne Baustelle" }, { id: "kosten:k9", name: "Gitter" }])).toBe("Alle 6 Vorschläge annehmen");
    expect(dingTeile("kosten-gruppe:alle")).toEqual({ art: "kosten-gruppe", schluessel: "alle" }); expect(Object.values(GELD_TUER).every((t) => T[t])).toBe(true);
  });
  it("Rechnungsnummer : bei zwei offenen Wochen nur die Woche ihres Zeitraums, und zurück", async () => {
    const H = haus(), T = geldTueren(H), r = await T.geldRechnungNummer({ dinge: ["ergebnis:b-1"], nr: "re-1" }, LN);
    expect(r.nicht).toEqual([]); expect(r.getan).toEqual(["ergebnis:b-1"]); const z = H.tat.filter((x) => x[0] === "zuordnen"); expect(z.map((x) => [x[1].e.key, x[1].nr])).toEqual([[`${W1}|0`, "RE-1"]]);
    await T[r.zurueck.porte](r.zurueck.args, LN); expect(H.tat.filter((x) => x[0] === "aufheben").map((x) => x[1].key)).toEqual([`${W1}|0`]);
  });
  it("eine Zeile mit mehreren Wochen : die Wochen stehen zur Wahl, eine oder alle, und der Druck trägt immer ein", async () => {
    const H = haus(), T = geldTueren(H), W = (await T.geldWochenWahl({ dinge: ["ergebnis:b-1"] }, LN)).wahl; expect(W.map((x) => x[0])).toEqual(["alle|test strecke nord", `${W2}|0`, `${W1}|0`]); expect(W[0][1]).toBe("Alle 2 offenen Wochen"); expect(W[1][1]).toMatch(/^KW 50, 07\.12\.2026 bis 08\.12\.2026$/u);
    const l = LOESUNGEN.find((x) => x.id === "rechnung-nummer"), a = l.args([{ id: "ergebnis:b-1" }], { eingabe: { nr: "X-77", woche: `${W2}|0` } }); expect((await T[l.porte](a, LN)).getan).toHaveLength(1); expect(H.tat.map((x) => x[1].e.key)).toEqual([`${W2}|0`]);
    expect((await T[l.porte](l.args([{ id: "ergebnis:b-1" }], { eingabe: { nr: "X-77", woche: W[0][0] } }), LN)).text).toMatch(/bei 2 Wochen/u); expect((await T[l.porte]({ dinge: ["ergebnis:b-1"], nr: "X", woche: "weg|0" }, LN)).text).toBe("Diese Woche ist nicht mehr offen.");
  });
  it("Rechnungsnummer ohne Zeitraum im Register : zwei Wochen offen, nichts wird geraten", async () => { const H = haus(), r = await geldTueren(H).geldRechnungNummer({ dinge: ["ergebnis:b-1"], nr: "X-77" }, LN); expect(H.tat).toEqual([]); expect(r.text).toContain("Es fehlen 2 Wochen"); });
  it("die Meldung meint genau ihre Woche ; das Projekt alle seine Baustellen", async () => {
    const H = haus(), T = geldTueren(H), id = "kompass:rechnung_fehlt:aelter|test-strecke-nord"; const r = await T.geldRechnungNummer({ dinge: [id], nr: "X-77" }, LN);
    expect(H.tat.map((x) => x[1].e.key)).toEqual([`${W1}|0`]); expect(r.getan).toEqual([id]);
    const G = haus(), a = await geldTueren(G).geldAufgabe({ dinge: ["projekt:p-1"], an: "lnb", art: "rechnung" }, { drole: "chefin" }); expect(a.getan).toEqual(["projekt:p-1"]); expect(G.tat[0][1]).toMatchObject({ titel: `Rechnung schreiben oder Nummer eintragen: ${ORT}`, besitzerRolle: "lnb", deadline: "2026-12-25" });
    await geldTueren(G)[a.zurueck.porte](a.zurueck.args, { drole: "chefin" }); expect(G.tat.at(-1)).toEqual(["weg", "t1"]);
  });
  it("passende Rechnungen : jede Woche bekommt ihre eindeutige", async () => { const H = haus(), r = await geldTueren(H).geldRechnungPassend({ dinge: ["ergebnis:b-1"] }, LN); expect(H.tat.map((x) => [x[1].e.key, x[1].nr])).toEqual([[`${W1}|0`, "RE-1"], [`${W2}|0`, "RE-9"]]); expect(r.text).toMatch(/^2 Rechnungen bei 2 Wochen eingetragen, \d\d:\d\d$/u); });
  it("eine Rechnung ohne Zeitraum passt zu zwei Wochen : sie wird nicht verteilt, und der Grund steht da", async () => { const alt = haus(), H = haus({ rechnungen: async () => ({ ...(await alt.rechnungen()), rechnreg: { rows: [re("RE-5", null, null)] } }) }), r = await geldTueren(H).geldRechnungPassend({ dinge: ["ergebnis:b-1"] }, LN); expect(H.tat).toEqual([]); expect(r.nicht).toEqual([["ergebnis:b-1", "Zu Rechnung RE-5 steht kein Zeitraum im Rechnungsausgang, sie passt zu mehreren Wochen."]]); });
  it("nachfassen : nur, was überfällig ist ; bezahlt : nie in der Zukunft", async () => {
    const H = haus(), T = geldTueren(H), r = await T.geldAufgabe({ dinge: ["rechnung:RE-1", "rechnung:RE-9"], an: "verwaltung", art: "zahlung" }, { drole: "chefin" }); expect(r.getan).toEqual(["rechnung:RE-1"]); expect(r.nicht).toEqual([["rechnung:RE-9", "Noch nicht überfällig oder schon bezahlt."]]);
    expect(H.tat[0][1].titel).toBe("Beim Kunden nach der Zahlung fragen: Rechnung RE-1");
    const n = H.tat.length; expect((await T.geldRechnungBezahlt({ dinge: ["rechnung:RE-1"], datum: "2026-12-30" }, LN)).getan).toEqual([]); expect(H.tat).toHaveLength(n);
    const b = await T.geldRechnungBezahlt({ dinge: ["rechnung:RE-1"], datum: "2026-12-23" }, LN); expect(H.tat.at(-1)[1]).toMatchObject({ nr: "RE-1", datum: "2026-12-23" }); await T[b.zurueck.porte](b.zurueck.args, LN); expect(H.tat.at(-1)[1].datum).toBe("");
  });
  it("Kosten : ein Vorschlag, eine ganze Gruppe, eine andere Baustelle, zurück", async () => {
    const H = haus(), T = geldTueren(H), r = await T.geldKostenEntscheiden({ dinge: ["kosten:k1", "kosten:weg"], status: "bestaetigt" }, ST);
    expect(r.getan).toEqual(["kosten:k1"]); expect(r.nicht).toEqual([["kosten:weg", "Diese Kosten gibt es nicht mehr."]]); expect(H.tat[0][1].kostenIds).toEqual(["k1"]);
    await T[r.zurueck.porte](r.zurueck.args, ST); expect(H.tat.at(-1)[1].kostenIds).toEqual(["k1"]);
    const g = await T.geldKostenEntscheiden({ dinge: ["kosten-gruppe:alle"], status: "bestaetigt" }, ST); expect(g.getan).toEqual(["kosten-gruppe:alle"]); expect(H.tat.at(-1)[1].kostenIds).toEqual(["k2"]);
    const o = await T.geldKostenBaustelle({ dinge: ["kosten:k2"], baustelle: ORT }, ST); expect(o.getan).toEqual(["kosten:k2"]); expect(H.tat.at(-1)[1]).toMatchObject({ kostenId: "k2", baustelle: ORT, status: "manuell" });
    expect((await T.geldKostenBaustelle({ dinge: ["kosten:k2"], baustelle: "Nirgendwo" }, ST)).getan).toEqual([]);
  });
  it("15 Profile, vier Ursachen : genau ein Hauptknopf, immer ein zweiter Weg, die Zeile hat ihren eigenen ; kein Knopf ohne Tür", () => {
    const P = Object.keys(DISPO_ALLOW), D = { rechnung: "ergebnis:b-1", zahlung: "rechnung:RE-1", zuordnung: "kosten:k1", defizit: "projekt:p-1" }; expect(P).toHaveLength(15);
    for (const drole of P) for (const [u, id] of Object.entries(D)) { const { knoepfe: k, zeilen } = knoepfeFuer(u, [{ id }, { id: `${id}x` }], { drole }); expect(k.filter((x) => x.haupt), `${drole} ${u}`).toHaveLength(1); expect(zeilen[id].length, `${drole} ${u}`).toBeGreaterThan(0); expect(k.length + zeilen[id].length).toBeGreaterThan(1); }
    expect(knoepfeFuer("rechnung", [{ id: D.rechnung }], { drole: "chefin" }).knoepfe.map((x) => x.id)).toEqual(["rechnung-loesen", "rechnung-nummer", "rechnung-nachweise", "aufgabe-rechnung"]);
    expect(knoepfeFuer("zuordnung", [{ id: D.zuordnung }], { drole: "qm" }).knoepfe.map((x) => x.knopf)).toEqual(["Hinweis an die Statistik"]);
  });
  it("ein Druck : was passt, steht im Plan ; der Rest wird eine Aufgabe ; und alles geht zurück", async () => {
    const H = haus({ baustellen: async () => [{ id: "b-1", name: ORT }, { id: "b-2", name: "Test Süd" }], rechnungen: async () => ({ ...(await haus().rechnungen()), weeks: [...weeks(), woche("16.11-22.11.26", new Date(2026, 10, 16), "Test Süd")], lnState: { ...lnState, [lnKey("16.11-22.11.26", 0, 0)]: { st: "geprueft" }, [lnKey("16.11-22.11.26", 0, 1)]: { st: "geprueft" } } }) }), T = geldTueren(H);
    const r = await T.geldRechnungLoesen({ dinge: ["ergebnis:b-1", "ergebnis:b-2"] }, { drole: "chefin", name: "Test" }); expect(r.getan).toEqual(["ergebnis:b-1", "ergebnis:b-2"]); expect(r.nicht).toEqual([]);
    expect(H.tat.map((x) => x[0])).toEqual(["zuordnen", "zuordnen", "todo"]); expect(H.tat[2][1].titel).toBe("Rechnung schreiben oder Nummer eintragen: Test Süd"); expect(r.text).toMatch(/^2 Rechnungen bei 2 Wochen eingetragen\. Aufgabe an LN-Management, /u);
    const z = await T[r.zurueck.porte](r.zurueck.args, { drole: "chefin" }); expect(z.getan).toHaveLength(2); expect(H.tat.slice(3).map((x) => x[0])).toEqual(["aufheben", "aufheben", "weg"]);
  });
  it("Defizit : die Statistik prüft, die Projektleitung den Nachtrag", async () => { const H = haus(), T = geldTueren(H); for (const l of LOESUNGEN.filter((x) => x.ursache === "defizit")) expect((await T[l.porte](l.args(["projekt:p-1", "ergebnis:b-1"]), { drole: "chefin" })).getan, l.id).toHaveLength(2); expect(H.tat.map((x) => [x[1].besitzerRolle, x[1].titel.endsWith(`: ${ORT}`)])).toEqual([["statistiker", true], ["projektmanager", true], ["lnb", true]]); });
  it("mehrere Zeilen : die Wahl nennt die Baustelle, nur die gemeinte Zeile ist getan ; zurück nennt wieder die Zeile", async () => {
    const g = "16.11-22.11.26", X = { ...(await haus().rechnungen()), weeks: [...weeks(), woche(g, new Date(2026, 10, 16), "Test Süd")], lnState: { ...lnState, [lnKey(g, 0, 0)]: { st: "geprueft" }, [lnKey(g, 0, 1)]: { st: "geprueft" } } }, H = haus({ baustellen: async () => [], rechnungen: async () => X }), T = geldTueren(H), D = [`ergebnis:${ORT}`, "ergebnis:Test Süd"];
    const w = (await T.geldWochenWahl({ dinge: D }, LN)).wahl; expect(w[0][1]).toBe(`${ORT}, alle 2 offenen Wochen`); expect(w.at(-1)).toEqual([`${g}|0`, "Test Süd, KW 47, 16.11.2026 bis 17.11.2026"]);
    const r = await T.geldRechnungNummer({ dinge: D, nr: "X-9", woche: `${g}|0` }, LN); expect(r.getan).toEqual([D[1]]); expect(r.nicht).toEqual([[D[0], "Hier fehlt die Rechnung weiter."]]);
    const K = await T.geldKostenEntscheiden({ dinge: ["kosten-gruppe:alle"], status: "bestaetigt" }, ST); expect((await T[K.zurueck.porte](K.zurueck.args, ST)).getan).toContain("kosten-gruppe:alle");
  });
  it("nachfassen nennt nur, was überfällig ist", () => {
    const D = [{ id: "rechnung:A", grund: "1,00 € offen" }, { id: "rechnung:B", grund: "1,00 € offen, 4 Tage überfällig" }], k = knoepfeFuer("zahlung", D, { drole: "chefin" }).knoepfe; expect(k.map((x) => [x.knopf, x.n])).toEqual([["Beim Kunden nachfassen", 1], ["2 Rechnungen als bezahlt eintragen", 2], ["Zahlungserinnerung vorbereiten", 1]]);
    expect(knoepfeFuer("zahlung", D.slice(0, 1), { drole: "chefin" }).knoepfe[0].id).toBe("zahlung-bezahlt");
  });
  it("so wie die Stadt es schickt : die Meldung mit ihrem Haus davor, die Zeile mit mehreren Kosten", async () => {
    const id = "stoerungen:kompass:rechnung_fehlt:aelter|test-strecke-nord", H = haus(), T = geldTueren(H); expect(knoepfeFuer("rechnung", [{ id }], { drole: "chefin" }).knoepfe.map((x) => x.id)).toEqual(["rechnung-loesen", "rechnung-nummer", "aufgabe-rechnung"]);
    const r = await T.geldRechnungNummer({ dinge: [id], nr: "X-1", woche: "alle|test strecke nord" }, LN); expect(r.getan).toEqual([id]); expect(H.tat.map((x) => x[1].e.key)).toEqual([`${W1}|0`]); expect(knoepfeFuer("zahlung", [{ id: "stoerungen:kompass:rechnung_ueberfaellig:re-1" }], { drole: "chefin" }).knoepfe[0].id).toBe("zahlung-nachfassen");
    const G = haus(), l = LOESUNGEN.find((x) => x.id === "zuordnung-ort"), k = await geldTueren(G)[l.porte](l.args([{ id: "kosten:k1", name: "2 Kosten ohne Baustelle", auch: ["kosten:k1", "kosten:k2"] }], { eingabe: ORT }), ST); expect(k.getan).toEqual(["kosten:k1"]); expect(G.tat.map((x) => x[1].kostenId)).toEqual(["k1", "k2"]); expect(k.zurueck.args.dinge).toEqual(["kosten:k1", "kosten:k2"]);
  });
  it("der Brief an den Kunden : fertig in der Aufgabe, ohne Betrag, nur was überfällig ist ; gesendet wird nichts", async () => {
    const H = haus(), T = geldTueren(H), l = LOESUNGEN.find((x) => x.id === "zahlung-schreiben"), a = (eingabe) => T[l.porte](l.args([{ id: "rechnung:RE-1" }, { id: "rechnung:RE-9" }], { eingabe }), { drole: "chefin" }), r = await a({ brief: "mahnung", bis: "2026-12-31" });
    expect(r.getan).toEqual(["rechnung:RE-1"]); expect(r.nicht).toEqual([["rechnung:RE-9", "Noch nicht überfällig oder schon bezahlt."]]); expect(H.tat).toHaveLength(1); const t = H.tat[0][1]; expect(t).toMatchObject({ titel: "Mahnung an den Kunden senden: Rechnung RE-1", besitzerRolle: "verwaltung" });
    expect(t.beschreibung).toContain("An: Test Kunde\nBetreff: Mahnung zu Rechnung RE-1"); expect(t.beschreibung).toContain("Rechnung RE-1, fällig am 20.12.2026"); expect(t.beschreibung).toContain("bis zum 31.12.2026"); expect(t.beschreibung).not.toMatch(/€|119|undefined/u); expect(r.hinweis).toContain("An den Kunden ging noch nichts");
    expect((await a({ brief: "", bis: "2026-12-31" })).getan).toEqual([]); expect((await a({ brief: "mahnung", bis: HEUTE })).text).toBe("Bitte einen Tag nach heute wählen."); expect(H.tat).toHaveLength(1); expect((await T[r.zurueck.porte](r.zurueck.args, { drole: "chefin" })).getan).toEqual(["rechnung:RE-1"]);
  });
  it("ohne angenommenen Nachweis keine Rechnung : der Grund steht da, keine falsche Aufgabe ; ein Druck fordert die Nachweise an, und zurück", async () => {
    const ruf = [], basis = await haus().rechnungen(), H = haus({ rechnungen: async () => ({ ...basis, lnState: {}, weeks: weeks().map((w) => ({ ...w, blocks: w.blocks.map((b) => ({ ...b, days: b.days.map((d) => ({ ...d, ln: "" })) })) })) }), nachweisTueren: async () => ({ lnErinnern: async ({ dinge }) => { ruf.push(dinge); return { getan: dinge.slice(0, 1), nicht: [], text: "1 Person erinnert", zurueck: { porte: "lnErinnernZurueck", args: { dinge } } }; }, lnErinnernZurueck: async ({ dinge }) => { ruf.push(["zurück", ...dinge]); return { getan: dinge, nicht: [], text: "Zurückgenommen" }; } }) }), T = geldTueren(H);
    const f = await T.geldRechnungLoesen({ dinge: ["ergebnis:b-1"] }, LN); expect(f.getan).toEqual([]); expect(f.text).toBe("Noch nicht abrechenbar: Bei 2 Wochen fehlt der Leistungsnachweis."); expect(H.tat).toEqual([]);
    const r = await T.geldNachweiseAnfordern({ dinge: ["ergebnis:b-1", "projekt:p-1"] }, LN), beide = ["ln-woche:2026-11-30:0", "ln-woche:2026-12-07:0"]; expect(ruf).toEqual([beide]); expect(r.getan).toEqual(["ergebnis:b-1", "projekt:p-1"]); expect(r.text).toBe("1 Person erinnert");
    expect((await T[r.zurueck.porte](r.zurueck.args, LN)).getan).toEqual(["ergebnis:b-1", "projekt:p-1"]); expect(ruf[1]).toEqual(["zurück", ...beide]); expect((await geldTueren(haus()).geldNachweiseAnfordern({ dinge: ["ergebnis:b-1"] }, LN)).text).toBe("Hier fehlt kein Leistungsnachweis.");
    // JUMEAU-2 : alles eingereicht, niemand zu fragen : der Knopf fällt weg ; eine Woche fragt noch jemanden : er bleibt ; nicht gelesen : er bleibt
    const kann = (l) => geldTueren({ ...H, nachweisTueren: async () => ({ lnErinnernKann: async () => l }) }).geldNachweiseKann({ dinge: ["ergebnis:b-1"] }, LN);
    expect(await kann([])).toEqual([]); expect(await kann([beide[1]])).toEqual(["ergebnis:b-1"]); expect(await kann(null)).toBe(null); expect(await geldTueren(haus()).geldNachweiseKann({ dinge: ["ergebnis:b-1"] }, LN)).toEqual([]);
  });
  it("die Meldungen zum Vertrag meinen ihr Projekt : Nachtrag erfassen oder prüfen lassen", async () => {
    const A = "stoerungen:kompass:lv_alarm:lv-ursache:p-1:los-2", B = "stoerungen:kompass:stunden_ohne_lv:ohne-lv:p-1:200"; for (const id of [A, B]) { expect(dingTeile(id)).toEqual({ art: "projekt", schluessel: "p-1" }); expect(dingLesen(id)).toMatchObject({ art: "projekt", schluessel: "p-1" }); expect(knoepfeFuer("projekt", [{ id, grund: "Ein Los hat höchstens ein Viertel übrig." }], { drole: "projektmanager" }).knoepfe.map((x) => x.id)).toEqual(["projekt-nachtrag", "vertrag-nachtrag"]); }
    const H = haus({ projekte: async () => [{ id: "p-1", titel: "Übung Nord", baustellen: [] }] }), l = LOESUNGEN.find((x) => x.id === "vertrag-nachtrag"), r = await geldTueren(H)[l.porte](l.args([{ id: A }, { id: B }]), { drole: "chefin" }); expect(r.getan).toEqual([A, B]); expect(H.tat[0][1]).toMatchObject({ besitzerRolle: "projektmanager", titel: "Nachtrag prüfen und beim Kunden anmelden: Übung Nord" });
  });
  it("ohne Recht oder ohne Lesung wird nichts geschrieben", async () => {
    const H = haus({ rechnungen: async () => null, kosten: async () => null }), T = geldTueren(H); for (const [t, a] of [["geldRechnungPassend", {}], ["geldKostenEntscheiden", { status: "bestaetigt" }], ["geldRechnungBezahlt", { datum: "2026-12-23" }]]) expect((await T[t]({ dinge: ["kosten:k1"], ...a }, { drole: "mitarbeiter" })).getan, t).toEqual([]);
    expect((await T.geldRechnungPassend({ dinge: ["ergebnis:b-1"] }, LN)).text).toContain("nichts geändert"); expect(H.tat).toEqual([]);
  });
});

describe("offeneWochen rechnet Woche für Woche (26.12.2026)", () => {
  it("dieselben Wochen wie in einem Zug, und nach jeder Woche bekommt der Bildschirm Luft", async () => {
    const R = { ...(await haus().rechnungen()), rechnreg: { rows: [] } }; let n = 0;
    const je = await offeneWochen(R, HEUTE, async () => { n += 1; await new Promise((r) => { setTimeout(r, 0); }); }), alle = rechnungFehltAlleWochen(R.weeks, { lnState: R.lnState, dokumente: R.dokumente, rechnreg: R.rechnreg, heute: HEUTE });
    expect(alle.length).toBe(2); expect([...je.values()].flat().map((e) => e.key).sort()).toEqual(alle.map((x) => x.key).sort()); expect(n).toBeGreaterThanOrEqual(R.weeks.length * 2);
  });
});
