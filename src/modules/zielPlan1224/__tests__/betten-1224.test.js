// T4 : le lit dans le même « Ja », en silence, avec reprise automatique. Monde inventé ; VRAI dépôt des lits et VRAIE porte de Wily, plan en mémoire.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import { unterkunftRepository } from "../../unterkunft/repository.js";
import { _ukGlockenRuhe } from "../../unterkunft/glockenReihe.js";
import { zielPlanTueren, kastenAus } from "../uebernehmenTuer.js";
import { ZP_TUER, wocheBild } from "../uebernehmen.js";
import { mitBetten, verteilen, hausBetten, bettenZurueck } from "../betten.js";

const WER = "Testleitung", ORT = "Teststr. 1, 67346 Speyer", WOCHE = { tag: "02.03-08.03.99", monday: "2099-03-02", blocks: [] };
const P = (n) => ({ id: `m${n}`, name: `Testperson 00${n}`, start: "Fernweg 1, 18055 Rostock" });
const SD = { mitarbeiter: [P(1), P(2), P(3)], baustellenAdr: {} }, STAND = { weeks: [WOCHE], sd: SD };
const zeile = (n) => ({ funktion: "100 SI", perDay: Object.fromEntries([0, 1, 2].map((d) => [d, { name: P(n).name, maId: `m${n}` }])) });
const auftrag = () => ({ ok: true, args: { weekTag: WOCHE.tag, baustelle: "Baustelle X", uhrzeit: "07:00-15:00", tage: [0, 1, 2], zeilen: [zeile(1), zeile(2), zeile(3)], adresse: ORT, gesehen: wocheBild(WOCHE), plan: "A" },
  zeilen: [["Baustelle", "Baustelle X"]], offen: ["Die Personen erfahren es erst mit „Plan senden“. Unterkunft, Fahrzeug und Fahrt trägst du danach ein."] });
const haus = (name, plaetze, adresse = "Am Dom 1, 67346 Speyer") => unterkunftRepository.anlegen({ name, adresse, plaetze }, WER);
const glocken = async () => { await _ukGlockenRuhe(); const l = []; for (const id of ["m1", "m2", "m3"]) l.push(...(await notificationsRepository.list({ art: "ma", id })).filter((n) => n.an === `ma:${id}`)); return l; };
const alleBetten = async () => (await unterkunftRepository.liste()).flatMap((u) => (u.belegungen || []).map((b) => `${u.name}:${b.maId}:${b.von}:${b.bis}:${b.still === true}`)).sort();
function plan(mehr = {}) {
  const lager = JSON.parse(JSON.stringify(WOCHE));
  const repo = async () => ({ readWeek: async () => JSON.parse(JSON.stringify(lager)), writeWeekZusammengefuehrt: async (t, _, { ausServer }) => { const x = ausServer(JSON.parse(JSON.stringify(lager))); if (!x) return { gespeichert: false }; Object.assign(lager, x); return { gespeichert: true, woche: JSON.parse(JSON.stringify(lager)) }; } });
  return { lager, T: zielPlanTueren({ repo, verlauf: async () => {}, monatZu: async () => null, nachlesen: () => {}, ...mehr }) };
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); });
const mit = (o = {}) => mitBetten(auftrag(), STAND, { drole: "chefin", darf: async () => true, ruf: "r", ...o });

describe("avant le oui", () => {
  it("la règle de la maison Unterkunft dit qui a besoin d'un lit ; la maison la plus proche avec de la place d'abord ; rien n'est écrit", async () => {
    await haus("Haus Eins", 2); await haus("Haus Zwei", 4, "Weg 2, 67300 Nahstadt"); await haus("Haus Fern", 9, "Weg 9, 01067 Dresden");
    const a = await mit();
    expect(a.args.betten.map((b) => [b.haus, b.leute.length, b.zeit, b.still])).toEqual([["Haus Eins", 2, { von: "2099-03-02", bis: "2099-03-04" }, true], ["Haus Zwei", 1, { von: "2099-03-02", bis: "2099-03-04" }, true]]);
    expect(a.zeilen.at(-1)).toEqual(["Unterkunft", "Haus Eins (2 Personen, 02.03. bis 04.03.), Haus Zwei (1 Person, 02.03. bis 04.03.)"]);
    expect(a.offen).toEqual(["Die Personen erfahren es erst mit „Plan senden“. Fahrzeug und Fahrt trägst du danach ein."]);
    expect(await alleBetten()).toEqual([]);
  });
  it("trop peu de place, maison lointaine, pas de droit, pas lu, adresse absente : dit, jamais inventé", async () => {
    await haus("Haus Eins", 1); await haus("Haus Fern", 9, "Weg 9, 01067 Dresden");
    const a = await mit(); expect(a.args.betten).toHaveLength(1); expect(a.offen[0]).toBe("Für 2 Personen ist in der Nähe kein freies Bett eingetragen.");
    const ohne = await mit({ darf: async () => false }); expect(ohne.args.betten).toBeUndefined(); expect(ohne.offen[0]).toBe("3 Personen brauchen ein Bett. Dein Profil darf keine Unterkunft eintragen.");
    const ng = await mit({ quellen: async () => { throw new Error("weg"); } }); expect(ng.args.betten).toBeUndefined(); expect(ng.offen[0]).toMatch(/nicht gelesen/);
    const oA = auftrag(); delete oA.args.adresse; const x = await mitBetten(oA, STAND, { drole: "chefin", darf: async () => true }); expect(x.args.betten).toBeUndefined(); expect(x.offen[0]).toMatch(/^Ob 3 Personen ein Bett brauchen, ist offen: Baustellen-Adresse fehlt\.$/);
  });
  it("près du chantier : personne n'a besoin d'un lit, l'ordre reste le même", async () => {
    await haus("Haus Eins", 5); const nah = { ...STAND, sd: { ...SD, mitarbeiter: SD.mitarbeiter.map((m) => ({ ...m, start: "Gasse 3, 67346 Speyer" })) } };
    const a = await mitBetten(auftrag(), nah, { drole: "chefin", darf: async () => true }); expect(a.args).toEqual(auftrag().args); expect(a.offen).toEqual(auftrag().offen);
  });
  it("verteilen : la maison est remplie sans être dépassée", () => {
    const p = [1, 2, 3].map((n) => ({ maId: `m${n}`, name: `P${n}`, von: `2099-03-0${n}`, bis: "2099-03-05" }));
    const r = verteilen(p, [{ id: "a", freiMin: 0 }, { id: "b", freiMin: 2 }]); expect(r.aus).toHaveLength(1); expect(r.aus[0].zeit).toEqual({ von: "2099-03-01", bis: "2099-03-05" }); expect(r.rest.map((x) => x.maId)).toEqual(["m3"]);
  });
  it("l'adresse du chantier entre dans le Kasten", () => expect(kastenAus(auftrag().args).addr).toBe(ORT));
});

describe("un Ja, un Rückgängig, lits compris", () => {
  it("le oui réserve en silence ; le retour rend le lit et le plan ; aucune cloche en tout", async () => {
    await haus("Haus Eins", 2); await haus("Haus Zwei", 4, "Weg 2, 67300 Nahstadt"); const a = await mit(), { lager, T } = plan();
    const r = await T[ZP_TUER.NEHMEN]({ ...a.args, von: WER }); expect(r.ok, JSON.stringify(r)).toBe(true); expect(r.betten).toHaveLength(2); expect(lager.blocks).toHaveLength(1);
    expect(await alleBetten()).toEqual(["Haus Eins:m1:2099-03-02:2099-03-04:true", "Haus Eins:m2:2099-03-02:2099-03-04:true", "Haus Zwei:m3:2099-03-02:2099-03-04:true"]);
    expect(await T[ZP_TUER.ZURUECK]({ ...a.args, ergebnis: r, von: WER })).toEqual({ ok: true });
    expect(lager.blocks).toEqual([]); expect(await alleBetten()).toEqual([]); expect(await glocken()).toEqual([]);
  });
  it("la deuxième maison refuse : la première est rendue, le plan aussi, et l'écran nomme le pas", async () => {
    await haus("Haus Eins", 2); await haus("Haus Zwei", 4, "Weg 2, 67300 Nahstadt"); const a = await mit();
    const { lager, T } = plan({ bettHaus: async () => { const h = await hausBetten(); return { ...h, tueren: { ...h.tueren, unterkunftBelegen: async (x) => (x.haus === "Haus Zwei" ? { ok: false, refus: { code: "nicht_gebucht", text: "Monat abgeschlossen" } } : h.tueren.unterkunftBelegen(x)) } }; } });
    const r = await T[ZP_TUER.NEHMEN]({ ...a.args, von: WER });
    expect(r).toEqual({ ok: false, schritt: "unterkunft", refus: { code: "schritt_unterkunft", text: "Unterkunft: Monat abgeschlossen. Nichts bleibt eingetragen: Die Baustelle ist wieder aus dem Plan genommen." } });
    expect(lager.blocks).toEqual([]); expect(await alleBetten()).toEqual([]); expect(await glocken()).toEqual([]);
  });
  it("la réponse du serveur manque : jamais « nichts bleibt eingetragen »", async () => {
    await haus("Haus Eins", 3); const a = await mit(); const { T } = plan({ bettHaus: async () => ({ ...(await hausBetten()), tueren: { unterkunftBelegen: async () => { throw new Error("Netz"); } } }) });
    const r = await T[ZP_TUER.NEHMEN]({ ...a.args, von: WER }); expect(r.refus.text).toMatch(/nicht bestätigt: Sieh bitte in der Unterkunft nach/); expect(r.refus.text).not.toMatch(/Nichts bleibt/);
  });
  it("quelqu'un a pris un lit entre la carte et le oui : rien n'est réservé, le plan repart", async () => {
    const u = await haus("Haus Eins", 3), a = await mit(); await unterkunftRepository.belegen(u.id, { maId: "z", name: "Gast", von: "2099-03-02", bis: "2099-03-04" }, WER);
    const { lager, T } = plan(), r = await T[ZP_TUER.NEHMEN]({ ...a.args, von: WER }); expect(r.ok).toBe(false); expect(r.refus.text).toMatch(/inzwischen etwas geändert/); expect(lager.blocks).toEqual([]); expect(await alleBetten()).toHaveLength(1);
  });
  it("le Kasten a été changé : le retour refuse AVANT de rendre les lits ; la reprise qui échoue se dit", async () => {
    await haus("Haus Eins", 3); const a = await mit(), { lager, T } = plan(), r = await T[ZP_TUER.NEHMEN]({ ...a.args, von: WER });
    lager.blocks[0].addr = "anders"; expect((await T[ZP_TUER.ZURUECK]({ ...a.args, ergebnis: r, von: WER })).ok).toBe(false); expect(await alleBetten()).toHaveLength(3);
    const z = await bettenZurueck([{ neu: [{}] }], { tueren: { unterkunftBelegenZurueck: async () => ({ ok: false, refus: { code: "begonnen", text: "Der Aufenthalt hat schon begonnen." } }) } }); expect(z.ok).toBe(false); expect(z.bleiben).toHaveLength(1);
    expect((await bettenZurueck([{ neu: [{}] }], { tueren: { unterkunftBelegenZurueck: async () => ({ ok: false, refus: { code: "weg" } }) } })).ok).toBe(true);
  });
});
