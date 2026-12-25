// ============================================================
//  18.11.2026 · HOTFIX DESIGN (propriétaire, capture Tank MA au téléphone) — « Ohne Anfrage getankt? »
//  (TankMa.jsx, `mx-btn line mx-hcta`, data-a="tkNotfall") était un gros bloc BLANC (.mx-btn.line :
//  background var(--flaeche)) dans le héros sombre .mx-tkh, « qui gâte tout ».
//  Voulu : un bouton « ghost » du langage des tuiles .mx-hst — fond à peine clair (≤ 20 % d'opacité),
//  bord fin clair, texte clair, une icône à gauche, même hauteur que le bouton or ; jamais un 2e bloc plein.
//  Le banc monte le HÉROS du Tank (classes et boutons de TankMa.jsx, vérifiés au texte) avec la VRAIE
//  feuille de la maison (`css` de styles.js) et ma-b3.css, dans un VRAI Chromium, à 390 et à 1280.
//  Rouge sur 1b38179e1e (fond blanc opaque, pas d'icône), vert avec.
//  TANK_GHOST_CAPTURES=<dossier> : pose aussi les captures du héros (tank-<largeur>.png).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { buehne } from "../corr-g3-divers-1111/_buehne.js";

const lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const TANK = lies("modules/maB3/TankMa.jsx");
const B3 = lies("modules/maB3/ma-b3.css");

const SZENE = `
import { css } from "@src/styles.js";
window.__start = () => {
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  document.getElementById("root").innerHTML = '<div class="app-bg"><div class="maapp"><div class="macontent" style="padding:16px">'
    + '<section class="mx-hero mx-tkh"><div class="mx-k">Kraftstoff</div><h2>Erst anfragen,<br>dann tanken.</h2>'
    + '<p class="mx-hp">Die Disposition prüft die Anfrage und sendet dir das Geld. Danach tippst du auf die Anfrage und sendest dort den Beleg (« Beleg senden »).</p>'
    + '<button class="mx-btn gold mx-hcta" data-a="tkNew"><svg class="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Neue Anfrage</button>'
    + '<button class="mx-btn line mx-hcta" data-a="tkNotfall">Ohne Anfrage getankt?</button>'
    + '<div class="mx-hst c3"><button data-a="tkJump" data-v="pruef"><b>0</b><small>in Prüfung</small></button><button data-a="tf" data-v="tank"><b>1</b><small>Beleg offen</small></button><button><b>12,40 €</b><small>Saldo</small></button></div>'
    + '</section></div></div></div>';
};
`;

let B = null;
beforeAll(async () => { B = await buehne(SZENE); if (B.page) await B.page.addStyleTag({ content: B3 }); }, 120000);
afterAll(async () => { if (B) await B.zu(); });

const alpha = (c) => { const m = String(c).match(/\/\s*([\d.]+)\s*\)$/) || String(c).match(/^rgba\([^)]*,\s*([\d.]+)\)$/); return m ? +m[1] : 1; };
const kanaele = (c) => { const s = String(c); const m = s.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); if (m) return [m[1], m[2], m[3]].map((x) => +x * 255); const r = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); return r ? [+r[1], +r[2], +r[3]] : [0, 0, 0]; };

describe("Tank MA · « Ohne Anfrage getankt? » : un bouton ghost dans le héros sombre, plus un bloc blanc", () => {
  it("le bouton de TankMa.jsx est intact : même classe, même data-a, même texte, même condition", () => {
    expect(TANK).toContain('{t04 && <button className="mx-btn line mx-hcta" data-a="tkNotfall" onClick={() => setAnsicht("notfall")}>\n            {maWort("Ohne Anfrage getankt?", "Tanken ohne Anfrage melden")}\n          </button>}');
    // 25.12 (ma:klare_worte_1225, AUS) : éteint, `maWort` rend le premier mot, celui d'hier ; allumé, le bouton dit ce qu'il fait
    expect(lies("lib/maWorte1225.js")).toContain("export const maWort = (alt, neu) => (maWorteAn() ? neu : alt);");
    expect(TANK).toContain('<section className="mx-hero mx-tkh">');
    // la règle est scopée au héros du Tank, et ne parle qu'en jetons (la feuille B3 n'admet aucun px)
    const neu = B3.slice(B3.indexOf("/* 18.11.2026 · HOTFIX DESIGN (propriétaire"));
    for (const r of neu.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+\{/g).map((x) => x.trim())) expect(r).toMatch(/^\.maapp \.mx-tkh \.mx-btn\.line\.mx-hcta/);
    expect(neu).not.toMatch(/\d px|\dpx/);
  });

  for (const breite of [390, 1280]) {
    it(`${breite} px : fond ≤ 20 %, texte clair, bord, icône, même hauteur que le bouton or`, async (ctx) => {
      if (!B.page) { ctx.skip(B.grund); return; }
      const p = B.page;
      await p.setViewportSize({ width: breite, height: 900 });
      await p.waitForTimeout(60);
      await p.evaluate(() => document.getAnimations().forEach((a) => { try { a.finish(); } catch { /* endlos */ } }));   // 25.12 : la couleur arrivée, pas une image du fondu (machine chargée : 0,2002 au lieu de 0,07)
      const m = await p.evaluate(() => {
        const n = document.querySelector('[data-a="tkNotfall"]'), g = document.querySelector('[data-a="tkNew"]');
        const s = getComputedStyle(n), v = getComputedStyle(n, "::before");
        return { bg: s.backgroundColor, farbe: s.color, schatten: s.boxShadow, icon: v.content, iconB: v.width, h: n.getBoundingClientRect().height, hg: g.getBoundingClientRect().height, text: n.textContent, held: getComputedStyle(document.querySelector(".mx-tkh")).backgroundColor };
      });
      const dir = process.env.TANK_GHOST_CAPTURES;
      if (dir) await p.locator(".mx-tkh").screenshot({ path: path.join(dir, `tank-${breite}.png`) });
      expect(m.text).toBe("Ohne Anfrage getankt?");
      expect(alpha(m.bg), `fond ${m.bg} : plus un bloc plein`).toBeLessThanOrEqual(0.2);
      expect(Math.min(...kanaele(m.farbe)), `texte ${m.farbe} : clair sur le sombre`).toBeGreaterThan(200);
      expect(m.schatten, "un bord fin clair").toMatch(/inset/);
      expect(m.icon, "une icône à gauche").not.toBe("none");
      expect(m.h, "même hauteur que le bouton or").toBe(m.hg);
      expect(Math.max(...kanaele(m.held)), `le héros reste sombre (${m.held})`).toBeLessThan(80);
      expect(B.fehler).toEqual([]);
    }, 60000);
  }
});
