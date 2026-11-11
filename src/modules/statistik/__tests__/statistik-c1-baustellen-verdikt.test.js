// ============================================================
//  statistik C1 (10.11.2026) — LE COCKPIT COMPTAIT « + » UN CHANTIER QUI
//  N'A NI RECETTE NI COÛT.
//
//  GfCockpit.jsx : `if (z.erloesFehlt) ohneErloes++ ; else if (z.defizit)
//  minus++ ; else plus++`. Une Baustelle planifiée dont rien n'est encore
//  confirmé (Erlös 0 €, Kosten 0 €) n'est ni « erloesFehlt » ni « defizit » :
//  elle tombait dans le `else`. Même monde, deux écrans :
//     Rentabilität  : BS-Geplant « ⚪ unvollständig » (marge non calculable)
//     GF-Cockpit    : « Baustellen + : 2 »            (attendu 1)
//  Le compte vit désormais dans la Statistik (`baustellenVerdikt`), et le
//  Cockpit le lit. Monde inventé et anonyme.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { rentabilitaetJeBaustelle } from "../logic.js";
import { pilotUebersicht } from "../wirtschaft.js";
import { baustellenVerdikt } from "../firmenkosten.js";

const e = (id, baustelle) => ({ id, date: "2026-11-03", baustelle, kunde: "Kunde Muster", wi: "2026-W45", tag: "Di", wirk: { zaehlt: true } });
const rent = rentabilitaetJeBaustelle({
  einsaetze: [e("e1", "BS-Plus"), e("e2", "BS-Minus"), e("e3", "BS-Wartet"), e("e4", "BS-Geplant")],
  lohnBy: { e1: 600, e2: 900, e3: 500 }, erloes: { e1: 1000, e2: 600 }, periode: "monat", ankerIso: "2026-11-01",
});

describe("statistik C1 — un verdict par chantier, compté une fois", () => {
  it("① quatre chantiers, quatre verdicts : +, −, attend sa facture, rien à juger", () => {
    expect(baustellenVerdikt(rent.zeilen)).toEqual({ plus: 1, minus: 1, ohneErloes: 1, ohneBewegung: 1 });
  });

  it("② le chantier sans recette ni coût n'est pas « + » — l'écran Rentabilität le tient « unvollständig »", () => {
    const geplant = rent.zeilen.find((z) => z.baustelle === "BS-Geplant");
    expect([geplant.erloes, geplant.kosten, geplant.marge, geplant.defizit, geplant.erloesFehlt]).toEqual([0, 0, null, false, false]);
    const stufe = Object.fromEntries(pilotUebersicht({ zeilen: rent.zeilen, entscheidungen: [] }).rows.map((r) => [r.baustelle, r.status.stufe]));
    expect(stufe["BS-Geplant"]).toBe("unvollstaendig");
    expect(stufe["BS-Plus"]).toBe("gruen");
  });

  it("③ les quatre compteurs refont le nombre de chantiers — aucun ne disparaît", () => {
    const v = baustellenVerdikt(rent.zeilen);
    expect(v.plus + v.minus + v.ohneErloes + v.ohneBewegung).toBe(rent.zeilen.length);
    expect([v.minus, v.ohneErloes]).toEqual([rent.summe.defizitaer, rent.summe.erloesFehlt]);
    expect(baustellenVerdikt(null)).toEqual({ plus: 0, minus: 0, ohneErloes: 0, ohneBewegung: 0 });
  });

  it("④ le Cockpit lit ce compte et n'en tient plus un second", () => {
    const gf = readFileSync(fileURLToPath(new URL("../../koordination/components/GfCockpit.jsx", import.meta.url)), "utf8");
    expect(gf).toContain("baustellenVerdikt(jahr ? jahr.res.zeilen : [])");
    expect(gf).not.toMatch(/if \(z\.defizit\) minus\+\+; else plus\+\+/);
  });
});
