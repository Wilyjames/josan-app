// A4 · 24.12.2026 — ORDRE DU CHEF : « on ne peut plus rogner le Beleg avant l'envoi ». Avec kraftstoff:mehrere_belege_1201 (production), CHAQUE Beleg a des Teile : sa Prüfung est celle de
// Teilbelege.jsx, qui n'avait ni ✂, ni un premier lien 📎 qui compte comme ouvert, ni mémoire. Vrai Chromium, magasin démo, données INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { MEM, setDemo } from "src/lib/storage.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { TeilbelegePruefung } from "src/modules/kraftstoff/components/Teilbelege.jsx";
for (const k of Object.keys(MEM)) delete MEM[k];
setDemo(true);
const an = (k) => { _readFromFuerBank(k); schalterLeserSetzen(() => k); };
an({ "kraftstoff:mehrere_belege_1201": "an", ...(window.__ohneSchere ? {} : { "kraftstoff:beleg_zuschneiden_1208": "an" }) });
const c = document.createElement("canvas"); c.width = 300; c.height = 600; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 300, 600); x.fillStyle = "#000"; x.fillText("SUMME 62,40", 40, 80);
for (const id of ["f1", "f2"]) MEM["file:" + id] = { name: id + ".jpg", type: "image/jpeg", data: c.toDataURL("image/jpeg") };
const teil = (id, f) => ({ id, dateien: [f], dateienSha256: [], betrag: 30, ocrBetrag: null, ocrTickets: [], ocrNichtGelesen: [], status: "eingereicht", createdAt: "2026-12-20T07:00:00.000Z" });
const a = { id: "a1", transaktion: { id: "t1", betrag: 60 }, beleg: { id: "b1", transaktionId: "t1", status: "eingereicht", betragGesendet: 60, belegBetrag: 60, dateien: ["f1", "f2"], teile: [teil("p1", "f1"), teil("p2", "f2")] } };
window.__geprueft = [];
function Rahmen() { const [n, setN] = useState(0);
  return h("div", null, h("button", { id: "neu", onClick: () => setN(n + 1) }, "neu"),
    h(TeilbelegePruefung, { key: n, a, drole: "kraftstoff", toast: () => {}, belegTeilPruefen: async (r) => { window.__geprueft.push(r.teilId); return { betragGeprueft: 30 }; }, belegTeilAblehnen: async () => {}, belegAbschliessen: async () => {} })); }
createRoot(document.getElementById("wurzel")).render(h(Rahmen));
`;
let C, skript; beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 180000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });
const teil = (p, i) => p.locator('[data-anker="kraftstoff.teilbeleg"]').nth(i), knopf = (p, i) => teil(p, i).locator('[data-anker="kraftstoff.teilbeleg-pruefen"]');

describe("Prüfung eines Belegs mit Teilbelegen", () => {
  it("✂ bei jedem Tankbeleg ; der erste Link zählt als geöffnet, nur für seinen Beleg, und bleibt es", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript); await teil(p, 0).waitFor();
    for (const i of [0, 1]) { expect(await teil(p, i).locator('[data-anker="kraftstoff.zuschnitt-oeffnen"]').count(), "✂ fehlt").toBe(1); expect(await knopf(p, i).isDisabled()).toBe(true); }
    await teil(p, 0).locator(".kf-datei .linkbtn").first().click();
    await expect.poll(() => knopf(p, 0).isDisabled()).toBe(false); expect(await knopf(p, 1).isDisabled()).toBe(true);
    await p.evaluate(() => document.getElementById("neu").click());
    await expect.poll(() => knopf(p, 0).isDisabled()).toBe(false);
    await p.evaluate(() => document.querySelector('[data-anker="kraftstoff.teilbeleg-pruefen"]').click()); await expect.poll(() => p.evaluate(() => window.__geprueft)).toEqual(["p1"]);
    await p.evaluate(() => document.querySelectorAll('[data-anker="kraftstoff.zuschnitt-oeffnen"]')[1].click());
    await expect.poll(() => p.getByRole("button", { name: /Als PDF speichern/ }).count(), { timeout: 15000 }).toBe(1);
    expect(p.fehler).toEqual([]);
  }, 90000);
});
