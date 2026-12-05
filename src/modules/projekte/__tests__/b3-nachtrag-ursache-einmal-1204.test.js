// ============================================================
//  04.12.2026 · M10-B3 — UN NACHTRAG REFUSÉ, ROUVERT, POUVAIT FAIRE RÉCLAMER DEUX FOIS LA MÊME CAUSE.
//  nachtragKandidaten (logic.js) écarte les Nachträge abgelehnt : leur cause (ref, p. ex. une Ausfallschicht bezahlt)
//  redevient candidate et se re-saisit (N-002). Or NACHTRAG_UEBERGANG.abgelehnt = ["pruefung"] : la GF rouvrait N-001,
//  et les deux finissaient genehmigt — deux Erlöse pour une seule Schicht. Rien ne regardait la ref.
//  DÉCISION DE LA PROPRIÉTAIRE (04.12, session B3, « tranche selon ton Vorschlag ») : la réouverture est REFUSÉE tant
//  qu'un autre Nachtrag vivant (ni abgelehnt, ni storniert) du même projet porte la même cause ; le refus le nomme.
//  Sans ref, ou cause libre : la réouverture d'aujourd'hui. ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setDemo(false); });
const lesen = async (id) => (await projekteRepository.nachtraege()).find((x) => x.id === id);
const bisEingereicht = async (felder) => {
  const n = await projekteRepository.nachtragErfassen({ projektId: "P-B3", betrag: 300, ...felder }, "B3-PM");
  await projekteRepository.nachtragStatus(n.id, "pruefung", "B3-PM", ""); await projekteRepository.nachtragStatus(n.id, "eingereicht", "B3-PM", "");
  return n;
};

describe("B3 · une cause, un Nachtrag vivant", () => {
  it("N-001 (Ausfall) abgelehnt, N-002 re-saisi sur la même ref → rouvrir N-001 est refusé et nomme N-002 (avant : rouvert)", async () => {
    const a = await bisEingereicht({ ref: "af:B3-2026-11-03-1", typ: "ausfall", betreff: "B3 Ausfallschicht bezahlt" });
    await projekteRepository.nachtragStatus(a.id, "abgelehnt", "B3-GF", "Kunde lehnt ab", { istGf: true });
    const b = await projekteRepository.nachtragErfassen({ projektId: "P-B3", betrag: 300, ref: "af:B3-2026-11-03-1", typ: "ausfall", betreff: "B3 Ausfallschicht bezahlt (neu)" }, "B3-PM");
    await expect(projekteRepository.nachtragStatus(a.id, "pruefung", "B3-GF", "neu prüfen")).rejects.toThrow(b.nr);
    expect((await lesen(a.id)).status).toBe("abgelehnt");
  });
  it("le second storniert : la réouverture redevient possible", async () => {
    const a = await bisEingereicht({ ref: "af:B3-2026-11-04-1", typ: "ausfall", betreff: "B3 Ausfall 2" });
    await projekteRepository.nachtragStatus(a.id, "abgelehnt", "B3-GF", "Kunde lehnt ab", { istGf: true });
    const b = await projekteRepository.nachtragErfassen({ projektId: "P-B3", betrag: 300, ref: "af:B3-2026-11-04-1", typ: "ausfall", betreff: "B3 Ausfall 2 (neu)" }, "B3-PM");
    await projekteRepository.nachtragStatus(b.id, "storniert", "B3-PM", "doppelt erfasst");
    await projekteRepository.nachtragStatus(a.id, "pruefung", "B3-GF", "neu prüfen");
    expect((await lesen(a.id)).status).toBe("pruefung");
  });
  it("sans ref (Nachtrag libre) : la réouverture d'aujourd'hui", async () => {
    const a = await bisEingereicht({ betreff: "B3 frei" });
    await projekteRepository.nachtragStatus(a.id, "abgelehnt", "B3-GF", "Kunde lehnt ab", { istGf: true });
    await projekteRepository.nachtragStatus(a.id, "pruefung", "B3-GF", "neu prüfen");
    expect((await lesen(a.id)).status).toBe("pruefung");
  });
});
