// ROUGE VOULU : la carte « Kfz-Kosten » de la Fuhrpark-Zentrale promet « Tank-, Werkstatt- und sonstige Kosten je Fahrzeug », mais l'écran n'a aucune Kostenart Tank (et dit lui-même « Kfz-Steuer, Versicherung, Leasing und Reparaturen ») — à verdir par la correction dans src/modules/gemeinsam/zentralen.js (l. 46, `unter` de fzkosten)
// ============================================================
//  PARCOURS 043 (11.11.2026) — Verwaltung · Tank/Kraftstoff. La Verwaltung n'a pas l'écran Kraftstoff ; la seule
//  entrée de son menu qui parle de « Tank » est la carte Kfz-Kosten de la Fuhrpark-Zentrale (fzkosten, décision
//  08.08 : Kfz-Versicherung et Kfz-Kosten visibles par la Verwaltung). Geste : Fuhrpark → Kfz-Kosten, à la recherche
//  des coûts de carburant d'un véhicule. Obtenu : la carte dit « Tank-… Kosten je Fahrzeug », l'écran ne propose que
//  Kfz-Steuer, Versicherung, Leasing, Reparatur, Sonstiges (KFZ_KOSTEN_ART) — le Tank vit au Kraftstoff, fermé à ce
//  profil. Attendu : une sous-ligne qui dit ce que l'écran contient.
//  Correction proposée (zentralen.js l. 46) :
//    { view: "fzkosten", unter: "Steuer, Versicherung, Leasing und Reparaturen je Fahrzeug." },
//  Banc de comportement : il lit la carte telle que la bande la rend (ZENTRALEN) et les Kostenarten que l'écran
//  propose (KFZ_KOSTEN_ART + leur libellé), pas la source.
// ============================================================
import { describe, it, expect } from "vitest";
import { ZENTRALEN } from "../../modules/gemeinsam/zentralen.js";
import { KFZ_KOSTEN_ART, kfzKostenArtLabel } from "../../modules/fuhrpark/logic.js";

const karte = ZENTRALEN.flatMap((z) => z.glieder || [])
  .find((g) => g && g.view === "fzkosten");

describe("Parcours 043 — la carte Kfz-Kosten promet ce que l'écran contient", () => {
  it("la carte existe (Fuhrpark-Zentrale)", () => { expect(karte, "carte fzkosten").toBeTruthy(); });
  it("l'écran ne connaît aucune Kostenart Tank/Kraftstoff", () => {
    const arten = KFZ_KOSTEN_ART.map(kfzKostenArtLabel).join(" ");
    expect(arten).not.toMatch(/tank|kraftstoff|sprit/i);
  });
  it("donc la sous-ligne de la carte ne promet pas de Tank-Kosten", () => {
    expect(karte.unter).not.toMatch(/tank|kraftstoff|sprit/i);   // ROUGE : « Tank-, Werkstatt- und sonstige Kosten je Fahrzeug. »
  });
});
