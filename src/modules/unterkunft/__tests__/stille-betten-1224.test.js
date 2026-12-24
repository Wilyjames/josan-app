// ZWILLING-SMART-4, T4, 24.12.2026 (décision de COORD) : le lit est RÉSERVÉ en silence, la personne l'apprend avec « Plan senden ». Monde inventé, vrai dépôt.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import { unterkunftRepository } from "../repository.js";
import { aufenthaltRepository } from "../aufenthaltEntfernen.js";
import { _ukGlockenRuhe } from "../glockenReihe.js";
import { ohneStille, stilleVon, stilleMitteilen } from "../stilleBetten.js";
import { eigeneUnterkuenfte } from "../../maHeute/nurIch1219.js";
import * as L2 from "../logic.js";
import { ukTueren, bild as haeuserBild } from "../../assistent/voll1224/haus-unterkunft.js";
import { planAnAlleSenden } from "../../einsatzsteuerung/planSenden.js";

const WER = "Testleitung", WEEK = { tag: "02.03-08.03.99", monday: "2099-03-02", blocks: [] }, VON = "2099-03-02", BIS = "2099-03-06";
/** Les cloches de logement de ces personnes et du bureau, quand la file s'est vidée. */
const glocken = async () => { await _ukGlockenRuhe(); const l = []; for (const w of [{ art: "ma", id: "ma1" }, { art: "ma", id: "ma2" }, { art: "ma", id: "ma9" }, { art: "dispo", drole: "unterkunft" }]) l.push(...await notificationsRepository.list(w)); return l.filter((n) => /^uk-belegt/.test(String(n && n.id))); };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); setVerlaufAkteur({ name: WER, rolle: "Chefin" }); });
afterEach(() => schalterLeserSetzen(() => ({})));
const haus = () => unterkunftRepository.anlegen({ name: "Haus Eins", adresse: "Teststr. 1, 12345 Musterstadt", plaetze: 3 }, WER);
const belegt = (u, still = true) => unterkunftRepository.belegen(u.id, { maId: "ma1", name: "Test Eins", von: VON, bis: BIS, still }, WER);
const ganz = async (id) => (await unterkunftRepository.liste()).find((x) => x.id === id);

describe("le lit réservé en silence", () => {
  it("aucun message avant l'envoi ; témoin : sans « still », la cloche part comme hier", async () => {
    const u = await haus(); await belegt(u); expect(await glocken()).toEqual([]);
    expect((await ganz(u.id)).belegungen).toHaveLength(1);
    await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "Test Zwei", von: VON, bis: BIS }, WER);
    expect((await glocken()).map((n) => n.an)).toEqual(["ma:ma2"]);
    expect("still" in (await ganz(u.id)).belegungen[1]).toBe(false);
  });
  it("le bureau compte le lit, la personne ne le voit pas encore", async () => {
    const u = await haus(); await belegt(u); const l = await unterkunftRepository.liste();
    expect(ohneStille(l)[0].belegungen).toEqual([]);
    for (const an of [true, false]) expect(eigeneUnterkuenfte(l, "ma1", an)[0].belegungen).toEqual([]);
    const ohne = [{ id: "x", belegungen: [{ id: "b" }] }]; expect(ohneStille(ohne)).toBe(ohne);
  });
  it("changé, rouvert ou retiré avant l'envoi : toujours rien", async () => {
    const u = await haus(), b = await belegt(u);
    await unterkunftRepository.belegungAendern(u.id, b.id, { bis: "2099-03-07" }, WER);
    expect(await glocken()).toEqual([]);
    await aufenthaltRepository.aufenthaltEntfernen(u.id, b.id, "zurück", WER);
    expect(await glocken()).toEqual([]); expect((await ganz(u.id)).belegungen).toEqual([]);
  });
  it("la semaine telle que l'app la garde (lundi 00:00 de Berlin, en UTC) : le lit du seul dimanche est annoncé, celui du dimanche d'avant non", async () => {
    const u = await haus(); await unterkunftRepository.belegen(u.id, { maId: "ma1", name: "Test Eins", von: "2099-03-08", bis: "2099-03-08", still: true }, WER);
    await unterkunftRepository.belegen(u.id, { maId: "ma2", name: "Test Zwei", von: "2099-03-01", bis: "2099-03-01", still: true }, WER);
    expect(await stilleMitteilen({ week: { monday: "2099-03-01T23:00:00.000Z" }, maIds: ["ma1", "ma2"], akteur: WER })).toEqual([]);
    expect((await glocken()).map((n) => n.an)).toEqual(["ma:ma1"]);
  });
  it("commencé aujourd'hui mais jamais annoncé : il se reprend ; annoncé, il demande un Auszug", async () => {
    const heute = "2099-03-04", u = await haus(), b = await belegt(u), t = ukTueren(), von = "2020-01-01", still = await t.unterkunftBelegen({ unterkunftId: u.id, leute: [{ maId: "ma2", name: "Test Zwei" }], zeit: { von, bis: BIS }, still: true, bild: haeuserBild(await unterkunftRepository.liste(), u.id, [{ maId: "ma2", name: "Test Zwei" }], { von, bis: BIS }, L2), profil: "chefin", von: WER });
    expect(still.ok, JSON.stringify(still)).toBe(true); expect(await t.unterkunftBelegenZurueck({ ergebnis: still, von: WER })).toEqual({ ok: true });
    await unterkunftRepository.stilleMelden([{ unterkunftId: u.id, belegungId: b.id }], WER);
    await expect(aufenthaltRepository.aufenthaltEntfernen(u.id, b.id, "zurück", WER, { heute })).rejects.toThrow(/schon begonnen/);
  });
  it("à l'envoi : la cloche part une fois, avec l'adresse, et seulement chez qui a reçu", async () => {
    const u = await haus(); await belegt(u);
    expect(await stilleMitteilen({ week: WEEK, maIds: ["ma9"], akteur: WER })).toEqual([]); expect(await glocken()).toEqual([]);
    expect(await stilleMitteilen({ week: { monday: "2099-03-09" }, maIds: ["ma1"], akteur: WER })).toEqual([]); expect(await glocken()).toEqual([]);
    expect(await stilleMitteilen({ week: WEEK, maIds: ["ma1"], akteur: WER })).toEqual([]);
    const g = await glocken(); expect(g).toHaveLength(1); expect(g[0].an).toBe("ma:ma1"); expect(g[0].text).toMatch(/Haus Eins · Teststr\. 1/);
    expect(stilleVon(await unterkunftRepository.liste(), { maIds: ["ma1"], von: VON, bis: BIS })).toEqual([]);
    expect(ohneStille(await unterkunftRepository.liste())[0].belegungen).toHaveLength(1);
  });
  it("un refus se dit avec les noms, il n'est jamais avalé", async () => {
    const repo = { liste: async () => [{ id: "u", belegungen: [{ id: "b", maId: "ma1", name: "Test Eins", von: VON, bis: BIS, still: true }] }], stilleMelden: async () => { throw new Error("Keine Berechtigung"); } };
    expect(await stilleMitteilen({ week: WEEK, maIds: ["ma1"], repo })).toEqual(["Test Eins"]);
  });
});

describe("la porte de l'assistant et le vrai « Plan senden »", () => {
  const args = (u, still) => ({ unterkunftId: u.id, haus: u.name, leute: [{ maId: "ma1", name: "Test Eins" }], zeit: { von: VON, bis: BIS }, bett: "", ruf: "r1", bild: "", profil: "chefin", von: WER, ...(still ? { still: true } : {}) });
  it("unterkunftBelegen avec « still », puis « Rückgängig » : la personne n'a rien su", async () => {
    const u = await haus(), T = ukTueren(), e = await T.unterkunftBelegen(args(u, true)); expect(e.ok, JSON.stringify(e)).toBe(true);
    expect(await glocken()).toEqual([]);
    expect((await T.unterkunftBelegenZurueck({ ergebnis: e, von: WER })).ok).toBe(true); expect(await glocken()).toEqual([]);
  });
  const senden = (mehr) => planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: { mitarbeiter: [{ id: "ma1", name: "Test Eins" }] }, wochen: [], eins: [{ name: "Test Eins", maId: "ma1", block: 0, tag: 0 }],
    setMsgs: () => {}, setWaState: () => {}, setWaOhne: async () => ({}), toast: () => {}, waState: {}, bestaetigen: () => true, melde: async () => {}, antraege: [], freigaben: {}, statusMap: new Map(), kopieSchreiben: async () => {}, ...mehr });
  it("clé allumée : l'envoi sonne le lit ; clé éteinte : rien n'est lu", async () => {
    const u = await haus(); await belegt(u);
    schalterLeserSetzen(() => ({})); await senden(); expect(await glocken()).toEqual([]);
    schalterLeserSetzen(() => ({ "zwilling:ziel_drei_plaene_1224": "an" })); expect(await senden()).toBe(true);
    expect((await glocken()).map((n) => n.an)).toEqual(["ma:ma1"]);
  });
  it("lit pas dit ou lecture tombée : l'écran le dit, le plan reste envoyé", async () => {
    const t = []; expect(await senden({ bett: async () => ["Test Eins"], toast: (x) => t.push(x) })).toBe(true); expect(t.join(" ")).toMatch(/Unterkunft ist noch nicht mitgeteilt: Test Eins/);
    const f = []; expect(await senden({ bett: async () => { throw new Error("weg"); }, toast: (x) => f.push(x) })).toBe(true); expect(f.join(" ")).toMatch(/konnte nicht gelesen werden/);
  });
});
