// ============================================================
//  r29c-02 (11.11.2026) — EIN FAKT, EINE GLOCKE : ABSAGE ↔ RÜCKHOLUNG.
//  Gemessen : Schulung gelöscht (« Schulung abgesagt »), aus dem Papierkorb
//  geholt (« Schulung wieder angesetzt ») — die Absage blieb daneben stehen.
//  Wieder gelöscht mit demselben Grund : die zweite Absage ist dieselbe
//  Meldung (gleiche id, gleicher Text) und wurde als Wiederholung
//  verschluckt ; in der Glocke stand weiter « wieder angesetzt ». Der Mann
//  liest, die Schulung finde statt. Gleiche Familie wie AUD-D03-G1-004.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const MA = "ma-r29c-2";
const avis = async (typ) => (await notificationsRepository.list({ art: "ma", id: MA })).filter((n) => n && n.typ === typ);
const neu = (over = {}) => verwaltungRepository.schulungSpeichern({ mitarbeiterId: MA, thema: "Muster-Unterweisung", von: "2026-11-23", bis: "2026-11-24", kosten: 0, ...over });
const weg = (id) => verwaltungRepository.schulungLoeschen(id, { grund: "Raum fällt aus", akteur: "Verwaltung Muster" });
const her = (id) => verwaltungRepository.schulungWiederherstellen({ id, grund: "Raum wieder frei", akteur: "Verwaltung Muster", drole: "verwaltung" });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ id: MA, name: "Ana Muster", sprache: "de" }] };
});

describe("r29c-02 · Absage und Rückholung stehen nie nebeneinander", () => {
  it("Rückholung : « Schulung abgesagt » geht, « wieder angesetzt » steht", async () => {
    const s = await neu();
    await weg(s.id);
    expect(await avis("schulung_abgesagt")).toHaveLength(1);
    await her(s.id);
    expect(await avis("schulung_wieder_angesetzt")).toHaveLength(1);
    expect(await avis("schulung_abgesagt")).toHaveLength(0);
  });
  it("zweite Absage mit demselben Grund kommt an, « wieder angesetzt » geht", async () => {
    const s = await neu();
    await weg(s.id); await her(s.id); await weg(s.id);
    expect(await avis("schulung_abgesagt")).toHaveLength(1);
    expect(await avis("schulung_wieder_angesetzt")).toHaveLength(0);
  });
  it("Gruppenschulung : dasselbe für « alle »", async () => {
    const s = await neu({ mitarbeiterId: "" });
    await weg(s.id); await her(s.id);
    expect(await avis("schulung_abgesagt")).toHaveLength(0);
    await weg(s.id);
    expect(await avis("schulung_wieder_angesetzt")).toHaveLength(0);
    expect((await avis("schulung_abgesagt")).length).toBeGreaterThan(0);
  });
  it("eine ANDERE Schulung behält ihre Absage", async () => {
    const a = await neu(); const b = await neu({ thema: "Muster-Zweitkurs" });
    await weg(a.id); await weg(b.id); await her(a.id);
    const rest = await avis("schulung_abgesagt");
    expect(rest).toHaveLength(1);
    expect(rest[0].id).toBe("schulung-abgesagt:" + b.id);
  });
});
