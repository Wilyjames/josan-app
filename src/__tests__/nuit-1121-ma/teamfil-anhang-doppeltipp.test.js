// 21.11.2026 · nuit 1121 · M8.ma — MESURE (banc seul, rien n'est corrigé) : dans le fil de Team du Mitarbeiter
// (maTeamB1/TeamFil.jsx « senden »), une pièce jointe peut-elle partir DEUX fois au magasin sur un double appui ?
//  `busy` est un état React, pas un verrou synchrone ; la clé d'envoi (sendeSchluessel) dédoublonne le MESSAGE, mais
//  l'id du fichier n'est gardée (anhangRef) qu'APRÈS prepFile + saveFile.
//  MESURÉ dans Chromium (vrai TeamFil, magasin en mémoire, vite local — _browser.js de mod-rev-ma-design-1111) :
//   · un appui                                   → 1 fichier, 1 message ;
//   · un VRAI double appui (deux événements)      → 1 fichier, 1 message : React rend le bouton désactivé entre les deux ;
//   · deux appuis dans la MÊME tâche (script)     → 2 fichiers, 1 message : un fichier orphelin dans l'index ;
//   · deux « Entrée » dans la MÊME tâche (script) → 2 fichiers, 1 message.
//  Conclusion : un doigt ne produit pas le doublon (deux taps = deux événements) ; seul un double déclenchement dans la
//  même tâche le produit. Le message, lui, n'est jamais doublé. Si TeamFil reçoit un jour un verrou synchrone (useRef,
//  comme n°118), les deux derniers cas passeront à 1 fichier : ce banc le dira (il épingle l'état d'aujourd'hui).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Buffer } from "node:buffer";
import { browserStarten } from "../mod-rev-ma-design-1111/_browser.js";

const M = "/src/__tests__/nuit-1121-ma/_montage-teamfil.jsx";
const PDF = { name: "foto.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n") };
let b;
const ruf = (fn, arg) => b.page.evaluate(`(async () => { const m = await import(${JSON.stringify(M)}); return m[${JSON.stringify(fn)}](${JSON.stringify(arg ?? null)} ?? undefined); })()`);
beforeAll(async () => { b = await browserStarten(); }, 180000);
afterAll(async () => { if (b) await b.stoppen(); });

/** Un fil neuf, une pièce jointe choisie, le geste ; rend ce que le magasin a reçu EN PLUS et ce que le fil montre. */
async function fall(konv, geste) {
  await ruf("filZeigen", konv);
  const p = b.page;
  await p.locator('[data-anker="ma-team-b1.fil"]').waitFor({ timeout: 60000 });
  const vor = await ruf("messen");
  await p.locator("input[type=file]:not([capture])").setInputFiles(PDF);
  await p.locator(".mx-team-anhang").waitFor({ timeout: 10000 });
  await geste(p);
  await p.locator('[data-anker^="ma-team-b1.nachricht."]').first().waitFor({ timeout: 15000 });
  await p.waitForTimeout(1500);   // le second envoi éventuel a le temps d'arriver
  const nach = await ruf("messen");
  return { dateien: nach.dateien - vor.dateien, nachrichten: nach.nachrichten, anhaenge: nach.anhaenge };
}
const SENDEN = '[data-a="w-senden"]';

describe("nuit 1121 · MESURE — TeamFil : pièce jointe et double appui sur « Senden »", () => {
  it("un appui : 1 fichier, 1 message", async () => {
    expect(await fall("konv-einmal", (p) => p.locator(SENDEN).click())).toEqual({ dateien: 1, nachrichten: 1, anhaenge: 1 });
  }, 120000);
  it("un vrai double appui (deux événements) : 1 fichier, 1 message", async () => {
    expect(await fall("konv-doppeltipp", (p) => p.locator(SENDEN).dblclick())).toEqual({ dateien: 1, nachrichten: 1, anhaenge: 1 });
  }, 120000);
  it("deux appuis dans la même tâche : 2 fichiers au magasin (un orphelin), mais 1 seul message", async () => {
    const r = await fall("konv-gleiche-aufgabe", (p) => p.evaluate((s) => { const k = document.querySelector(s); k.click(); k.click(); }, SENDEN));
    expect(r).toEqual({ dateien: 2, nachrichten: 1, anhaenge: 1 });
  }, 120000);
  it("deux « Entrée » dans la même tâche : 2 fichiers au magasin (un orphelin), mais 1 seul message", async () => {
    const r = await fall("konv-enter", (p) => p.evaluate(() => { const i = document.querySelector('textarea[aria-label="Nachricht"]');
      const ev = () => new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }); i.dispatchEvent(ev()); i.dispatchEvent(ev()); }));
    expect(r).toEqual({ dateien: 2, nachrichten: 1, anhaenge: 1 });
  }, 120000);
  it("aucune erreur de page pendant la mesure", () => { expect(b.fehler).toEqual([]); });
});
