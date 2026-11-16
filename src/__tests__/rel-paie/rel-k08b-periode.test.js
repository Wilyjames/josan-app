// Relecture A.rel-paie (K08b) : le repli « tous les Einsätze du chantier » ne doit pas changer la PÉRIODE d'une position.
// Position payée le 20.11 sur BS-A, aucun Einsatz de BS-A en novembre (seulement en octobre), pas de position-mère.
import { describe, it, expect } from "vitest";
import { kraftstoffJeEinsatz, ohneEinsatzEinbuchen, imZeitraum } from "../../modules/statistik/finanzenKraftstoff.js";
const E = (id, baustelle, tag, net) => ({ id, baustelle, date: new Date(tag + "T08:00:00"), net });
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
describe("K08b · période", () => {
  it("novembre : la carte porte les 50 € de novembre (comme la Statistik), octobre n'en porte rien", () => {
    const G = { valid: [E("e1", "BS-A", "2026-10-05", 480), E("e2", "BS-A", "2026-10-06", 480)], fuelBy: {}, netBy: {} };
    const st = { echterKraftstoff: new Set(["BS-A"]), abgeleiteteKosten: [{ kategorie: "kraftstoff", baustelle: "BS-A", datum: "2026-11-20", betrag: 50 }] };
    const fu = kraftstoffJeEinsatz(G, st);
    const karte = (selM) => { const zr = { mode: "monat", selM }; const m = {};
      for (const e of G.valid) if (imZeitraum(iso(e.date), zr)) { const k = e.baustelle; m[k] = m[k] || { fuel: 0 }; m[k].fuel += fu(e); }
      ohneEinsatzEinbuchen(m, fu, (p) => p.baustelle, zr); return Object.values(m).reduce((s, o) => s + o.fuel, 0); };
    expect(karte("2026-10"), "octobre").toBe(0);
    expect(karte("2026-11"), "novembre").toBe(50);
  });
});
