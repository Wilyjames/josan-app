// Le crochet des écrans, dans un vrai navigateur : la file tout de suite, les cas calculés ensuite, rien d'un autre profil, tout s'arrête à la fermeture.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { useListe } from "src/modules/zwillingNeu/kern/useListe.js";
import { BEISPIEL_TEILE as B } from "src/modules/zwillingNeu/kern/beispiel.js";
window.zu = []; window.gerechnet = [];
const porten = (profil) => ({ wer: "b|" + profil, laden: async () => ({ teile: [] }), ruhe: (f) => { const t = setTimeout(f, 60); return () => clearTimeout(t); }, lauf: ({ fertig }) => ({
  start: async () => { window.gerechnet.push(profil); if (profil === "einsatzleiter") fertig({ K: { jetzt: Date.now(), werte: new Map([["FAELLE", B.FAELLE], ["DRAN", B.DRAN]]) }, nichtGelesen: [] }); }, geaendert() {}, halt() { window.zu.push(profil); } }) });
window.bilder = [];
const Probe = ({ profil }) => { const l = useListe(profil, { porten }); window.bilder.push({ profil, ids: [...l.eintraege, ...l.danach].map((e) => e.id), ng: l.nichtGelesen, stand: l.stand }); return h("p", null, l.eintraege.length); };
const W = createRoot(document.getElementById("wurzel")); window.zeig = (profil) => W.render(profil ? h(Probe, { profil }) : null);
`;
const FEHLT = "Berechnete Fälle der Woche";
let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

describe("useListe", () => {
  it("sofort die Liste der App, dann die berechneten Fälle ; ein anderes Profil erbt nichts ; zu ist zu", async () => {
    expect(C.grund || "").toBe(""); const p = await C.seite(skript); expect(p.fehler).toEqual([]);
    await p.evaluate(() => window.zeig("einsatzleiter")); await p.waitForFunction(() => window.bilder.some((b) => b.stand && b.stand.frisch), null, { timeout: 5000 });
    const b = await p.evaluate(() => window.bilder); expect(b[0].ng).toContain(FEHLT); expect(b[0].ids).toEqual([]);
    const l = b[b.length - 1]; expect(l.ids).toContain("niemand-musterstadt-nord"); expect(l.stand).toMatchObject({ frisch: true, rechnet: false }); expect(l.ng).not.toContain(FEHLT);
    await p.evaluate(() => { window.bilder.length = 0; window.zeig("fuhrpark"); }); await p.waitForFunction(() => window.gerechnet.includes("fuhrpark"));
    for (const x of await p.evaluate(() => window.bilder)) { expect(x.ids).toEqual([]); expect(x.ng).toContain(FEHLT); } expect(await p.evaluate(() => window.zu)).toEqual(["einsatzleiter"]);
    await p.evaluate(() => { window.bilder.length = 0; window.zeig("mitarbeiter"); }); await p.waitForFunction(() => window.bilder.length > 0); const m = await p.evaluate(() => window.bilder[0]); expect(m.stand).toBe(null); expect(m.ng).toContain("Deine Schichten");
    await p.evaluate(() => window.zeig(null)); await p.waitForTimeout(120); expect(await p.evaluate(() => window.gerechnet)).toEqual(["einsatzleiter", "fuhrpark"]); expect(p.fehler).toEqual([]); await p.close();
  }, 60000);
});
