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
  // ============================================================
  //  05.09.2026 — DÉCISION n°20 DE PROPRIETAIRE (S65), ≠ recommandation :
  //  « le retard mesuré au check-in devient une PROPOSITION d'événement, la
  //  note ne bouge qu'après un OK humain, comme la Schuldfrage ».
  //  Ces deux clauses épinglaient l'écriture directe. Elles ne se désarment
  //  pas : elles mesurent maintenant les DEUX temps — rien avant la
  //  décision, exactement le même delta après.
  // ============================================================
  it("check-in en retard → PROPOSITION, puis événement puenktlichkeit négatif", async () => {
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m1", minutenVerspaetung: 20, refId: "z1" });
    const avant = await notationRepository.uebersicht();
    expect(v.status, "constaté, pas décidé").toBe("vorgeschlagen");
    expect(v.delta).toBe(-5);
    expect(avant.bewertungEreignisse, "la note n'a pas bougé d'un point").toHaveLength(0);
    expect(avant.notenVorschlaege).toHaveLength(1);
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "20 Min. ohne Meldung", wer: "gf" });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(zuverlaessigkeitWert(bewertungEreignisse)).toBe(95); // -5
    // Décision 20 : la ponctualité a quitté AUTO_QUELLEN — un point qu'un
    // homme a dû accepter n'entre plus dans la note OBJECTIVE.
    expect(objektiveNote(bewertungEreignisse)).toBe(100);
  });
  it("check-in pünktlich → +1, décidé lui aussi", async () => {
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m1", minutenVerspaetung: 0 });
    expect(v.delta).toBe(1);
    expect((await notationRepository.uebersicht()).bewertungEreignisse).toHaveLength(0);
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "pünktlich", wer: "gf" });
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse[0].delta).toBe(1);
  });
});

// DÉCISION 08.08.2026 (Proprietaire) : « on doit manuellement trancher si c'est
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
    { id: "enno-sandmark", name: "Dorian" }, { id: "linus-tannreich", name: "Timon" },
    { id: "arvid-brachfeld", name: "Fabian" }, { id: "sverre-morgental", name: "Milan" },
  ];
  beforeEach(() => seedeDemoNotation(MA));
  it("pose une Stellungnahme ouverte avec Verursacher", async () => {
    const { stellungnahmen } = await notationRepository.uebersicht();
    expect(stellungnahmen.filter((s) => s.status === "offen")).toHaveLength(1);
    expect(stellungnahmen[0].verursacher).toContain("sverre-morgental");
  });
  it("le Verursacher a une note globale abaissée et une note objective", async () => {
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const n = notationFuerMa(bewertungEreignisse, "sverre-morgental");
    expect(n.objektiv).not.toBeNull();
    expect(n.gesamt).toBeLessThan(n.objektiv); // stellungnahme tire le global plus bas
  });
  it("Dorian (bonne quote) a une meilleure note objective que Milan", async () => {
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    const d = notationFuerMa(bewertungEreignisse, "enno-sandmark");
    const m = notationFuerMa(bewertungEreignisse, "sverre-morgental");
    expect(d.objektiv).toBeGreaterThan(m.objektiv);
  });
});
