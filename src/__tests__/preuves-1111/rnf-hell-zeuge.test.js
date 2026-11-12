// Témoin CLAIR du hotfix dark (reste-non-fait 16:48Z) : la feuille sombre n'agit que sous [data-theme=dark], donc en CLAIR
// l'app doit être identique au pixel entre base et tête. Profil chefin, thème clair posé par le VRAI bouton, 1280×800.
// Écrans : RNF_ZEUGE (défaut plan/kw46-2026, monat, fuel/kw46-2026). Capture PNG + sha256 dans RNF_AUS ; la comparaison
// base/tête se fait hors banc (pngjs), après les deux passages.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-hell-zeuge");
let W;
beforeAll(async () => { fs.mkdirSync(AUS, { recursive: true }); W = await weltStarten(); }, 600000);
afterAll(async () => { if (W) await W.stoppen(); });
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

describe("Témoin clair · captures base/tête", () => {
  it("chefin clair 1280", async () => {
    const page = await W.anmelden("chefin", { width: 1280, height: 800 });
    await warten(3000);
    for (let n = 0; n < 2; n++) { const t = await page.evaluate(() => document.documentElement.dataset.theme || "light"); if (t !== "dark") break;
      await page.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); }); await warten(800); }
    expect(await page.evaluate(() => document.documentElement.dataset.theme || "light"), "témoin : clair").not.toBe("dark");
    const liste = (process.env.RNF_ZEUGE || "plan/kw46-2026,monat,fuel/kw46-2026").split(",");
    const zeilen = [];
    for (const e of liste) {
      await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, "/" + e);
      await warten(2500);
      const datei = path.join(AUS, "hell-" + e.replace(/\W+/g, "_") + ".png");
      const buf = await page.screenshot({ path: datei, animations: "disabled", caret: "hide" });
      zeilen.push({ eintrag: e, pfad: await page.evaluate(() => location.pathname), sha256: crypto.createHash("sha256").update(buf).digest("hex"), datei });
    }
    fs.writeFileSync(path.join(AUS, "hell-zeuge.json"), JSON.stringify(zeilen, null, 1));
    for (const z of zeilen) console.log(`RNF-HELL-ZEUGE ${z.pfad} ${z.sha256}`);
    expect(W.fremd.filter((u) => !/nominatim|photon/.test(u)), "aucune requête hors machine (hors géocodage connu)").toEqual([]);
  }, 600000);
});
