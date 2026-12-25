// Z4 (24.12.2026) · dieselben Knöpfe durch das echte Register, die echten Türen und den Speicher der App (Probe-Speicher, erfundene Personen). Was der Druck schreibt, wird danach gelesen.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../storage.js";
import { setVerlaufAkteur } from "../../../verlauf.js";
import { setSchreibRechteAktuell } from "../../../roles.js";
import { eKey } from "../../../../modules/zeitbefund/adapter.js";
import { _resetDemo } from "../../../../modules/notifications/repository.js";
import { lohnKlaerungRepository } from "../../../../modules/lohn/klaerung.js";
import { emptyBlock, packWeek, unpackWeek } from "../../../woche.js";
import { knoepfeFuer } from "../register.js";
import { ausfuehren, zuruecknehmen } from "../ausfuehren.js";

const TAG = "07.12-13.12.26", LEUTE = ["Nora Erfunden", "Timo Erfunden"], ich = { name: "Lohn Erfunden", drole: "lohn" }, wer = () => ({ ...ich, schreibRechte: null, jetzt: new Date() });
const woche = () => { const b = emptyBlock(); for (let d = 0; d < 7; d += 1) b.titles[d] = "Probe Nord"; for (let d = 0; d < 2; d += 1) b.days[d] = { ...b.days[d], uhrzeit: "07:00-17:00" }; b.pers = LEUTE.map((name) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d < 2 ? "100 SI" : "", gemeldet: d < 2 ? name : "", abgerechnet: "", auto: "" })) })); return { tag: TAG, monday: new Date(2026, 11, 7).toISOString(), blocks: [b] }; };
const korrekturen = async () => Object.values((await sGet("state:zeitbefunde", {})) || {}).flatMap((z) => z.korrekturen || []);
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-24T12:00:00+01:00") }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); _resetDemo(); setVerlaufAkteur(ich);
  await sSet("app:stammdaten", { istToleranz: 15, mitarbeiter: LEUTE.map((name, i) => ({ id: `ma-${i}`, name, vertrag: "vollzeit" })), loehne: { "ma-0": { std: 20 }, "ma-1": { std: 20 } } }); await sSet("plan:index", [TAG]); await sSet(`plan:week:${TAG}`, packWeek(woche()));
  await sSet("state:lohnkonfig", { nurBestaetigt: false }); await sSet("state:ist", { [eKey(TAG, 0, 0, 0)]: { von: "07:00", bis: "18:30", st: "ok" }, [eKey(TAG, 0, 1, 1)]: { von: "07:00", bis: "19:00", st: "ok" } });
});
afterEach(() => { vi.useRealTimers(); setVerlaufAkteur(null); setDemo(false); });

describe("Lohn lösen, bis in den Speicher", () => {
  it("jedes Profil hat einen Knopf ; ohne das Recht des Lohns nur die Aufgabe", () => {
    for (const u of ["lohn", "stunden"]) for (const drole of ["lohn", "chefin", "master", "einsatzleiter", "verwaltung", "qm", "fuhrpark"]) { const k = knoepfeFuer(u, [{ id: u === "lohn" ? "haus:lohn" : "kompass:lohn_ist_abweichung:alle" }], { ...ich, drole }).knoepfe; expect(k.length, `${u} ${drole}`).toBeGreaterThan(0); expect(k[0].haupt).toBe(true); if (["einsatzleiter", "verwaltung", "fuhrpark"].includes(drole)) expect(k.map((x) => x.knopf)).toEqual(["Aufgabe an die Lohnbuchhaltung"]); }
  });
  it("die Kennungen, wie die Stadt sie wirklich schickt (mit ihrer Quelle davor)", async () => {
    const { lohnDing, schichtDing } = await import("../u-lohn.js"); expect(lohnDing("stoerungen:kompass:lohn_ist_abweichung:alle")).toEqual({ art: "stunden", schluessel: "alle" }); expect(lohnDing("stoerungen:gruppe:lohn_ist_abweichung|2026-12").schluessel).toBe("monat:2026-12");
    expect(schichtDing("stoerungen:ereignis:schicht_offen:schicht:07.12-13.12.26:0:1")).toEqual({ montag: "07.12-13.12.26", block: 0, tag: 1 }); expect(knoepfeFuer("stunden", [{ id: "stoerungen:kompass:lohn_ist_abweichung:alle" }], wer()).knoepfe.map((x) => x.knopf).slice(0, 3)).toEqual(["Überall die Ist-Stunden übernehmen", "Überall die geplanten Stunden übernehmen", "Bei der Person nachfragen"]);
  });
  it("Ist-Stunden übernehmen : beide Abrechnungen stehen im Speicher, Rückgängig nimmt genau diese zurück", async () => {
    const dinge = [{ id: "stoerungen:kompass:lohn_ist_abweichung:alle" }], r = await ausfuehren({ ursache: "stunden", loesung: "stunden-ist", dinge, wer: wer() }); expect(r.text).toContain("Bei 2 Schichten die Ist-Stunden übernommen"); expect(r.ok).toBe(true);
    const k = await korrekturen(); expect(k).toHaveLength(2); expect(k.every((x) => x.minuten === x.vorschlagMinuten && x.rolle === "lohn")).toBe(true);
    const nochmal = await ausfuehren({ ursache: "stunden", loesung: "stunden-ist", dinge, wer: wer() }); expect(nochmal.ok).toBe(false); expect(await korrekturen()).toHaveLength(2);
    const z = await zuruecknehmen(r.zurueck, dinge, wer()); expect(z.ok).toBe(true); expect((await korrekturen()).every((x) => x.zurueckgenommen)).toBe(true);
  });
  it("unter 8 Stunden : ohne Grund sagt der Knopf warum, mit Grund ist es geschrieben", async () => {
    await sSet("state:ist", { [eKey(TAG, 0, 0, 0)]: { von: "07:00", bis: "12:00", st: "ok" } }); const dinge = [{ id: "stoerungen:kompass:lohn_ist_abweichung:alle" }], tun = (loesung, eingabe) => ausfuehren({ ursache: "stunden", loesung, dinge, eingabe, wer: wer() });
    expect((await tun("stunden-ist")).ok).toBe(false); expect(await korrekturen()).toHaveLength(0); expect((await tun("stunden-ist-grund", "")).text).toContain("Es fehlt"); const r = await tun("stunden-ist-grund", "Kunde hat abgebrochen"); expect(r.ok, JSON.stringify(r)).toBe(true); expect(await korrekturen()).toMatchObject([{ minuten: 300, mindestGrund: "Kunde hat abgebrochen" }]);
  });
  it("im strengen Lohn : zusammen bleibt die nicht gezählte Schicht offen, einzeln entscheidet der Druck", async () => {
    await sSet("state:lohnkonfig", { nurBestaetigt: true }); const alle = await ausfuehren({ ursache: "stunden", loesung: "stunden-ist", dinge: [{ id: "kompass:lohn_ist_abweichung:alle" }], wer: wer() }); expect(alle.ok).toBe(false); expect(alle.text).toContain("einzeln entscheiden"); expect(await korrekturen()).toHaveLength(0);
    const { zeitbefundAus } = await import("../../../../modules/zeitbefund/adapter.js"), sid = zeitbefundAus({ anwesen: {}, ist: await sGet("state:ist", {}), durchfuehrung: {}, antraege: [], conf: {}, zusatz: {}, week: unpackWeek(await sGet(`plan:week:${TAG}`, null)) }).find((z) => z.ist && z.ist.bis === "18:30"), ding = `kompass:lohn_ist_abweichung:${(sid.sid || `ist_abweichung_${sid.id}`).toLowerCase()}`;
    const r = await ausfuehren({ ursache: "stunden", loesung: "stunden-ist", dinge: [{ id: ding }], wer: wer() }); expect(r.text).toContain("Bei 1 Schicht die Ist-Stunden übernommen"); expect(await korrekturen()).toHaveLength(1);
  });
  it("Klärung fragen, dann geklärt : der Fall hält den Monat nicht mehr auf ; zurück hält er wieder", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: LEUTE[0], maId: "ma-0", monat: "2026-12", grund: "Schicht ohne Nachweis" }, ich.name), dinge = [{ id: `klaerung:${f.id}` }], stand = async () => (await lohnKlaerungRepository.liste()).find((x) => x.id === f.id).status;
    expect((await ausfuehren({ ursache: "lohn", loesung: "lohn-klaerung-fragen", dinge, wer: wer() })).ok).toBe(true); expect(await stand()).toBe("Frage gesendet");
    expect((await ausfuehren({ ursache: "lohn", loesung: "lohn-klaerung-geklaert", dinge, wer: wer() })).text).toContain("Es fehlt: Entscheidung");
    const r = await ausfuehren({ ursache: "lohn", loesung: "lohn-klaerung-geklaert", dinge, eingabe: "Schicht war da", wer: wer() }); expect(r.ok).toBe(true); expect(await stand()).toMatch(/freigegeben/u); expect((await zuruecknehmen(r.zurueck, dinge, wer())).ok).toBe(true); expect(await stand()).toBe("geklärt");
  });
  it("Schicht ohne Feierabend : nur die Personen dieser Schicht ohne Ist-Zeit ; die Einsatzleitung darf es auch", async () => {
    const { LOHN_HAUS, lohnLoesenTueren } = await import("../u-lohn-tueren.js"), an = [], H = { ...LOHN_HAUS, ohneKonto: async () => [], anforderungen: async () => ({ stellen: async (a) => { an.push(a); return { neu: true }; } }) }, id = "schicht:2026-12-07:0-1";
    const r = await lohnLoesenTueren(H).stundenIstAnfordern({ dinge: [id] }, { ...ich, drole: "einsatzleiter" }); expect(an.map((a) => a.an)).toEqual([["ma:ma-0"]]); expect(an[0].details.text).toContain("08.12.2026"); expect(an[0].details.text).not.toContain("07.12.2026"); expect(r.getan).toEqual([id]);
    expect(knoepfeFuer("stunden", [{ id }], { ...ich, drole: "einsatzleiter" }).knoepfe[0].knopf).toBe("Ist-Zeiten anfordern"); expect((await lohnLoesenTueren(H).stundenIstAnfordern({ dinge: [id] }, { ...ich, drole: "fuhrpark" })).getan).toEqual([]);
  });
  it("der nächste Schritt liest den echten Lohn-Monat und sagt, was er tut", async () => { const r = await ausfuehren({ ursache: "lohn", loesung: "lohn-schritt", dinge: [{ id: "haus:lohn" }], wer: wer() }); expect(r.text).not.toMatch(/undefined|nicht gelesen/u); expect(r.text.length).toBeGreaterThan(10); });
});
