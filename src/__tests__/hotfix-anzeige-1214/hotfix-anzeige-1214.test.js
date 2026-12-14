// HOTFIX 14.12.2026 (hotfix:anzeige_1214) — AUS = hier, bit pour bit ; AN = les quatre corrections.
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";

let an = false;
vi.mock("../../lib/hotfixAnzeige1214.js", async (orig) => {
  const m = await orig();
  return { ...m, hotfixAnzeigeAn: () => an, zrHotfix: (zr) => (zr && zr.key === "woche" && an ? { ...zr, satz: m.WOCHE_SATZ_1214 } : zr) };
});
const { zeitraumFenster, ZEITRAEUME, fensterPruefer } = await import("../../modules/zwillingRegler/leitstand/ausnahmen.js");
const { zeitraumSatz, fensterFrei } = await import("../../modules/zwillingRegler/q6/zeitraum.js");
const { satzEnde, WOCHE_SATZ_1214 } = await import("../../lib/hotfixAnzeige1214.js");
const { OFF_PREMIUM_CSS } = await import("../../styles/offPremium1214.js");

beforeEach(() => { an = false; });

describe("③ Diese Woche : seuls les jours clos", () => {
  it("AUS : la fenêtre va jusqu'à aujourd'hui, la phrase d'hier", () => {
    expect(zeitraumFenster("woche", "2026-12-14")).toEqual({ montag: "2026-12-14", bis: "2026-12-14", vorschau: false });
    expect(zeitraumSatz("woche", ZEITRAEUME)).toBe("Diese Woche, nur die Tage bis heute.");
  });
  it("AN : jusqu'à hier ; le lundi, aucun jour de la semaine n'est encore jugé", () => {
    an = true;
    const f = zeitraumFenster("woche", "2026-12-14");
    expect(f).toEqual({ montag: "2026-12-14", bis: "2026-12-13", vorschau: false });
    const p = fensterPruefer(f);
    expect(p({ datum: "2026-12-14" })).toBe(false);
    expect(fensterFrei("w:0", "2026-12-16").bis).toBe("2026-12-15");
    expect(zeitraumSatz("woche", ZEITRAEUME)).toBe(WOCHE_SATZ_1214);
    expect(zeitraumSatz("w:0", ZEITRAEUME)).toBe(WOCHE_SATZ_1214);
  });
  it("AN : la semaine passée et la prévision ne bougent pas", () => {
    an = true;
    expect(zeitraumFenster("vorwoche", "2026-12-14")).toEqual({ montag: "2026-12-07", bis: "2026-12-13", vorschau: false });
    expect(zeitraumFenster("naechste", "2026-12-14")).toEqual({ montag: "2026-12-21", bis: null, vorschau: true });
  });
});

describe("④ une seule fin de phrase", () => {
  it("« 62,5 Std. » ne prend pas de second point ; un chiffre sans point en prend un", () => {
    expect(satzEnde("62,5 Std.")).toBe("62,5 Std.");
    expect(satzEnde("62,5")).toBe("62,5.");
  });
  it("les deux phrases du héros passent par satzEnde, la clé allumée", () => {
    const src = fs.readFileSync("src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx", "utf8");
    expect(src).toContain("hotfixAnzeigeAn() ? satzEnde(std(h.unterSoll))");
    expect(src).toContain("hotfixAnzeigeAn() ? satzEnde(std(h.eng.verlust))");
  });
});

describe("① ② le bandeau", () => {
  it("le style premium : rien sans .off-premium, pas de px hors filets 1px, pas de noir pur", () => {
    for (const regel of OFF_PREMIUM_CSS.split("}").filter((r) => r.includes("{") && !r.trim().startsWith("@media"))) {
      expect(regel).toMatch(/\.off-premium/);
    }
    expect(OFF_PREMIUM_CSS.match(/\b(?!1px)\d+(\.\d+)?px/g)).toBeNull();
    expect(OFF_PREMIUM_CSS).not.toMatch(/#000\b|#000000/i);
    expect(fs.readFileSync("src/styles.js", "utf8")).not.toContain("OFF_PREMIUM"); expect(fs.readFileSync("src/components/OfflineLeiste.jsx", "utf8")).toContain("if (premium) offPremiumStilEinsetzen();");
  });
  it("AUS : la classe et le fond d'hier ; AN : .off-premium, sans fond en ligne ; sans profil, la saisie garée attend", () => {
    const src = fs.readFileSync("src/components/OfflineLeiste.jsx", "utf8");
    expect(src).toContain('const offKlasse = premium ? "off-leiste off-premium no-print" : "off-leiste no-print";');
    expect(src).toContain("const leisteStil = (farbe) => (premium ? undefined : { background: farbe });");
    expect(src).toContain("if (online && premium && ohneProfil()) return null;");
    expect(src).not.toMatch(/style=\{\{ background/);
  });
});

describe("⑤ la Geschäftsführung n'a pas « Mein Tagesbericht »", () => {
  it("la règle est dans tagesberichtMenue, sous la clé, pour chefin seulement", () => {
    const src = fs.readFileSync("src/modules/tagesbericht/schalter.js", "utf8");
    expect(src).toContain('if (haupt === true && !(drole === "chefin" && hotfixAnzeigeAn()) && !menu.includes(TAGESBERICHT_ANSICHT)) neu.push(TAGESBERICHT_ANSICHT);');
  });
});
