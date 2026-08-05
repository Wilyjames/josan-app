// Tests du repository Antraege (sonstige) : dépôt/traitement des Tausch/
// Vorschuss, check-in horodaté serveur (jamais antidaté) qui alimente la
// Pünktlichkeit de la note (module notation), et cohérence du seed démo.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { sonstigeAntraegeRepository, sonstigeBackend, seedeDemoSonstigeAntraege } from "../repository.js";
import { notationRepository } from "../../notation/repository.js";
import { antraegeFuer } from "../logic.js";
import { objektiveNote } from "../../notation/logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("backend", () => {
  it("démo → kv", () => { expect(sonstigeBackend()).toBe("kv"); });
});

describe("Anträge — dépôt & traitement", () => {
  it("MA dépose un Vorschuss (beantragt)", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({ mitarbeiterId: "m1", typ: "vorschuss", betrag: 300 });
    expect(a.status).toBe("beantragt");
    expect(a.betrag).toBe(300);
  });
  it("refuse un Vorschuss sans Betrag", async () => {
    await expect(sonstigeAntraegeRepository.antragStellen({ mitarbeiterId: "m1", typ: "vorschuss" })).rejects.toThrow(/Betrag/);
  });
  it("Dispo genehmigt avec Notiz", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({ mitarbeiterId: "m1", typ: "tausch", grund: "Termin" });
    const u = await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "OK mit Bertan", bearbeitetVon: "einsatzleiter" });
    expect(u.status).toBe("genehmigt");
    expect(u.bearbeitungNotiz).toBe("OK mit Bertan");
    expect(u.bearbeitetVon).toBe("einsatzleiter");
  });
});

describe("Check-in → Pünktlichkeit (note)", () => {
  it("horodate côté serveur (ignore un antidatage) et écrit un événement de note", async () => {
    const start = new Date(Date.now() - 30 * 60000).toISOString(); // Schicht a commencé il y a 30 min
    const c = await sonstigeAntraegeRepository.checkinBuchen({ zuweisungRef: "z1", mitarbeiterId: "m1", startIso: start, baustelle: "BÜP" });
    expect(c.stufe).toBe("spaet");
    expect(new Date(c.am).getTime()).toBeGreaterThan(Date.now() - 60000); // am = maintenant
    // La note objective de m1 a baissé (puenktlichkeit -5).
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const evt = bewertungEreignisse.filter((e) => e.mitarbeiterId === "m1" && e.quelle === "puenktlichkeit");
    expect(evt).toHaveLength(1);
    expect(objektiveNote(bewertungEreignisse.filter((e) => e.mitarbeiterId === "m1"))).toBe(95);
  });
  it("check-in pünktlich → +1 sur la note", async () => {
    const start = new Date(Date.now() + 5 * 60000).toISOString(); // je pointe 5 min avant
    await sonstigeAntraegeRepository.checkinBuchen({ zuweisungRef: "z2", mitarbeiterId: "m2", startIso: start });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse.find((e) => e.mitarbeiterId === "m2").delta).toBe(1);
  });
});

describe("seed démo", () => {
  const MA = [
    { id: "daniel-hebinger", name: "Daniel" }, { id: "teddy-noumsi", name: "Teddy" },
    { id: "franck-nami", name: "Franck" }, { id: "mesut-akbas", name: "Mesut" }, { id: "bertan-bogazkaya", name: "Bertan" },
  ];
  beforeEach(() => seedeDemoSonstigeAntraege(MA));
  it("contient 1 Tausch + 1 Vorschuss, tous beantragt — visibles des Abteilungen (n°96)", async () => {
    const { antraege } = await sonstigeAntraegeRepository.uebersicht();
    expect(antraege).toHaveLength(2);
    // n°96 : Verwaltung/EL/Lohn VOIENT tout ; la décision (GF/TL) est à part.
    expect(antraegeFuer(antraege, "einsatzleiter").filter((a) => a.status === "beantragt")).toHaveLength(2);
    expect(antraegeFuer(antraege, "lohn").filter((a) => a.status === "beantragt")).toHaveLength(2);
  });
  it("contient des check-ins (pünktlich + verspätet)", async () => {
    const { checkins } = await sonstigeAntraegeRepository.uebersicht();
    expect(checkins.length).toBeGreaterThanOrEqual(2);
    expect(checkins.some((c) => c.stufe === "spaet")).toBe(true);
  });
});

// ============================================================
//  Bloc 2 (mission 48) : création / validation / refus / suppression
//  d'un Antrag — tracés dans le Verlauf central.
// ============================================================
describe("Bloc 2 — les Anträge écrivent le Verlauf central", () => {
  it("création → décision → suppression : trois traces, ancien→nouveau exacts", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Franck Nami", typ: "vorschuss", betrag: 200,
      grund: "Vorschuss nächster Lohn" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", notiz: "OK", bearbeitetVon: "Verwaltung Anna" });
    await sonstigeAntraegeRepository.antragLoeschen(a.id);
    const v = await verlaufListe("antraege");
    const stellen = v.find((x) => x.aktion === "antrag_gestellt");
    const decide = v.find((x) => x.aktion === "antrag_genehmigt");
    const weg = v.find((x) => x.aktion === "antrag_geloescht");
    expect(stellen, "① création tracée").toBeTruthy();
    expect(stellen.akteur).toBe("Franck Nami");
    expect(stellen.rolle).toBe("mitarbeiter");
    expect(decide, "② décision tracée").toBeTruthy();
    expect(decide.akteur).toBe("Verwaltung Anna");
    expect([decide.vorher, decide.nachher]).toEqual(["beantragt", "genehmigt"]);
    expect(decide.grund, "avec la Begründung").toBe("OK");
    expect(weg, "③ suppression tracée — l'historique survit à l'Antrag").toBeTruthy();
    expect([weg.vorher, weg.nachher]).toEqual(["genehmigt", "geloescht"]);
  });
});
