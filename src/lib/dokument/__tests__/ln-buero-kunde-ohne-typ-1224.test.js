// 24.12.2026 — PROJET « INFRAGO BÜRO », KUNDE SANS LNW-TYP : le mode du projet dit le Vordruck. Avant : LN né en FWD, « LNW-Typ des Kunden bestätigen ».
// Vraies portes (naissance du plan, ablage), magasin en mémoire, noms inventés.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { emptyBlock } from "../../woche.js";
vi.mock("../../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../../modules/notifications/repository.js", () => ({ notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } } }));
const SCHALTER = Object.fromEntries(["ln:projekt_buero_1203", "ln:audit_fix_1208", "ln:auf_kommando", "dokument:nachfuehren_auf_kommando", "ln:buero_kopf_1212", "ln:vorbereitet_nur_auf_wunsch", "ln:bestellung_gebiert"].map((k) => [k, "an"]));
const PROJEKT = { id: "p-neu", name: "P-Projekt", anrs: ["A-7990"], ln_modus: "infrago_buero" };
const SD = (kunden) => ({ mitarbeiter: [{ id: "m1", name: "P-Anna Muster", personalnr: "471", funktionen: ["130 SIPO"] }], kundenStammdaten: kunden });
const plan = (kunde) => { const b = emptyBlock(); b.titles = Array(7).fill("P-Baustelle Neu"); b.days[0] = { ...b.days[0], uhrzeit: "08:00-16:00", kunde, anr: "A-7990", sid: "k-0" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d ? {} : { funktion: "130 SIPO", gemeldet: "P-Anna Muster" })) }]; return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }]; };
beforeEach(() => { const t = new Map(); vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", { addEventListener: () => {}, storage: { async get(k) { const r = t.get(k); return r ? { ...r, da: true } : null; }, async set(k, value) { const v = ((t.get(k) || {}).version || 0) + 1; t.set(k, { value, version: v }); return { version: v }; }, subscribe: () => () => {} } }); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
async function welt() {
  vi.resetModules(); const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
  _readFromFuerBank(SCHALTER);
  const { dokumentAblage: A } = await import("../ablage.js"), PF = await import("../planFolger.js"), E = await import("../../lnwPlanEingaben.js");
  const lauf = async (kunde, kunden, projekte) => { await PF.planFolgen({ weeks: plan(kunde), stammdaten: SD(kunden) }, { ablage: A, von: "P-Dispo", bueroProjekte: projekte }); return (await A.liste()).filter((d) => /^LNW/.test(d.vorlage)); };
  return { lauf, E };
}
const typOffen = (d) => d.zuErgaenzen.some((z) => z.feld === "lnwTyp");
describe("LN d'un projet Büro, Kunde sans LNW-Typ", () => {
  it("naît sur le Vordruck InfraGO, lié au projet, sans demander le LNW-Typ", async () => {
    const [d, ...mehr] = await (await welt()).lauf("P-Neukunde", [], [PROJEKT]);
    expect([mehr.length, d.vorlage, d.lnProjekt, typOffen(d)]).toEqual([0, "LNW-INFRAGO", "p-neu", false]);
  }, 60000);
  it("sans projet Büro : rien ne change, FWD par défaut et le LNW-Typ demandé", async () => {
    const [d] = await (await welt()).lauf("P-Neukunde", [], [{ ...PROJEKT, ln_modus: "" }]); expect(["LNW-FWD", true]).toEqual([d ? d.vorlage : "LNW-FWD", d ? typOffen(d) : true]);
  }, 60000);
  it("la fiche ou le nom du Kunde passent avant le projet", async () => {
    const { E } = await welt(), kopf = { anr: "A-7990" }, o = { kopf, projekte: [PROJEKT] };
    for (const [name, kunden, typ, v] of [["P-Neukunde", [{ name: "P-Neukunde", lnwTyp: "FSG" }], "FSG", "stammdaten"], ["FWD GmbH", [], "FWD", "name"], ["P-Neukunde", [], "InfraGO", "projekt"]]) {
      const r = E.kundeMitBueroProjekt(E.kundeFuerPlan(SD(kunden), name), o); expect([r.kunde.lnwTyp, r.vorgabe]).toEqual([typ, v]); }
  }, 60000);
  it("sans Kunde au plan : InfraGO aussi, l'Auftraggeber reste demandé", async () => {
    const { E } = await welt(), r = E.kundeMitBueroProjekt(E.kundeFuerPlan(SD([]), ""), { kopf: { anr: "A-7990" }, projekte: [PROJEKT] }); expect([r.kunde.lnwTyp, r.offen.map((x) => x.feld)]).toEqual(["InfraGO", ["auftraggeber"]]);
  }, 60000);
  it("un LN déjà né en FWD, LNW-Typ demandé : jamais un deuxième ; il attend le geste, garde son numéro et prend le bon Vordruck", async () => {
    const w = await welt(), kurz = (l) => l.map((d) => `${d.vorlage} v${d.version} ${d.zustand}`);
    // le LN d'hier : né avec le projet, sur le FWD par défaut
    const [neu] = await w.lauf("P-Neukunde", [], [PROJEKT]);
    window.storage.set("state:dokumente", JSON.stringify([{ ...neu, vorlage: "LNW-FWD", lnNummer: "P-2026-0001", felder: {}, zuErgaenzen: [...neu.zuErgaenzen, { feld: "lnwTyp", label: "LNW-Typ des Kunden bestätigen", pflicht: true, grund: "" }] }]));
    vi.resetModules(); const { _readFromFuerBank } = await import("../../../data/backendFlag.js"); _readFromFuerBank(SCHALTER);
    const A2 = (await import("../ablage.js")).dokumentAblage, PF2 = await import("../planFolger.js");
    const args = [{ weeks: plan("P-Neukunde"), stammdaten: SD([]) }], opt = { ablage: A2, von: "P-Dispo", bueroProjekte: [PROJEKT] };
    await PF2.planFolgen(...args, opt); expect(kurz(await A2.liste())).toEqual(["LNW-FWD v1 zu ergänzen"]);
    await PF2.planFolgen(...args, { ...opt, freigabe: new Set([neu.id]) });   // « Nach Plan aktualisieren »
    const nach = (await A2.liste()).filter((d) => d.version === 2); expect(kurz(nach)).toEqual(["LNW-INFRAGO v2 zu ergänzen"]); expect([nach[0].lnNummer, nach[0].lnProjekt, typOffen(nach[0]), nach[0].wurzel]).toEqual(["P-2026-0001", "p-neu", false, neu.id]);
  }, 60000);
});
