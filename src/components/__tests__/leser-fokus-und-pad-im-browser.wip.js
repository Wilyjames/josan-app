// ============================================================
//  c-components 3 (11.11.2026) — LES DEUX VÉRIFICATIONS « À REGARDER UNE FOIS
//  SUR APPAREIL » (RAPPORT de la revue 49 : focus du lecteur, pad), jouées
//  dans un vrai Chromium, au téléphone (390), à la tablette (820), au bureau
//  (1440).
//
//  ① Sans pad : le lecteur prend le focus à l'ouverture et le REND au bouton
//     qui l'a ouvert (mod-components 15, leserFokus.js).
//  ② Avec pad : le lecteur ne prend PAS le focus ; le champ du nom garde la
//     frappe ; un trait au doigt est rendu à l'hôte ; quand les pages
//     arrivent APRÈS l'ouverture, le nom et le trait restent (mod-components 7).
//  ③ Dans les trois tailles : le voile couvre l'écran, rien ne déborde en
//     largeur, « ✕ » et le pad entier sont dans l'écran.
//
//  Le vrai DokumentLeser, le vrai SignaturPad, la vraie feuille `css`.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buehne } from "../../__tests__/rev-components-1111/_buehne.js";

let b;
beforeAll(async () => {
  b = await buehne(`
    import { createRoot } from "react-dom/client";
    import { createElement as h, useState } from "react";
    import DokumentLeser from "@src/components/DokumentLeser.jsx";
    import SignaturPad from "@src/components/SignaturPad.jsx";
    import { css } from "@src/styles.js";
    const blatt = () => { const c = document.createElement("canvas"); c.width = 595; c.height = 842; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 595, 842); x.fillStyle = "#000"; x.fillText("Blatt", 40, 60); return { bild: c.toDataURL("image/png"), breite: 595, hoehe: 842, pdfBreite: 595, pdfHoehe: 842 }; };
    function Pad() {
      const [name, setName] = useState("");
      return h("div", null,
        h("input", { id: "pad-name", className: "inp", value: name, placeholder: "Name", onChange: (e) => setName(e.target.value) }),
        h(SignaturPad, { onChange: (d) => { window.__trait = d; } }));
    }
    function Buehne() {
      const [offen, setOffen] = useState(null);       // null | "ohne" | "pad"
      const [seiten, setSeiten] = useState([]);
      window.__seitenKommen = () => setSeiten([blatt()]);
      window.__seitenWeg = () => setSeiten([]);
      return h("div", null,
        h("button", { id: "auf-ohne", onClick: () => { setSeiten([blatt()]); setOffen("ohne"); } }, "Lesen"),
        h("button", { id: "auf-pad", onClick: () => { setSeiten([]); setOffen("pad"); } }, "Unterschreiben lassen"),
        offen ? h(DokumentLeser, { seiten, titel: "Leistungsnachweis", onSchliessen: () => setOffen(null), pad: offen === "pad" ? h(Pad) : null }) : null);
    }
    window.__start = () => {
      const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      createRoot(document.getElementById("root")).render(h(Buehne));
    };`);
}, 180000);
afterAll(async () => { if (b) await b.zu(); });

const GROESSEN = [[390, 844], [820, 1180], [1440, 900]];
const aktiv = (page) => page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.getAttribute("data-anker") || a.tagName) : null; });
const lage = (page) => page.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { l: Math.round(q.left), t: Math.round(q.top), r: Math.round(q.right), b: Math.round(q.bottom) }; };
  return { w: window.innerWidth, h: window.innerHeight, quer: document.documentElement.scrollWidth,
    voile: r('[data-anker="dokument.leser"]'), zu: r('[data-anker="dokument.leser-schliessen"]'), pad: r('[data-anker="dokument.leser-pad"]'), canvas: r(".signatur-pad"), name: r("#pad-name") };
});
const drin = (q, g) => q && q.l >= 0 && q.t >= 0 && q.r <= g.w && q.b <= g.h && q.r > q.l && q.b > q.t;

describe("lecteur de document au navigateur — focus et pad, 390 / 820 / 1440", () => {
  for (const [w, hh] of GROESSEN) {
    it(`${w} px · sans pad : le lecteur prend le focus et le rend au bouton ; rien ne déborde`, async () => {
      if (!b.page) return;
      const { page } = b;
      await page.setViewportSize({ width: w, height: hh });
      await page.focus("#auf-ohne"); await page.click("#auf-ohne");
      await page.waitForSelector('[data-anker="dokument.leser"]');
      await page.waitForTimeout(150);
      expect(await aktiv(page)).toBe("dokument.leser");
      const g = await lage(page);
      expect(g.voile.l).toBe(0); expect(g.voile.t).toBe(0); expect(g.voile.r).toBe(g.w); expect(g.voile.b).toBe(g.h);
      expect(g.quer).toBeLessThanOrEqual(g.w);
      expect(drin(g.zu, g)).toBe(true);
      await page.click('[data-anker="dokument.leser-schliessen"]');
      await page.waitForSelector('[data-anker="dokument.leser"]', { state: "detached" });
      expect(await aktiv(page)).toBe("auf-ohne");
      expect(b.fehler).toEqual([]);
    }, 60000);

    it(`${w} px · avec pad : le focus n'est pas pris, le nom et le trait tiennent quand les pages arrivent, le pad est dans l'écran`, async () => {
      if (!b.page) return;
      const { page } = b;
      await page.setViewportSize({ width: w, height: hh });
      await page.evaluate(() => { window.__trait = undefined; });
      await page.focus("#auf-pad"); await page.click("#auf-pad");
      await page.waitForSelector('[data-anker="dokument.leser-pad"]');
      await page.waitForTimeout(150);
      expect(await aktiv(page)).toBe("auf-pad");                       // le voile n'a PAS pris le focus
      await page.click("#pad-name"); await page.keyboard.type("Bau Person");
      expect(await aktiv(page)).toBe("pad-name");
      let g = await lage(page);
      expect(drin(g.pad, g)).toBe(true); expect(drin(g.canvas, g)).toBe(true); expect(drin(g.name, g)).toBe(true);
      expect(g.quer).toBeLessThanOrEqual(g.w);
      const cx = (g.canvas.l + g.canvas.r) / 2, cy = (g.canvas.t + g.canvas.b) / 2;
      await page.mouse.move(cx - 40, cy); await page.mouse.down(); await page.mouse.move(cx, cy + 10, { steps: 5 }); await page.mouse.move(cx + 40, cy - 10, { steps: 5 }); await page.mouse.up();
      const trait = await page.evaluate(() => window.__trait);
      expect(String(trait)).toMatch(/^data:image\/png/);
      await page.evaluate(() => window.__seitenKommen());            // les pages arrivent APRÈS l'ouverture
      await page.waitForSelector('[data-anker="dokument.leser-blatt"]');
      await page.waitForTimeout(150);
      expect(await page.inputValue("#pad-name")).toBe("Bau Person");
      expect(await page.evaluate(() => document.querySelector(".signatur-fuss .fns").textContent)).toContain("unterschrieben");
      expect(String(await page.evaluate(() => window.__trait))).toMatch(/^data:image\/png/);
      g = await lage(page);
      expect(drin(g.pad, g)).toBe(true); expect(drin(g.canvas, g)).toBe(true); expect(drin(g.zu, g)).toBe(true);
      expect(g.quer).toBeLessThanOrEqual(g.w);
      await page.click('[data-anker="dokument.leser-schliessen"]');
      await page.waitForSelector('[data-anker="dokument.leser"]', { state: "detached" });
      expect(b.fehler).toEqual([]);
    }, 60000);
  }
});
