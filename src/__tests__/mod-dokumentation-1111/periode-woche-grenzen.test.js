// ============================================================
//  mod-dokumentation 12 (11.11.2026) — LA SEMAINE N'ÉTAIT JAMAIS BORNÉE.
//
//  S115-8 a borné le MOIS (« 2026-13 » donnait une fenêtre de janvier 2027).
//  La clé de semaine `2026-W99`, acceptée par la même fonction (une recette,
//  une archive, une porte peuvent la porter), partait sans garde : elle
//  rendait la fenêtre du 15.11.2027 sous le nom d'une demande de 2026 — une
//  pièce d'une AUTRE année, sans un mot. Une semaine hors 1..53 n'est pas une
//  semaine : on retombe sur celle d'aujourd'hui, comme toute date illisible
//  (contrat de la fonction : « jamais null »).
// ============================================================
import { describe, it, expect } from "vitest";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";

const JETZT = new Date(2026, 10, 11, 12);   // mercredi 11.11.2026, KW 46

describe("periodeSpanne — la clé de semaine", () => {
  it("une clé valable rend son lundi et son dimanche", () => {
    expect(periodeSpanne({ art: "woche", datum: "2026-W37" }, JETZT)).toMatchObject({ von: "2026-09-07", bis: "2026-09-13", schluessel: "2026-W37", label: "KW 37/2026" });
    expect(periodeSpanne({ art: "woche", datum: "2026-W1" }, JETZT)).toMatchObject({ von: "2025-12-29", bis: "2026-01-04", schluessel: "2026-W01" });
    expect(periodeSpanne({ art: "woche", datum: "2026-W53" }, JETZT)).toMatchObject({ von: "2026-12-28", bis: "2027-01-03", schluessel: "2026-W53" });
  });

  it("W0, W54, W99 : la semaine d'aujourd'hui, jamais une autre année", () => {
    for (const k of ["2026-W0", "2026-W54", "2026-W99"])
      expect(periodeSpanne({ art: "woche", datum: k }, JETZT), k).toMatchObject({ von: "2026-11-09", bis: "2026-11-15", schluessel: "2026-W46" });
  });

  it("aucune date : la semaine d'aujourd'hui (elle rendait celle du 1er du mois), comme « Tag » rend aujourd'hui", () => {
    expect(periodeSpanne({ art: "woche", datum: "" }, JETZT)).toMatchObject({ von: "2026-11-09", bis: "2026-11-15", schluessel: "2026-W46" });
    expect(periodeSpanne({ art: "woche", datum: null }, JETZT)).toMatchObject({ von: "2026-11-09", bis: "2026-11-15" });
    expect(periodeSpanne({ art: "tag", datum: "" }, JETZT)).toMatchObject({ von: "2026-11-11", bis: "2026-11-11" });
  });

  it("un mois (« 2026-09 ») garde la semaine de son 1er jour, comme avant", () => {
    expect(periodeSpanne({ art: "woche", datum: "2026-09" }, JETZT)).toMatchObject({ von: "2026-08-31", bis: "2026-09-06" });
  });

  it("un jour garde sa semaine, comme avant", () => {
    expect(periodeSpanne({ art: "woche", datum: "2026-09-11" }, JETZT)).toMatchObject({ von: "2026-09-07", bis: "2026-09-13" });
  });
});
