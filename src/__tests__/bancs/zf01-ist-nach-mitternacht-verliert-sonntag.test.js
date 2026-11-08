// AUDIT ZEITERFASSUNG · ZF-01 (Majeur, paie) — banc ROUGE sur la prod a1f95e4a4.
// Une Ist-Zeit qui COMMENCE APRÈS MINUIT d'une Schicht planifiée la veille
// est datée du jour du PLAN : ses minutes vécues tombent sur le samedi,
// le Sonntagszuschlag disparaît. Données inventées.
import { describe, it, expect } from "vitest";
import { zuschlaegeFuer, istEinsatz, ZUSCHLAG_DEF } from "../../lib/lohn.js";

const sd = { zuschlaege: ZUSCHLAG_DEF };
const h = (z, name) => { const p = z.list.find((x) => x.name === name); return p ? (p.h ?? p.stunden) : 0; };

describe("ZF-01 · Ist nach Mitternacht (Schicht Sa 07.11.2026 23:00–07:00)", () => {
  it("Plan : Sonntagszuschlag sur la part du dimanche (témoin, vert)", () => {
    const plan = { von: "23:00", bis: "07:00", net: 450 };
    expect(h(zuschlaegeFuer(sd, plan, "2026-11-07", 20), "Sonntagszuschlag")).toBeGreaterThan(6);
  });
  it("Ist 00:15–07:00 (arrivé en retard, donc dimanche entier) garde son Sonntagszuschlag", () => {
    const plan = { von: "23:00", bis: "07:00", net: 450 };
    const { e } = istEinsatz(plan, { st: "ok", von: "00:15", bis: "07:00" }, "2026-11-07");
    const z = zuschlaegeFuer(sd, e, "2026-11-07", 20);
    // 00:15–07:00 dimanche = 6,75 h − 0,5 h de pause = 6,25 h de SZ attendues.
    expect(h(z, "Sonntagszuschlag")).toBeGreaterThan(6);   // prod : 0 → −62,50 € à 20 €/h, 50 %
  });
  it("Plan dimanche 00:00–08:00, Ist 23:30(samedi)–08:00 : pas de minute lundi", () => {
    const plan = { von: "00:00", bis: "08:00", net: 450 };
    const { e } = istEinsatz(plan, { st: "ok", von: "23:30", bis: "08:00" }, "2026-11-08");
    const z = zuschlaegeFuer(sd, e, "2026-11-08", 20);
    expect(h(z, "Sonntagszuschlag")).toBeGreaterThan(7);    // prod : ~0,5 h (lu dim. 23:30 → lun. 08:00)
  });
});
