// 17.11.2026 · décision du propriétaire (QCM) : le Feiertagszuschlag porte sur TOUTE la Schicht qui commence
// le jour férié, et sur rien pour celle qui commence la veille — dès le 01.10.2026, comme les Nachweise d'octobre.
// Elle passe devant « stundengenau » (12.11). Clé lohn:fz_ganze_schicht_okt_1117 — AUS = le calcul d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { normSd, netMinutes, zuschlaegeFuer } from "../../lib/lohn.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { FZ_GANZE_SCHICHT_OKT_SCHALTER, feiertagStundengenauSetzen } from "../../lib/lnOptimierung.js";

const sd = normSd({});
const fz = (tag, von, bis) => { const date = new Date(tag + "T00:00:00"); const net = netMinutes(von, bis, date);
  const l = zuschlaegeFuer(sd, { von, bis, net, date, name: "Bank Fritz" }, date, 20).list.find((x) => x.name === "Feiertagszuschlag"); return l ? l.h : 0; };

afterEach(() => { lohnEntscheidSetzen(FZ_GANZE_SCHICHT_OKT_SCHALTER, null); feiertagStundengenauSetzen(null); });

describe("FZ : toute la Schicht qui commence le férié, dès le 01.10.2026", () => {
  it("AN : Schicht du 03.10.2026 21:00–06:00 (8,5 h nettes) → 8,5 h de FZ", () => {
    lohnEntscheidSetzen(FZ_GANZE_SCHICHT_OKT_SCHALTER, true);
    expect(fz("2026-10-03", "21:00", "06:00")).toBe(8.5);
  });
  it("AN : Schicht de la veille, 02.10.2026 21:00–06:00 → aucun FZ", () => {
    lohnEntscheidSetzen(FZ_GANZE_SCHICHT_OKT_SCHALTER, true);
    expect(fz("2026-10-02", "21:00", "06:00")).toBe(0);
  });
  it("AN : passe devant « stundengenau » allumé", () => {
    lohnEntscheidSetzen(FZ_GANZE_SCHICHT_OKT_SCHALTER, true); feiertagStundengenauSetzen(true);
    expect(fz("2026-10-03", "21:00", "06:00")).toBe(8.5);
    expect(fz("2026-10-02", "21:00", "06:00")).toBe(0);
  });
  it("AN : un jour ordinaire d'octobre n'a pas de FZ", () => {
    lohnEntscheidSetzen(FZ_GANZE_SCHICHT_OKT_SCHALTER, true);
    expect(fz("2026-10-13", "08:00", "16:30")).toBe(0);
  });
  it("AUS (défaut) : octobre reste au prorata des heures du férié", () => {
    lohnEntscheidSetzen(FZ_GANZE_SCHICHT_OKT_SCHALTER, false);
    expect(fz("2026-10-03", "21:00", "06:00")).toBe(3);
    expect(fz("2026-10-02", "21:00", "06:00")).toBeGreaterThan(0);
  });
});
