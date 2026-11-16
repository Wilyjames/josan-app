// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « fuhrpark » (lot a/mod-fuhrpark-1111) — ⑧
//  LE SECOND TAP N'ÉCRIT PAS DEUX FOIS. « Speichern » de l'écran ADAC-Schutz
//  n'a pas de verrou d'envoi : deux taps rapides partaient deux fois par la
//  porte `speichern`, qui écrivait deux fois la même fiche et posait deux
//  lignes « fahrzeug_geaendert » identiques au Verlauf. La porte ne fait plus
//  rien quand rien ne change (même garde que ereignis / kfzKosten / permis).
//  Banc de COMPORTEMENT : rouge sur la tête de départ, vert après.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Banc", rolle: "Fuhrpark-Manager" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const zeilen = async () => (await verlaufListe()).filter((z) => z.aktion === "fahrzeug_geaendert").length;

describe("⑧ la fiche d'un véhicule : une écriture par changement", () => {
  it("deux « Speichern » identiques (ADAC) : une seule ligne au Verlauf", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "MOD-S 1", typ: "auto", tuevBis: "2030-01-31" });
    const adac = { ...f, adac: true, adacNummer: "ADAC-4711", adacBis: "2027-03-31" };
    const [a, b] = await Promise.all([fuhrparkRepository.speichern(adac), fuhrparkRepository.speichern(adac)]);
    expect(a.adacNummer).toBe("ADAC-4711");
    expect(b.adacNummer).toBe("ADAC-4711");
    expect(await zeilen()).toBe(1);
    // rouvrir le formulaire et valider tel quel : rien non plus
    const nochmal = (await fuhrparkRepository.uebersicht()).fahrzeuge[0];
    await fuhrparkRepository.speichern({ ...nochmal });
    expect(await zeilen()).toBe(1);
  });

  it("un vrai changement écrit toujours, et un refus reste un refus", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "MOD-S 2", typ: "auto" });
    await fuhrparkRepository.speichern({ ...f, status: "werkstatt" });
    expect(await zeilen()).toBe(1);
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge[0].status).toBe("werkstatt");
    await expect(fuhrparkRepository.speichern({ ...f, kennzeichen: "" })).rejects.toThrow(/Kennzeichen ist Pflicht/);
  });
});
