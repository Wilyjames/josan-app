// 23.12.2026 — « Plan gesendet » seulement pour qui a vraiment reçu quelque chose. Mercredi, semaine en cours. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { planAnAlleSenden } from "../planSenden.js";
import { NACHWEIS_SPERRE_SCHALTER } from "../nachweisSperre1213.js";

const WEEK = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [] };
const LEUTE = { anna: ["Anna Muster", "ma-a", 0], bernd: ["Bernd Beispiel", "ma-b", 1] };
const eins = (plan) => Object.entries(plan).flatMap(([k, tage]) => tage.map((t) => ({ id: `${k}-${t}`, name: LEUTE[k][0], maId: LEUTE[k][1], block: 0, tag: t, pi: LEUTE[k][2], baustelle: "B1", funktion: "100 SI", weekTag: WEEK.tag })));
const STAMM = { mitarbeiter: Object.values(LEUTE).map(([name, id]) => ({ id, name })) };

/** Un envoi : qui reçoit un message, qui est marqué, ce que l'écran a dit. */
async function senden({ plan, ablauf, nurNeue = false, waState = {}, begruendung = null, drole = "einsatzleiter" }) {
  await sSet("state:verwaltung", { dokumentTypen: [{ id: "t", name: "SiPo", kategorie: "schein", voraussetzungFuerFunktionen: ["100"] }],   // 23.12 : la Sperre pour 100 SI est activée
    maDokumente: ablauf ? [{ id: "d", mitarbeiterId: "ma-b", typId: "t", ablaufAm: ablauf, pruefung: { status: "geprueft" } }] : [] });
  setVerlaufAkteur({ name: "Test", rolle: "x", drole });
  let msgs = [], wa = waState; const gesagt = [];
  await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: eins(plan), nurNeue, waState,
    setMsgs: (f) => { msgs = typeof f === "function" ? f(msgs) : f; }, setWaState: (f) => { wa = typeof f === "function" ? f(wa) : f; },
    toast: (t) => gesagt.push(t), antraege: [], freigaben: null, statusMap: new Map(), kopieSchreiben: async () => {},
    bestaetigen: async (o) => (o.eingabe ? { ok: !!begruendung, text: begruendung || "" } : true) });
  const neu = JSON.stringify(Object.keys(wa).filter((k) => wa[k] !== waState[k])).toLowerCase();
  return { post: msgs.map((m) => m.name).sort(), marke: Object.entries(LEUTE).filter(([, [n]]) => neu.includes(n.toLowerCase())).map(([k]) => k), gesagt: gesagt.join(" ¦ "), wa };
}

describe("semaine en cours, un Nachweis échu", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-23T09:00:00Z") }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); F._readFromFuerBank({ [NACHWEIS_SPERRE_SCHALTER]: "an" }); });
  afterEach(() => { vi.useRealTimers(); F._readFromFuerBank({}); setVerlaufAkteur(null); });

  it("tout ce qui vient est retenu, un jour passé reste valable : ni message, ni marque ; le collègue reçoit le sien", async () => {
    const r = await senden({ plan: { anna: [0, 3], bernd: [0, 3] }, ablauf: "2026-12-22" });
    expect([r.post, r.marke]).toEqual([["Anna Muster"], ["anna"]]);
    expect(r.gesagt).toContain("Nicht gesendet — Nachweis abgelaufen: Bernd Beispiel · 24.12.");
  });
  it("personne d'autre à servir : rien ne part, et l'écran dit la vraie raison", async () => {
    const r = await senden({ plan: { bernd: [0, 3] }, ablauf: "2026-12-22" });
    expect([r.post, r.marke]).toEqual([[], []]);
    expect(r.gesagt).toContain("Kein Plan gesendet: Bernd Beispiel — Nachweis abgelaufen");
    expect(r.gesagt).not.toContain("Abwesenheit genehmigt");
  });
  it("une partie seulement est retenue (échéance au milieu de la semaine) : le reste part, la personne est marquée", async () => {
    const r = await senden({ plan: { bernd: [2, 4] }, ablauf: "2026-12-23" });
    expect([r.post, r.marke]).toEqual([["Bernd Beispiel"], ["bernd"]]);
    expect(r.gesagt).toContain("Bernd Beispiel · 25.12."); expect(r.gesagt).not.toContain("23.12.");
  });
  it("renvoi après correction : le Nachweis renouvelé, le plan part et la marque vient", async () => {
    const vor = await senden({ plan: { bernd: [0, 3] }, ablauf: "2026-12-22", nurNeue: true });
    expect(vor.marke).toEqual([]);
    const nach = await senden({ plan: { bernd: [0, 3] }, ablauf: "2027-12-22", nurNeue: true, waState: vor.wa });
    expect([nach.post, nach.marke]).toEqual([["Bernd Beispiel"], ["bernd"]]);
  });
  it("la direction motive : tout part, comme hier", async () => {
    const r = await senden({ plan: { bernd: [0, 3] }, ablauf: "2026-12-22", drole: "chefin", begruendung: "liegt vor" });
    expect([r.post, r.marke]).toEqual([["Bernd Beispiel"], ["bernd"]]);
  });
  it("une personne avec seulement des jours passés, Nachweis en ordre : rien ne change", async () => {
    const r = await senden({ plan: { bernd: [0, 1] }, ablauf: null });
    expect([r.post, r.marke]).toEqual([["Bernd Beispiel"], ["bernd"]]);
  });
  it("clé éteinte : l'envoi d'hier", async () => {
    F._readFromFuerBank({});
    const r = await senden({ plan: { bernd: [0, 3] }, ablauf: "2026-12-22" });
    expect([r.post, r.marke]).toEqual([["Bernd Beispiel"], ["bernd"]]);
  });
});
