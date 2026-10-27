// ============================================================
//  27.10.2026 · audit FG n°11 — LE PETIT VÉHICULE GARDAIT LES PLACES DU BUS.
//
//  Scénario (écran FahrgemeinschaftBereich, ✎ d'une Fahrt) : Anton part vers
//  Worms le 07.09 avec le bus (8 places) et cinq passagers. On passe la Fahrt
//  sur la voiture (4 places). Sur release/2, `_roh.aendern` gardait
//  `plaetze: 8` de l'ancien véhicule : cinq hommes promis dans une voiture
//  de quatre, et aucune alerte.
//
//  Attendu : au changement de `fahrzeugId`, `plaetze = sitzplaetze(fz)` ; et
//  le changement est refusé si la Fahrt devient surchargée (`ueberbelegt`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository } from "../repository.js";

const TAG = "2026-09-07";
const FZ = [
  { id: "fz-bus", typ: "bus", kennzeichen: "DA-B 8", sitze: 8, status: "aktiv" },
  { id: "fz-auto", typ: "auto", kennzeichen: "DA-A 4", sitze: 4, status: "aktiv" },
  { id: "fz-van", typ: "auto", kennzeichen: "DA-V 6", sitze: 6, status: "aktiv" },
];

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

async function busMitFuenf() {
  const f = await fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Worms Hbf",
    fahrerId: "ma-a", fahrerName: "Anton", fahrzeugId: "fz-bus", plaetze: 8, fahrzeuge: FZ }, "EL");
  for (const n of ["b", "c", "d", "e", "g"])
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-" + n, name: "P" + n }, "EL");
  return f;
}

describe("27.10.2026 · n°11 — changer de véhicule change les places", () => {
  it("bus (8) → voiture (4) avec cinq passagers : refus nommé, rien ne bouge", async () => {
    const f = await busMitFuenf();
    await expect(fahrgemeinschaftRepository.aendern(f.id, { fahrzeugId: "fz-auto", fahrzeuge: FZ }, "EL"))
      .rejects.toThrow(/Plätze/);
    const [jetzt] = await fahrgemeinschaftRepository.liste();
    expect(jetzt.fahrzeugId).toBe("fz-bus");
    expect(jetzt.plaetze).toBe(8);
  });

  it("bus (8) → van (6) : les places suivent le véhicule", async () => {
    const f = await busMitFuenf();
    const neu = await fahrgemeinschaftRepository.aendern(f.id, { fahrzeugId: "fz-van", fahrzeuge: FZ }, "EL");
    expect(neu.plaetze).toBe(6);
  });

  it("le même véhicule reposé (l'écran renvoie tout le formulaire) ne touche pas aux places", async () => {
    const f = await busMitFuenf();
    const neu = await fahrgemeinschaftRepository.aendern(f.id,
      { fahrzeugId: "fz-bus", abfahrtZeit: "06:00", fahrzeuge: FZ }, "EL");
    expect(neu.plaetze).toBe(8);
  });
});
