// Das Material eines Sicherungsplans in der Stadt : der Index trägt es klein, die Karte nennt es, die Knöpfe reservieren, geben aus und merken die Bestellung vor. Plan, Namen und Lager erfunden.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MEM, setDemo } from "../../../storage.js";
import { schalterLeserSetzen } from "../../../schalterKarte.js";
import { emptyBlock } from "../../../woche.js";
import { ordreSchreiben, ordreZuruecknehmen } from "../../../assistent/planOrdre1224.js";
import { siplaModell } from "../../../../modules/projektierung/siplaModell.js";
import { schulfall } from "../../../../modules/projektierung/__tests__/siplaFixture.js";
import { dossierAnlegen } from "../../../../modules/projektierung/dossier.js";
import { bedarfNachlesen, projektierungRepository } from "../../../../modules/projektierung/repository.js";
import { planBedarf } from "../../../../modules/projektierung/planBedarf1225.js";
import { anschlussBauen } from "../../../../modules/planspielFassung/direkt/anschluss/dinge.js";
import { PB_TUER as T, planbedarfWissenSetzen } from "../u-planbedarf.js";
import { planbedarfTueren } from "../u-planbedarf-tueren.js";
import { knoepfeFuer } from "../register.js";
import { dossierSetzen } from "../beweis-lauf.js";

const VZUL = { agl1: 120, ngl1: 110, ngl2: 80 }, modell = siplaModell(schulfall({ ngl1: { massnahme: 4 }, ngl2: { massnahme: 2 }, tabellen: { vzul: VZUL, v: { agl1: 0, ngl1: 110, ngl2: 80 }, fahrten: { agl1: "Nein", ngl1: "Ja, aus beiden", ngl2: "Ja, aus beiden" } } }));
const art = (id, name, kategorie, einheit, bestand) => ({ id, name, kategorie, einheit, bestand, mindest: 0, preis: 0 }), LAGER = { inventar: [art("a-sh2", "SH2 Scheibe", "sh2_scheiben", "Stück", 1), art("a-wg", "Warngeber", "atws_komponenten", "Stück", 1), art("a-fa", "FA Normal", "absperrung", "Meter", 4000)], bewegungen: [], miete: [] };
const woche = (montag, tage) => { const b = emptyBlock(); b.titles = Array(7).fill("Musterstadt Nord"); for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:00", z: { sipla: `SiPla ${modell.kopf.nummer}` } }; b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "150", gemeldet: "Ada Muster", abgerechnet: "", auto: "", maId: "m1" })) }]; return { tag: montag, monday: new Date(`${montag}T00:00:00`), blocks: [b] }; };
const JETZT = new Date("2026-03-09T09:00:00Z"), WER = { drole: "chefin", name: "Test Eins", jetzt: JETZT }, ID = "planbedarf:d-1", eintrag = async () => (await projektierungRepository.auflisten()).eintraege[0];
const ablegen = async () => { const r = await projektierungRepository.speichern({ dossier: dossierAnlegen({ id: "d-1", modell, datei: { name: "plan.pdf", sha256: "abc" }, akteur: { id: "u", name: "A. Planer" }, zeit: "2026-03-01T10:00:00.000Z" }).dossier, akteur: { id: "u", name: "A. Planer" } }); expect(r.fehler).toBeUndefined(); };
let weeks, an;
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; an = true; schalterLeserSetzen(() => ({ "zwilling:loest_alles_1224": an ? "an" : "aus" })); weeks = [woche("2026-03-09", [0, 2]), woche("2026-03-16", [1])]; planbedarfWissenSetzen(null); });
afterEach(() => schalterLeserSetzen(null));
const host = () => ({ weeks: () => weeks, stammdaten: () => ({}), darf: () => ({ erlaubt: true }), istGeschlossen: async () => false, logEreignis: async () => {}, updateWeek: (wi, f) => { const k = structuredClone(weeks[wi]); f(k); weeks = weeks.map((w, i) => (i === wi ? k : w)); } });
const haus = (mehr = {}) => { const h = host(), raus = [], todos = []; return { raus, todos, H: { index: async () => [await eintrag()], lager: async () => LAGER, rechnen: async (a) => planBedarf(a), haus: () => ({ welt: () => ({ data: { weeks } }), tueren: { planSchreiben: (a) => ordreSchreiben(h, a), planZuruecknehmen: (a) => ordreZuruecknehmen(h, a) } }), tueren: async () => ({ tueren: { materialAusgeben: async (a) => { raus.push(a); return { ok: true }; } }, zurueck: { materialAusgeben: "ausgabeWeg" } }), koordination: async () => ({ todoSpeichern: async (t) => { todos.push(t); return { id: "t1" }; } }), ...mehr } }; };
const matZahl = () => weeks.map((w) => w.blocks[0].mat.length), TAG = "2026-03-09";

describe("Material laut Sicherungsplan", () => {
  it("der Index trägt den Bedarf klein ; Schalter aus : die Zeile von gestern", async () => {
    await ablegen(); const e = await eintrag(); expect(e.bedarf.p.length).toBeGreaterThan(1); expect(JSON.stringify(e.bedarf).length).toBeLessThan(12000); for (const p of e.bedarf.p) expect(p[5]).toBeGreaterThan(0);
    for (const k of Object.keys(MEM)) delete MEM[k]; an = false; await ablegen(); expect("bedarf" in (await eintrag())).toBe(false);
  });
  it("die Stadt nennt, was fehlt ; ohne Lager nichts ; eine vergangene Woche zählt nicht", async () => {
    await ablegen(); const p = await eintrag(), bau = (x = {}) => anschlussBauen({ weeks, mitarbeiter: [], heute: TAG, montag: TAG, profil: "chefin", stand: { plaene: "da" }, plaene: [p], lager: LAGER, ...x }).dinge.filter((d) => d.o.id === ID);
    const [d] = bau(); expect(d.orte).toEqual([["material", "bedarf"]]); expect(d.o.grund).toMatch(/^Es fehl(en|t) im Wochenplan: /u); expect(d.o).toMatchObject({ art: "material", zustand: "offen", verantwortlich: "Material" }); expect(d.o.links).toContain("schicht:2026-03-09:0-0"); expect(d.o.name).not.toMatch(/Projekt|Nachweis|Rechnung/u);
    expect(bau({ lager: null })).toEqual([]); expect(bau({ heute: "2026-04-01" })).toEqual([]);
  });
  it("Knöpfe : reservieren zuerst, mit der Zahl ; wer nur das Material hat, gibt aus", async () => {
    await ablegen(); const { H } = haus(), D = planbedarfTueren(H), ding = [{ id: ID, name: "Material" }]; expect(knoepfeFuer("material", ding, WER).knoepfe[0].knopf).toBe("Material reservieren"); await D[T.WISSEN]({ dinge: ding }, WER);
    const k = knoepfeFuer("material", ding, WER).knoepfe; expect(k[0].id).toBe("planbedarf-vormerken"); expect(k[0].knopf).toMatch(/^\d+ Artikel reservieren$/u); expect(k.map((x) => x.id)).toEqual(expect.arrayContaining(["planbedarf-ausgeben", "planbedarf-bestellen"])); expect(knoepfeFuer("material", ding, { ...WER, drole: "material" }).knoepfe[0].id).toBe("planbedarf-ausgeben");
  });
  it("reservieren schreibt in beide Wochen, danach fehlt nichts mehr im Plan ; zurück ist es wie vorher", async () => {
    await ablegen(); const D = planbedarfTueren(haus().H), davor = JSON.stringify(weeks.map((w) => w.blocks)), r = await D[T.PLAN]({ dinge: [ID] }, WER); expect(r.nicht).toEqual([]); expect(r.text).toMatch(/im Wochenplan vorgemerkt/u); expect(matZahl().every((n) => n > 0)).toBe(true);
    expect(planBedarf({ eintrag: await eintrag(), weeks, lager: LAGER, heute: TAG }).offen).toEqual([]); expect((await D[T.PLAN]({ dinge: [ID] }, WER)).nicht[0][1]).toBe("Das steht schon alles im Wochenplan.");
    expect((await D[T.ZURUECK](r.zurueck.args, WER)).getan).toEqual([ID]); expect(JSON.stringify(weeks.map((w) => w.blocks))).toBe(davor);
  });
  it("hat jemand dazwischen geschrieben, nimmt es nichts blind zurück", async () => { await ablegen(); const D = planbedarfTueren(haus().H), r = await D[T.PLAN]({ dinge: [ID] }, WER); weeks[1].blocks[0].mat.push({ tag: 1, name: "Fremd", menge: "1" }); const z = await D[T.ZURUECK](r.zurueck.args, WER); expect(z.getan).toEqual([]); expect(weeks[1].blocks[0].mat.at(-1).name).toBe("Fremd"); });
  it("ausgeben : nur, was frei ist, an die Sakra ; bestellen : eine Aufgabe mit den fehlenden Mengen", async () => {
    await ablegen(); const x = haus(), D = planbedarfTueren(x.H), b = planBedarf({ eintrag: await eintrag(), weeks, lager: LAGER, heute: TAG }), r = await D[T.LAGER]({ dinge: [ID] }, WER); expect(r.getan).toEqual([ID]); for (const a of x.raus) { expect(a).toMatchObject({ empfaenger: "Ada Muster", empfaengerId: "m1", baustelle: "Musterstadt Nord" }); expect(a.menge).toBeLessThanOrEqual(LAGER.inventar.find((i) => i.id === a.artikelId).bestand); } expect(x.raus).toHaveLength(b.abgleich.zeilen.filter((z) => z.ausLager > 0).length);
    const t = await D[T.BESTELLEN]({ dinge: [ID] }, WER); expect(t.getan).toEqual([ID]); expect(x.todos[0]).toMatchObject({ besitzerRolle: "material", zugewiesenVon: "chefin" }); expect(t.zurueck).toEqual({ porte: "aufgabeZurueck", args: { id: "t1", dinge: [ID] } });
  });
  it("bestellen nennt auch, was das Lager gar nicht führt, und sagt es", async () => { await ablegen(); const x = haus({ lager: async () => ({ inventar: [LAGER.inventar[2]], bewegungen: [], miete: [] }) }), D = planbedarfTueren(x.H); expect((await D[T.BESTELLEN]({ dinge: [ID] }, WER)).getan).toEqual([ID]); expect(`${x.todos[0].titel} ${x.todos[0].beschreibung}`).toMatch(/\d+ × .+ \(führt das Lager noch nicht\) für Musterstadt Nord, bis /u); });
  it("ein Plan von gestern, ohne Bedarf in der Liste : er wird aus dem Dossier gelesen, geschrieben wird nichts ; ohne Schicht im Plan liest niemand", async () => {
    an = false; await ablegen(); an = true; const alt = [await eintrag()], davor = JSON.stringify(MEM); expect("bedarf" in alt[0]).toBe(false); const [neu] = await bedarfNachlesen(alt, { weeks, heute: TAG }); expect(neu.bedarf.p.length).toBeGreaterThan(1); expect(JSON.stringify(MEM)).toBe(davor);
    expect(await bedarfNachlesen(alt, { weeks: [], heute: TAG })).toBe(alt); expect(await bedarfNachlesen(alt, { weeks, heute: "2026-04-01" })).toBe(alt); an = false; expect(await bedarfNachlesen(alt, { weeks, heute: TAG })).toBe(alt);
  });
  it("schon vorgemerkt : kein zweites Mal, und der Knopf geht (A4)", async () => {
    await ablegen(); const todos = [], x = haus({ koordination: async () => ({ uebersicht: async () => ({ todos }), todoSpeichern: async (t) => { todos.push({ ...t, status: "offen" }); return { id: "t1" }; } }) }), D = planbedarfTueren(x.H), ding = [{ id: ID, name: "Material" }], da = () => knoepfeFuer("material", ding, WER).knoepfe.some((k) => k.id === "planbedarf-bestellen");
    await D[T.WISSEN]({ dinge: ding }, WER); expect(da()).toBe(true); dossierSetzen(true); expect((await D[T.BESTELLEN]({ dinge: [ID] }, { ...WER, relais: [{ u: "material", id: ID, zu: ID }] })).getan).toEqual([ID]); dossierSetzen(null); expect(todos[0].refId).toBeUndefined(); /* das Reservieren schließt die Bestellung nicht mit */ const r = await D[T.BESTELLEN]({ dinge: [ID] }, WER); expect(r.getan).toEqual([]); expect(r.text).toBe("Die Bestellung steht schon bei den Aufgaben der Materialwirtschaft."); expect(todos).toHaveLength(1); await D[T.WISSEN]({ dinge: ding }, WER); expect(da()).toBe(false);
  });
  it("Lager oder Plan nicht gelesen : nichts geschieht, der Satz sagt es", async () => { await ablegen(); const D = planbedarfTueren(haus({ lager: async () => { throw new Error("weg"); } }).H); for (const t of [T.PLAN, T.LAGER, T.BESTELLEN]) expect((await D[t]({ dinge: [ID] }, WER)).text).toBe("Das Lager ist gerade nicht gelesen. Es wurde nichts geändert."); expect(matZahl()).toEqual([0, 0]); expect((await planbedarfTueren(haus({ haus: () => null }).H)[T.PLAN]({ dinge: [ID] }, WER)).getan).toEqual([]); });
});
