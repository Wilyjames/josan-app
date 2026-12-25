// Z4 (25.12.2026) · die Schritte des Lohn-Monats durch das echte Register, die echten Türen und den Speicher der App (Probe-Speicher, erfundene Personen). Was der Druck schreibt, wird danach gelesen.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../storage.js";
import { setVerlaufAkteur } from "../../../verlauf.js";
import { setSchreibRechteAktuell } from "../../../roles.js";
import { _resetDemo } from "../../../../modules/notifications/repository.js";
import { emptyBlock, packWeek } from "../../../woche.js";
import { knoepfeFuer } from "../register.js";
import { ausfuehren, wahlLesen, zuruecknehmen } from "../ausfuehren.js";

const TAG = "07.12-13.12.26", LEUTE = ["Nora Erfunden", "Timo Erfunden"], ich = { name: "Lohn Erfunden", drole: "lohn" }, wer = (mehr = {}) => ({ ...ich, schreibRechte: null, jetzt: new Date(), ...mehr });
const woche = () => { const b = emptyBlock(); for (let d = 0; d < 7; d += 1) b.titles[d] = "Probe Nord"; for (let d = 0; d < 2; d += 1) b.days[d] = { ...b.days[d], uhrzeit: "07:00-17:00" }; b.pers = LEUTE.map((name) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d < 2 ? "100 SI" : "", gemeldet: d < 2 ? name : "", abgerechnet: "", auto: "" })) })); return { tag: TAG, monday: new Date(2026, 11, 7).toISOString(), blocks: [b] }; };
const ding = (id, grund = "") => ({ id: `lohnschritt:${id}`, name: id, ...(grund ? { grund } : {}) });
const druck = (loesung, d, eingabe) => ausfuehren({ ursache: "lohn", loesung, dinge: [d], eingabe, wer: wer() }), zurueck = (r, d) => zuruecknehmen(r.zurueck, [d], wer());
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-05T12:00:00+01:00") }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); _resetDemo(); setVerlaufAkteur(ich);
  await sSet("app:stammdaten", { istToleranz: 15, mitarbeiter: LEUTE.map((name, i) => ({ id: `ma-${i}`, name, vertrag: "vollzeit" })), loehne: { "ma-0": { std: 20 } } }); await sSet("plan:index", [TAG]); await sSet(`plan:week:${TAG}`, packWeek(woche())); await sSet("state:lohnkonfig", { nurBestaetigt: false });
});
afterEach(() => { vi.useRealTimers(); setVerlaufAkteur(null); setDemo(false); });

describe("die Schritte des Lohn-Monats lösen, bis in den Speicher", () => {
  it("jeder Schritt des Lohns hat seinen eigenen Knopf, und der Grund wählt ihn", () => {
    const k = (d, w = wer()) => knoepfeFuer("lohn", [].concat(d), w).knoepfe.map((x) => x.knopf);
    expect(k(ding("pruefung", "165 Schichten haben keinen Stundensatz"))[0]).toBe("Stundensatz eintragen"); expect(k(ding("pruefung", "2 Klärungen sind offen"))[0]).toBe("Offene Klärungen nachfragen");
    expect(k([ding("pruefung", "3 Schichten haben keinen Stundensatz"), ding("freigabe", "15 von 15 Personen sind nicht freigegeben. 5 Personen können jetzt freigegeben werden")])).toEqual(["5 fertige Löhne freigeben", "Stundensatz eintragen", "In meine Aufgaben"]);
    expect(k(ding("freigabe", "15 von 15 Personen sind nicht freigegeben"))).toEqual(["In meine Aufgaben"]);
    for (const [s, w] of [["abzuege", "Offene Abzüge bestätigen"], ["abschluss", "Lohn-Monat abschließen"], ["datev", "DATEV-Datei erstellen"], ["stunden", "Nächsten Schritt im Lohn erledigen"]]) expect(k(ding(s))[0], s).toBe(w);
    expect(k(ding("vorschuss", "1 genehmigter Vorschuss ist nicht abgezogen"))[0]).toBe("Genehmigte Vorschüsse abziehen"); expect(k(ding("auszahlung"), wer({ drole: "master" }))[0]).toBe("Löhne als bezahlt eintragen"); expect(k(ding("auszahlung"))).toEqual(["In meine Aufgaben"]);
    for (const s of ["pruefung", "abzuege", "abschluss", "datev"]) expect(k(ding(s), wer({ drole: "einsatzleiter" })), s).toEqual(["Aufgabe an die Lohnbuchhaltung"]);
  });
  it("Stundensatz : die Liste nennt, wem er fehlt ; eingetragen ab dem Ersten des Monats ; zurück", async () => {
    const d = ding("pruefung", "2 Schichten haben keinen Stundensatz"), l = async () => ((await sGet("state:lohnkonditionen", [])) || []).filter((x) => !x.zurueckgenommen);
    expect(await wahlLesen({ ursache: "lohn", loesung: "lohn-satz", feld: "person", dinge: [d], wer: wer() })).toEqual([["ma-1", "Timo Erfunden", "2 Schichten"]]);
    expect((await druck("lohn-satz", d, { person: "ma-1" })).text).toContain("Es fehlt"); expect((await druck("lohn-satz", d, { person: "ma-1", satz: "900" })).ok).toBe(false); expect(await l()).toEqual([]);
    const r = await druck("lohn-satz", d, { person: "ma-1", satz: "18.5" }); expect(r.text).toContain("1 Stundensatz eingetragen"); expect(r.namen).toEqual([LEUTE[1]]); expect(await l()).toMatchObject([{ mitarbeiterId: "ma-1", wert: 18.5, gueltigAb: "2026-12-01" }]);
    expect((await druck("lohn-satz", d, { person: "ma-1", satz: "19" })).text).toContain("inzwischen einen Stundensatz"); expect((await zurueck(r, d)).ok).toBe(true); expect(await l()).toEqual([]);
    const sd = await sGet("app:stammdaten", {}); await sSet("app:stammdaten", { ...sd, loehne: {} }); expect((await wahlLesen({ ursache: "lohn", loesung: "lohn-satz", feld: "person", dinge: [d], wer: wer() })).at(-1)).toEqual(["alle", "Alle 2 mit demselben Stundensatz", "4 Schichten"]);
    const a = await druck("lohn-satz", d, { person: "alle", satz: "17" }); expect(a.text).toContain("2 Stundensätze eingetragen"); expect(await l()).toHaveLength(2); expect((await zurueck(a, d)).ok).toBe(true); expect(await l()).toEqual([]);
  });
  it("Statistik : die Person steht schon da ; der Satz gilt ab dem Monat, in dem er zuerst fehlt, auch vor dem heutigen Lohn-Monat ; zurück", async () => {
    const d = (i, m) => ({ id: `lohnschritt:satz:ma-${i}:${m}-01`, name: LEUTE[i] }), l = async () => ((await sGet("state:lohnkonditionen", [])) || []).filter((x) => !x.zurueckgenommen), k = (w) => knoepfeFuer("lohn", [d(1, "2026-10")], w).knoepfe.map((x) => x.id);
    expect(k(wer())[0]).toBe("lohn-satz-person"); expect(k(wer())).not.toContain("lohn-schritt"); expect(k(wer({ drole: "statistiker" }))).toEqual(["aufgabe-lohn"]);
    expect((await druck("lohn-satz-person", d(1, "2026-10"), "")).ok).toBe(false); expect((await druck("lohn-satz-person", d(1, "2026-10"), "900")).ok).toBe(false); expect(await l()).toEqual([]);
    const r = await druck("lohn-satz-person", d(1, "2026-10"), "18,5"); expect(r.text, JSON.stringify(r)).toContain("1 Stundensatz eingetragen"); expect(await l()).toMatchObject([{ mitarbeiterId: "ma-1", wert: 18.5, gueltigAb: "2026-10-01" }]);
    expect((await zurueck(r, d(1, "2026-10"))).ok).toBe(true); expect(await l()).toEqual([]);
    await sSet("state:monatsabschluss", { "2026-10": { status: "geschlossen" } }); const zu = await druck("lohn-satz-person", d(1, "2026-10"), "18"); expect(zu.ok).toBe(false); expect(zu.text).toContain("ist abgeschlossen"); expect(await l()).toEqual([]);
  });
  it("ein ausgetretener Mensch ohne Satz : derselbe Knopf, und seine Schichten sind danach bezahlt", async () => {
    const sd = await sGet("app:stammdaten", {}), pr = ding("pruefung", "2 Schichten haben keinen Stundensatz"), ohne = async () => (await wahlLesen({ ursache: "lohn", loesung: "lohn-satz", feld: "person", dinge: [pr], wer: wer() })).map((x) => x[1]);
    await sSet("app:stammdaten", { ...sd, mitarbeiter: sd.mitarbeiter.slice(0, 1), austritte: { "ma-1": { name: LEUTE[1], datum: "2026-12-20", vertrag: "vollzeit", satz: null } } }); expect(await ohne()).toEqual([LEUTE[1]]);
    const d = { id: "lohnschritt:satz:ma-1:2026-12-01", name: LEUTE[1] }, r = await druck("lohn-satz-person", d, "18"); expect(r.text, JSON.stringify(r)).toContain("1 Stundensatz eingetragen"); expect(await ohne()).toEqual([]);
  });
  it("ein Name aus dem Plan : fast gleich = ein Druck ; sonst wählt man die Person ; zurück", async () => {
    const d = (n, grund) => ({ id: `lohnschritt:satzperson:${n}`, name: n, grund }), nah = d("timo erfundem", "Name anders geschrieben"), fremd = d("anton neuwort", "Name nicht im Personal"), k = (x, w = wer()) => knoepfeFuer("lohn", [x], w).knoepfe.map((y) => y.id), pn = async () => (await sGet("app:stammdaten", {})).mitarbeiter.map((m) => m.planNamen || []);
    expect(k(nah).slice(0, 2)).toEqual(["lohn-name-ja", "lohn-name-wahl"]); expect(k(fremd)[0]).toBe("lohn-name-wahl"); expect(k(d("sub eins gmbh", "Firma"))).not.toContain("lohn-name-wahl"); expect(k(nah, wer({ drole: "statistiker" }))).toEqual(["aufgabe-lohn"]);
    const r = await druck("lohn-name-ja", nah); expect(r.text, JSON.stringify(r)).toContain("1 Name zugeordnet"); expect(r.namen).toEqual([LEUTE[1]]); expect(await pn()).toEqual([[], ["timo erfundem"]]); expect((await zurueck(r, nah)).ok).toBe(true); expect(await pn()).toEqual([[], []]);
    expect((await wahlLesen({ ursache: "lohn", loesung: "lohn-name-wahl", feld: "person", dinge: [nah], wer: wer() }))[0]).toEqual(["ma-1", "Timo Erfunden", "fast gleich geschrieben"]);
    expect((await druck("lohn-name-ja", fremd)).ok).toBe(false); await druck("lohn-name-wahl", fremd, { person: "ma-0" }); const zwei = await druck("lohn-name-wahl", fremd, { person: "ma-1" }); expect(zwei.ok, JSON.stringify(zwei)).toBe(true); expect(await pn()).toEqual([[], ["anton neuwort"]]);
    expect((await druck("lohn-name-wahl", d("nora erfunden", "Name nicht im Personal"), { person: "ma-1" })).ok).toBe(false);
  });
  it("im Lohn-Monat : ein Name ohne Person steht als solcher da und wird dort zugeordnet, dann ist die Schicht bezahlt", async () => {
    const w = woche(); w.blocks[0].pers[1].perDay.forEach((x) => { if (x.gemeldet) x.gemeldet = "Anton Neuwort"; }); await sSet(`plan:week:${TAG}`, packWeek(w)); const { lohnLesen, LOHN_HAUS } = await import("../u-lohn-tueren.js"), grund = async () => (await lohnLesen(LOHN_HAUS, wer())).kette.schritte.find((x) => x.id === "pruefung").grund;
    expect(await grund()).toContain("1 Name im Plan steht nicht im Personal"); const d = ding("pruefung", (await grund()).join(", ")), wahl = (feld) => wahlLesen({ ursache: "lohn", loesung: "lohn-name-monat", feld, dinge: [d], wer: wer() }); expect(knoepfeFuer("lohn", [d], wer()).knoepfe.map((x) => x.id)).toContain("lohn-name-monat");
    expect(await wahl("name")).toEqual([["Anton Neuwort", "Anton Neuwort", "2 Schichten"]]); expect((await wahl("person")).map((x) => x[1])).toEqual(LEUTE);
    const r = await druck("lohn-name-monat", d, { name: "Anton Neuwort", person: "ma-0" }); expect(r.text, JSON.stringify(r)).toContain("1 Name zugeordnet"); expect(r.getan).toEqual([d.id]); expect(await wahl("name")).toEqual([]); expect(await grund()).not.toContain("1 Name im Plan steht nicht im Personal"); expect((await zurueck(r, d)).ok).toBe(true); expect(await wahl("name")).toHaveLength(1);
  });
  it("vom ganzen Monat aus : fehlt ein Stundensatz, steht dieser Knopf da statt eines Satzes ohne Folge ; ist keiner offen, fällt er weg", async () => {
    const { machbarLesen } = await import("../ausfuehren.js"), d = { id: "haus:lohn", name: "Lohn" }, da = async () => { const geht = await machbarLesen({ ursache: "lohn", dinge: [d], wer: wer() }); return knoepfeFuer("lohn", [d], wer(), { geht }).knoepfe.map((x) => x.id); };
    expect(await da()).toContain("lohn-satz-monat");
    const r = await druck("lohn-satz-monat", d, { person: "ma-1", satz: "18" }); expect(r.text).toContain("1 Stundensatz eingetragen"); expect(await da()).not.toContain("lohn-satz-monat");
    expect((await zurueck(r, d)).ok).toBe(true); expect(await da()).toContain("lohn-satz-monat");
  });
  it("Abzüge : alle offenen bestätigt, dann storniert ; ablehnen braucht einen Grund", async () => {
    // der echte Weg : Anfrage, freigegeben, kleinerer Beleg, die Differenz wird vorgeschlagen
    const { kraftstoffRepository: K } = await import("../../../../modules/kraftstoff/repository.js"), lege = async (i) => { setVerlaufAkteur({ name: "Kraft Erfunden", drole: "kraftstoff" }); const maId = `ma-${i}`, a = await K.einreichen({ maId, name: LEUTE[i], zielAdresse: "Probe", km: 120, betragGeschaetzt: 50 }); await K.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "x" }); const tx = (await K.uebersicht(maId)).anfragen.find((x) => x.id === a.id).transaktion; await K.belegEinreichen({ maId, transaktionId: tx.id, dateiId: `f-${i}`, belegBetrag: 40 }); await K.lohnabzugVorschlagen({ maId, maName: LEUTE[i], monat: "2026-12", bearbeiter: "x" }); setVerlaufAkteur(ich); };
    const st = async () => (await sGet("state:fuelreq", {})).lohnabzuege.map((x) => x.status), d = ding("abzuege"); await lege(0); await lege(1); expect(await st()).toEqual(["vorgeschlagen", "vorgeschlagen"]);
    const r = await druck("lohn-abzug-ja", d); expect(r.text).toContain("2 Abzüge bestätigt"); expect(r.namen.sort()).toEqual(LEUTE); expect(await st()).toEqual(["bestaetigt", "bestaetigt"]); expect((await zurueck(r, d)).ok).toBe(true); expect(await st()).toEqual(["storniert", "storniert"]);
    setVerlaufAkteur({ name: "Kraft Erfunden", drole: "kraftstoff" }); await K.lohnabzugVorschlagen({ maId: "ma-0", maName: LEUTE[0], monat: "2026-12", bearbeiter: "x" }); setVerlaufAkteur(ich); expect((await druck("lohn-abzug-nein", d, "")).text).toContain("Es fehlt: Grund"); expect((await druck("lohn-abzug-nein", d, "Beleg ist da")).ok).toBe(true); expect((await st()).sort()).toEqual(["abgelehnt", "storniert", "storniert"]);
  });
  it("Vorschuss : genehmigen und zurück ; ablehnen mit Grund", async () => {
    const { sonstigeAntraegeRepository: A } = await import("../../../../modules/antraege/repository.js"), leg = () => sSet("state:sonstige_antraege", { antraege: [{ id: "v1", typ: "vorschuss", mitarbeiterId: "ma-0", name: LEUTE[0], betrag: 100, status: "beantragt", createdAt: "2026-12-10T10:00:00.000Z" }] }), st = async () => (await A.uebersicht()).antraege.map((x) => x.status), d = ding("vorschuss", "1 Vorschuss ist nicht entschieden");
    await leg(); const r = await druck("lohn-vorschuss-ja", d); expect(r.text, JSON.stringify(r)).toContain("1 Vorschuss genehmigt"); expect(r.namen).toEqual([LEUTE[0]]); expect(await st()).toEqual(["genehmigt"]); expect((await zurueck(r, d)).ok).toBe(true); expect(await st()).toEqual(["pruefung"]); expect((await druck("lohn-vorschuss-ja", d)).text).toContain("1 Vorschuss genehmigt");
    await leg(); expect((await druck("lohn-vorschuss-nein", d, "Der letzte ist offen")).ok).toBe(true); expect(await st()).toEqual(["abgelehnt"]);
  });
  it("genehmigter Vorschuss : der offene Rest geht vom Lohn ab, und zurück", async () => {
    await sSet("state:sonstige_antraege", { antraege: [{ id: "v2", typ: "vorschuss", mitarbeiterId: "ma-0", name: LEUTE[0], betrag: 100, status: "genehmigt", createdAt: "2026-12-10T10:00:00.000Z", entschiedenAm: "2026-12-10T11:00:00.000Z", abzugFaellig: "2026-12-15" }] });
    const d = ding("vorschuss", "1 genehmigter Vorschuss ist nicht abgezogen"), ab = async () => ((await sGet("state:sonstige_antraege", {})).antraege[0].abzuege || []).length, r = await druck("lohn-vorschuss-ab", d); expect(r.text, JSON.stringify(r)).toContain("1 Vorschuss vom Lohn abgezogen"); expect(await ab()).toBe(1); expect((await zurueck(r, d)).ok).toBe(true); expect(await ab()).toBe(0);
  });
  it("Abschluss und DATEV : was fehlt, steht da, und nichts ist geschrieben", async () => {
    const r = await druck("lohn-abschluss", ding("abschluss")); expect(r.ok).toBe(false); expect(r.text).toContain("noch nicht fertig"); expect(r.text).toMatch(/\d/u); expect((await sGet("state:monatsabschluss", {}))["2026-12"]).toBeUndefined();
    const x = await druck("lohn-datev", ding("datev")); expect(x.ok).toBe(false); expect(x.text).toContain("noch kein Lohn freigegeben");
  });
  it("DATEV-Personalnummer : wem sie fehlt, eintragen, doppelt geht nicht, zurück", async () => {
    const d = ding("datev"), nr = async () => (await sGet("app:stammdaten", {})).mitarbeiter.map((m) => m.datevPersonalnr || ""), w = () => wahlLesen({ ursache: "lohn", loesung: "lohn-pnr", feld: "person", dinge: [d], wer: wer() });
    expect(knoepfeFuer("lohn", [d], wer()).knoepfe.map((x) => x.id).slice(0, 2)).toEqual(["lohn-datev", "lohn-pnr"]); expect((await w()).map((x) => x[1]).sort()).toEqual([...LEUTE].sort());
    const r = await druck("lohn-pnr", d, { person: "ma-0", nummer: "41" }); expect(r.text, JSON.stringify(r)).toContain("Personalnummer eingetragen"); expect(await nr()).toEqual(["41", ""]); expect((await w()).map((x) => x[0])).toEqual(["ma-1"]);
    expect((await druck("lohn-pnr", d, { person: "ma-1", nummer: "41" })).ok).toBe(false); expect((await druck("lohn-pnr", d, { person: "ma-1", nummer: "1.5" })).ok).toBe(false); expect(await nr()).toEqual(["41", ""]);
    expect((await zurueck(r, d)).ok).toBe(true); expect(await nr()).toEqual(["", ""]);
  });
  it("schwere Auffälligkeit : nennt sie und führt hin, ändert nichts", async () => {
    const { SCHRITT_HAUS, lohnSchrittTueren } = await import("../u-lohn-schritte-tueren.js"), geste = { text: "Auffälligkeiten prüfen", view: "lohnmonat" }, H = { ...SCHRITT_HAUS, monat: async () => ({ D: { monat: "2026-12", anomalien: [{ name: LEUTE[0], schwere: "hoch", text: "doppelte Stunden" }, { name: LEUTE[1], schwere: "mittel", text: "x" }] }, kette: { schritte: [{ id: "pruefung", stand: "haengt", geste }] } }) };
    const d = ding("pruefung", "1 schwere Auffälligkeit"); expect(knoepfeFuer("lohn", [d], wer()).knoepfe[0].id).toBe("lohn-auffaellig"); const r = await lohnSchrittTueren(H).lohnAuffaelligAnsehen({ dinge: [d.id] }, wer()); expect(r).toMatchObject({ getan: [], text: `${LEUTE[0]}: doppelte Stunden`, oeffnen: geste });
  });
  it("Auszahlung : nur die Administration ; bezahlt eingetragen und zurück", async () => {
    const { SCHRITT_HAUS, lohnSchrittTueren } = await import("../u-lohn-schritte-tueren.js"), rufe = [], H = { ...SCHRITT_HAUS, monat: async () => ({ D: { monat: "2026-12" }, kette: { schritte: [{ id: "auszahlung", stand: "offen", bereite: [{ id: "ma-0", name: LEUTE[0] }] }] } }), auszahlung: async () => ({ darfAuszahlung: (p) => p === "master", auszahlungBestaetigen: async (a) => { rufe.push(a); return { n: 1 }; }, auszahlungZuruecknehmen: async (a) => { rufe.push(a); return { n: 1 }; } }) }, T = lohnSchrittTueren(H), d = ["lohnschritt:auszahlung"];
    expect((await T.lohnBezahltBestaetigen({ dinge: d }, wer())).getan).toEqual([]); const r = await T.lohnBezahltBestaetigen({ dinge: d }, wer({ drole: "master" })); expect(r.text).toBe("1 Lohn als bezahlt eingetragen, 05.01.2027"); expect((await T[r.zurueck.porte](r.zurueck.args, wer({ drole: "master" }))).getan).toEqual(d);
    expect(rufe).toMatchObject([{ monat: "2026-12", personen: ["ma-0"], am: "2027-01-05" }, { personen: ["ma-0"], grund: "Im Zwilling zurückgenommen" }]);
  });
});
