// ============================================================
//  COCKPIT-TEST · KAPITEL 16 (K1-COCKPIT-01, Schirm Staging) — K16.8
//  « Fehlende Mengen sind keine Nullwerte ». Am Schirm gefunden:
//  Material-QR › Übersicht (Echtzeit-Übersicht) zeigt für eine Planzeile
//  OHNE Menge « 0 », während der Material-Verlauf « – » zeigt.
//  Ursache: `echtzeitUebersicht` setzt `menge: mengeZahl(v.menge) || 0`
//  (src/modules/material/logic.js:1654). `it.fails` = ROT gefunden.
//  Erfundene Welt, keine echten Namen.
// ============================================================
import { describe, it, expect } from "vitest";
import { echtzeitUebersicht, materialVerlauf, mengeZahl } from "../../modules/material/logic.js";

const tage = (n) => Array.from({ length: 7 }, (_, d) => (d < n ? { uhrzeit: "07:00-15:00", status: "" } : {}));
const plan = [{ tag: "KW48-2026", monday: "2026-11-23", blocks: [{
  titles: ["TEST-COCKPIT Baustelle K16", "", "", "", "", "", ""], days: tage(4), pers: [],
  mat: [{ tag: 3, name: "SH2 Scheibe", artikelId: "", menge: "", status: "", standort: "" }],
}] }];

describe("K16.8 — fehlende Menge bleibt unbekannt, auch in der Echtzeit-Übersicht", () => {
  it("Voraussetzung: die Planzeile hat keine Menge (Verlauf und mengeZahl sagen „unbekannt“)", () => {
    const [v] = materialVerlauf(plan);
    expect(v.name).toBe("SH2 Scheibe");
    expect(mengeZahl(v.menge)).toBeNull();
    expect(echtzeitUebersicht({ weeks: plan }).find((r) => r.material === "SH2 Scheibe")).toBeTruthy();
  });
  it.fails("die Echtzeit-Übersicht zeigt für diese Zeile keine 0 (ROT: heute 0)", () => {
    const zeile = echtzeitUebersicht({ weeks: plan }).find((r) => r.material === "SH2 Scheibe");
    expect(zeile.menge).not.toBe(0);
  });
});
