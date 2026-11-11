// 11.11.2026 · c-lohn1 wagon 4 — S8 (textes et bords), Z2 (règle ⑨ vivante), Z3 (virgule allemande),
// Z5 (saisie hors bornes ne retire rien), Z8 (reprise d'un Monatsentscheid dite en mots). Monde fictif.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { konstatRueckfrage } from "../monatsende.js";
import { schichtUeberMonatsende } from "../monatsgrenze.js";
import { pnrListeLesen } from "../datevPnrUebernahme.js";
import { lohnZeilenAus, lohnAnomalien, PRUEF_VERTRAG_VOLUMEN_SCHALTER } from "../pruefassistent.js";
import { wochenstundenSetzen, wochenstundenEintraege } from "../vertragsWochen.js";

const glocken = vi.hoisted(() => []);
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => { glocken.push(n); return n; }, zurueckziehen: async () => {} } };
});
const { azkEinstellungenRepository } = await import("../azkEinstellungen.js");

beforeEach(() => { schalter.an = {}; setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; glocken.length = 0; });

describe("S8", () => {
  it("1 Schicht … ist (singulier)", () => {
    expect(konstatRueckfrage("X", 1).text).toMatch(/1 Schicht wartet auf das Konstat der Durchführung und ist in/);
    expect(konstatRueckfrage("X", 2).text).toMatch(/und sind in/);
  });
  it("une Schicht qui finit à 00:00 pile ne déborde pas ; 00:30 si", () => {
    expect(schichtUeberMonatsende({ date: "2026-10-31", von: "22:00", bis: "00:00" })).toBe(false);
    expect(schichtUeberMonatsende({ date: "2026-10-31", von: "22:00", bis: "00:30" })).toBe(true);
  });
  it("1re ligne de données sans PNr : gardée ; un vrai en-tête : sauté", () => {
    expect(pnrListeLesen("Probe, Hans\n12;Test, Erika").map((z) => z.name)).toContain("Probe, Hans");
    expect(pnrListeLesen("Name;PNr\n12;Test, Erika")).toHaveLength(1);
  });
});

describe("Z2 · ⑨ dépassement du contrat", () => {
  it("interrupteur AUS : comme avant, ⑨ se tait", () => {
    const sd = { mitarbeiter: [{ id: "m1", name: "Testa", vertrag: "vollzeit_168" }] };
    const z = lohnZeilenAus({ res: { rows: [{ maId: "m1", name: "Testa", netMin: 200 * 60 }] }, sd });
    expect(z[0].vertragStunden).toBe(0);
  });
  it("interrupteur AN : le volume du contrat vient du contrat réglé, et ⑨ parle", () => {
    schalter.an[PRUEF_VERTRAG_VOLUMEN_SCHALTER] = true;
    const sd = { mitarbeiter: [{ id: "m1", name: "Testa", vertrag: "vollzeit_168" }] };
    const z = lohnZeilenAus({ res: { rows: [{ maId: "m1", name: "Testa", netMin: 200 * 60 }] }, sd });
    expect(z[0].vertragStunden).toBeGreaterThan(0);
    expect(lohnAnomalien(z).map((a) => a.typ)).toContain("vertrag_ueberschritten");
  });
});

describe("Z3 · virgule allemande", () => {
  it("« 186,5 h bei 160 h Vertrag »", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", stunden: 186.5, vertragStunden: 160 }]);
    expect(a.find((x) => x.typ === "vertrag_ueberschritten").text).toMatch(/186,5 h bei 160 h Vertrag/);
  });
});

describe("Z5 · saisie hors bornes", () => {
  it("ne retire pas le réglage du même jour ; le vide retire", () => {
    let sd = wochenstundenSetzen({}, "m1", "2026-09-01", 38);
    expect(wochenstundenSetzen(sd, "m1", "2026-09-01", 200)).toBe(sd);
    expect(wochenstundenSetzen(sd, "m1", "2026-09-01", "abc")).toBe(sd);
    expect(wochenstundenEintraege(wochenstundenSetzen(sd, "m1", "2026-09-01", ""), "m1")).toHaveLength(0);
  });
});

describe("Z8 · codes en mots", () => {
  it("la cloche d'un réglage dit « Monatslohn », pas « monat »", async () => {
    const e = await azkEinstellungenRepository.setzen({ ziel: "m1", name: "Testa", ab: "2026-12", werte: { lohnArt: "monat" }, grund: "Test", akteur: "Büro" });
    expect(glocken.map((g) => g.text).join(" ")).toMatch(/Monatslohn/);
    glocken.length = 0;
    await azkEinstellungenRepository.zuruecknehmen({ id: e.id, grund: "falsch", akteur: "Büro" });
    expect(glocken.map((g) => g.text).join(" ")).toMatch(/Grundlohn: Monatslohn/);
  });
});

describe("Z8 · reprise d'un Monatsentscheid", () => {
  it("la cloche dit le mois et les mots, jamais « ab undefined » ni un code", async () => {
    const e = await azkEinstellungenRepository.entscheiden({ maId: "m1", name: "Testa", monat: "2026-10", werte: { abbau: "ausgleichen" }, grund: "Test", akteur: "Büro" });
    glocken.length = 0;
    await azkEinstellungenRepository.zuruecknehmen({ id: e.id, grund: "falsch", akteur: "Büro" });
    const t = glocken.map((g) => g.text).join(" | ");
    expect(t).not.toMatch(/undefined/);
    expect(t).toMatch(/2026-10/);
  });
});
