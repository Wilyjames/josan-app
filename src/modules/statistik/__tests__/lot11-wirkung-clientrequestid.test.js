// ============================================================
//  LOT 11 (Drehbuch 11.12) — UNE MESURE ENVOYÉE DEUX FOIS N'EST PAS
//  DEUX MESURES.
//
//  `wirkungErfassen` : deux appels en vol (double clic, sérialisés par
//  `seriellesRepository`) ou un rejeu ajoutaient une SECONDE ligne
//  « Korrektur » au verlauf — ou, pour une première mesure, refusaient le
//  second envoi comme une correction sans motif. Décision (coordinateur,
//  délégation de le propriétaire) : clé d'envoi `clientRequestId`, l'idiome de la
//  maison ; le second appel rend le résultat du premier sans rien ajouter.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, setGlobalDemo } from "../../../lib/storage.js";
import { entscheidungRepository, ENTSCHEIDUNG_KEY } from "../entscheidungen.js";
import { _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

const VORSCHLAG = { baustelle: "Lot11 Rbf", problem: "4 Fahrzeuge für 7 Mitarbeiter",
  massnahme: "2 Fahrgemeinschaften", verantwortlich: "Einsatzleitung",
  bereich: "kraftstoff", potenzialKosten: 1000, frist: "2026-12-01" };

async function umgesetzt() {
  const e = await entscheidungRepository.vorschlagen(VORSCHLAG, "St");
  await entscheidungRepository.statusSetzen(e.id, "Entschieden", "GF");
  await entscheidungRepository.statusSetzen(e.id, "In Umsetzung", "EL");
  await entscheidungRepository.statusSetzen(e.id, "Umgesetzt", "EL");
  return e;
}
const lesen = async (id) => ((await sGet(ENTSCHEIDUNG_KEY, null)).entscheidungen || []).find((x) => x.id === id);
const spuren = async (id) => ((await verlaufListe("statistik")) || [])
  .filter((x) => x.aktion === "entscheidung_wirkung" && x.ref === id);

describe("Lot 11 — wirkungErfassen : une clé d'envoi, une ligne", () => {
  it("① deux CORRECTIONS en vol avec la même clé : une ligne « Korrektur », une trace", async () => {
    const e = await umgesetzt();
    await entscheidungRepository.wirkungErfassen(e.id, 820, "St", null,
      { erreichtKosten: 820, erreichtErloes: 0, clientRequestId: "r-l11-m1" });
    const vorher = (await lesen(e.id)).verlauf.length;
    const [a, b] = await Promise.all([1, 2].map(() => entscheidungRepository.wirkungErfassen(e.id, 400,
      "St", "Korrektur: Tippfehler", { erreichtKosten: 400, erreichtErloes: 0, clientRequestId: "r-l11-k1" })));
    const nachher = await lesen(e.id);
    expect(nachher.verlauf.length - vorher, "UNE ligne de correction, pas deux").toBe(1);
    expect(b.verlauf, "le second rend le résultat du premier").toEqual(a.verlauf);
    expect(b.erreicht).toBe(400);
    expect((await spuren(e.id)).length, "deux mesures au journal : la première et UNE correction").toBe(2);
  });

  it("② la PREMIÈRE mesure rejouée (même clé) rend la même chose au lieu d'un refus", async () => {
    const e = await umgesetzt();
    const a = await entscheidungRepository.wirkungErfassen(e.id, 820, "St", null,
      { erreichtKosten: 820, erreichtErloes: 0, clientRequestId: "r-l11-m2" });
    const vorher = await lesen(e.id);
    const b = await entscheidungRepository.wirkungErfassen(e.id, 820, "St", null,
      { erreichtKosten: 820, erreichtErloes: 0, clientRequestId: "r-l11-m2" });
    expect(b).toEqual(a);
    expect(await lesen(e.id), "rien de touché").toEqual(vorher);
    expect((await spuren(e.id)).length).toBe(1);
  });

  it("③ deux corrections DÉLIBÉRÉES (deux clés) restent deux lignes", async () => {
    const e = await umgesetzt();
    await entscheidungRepository.wirkungErfassen(e.id, 820, "St", null, { clientRequestId: "r-l11-x0" });
    const vorher = (await lesen(e.id)).verlauf.length;
    await entscheidungRepository.wirkungErfassen(e.id, 400, "St", "Korrektur: eins", { clientRequestId: "r-l11-x1" });
    await entscheidungRepository.wirkungErfassen(e.id, 500, "St", "Korrektur: zwei", { clientRequestId: "r-l11-x2" });
    expect((await lesen(e.id)).verlauf.length - vorher).toBe(2);
  });
});
