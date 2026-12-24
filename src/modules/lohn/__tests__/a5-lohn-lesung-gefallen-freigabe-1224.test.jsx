// A5 · 24.12.2026 — une lecture tombée ferme aussi la Freigabe ; la phrase dit laquelle, de quand sont les montants, et relit.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lohnSperreVon, grundlageFehlerText, LOHN_QUELLEN } from "../abzugSperre.js";
import { lohnStandMerken, lohnStandLesen, lohnStandText } from "../lohnStand.js";
import LohnSperreBand from "../components/LohnSperreBand.jsx";

const html = (sperre) => renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}><LohnSperreBand sperre={sperre} /></QueryClientProvider>);
beforeEach(() => { const m = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }); });
afterEach(() => vi.unstubAllGlobals());

describe("lecture tombée : la Freigabe se ferme et le dit", () => {
  it("la phrase nomme chaque source en allemand, jamais la clé", () => {
    const s = lohnSperreVon({ leseFehler: { key: "state:antraege" }, gefallen: ["state:antraege", "app:stammdaten"] });
    expect(s).toMatchObject({ art: "fehler", detail: "state:antraege", benannt: true });
    expect(s.text).toMatch(/^Nicht gelesen: Anträge, Stammdaten\. .*Freigabe, Export, Abzug und Abschluss gesperrt/);
    for (const k of LOHN_QUELLEN) { const t = grundlageFehlerText([k]); expect(t).not.toMatch(/state:|app:/); expect(t, k).not.toContain("Weitere Daten"); }
    expect(lohnSperreVon({ leseFehler: { key: "state:nachweis" } }).text).toMatch(/^Nicht gelesen: /);
  });
  it("l'heure : la plus ancienne des lectures ; jamais lue, la phrase le dit", () => {
    expect(html({ art: "fehler", text: "x" })).toContain("noch nie vollständig gelesen");
    const t = new Date(2026, 11, 24, 1, 5).getTime();
    lohnStandMerken([t + 60000, t]); expect(lohnStandLesen()).toBe(t);
    lohnStandMerken([0]); expect(lohnStandLesen(), "une lecture jamais aboutie ne date rien").toBe(t);
    expect(lohnStandText(t)).toContain("24.12.2026 um 01:05 Uhr");
    const h = html({ art: "fehler", text: "Nicht gelesen: Anträge." });
    expect(h).toContain("Nicht gelesen: Anträge."); expect(h).toContain("01:05 Uhr"); expect(h).toContain("Noch einmal laden");
  });
  it("tout est lu, ou la lecture court encore : pas de bandeau", () => { expect(html(null)).toBe(""); expect(html({ art: "laedt", text: "x" })).toBe(""); });
  it("l'écran : une ligne et toutes les lignes passent par la même porte que les exports", () => {
    const src = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
    const i = src.indexOf('"freigeben", () => freigeben(name, auszahlung, A)'); expect(src.slice(i, i + 200)).toMatch(/if \(abzugGesperrt\(\)\) return;/);
    expect(src).toMatch(/vorher=\{async \(\) => !abzugGesperrt\(\) && planTor\(/);
    expect(src).toMatch(/lesung=\{abzugSperre && abzugSperre\.art === "fehler" \? tt\(abzugSperre\.text\) : ""\}/); expect(src).toContain("vorab = lesung || (blind && vorabGrund ? tt(SATZ_UNGELESEN) : vorabGrund)");   // Z4 (24.12) : la lecture tombée passe toujours en premier
    expect(src).toContain("disabled={gesperrt || wartet}");
  });
});
