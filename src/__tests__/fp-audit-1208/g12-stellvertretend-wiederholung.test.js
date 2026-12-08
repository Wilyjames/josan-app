// AUDIT 08.12.2026 (G12) — Tankbeleg « im Auftrag » : l'écriture du magasin tombe APRÈS le fichier et la ligne
// de protocole serveur (réseau, réponse perdue). Le second essai, depuis le même dialogue, posait une SECONDE
// ligne de protocole et un SECOND fichier (dateiId horodaté), et son clientRequestId (« ksv:<protocole> »)
// changeait — l'écriture n'était plus idempotente. Le dialogue garde désormais l'essai (`versuch`).
import { describe, it, expect, vi, beforeEach } from "vitest";

let n = 0;
const rpc = vi.fn(async () => ({ data: { id: "prot-" + (++n), am: "2026-12-08T09:00:00Z", rolle: "kraftstoff", mitarbeiterId: "ma-1", abweichung: false }, error: null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc } }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => d === "kraftstoff:beleg_stellvertretend" }));
vi.mock("../../lib/torwache.js", async (orig) => ({ ...(await orig()), torWache: () => () => null }));
const saveFile = vi.fn(async (id) => id);
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()),
  prepFile: async () => ({ name: "beleg.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,QUJD" }), saveFile }));
vi.mock("../../lib/dokument/empreinte.js", async (orig) => ({ ...(await orig()), sha256VonDatenUrl: async () => "b".repeat(64) }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: vi.fn(async () => ({})) }));
const S = { anfragen: [{ id: "a1", maId: "ma-1" }], transaktionen: [{ id: "t1", anfrageId: "a1", maId: "ma-1", betrag: 40 }],
  belege: [{ id: "b1", transaktionId: "t1", status: "fehlt" }] };
vi.mock("../../modules/kraftstoff/repository.js", () => ({ fuelreqSicht: async () => S, kraftstoffRepository: {} }));

const { belegStellvertretend } = await import("../../modules/kraftstoff/belegStellvertretend.js");
const args = (repo, versuch) => ({ repo, aktion: "hochladen", file: { type: "image/jpeg" }, transaktion: { id: "t1", anfrageId: "a1" },
  maId: "ma-1", eingang: "whatsapp", begruendung: "Foto per WhatsApp erhalten", belegBetrag: "40", versuch });

describe("G12 — l'essai rejoué reprend fichier et protocole", () => {
  beforeEach(() => { rpc.mockClear(); saveFile.mockClear(); n = 0; });
  it("1er essai tombé après le protocole, 2e essai : UNE ligne de protocole, le même fichier, le même clientRequestId", async () => {
    const rufe = [];
    let mal = 0;
    const repo = { belegEinreichen: vi.fn(async (a) => { rufe.push(a.clientRequestId); if (mal++ === 0) throw new TypeError("Failed to fetch"); return {}; }) };
    const versuch = {};
    await expect(belegStellvertretend(args(repo, versuch))).rejects.toThrow(/fetch/);
    await belegStellvertretend(args(repo, versuch));
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(new Set(saveFile.mock.calls.map((c) => c[0])).size).toBe(1);
    expect(rufe[0]).toBe(rufe[1]);
  });
  it("après un succès, un nouveau dépôt repart à neuf (nouvelle ligne)", async () => {
    const repo = { belegEinreichen: vi.fn(async () => ({})) };
    const versuch = {};
    await belegStellvertretend(args(repo, versuch));
    await belegStellvertretend(args(repo, versuch));
    expect(rpc).toHaveBeenCalledTimes(2);
  });
});
