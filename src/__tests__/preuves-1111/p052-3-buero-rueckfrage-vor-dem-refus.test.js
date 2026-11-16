// ROUGE VOULU : Lohn › Büro › « Erfassen » — la boîte « Büro-Stunden prüfen … Trotzdem speichern » propose d'enregistrer ce que la porte refuse ensuite — à verdir par la correction dans src/modules/lohn/bueroPlausi.js (bueroRueckfragen, l.62)
// ============================================================
//  PARCOURS 052, 11.11.2026 — mesuré au navigateur, profil Lohn :
//   ① von 17:00, bis 09:00 → boîte « bis 09:00 liegt vor von 17:00: über
//     Mitternacht? (15 h) » ; « Trotzdem speichern » → toast « 15 h an einem
//     Tag sind nicht möglich — höchstens 12 h ». Le bouton « Trotzdem
//     speichern » n'avait aucune issue possible ;
//   ② von/bis/Std. vides (Std. « 😀 » refusé par le champ) un jour déjà saisi
//     → boîte « Für diesen Tag sind schon 5,5 h erfasst … Zusammen: 5,5 h » ;
//     « Trotzdem speichern » → « Keine Stunden — von/bis oder Stundenzahl
//     angeben. »
//  La question ne doit être posée que pour une saisie que la porte accepte :
//  au-delà de 12 h ou à 0 h, la porte parle seule, tout de suite.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { setActiveLang } from "../../i18n.js";
import { bueroRueckfragen, bueroNetto, BUERO_STUNDEN_MAX } from "../../modules/lohn/bueroPlausi.js";

beforeEach(() => setActiveLang("de"));
const ALT = [{ id: "a1", maId: "m1", datum: "2026-11-10", stunden: 5.5, von: "", bis: "" }];

describe("P052-3 · pas de « Trotzdem speichern » pour une saisie que la porte refuse", () => {
  it("17:00 → 09:00 (15 h, au-delà de la borne) : aucune question", () => {
    expect(bueroNetto({ von: "17:00", bis: "09:00" })).toBeGreaterThan(BUERO_STUNDEN_MAX);
    expect(bueroRueckfragen({ alt: [], maId: "m1", datum: "2026-11-09", von: "17:00", bis: "09:00" })).toEqual([]);
  });

  it("aucune heure (champs vides) un jour déjà saisi : aucune question", () => {
    expect(bueroRueckfragen({ alt: ALT, maId: "m1", datum: "2026-11-10", von: "", bis: "", stunden: "" })).toEqual([]);
  });

  it("garde-fou : 22:00 → 06:00 (7,5 h, sous la borne) garde sa question « über Mitternacht? »", () => {
    const f = bueroRueckfragen({ alt: [], maId: "m1", datum: "2026-11-09", von: "22:00", bis: "06:00" });
    expect(f.map((x) => x.code)).toContain("mitternacht");
  });

  it("garde-fou : 3 h un jour déjà saisi garde sa question « schon erfasst »", () => {
    const f = bueroRueckfragen({ alt: ALT, maId: "m1", datum: "2026-11-10", stunden: "3" });
    expect(f.map((x) => x.code)).toContain("doppelt");
  });
});
