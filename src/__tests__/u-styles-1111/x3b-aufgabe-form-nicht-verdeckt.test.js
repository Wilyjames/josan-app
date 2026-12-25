// Wagon u-styles n°5 · X3b (décision M1, bus …xtv3) : « la barre d'actions todo reste collante ; le formulaire
// au-dessus reçoit un padding-bas égal à la hauteur de la barre ». MESURÉ (app locale ?dev=dispo, Administrator,
// 390×844, « Blockieren » ouvert, défilement pas à pas de 30 px) : 0 recouvrement du formulaire. Raison : dans
// AufgabePanel.jsx le formulaire (.aufg-d-form) SUIT la barre (.aufg-d-befehle) dans le DOM ; une barre
// `position:sticky;bottom:…` ne se décale que vers le haut, sur ce qui la PRÉCÈDE. Pas de banc rouge possible,
// donc pas de correction (méthode : rouge avant, vert après). Ce banc est le témoin : il rougira si un jour
// la barre recouvre le formulaire. d2-aufgabe-panel-kette.test.jsx:426 (collante) reste inchangé.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { css } from "../../styles.js";

const kopf = [...fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
const KNOEPFE = ["Zuweisen", "Starten", "Blockieren", "Erledigen", "Zur Nachbesserung", "Prüfen"].map((t) => `<button type="button" class="btn-ghost">${t}</button>`).join("");

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function ueberdeckung(mitFussleiste) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await p.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${kopf}</style><style>${css}</style></head><body><div class="shell"><main class="main"><div class="aufg aufg-offen"><div class="aufg-raster"><section class="aufg-detail card hoch"><header class="aufg-d-kopf"><h3>Aufgabe</h3></header><dl class="aufg-d-fakten"><div><dt>Status</dt><dd>offen</dd></div></dl><p style="height:900px">Text</p>
      <div class="aktionen-unten aufg-d-befehle" id="bar">${KNOEPFE}</div>
      <div class="field aufg-d-form"><label class="lbl" data-z>Grund</label><textarea class="inp" rows="3" data-z></textarea><div class="aufg-d-form-akt"><button class="btn-prim" data-z>Bestätigen</button></div></div>
      </section></div></div></main></div>${mitFussleiste ? '<nav class="mobbar">.</nav>' : ""}</body></html>`);
    return await p.evaluate(async () => {
      const bar = document.getElementById("bar"); const z = [...document.querySelectorAll("[data-z]")]; const treffer = [];
      for (let y = 0; y <= document.documentElement.scrollHeight; y += 30) {
        window.scrollTo(0, y); await new Promise((r) => requestAnimationFrame(() => r()));
        const b = bar.getBoundingClientRect();
        for (const e of z) { const r = e.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue;
          const ov = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top); if (ov > 0.5) treffer.push(`${y}:${e.tagName}:${Math.round(ov)}`); }
      }
      return { treffer, pos: getComputedStyle(bar).position };
    });
  } finally { await p.close(); }
}

describe("X3b · à 390×844, la barre collante de l'Aufgabe ne recouvre jamais son formulaire", () => {
  for (const fuss of [false, true]) {
    it(`défilement complet${fuss ? " avec la barre mobile fixe" : ""} : 0 recouvrement, la barre reste à sa place`, async () => {
      const m = await ueberdeckung(fuss);
      expect(m.pos).toBe("static");   // 25.12. (160fefecb72) : am Telefon klebt die Leiste nicht mehr, sie deckte die Aufgabe zu
      expect(m.treffer).toEqual([]);
    }, 30000);
  }
});
