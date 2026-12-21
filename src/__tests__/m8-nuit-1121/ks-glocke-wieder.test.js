// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — KRAFTSTOFF · DEUX CLOCHES À ID FIXE RÉÉMISES À
//  L'IDENTIQUE RESTAIENT LUES.
//
//    · ks-pruefung-revision:<beleg>  « Dein Tankbeleg wird erneut geprüft » → le Mitarbeiter ; le texte est le
//      MOTIF seul. Le Manager rouvre la Prüfung, la referme, la rouvre avec le même motif (« Betrag falsch ») :
//      la cloche repart mot pour mot, `sende` la garde LUE — le Mitarbeiter n'apprend pas que son justificatif
//      est de nouveau en contrôle (et que son compte peut encore bouger).
//    · ks-tankbeleg-zurueck:<beleg>  « Tankbeleg wiederhergestellt » → dispo:kraftstoff ; le texte est le montant
//      et le motif. Supprimé, restauré, re-supprimé, re-restauré avec le même motif : la file de contrôle
//      regagne une pièce sans que la cloche ne sonne.
//  Remède (famille de la nuit) : un champ de plus dans la cloche — l'instant de l'acte (celui de la révision).
//  Le banc joue le backend KV réel ; le chemin TABLES est au banc voisin (PGlite). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const MA = { art: "ma", id: "M1", name: "P-Bank-Ali" };
const KF = { art: "dispo", drole: "kraftstoff" };
const WELT = () => ({
  anfragen: [{ id: "a1", maId: "M1", name: "P-Bank-Ali", status: "abgeschlossen", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: "tx1", anfrageId: "a1", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [
    { id: "b1", transaktionId: "tx1", status: "geprueft", belegBetrag: 40, geprueftVon: "Kraftstoff-Bank", geprueftAm: "2026-11-20T09:00:00.000Z", datum: "2026-11-20", createdAt: "2026-11-20T08:30:00.000Z" },
    { id: "b2", status: "eingereicht", belegBetrag: 25, datum: "2026-11-19", createdAt: "2026-11-19T10:00:00.000Z", quelle: "postfach", geloescht: true, deletedAt: "2026-11-20T10:00:00.000Z", geloeschtVon: "Kraftstoff-Bank" },
  ],
  bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});
const glocke = async (wer, id) => (await _kvBackend.list(wer)).find((n) => n.id === id) || null;
const pause = () => new Promise((r) => { setTimeout(r, 5); });
const beleg = async (id) => (await sGet(FUELREQ_KEY, null)).belege.find((b) => b.id === id);
const belegSetzen = async (id, mehr) => { const S = await sGet(FUELREQ_KEY, null); await sSet(FUELREQ_KEY, { ...S, belege: S.belege.map((b) => (b.id === id ? { ...b, ...mehr } : b)) }); };
const WER = { bearbeiter: "Kraftstoff-Bank", rolle: "kraftstoff" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();   // le chemin KV
  setVerlaufAkteur({ name: "Kraftstoff-Bank", rolle: "kraftstoff", drole: "kraftstoff" });
  await sSet(FUELREQ_KEY, WELT());
});

describe("NUIT 21.11 · Kraftstoff — « Dein Tankbeleg wird erneut geprüft » re-sonne à la seconde réouverture", () => {
  const ID = "ks-pruefung-revision:b1";
  it("témoin : la première réouverture sonne chez le Mitarbeiter", async () => {
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId: "b1", grund: "Betrag falsch", ...WER });
    const g = await glocke(MA, ID);
    expect(g.titel).toBe("Dein Tankbeleg wird erneut geprüft");
    expect(g.text).toBe("Betrag falsch");
    expect(g.gelesen_am).toBeFalsy();
  });
  it("témoin : une seconde réouverture avec un AUTRE motif sonne (texte différent)", async () => {
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId: "b1", grund: "Betrag falsch", ...WER });
    await _kvBackend.markGelesen(MA, ID); await pause();
    await belegSetzen("b1", { status: "geprueft", geprueftVon: "Kraftstoff-Bank" });
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId: "b1", grund: "Falsche Baustelle", ...WER });
    expect((await glocke(MA, ID)).gelesen_am).toBeFalsy();
  });
  it("rouverte, refermée, rouverte avec le MÊME motif : le Mitarbeiter a une cloche NON LUE", async () => {
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId: "b1", grund: "Betrag falsch", ...WER });
    await _kvBackend.markGelesen(MA, ID); await pause();
    await belegSetzen("b1", { status: "geprueft", geprueftVon: "Kraftstoff-Bank" });
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId: "b1", grund: "Betrag falsch", ...WER });
    expect((await beleg("b1")).revisionen).toHaveLength(2);
    expect((await glocke(MA, ID)).gelesen_am).toBeFalsy();
  });
});

describe("NUIT 21.11 · Kraftstoff — « Tankbeleg wiederhergestellt » re-sonne à la seconde restauration", () => {
  const ID = "ks-tankbeleg-zurueck:b2";
  it("témoin : la première restauration sonne chez le Kraftstoff-Manager", async () => {
    await kraftstoffRepository.tankbelegWiederherstellen({ belegId: "b2", grund: "Irrtum", ...WER });
    const g = await glocke(KF, ID);
    expect(g.titel).toBe("Tankbeleg wiederhergestellt");
    expect(g.text).toMatch(/— Irrtum$/);
    expect(g.gelesen_am).toBeFalsy();
  });
  it("restauré, re-supprimé, re-restauré avec le MÊME motif : la cloche est NON LUE", async () => {
    await kraftstoffRepository.tankbelegWiederherstellen({ belegId: "b2", grund: "Irrtum", ...WER });
    await _kvBackend.markGelesen(KF, ID); await pause();
    await belegSetzen("b2", { geloescht: true, deletedAt: new Date().toISOString() });
    await kraftstoffRepository.tankbelegWiederherstellen({ belegId: "b2", grund: "Irrtum", ...WER });
    expect((await beleg("b2")).geloescht).toBe(false);
    expect((await glocke(KF, ID)).gelesen_am).toBeFalsy();
  });
});
