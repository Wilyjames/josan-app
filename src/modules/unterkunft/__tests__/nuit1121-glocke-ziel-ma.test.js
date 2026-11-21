// ============================================================
//  NUIT 21.11.2026 (M8.projektierung) — LA CLOCHE « UNTERKUNFT » DU MITARBEITER OUVRE SON LOGEMENT.
//  Circuit : la Disposition loge un Mitarbeiter (belegen) ou libère un logement au plan (Freigabe).
//  Le Mitarbeiter reçoit « Unterkunft zugewiesen » / « Unterkunft freigegeben » ; son clic passe par
//  `maZielTab` (notifications/maZiel.js). Son logement (« MEINE UNTERKUNFT », « Meine Unterkünfte
//  (kommend) ») est au PROFIL ; « Heute » n'en montre rien. Les cloches voisines du même module
//  (« Unterkunft-Problem in Bearbeitung / erledigt ») portent déjà `ziel: { tab: "profil" }`.
//  ROUGE AVANT : `ziel: { view: "unterkunft" }` (forme de la Disposition) → « heute ».
//  CORRECTIF derrière `notifications:ma_ziel_unterkunft_1121` (AUS par défaut = « heute », comme avant).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { freigabeGlocken } from "../planFreigabe.js";
import { UNTERKUNFT_SCHRITTE } from "../entscheidung.js";
import { maZielTab } from "../../notifications/maZiel.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  _readFromFuerBank({ [SCHALTER]: "an" });
});
afterEach(() => { _readFromFuerBank({}); });
const SCHALTER = "notifications:ma_ziel_unterkunft_1121";

describe("NUIT-1121 · la cloche Unterkunft du Mitarbeiter ouvre le Profil", () => {
  it("« Unterkunft zugewiesen » (belegen) : le clic du Mitarbeiter mène à son logement", async () => {
    const h = await U.anlegen({ name: "Haus Probe", ort: "Speyer", plaetze: 2 }, "Dispo");
    await U.belegen(h.id, { maId: "ma-21", name: "Nils Probe", bett: "A1", von: "2026-11-23", bis: "2026-11-27" }, "Dispo");
    const g = (await notificationsRepository.list({ art: "ma", id: "ma-21" })).find((n) => n.typ === "unterkunft_zugewiesen");
    expect(g, "la cloche du Mitarbeiter est partie").toBeTruthy();
    expect(maZielTab(g.ziel)).toBe("profil");
  });

  it("« Unterkunft freigegeben » (Freigabe au plan) : même destination", () => {
    const { lot } = freigabeGlocken({ entscheidungen: [{ id: "e-21", baustelle: "Speyer Bf", mitarbeiterId: "ma-21",
      mitarbeiterName: "Nils Probe", wahl: "unterkunft", von: "2026-11-23", bis: "2026-11-27", schritt: UNTERKUNFT_SCHRITTE[0] }] });
    expect(lot).toHaveLength(1);
    expect(lot[0].an).toBe("ma:ma-21");
    expect(maZielTab(lot[0].ziel)).toBe("profil");
  });

  it("une cloche de la Disposition (`view` connu d'elle seule) ne change pas de destination chez le Mitarbeiter", () => {
    expect(maZielTab({ view: "postfach" })).toBe("heute");
    expect(maZielTab({ tab: "profil" })).toBe("profil");
    expect(maZielTab({ view: "unterkunft", weekTag: "23.11-29.11.26" })).toBe("plan");   // une Schicht visée garde le Plan
    expect(maZielTab({ view: "unterkunft", tab: "plan" })).toBe("plan");                 // un `tab` explicite gagne toujours
  });

  it("TÉMOIN AUS : clé éteinte = aujourd'hui — « heute » pour la même cloche", async () => {
    _readFromFuerBank({});
    const h = await U.anlegen({ name: "Haus Probe", ort: "Speyer", plaetze: 2 }, "Dispo");
    await U.belegen(h.id, { maId: "ma-21", name: "Nils Probe", bett: "A1", von: "2026-11-23", bis: "2026-11-27" }, "Dispo");
    const g = (await notificationsRepository.list({ art: "ma", id: "ma-21" })).find((n) => n.typ === "unterkunft_zugewiesen");
    expect(g.ziel).toEqual({ view: "unterkunft" });   // la cloche elle-même ne change pas
    expect(maZielTab(g.ziel)).toBe("heute");
    expect(maZielTab({ view: "unterkunft" })).toBe("heute");
  });
});
