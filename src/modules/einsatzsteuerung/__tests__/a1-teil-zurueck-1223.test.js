// A1-WOCHENPLAN · 23.12.2026 — une partie seulement des Schichten est retenue (Nachweis échu en cours de semaine) :
// la Schicht retenue n'est ni comptée « gesendet », ni montrée au téléphone. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { kopieStempeln, kopieVon } from "../../../lib/planKopie.js";
import { leereZeile } from "../logic.js";
import { planAnAlleSenden, planSendenLage } from "../planSenden.js";
import { NACHWEIS_SPERRE_SCHALTER } from "../nachweisSperre1213.js";

// 23.12 (ordre du Chef, C2-SPERRE) : le papier vit au registre de la Verwaltung, et la Sperre « 100 SI » y est ACTIVÉE.
const VW = (ablauf) => ({ dokumentTypen: [{ id: "t-sipo", name: "SiPo", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: ["100"] }],
  maDokumente: Object.entries(ablauf).map(([ma, ablaufAm]) => ({ id: `d-${ma}`, mitarbeiterId: ma, typId: "t-sipo", ablaufAm, pruefung: { status: "geprueft" } })) });
const STAMM = { mitarbeiter: [{ id: "ma-b", name: "Bernd Beispiel" }] };
const woche = (...tage) => { const b = emptyBlock(), z = leereZeile();
  for (const d of tage) { b.titles[d] = "Probeort"; Object.assign(b.days[d], { active: true, uhrzeit: "07:00-15:00", sid: `s${d}` }); z.perDay[d] = { ...z.perDay[d], funktion: "100 SI", gemeldet: "Bernd Beispiel", maId: "ma-b" }; }
  b.pers = [z]; return { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [b] }; };
const kopien = (w) => w.blocks[0].days.map((D, d) => (kopieVon(D, "bernd beispiel") ? d : null)).filter((d) => d !== null);

/** Un clic sur « Plan senden » : la semaine après l'envoi, l'heure d'envoi, les messages, ce que l'écran a dit. */
async function klick(week, waState, ablauf, drole = "einsatzleiter", text = "") {
  await sSet("state:verwaltung", VW(ablauf ? { "ma-b": ablauf } : {})); setVerlaufAkteur({ name: "Test", rolle: "x", drole });
  let msgs = [], wa = waState, w = week; const gesagt = [];
  await planAnAlleSenden({ week, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], nurNeue: true, waState, setMsgs: (f) => { msgs = f(msgs); }, setWaState: (f) => { wa = f(wa); }, toast: (t) => gesagt.push(t),
    antraege: [], freigaben: null, statusMap: new Map(), kopieSchreiben: async (tag, namen, am, ohne) => { w = kopieStempeln(w, namen, am, ohne); }, bestaetigen: async (o) => (o.eingabe ? { ok: !!text, text } : true) });
  return { w, wa, msgs, gesagt: gesagt.join(" ¦ ") };
}
const offen = (r) => planSendenLage({ week: r.w, waState: r.wa, stammdaten: STAMM }).zuSenden;

describe("mercredi : jeudi valable, vendredi après l'échéance", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-23T09:00:00Z") }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); F._readFromFuerBank({ [NACHWEIS_SPERRE_SCHALTER]: "an" }); });
  afterEach(() => { vi.useRealTimers(); F._readFromFuerBank({}); setVerlaufAkteur(null); });

  it("jeudi porte la copie envoyée, vendredi non ; la personne reste à servir", async () => {
    const r = await klick(woche(3, 4), {}, "2026-12-24");
    expect(r.msgs).toHaveLength(1); expect(kopien(r.w)).toEqual([3]); expect(offen(r)).toEqual(["Bernd Beispiel"]);
  });
  it("un second clic sans rien de neuf ne renvoie pas le même plan, et dit pourquoi", async () => {
    const a = await klick(woche(3, 4), {}, "2026-12-24"), b = await klick(a.w, a.wa, "2026-12-24");
    expect(b.msgs).toEqual([]); expect(b.gesagt).toContain("Kein Plan gesendet: Bernd Beispiel — Nachweis abgelaufen");
  });
  it("Nachweis renouvelé, ou motif de la direction : vendredi part, plus rien n'attend", async () => {
    const a = await klick(woche(3, 4), {}, "2026-12-24");
    for (const r of [await klick(a.w, a.wa, "2027-12-24"), await klick(a.w, a.wa, "2026-12-24", "chefin", "liegt vor")]) {
      expect(r.msgs).toHaveLength(1); expect(kopien(r.w)).toEqual([3, 4]); expect(offen(r)).toEqual([]);
    }
  });
  it("ce qui était déjà envoyé avant l'échéance le reste", async () => {
    const a = await klick(woche(3, 4), {}, null); expect(kopien(a.w)).toEqual([3, 4]);
    a.w.blocks[0].days[3] = { ...a.w.blocks[0].days[3], uhrzeit: "08:00-16:00" };
    const b = await klick(a.w, a.wa, "2026-12-24");
    expect(b.msgs).toHaveLength(1); expect(kopien(b.w)).toEqual([3, 4]); expect(kopieVon(b.w.blocks[0].days[4], "bernd beispiel").am).toBe(kopieVon(a.w.blocks[0].days[4], "bernd beispiel").am);
  });
});
