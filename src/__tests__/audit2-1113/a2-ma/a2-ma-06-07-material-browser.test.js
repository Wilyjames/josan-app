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

// A2-ma-07 (Foto des Ablageorts) : ses 2 it sont retirés du 37 avec le revert d'A2-ma-07 (51da46b404, verdict M1 09:36Z et 13:53Z).
// Ils reviennent avec A2-ma-07 dans un train futur. La partie 06 ci-dessus est inchangée.
