// M1.ba-03 · AB-122 — la pièce d'un Tankbeleg retirée au LN-Management (`tankbelegDateiLoeschen`) revient
// (`tankbelegDateiWiederherstellen`) : le binaire n'a jamais bougé, on le raccroche. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { lnManagementRepository as R } from "../managementRepository.js";

beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "LNB Test", drole: "lnb" });
  await sSet("state:fuelreq", { belege: [{ id: "tb-1", maName: "Ma Test", betrag: 42, dateiId: "file-tb-1", dateiName: "beleg.jpg", status: "eingereicht" }] }); });
afterEach(() => setVerlaufAkteur(null));
const beleg = async () => (await sGet("state:fuelreq", {})).belege.find((b) => b.id === "tb-1");

describe("AB-122 · retrait puis retour de la pièce d'un Tankbeleg", () => {
  it("retirée → au Papierkorb ; rendue → raccrochée, Papierkorb vidé", async () => {
    await R.tankbelegDateiLoeschen({ belegId: "tb-1", dateiId: "file-tb-1", akteur: "LNB Test", grund: "falsche Datei" });
    let b = await beleg();
    expect(b.dateiId).toBe(null); expect(b.dateiPapierkorb.fileId).toBe("file-tb-1");
    const r = await R.tankbelegDateiWiederherstellen({ belegId: "tb-1", akteur: "LNB Test" });
    expect(r.ok).toBe(true);
    b = await beleg();
    expect(b.dateiId).toBe("file-tb-1"); expect(b.dateiGeloescht).toBe(false); expect(b.dateiPapierkorb).toBe(null);
    expect(b.betrag).toBe(42);
  });
  it("second clic : rien à écrire", async () => {
    await R.tankbelegDateiLoeschen({ belegId: "tb-1", dateiId: "file-tb-1", akteur: "LNB Test", grund: "x" });
    await R.tankbelegDateiWiederherstellen({ belegId: "tb-1", akteur: "LNB Test" });
    expect(await R.tankbelegDateiWiederherstellen({ belegId: "tb-1", akteur: "LNB Test" })).toMatchObject({ ok: true, unveraendert: true });
  });
  it("Beleg inconnu : refus nommé", async () => {
    await expect(R.tankbelegDateiWiederherstellen({ belegId: "nope", akteur: "LNB Test" })).rejects.toThrow(/nicht gefunden/);
  });
});
