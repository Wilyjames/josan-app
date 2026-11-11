// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « fuhrpark » (lot a/mod-fuhrpark-1111) — ② une période rouverte rend son conducteur courant ; la serrure du TÜV y vaut aussi.
//  Banc de COMPORTEMENT : rouge sur la tête de départ, vert après.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { isoDay } from "../../lib/dates.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { laufendePeriodeDesFahrers } from "../../modules/fuhrpark/logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const inTagen = (t) => isoDay(new Date(Date.now() + t * 86400000));
const schein = (id) => fuhrparkRepository.fuehrerscheinSetzen(id, { nummer: "B-" + id, klasse: "B", gueltigBis: "2035-12-31" });
const wagen = (kennzeichen, extra = {}) => fuhrparkRepository.speichern({ kennzeichen, typ: "auto", tuevBis: inTagen(400), ...extra });

describe("② une période rouverte rend son conducteur courant", () => {
  const periode = async (fz) => {
    await schein("anna");
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: fz.id, mitarbeiterId: "anna", mitarbeiterName: "Anna",
      von: "2026-08-01", bis: "2026-08-15", akteur: "Banc" });
    return (await fuhrparkRepository.uebersicht()).zuordnungen[0];
  };

  it("« Bis » vidé : la fiche, la carte et la période disent le même conducteur", async () => {
    const fz = await wagen("MOD-R 1");
    const z = await periode(fz);
    let u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId, "une période bornée ne rend personne courant").toBe(null);

    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, von: "2026-08-01", bis: "" });
    u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen[0].bis).toBe(null);
    expect(u.fahrzeuge[0].mitarbeiterId, "la période « aktiv » a son conducteur sur la fiche").toBe("anna");
    expect(laufendePeriodeDesFahrers(u.zuordnungen, u.fahrzeuge[0], "2026-11-11")).toBeTruthy();

    // et le retour : refermer libère, comme avant
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, von: "2026-08-01", bis: "2026-08-20" });
    u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId).toBe(null);
  });

  it("le miroir d'un AUTRE conducteur n'est pas écrasé", async () => {
    const fz = await wagen("MOD-R 2");
    const z = await periode(fz);
    await schein("ben");
    // état hérité : la fiche nomme Ben sans période ouverte
    MEM["state:fuhrpark"] = { ...MEM["state:fuhrpark"],
      fahrzeuge: MEM["state:fuhrpark"].fahrzeuge.map((f) => ({ ...f, mitarbeiterId: "ben" })) };
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, von: "2026-08-01", bis: "" });
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge[0].mitarbeiterId).toBe("ben");
  });

  it("TÜV abgelaufen : rouvrir est refusé, comme toute Zuordnung courante", async () => {
    const fz = await wagen("MOD-R 3");
    const z = await periode(fz);
    await fuhrparkRepository.speichern({ ...fz, tuevBis: inTagen(-3) });
    await expect(fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, von: "2026-08-01", bis: "" }))
      .rejects.toThrow(/TÜV abgelaufen/);
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen[0].bis, "rien n'est écrit").not.toBe(null);
    expect(u.fahrzeuge[0].mitarbeiterId).toBe(null);
    // déplacer une borne d'une période FERMÉE reste permis (historique)
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, von: "2026-08-02", bis: "2026-08-15" });
  });
});
