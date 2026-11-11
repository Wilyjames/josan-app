// ============================================================
//  REVUE gemeinsam 11.11.2026 · R6 — LA KW 53 N'EXISTE QUE DANS LES ANNÉES QUI L'ONT.
//  `kwAus` acceptait « 2025-W53 » (2025 n'a que 52 semaines ISO) : en-tête « KW 53 · 29.12.–04.01.2026 »
//  et liste vide (aucune date n'a cette KW). Voulu : refusée comme « 2026-W99 » (audit b656d07715).
// ============================================================
import { describe, it, expect } from "vitest";
import { kwAus, kwSchluessel, kwLabel, kwVon, navReduzieren } from "../../modules/gemeinsam/modulNavigation.js";
import { zustandLesen } from "../../modules/gemeinsam/modulNavigation.js";

describe("kwAus · KW 53", () => {
  it("2025-W53 et {2025,53} refusées ; 2026-W53 et 2020-W53 acceptées (années à 53 semaines)", () => {
    expect(kwAus("2025-W53")).toBeNull();
    expect(kwAus({ jahr: 2025, kw: 53 })).toBeNull();
    expect(kwLabel("2025-W53")).toBe("");
    expect(kwAus("2026-W53")).toEqual({ jahr: 2026, kw: 53 });
    expect(kwAus({ jahr: 2020, kw: 53 })).toEqual({ jahr: 2020, kw: 53 });
    expect(kwSchluessel(kwVon("2026-12-31"))).toBe("2026-W53");
    expect(kwSchluessel(kwVon("2025-12-31"))).toBe("2026-W01");
  });
  it("gardée sur l'appareil ou posée par setKw : retombe sur rien (pas d'en-tête fantôme)", () => {
    const sp = { getItem: () => JSON.stringify({ filter: {}, gruppe: null, kw: "2025-W53" }) };
    expect(zustandLesen("x", {}, sp).kw).toBeNull();
    expect(navReduzieren({ kw: null }, { typ: "kw", wert: "2025-W53" }).kw).toBeNull();
  });
});
