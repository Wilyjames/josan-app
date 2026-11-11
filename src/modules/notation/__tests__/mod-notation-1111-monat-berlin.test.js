// ============================================================
//  MOD-NOTATION 1111 · ① — LE MOIS D'UN POINT DE NOTE EST CELUI DE BERLIN.
//
//  `bewertungMonat` coupait les sept premiers signes de `createdAt`, qui est
//  un instant UTC (`new Date().toISOString()`). Un point posé le 1er du mois
//  à 00:30 (heure de Berlin) porte « …-31T23:30:00Z » (hiver) ou
//  « …-30T22:30:00Z » (été) : le verrou de clôture le rangeait dans le mois
//  PRÉCÉDENT. Les pointages de nuit tombent exactement dans cette fenêtre.
//  Conséquence mesurée ici : août clos refusait la reprise d'un point de
//  SEPTEMBRE, et septembre clos laissait partir ce même point.
//  Monde inventé, magasin en mémoire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notationRepository, NOTATION_KEY } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { bewertungMonat } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
});

// 1er septembre 2026, 00:30 à Berlin (heure d'été, UTC+2).
const NACHT = "2026-08-31T22:30:00.000Z";
async function punkt() {
  const S = (await sGet(NOTATION_KEY, null)) || {};
  const neu = { id: "p-nacht", mitarbeiterId: "m01", quelle: "ln_verspaetung", delta: -3,
    refId: null, notiz: "Banc", erstelltVon: "Banc", createdAt: NACHT };
  await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: [neu] });
  return neu;
}
const zu = (monat) => abschlussRepository.schliessen({ monat, akteur: "Banc", rolle: "master" });
const reprise = () => notationRepository.bewertungLoeschen({
  bewertungId: "p-nacht", grund: "Falsch gebucht", akteur: "Banc", drole: "chefin" });

describe("mod-notation 1111 ① · le mois d'un point de note", () => {
  it("un instant de la première heure du mois (Berlin) appartient au mois NEUF", () => {
    expect(bewertungMonat({ createdAt: NACHT }), "été, UTC+2").toBe("2026-09");
    expect(bewertungMonat({ createdAt: "2026-10-31T23:30:00.000Z" }), "hiver, UTC+1").toBe("2026-11");
    expect(bewertungMonat({ createdAt: "2026-12-31T23:59:59.000Z" }), "le passage d'année").toBe("2027-01");
  });

  it("rien ne bouge en plein mois, ni pour un jour nu, ni pour l'illisible", () => {
    expect(bewertungMonat({ createdAt: "2026-08-27T08:00:00.000Z" })).toBe("2026-08");
    expect(bewertungMonat({ createdAt: "2026-08-31T21:59:59.000Z" }), "23:59 à Berlin").toBe("2026-08");
    expect(bewertungMonat({ createdAt: "2026-08-27" })).toBe("2026-08");
    expect(bewertungMonat({ createdAt: "2026-09-01" }), "un jour nu reste son jour").toBe("2026-09");
    expect(bewertungMonat({ createdAt: "2026-13-99" }), "illisible : les signes, comme hier").toBe("2026-13");
    expect(bewertungMonat({})).toBe(null);
    expect(bewertungMonat(null)).toBe(null);
  });

  it("août clos ne verrouille PAS un point du 1er septembre 00:30", async () => {
    await punkt();
    await zu("2026-08");
    expect((await reprise()).entfernt).toBe(1);
  });

  it("septembre clos le verrouille", async () => {
    await punkt();
    await zu("2026-09");
    await expect(reprise()).rejects.toThrow(/abgeschlossen/);
    expect((await notationRepository.uebersicht()).bewertungEreignisse).toHaveLength(1);
  });
});
