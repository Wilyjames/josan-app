// ============================================================
//  R3.4 · 28.10.2026 — ECRAN-TEST (4)–(6): `glocke_senden` beim Öffnen von
//  qm/abweichungen 8×, auditmappe 4×, projekte 3×, postfach 1×, msgs 1×,
//  Statistik/Rentabilität 4×, Start nach dem Login 1×.
//  Quelle: nicht die Ansichten (dort nur Gesten), sondern die Wächter der
//  Shell, das Wirtschaftscockpit und der Ablauf-Pass. EIN Mechanismus für
//  „schon da“: Perfs `serverHatSchon` (glocke_unveraendert_lesen, R3.4 P2) in
//  sende/sendeAlle — seine Bank gilt; hier bleibt, was dieser Lot dazu tut:
//   ④ waechterTor: ein Refus von Rechts wegen wird nicht automatisch
//     wiederholt (8 → 4 → 3 → 1 in der jeweils offenen Ansicht); eine Panne
//     wie vorher ;
//   ⑤ Material/Koordination setzen die Signatur nach einem Refus nicht zurück ;
//     die Wächter senden als Lot über `sendeAlle` (dort greift die Prüfung).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { waechterTor, istVerweigerung } from "../waechterTor.js";

describe("R3.4 · keine Glocke ohne Geste", () => {
  it("④ waechterTor: Refus → kein automatischer zweiter Tour; Panne → wie vorher", async () => {
    let t = 0;
    const tor = waechterTor({ jetztMs: () => t });
    let n = 0;
    const refus = () => { n++; throw new Error("glocke_senden: bank: blockiert"); };
    await tor.lauf("s1", refus).catch(() => {});
    expect(await tor.lauf("s1", refus)).toBe(false);
    expect(n).toBe(1);
    expect(istVerweigerung(new Error("permission denied for function glocke_senden"))).toBe(true);
    expect(istVerweigerung({ code: "42501", message: "x" })).toBe(true);
    expect(istVerweigerung(new Error("Failed to fetch"))).toBe(false);
    let m = 0;
    const panne = () => { m++; throw new Error("Failed to fetch"); };
    await tor.lauf("s2", panne).catch(() => {});
    await tor.lauf("s2", panne).catch(() => {});
    expect(m).toBe(2);
  });

  it("⑤ Wächter senden als Lot über sendeAlle; Material/Koordination wiederholen keinen Refus", () => {
    const dateien = ["abwesenheit/components/AbwesenheitWaechter.jsx", "fuhrpark/components/FuhrparkWaechter.jsx",
      "koordination/components/KoordinationWaechter.jsx", "kraftstoff/components/KraftstoffWaechter.jsx",
      "material/components/MaterialWaechter.jsx", "unterkunft/components/UnterkunftWaechter.jsx"];
    for (const d of dateien)
      expect(readFileSync("src/modules/" + d, "utf8"), d).toMatch(/notificationsRepository\.sendeAlle\(/);
    for (const d of ["material/components/MaterialWaechter.jsx", "koordination/components/KoordinationWaechter.jsx"])
      expect(readFileSync("src/modules/" + d, "utf8"), d).toMatch(/!istVerweigerung\(e\)\) zuletzt\.current = null/);
    const repo = readFileSync("src/modules/notifications/repository.js", "utf8");
    expect(repo, "EIN Mechanismus").toMatch(/await serverHatSchon\(offen[,)]/);   // notfall-sakra tour 3 : serverHatSchon(offen, vorab) garde le bericht à blanc ; un seul mécanisme, même appel
    expect(repo).not.toMatch(/nurUnbekannte|nurNeue/);
  });
});
