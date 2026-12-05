// ============================================================
//  04.12.2026 · M10-B3 — NACHWEIS D'UN NACHTRAG : LA DEUXIÈME SAUVEGARDE EFFAÇAIT LA PIÈCE DE LA PREMIÈRE.
//  NachtragNachweis.jsx photographie les listes à l'ouverture et renvoie les listes COMPLÈTES ; nachtragNachweisSetzen
//  les remplace telles quelles. A et B ouvrent N (0 pièce) ; B ajoute foto-B et enregistre ; A ajoute foto-A et
//  enregistre → seule foto-A restait, alors que les deux avaient lu « Nachweis gespeichert ✓ ». Désormais l'écran
//  envoie aussi sa photo d'ouverture (`basis`) et le dépôt applique la DIFFÉRENCE sur le Nachtrag relu dans la file.
//  Sans `basis` : remplacement, comme avant. ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { NACHTRAG_ZAHLUNG_SCHALTER } from "../nachtrag.js";
import { projekteRepository } from "../repository.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({ [NACHTRAG_ZAHLUNG_SCHALTER]: "an" }); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); });
const leer = { dateien: [], einsaetze: [], lnIds: [] };
const foto = (id) => ({ dateiId: id, name: id + ".jpg", typ: "image/jpeg" });
const lesen = async (id) => (await projekteRepository.nachtraege()).find((x) => x.id === id);

describe("B3 · Nachweis : deux mains, aucune pièce perdue", () => {
  it("A et B ouvrent à vide, ajoutent chacun une pièce → les deux restent (avant : seule celle de A)", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P-B3", betreff: "B3 Mehrstunden", betrag: 100 }, "B3-PM");
    await projekteRepository.nachtragNachweisSetzen({ id: n.id, ...leer, dateien: [foto("foto-B")], einsaetze: ["S-B"], basis: leer }, "B3-B");
    await projekteRepository.nachtragNachweisSetzen({ id: n.id, ...leer, dateien: [foto("foto-A")], lnIds: ["LN-A"], basis: leer }, "B3-A");
    const s = await lesen(n.id);
    expect(s.dateien.map((d) => d.dateiId).sort()).toEqual(["foto-A", "foto-B"]);
    expect(s.einsaetze).toEqual(["S-B"]); expect(s.lnIds).toEqual(["LN-A"]);
  });
  it("retirer une pièce vue à l'ouverture la retire encore ; celle ajoutée entre-temps par l'autre reste", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P-B3", betreff: "B3 Zusatz", betrag: 100 }, "B3-PM");
    await projekteRepository.nachtragNachweisSetzen({ id: n.id, ...leer, dateien: [foto("alt")] }, "B3-PM");
    const basis = { ...leer, dateien: [foto("alt")] };
    await projekteRepository.nachtragNachweisSetzen({ id: n.id, ...leer, dateien: [foto("alt"), foto("neu-B")], basis }, "B3-B");
    await projekteRepository.nachtragNachweisSetzen({ id: n.id, ...leer, dateien: [], basis }, "B3-A");
    expect((await lesen(n.id)).dateien.map((d) => d.dateiId)).toEqual(["neu-B"]);
  });
  it("sans `basis` : remplacement, comme avant", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P-B3", betreff: "B3 Alt", betrag: 100 }, "B3-PM");
    await projekteRepository.nachtragNachweisSetzen({ id: n.id, ...leer, dateien: [foto("x")] }, "B3-PM");
    await projekteRepository.nachtragNachweisSetzen({ id: n.id, ...leer, dateien: [foto("y")] }, "B3-PM");
    expect((await lesen(n.id)).dateien.map((d) => d.dateiId)).toEqual(["y"]);
  });
});
