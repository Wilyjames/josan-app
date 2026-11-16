// R3.3 · F5 (Koordinator, 27.10.2026) — Präsenz-Kontrolle (Durchführung): jede
// korrigierte Ist-Zeit bekam st:"ok" und ging damit freigegeben in den Lohn,
// auch für Profile ohne sonder.ist_freigabe (Einsatzleitung, Teamleiter).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istMarkeNachKorrektur, IST_MARKE_OK } from "../../zeitbefund/abrechnung.js";
import { istEinsatz } from "../../../lib/lohn.js";

describe("R3.3 F5 Präsenz-Kontrolle: Freigabe nur mit Freigaberecht", () => {
  it("Lohn (Freigaberecht) gibt mit der Korrektur frei", () => {
    expect(istMarkeNachKorrektur({ rolle: "lohn", vorher: null, von: "07:00", bis: "16:00" })).toBe(IST_MARKE_OK);
  });
  it("Einsatzleitung: geänderte Zeit ist nicht freigegeben, der Lohn nimmt den Plan", () => {
    const st = istMarkeNachKorrektur({ rolle: "einsatzleiter", vorher: { von: "07:00", bis: "15:00", st: "ok" }, von: "07:00", bis: "19:00" });
    expect(st).toBe("offen");   // 06.11.2026 · ZF-04 : la marque perdue devient « offen » (à trancher), toujours non payée (ligne suivante)
    expect(istEinsatz({ von: "07:00", bis: "15:00", net: 450 }, { von: "07:00", bis: "19:00", ...(st ? { st } : {}) }).ist).toBe(false);
  });
  it("Einsatzleitung ohne echte Änderung behält eine bestehende Freigabe", () => {
    expect(istMarkeNachKorrektur({ rolle: "einsatzleiter", vorher: { von: "07:00", bis: "15:00", st: "ok" }, von: "07:00", bis: "15:00" })).toBe(IST_MARKE_OK);
  });
  it("der Schirm schreibt die Marke über diese Regel, nicht mehr fest „ok“", () => {
    const src = readFileSync(new URL("../components/PraesenzKontrolle.jsx", import.meta.url), "utf8");
    expect(src).toContain("istMarkeNachKorrektur({ rolle: drole, vorher: jetzt[pk] || null, von: nv, bis: nb, plan: p.geplant || null })");   // ZF-04 : avec le plan
    expect(src).not.toContain('[pk]: { ...(jetzt[pk] || {}), st: "ok",');
  });
});
