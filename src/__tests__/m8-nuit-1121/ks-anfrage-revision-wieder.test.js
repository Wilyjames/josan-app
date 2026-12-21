// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°188 c) — KRAFTSTOFF · « Deine Kraftstoff-Anfrage wird erneut geprüft » RESTAIT LUE
//  À LA SECONDE RÉOUVERTURE AU MÊME MOTIF.
//
//  anfrageWiederOeffnen prévient le demandeur par ks-anfrage-revision:<anfrage> (id fixe), texte = le motif seul.
//  Refus, réouverture (le Mitarbeiter lit), nouveau refus, réouverture au même motif : la cloche repart mot pour mot,
//  `sende` la garde telle quelle, LUE — le Mitarbeiter croit sa demande toujours refusée. Même famille que
//  ks-pruefung-revision (lot ks-glocke-wieder, 453ce5526b) que ce lot complète : un champ de plus, l'instant de l'acte.
//  Backend KV réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const MA = { art: "ma", id: "M1", name: "P-Bank-Ali" };
const ID = "ks-anfrage-revision:a1";
const WELT = () => ({
  anfragen: [{ id: "a1", maId: "M1", name: "P-Bank-Ali", status: "abgelehnt", ablehnungsgrund: "Beleg fehlt", datum: "2026-11-20", createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [], belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});
const glocke = async () => (await _kvBackend.list(MA)).find((n) => n.id === ID) || null;
const pause = () => new Promise((r) => { setTimeout(r, 5); });
const WER = { bearbeiter: "Kraftstoff-Bank", rolle: "kraftstoff" };
const wiederAuf = () => kraftstoffRepository.anfrageWiederOeffnen({ anfrageId: "a1", grund: "Beleg nachgereicht", ...WER });
const nochmalAbgelehnt = async () => { const S = await sGet(FUELREQ_KEY, null); await sSet(FUELREQ_KEY, { ...S, anfragen: S.anfragen.map((a) => ({ ...a, status: "abgelehnt", ablehnungsgrund: "Beleg fehlt" })) }); };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Kraftstoff-Bank", rolle: "kraftstoff", drole: "kraftstoff" });
  await sSet(FUELREQ_KEY, WELT());
});

describe("NUIT 21.11 · Kraftstoff — « Deine Kraftstoff-Anfrage wird erneut geprüft » re-sonne à la seconde réouverture", () => {
  it("témoin : la première réouverture sonne chez le demandeur", async () => {
    await wiederAuf();
    const g = await glocke();
    expect(g.titel).toBe("Deine Kraftstoff-Anfrage wird erneut geprüft"); expect(g.gelesen_am).toBeFalsy();
  });
  it("refus, réouverture (lue), refus, réouverture au même motif : la cloche est de nouveau NON LUE", async () => {
    await wiederAuf();
    await _kvBackend.markGelesen(MA, ID); await pause();
    expect((await glocke()).gelesen_am).toBeTruthy();
    await nochmalAbgelehnt(); await pause();
    await wiederAuf();
    const g = await glocke();
    expect(g.gelesen_am, "la seconde réouverture est un second fait").toBeFalsy();
    expect(typeof g.seit).toBe("string");
  });
});
