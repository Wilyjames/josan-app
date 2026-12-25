// A6 24.12.2026 — die Knöpfe des Zwillings für Nachweise und Anträge : durch den echten Druck (ausfuehren.js) und die echten Türen, auf einem Speicher im Test. Alles erfunden.
import { it, describe, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../schalterKarte.js";
const KARTE = {};
vi.mock("../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo, sSet } = await import("../../../storage.js"), { packWeek } = await import("../../../woche.js"), { setVerlaufAkteur } = await import("../../../verlauf.js");
const { ausfuehren, zuruecknehmen, wahlLesen, wissenLesen } = await import("../ausfuehren.js"), { knoepfeFuer } = await import("../register.js"), { loesungFehler } = await import("../vertrag.js"), { LOESUNGEN, nachweisWissenSetzen, verwDing, verwWissenSetzen } = await import("../u-verwaltung.js"), { TUEREN, VERW_HAUS, verwLoesenTueren, personVon } = await import("../u-verwaltung-tueren.js");
const { notificationsRepository } = await import("../../../../modules/notifications/repository.js");

const NAMEN = ["Falk Demowski", "Bruno Probst-Probe", "Alba Testmann", "Piet Entwurf", "Joris Fernbach"], MA = NAMEN.map((name, i) => ({ id: `pa-ma-0${i + 1}`, name, vertrag: "vollzeit_168" })), id = (n) => MA.find((m) => m.name.startsWith(n)).id;
const t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d)), JETZT = new Date("2026-12-24T09:00:00Z");
const WOCHE = { tag: "28.12-03.01.27", monday: "2026-12-28", blocks: [{ titles: t7((d) => (d < 2 ? "Testdorf BÜ" : "")), days: t7((d) => (d < 2 ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: ["Falk", "Alba"].map((n) => ({ perDay: t7((d) => (d < 2 ? { gemeldet: MA.find((m) => m.name.startsWith(n)).name, maId: id(n), funktion: "SI" } : {})) })) }] };
const A = (i, typ, n, von, bis, mehr = {}) => ({ id: i, typ, name: MA.find((m) => m.name.startsWith(n)).name, maId: id(n), von, bis, status: "eingereicht", erstellt: "2026-12-20T08:00:00Z", ...mehr });
const TYPEN = [{ id: "dt-si", name: "SiPo-Schein", kategorie: "qualifikation" }, { id: "dt-eh", name: "Erste Hilfe", kategorie: "qualifikation" }, { id: "dt-med", name: "G25", kategorie: "medizinisch" }];
const DOK = (i, n, typId, ablaufAm, mehr = {}) => ({ id: i, mitarbeiterId: id(n), typId, ablaufAm, pruefung: { status: "geprueft" }, createdAt: "2025-01-23T08:00:00Z", ...mehr });
let glocken; const wer = (drole) => ({ drole, name: "Vera Büro", schreibRechte: null, jetzt: JETZT }), V = wer("verwaltung"), C = wer("chefin");
const druck = (ursache, loesung, dinge, w = V, eingabe = "") => { setVerlaufAkteur({ name: w.name, drole: w.drole }); return ausfuehren({ ursache, loesung, dinge, eingabe, wer: w }); };
const antrag = (i) => MEM["state:antraege"].find((a) => a.id === i), doks = () => MEM["state:verwaltung"].maDokumente.filter((d) => !d.deletedAt);
beforeEach(async () => { verwWissenSetzen(null);
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); schalterLeserSetzen(() => KARTE); glocken = []; for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" });
  await sSet("app:stammdaten", { mitarbeiter: MA, kunden: [] }); await sSet("state:msgs", []); await sSet("plan:index", [WOCHE.tag]); await sSet(`plan:week:${WOCHE.tag}`, packWeek(WOCHE));
  await sSet("state:antraege", [A("u1", "urlaub", "Alba", "2026-12-28", "2026-12-29"), A("u2", "urlaub", "Bruno", "2027-01-11", "2027-01-12"), A("u3", "urlaub", "Piet", "2027-01-11", "2027-01-12", { fileId: "f1" }), A("k1", "krank", "Joris", "2026-12-24", "2026-12-26")]);
  await sSet("state:sonstige_antraege", { antraege: [{ id: "t1", typ: "tausch", mitarbeiterId: id("Joris"), name: "Joris Fernbach", status: "beantragt", createdAt: "2026-12-20T08:00:00Z", updatedAt: "2026-12-20T08:00:00Z" }], checkins: [] });
  await sSet("state:verwaltung", { dokumentTypen: TYPEN, maDokumente: [DOK("d1", "Falk", "dt-si", "2026-12-19"), DOK("d2", "Falk", "dt-eh", "2026-12-04"), DOK("d3", "Bruno", "dt-si", "2027-01-02", { pruefung: null }), DOK("d4", "Falk", "dt-med", "2026-12-02")], schulungen: [], urlaubKonto: {} });
  vi.restoreAllMocks(); vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { glocken = [...glocken.filter((g) => g.id !== n.id), n]; return { ok: true, ...n }; }); vi.spyOn(notificationsRepository, "meldungenVomTyp").mockImplementation(async (t) => glocken.filter((g) => t.includes(g.typ))); vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (i) => { glocken = glocken.filter((g) => g.id !== i); });
});

describe("die Knöpfe", () => {
  it("jede Lösung ist ganz, jede Tür gibt es, und jede der vier Ursachen hat je Sorte genau einen Hauptknopf", () => {
    for (const l of LOESUNGEN) { expect(loesungFehler(l)).toEqual([]); expect(typeof TUEREN[l.porte], l.id).toBe("function"); expect(l.wirkung(3, [])).toMatch(/\.$/); expect(`${l.knopf(1, [])}${l.knopf(4, [])}`).not.toMatch(/undefined|NaN/); }
    for (const [u, d] of [["nachweis", "dokument:d1"], ["nachweis", "schicht:2026-12-28:0-1"], ["nachweis", "kompass:ma_nicht_planbar:gesamt"], ["termin", "dokument:d3"], ["termin", { id: "vorwarnung:a1", name: "Nachweis fehlt vor einer geplanten Schicht" }], ["ja", "abwesenheit:u1"], ["antwort", "antrag:t1"], ["abwesend", "kompass:abwesenheit_offen:gesamt"]]) for (const p of [V, C]) { const k = knoepfeFuer(u, [d], p).knoepfe; expect(k.filter((x) => x.haupt), JSON.stringify(d)).toHaveLength(1); expect(k.length, d).toBeGreaterThan(1); }
  });
  it("die Worte sagen, was geschieht ; ohne Recht bleibt die Aufgabe an die Verwaltung", () => {
    const M = { leute: ["pa-ma-01", "pa-ma-02", "pa-ma-03"], namen: ["Falk Demowski", "Bruno Probst-Probe", "Alba Testmann"] }, erster = (D) => knoepfeFuer("nachweis", D, V).knoepfe[0].knopf;   // eine Schicht trägt die ganze Mannschaft
    expect(erster([{ id: "schicht:2026-12-28:0-0", ...M, grund: "Nachweis von Falk Demowski gilt nicht" }])).toBe("Falk Demowski den Nachweis anfordern"); expect(erster([{ id: "schicht:2026-12-28:0-0", ...M }])).toBe("Nachweis anfordern");
    const D = [{ id: "dokument:d1", leute: ["pa-ma-01"], namen: ["Falk Demowski"] }, { id: "dokument:d3", leute: ["pa-ma-02"], namen: ["Bruno Probst-Probe"] }]; expect(knoepfeFuer("nachweis", D, V).knoepfe[0].knopf).toBe("2 Personen den neuen Nachweis anfordern"); expect(knoepfeFuer("nachweis", [D[0]], V).knoepfe[0].knopf).toBe("Falk Demowski den Nachweis anfordern");
    expect(knoepfeFuer("ja", ["abwesenheit:u1", "abwesenheit:u2", "antrag:t1", "abwesenheit:u3"], C).knoepfe[0].knopf).toBe("Alle 4 genehmigen"); expect(knoepfeFuer("nachweis", D, wer("material")).knoepfe.map((k) => k.knopf)).toEqual(["Aufgabe an die Verwaltung"]);
    expect(knoepfeFuer("ja", [{ id: "signal:tank", name: "Neue Tankanfrage: 2 Fälle" }], C).knoepfe.some((k) => /genehmigen/i.test(k.knopf))).toBe(false);
  });
  it("die Kennungen der Stadt", () => {
    expect(verwDing("kompass:pflicht_vor_einsatz:dokument:person-pa-ma-01:dt-si")).toEqual({ art: "stueck", person: "person-pa-ma-01", typ: "dt-si" }); expect(verwDing("kompass:nachweis_laeuft_ab:pa-ma-01|madokument|d1")).toMatchObject({ art: "dokument", dok: "d1" }); expect(verwDing("ereignis:pflicht_vor_einsatz:person-pa-ma-01:bahnerdung")).toMatchObject({ art: "person" }); expect(verwDing("projekt:9")).toBe(null);
    expect(personVon("person-pa-ma-01", MA).name).toBe("Falk Demowski"); expect(personVon("person-alba-testmann", [{ name: "Alba Testmann" }]).name).toBe("Alba Testmann"); expect(personVon("person-niemand", MA)).toBe(null);
  });
});

describe("Nachweise", () => {
  it("eine Person bekommt EINE Nachricht für alle ihre Stücke ; ein zweiter Druck sendet nichts ; zurück nimmt sie weg", async () => {
    const D = ["dokument:d1", "dokument:d2", "dokument:d3"], r = await druck("nachweis", "nachweis-anfordern", D); expect(r).toMatchObject({ ok: true, getan: D, nicht: [], namen: ["Falk Demowski", "Bruno Probst-Probe"] }); expect(r.text).toBe("3 Nachweise von 2 Personen angefordert, 10:00"); expect(glocken.map((g) => g.an).sort()).toEqual(["ma:pa-ma-01", "ma:pa-ma-02"]);
    const n = await druck("nachweis", "nachweis-anfordern", D); expect(n.getan).toEqual([]); expect(n.text).toContain("Schon angefordert"); expect(glocken).toHaveLength(2); await zuruecknehmen(r.zurueck, r.getan, V); expect(glocken).toHaveLength(0);
  });
  it("die Schicht und die Person : was DORT fehlt ; ein Gesundheits-Nachweis steht nie beim Namen in der Nachricht", async () => {
    const r = await druck("nachweis", "nachweis-anfordern", ["schicht:2026-12-28:0-0"]); expect(r.namen).toEqual(["Falk Demowski"]); expect(glocken).toHaveLength(1); expect(glocken[0].text).toContain("SiPo-Schein"); expect(JSON.stringify([glocken, r])).not.toContain("G25");
    expect((await druck("nachweis", "nachweis-anfordern", ["mitarbeiter:pa-ma-03"])).text).toBe("Hier fehlt kein Nachweis mehr."); expect((await druck("nachweis", "nachweis-anfordern", ["dokument:weg"])).text).toContain("nicht mehr in der Personalakte");
  });
  it("der Knopf liest vorher : nur wer wirklich eine Nachricht bekommt, zählt ; fehlt eine Person, steht keine Personenzahl da", async () => {
    const D = [{ id: "dokument:d1" }, { id: "dokument:d3" }, { id: "mitarbeiter:pa-ma-03" }]; expect(knoepfeFuer("nachweis", D, V).knoepfe[0].knopf).toBe("3 Nachweise anfordern");
    expect(await wissenLesen({ ursache: "nachweis", dinge: D, wer: V })).toBe(true); expect(knoepfeFuer("nachweis", D, V).knoepfe[0]).toMatchObject({ knopf: "2 Personen den neuen Nachweis anfordern", n: 2 }); expect(glocken).toHaveLength(0); nachweisWissenSetzen(Object.fromEntries(D.map((d) => [d.id, null])));
  });
  it("Frist kommt erst : der Vorbote führt zur Meldung dahinter ; ein Vorbote ohne Papier bekommt diesen Knopf nicht", async () => {
    const Z = { id: "vorwarnung:a1", name: "Nachweis fehlt vor einer geplanten Schicht — Erinnerung" }, T = verwLoesenTueren({ ...VERW_HAUS, quellen: async () => new Map([["vorwarnung:a1", "kompass:nachweis_laeuft_ab:dokument:person-pa-ma-03:dt-eh"]]) });
    const r = await T.vwNachweisAnfordern({ dinge: ["vorwarnung:a1", "vorwarnung:weg"] }, V); expect(r).toMatchObject({ getan: ["vorwarnung:a1"], nicht: [["vorwarnung:weg", "Diese Meldung ist nicht mehr offen."]], namen: ["Alba Testmann"] }); expect(glocken[0].text).toContain("Erste Hilfe");
    expect(knoepfeFuer("termin", [Z], V).knoepfe[0].knopf).toBe("Nachweis anfordern"); expect(knoepfeFuer("termin", [{ id: "vorwarnung:b", name: "1 Posten ohne Person" }], V).knoepfe.map((k) => k.id)).toEqual(["aufgabe-termin"]);
  });
  it("neues Datum an Ort und Stelle, dann zurück ; ein vergangener Tag geht nicht", async () => {
    expect((await druck("nachweis", "nachweis-datum", ["dokument:d1"], V, "2026-01-01")).text).toBe("Dieses Datum ist schon vorbei."); expect((await druck("nachweis", "nachweis-datum", ["dokument:d1"], V, "")).text).toBe("Es fehlt: Neu gültig bis.");
    const r = await druck("nachweis", "nachweis-datum", ["dokument:d1"], V, "2029-12-19"); expect(r.text).toBe("SiPo-Schein eingetragen, gültig bis 19.12.2029, 10:00"); expect(doks().filter((d) => d.ablaufAm === "2029-12-19")).toHaveLength(1); await zuruecknehmen(r.zurueck, r.getan, V); expect(doks()).toHaveLength(4);
    const w = await wahlLesen({ ursache: "nachweis", loesung: "nachweis-stueck-datum", feld: "stueck", dinge: ["mitarbeiter:pa-ma-01"], wer: V }); expect(w.map(([x]) => x)).toEqual(expect.arrayContaining(["dt-si", "dt-eh"])); const p = await druck("nachweis", "nachweis-stueck-datum", ["mitarbeiter:pa-ma-01"], V, { stueck: "dt-eh", tag: "2029-01-01" }); expect(p.text).toContain("Erste Hilfe eingetragen");
  });
  it("geprüft : nur was offen ist ; ein abgelaufener sagt, dass ein neuer fehlt", async () => {
    const r = await druck("nachweis", "nachweis-geprueft", ["dokument:d1", "dokument:d3"]); expect(r.getan, JSON.stringify(r)).toEqual(["dokument:d3"]); expect(r.nicht[0][1]).toContain("Es braucht einen neuen Nachweis"); expect(doks().find((d) => d.id === "d3").pruefung.status).toBe("geprueft"); await zuruecknehmen(r.zurueck, r.getan, V); expect(doks().find((d) => d.id === "d3").pruefung.status).toBe("unklar");
  });
});

describe("Anträge", () => {
  it("alle, bei denen nichts dagegen spricht ; ein Dokument wird zuerst angesehen ; zurück öffnet sie wieder", async () => {
    const r = await druck("ja", "ja-genehmigen", ["abwesenheit:u1", "abwesenheit:u2", "abwesenheit:u3"], C); expect(r.getan).toEqual(["abwesenheit:u1", "abwesenheit:u2"]); expect(r.nicht).toEqual([["abwesenheit:u3", "Hier liegt ein Dokument bei. Bitte zuerst ansehen."]]); expect(r.text).toContain("2 Anträge genehmigt, 10:00"); expect([antrag("u1").status, antrag("u2").status, antrag("u3").status]).toEqual(["genehmigt", "genehmigt", "eingereicht"]);
    await zuruecknehmen(r.zurueck, r.getan, C); expect([antrag("u1").status, antrag("u2").status]).toEqual(["eingereicht", "eingereicht"]);
  });
  it("wer diese Art nicht entscheiden darf, genehmigt nichts, auch wenn der Knopf gedrückt wird", async () => {
    const r = await druck("abwesend", "abwesend-genehmigen", ["abwesenheit:k1", "abwesenheit:u1"], V); expect(r.getan).toEqual(["abwesenheit:u1"]); expect(r.nicht[0][1]).toContain("andere Abteilung"); expect(antrag("k1").status).toBe("eingereicht");
    const m = await druck("ja", "ja-genehmigen", ["abwesenheit:u2"], wer("material")); expect(m.getan).toEqual([]); expect(antrag("u2").status).toBe("eingereicht");
  });
  it("ablehnen mit Grund, nachfragen ; schon entschieden bleibt", async () => {
    expect((await druck("antwort", "antwort-ablehnen", ["abwesenheit:u1"], C)).text).toBe("Es fehlt: Grund."); await druck("antwort", "antwort-ablehnen", ["abwesenheit:u1"], C, "Zu wenig Leute"); expect(antrag("u1")).toMatchObject({ status: "abgelehnt", grund: "Zu wenig Leute" }); expect((await druck("antwort", "antwort-genehmigen", ["abwesenheit:u1"], C)).text).toBe("Das ist schon entschieden.");
    const f = await druck("ja", "ja-nachfragen", ["abwesenheit:u2"], C, "Vormittag oder ganzer Tag?"); expect(f.text).toBe("1 Frage gesendet, 10:00"); expect(antrag("u2").status).toBe("rueckfrage");
  });
  it("ein Tausch ohne das Ja des Kollegen steht nicht bei « genehmigen », wohl aber bei « ablehnen » (JUMEAU-2 25.12)", async () => {
    const t = MEM["state:sonstige_antraege"].antraege[0]; MEM["state:sonstige_antraege"] = { ...MEM["state:sonstige_antraege"], antraege: [{ ...t, zielMitarbeiterId: "x9" }] }; const { ALLE_TUEREN: T } = await import("../tueren.js"), d = { dinge: ["signal:tausch_offen"] }, da = async (n) => JSON.stringify(await T[n](d, C)).includes("antrag:t1");
    expect([await da("vwAntraegeOffen"), await da("vwAntraegeFrei")]).toEqual([true, false]);
  });
  it("der Tausch geht durch seine eigene Tür", async () => { const r = await druck("ja", "ja-genehmigen", ["antrag:t1"], C); expect(r.getan, r.text).toEqual(["antrag:t1"]); expect(MEM["state:sonstige_antraege"].antraege[0].status).toBe("genehmigt"); await zuruecknehmen(r.zurueck, r.getan, C); expect(MEM["state:sonstige_antraege"].antraege[0].status).toBe("pruefung"); });
  it("eine Meldung ohne Person : der Antrag wird gewählt, nie geraten", async () => {
    const M = ["kompass:abwesenheit_offen:gesamt"], w = await wahlLesen({ ursache: "abwesend", loesung: "abwesend-wahl-genehmigen", dinge: M, wer: V }); expect(w.map(([x]) => x)).toEqual(["abwesenheit:u1", "abwesenheit:u2", "abwesenheit:u3"]); expect(w[0][1]).toBe("Alba Testmann, Urlaub, 28.12.2026 bis 29.12.2026");
    expect((await druck("abwesend", "abwesend-wahl-genehmigen", M, V, "")).text).toBe("Es fehlt: Antrag."); const r = await druck("abwesend", "abwesend-wahl-genehmigen", M, V, "abwesenheit:u2"); expect(r.getan).toEqual(M); expect([antrag("u1").status, antrag("u2").status]).toEqual(["eingereicht", "genehmigt"]);
    const n = await druck("abwesend", "abwesend-wahl-ablehnen", M, V, { antrag: "abwesenheit:u1", grund: "Zu wenig Leute" }); expect(n.getan).toEqual(M); expect(antrag("u1").status).toBe("abgelehnt");
  });
  it("Ersatz : die Aufgabe nennt die Schichten, nie den Grund ; ohne Schicht keine Aufgabe", async () => {
    const r = await druck("abwesend", "abwesend-ersatz", ["abwesenheit:u1", "abwesenheit:u2"], V); expect(r.getan).toEqual(["abwesenheit:u1"]); expect(r.text).toContain("Ersatz für 2 Schichten bei der Einsatzleitung"); expect(r.nicht[0][1]).toContain("nicht eingeteilt"); expect(JSON.stringify(MEM)).toContain("28.12.2026, Testdorf BÜ: für Alba Testmann"); expect(r.zurueck.porte).toBe("aufgabeZurueck");
  });
});

describe("vorher gelesen : kein Knopf, der sicher nein sagt", () => {
  const nach = async (ursache, dinge, w) => { expect(await wissenLesen({ ursache, dinge, wer: w })).toBe(true); return knoepfeFuer(ursache, dinge, w).knoepfe.map((k) => [k.id, k.knopf]); };
  it("schon geprüft : kein « Ist geprüft » ; ungeprüft : da, und die Tür schreibt nichts", async () => {
    const vor = JSON.stringify(MEM); expect((await nach("nachweis", ["dokument:d1"], V)).map(([i]) => i)).toEqual(["nachweis-anfordern", "nachweis-datum", "aufgabe-nachweis"]); expect((await nach("termin", ["dokument:d3"], V)).map(([i]) => i)).toContain("termin-geprueft"); expect(JSON.stringify(MEM)).toBe(vor); expect(glocken).toEqual([]);
  });
  it("die Schicht nennt genau, wem der Nachweis fehlt", async () => { expect((await nach("nachweis", [{ id: "schicht:2026-12-28:0-0", leute: [id("Falk"), id("Alba")], namen: ["Falk Demowski", "Alba Testmann"] }], V))[0]).toEqual(["nachweis-anfordern", "Falk Demowski den Nachweis anfordern"]); });
  it("eine Art, die eine andere Abteilung entscheidet : nur die Aufgabe ; wer entscheiden darf, behält alles", async () => {
    expect((await nach("ja", ["abwesenheit:k1"], V)).map(([i]) => i)).toEqual(["ja-ersatz", "aufgabe-ja"]); verwWissenSetzen(null); expect((await nach("ja", ["antrag:t1"], C)).map(([i]) => i)).toEqual(["ja-genehmigen", "ja-ablehnen", "ja-nachfragen", "aufgabe-ja"]);
    expect((await nach("ja", ["abwesenheit:k1", "abwesenheit:u1"], V))[0]).toEqual(["ja-genehmigen", "Genehmigen"]);
  });
});
