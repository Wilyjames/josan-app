// =============================================================================
// Z1 LOT N3 (13.12.2026) — MOYEN « 2 Planung / Pflichten » : une Schicht après l'échéance d'un Nachweis ne part plus
// sans motif de la GF (business:nachweis_abgelaufen_sperre_1213). Le banc reproduit le défaut (clé AUS : la Schicht part,
// le certificat périmé n'avertit que dans l'écran), puis le corrige, par la porte réelle planAnAlleSenden.
// DONNÉES INVENTÉES.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as F from "../../data/backendFlag.js";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";
import { gesperrteEinsaetze, nachweisSperre, NACHWEIS_SPERRE_SCHALTER } from "../../modules/einsatzsteuerung/nachweisSperre1213.js";

const AN = { [NACHWEIS_SPERRE_SCHALTER]: "an" };
const WEEK = { tag: "14.12-20.12.26", monday: "2026-12-14", blocks: [] };
// Anna : Mo (14.12) et Do (17.12) ; son Schein « Sicherungsposten » expire le 15.12 → Do est après l'échéance, Mo non.
// Bernd : Mi, aucun Schein échu.
const E = (id, name, maId, tag, pi = 0) => ({ id, name, maId, block: 0, tag, pi, baustelle: "B1", funktion: "100 SI", weekTag: WEEK.tag });
const EINS = [E("e-a-mo", "Anna Muster", "ma-anna", 0), E("e-a-do", "Anna Muster", "ma-anna", 3), E("e-b-mi", "Bernd Beispiel", "ma-bernd", 2, 1)];
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" }] };
// 23.12.2026 : le papier vit au registre de la Verwaltung, et la Sperre « 100 SI » y est ACTIVÉE (ordre du Chef).
const DOK = (id, ma, ablaufAm) => ({ id, mitarbeiterId: ma, typId: "t-sipo", ablaufAm, pruefung: { status: "geprueft" } });
const VW = { dokumentTypen: [{ id: "t-sipo", name: "Sicherungsposten", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: ["100"] }],
  maDokumente: [DOK("d1", "ma-anna", "2026-12-15"), DOK("d2", "ma-bernd", "2027-06-30")] };

// A1 23.12 : la garde ne juge plus les jours déjà passés ; l'horloge se pose donc au lundi de la semaine essayée.
beforeEach(async () => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-14T08:00:00Z") }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); await sSet("state:verwaltung", VW); setVerlaufAkteur({ name: "Test Einsatzleitung", rolle: "Disposition", drole: "einsatzleiter" }); });
afterEach(() => { vi.useRealTimers(); F._readFromFuerBank({}); setVerlaufAkteur(null); });

async function senden({ antwort = async () => true } = {}) {
  const out = { toasts: [], boxen: [], msgs: [], glocken: [] };
  const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
    setMsgs: (f) => { out.msgs = f([]); }, setWaState: () => {}, toast: (t, art) => out.toasts.push([art, t]), antraege: [], freigaben: null, statusMap: new Map(),
    kopieSchreiben: async () => {}, bestaetigen: async (o) => { out.boxen.push(o); return antwort(o); }, meldeAlle: async (l) => { out.glocken = l; return l; } });
  return { r, ...out };
}
const gesendetAn = (msgs) => msgs.map((m) => m.name).sort();
const schichtenIn = (glocken) => JSON.stringify(glocken);

describe("① la règle pure : jugée au JOUR de la Schicht, identifiant d'abord", () => {
  it("Anna jeudi (après le 15.12) touchée ; Anna lundi et Bernd : non", () => {
    const t = gesperrteEinsaetze(EINS, VW, WEEK.monday, STAMM);
    expect(t.map((x) => [x.e.id, x.datum, x.scheine])).toEqual([["e-a-do", "2026-12-17", ["Sicherungsposten"]]]);
  });
  it("un Schein renouvelé (même nom, valide) ne bloque plus ; sans registre (null) : []", () => {
    expect(gesperrteEinsaetze(EINS, { ...VW, maDokumente: [...VW.maDokumente, DOK("d3", "ma-anna", "2028-01-01")] }, WEEK.monday, STAMM)).toEqual([]);
    expect(gesperrteEinsaetze(EINS, null, WEEK.monday, STAMM)).toEqual([]);
  });
});

describe("② le défaut, puis la garde, par la porte réelle planAnAlleSenden", () => {
  it("AUS — le défaut : la Schicht d'après l'échéance part (Mitteilung + cloche), aucune question", async () => {
    const s = await senden();
    expect(s.r).toBe(true);
    expect(gesendetAn(s.msgs)).toEqual(["Anna Muster", "Bernd Beispiel"]);
    expect(s.msgs.find((m) => m.name === "Anna Muster").text).toMatch(/Do/);
    expect(s.boxen.map((b) => b.titel)).toEqual(["Einsatzplan an alle Eingeplanten senden?"]);
  });
  it("AN, hors GF : la Schicht touchée ne part pas, l'écran la nomme ; le reste du plan part", async () => {
    F._readFromFuerBank(AN);
    const s = await senden();
    expect(s.r).toBe(true);
    expect(s.toasts.find(([art]) => art === "warn")[1]).toBe("Nicht gesendet — Nachweis abgelaufen: Anna Muster · 17.12. · Sicherungsposten. Gesperrt, weil die Sperre dafür eingeschaltet ist (Verwaltung › Dokumente › Plansperre — je Funktion).");
    expect(gesendetAn(s.msgs)).toEqual(["Anna Muster", "Bernd Beispiel"]);   // Anna garde son lundi
    expect(schichtenIn(s.glocken)).not.toContain("e-a-do");
    expect(s.boxen.some((b) => /Ablauf eines Nachweises/.test(b.titel || ""))).toBe(false);   // pas de levier hors GF
  });
  it("AN, GF sans motif (« Ohne diese Schichten ») : la Schicht ne part pas", async () => {
    F._readFromFuerBank(AN);
    setVerlaufAkteur({ name: "Test GF", rolle: "Geschäftsführung", drole: "chefin" });
    const s = await senden({ antwort: async (o) => (o.eingabe ? { ok: false, text: "" } : true) });
    const box = s.boxen.find((b) => b.eingabe);
    expect(box).toMatchObject({ titel: "Schichten nach Ablauf eines Nachweises", okLabel: "Mit Begründung senden", abbrechenLabel: "Ohne diese Schichten" });
    expect(box.eingabe).toMatchObject({ label: "Begründung der Geschäftsführung", pflicht: true });
    expect(schichtenIn(s.glocken)).not.toContain("e-a-do");
  });
  it("AN, GF avec motif : tout part, le motif est écrit au Verlauf", async () => {
    F._readFromFuerBank(AN);
    setVerlaufAkteur({ name: "Test GF", rolle: "Geschäftsführung", drole: "master" });
    const log = [];
    const r = await nachweisSperre({ week: WEEK, eins: EINS, stammdaten: STAMM, akteur: () => ({ name: "Test GF", drole: "master" }),
      bestaetigen: async () => ({ ok: true, text: "  Nachweis liegt in Papierform vor  " }), protokoll: async (e) => { log.push(e); } });
    expect(r.grund).toBe("Nachweis liegt in Papierform vor");
    expect(EINS.some((e) => r.gesperrt(e))).toBe(false);
    expect(log).toEqual([expect.objectContaining({ aktion: "plan.nachweis_abgelaufen_freigegeben", rolle: "master", domaene: "planung", ref: WEEK.tag,
      grund: "Nachweis liegt in Papierform vor", details: { schichten: ["Anna Muster · 17.12. · Sicherungsposten"] } })]);
    // par la porte réelle : la Schicht d'Anna jeudi part
    const s = await senden({ antwort: async (o) => (o.eingabe ? { ok: true, text: "Nachweis liegt vor" } : true) });
    expect(schichtenIn(s.glocken)).toContain("Anna");
    expect(s.toasts.some(([art, t]) => art === "warn" && /Nicht gesendet/.test(t))).toBe(false);
  });
  it("AN, registre illisible : personne n'est bloqué, et l'écran le dit", async () => {
    F._readFromFuerBank(AN);
    const toasts = [];
    const r = await nachweisSperre({ week: WEEK, eins: EINS, stammdaten: STAMM, verwaltungLesen: async () => { throw new Error("netz"); }, toast: (t, a) => toasts.push([a, t]) });
    expect(EINS.some((e) => r.gesperrt(e))).toBe(false);
    expect(toasts).toEqual([["warn", "Nachweise nicht gelesen — abgelaufene Nachweise konnten vor dem Senden nicht geprüft werden."]]);
  });
  it("la fiche existe", () => {
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/business-nachweis-abgelaufen-sperre-1213.md"))).toBe(true);
  });
});
