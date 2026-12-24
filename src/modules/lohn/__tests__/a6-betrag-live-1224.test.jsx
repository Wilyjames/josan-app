// 24.12.2026 · A6 — die Frage « Lohn freigeben? » sagt selbst, dass sich ein Betrag geändert hat, bevor jemand Ja tippt.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BetragLive from "../betragLive.jsx";
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("Betrag ändert sich, während die Frage offen ist", () => {
  it("zeigt den Satz der Prüfung, sonst nichts", () => {
    expect(renderToStaticMarkup(createElement(BetragLive, { satz: () => "Inzwischen geändert: Anna: 640 € → 256 €." }))).toContain("⚠ Inzwischen geändert: Anna: 640 € → 256 €.");
    expect(renderToStaticMarkup(createElement(BetragLive, { satz: () => null }))).toBe('<div role="alert" data-anker="lohn.betrag_geaendert"></div>');
  });
  it("beide Fragen tragen dieselbe Prüfung wie das Ja, und lesen neu", () => {
    const L = lies("../components/LohnBereich.jsx"), S = lies("../components/SammelFreigabeKnopf.jsx");
    expect(L).toContain("<BetragLive frisch={monatFrisch} satz={() => betragAnders([A])} />");
    expect(L).toContain("sperre: abzugSperre }); standGemalt(); });");
    expect(L).toContain("frisch={monatFrisch} geaendert={(ids) => betragAnders(");
    expect(S).toContain("<BetragLive frisch={frisch} satz={() => geaendert(ids)} />");
    expect(S.indexOf("const anders = geaendert ?"), "die Prüfung nach dem Ja bleibt").toBeGreaterThan(S.indexOf("<BetragLive"));
  });
});
