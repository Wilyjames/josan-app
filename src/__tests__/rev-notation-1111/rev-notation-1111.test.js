// ============================================================
//  REVUE 33 · notation (11.11.2026) — bancs de COMPORTEMENT des fautes
//  trouvées au second audit. Magasin en mémoire, monde inventé (m01, m02).
//   R1 · le mois d'un point de note est le mois de BERLIN, pas celui d'UTC ;
//   R2 · retirer un nommé d'une affaire reprend son malus : verrou du mois ;
//   R3 · un check-in qui ne vaut aucun point ne fabrique aucune proposition ;
//   R4 · la même réponse envoyée deux fois (double tap) n'écrit qu'une fois ;
//   R5 · modifier une affaire close ne la rouvre pas en silence.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const meldungen = new Map();
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async sendeAlle(l) { for (const m of l || []) meldungen.set(m.id, m); return l; },
    async zurueckziehen(id) { meldungen.delete(id); },
  },
}));

import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur, EVENTLOG_KEY } from "../../lib/verlauf.js";
import { notationRepository, NOTATION_KEY } from "../../modules/notation/repository.js";
import { bewertungMonat } from "../../modules/notation/logic.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  meldungen.clear();
  setDemo(true);
  setVerlaufAkteur({ name: "Prüferin", rolle: "master", drole: "master" });
});

const schliessen = (monat) => abschlussRepository.schliessen({ monat, akteur: "Chefin", rolle: "master" });
async function punkt(e) {
  const S = (await sGet(NOTATION_KEY, null)) || {};
  const neu = { notiz: "Bank", erstelltVon: "Bank", ...e };
  await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: [...(S.bewertungEreignisse || []), neu] });
  return neu;
}
const spuren = async (aktion) => ((await sGet(EVENTLOG_KEY, [])) || []).filter((x) => x && x.aktion === aktion);

describe("R1 · le mois d'un point de note est celui de Berlin", () => {
  it("1er septembre 00:30 à Berlin (31.08 22:30 UTC) appartient à septembre", () => {
    expect(bewertungMonat({ createdAt: "2026-08-31T22:30:00.000Z" })).toBe("2026-09");
    expect(bewertungMonat({ createdAt: "2026-01-31T23:30:00.000Z" })).toBe("2026-02");
    expect(bewertungMonat({ createdAt: "2026-08-15T10:00:00.000Z" })).toBe("2026-08");
    expect(bewertungMonat({ createdAt: "" })).toBe(null);
  });
  it("août clos : le point posé le 1er septembre à 00:30 (Berlin) se reprend", async () => {
    await punkt({ id: "p1", mitarbeiterId: "m01", quelle: "manuell", delta: -5,
      createdAt: "2026-08-31T22:30:00.000Z" });
    await schliessen("2026-08");
    const r = await notationRepository.bewertungLoeschen({ bewertungId: "p1",
      grund: "Fehlklick", akteur: "Prüferin", drole: "master" });
    expect(r.entfernt).toBe(1);
  });
  it("août clos : le point posé le 1er août à 00:30 (Berlin) reste verrouillé", async () => {
    await punkt({ id: "p2", mitarbeiterId: "m01", quelle: "manuell", delta: -5,
      createdAt: "2026-07-31T22:30:00.000Z" });
    await schliessen("2026-08");
    await expect(notationRepository.bewertungLoeschen({ bewertungId: "p2",
      grund: "Fehlklick", akteur: "Prüferin", drole: "master" })).rejects.toThrow(/abgeschlossen/);
    expect((await sGet(NOTATION_KEY, null)).bewertungEreignisse).toHaveLength(1);
  });
});

describe("R2 · retirer un nommé ne reprend pas son malus dans un mois clos", () => {
  it("refuse, et rien n'est écrit", async () => {
    await sSet(NOTATION_KEY, { bewertungEreignisse: [], stellungnahmen: [{
      id: "st1", baustelle: "Bst A", betreff: "Vorfall", status: "offen",
      verursacher: ["m01", "m02"], schuldfrage: { m01: { status: "verschuldet" } },
      createdAt: "2026-08-10T08:00:00.000Z" }] });
    await punkt({ id: "malus", mitarbeiterId: "m01", quelle: "stellungnahme", delta: -5,
      refTabelle: "stellungnahmen", refId: "st1", createdAt: "2026-08-12T08:00:00.000Z" });
    await schliessen("2026-08");
    await expect(notationRepository.stellungnahmeSpeichern({ id: "st1",
      baustelle: "Bst A", betreff: "Vorfall", verursacher: ["m02"] }))
      .rejects.toThrow("Monat 2026-08 ist abgeschlossen");
    const S = await sGet(NOTATION_KEY, null);
    expect(S.bewertungEreignisse.map((e) => e.id)).toEqual(["malus"]);
    expect(S.stellungnahmen[0].verursacher).toEqual(["m01", "m02"]);
  });
  it("mois ouvert : le retrait reprend le malus, comme avant", async () => {
    await sSet(NOTATION_KEY, { bewertungEreignisse: [], stellungnahmen: [{
      id: "st1", baustelle: "Bst A", betreff: "Vorfall", status: "offen",
      verursacher: ["m01", "m02"], createdAt: "2026-08-10T08:00:00.000Z" }] });
    await punkt({ id: "malus", mitarbeiterId: "m01", quelle: "stellungnahme", delta: -5,
      refTabelle: "stellungnahmen", refId: "st1", createdAt: "2026-08-12T08:00:00.000Z" });
    await notationRepository.stellungnahmeSpeichern({ id: "st1",
      baustelle: "Bst A", betreff: "Vorfall", verursacher: ["m02"] });
    expect((await sGet(NOTATION_KEY, null)).bewertungEreignisse).toHaveLength(0);
  });
});

describe("R3 · un check-in à zéro point ne demande aucune décision", () => {
  it("dans la tolérance (3 min) : ni proposition, ni cloche, ni trace", async () => {
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m01",
      minutenVerspaetung: 3, refId: "c1" });
    expect(v).toBe(null);
    const S = (await sGet(NOTATION_KEY, null)) || {};
    expect(S.notenVorschlaege || []).toHaveLength(0);
    expect([...meldungen.keys()].filter((k) => k.startsWith("notenvorschlag:"))).toHaveLength(0);
    expect(await spuren("notenvorschlag_erstellt")).toHaveLength(0);
  });
  it("source désactivée : 40 min de retard ne fabriquent rien à trancher", async () => {
    await notationRepository.regelnSpeichern({ aktiv: { puenktlichkeit: false } });
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m01",
      minutenVerspaetung: 40, refId: "c2" });
    expect(v).toBe(null);
    expect((await notationRepository.uebersicht()).notenVorschlaege).toHaveLength(0);
  });
  it("compte Mitarbeiter (projection SANS barème) : son 0 au standard part quand même — le serveur recalcule au barème maison", async () => {
    setVerlaufAkteur({ name: "MA Eins", rolle: "mitarbeiter", drole: "mitarbeiter" });
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m01",
      minutenVerspaetung: 4, refId: "c5" });
    expect(v && v.status).toBe("vorgeschlagen");
    expect((await sGet(NOTATION_KEY, null)).notenVorschlaege).toHaveLength(1);
  });
  it("un vrai retard propose toujours (−5), un pointage à l'heure aussi (+1)", async () => {
    expect((await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m01",
      minutenVerspaetung: 20, refId: "c3" })).delta).toBe(-5);
    expect((await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "m01",
      minutenVerspaetung: 0, refId: "c4" })).delta).toBe(1);
  });
});

describe("R4 · la même réponse envoyée deux fois n'écrit qu'une fois", () => {
  it("double tap : une seule trace, horodatage de la première saisie gardé", async () => {
    await sSet(NOTATION_KEY, { bewertungEreignisse: [], stellungnahmen: [{
      id: "st1", baustelle: "Bst A", betreff: "Vorfall", status: "offen",
      verursacher: ["m01", "m02"], createdAt: "2026-11-01T08:00:00.000Z" }] });
    const a = { id: "st1", mitarbeiterId: "m01", text: "Ich war im Stau.", wer: "m01" };
    const [r1, r2] = await Promise.all([notationRepository.stellungnahmeAntworten(a),
      notationRepository.stellungnahmeAntworten(a)]);
    expect(r2.antworten.m01.erfasstAm).toBe(r1.antworten.m01.erfasstAm);
    expect(await spuren("stellungnahme_beantwortet")).toHaveLength(1);
  });
  it("une réponse CHANGÉE s'écrit toujours", async () => {
    await sSet(NOTATION_KEY, { bewertungEreignisse: [], stellungnahmen: [{
      id: "st1", baustelle: "Bst A", betreff: "Vorfall", status: "offen",
      verursacher: ["m01", "m02"], createdAt: "2026-11-01T08:00:00.000Z" }] });
    await notationRepository.stellungnahmeAntworten({ id: "st1", mitarbeiterId: "m01", text: "A" });
    const r = await notationRepository.stellungnahmeAntworten({ id: "st1", mitarbeiterId: "m01", text: "B" });
    expect(r.antworten.m01.text).toBe("B");
    expect(await spuren("stellungnahme_beantwortet")).toHaveLength(2);
  });
});

describe("R5 · modifier une affaire close ne la rouvre pas", () => {
  it("sans statut passé, l'affaire « erledigt » reste « erledigt »", async () => {
    await sSet(NOTATION_KEY, { bewertungEreignisse: [], stellungnahmen: [{
      id: "st1", baustelle: "Bst A", betreff: "Vorfall", status: "erledigt",
      verursacher: ["m01"], createdAt: "2026-11-01T08:00:00.000Z" }] });
    const neu = await notationRepository.stellungnahmeSpeichern({ id: "st1",
      baustelle: "Bst A", betreff: "Vorfall (präzisiert)", verursacher: ["m01"] });
    expect(neu.status).toBe("erledigt");
  });
  it("une affaire neuve naît « offen »", async () => {
    const neu = await notationRepository.stellungnahmeSpeichern({
      baustelle: "Bst A", betreff: "Vorfall", verursacher: [] });
    expect(neu.status).toBe("offen");
  });
});
