// ============================================================
//  HF7 (17.11.2026) — LA NOTFALL-TANKUNG EST REFUSÉE À LA PORTE DÈS QUE LE MOTIF EST OBLIGATOIRE.
//
//  Ordre du propriétaire : « corriger la Notfalltankung ».
//
//  LA CAUSE. Deux lots du même jour (12.11) qui ne se sont jamais croisés :
//   · T04 (maNachtraeglich.js, notfallEinreichen) dépose la Notfall-Tankung comme une demande
//     hors planning (`besonderheit`, sans Schicht) — SANS `motiv` ; son écran n'a pas de liste de motifs ;
//   · gs0-d1 (motivPflicht.js, appelé par kraftstoffRepository.einreichen ; même règle au serveur,
//     trg_15u_kraftstoff_motiv_pflicht) refuse, sous read_from["kraftstoff:motiv_pflicht"] = "ein",
//     toute demande NEUVE hors planning sans `motiv`.
//  Les deux clés allumées : le Mitarbeiter joint son ticket, écrit montant, litres et motif, envoie —
//  et reçoit « bitte einen Grund aus der Liste wählen », une liste que son formulaire ne montre pas.
//  Aucune Notfall-Tankung ne peut être déposée.
//
//  LA CORRECTION. Sous motiv_pflicht EIN, la Notfall-Tankung porte le motif de la liste fermée qui lui
//  revient : « sonstiges », dont le mot obligatoire est déjà là (`besonderheitGrund` = « Notfall-Tankung: … »).
//  Sous motiv_pflicht AUS : la demande écrite est, champ pour champ, celle d'hier.
//  Vrai kraftstoffRepository, magasin en mémoire. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { FUELREQ_KEY } = await import("../../modules/kraftstoff/repository.js");
const { notfallEinreichen, NOTFALL_TITEL } = await import("../../modules/kraftstoff/maNachtraeglich.js");
const { MOTIV_PFLICHT_TEXT } = await import("../../modules/kraftstoff/motivPflicht.js");
const { motivFehler } = await import("../../modules/kraftstoff/verbrauchSchaetzung.js");

const NOTFALL = { maId: "ma-hf7", name: "Anna Beispiel", betrag: "41,30", liter: "23,4",
  grund: "Tankstelle am Treffpunkt geschlossen, Reserve leer", dateiIds: ["hf7-datei-1"], getanktAm: "2026-11-17",
  clientRequestId: "ks-notfall:hf7-1" };
const karte = (motivPflicht) => _readFromFuerBank({ "kraftstoff:ma_nachtraeglich": "ein", ...(motivPflicht ? { "kraftstoff:motiv_pflicht": "ein" } : {}) });
const anfragen = async () => (((await S.sGet(FUELREQ_KEY, {})) || {}).anfragen) || [];
const versuch = async (e) => { try { return { a: await notfallEinreichen(e) }; } catch (x) { return { fehler: x.message }; } };

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Anna Beispiel", drole: "mitarbeiter" });
});
afterAll(() => _readFromFuerBank(null));

describe("HF7 · les deux clés allumées : la Notfall-Tankung se dépose", () => {
  it("elle n'est plus refusée « ohne Grund » — le fait qui bloquait le Mitarbeiter", async () => {
    karte(true);
    const r = await versuch(NOTFALL);
    expect(r.fehler, "le refus de la porte").toBeUndefined();
    expect(r.fehler).not.toBe(MOTIV_PFLICHT_TEXT);
    expect((await anfragen()).length).toBe(1);
  });
  it("la demande déposée est bien la Notfall-Tankung : eingereicht, montant, litres, ticket, motif libre", async () => {
    karte(true);
    await versuch(NOTFALL);
    const [a] = await anfragen();
    expect(a.status).toBe("eingereicht");
    expect(a.besonderheit).toBe(true);
    expect(a.schichtId).toBeNull();
    expect(a.betragVorschlag).toBe(41.3);
    expect(a.nachtraeglich).toMatchObject({ betrag: 41.3, liter: 23.4, grund: NOTFALL.grund, dateiIds: ["hf7-datei-1"], getanktAm: "2026-11-17" });
    expect(a.dateiIds).toEqual(["hf7-datei-1"]);
    expect(NOTFALL_TITEL).toBe("Nachträgliche Tankung — zu prüfen");
  });
  it("elle porte un motif de la liste fermée, avec son mot — la règle du serveur est satisfaite aussi", async () => {
    karte(true);
    await versuch(NOTFALL);
    const [a] = await anfragen();
    expect(a.motiv).toBe("sonstiges");
    expect(a.besonderheitGrund).toBe("Notfall-Tankung: " + NOTFALL.grund);
    expect(motivFehler(a)).toBeNull();
  });
  it("une Notfall-Tankung incomplète reste refusée, avec son mot à elle (pas celui du motif)", async () => {
    karte(true);
    expect((await versuch({ ...NOTFALL, dateiIds: [] })).fehler).toMatch(/Tankbelegs anhängen/);
    expect((await versuch({ ...NOTFALL, grund: " " })).fehler).toBe("Grund der Notfall-Tankung ist Pflicht");
    expect(await anfragen()).toEqual([]);
  });
  it("le rejeu du même envoi (hors ligne) ne dépose pas deux fois", async () => {
    karte(true);
    await versuch(NOTFALL); await versuch(NOTFALL);
    expect((await anfragen()).length).toBe(1);
  });
});

describe("HF7 · ce qui ne change pas", () => {
  it("motiv_pflicht AUS : la demande écrite n'a pas de champ `motiv` — celle d'hier, champ pour champ", async () => {
    karte(false);
    const r = await versuch(NOTFALL);
    expect(r.fehler).toBeUndefined();
    const [a] = await anfragen();
    expect("motiv" in a).toBe(false);
    expect(a.besonderheitGrund).toBe("Notfall-Tankung: " + NOTFALL.grund);
  });
  it("une demande hors planning ORDINAIRE sans motif reste refusée sous motiv_pflicht EIN (gs0-d1 intact)", async () => {
    karte(true);
    const { kraftstoffRepository } = await import("../../modules/kraftstoff/repository.js");
    await expect(kraftstoffRepository.einreichen({ maId: "ma-hf7", name: "Anna Beispiel", besonderheit: true,
      besonderheitGrund: "Fahrt", schichtId: null, startAdresse: "A", zielAdresse: "B" })).rejects.toThrow(MOTIV_PFLICHT_TEXT);
  });
});
