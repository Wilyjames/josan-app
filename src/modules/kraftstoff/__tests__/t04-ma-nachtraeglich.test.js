// ============================================================
//  T04 (12.11.2026, M1.ba-12) — Kraftstoff côté MA : Notfall-Tankung, corriger / retirer, « Beleg verloren ».
//  Concept coord/bus-1111 travail/concepts/T04.md. Magasin en mémoire (démo), vrai kraftstoffRepository.
//  ① AUS (défaut) : aucun geste neuf n'écrit — l'app d'aujourd'hui.
//  ② urgence sans motif (ni ticket, ni montant, ni litres) refusée ; complète : « Nachträgliche Tankung — zu prüfen ».
//  ③ corriger / retirer : tant que non traitée ; traitée par le bureau (annehmen, ablehnen) : refusé.
//  ④ la règle bureau du Belegverlust est inchangée : la déclaration du MA n'enregistre rien.
//  Le côté SERVEUR (une demande traitée ne se retire pas, même écran contourné) :
//  src/__tests__/t04-1112/t04-ma-nachtraeglich-pglite.test.js. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { belegFehlt } from "../logic.js";
import { berlinTag } from "../../../lib/dates.js";
import { notfallEinreichen, notfallFehler, offenFuerMa, maNachtraeglichRepository as R, AUS_TEXT, NOTFALL_TITEL,
  nachtraeglichAn } from "../maNachtraeglich.js";

const MA = "ma-t04-probe";
const EIN = { "kraftstoff:ma_nachtraeglich": "ein" };
const NOTFALL = { maId: MA, name: "Probe Tester", betrag: "41,30", liter: "23,4", grund: "Tankstelle am Treffpunkt zu, Reserve",
  dateiIds: ["t04-datei-1"], getanktAm: "2026-11-12", clientRequestId: "ks-notfall:t04-1" };

const anfragenIm = () => (((MEM[FUELREQ_KEY]) || {}).anfragen) || [];
async function eingereicht() {
  return kraftstoffRepository.einreichen({ maId: MA, name: "Probe Tester", schichtId: null, besonderheit: true,
    besonderheitGrund: "T04 Materialabholung", betragVorschlag: 20 });
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); vi.restoreAllMocks(); });

describe("T04 ① AUS (défaut) : l'app d'aujourd'hui", () => {
  it("l'interrupteur ne vaut que « ein »", () => {
    expect(nachtraeglichAn({})).toBe(false);
    expect(nachtraeglichAn({ "kraftstoff:ma_nachtraeglich": "an" })).toBe(false);
    expect(nachtraeglichAn(EIN)).toBe(true);
  });
  it("chaque geste refuse avant d'écrire", async () => {
    const a = await eingereicht();
    const vorher = JSON.stringify(MEM[FUELREQ_KEY]);
    const aus = { "kraftstoff:ma_nachtraeglich": "aus" };
    await expect(notfallEinreichen(NOTFALL, { karte: aus })).rejects.toThrow(AUS_TEXT);
    await expect(R.anfrageKorrigieren({ anfrageId: a.id, maId: MA, betragVorschlag: 5, karte: aus })).rejects.toThrow(AUS_TEXT);
    await expect(R.anfrageZurueckziehen({ anfrageId: a.id, maId: MA, karte: aus })).rejects.toThrow(AUS_TEXT);
    await expect(R.belegVerlustMelden({ anfrageId: a.id, maId: MA, grund: "weg", karte: aus })).rejects.toThrow(AUS_TEXT);
    expect(JSON.stringify(MEM[FUELREQ_KEY])).toBe(vorher);
  });
});

describe("T04 ② Notfall-Tankung : ticket, montant, litres et motif obligatoires", () => {
  it("urgence sans motif refusée — rien n'est déposé", async () => {
    const einreichen = vi.fn();
    await expect(notfallEinreichen({ ...NOTFALL, grund: "   " }, { karte: EIN, einreichen })).rejects.toThrow("Grund der Notfall-Tankung ist Pflicht");
    await expect(notfallEinreichen({ ...NOTFALL, grund: "" }, { karte: EIN })).rejects.toThrow(/Grund/);
    expect(einreichen).not.toHaveBeenCalled();
    expect(anfragenIm()).toEqual([]);
  });
  it("sans ticket, sans montant, sans litres : refus nommé", () => {
    expect(notfallFehler({ ...NOTFALL, dateiIds: [] })).toMatch(/Tankbelegs anhängen/);
    expect(notfallFehler({ ...NOTFALL, betrag: "0" })).toMatch(/Betrag/);
    expect(notfallFehler({ ...NOTFALL, liter: "" })).toMatch(/Liter/);
    expect(notfallFehler(NOTFALL)).toBe("");
  });
  it("complète : une demande « eingereicht » qui arrive au Tank-Manager comme nachträglich, zu prüfen", async () => {
    const sende = vi.spyOn(notificationsRepository, "sende").mockResolvedValue(null);
    const a = await notfallEinreichen(NOTFALL, { karte: EIN });
    expect(a.status).toBe("eingereicht");
    expect(a.nachtraeglich).toMatchObject({ betrag: 41.3, liter: 23.4, grund: NOTFALL.grund, dateiIds: ["t04-datei-1"] });
    expect(a.betragVorschlag).toBe(41.3);
    expect(a.dateiIds, "le ticket est la pièce de la demande : le Leitstand l'exige ouvert avant la décision").toEqual(["t04-datei-1"]);
    expect(a.betragFreigegeben).toBeNull();
    const glocke = sende.mock.calls.map((c) => c[0]).find((n) => n.an === "dispo:kraftstoff");
    expect(glocke && glocke.titel).toBe(NOTFALL_TITEL);
    const L = await kraftstoffRepository.leitstand();
    expect(L.anfragen.find((x) => x.id === a.id).nachtraeglich.betrag).toBe(41.3);
    // rejouée (même clef) : la même demande, pas une seconde
    await notfallEinreichen(NOTFALL, { karte: EIN });
    expect(anfragenIm().filter((x) => x.nachtraeglich)).toHaveLength(1);
  });
});

describe("T04 ③ corriger ou retirer, tant que la demande n'est pas traitée", () => {
  it("non traitée : corrigée puis retirée (archivée, jamais effacée)", async () => {
    const a = await eingereicht();
    const k = await R.anfrageKorrigieren({ anfrageId: a.id, maId: MA, betragVorschlag: "18,5", grund: "kürzer", karte: EIN });
    expect(k.betragVorschlag).toBe(18.5);
    const z = await R.anfrageZurueckziehen({ anfrageId: a.id, maId: MA, grund: "doch Fahrgemeinschaft", karte: EIN });
    expect(z.status).toBe("abgelehnt");
    expect(z.zurueckgezogen.grund).toBe("doch Fahrgemeinschaft");
    expect(z.ablehnungsgrund == null || z.ablehnungsgrund === "").toBe(true);
    expect(anfragenIm().map((x) => x.id)).toContain(a.id);
    await expect(R.anfrageZurueckziehen({ anfrageId: a.id, maId: MA, karte: EIN })).rejects.toThrow(/bereits bearbeitet/);
  });
  it("une demande d'un autre n'est ni corrigée ni retirée", async () => {
    const a = await eingereicht();
    await expect(R.anfrageZurueckziehen({ anfrageId: a.id, maId: "ma-autre", karte: EIN })).rejects.toThrow(/nicht gefunden/);
  });
  it("traitée par le bureau (angenommen, puis abgelehnt) : retrait et correction refusés", async () => {
    const a = await eingereicht();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 20, notiz: "ok", bearbeiter: "Kraftstoff-Manager" });
    await expect(R.anfrageZurueckziehen({ anfrageId: a.id, maId: MA, karte: EIN })).rejects.toThrow(/bereits bearbeitet/);
    await expect(R.anfrageKorrigieren({ anfrageId: a.id, maId: MA, betragVorschlag: 1, karte: EIN })).rejects.toThrow(/bereits bearbeitet/);
    const b = await eingereicht();
    await kraftstoffRepository.ablehnen({ anfrageId: b.id, grund: "Fahrgemeinschaft", bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" });
    expect(offenFuerMa(anfragenIm().find((x) => x.id === b.id))).toBe(false);
    await expect(R.anfrageZurueckziehen({ anfrageId: b.id, maId: MA, karte: EIN })).rejects.toThrow(/bereits bearbeitet/);
  });
});

describe("T04 ④ « Beleg verloren » : le MA déclare, le Tank-Manager décide — la règle bureau est inchangée", () => {
  async function ausgezahlt() {
    const a = await eingereicht();
    const r = await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 20, notiz: "ok", bearbeiter: "Kraftstoff-Manager" });
    return { anfrageId: a.id, transaktionId: r.transaktionId };
  }
  const ansicht = async (id) => (await kraftstoffRepository.uebersicht(MA)).anfragen.find((x) => x.id === id);

  it("la déclaration du MA n'enregistre aucun Belegverlust : la chasse au Beleg continue", async () => {
    const { anfrageId } = await ausgezahlt();
    await expect(R.belegVerlustMelden({ anfrageId, maId: MA, grund: " ", karte: EIN })).rejects.toThrow(/Grund ist Pflicht/);
    await R.belegVerlustMelden({ anfrageId, maId: MA, grund: "Ticket im Regen verloren", karte: EIN });
    const a = await ansicht(anfrageId);
    expect(a.belegVerlustGemeldet.grund).toBe("Ticket im Regen verloren");
    expect(a.belegVerlust).toBeFalsy();
    expect(belegFehlt(a)).toBe(true);
    expect((MEM[FUELREQ_KEY].belegverluste || [])).toEqual([]);
    await expect(R.belegVerlustMelden({ anfrageId, maId: MA, grund: "zweimal", karte: EIN })).rejects.toThrow(/fehlt kein Beleg/);
  });

  it("le Tank-Manager seul l'enregistre, une fois par mois et par personne — comme aujourd'hui", async () => {
    const eins = await ausgezahlt();
    await R.belegVerlustMelden({ anfrageId: eins.anfrageId, maId: MA, grund: "verloren", karte: EIN });
    await expect(kraftstoffRepository.belegverlustErfassen({ transaktionId: eins.transaktionId, grund: "verloren" }, "Probe Tester", "mitarbeiter"))
      .rejects.toThrow(/NUR der Kraftstoff-Manager/);
    const e = await kraftstoffRepository.belegverlustErfassen({ transaktionId: eins.transaktionId, grund: "verloren" }, "Kraftstoff-Manager", "kraftstoff");
    expect(e.monat).toBe(berlinTag(new Date()).slice(0, 7));
    expect((await ansicht(eins.anfrageId)).belegVerlust).toBe(true);
    const zwei = await ausgezahlt();
    await expect(kraftstoffRepository.belegverlustErfassen({ transaktionId: zwei.transaktionId, grund: "auch" }, "Kraftstoff-Manager", "kraftstoff"))
      .rejects.toThrow(/Grenze 1\/Monat/);
  });
});
