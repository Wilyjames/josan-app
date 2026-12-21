// ============================================================
//  T42 · MOIS CLOS · rueck:sperre_alle_schichten (AUS par défaut). DONNÉES INVENTÉES.
//  Geste : un retour (téléphone) saisi pour une Schicht d'un mois depuis CLOS, à laquelle le Mitarbeiter a
//  répondu ensuite lui-même dans l'app (avant la Schicht). À la validation, la Schicht est sautée (LWW : la réponse de l'app est plus
//  récente) : `angewendet` est vide, donc la garde du mois clos (A2-gestes-03) ne voyait rien.
//  AUS : comme aujourd'hui, le retour passe « validiert » dans le mois clos.
//  EIN : la garde lit toutes les Schichten couvertes : refus « Monat abgeschlossen », le retour reste « offen ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { rueckRepository, RUECK_KEY } from "../repository.js";
import { sKey } from "../logic.js";
import { neueRueckmeldung } from "../rueck.js";
import * as befehle from "../befehle.js";
import { sperreAlleSchichtenSetzen } from "../sperreAlleSchichtenSchalter.js";
import { welt, MA_A } from "../../lohn/__tests__/e2b-welt.js";

const dienstag = (w) => weekEinsaetze(w).find((e) => e.name === MA_A.name && e.tag === 1);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { sperreAlleSchichtenSetzen(null); vi.useRealTimers(); setBestaetigungsTor(null); setDurchfuehrung({}); setVerlaufAkteur(null); });

async function szene() {
  const data = welt(); const w = data.weeks[0]; const e = dienstag(w);
  // 1. le retour téléphonique est reçu le 27.09, avant la Schicht du mardi (empfangen_am)
  vi.setSystemTime(new Date("2026-09-27T08:00:00.000Z"));
  setVerlaufAkteur({ name: "EL", drole: "einsatzleiter" });
  const r = neueRueckmeldung({ tag: w.tag, name: e.name, umfang: "schicht", schichtKey: sKey(e),
    antwort: "bestaetigt", grund: "telefonisch bestätigt", quelle: "telefon", erfasstVon: "EL" });
  const { ergebnis } = await befehle.rueckmeldungErfassen({ week: w, drole: "einsatzleiter", rueckmeldung: r });
  // 2. le Mitarbeiter répond lui-même dans l'app le 28.09, encore avant la Schicht : plus récent que le retour
  vi.setSystemTime(new Date("2026-09-28T06:00:00.000Z"));
  setVerlaufAkteur({ name: MA_A.name, drole: "mitarbeiter" });
  await befehle.schichtBestaetigen({ week: w, einsatz: e, name: e.name, status: "abgelehnt", grund: "Arzt" });
  // 3. septembre est clos ; l'Einsatzleitung valide le 05.10
  vi.setSystemTime(new Date("2026-10-05T09:00:00.000Z"));
  setVerlaufAkteur({ name: "EL", drole: "einsatzleiter" });
  MEM["state:monatsabschluss"] = { "2026-09": { status: "geschlossen" } };
  return { w, id: ergebnis.id };
}
const stVon = async (id) => ((await sGet(RUECK_KEY, [])) || []).find((x) => x.id === id)?.st;

describe("AUS (la prod d'aujourd'hui)", () => {
  beforeEach(() => sperreAlleSchichtenSetzen(false));
  it("la Schicht sautée ne déclenche pas la garde : le retour passe « validiert » dans le mois clos", async () => {
    const { w, id } = await szene();
    const res = await rueckRepository.validieren({ id, week: w, entschiedenVon: "EL" });
    expect(res && res.angewendet).toEqual([]);
    expect(res.uebersprungen.length).toBe(1);
    expect(await stVon(id)).toBe("validiert");
  });
});

describe("EIN (rueck:sperre_alle_schichten)", () => {
  beforeEach(() => sperreAlleSchichtenSetzen(true));
  it("une Schicht couverte dans un mois clos suffit : refus, le retour reste « offen »", async () => {
    const { w, id } = await szene();
    await expect(rueckRepository.validieren({ id, week: w, entschiedenVon: "EL" })).rejects.toThrow(/Monat abgeschlossen/);
    expect(await stVon(id)).toBe("offen");
  });
  it("mois ouvert : rien ne change, le retour passe « validiert »", async () => {
    const { w, id } = await szene();
    MEM["state:monatsabschluss"] = {};
    const res = await rueckRepository.validieren({ id, week: w, entschiedenVon: "EL" });
    expect(res.uebersprungen.length).toBe(1);
    expect(await stVon(id)).toBe("validiert");
  });
});
