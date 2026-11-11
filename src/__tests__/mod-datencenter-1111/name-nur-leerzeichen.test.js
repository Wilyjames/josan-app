// ============================================================
//  MOD-DATENCENTER 1111 · ② — UN NOM FAIT D'ESPACES NE REND PAS LA PIÈCE
//  ANONYME.
//
//  « ✎ Bearbeiten » : on vide le champ Name, il reste deux espaces, Speichern.
//  La couche document gardait `name: "  "` ; `wendeOverlayAn` le prenait pour
//  un nom (`o.name || d.name` — deux espaces sont « vrais ») et la ligne du
//  centre n'avait plus de nom du tout, pour tout le monde. Un nom saisi avec
//  des espaces autour gardait aussi ses espaces.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { datencenterRepository } from "../../modules/datencenter/repository.js";
import { wendeOverlayAn } from "../../modules/datencenter/logic.js";

const ZEILE = { id: "fz:banc-1", dateiId: "f-1", name: "HU-Bericht 2026.pdf", kategorie: "fahrzeug", bezug: "B-JS 100", startStatus: "neu" };

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("le nom de la couche document est nettoyé à la porte", () => {
  it("un nom d'espaces seuls : la pièce garde le nom de sa source", async () => {
    const e = await datencenterRepository.dokumentSetzen(ZEILE.id, { name: "   ", kategorie: "sonstiges" }, "Julia Frank", "lnb");
    const [z] = wendeOverlayAn([ZEILE], e.dokumente);
    expect(z.name).toBe("HU-Bericht 2026.pdf");
    expect(z.kategorie).toBe("sonstiges");
  });

  it("un nom d'espaces seuls, sans rien d'autre, ne laisse aucune entrée fantôme", async () => {
    const e = await datencenterRepository.dokumentSetzen(ZEILE.id, { name: "  " }, "Julia Frank", "lnb");
    expect(e.dokumente[ZEILE.id]).toBeUndefined();
    expect(wendeOverlayAn([ZEILE], e.dokumente)[0].bearbeitet).toBeFalsy();
  });

  it("les espaces autour d'un vrai nom tombent, le nom reste", async () => {
    const e = await datencenterRepository.dokumentSetzen(ZEILE.id, { name: "  HU 2026  " }, "Julia Frank", "lnb");
    expect(e.dokumente[ZEILE.id].name).toBe("HU 2026");
    expect(wendeOverlayAn([ZEILE], e.dokumente)[0].name).toBe("HU 2026");
  });
});
