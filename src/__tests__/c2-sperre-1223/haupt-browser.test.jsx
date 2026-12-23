// C2-SPERRE (23.12.2026) — le geste « Plansperre ausschalten » dans un vrai navigateur, 360 et 1280. DONNÉES INVENTÉES.
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { css } from "src/styles.js";
import { setDemo } from "src/lib/storage.js";
import * as F from "src/data/backendFlag.js";
import FrageHost from "src/components/FrageHost.jsx";
import PlansperreHaupt from "src/modules/verwaltung/components/PlansperreHaupt.jsx";
import { plansperreHauptAn } from "src/modules/verwaltung/plansperreHaupt1223.js";
setDemo(true); F._readFromFuerBank({ "plansperre.je_funktion": "ein" });
const st = document.createElement("style"); st.textContent = css; document.head.append(st);
window.__rufe = []; window.__toast = []; window.__an = plansperreHauptAn;
const TYPEN = [{ id: "t", name: "Prüfungsschein SiPo", kategorie: "schein", voraussetzungFuerFunktionen: ["100"] }];
const MA = [{ id: "a", name: "Testperson 1", funktionen: ["100 SI"] }];
const DOCS = [{ id: "d", mitarbeiterId: "a", typId: "t", ablaufAm: "2026-01-10", pruefung: { status: "geprueft" } }];
createRoot(document.getElementById("wurzel")).render(h("div", { className: "josan" }, h(FrageHost), h("section", { className: "sec" }, h("div", { className: "sec-b" },
  h(PlansperreHaupt, { typen: TYPEN, mitarbeiter: MA, maDokumente: DOCS, maFunktionen: {}, rolle: "verwaltung", toast: (t) => window.__toast.push(t),
    rpc: async (n, a) => { window.__rufe.push([n, a]); return { an: a.p_an, geaendert: true, gesperrt: 0 }; } })))));
`;
let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

describe("Plansperre insgesamt : le geste", () => {
  it.each([360, 1280])("%i : abandonner ne change rien ; confirmer éteint, la phrase et le bouton suivent ; rien ne déborde", async (breit, ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript); await p.setViewportSize({ width: breit, height: 760 });
    const box = p.locator('[data-testid="plansperre-haupt"]'), knopf = p.locator('[data-testid="plansperre-haupt-knopf"]');
    await expect.poll(() => box.textContent(), { timeout: 8000 }).toContain("Heute gesperrt: 1 Person");
    if (process.env.BILD) await p.screenshot({ path: `${process.env.BILD}/haupt-ein-${breit}.png` });
    await knopf.click(); await p.getByText("Plansperre ausschalten?").waitFor();
    if (process.env.BILD) await p.screenshot({ path: `${process.env.BILD}/haupt-frage-${breit}.png` });
    await p.locator(".frage-bg button", { hasText: "Abbrechen" }).click({ timeout: 5000 });
    expect(await p.evaluate(() => [window.__rufe.length, window.__an()])).toEqual([0, true]);
    await knopf.click(); await p.getByText("Plansperre ausschalten?").waitFor();
    await p.locator(".frage-bg button", { hasText: /^Ausschalten$/ }).click({ timeout: 5000 });
    await expect.poll(() => box.textContent(), { timeout: 5000 }).toContain("Plansperre: aus");
    expect(await box.textContent()).toContain("Kein Nachweis sperrt jemanden");
    expect(await p.evaluate(() => [window.__rufe, window.__an(), window.__toast])).toEqual([[["plansperre_haupt_setzen", { p_an: false }]], false, ["✓ Plansperre ist aus"]]);
    if (process.env.BILD) await p.screenshot({ path: `${process.env.BILD}/haupt-aus-${breit}.png` });
    expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(p.fehler).toEqual([]);
  }, 60000);
});
