// ============================================================
//  NUIT 21.11 · lot d'ALIGNEMENT n°148 (M3 q9r8, avant l'allumage de ma:sakra_maid_1121) — sous AN :
//   1. le compteur « LN fehlt » d'App (MaGrosseWarnung, portail MA) reçoit le maId, comme les écrans Plan/LN ;
//   2. la garde EXTÉRIEURE des « gestes du jour » de MaPlan est sakraBinIch : une personne RENOMMÉE (la case porte
//      son maId et l'ancien nom) garde ses gestes ; un HOMONYME (même nom, autre maId) ne les a pas.
//  Sous AUS : l'app d'hier (sakraBinIch = gleicherName ; useMaLnOffen ne passe aucun maId). Monde inventé.
//  Les bancs de texte suivent par le delta nommé src/__tests__/_n148-quelle-delta.js (strict : chaque forme neuve 1×).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { sakraOf, weekEinsaetze } from "../../lib/woche.js";
import { lnOffenFuerMa } from "../../modules/ln/logic.js";
import { quelle } from "../_quelle.js";

const KLE = "ma:sakra_maid_1121";
const ALT = "Erika Altname", NEU = "Erika Neuname", HOMO = "Max Probe";
const lies = (p) => fs.readFileSync(p, "utf8");
const lade = () => import("../../lib/sakraMaId.js");
const leer = () => Array.from({ length: 7 }, () => ({}));
const HEUTE = new Date("2026-10-10T10:00:00.000Z");
function kasten(titel, d, pers) {
  const t = leer(); t[d] = { uhrzeit: "07:00-16:00", kunde: "Kunde Erfunden" };
  const ti = leer().map(() => ""); ti[d] = titel;
  return { titles: ti, days: t, pers: pers.map((pd) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? pd : {})) })) };
}
/** Renommée : la case Sakra porte m1 et l'ANCIEN nom ; la fiche m1 porte le nouveau. */
const weltUmbenannt = () => ({ weeks: [{ tag: "28.09-04.10.26", monday: new Date("2026-09-28T00:00:00.000Z").toISOString(),
  blocks: [kasten("Baustelle Süd", 1, [{ gemeldet: ALT, maId: "m1", funktion: "150 SA" }, { gemeldet: "Kollege Erfunden", maId: "k9", funktion: "100 SI" }])] }],
  stammdaten: { mitarbeiter: [{ id: "m1", name: NEU }, { id: "k9", name: "Kollege Erfunden" }] } });
/** Homonymes : m2 Sakra, m1 Sicherungsposten, même nom. */
const weltHomonym = () => ({ weeks: [{ tag: "28.09-04.10.26", monday: new Date("2026-09-28T00:00:00.000Z").toISOString(),
  blocks: [kasten("Baustelle Süd", 1, [{ gemeldet: HOMO, maId: "m2", funktion: "150 SA" }, { gemeldet: HOMO, maId: "m1", funktion: "100 SI" }])] }],
  stammdaten: { mitarbeiter: [{ id: "m1", name: HOMO }, { id: "m2", name: HOMO }] } });
const binSakra = async (w, name, maId) => {
  const { sakraBinIch } = await lade(); const week = w.weeks[0]; const all = weekEinsaetze(week);
  return sakraBinIch(sakraOf(week, 0, 1, w.stammdaten, all), { eins: all, block: 0, tag: 1 }, name, maId);
};
afterEach(() => _readFromFuerBank(null));

describe("alignement n°148 · MaPlan « gestes du jour » : la garde extérieure est sakraBinIch", () => {
  const ma = () => lies("src/modules/ma/MaPlan.jsx");
  it("la ligne ouvre sur sakraBinIch (plus de garde au nom, plus de double garde dans le corps)", () => {
    expect(ma()).toContain('{isToday&&sak&&sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)&&!abwT&&bst.st!=="abgelehnt"&&(()=>{');
    expect(ma()).not.toMatch(/gleicherName\(sak\.name,\s*name\)/);
    expect(ma()).not.toContain("if(!sakraBinIch(");
  });
  it("AN · RENOMMÉE : la case porte m1 et l'ancien nom, la session m1 et le nouveau → Sakra, elle garde ses gestes", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(await binSakra(weltUmbenannt(), NEU, "m1")).toBe(true);
  });
  it("AN · HOMONYME : même nom, autre maId → pas Sakra ; le vrai Sakra (m2) l'est", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(await binSakra(weltHomonym(), HOMO, "m1")).toBe(false);
    expect(await binSakra(weltHomonym(), HOMO, "m2")).toBe(true);
  });
  it("AUS · le nom, comme hier (sakraBinIch rend gleicherName)", async () => {
    expect(await binSakra(weltHomonym(), HOMO, "m1")).toBe(true);
    const { sakraBinIch } = await lade(); const w = weltUmbenannt(); const week = w.weeks[0]; const all = weekEinsaetze(week);
    const sak = sakraOf(week, 0, 1, w.stammdaten, all);
    const { gleicherName } = await import("../../lib/format.js");
    expect(await binSakra(w, NEU, "m1")).toBe(gleicherName(sak.name, NEU));
    expect(typeof sakraBinIch).toBe("function");
  });
});

describe("alignement n°148 · le compteur « LN fehlt » d'App reçoit le maId", () => {
  it("App.jsx passe le maId aux deux appels (MaGrosseWarnung : ses props ; portail MA : sa session, jamais sous vue empruntée)", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toContain("const lnFehlt=useMaLnOffen({data,name,antraege,maId:me&&me.id})||[];");
    expect(app).toContain('const maLnOffen=useMaLnOffen({data,name,antraege,maId:(!viewAs&&(maId||(konto&&konto.mitarbeiter_id)))||""});');
  });
  it("AN · HOMONYME : le compteur de m1 ne compte pas le Kasten dont m2 est Sakra", () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(lnOffenFuerMa({ data: weltHomonym(), name: HOMO, maId: "m1", heute: HEUTE })).toEqual([]);
    expect(lnOffenFuerMa({ data: weltHomonym(), name: HOMO, maId: "m2", heute: HEUTE }).length).toBe(1);
  });
  it("AN · RENOMMÉE : le compteur de m1 compte son Kasten (case à l'ancien nom)", () => {
    _readFromFuerBank({ [KLE]: "an" });
    expect(lnOffenFuerMa({ data: weltUmbenannt(), name: NEU, maId: "m1", heute: HEUTE }).length).toBe(1);
  });
});

describe("alignement n°148 · le delta nommé des bancs de texte est strict", () => {
  it("chaque forme neuve est 1× dans quelle(), et le delta rend les formes d'avant que les bancs lisent", async () => {
    const { N148_QUELLE, mitN148Delta } = await import("../_n148-quelle-delta.js");
    const q = quelle();
    for (const d of N148_QUELLE) expect(q.split(d.neu).length - 1).toBe(1);
    const alt = mitN148Delta(q);
    for (const d of N148_QUELLE) { expect(alt).toContain(d.alt); expect(alt).not.toContain(d.neu); }
    expect(() => mitN148Delta("rien")).toThrow(/trouvé 0×/);
  });
});
