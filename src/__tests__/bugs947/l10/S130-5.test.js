// ============================================================
//  BUGS-947 / L10 · S130-5 — LE COMPTE DES DISTANCES ECRITES ETAIT CELUI DU
//  PAQUET RECU.
//
//  Le fait : `setzenViele` decidait d'ecrire sur « quelque chose a-t-il
//  bouge ? » — la bonne question — mais rendait et journalisait
//  `liste.length`, la taille du PAQUET. Un paquet de vingt cases dont une
//  seule differe faisait lire « 20 distanzen_gesetzt » a qui relit la trace,
//  et le runner geo affichait vingt ecritures pour une. Les donnees etaient
//  justes ; le compte mentait, et c'est le compte qu'on relit un mois plus
//  tard.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { distanzRepository } from "../../../modules/einsatzsteuerung/repository.js";
import { MATRIX_ART, LAGE, distanzEintrag } from "../../../modules/einsatzsteuerung/logic.js";
import { sSet } from "../../../lib/storage.js";

const DISTANZ_KEY = "state:distanzmatrix";
const paar = (n, km) => ({
  kriterien: { art: MATRIX_ART.MA_BAU, von: `Musterweg ${n}, Hansestadt`,
    nach: "Baustelle Beispiel, Beispielstadt" },
  eintrag: distanzEintrag({ km, lage: LAGE.GEMESSEN, quelle: "route", am: "2026-06-02" }),
});

beforeEach(async () => { await sSet(DISTANZ_KEY, { eintraege: {} }); });

describe("S130-5 · on compte ce qui a change", () => {
  it("un premier paquet compte toutes ses cases", async () => {
    const n = await distanzRepository.setzenViele([paar(1, 10), paar(2, 20), paar(3, 30)], "banc");
    expect(n).toBe(3);
  });

  it("rejoue a l'identique, il ne compte rien et n'ecrit rien", async () => {
    await distanzRepository.setzenViele([paar(1, 10), paar(2, 20), paar(3, 30)], "banc");
    expect(await distanzRepository.setzenViele([paar(1, 10), paar(2, 20), paar(3, 30)], "banc")).toBe(0);
  });

  it("une seule case qui bouge dans un paquet de trois compte UNE", async () => {
    await distanzRepository.setzenViele([paar(1, 10), paar(2, 20), paar(3, 30)], "banc");
    const n = await distanzRepository.setzenViele([paar(1, 10), paar(2, 20), paar(3, 31)], "banc");
    expect(n).toBe(1);
  });

  it("deux cases sur quatre comptent deux", async () => {
    await distanzRepository.setzenViele([paar(1, 10), paar(2, 20), paar(3, 30), paar(4, 40)], "banc");
    const n = await distanzRepository.setzenViele(
      [paar(1, 11), paar(2, 20), paar(3, 30), paar(4, 44)], "banc");
    expect(n).toBe(2);
  });

  it("un paquet vide reste zero", async () => {
    expect(await distanzRepository.setzenViele([], "banc")).toBe(0);
    expect(await distanzRepository.setzenViele(null, "banc")).toBe(0);
  });
});
