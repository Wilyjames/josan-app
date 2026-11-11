// ============================================================
//  r29c-03 (11.11.2026) — EINE WIEDER GEÖFFNETE EINSATZ-FREIGABE KLINGELT BEI
//  DER, DIE ENTSCHEIDET.
//  Wortlaut 33 (25.07) : « pour les urlaub l influence sur le insatz doit au
//  prealable etre freigegeben par le einsatzleiter ». Gate Sweep ⑩ : die
//  Anfrage hat EINE Glocke je Vorgang (`einsatz-freigabe:<antragId>`), das
//  Urteil ersetzt sie.
//  Gemessen : nimmt die Geschäftsführung ein Urteil zurück, steht die
//  Freigabe wieder « offen » — die Einsatzleitung, die neu entscheiden muss,
//  erfährt es nicht (die Glocke ging nur an den Mann und an die Verwaltung),
//  und bei der Verwaltung steht das alte Urteil « abgelehnt » neben
//  « wieder offen ». Der genehmigte Urlaub bleibt hängen.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const A = "antrag-r29c-3";
const glocke = async (drole) => (await notificationsRepository.list({ art: "dispo", drole })).filter((n) => n && n.id === `einsatz-freigabe:${A}`);

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: A, maId: "ma-r29c-3", maName: "Ana Muster",
    von: "2026-12-07", bis: "2026-12-11", schichten: [{ tag: 0 }, { tag: 1 }] });
});

describe("r29c-03 · Rücknahme eines Urteils : die Anfrage steht wieder bei der Einsatzleitung", () => {
  it("Bezug : die Anfrage klingelt bei der Einsatzleitung, das Urteil ersetzt sie", async () => {
    expect((await glocke("einsatzleiter")).map((n) => n.typ)).toEqual(["einsatz_freigabe_angefordert"]);
    await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: A, status: "abgelehnt", grund: "Baustelle hält nicht", akteur: "EL Muster", drole: "einsatzleiter" });
    expect(await glocke("einsatzleiter")).toHaveLength(0);
    expect((await glocke("verwaltung")).map((n) => n.typ)).toEqual(["einsatz_freigabe_abgelehnt"]);
  });
  it("nach der Rücknahme : die Einsatzleitung hat die Anfrage wieder, das alte Urteil steht nirgends mehr", async () => {
    await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: A, status: "abgelehnt", grund: "Baustelle hält nicht", akteur: "EL Muster", drole: "einsatzleiter" });
    await verwaltungRepository.einsatzFreigabeZurueckziehen({ antragId: A, grund: "Irrtum — Ersatz steht", akteur: "GF Muster", drole: "chefin" });
    const el = await glocke("einsatzleiter");
    expect(el.map((n) => n.typ)).toEqual(["einsatz_freigabe_angefordert"]);
    expect(el[0].text).toContain("Ana Muster");
    expect(el[0].text).toContain("2 Schicht(en)");
    expect(await glocke("verwaltung")).toHaveLength(0);
  });
  it("die Verwaltung behält ihre eigene Meldung « wieder offen »", async () => {
    await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: A, status: "freigegeben", grund: "", akteur: "EL Muster", drole: "einsatzleiter" });
    await verwaltungRepository.einsatzFreigabeZurueckziehen({ antragId: A, grund: "Irrtum", akteur: "GF Muster", drole: "chefin" });
    const vw = (await notificationsRepository.list({ art: "dispo", drole: "verwaltung" })).filter((n) => n && n.typ === "einsatz_freigabe_neu_offen");
    expect(vw).toHaveLength(1);
  });
});
