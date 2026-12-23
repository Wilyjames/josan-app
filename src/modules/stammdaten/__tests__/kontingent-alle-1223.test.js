// S2-HANDELN 23.12.2026 : Wochenkontingent ohne Vertrag, EINE Frage für alle ; nichts ohne Ja, nur was gefragt war, Rückgängig genau. Alles ERFUNDEN.
import { describe, it, expect, beforeEach } from "vitest";
import { kontingentFall, kontingentAlleSetzen, kontingentAlleZurueck, kontingentEinmalAn, KONTINGENT_EINMAL_SCHALTER } from "../kontingentAlle1223.js";
import { VERW_STAMM_AUSLOESER, VERW_STAMM_GESTEN } from "../../../lib/vernetzung/wirkung/verwStamm.js";
import { gesteDeckel } from "../../../lib/vernetzung/gesten.js";
import { inhaltVon } from "../../zwillingNeu/mein/auftraege.js";
import { pupitreLesen } from "../../planspiel1215/lesen/pupitre.js";
import GEN from "../../planspiel1215/lesen/pupitre.gen.json";

const HEUTE = "2030-01-09", MA = (id, m = {}) => ({ id, name: `Probe ${id}`, funktionen: [], ...m });
let S, log;
const P = (o = {}) => ({ akteur: { drole: "einsatzleiter" }, jetzt: new Date(`${HEUTE}T10:00:00Z`), lesen: async () => structuredClone(S), schreiben: async (k, v) => { if (k === "app:stammdaten") S = structuredClone(v); return true; }, logEreignis: async (z) => { log.push(z); }, ...o });
const wert = () => Object.fromEntries(S.mitarbeiter.map((m) => [m.id, m.planKontingentH ?? null]));
const wer = "chefin";
beforeEach(() => { log = []; S = { mitarbeiter: [MA("a"), MA("b"), MA("c", { planKontingentH: 20 }), MA("d", { austritt: "2029-12-01" }), MA("e", { aktiv: false })] }; });

describe("die Frage", () => {
  it("eine für alle, die sie betrifft, mit dem Wert, den die App schon annimmt", () => {
    const f = kontingentFall(S, HEUTE); expect(f.ctx).toEqual({ ma: ["a", "b"], stunden: 40 }); expect(kontingentFall({ ...S, zielStunden: 38.5 }, HEUTE).ctx.stunden).toBe(38.5);
    expect(kontingentFall({ ...S, mitarbeiter: [...S.mitarbeiter].reverse() }, HEUTE).schluessel).toBe(f.schluessel); expect(kontingentFall({ mitarbeiter: [MA("a")] }, HEUTE).schluessel).not.toBe(f.schluessel);
    for (const x of [null, {}, { mitarbeiter: [] }, { mitarbeiter: [MA("c", { planKontingentH: 20 })] }]) expect(kontingentFall(x, HEUTE)).toBe(null);
  });
  it("sie trägt Zahlen, keinen Namen ; über Stufe 3 kommt sie nie", () => {
    const g = VERW_STAMM_GESTEN.find((x) => x.id === "st.wochenkontingentAlle"), e = g.entwurf(kontingentFall(S, HEUTE).ctx); expect(inhaltVon(e)).toBe("Personen: 2 · Stunden je Woche: 40"); expect(JSON.stringify(e)).not.toMatch(/Probe/); expect(gesteDeckel(g)).toBe(3);
  });
  it("Schlüssel aus : die Fragen von gestern ; an : die alten schweigen", async () => {
    expect(kontingentEinmalAn(() => false)).toBe(false); expect(kontingentEinmalAn((k) => k === KONTINGENT_EINMAL_SCHALTER)).toBe(true); expect(kontingentEinmalAn(() => { throw new Error("x"); })).toBe(false);
    const c = () => new Map([["stamm", Promise.resolve(S)]]), f = (id) => VERW_STAMM_AUSLOESER.find((a) => a.id === id).finden(c(), new Date(`${HEUTE}T10:00:00Z`));
    expect(await f("st.wochenkontingentAlle")).toEqual([]); expect((await f("st.wochenkontingent")).length).toBe(3);
  });
});
describe("die Stufe im Regler", () => {
  it("Schlüssel aus : wie gestern höchstens 2 ; an : höchstens 3, nie allein", () => {
    const schritt = (karte) => pupitreLesen({ gen: GEN, karte }).domaenen.flatMap((d) => d.ablaeufe).find((a) => a.id === "D4.stammdaten.planungNachVertrag").schritte.find((x) => x.id === "stammdaten.wochenkontingentSetzen");
    expect(schritt({})).toMatchObject({ deckel: 2, ausfuehrer: false }); expect(schritt({ [KONTINGENT_EINMAL_SCHALTER]: "aus" }).deckel).toBe(2); expect(schritt({ [KONTINGENT_EINMAL_SCHALTER]: "an" })).toMatchObject({ deckel: 3, ausfuehrer: true, rueckweg: true });
  });
});
describe("der echte Weg über den Auftrag", () => {
  it("was der Server behält, reicht für das Ja und für „Rückgängig“ (Listen fallen dort weg)", () => {
    const behalten = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v === null || ["number", "string", "boolean"].includes(typeof v)));   // = flach, ausfuehren.js
    const g = VERW_STAMM_GESTEN.find((x) => x.id === "st.wochenkontingentAlle"), en = g.entwurf(kontingentFall(S, HEUTE).ctx);
    expect(behalten(en)).toEqual(en); expect(en.maId).toBe("a|b");
    return kontingentAlleSetzen(behalten(en), P({ akteur: { drole: wer } })).then(async (r) => { expect(behalten(r)).toEqual(r); expect(wert()).toMatchObject({ a: 40, b: 40 }); await kontingentAlleZurueck(behalten(r), P({ akteur: { drole: wer } })); expect(wert()).toMatchObject({ a: null, b: null, c: 20 }); });
  });
});
describe("nach dem Ja", () => {
  const e = { Personen: 2, "Stunden je Woche": 40, maId: "a|b" };
  it("schreibt genau die gefragten, einmal, mit einer Zeile je Person im Verlauf ; Rückgängig nimmt genau das zurück", async () => {
    const r = await kontingentAlleSetzen(e, P({ akteur: { drole: wer } })); expect(r).toEqual({ maId: "a|b", stunden: 40 }); expect(wert()).toEqual({ a: 40, b: 40, c: 20, d: null, e: null }); expect(log.map((z) => [z.ref, z.vorher, z.nachher, z.details.feld])).toEqual([["a", null, 40, "planKontingentH"], ["b", null, 40, "planKontingentH"]]);
    await expect(kontingentAlleSetzen(e, P({ akteur: { drole: wer } }))).rejects.toThrow(/besteht nicht mehr/); expect(log.length).toBe(2);
    S.mitarbeiter.find((m) => m.id === "b").planKontingentH = 12; await kontingentAlleZurueck(r, P({ akteur: { drole: wer } })); expect(wert()).toMatchObject({ a: null, b: 12, c: 20 });
  });
  it("seit der Frage geändert : bleibt, wie es ist ; ein Neuer war nicht gefragt", async () => {
    S.mitarbeiter[1].planKontingentH = 15; S.mitarbeiter.push(MA("neu")); expect(await kontingentAlleSetzen(e, P({ akteur: { drole: wer } }))).toEqual({ maId: "a", stunden: 40 }); expect(wert()).toMatchObject({ a: 40, b: 15, neu: null });
  });
  it("ohne Recht, ohne Lesung, ohne Wert, vom Server abgelehnt : nichts geschrieben, und es sagt es", async () => {
    const vor = structuredClone(S);
    for (const drole of ["kraftstoff", "lohn", null]) await expect(kontingentAlleSetzen(e, P({ akteur: drole && { drole } })), String(drole)).rejects.toThrow(/Dein Profil darf/);
    await expect(kontingentAlleSetzen(e, P({ akteur: { drole: wer }, lesen: async () => null }))).rejects.toThrow(/nicht gelesen/);
    for (const x of [{}, { ...e, maId: "" }, { ...e, "Stunden je Woche": 0 }, { ...e, "Stunden je Woche": 200 }]) await expect(kontingentAlleSetzen(x, P({ akteur: { drole: wer } }))).rejects.toThrow(/unvollständig/);
    await expect(kontingentAlleSetzen(e, P({ akteur: { drole: wer }, schreiben: async () => false }))).rejects.toThrow(); expect(S).toEqual(vor); expect(log).toEqual([]);
  });
});
