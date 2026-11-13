// M1.ba-08 · 11.11.2026 — Audit K4 G29 (30 #1, #2, #11) : le Lese-Umschalter de System-Health dit ce qui vaut.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { wirksameLesequelle, kvKopieAus, lesequelleHinweis, PLANUNG_STANDARD } from "../lesequelle.js";

const view = fs.readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");
const planung = fs.readFileSync("src/data/repositories/planung.js", "utf8");

describe("ba-08 · Lese-Umschalter", () => {
  it("#2 : planung sans valeur lit « tables » (la même constante que planung.js), « dual » reste « dual »", () => {
    expect(planung).toMatch(new RegExp(`const TEAM_STANDARD = "${PLANUNG_STANDARD}"`));
    expect(wirksameLesequelle({}, "planung")).toBe("tables");
    expect(wirksameLesequelle({ planung: "dual" }, "planung")).toBe("dual");
    expect(wirksameLesequelle({ planung: "kv" }, "planung")).toBe("kv");
    expect(wirksameLesequelle({}, "chat")).toBe("kv");
    expect(wirksameLesequelle({ chat: "dual" }, "chat")).toBe("kv");
    expect(lesequelleHinweis({}, "planung")).toMatch(/nicht gesetzt — wirksam: tables \(Standard\)/);
  });
  it("#2 : l'écran ne lit plus `(rfMap[d] || \"kv\")` — la valeur absente n'est plus « ✓ KV »", () => {
    expect(view).not.toMatch(/\(rfMap\[d\] \|\| "kv"\)/);
    expect(view).toMatch(/wirksameLesequelle\(rfMap, d\) === "kv"/);
  });
  it("#1 : `<domaine>:kv = aus` — le retour sur KV est annoncé périmé et confirmé, la phrase ne promet plus un rollback sans condition", () => {
    expect(kvKopieAus({ "notifications:kv": "aus" }, "notifications")).toBe(true);
    expect(kvKopieAus({ notifications: "tables" }, "notifications")).toBe(false);
    expect(lesequelleHinweis({ notifications: "tables", "notifications:kv": "aus" }, "notifications")).toMatch(/KV wäre veraltet/);
    expect(view).not.toMatch(/Zurück auf KV = sofortiger Rollback\./);
    expect(view).toMatch(/wert === "kv" && kvKopieAus\(rfMap, domain\)/);
  });
  it("#11 : avant « tables », la Bereitschaft se vérifie d'elle-même", () => {
    expect(view).toMatch(/wert === "tables" && !rfPruef \? await rfPruefen\(\) : rfPruef/);
    expect(view).toMatch(/return pr;/);
  });
});

describe("ba-08 · Werksreset — le texte dit que les données réelles partent (30 #7)", () => {
  it("plus aucun « Test-Eingaben » à l'écran ; la boîte et la carte disent « auch echte »", () => {
    const ohneKommentare = view.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
    expect(ohneKommentare).not.toMatch(/Test-Eingaben/);
    expect(ohneKommentare).toMatch(/echte Eingaben genauso wie Tests/);
    expect(ohneKommentare).toMatch(/alle Bewegungsdaten weg \(auch echte\)/);
  });
});
