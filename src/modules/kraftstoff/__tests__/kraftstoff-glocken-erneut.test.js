// ============================================================
//  M3 · 28.11.2026 — audit KV. Les cloches que fabriquent les VRAIES portes (démo, magasin en mémoire) :
//  le fait neuf voyage dans la cloche (`stufe`, `eingereichtAm`), le rejeu non ; sans refus rien ne change.
//  Le comportement de glocke_senden sur ces cloches : kraftstoff-glocken-erneut-pglite.test.js. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { kraftstoffRepository } from "../repository.js";

const FK = "state:fuelreq";
const W = (beleg = {}) => ({
  anfragen: [{ id: "an-a", maId: "ma-a", name: "Probe A", status: "angenommen", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z", createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [{ id: "b-a", transaktionId: "tx-a", status: "fehlt", betragGesendet: 40, dateien: [], ...beleg }],
  bewegungen: [], konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [], doppelFreigaben: [], doppelVersuche: [],
});
let gesendet;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(JSON.parse(JSON.stringify(n))); return n; });
});
const von = (praefix) => gesendet.filter((n) => String(n.id || "").startsWith(praefix));

describe("erinnern : chaque relance réelle porte SON cran ; le rejeu, le cran déjà posé", () => {
  it("deux relances → deux cloches différentes (cran 2, 3) ; rejeu de la 2e → identique à elle", async () => {
    MEM[FK] = W();
    await kraftstoffRepository.erinnern({ belegId: "b-a", clientRequestId: "r-1" });
    await kraftstoffRepository.erinnern({ belegId: "b-a", clientRequestId: "r-2" });
    await kraftstoffRepository.erinnern({ belegId: "b-a", clientRequestId: "r-2" });
    const g = von("beleg-fehlt:b-a");
    expect(g.map((n) => n.stufe)).toEqual([2, 3, 3]);
    expect(g[2]).toEqual(g[1]);
    expect(g[1]).not.toEqual(g[0]);
    expect(MEM[FK].belege[0].erinnerungsStufe).toBe(3);
  });
});

describe("belegEinreichen : après un refus, le nouveau dépôt porte sa date ; sinon rien de neuf", () => {
  it("dépôt ordinaire : pas de champ eingereichtAm", async () => {
    MEM[FK] = W();
    await kraftstoffRepository.belegEinreichen({ maId: "ma-a", transaktionId: "tx-a", dateiId: "d-1", belegBetrag: 40, nurEigene: false });
    const [n] = von("tankbeleg-eingereicht:b-a").length ? von("tankbeleg-eingereicht:b-a") : gesendet.filter((x) => x.typ === "tankbeleg_eingereicht");
    expect(n).toBeTruthy();
    expect(n).not.toHaveProperty("eingereichtAm");
  });
  it("sur la case d'un Beleg refusé : eingereichtAm = la date du nouveau dépôt", async () => {
    MEM[FK] = W({ ablehnungen: [{ protokollId: "p-1", grund: "unleserlich", am: "2026-11-27T09:00:00.000Z", belegBetrag: 40 }] });
    await kraftstoffRepository.belegEinreichen({ maId: "ma-a", transaktionId: "tx-a", dateiId: "d-2", belegBetrag: 40, nurEigene: false });
    const n = gesendet.find((x) => x.typ === "tankbeleg_eingereicht");
    expect(n.eingereichtAm).toBe(MEM[FK].belege[0].createdAt);
  });
});
