// ROUGE VOULU : sur /antr (Anträge, bureau Dispo), « Bestätigen » et « Ablehnen » DÉSACTIVÉS (Krankmeldung dont l'AU n'est pas
// encore ouverte) ont l'aspect d'un bouton actif (opacité 1, curseur main) — à verdir par la correction dans
// src/styles/refonte/kommunikation.js:221 (PATCHS-STYLES/P035-2.md).
// ============================================================
//  Faute P035-2 (parcours 035, Disposition · Anträge ; rapport docs/PARCOURS-1111/035.md, branche a/parcours-035-1111).
//  Squelette repris du banc du parcours (`.rf-komm.rf-komm-antr` > `.antrag-btns` > `button.ok[disabled]`, App.jsx:13589-13596).
//  Cascade jugée : `css` de styles.js + REFONTE_CSS de U_STYLES_PREP_SRC ; style CALCULÉ par Chromium, trois tailles.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lade, zeile, chromiumStarten, seite, GROESSEN } from "./_feuille.js";

let browser = null, grund = "", blatt = "";
beforeAll(async () => { blatt = (await lade("styles.js")).css + "\n" + (await lade("styles/refonte/index.js")).REFONTE_CSS; ({ browser, grund } = await chromiumStarten()); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const html = () => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${blatt}</style></head><body>
<div data-anker="antr" class="rf-komm rf-komm-antr"><div class="antrag-btns"><span class="fns">📎 zuerst öffnen</span>
<button class="btn-ghost sm" id="aktiv">→ in Prüfung</button><button class="ok" id="okAktiv">Bestätigen</button>
<button class="ok" id="ok" disabled title="📎 zuerst öffnen">Bestätigen</button><button class="no" id="no" disabled title="📎 zuerst öffnen">Ablehnen</button></div></div></body></html>`;
async function messen(g) {
  const { ctx, page } = await seite(browser, g, html());
  const s = await page.evaluate(() => Object.fromEntries(["aktiv", "okAktiv", "ok", "no"].map((id) => { const e = document.getElementById(id); const c = getComputedStyle(e);
    return [id, { opacity: c.opacity, cursor: c.cursor, radius: c.borderTopLeftRadius }]; })));
  await ctx.close();
  return s;
}
const gesperrtSichtbar = (s) => Number(s.opacity) < 1 || s.cursor === "not-allowed" || s.cursor === "default";
const ohne = () => { if (!browser) { console.warn("[u-styles-prep P035-2] kein Chromium — übersprungen: " + grund); return true; } return false; };

describe("P035-2 · un bouton de décision désactivé se voit désactivé", () => {
  it("la règle du fichier jugé : `.rf-komm-antr .antrag-btns>button:disabled`, à la fin de la ligne 221", () => {
    expect(zeile("styles/refonte/kommunikation.js", 221).endsWith(".rf-komm-antr .antrag-btns>button:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}")).toBe(true);
  });
  for (const g of GROESSEN) {
    it(`${g.name} px : « Bestätigen » et « Ablehnen » désactivés — opacité réduite ou curseur « not-allowed » ; les actifs restent pleins`, async () => {
      if (ohne()) return;
      const s = await messen(g);
      expect(s.ok.radius, "témoin : la cascade de la refonte est posée").toBe("10px");
      expect(gesperrtSichtbar(s.aktiv)).toBe(false);
      expect(gesperrtSichtbar(s.okAktiv)).toBe(false);
      expect(gesperrtSichtbar(s.ok), JSON.stringify(s.ok)).toBe(true);
      expect(gesperrtSichtbar(s.no), JSON.stringify(s.no)).toBe(true);
    });
  }
});
