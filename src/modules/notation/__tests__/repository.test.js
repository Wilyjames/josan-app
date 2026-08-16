// Tests du repository Notation (backend kv) : événements de note, ajout d'un
// Verursacher qui crée automatiquement un événement négatif (miroir trigger),
// check-in → ponctualité, cycle Stellungnahme, et cohérence du seed démo.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notationRepository, notationBackend, seedeDemoNotation } from "../repository.js";
import { zuverlaessigkeitWert, objektiveNote, notationFuerMa } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("backend", () => {
  it("démo → kv", () => { expect(notationBackend()).toBe("kv"); });
});

describe("bewertung", () => {
  it("ajoute un événement manuel", async () => {
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "m1", quelle: "manuell", delta: -10 });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(90);
  });
  it("refuse sans MA", async () => {
    await expect(notationRepository.bewertungHinzufuegen({ delta: -1 })).rejects.toThrow(/Mitarbeiter/);
  });
  it("check-in en retard → événement puenktlichkeit négatif", async () => {
    await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m1", minutenVerspaetung: 20, refId: "z1" });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(objektiveNote(bewertungEreignisse)).toBe(95); // -5
  });
  it("check-in pünktlich → +1", async () => {
    await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m1", minutenVerspaetung: 0 });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse[0].delta).toBe(1);
  });
});

// DÉCISION 08.08.2026 (Wilfrid) : « on doit manuellement trancher si c'est
// notre Mitarbeiter qui a eu tort et dans ce cas sa note diminue. » Ces
// trois cas encodaient l'ancienne règle — nommer quelqu'un le punissait.
// Le détail de la nouvelle règle est prouvé dans schuldfrage.test.js.
describe("stellungnahme : nommer quelqu'un ne le punit plus", () => {
  it("crée la Stellungnahme SANS toucher à la note", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "325 BÜP KL", betreff: "Verstoß", verursacher: ["m1"],
    });
    expect(s.status).toBe("offen");
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const n = notationFuerMa(bewertungEreignisse, "m1");
    expect(n.stellungnahmen).toBe(0);
    expect(n.gesamt).toBe(null);
  });
  it("la décision humaine — et elle seule — baisse la note", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({ baustelle: "B", betreff: "X", verursacher: ["m1"] });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "gf" });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(notationFuerMa(bewertungEreignisse, "m1").gesamt).toBe(95); // -5
  });
  it("éditer la Stellungnahme n'ajoute aucun malus", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({ baustelle: "B", betreff: "X", verursacher: ["m1"] });
    await notationRepository.stellungnahmeSpeichern({ id: s.id, baustelle: "B", betreff: "X", verursacher: ["m1", "m2"] });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse.filter((e) => e.quelle === "stellungnahme")).toHaveLength(0);
  });
  it("erledigen change le statut", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({ baustelle: "B", betreff: "X" });
    const u = await notationRepository.stellungnahmeStatus({ id: s.id, status: "erledigt" });
    expect(u.status).toBe("erledigt");
    expect(u.erledigtAm).toBeTruthy();
  });
});

describe("seed démo", () => {
  const MA = [
    { id: "daniel-hebinger", name: "Daniel" }, { id: "teddy-noumsi", name: "Teddy" },
    { id: "franck-nami", name: "Franck" }, { id: "mesut-akbas", name: "Mesut" },
  ];
  beforeEach(() => seedeDemoNotation(MA));
  it("pose une Stellungnahme ouverte avec Verursacher", async () => {
    const { stellungnahmen } = await notationRepository.uebersicht();
    expect(stellungnahmen.filter((s) => s.status === "offen")).toHaveLength(1);
    expect(stellungnahmen[0].verursacher).toContain("mesut-akbas");
  });
  it("le Verursacher a une note globale abaissée et une note objective", async () => {
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const n = notationFuerMa(bewertungEreignisse, "mesut-akbas");
    expect(n.objektiv).not.toBeNull();
    expect(n.gesamt).toBeLessThan(n.objektiv); // stellungnahme tire le global plus bas
  });
  it("Daniel (bonne quote) a une meilleure note objective que Mesut", async () => {
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const d = notationFuerMa(bewertungEreignisse, "daniel-hebinger");
    const m = notationFuerMa(bewertungEreignisse, "mesut-akbas");
    expect(d.objektiv).toBeGreaterThan(m.objektiv);
  });
});
