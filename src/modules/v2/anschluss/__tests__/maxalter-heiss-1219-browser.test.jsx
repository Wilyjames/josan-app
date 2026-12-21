// C2-PETITS-CORRECTIFS (I22, compte 2) — concept 13.3 : bascule À CHAUD de concept:v2_maxalter_1219 dans QuellenBand.
// Remarque de QUELLEN (compte 1, F33) : maxAlterFuer() était appelé DANS le useMemo de QuellenZeit sans être dans ses
// dépendances → la clé basculée n'agissait qu'au prochain changement de q/stand/L. Ici : vrai React, vrai Chromium
// (outil _chromium.js), on bascule la clé AUS → AN → AUS SANS toucher q/stand/L, on force un rendu du parent : le
// bandeau suit à chaque fois. Données INVENTÉES (_echtWelt.js). TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { appStandMelden } from "src/modules/v2/anschluss/appStand.js";
import { QuellenBand } from "src/modules/v2/anschluss/QuellenBand.jsx";
import { V2_MAXALTER_SCHALTER } from "src/modules/v2/anschluss/maxAlter.js";
import { V2_QUELLEN_ZEIT } from "src/modules/v2/anschluss/quellenZeit.js";
import { alsProfil } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
// concept:v2_echte_daten_1217 absente : QuellenBand est monté directement (l'hôte Teile.jsx teste cette clé), et la lecture
// d'appoint (zusatzAnstossen, imports à la demande qui reposent les droits) ne part pas : seuls q/stand/L du banc comptent.
let karte = { [V2_QUELLEN_ZEIT]: "an" };
schalterLeserSetzen(() => karte);
alsProfil("einsatzleiter");
appStandMelden(echtStand(), { an: () => true, jetzt: () => 29000000 });
let stoss = null;
function Rahmen() { const [n, setN] = useState(0); stoss = () => setN((x) => x + 1); return h("div", { "data-n": n }, h(QuellenBand)); }
createRoot(document.getElementById("wurzel")).render(h(Rahmen));
window.__schalter = (wert) => { karte = { ...karte, [V2_MAXALTER_SCHALTER]: wert }; stoss(); };
`;

let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

const zustand = (p) => p.evaluate(() => ({
  n: document.querySelector("[data-n]")?.getAttribute("data-n"),
  zeit: !!document.querySelector("[data-v2-quellen-zeit]"),
  gueltigkeit: document.querySelector("[data-v2-gueltigkeit]")?.textContent || null,
}));

describe("concept 13.3 — maxAlter : bascule à chaud sans changer q/stand/L", () => {
  it("clé AUS → AN → AUS : le bandeau suit au rendu suivant, sans attendre q/stand/L", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    await p.waitForSelector("[data-v2-quellen-zeit]");
    const aus = await zustand(p);
    expect(aus.zeit).toBe(true);
    expect(aus.gueltigkeit).toMatch(/nicht festgelegt/);   // clé AUS : maxAlter = {} (= avant)

    await p.evaluate(() => window.__schalter("an"));
    await p.waitForFunction(() => document.querySelector("[data-n]")?.getAttribute("data-n") === "1");
    const an = await zustand(p);
    expect(an.n).toBe("1");                                 // un rendu, rien d'autre : q/stand/L inchangés
    expect(an.gueltigkeit).toBeNull();                      // clé AN : la table générée est passée tout de suite

    await p.evaluate(() => window.__schalter("aus"));
    await p.waitForFunction(() => document.querySelector("[data-n]")?.getAttribute("data-n") === "2");
    expect((await zustand(p)).gueltigkeit).toMatch(/nicht festgelegt/);   // retour AUS : à l'identique
    expect(p.fehler).toEqual([]);
  }, 60000);
});
