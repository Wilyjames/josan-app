// ============================================================
//  AUDIT2-1113 · A2-ma-06 et A2-ma-07 — BANC NAVIGATEUR (joué par M2.nav37, jamais par la fenêtre a2-ma).
//  Les VRAIS composants (MaterialMaEinstieg, MaterialMaBereich, MaterialMa, MaterialBlattFoto) sont
//  assemblés (rolldown) et posés dans Chromium ; tout réseau est coupé (ctx.route → abort).
//  Seules les sources de données sont remplacées : useMaterial (monde de banc fixe, actions muettes)
//  et getFile (une image PNG 2×2 ou rien). Sans Chromium : le banc le dit et se tait.
//  06 — lien profond ?mat=<id>~<kennung> : la fiche de l'article s'ouvre ET RESTE ouverte.
//       ee18 : l'ancien écran consomme le lien (onOpenConsumed → openId null), MaterialMa le remplace, la fiche disparaît.
//  07 — « Foto des Ablageorts ansehen » : une feuille montre la photo ; « Alles annehmen » ne s'ouvre qu'après.
//       ee18 : le bouton ouvre l'ancien écran sans photo et débloque quand même la confirmation.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen } from "../../mod-gemeinsam-1111/_chromium.js";
import { PNG, BUEHNE, buendelnMitStubs } from "./_a2-ma-0607-buehne.js";

const ts = new Date(Date.now() - 864e5).toISOString();
const ARTIKEL = { id: "art-banc-1", name: "Bankleuchte Zwo", kategorie: "beleuchtung", einheit: "Stück", bestand: 5 };
const UEB = (fotoId) => ({ id: "ueb-banc-1", artikelId: ARTIKEL.id, typ: "ausgabe", menge: 2, baustelle: "BS-900", empfaenger: "MA Banc", empfaengerId: "ma-banc",
  wer: "Lager", uebergabeArt: "depot", notiz: "Liegt am Tor", zustand: "einsatzbereit", fotoId, fotoName: "ablage.png", ts });

let c, skript, grund = "";
beforeAll(async () => {
  c = await chromiumOeffnen();
  if (!c.browser) { grund = c.grund; return; }
  skript = await buendelnMitStubs(BUEHNE);
}, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const vorbereiten = (szene, mat, mitFoto) => `window.__SZENE=${JSON.stringify(szene)};window.__MAT=${JSON.stringify(mat)};` +
  `window.__getFile=async(id)=>(${mitFoto ? "true" : "false"}&&id==="foto-banc-1"?{data:${JSON.stringify(PNG)},name:"ablage.png"}:null);`;
const seite = async (szene, mat, mitFoto) => c.seite(vorbereiten(szene, mat, mitFoto) + skript, { breite: 390, hoehe: 844, touch: true });

describe("AUDIT2-1113 · A2-ma-06 · lien profond Material", () => {
  it("?mat=<id>~<kennung> : la fiche de l'article est ouverte et le reste (1 s)", async () => {
    if (!c.browser) { console.warn("A2-ma-06 : sans Chromium —", grund); return; }
    const p = await seite("06", { inventar: [ARTIKEL], bewegungen: [], rueckgaben: [] }, false);
    await p.waitForFunction((n) => document.body.innerText.includes(n), ARTIKEL.name, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(1000);
    const text = await p.evaluate(() => document.body.innerText);
    expect(p.fehler).toEqual([]);
    expect(text).toContain(ARTIKEL.name);   // la fiche est restée : ee18 → vue d'ensemble MaterialMa, sans l'article
    await p.context().close();
  }, 60000);
});

describe("AUDIT2-1113 · A2-ma-07 · Foto des Ablageorts", () => {
  const annehmen = (p) => p.locator('[data-a="mtUeb"][data-v="ueb-banc-1|all"]');
  it("la feuille montre la photo chargée ; « Alles annehmen » n'est actif qu'après", async () => {
    if (!c.browser) { console.warn("A2-ma-07 : sans Chromium —", grund); return; }
    const p = await seite("07", { inventar: [ARTIKEL], bewegungen: [UEB("foto-banc-1")], rueckgaben: [] }, true);
    await annehmen(p).waitFor({ timeout: 15000 });
    expect(await annehmen(p).isDisabled()).toBe(true);
    await p.locator('[data-a="mtFoto"][data-v="ueb-banc-1"]').first().click();
    const bild = p.locator('[data-foto="ablageort"] img');
    await bild.waitFor({ timeout: 5000 }).catch(() => {});
    expect(await bild.count()).toBe(1);   // ee18 : aucune feuille photo (l'ancien écran s'ouvre)
    expect(await bild.evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
    await p.locator('[data-foto="ablageort"] .mx-x').click();
    await annehmen(p).waitFor({ timeout: 5000 });
    expect(await annehmen(p).isDisabled()).toBe(false);
    expect(p.fehler).toEqual([]);
    await p.context().close();
  }, 60000);
  it("témoin : photo introuvable → la feuille le dit et débloque", async () => {
    if (!c.browser) { console.warn("A2-ma-07 témoin : sans Chromium —", grund); return; }
    const p = await seite("07", { inventar: [ARTIKEL], bewegungen: [UEB("foto-banc-1")], rueckgaben: [] }, false);
    await annehmen(p).waitFor({ timeout: 15000 });
    await p.locator('[data-a="mtFoto"][data-v="ueb-banc-1"]').first().click();
    await p.waitForFunction(() => document.body.innerText.includes("Foto nicht verfügbar"), null, { timeout: 5000 }).catch(() => {});
    expect(await p.evaluate(() => document.body.innerText)).toContain("Foto nicht verfügbar");
    await p.locator('[data-foto="ablageort"] .mx-x').click();
    expect(await annehmen(p).isDisabled()).toBe(false);
    await p.context().close();
  }, 60000);
});
