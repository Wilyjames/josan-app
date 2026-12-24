// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (c) — la carte du jour : ponctualité et
//  statut (maquette MA-App v21 : d<=0 pünktlich, d<=5 knapp, sinon
//  « verspätet +d′ » ; 5 = puenktlichkeit.toleranzMinuten, LU, pas copié).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { checkinStatusStufe, aktuellerStatus, CHECKIN_STATUS } from "../checkinStatus.js";
import { NOTATION_REGELN_STANDARD } from "../../notation/logic.js";
import { berlinZeit } from "../../../lib/dates.js";

describe("checkinStatusStufe", () => {
  it("pünktlich ≤ 0, knapp ≤ toleranzMinuten, verspätet +n′", () => {
    expect(checkinStatusStufe(-12).label).toBe("pünktlich");
    expect(checkinStatusStufe(0).label).toBe("pünktlich");
    expect(checkinStatusStufe(1).label).toBe("knapp");
    expect(checkinStatusStufe(5).label).toBe("knapp");
    expect(checkinStatusStufe(6)).toEqual({ stufe: "verspaetet", label: "verspätet · 6 Min." });
    expect(checkinStatusStufe(null).label).toBe("pünktlich");
  });
  it("le seuil est celui de la notation (un seul chiffre) et suit une règle changée", () => {
    expect(NOTATION_REGELN_STANDARD.puenktlichkeit.toleranzMinuten).toBe(5);
    expect(checkinStatusStufe(8, 10).label).toBe("knapp");
    expect(fs.readFileSync("src/modules/antraege/checkinStatus.js", "utf8")).toMatch(/puenktlichkeit\.toleranzMinuten/);
  });
});

describe("aktuellerStatus · les trois statuts de la maquette", () => {
  it("le dernier geste fait", () => {
    expect(CHECKIN_STATUS.map((s) => s.label)).toEqual(["🚗 Unterwegs", "🟢 Vor Ort", "🏁 Feierabend"]);   // HF11 (17.11.2026, propriétaire) : la majuscule allemande, partout
    expect(CHECKIN_STATUS.map((s) => s.toast)).toEqual(["🚗 Unterwegs gemeldet", "🟢 Vor Ort gemeldet", "🏁 Feierabend gemeldet"]);
    expect(aktuellerStatus(null)).toBeNull();
    expect(aktuellerStatus({ unterwegsAm: "x" })).toBe("unterwegs");
    expect(aktuellerStatus({ unterwegsAm: "x", vorOrtAm: "y" })).toBe("vorort");
    expect(aktuellerStatus({ vorOrtAm: "y", feierabendAm: "z" })).toBe("feierabend");
  });
  it("l'écran : « vor Ort » passe par checkinBuchen (ses gardes) AVANT le statut ; aucune clef state:anwesen", () => {
    const src = fs.readFileSync("src/modules/antraege/components/MaSonstigeAntraege.jsx", "utf8");
    const i = src.indexOf("await sa.checkinBuchen(");
    const j = src.indexOf('await melden(s, "vorort")');
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
    const mod = fs.readFileSync("src/modules/antraege/checkinStatus.js", "utf8");
    expect(mod).not.toMatch(/["'`]state:anwesen|sSet\(|sGet\(/);
  });
});

describe("MA-1 24.12.2026 · le check-in dit le jour ET l'heure de l'arrivée", () => {
  it("heure de Berlin, hiver et été ; les deux lignes « gemeldet » passent par là", () => {
    expect(berlinZeit("2026-12-24T06:55:00.000Z")).toBe("24.12.2026, 07:55"); expect(berlinZeit("2026-07-01T04:58:00.000Z")).toBe("01.07.2026, 06:58");
    const zeilen = fs.readFileSync("src/modules/antraege/components/MaSonstigeAntraege.jsx", "utf8").split("\n").filter((z) => /className="checkin-ok"/.test(z) && /gemeldet/.test(z));
    expect(zeilen).toHaveLength(2); for (const z of zeilen) { expect(z).toMatch(/berlinZeit\((planOrt\.ts|ci\.am)\)/); expect(z).not.toContain("tagLbl("); }
  });
});
