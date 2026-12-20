// AUDIT C2 (30.11) — Tankbeleg « im Auftrag » (kraftstoff:beleg_stellvertretend = an) : le Kraftstoff-Manager range
// la MÊME photo (WhatsApp) que le Mitarbeiter a déjà envoyée. La porte Doppelbeleg (doppelTor dans belegEinreichen,
// trg_11 au serveur) la refuse — mais APRÈS que le fichier est déposé et que la ligne de protocole serveur
// (kraftstoff_beleg_stellvertretend, « en ajout seul ») est écrite. Le pré-contrôle schreibVorpruefen (M3 c2, 29.11)
// ne juge pas le doublon. Reste : une ligne de protocole « hochgeladen im Auftrag » pour un dépôt qui n'a pas eu lieu.
import { describe, it, expect, vi, beforeEach } from "vitest";

const rpc = vi.fn(async () => ({ data: { id: "prot-1", am: "2026-11-30T09:00:00Z", rolle: "kraftstoff", mitarbeiterId: "ma-1", abweichung: false }, error: null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc } }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: () => true }));
vi.mock("../../lib/torwache.js", async (orig) => ({ ...(await orig()), torWache: () => () => null }));
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()),
  prepFile: async () => ({ name: "beleg.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,QUJD" }),
  saveFile: vi.fn(async (id) => id) }));
vi.mock("../../lib/dokument/empreinte.js", async (orig) => ({ ...(await orig()), sha256VonDatenUrl: async () => "a".repeat(64) }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: vi.fn(async () => ({})) }));
// la vue du client : la transaction du MA (Beleg « fehlt ») et, sur une AUTRE transaction, le même fichier (même sha) déjà envoyé
const S = { anfragen: [{ id: "a1", maId: "ma-1" }, { id: "a2", maId: "ma-1" }],
  transaktionen: [{ id: "t1", anfrageId: "a1", maId: "ma-1", betrag: 40 }, { id: "t2", anfrageId: "a2", maId: "ma-1", betrag: 40 }],
  belege: [{ id: "b1", transaktionId: "t1", status: "fehlt" },
    { id: "b2", transaktionId: "t2", status: "eingereicht", dateiId: "f-alt", dateien: ["f-alt"], dateienSha256: ["a".repeat(64)], belegBetrag: 40 }] };
vi.mock("../../modules/kraftstoff/repository.js", () => ({ fuelreqSicht: async () => S, kraftstoffRepository: {} }));

const { belegStellvertretend } = await import("../../modules/kraftstoff/belegStellvertretend.js");

describe("Tankbeleg im Auftrag : le doublon se juge AVANT le protocole serveur", () => {
  beforeEach(() => rpc.mockClear());
  it("même fichier (sha) qu'un Beleg déjà envoyé → refus sans ligne de protocole", async () => {
    const repo = { belegEinreichen: vi.fn(async () => { throw new Error("Dieser Tankbeleg wurde bereits eingereicht (gleiche Datei)."); }) };
    await expect(belegStellvertretend({ repo, aktion: "hochladen", file: { type: "image/jpeg" }, transaktion: { id: "t1", anfrageId: "a1" },
      maId: "ma-1", eingang: "whatsapp", begruendung: "Foto per WhatsApp erhalten", belegBetrag: "40" })).rejects.toThrow(/bereits/);
    expect(rpc, "la porte kraftstoff_beleg_stellvertretend_protokollieren ne doit pas avoir écrit").not.toHaveBeenCalled();
  });
});
