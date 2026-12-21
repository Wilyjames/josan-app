// ============================================================
//  AUDIT Fuhrpark/Material/Kraftstoff (08.12.2026) — B1, B2, B3, G1 (Fuhrpark).
//  Magasin en mémoire (DEMO), portes réelles ; seuls les interrupteurs et
//  l'état « mois clos » sont simulés. Rouge sur c7856fce90, vert après.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));

import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { heuteIso } from "../../lib/dates.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { fuhrparkAbzugTuer, _fpAbzugGlockenRuhe } from "../../modules/fuhrpark/abzugTuer.js";
import * as bussgeld from "../../modules/fuhrpark/bussgeld.js";
import { fuhrparkAbzugRepository } from "../../modules/lohn/fuhrparkAbzug.js";

const { BUSSGELD_ABZUG_SCHALTER, abzugArtFuerEreignis, abzugVorschlagFehler } = bussgeld;
const FZ = { id: "fz-1", kennzeichen: "SP-JO 1", typ: "auto", status: "aktiv" };
const A = { id: "ma-a", name: "Fahrer A" };
const MONAT = String(heuteIso()).slice(0, 7);
const TAG = heuteIso();
let zu = new Set();

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  karte[BUSSGELD_ABZUG_SCHALTER] = "an";
  zu = new Set();
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => zu.has(String(m).slice(0, 7)));
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Büro", rolle: "Fuhrpark" });
  await sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [], kfzKosten: [], versicherungen: [], einstellungen: {} });
});
afterEach(() => { vi.restoreAllMocks(); });

async function vorgeschlagen() {
  const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: TAG, uhrzeit: "10:00",
    beschreibung: "Geschwindigkeit", kosten: 115, dateiId: "file-bescheid", fname: "b.pdf",
    fahrerMaId: A.id, fahrerName: A.name, fahrerQuelle: "protokoll", wer: "Büro" });
  await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: MONAT, bearbeiter: "Büro" });
  await _fpAbzugGlockenRuhe();
  const [v] = (await fuhrparkAbzugRepository.uebersicht()).offen;
  return { e, v };
}

describe("B1 — le Fuhrpark voit la décision du Lohn", () => {
  it("après une CONFIRMATION du Lohn, « Zurückziehen » est refusé et le MA n'apprend pas « es wird nichts abgezogen »", async () => {
    const { e, v } = await vorgeschlagen();
    await fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: MONAT, rolle: "lohn" });
    const gesendet = vi.spyOn(notificationsRepository, "sende");
    await expect(fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.id, grund: "Irrtum" })).rejects.toThrow(/Lohnbuchhaltung hat/);
    await _fpAbzugGlockenRuhe();
    expect(gesendet.mock.calls.map((c) => c[0]).filter((n) => /nichts abgezogen/.test(String(n.text)))).toHaveLength(0);
    expect(await fuhrparkAbzugRepository.bestaetigte()).toHaveLength(1);
  });
  it("le statut RÉEL se lit (bestaetigt / abgelehnt / vorgeschlagen)", async () => {
    const { e, v } = await vorgeschlagen();
    expect(typeof bussgeld.abzugStatusReal).toBe("function");
    expect(bussgeld.abzugStatusReal(e.abzug || { id: v.id, status: "vorgeschlagen" }, [])).toBe("vorgeschlagen");
    expect(bussgeld.abzugStatusReal({ id: v.id, status: "vorgeschlagen" }, [{ id: v.id, status: "bestaetigt" }])).toBe("bestaetigt");
    expect(bussgeld.abzugStatusReal({ id: v.id, status: "vorgeschlagen" }, [{ id: v.id, status: "abgelehnt" }])).toBe("abgelehnt");
  });
  it("après un REFUS du Lohn, l'Ereignis est déverrouillé : montant modifiable, nouvelle proposition possible", async () => {
    const { e, v } = await vorgeschlagen();
    await fuhrparkAbzugRepository.ablehnen({ id: v.id, grund: "Halterhaftung", rolle: "lohn" });
    const geaendert = await fuhrparkRepository.ereignisSpeichern({ ...e, id: e.id, kosten: 90, wer: "Büro" });
    expect(geaendert.kosten).toBe(90);
    await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 90, monat: MONAT });
    expect((await fuhrparkAbzugRepository.uebersicht()).offen).toHaveLength(1);
  });
  it("après une CONFIRMATION, l'Ereignis reste verrouillé (la retenue est dans la paie)", async () => {
    const { e, v } = await vorgeschlagen();
    await fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: MONAT, rolle: "lohn" });
    await expect(fuhrparkRepository.ereignisSpeichern({ ...e, id: e.id, kosten: 90, wer: "Büro" })).rejects.toThrow(/Lohnabzug/);
    await expect(fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 10, monat: MONAT })).rejects.toThrow(/bestätigt/);
  });
  it("sans décision, le retrait marche comme avant", async () => {
    const { e } = await vorgeschlagen();
    const r = await fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: e.id, grund: "Irrtum" });
    expect(r.abzug.status).toBe("zurueckgezogen");
  });
});

describe("B2 — accident déclaré par le MA (typ panne, schadenArt unfall)", () => {
  it("abzugArtFuerEreignis le reconnaît comme Unfall", () => {
    expect(abzugArtFuerEreignis({ typ: "panne", schadenArt: "unfall" })).toBe("unfall_selbstbeteiligung");
    expect(abzugArtFuerEreignis({ typ: "panne", schadenArt: "panne" })).toBeNull();
    expect(abzugArtFuerEreignis({ typ: "panne" })).toBeNull();
  });
  it("le déclarant est proposé comme conducteur", () => {
    expect(typeof bussgeld.fahrerVorschlagFuerEreignis).toBe("function");
    const r = bussgeld.fahrerVorschlagFuerEreignis({}, { typ: "panne", schadenArt: "unfall", fahrzeugId: FZ.id, datum: TAG, meldungMaId: A.id, meldungVon: A.name });
    expect(r).toMatchObject({ maId: A.id, quelle: "meldung" });
  });
  it("le conducteur confirmé s'écrit sur l'Unfall déclaré et une Selbstbeteiligung se propose", async () => {
    const ereignis = { id: "ev-u", fahrzeugId: FZ.id, typ: "panne", schadenArt: "unfall", datum: TAG, beschreibung: "Auffahrunfall",
      kosten: null, panneStatus: "gemeldet", meldungVon: A.name, meldungMaId: A.id, dateiId: "file-gutachten", createdAt: new Date().toISOString() };
    await sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [ereignis], kfzKosten: [], versicherungen: [], einstellungen: {} });
    const e = await fuhrparkRepository.ereignisSpeichern({ id: "ev-u", fahrzeugId: FZ.id, typ: "panne", datum: TAG, beschreibung: "Auffahrunfall",
      kosten: 0, dateiId: "file-gutachten", fahrerMaId: A.id, fahrerName: A.name, fahrerQuelle: "meldung", wer: "Büro" });
    expect(e.fahrerMaId).toBe(A.id);
    expect(abzugVorschlagFehler(e, { betrag: 300, grund: "SB" })).toBeNull();
  });
});

describe("B3 — la panne d'un mois clos se chiffre encore (le mois du coût fait foi)", () => {
  const altEreignis = { id: "ev-p", fahrzeugId: FZ.id, typ: "panne", schadenArt: "schaden", datum: "2026-01-20", beschreibung: "Delle",
    kosten: null, panneStatus: "gemeldet", meldungVon: A.name, meldungMaId: A.id, createdAt: "2026-01-20T08:00:00.000Z" };
  beforeEach(async () => {
    await sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [altEreignis], kfzKosten: [], versicherungen: [], einstellungen: {} });
  });
  it("mois de la panne clos, mois courant ouvert : l'estimation passe", async () => {
    zu = new Set(["2026-01"]);
    const r = await fuhrparkRepository.panneStatusSetzen("ev-p", { panneStatus: "geschaetzt", kosten: 250 });
    expect(r).toMatchObject({ panneStatus: "geschaetzt", kosten: 250 });
  });
  it("mois courant clos : refus (le coût tomberait dans un mois arrêté)", async () => {
    zu = new Set(["2026-01", MONAT]);
    await expect(fuhrparkRepository.panneStatusSetzen("ev-p", { panneStatus: "geschaetzt", kosten: 250 })).rejects.toThrow(/geschlossen/);
  });
  it("la date de facture fait foi quand elle est donnée", async () => {
    zu = new Set(["2026-01", "2026-02"]);
    await expect(fuhrparkRepository.panneStatusSetzen("ev-p", { panneStatus: "geschaetzt", kosten: 250, rechnungDatum: "2026-02-03" })).rejects.toThrow(/2026-02/);
  });
});

describe("G1 (Fuhrpark) — la retenue se propose directement sur le premier mois ouvert", () => {
  it("mois demandé clos : la proposition passe sur le mois suivant ouvert", async () => {
    const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: TAG, uhrzeit: "10:00",
      beschreibung: "x", kosten: 50, dateiId: "f1", fahrerMaId: A.id, fahrerName: A.name, wer: "Büro" });
    zu = new Set(["2026-10"]);
    const r = await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 50, monat: "2026-10" });
    expect(r.abzug.monat).toBe("2026-11");
  });
});
