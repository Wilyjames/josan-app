// ============================================================
//  18.11.2026 · ui:kaskade_leiste_kompakt — R9 staging 1b38 (M6 02:39Z) :
//    390 PASS (repliée « 7 Baustellen », 58 px) ;
//    1280 FAIL : ouverte par défaut, la liste monte à 184 px et COUVRE « Speichern » et le haut du
//    dialogue LN drehen (elementFromPoint = .off-kaskaden-liste) — la barre est en z-index 9800,
//    le voile du dialogue en 120.
//  Ce banc rejoue la scène dans un VRAI Chromium, avec les VRAIES règles (styles.js : .off-leiste et
//  .datei-vorschau-bg ; kaskadeListe.css entière) et le VRAI composant, aux DEUX largeurs :
//    ① sans dialogue : ouverte au bureau, repliée au téléphone (la fiche, inchangée) ;
//    ② un dialogue modal s'ouvre (posé hors React, comme un portail) : la liste se replie, et le
//       point au centre de « Speichern » est « Speichern » — rien ne le couvre ;
//    ③ le dialogue fermé : la liste revient à l'état de ①.
//  Rouge sans le correctif (1b38179e1e : ② à 1280, elementFromPoint = la liste), vert avec.
//  Sans Chromium seulement, le banc se tait et dit pourquoi (_buehne.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { buehne } from "../corr-g3-divers-1111/_buehne.js";

const lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const STYLES = lies("styles.js");
const regel = (sel) => { const m = STYLES.match(new RegExp(`\\${sel}\\{[^}]*\\}`)); if (!m) throw new Error(`règle ${sel} introuvable dans styles.js`); return m[0]; };
const CSS = [regel(".off-leiste"), regel(".datei-vorschau-bg"), lies("components/kaskadeListe.css")].join("\n");

const SZENE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import KaskadeListe from "@src/components/KaskadeListe.jsx";
import { kaskadeTelefon } from "@src/components/kaskadeLeiste.js";
const SIEBEN = ["B07 Kaiserslautern", "B05 Darmstadt", "B01 Frankfurt", "B02 Mannheim", "B06 Nürnberg", "B03 Karlsruhe", "B04 Köln"].map((z, i) => ({ id: "baustelle_geloescht:b" + i, ziele: [z] }));
const puce = (k) => h("span", { key: k.id, className: "off-puce" }, k.ziele.join(", ") + " ", h("button", { className: "off-btn" }, "Prüfen"));
let root = null;
window.__start = () => { root = createRoot(document.getElementById("root")); window.__rendern(); };
window.__rendern = () => root.render(h("div", null,
  h("div", { className: "off-leiste", style: { background: "#f5b041", padding: "8px 12px" } }, h("b", null, "Löschung unterbrochen – prüfen"), h(KaskadeListe, { kaskaden: SIEBEN, kompakt: true, telefon: kaskadeTelefon(), puce })),
  h("div", { style: { height: "2000px" } }, "Inhalt")));
window.__dialog = (an) => {
  const alt = document.getElementById("ln-drehen"); if (alt) alt.remove();
  if (!an) return;
  const v = document.createElement("div"); v.id = "ln-drehen"; v.className = "datei-vorschau-bg"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true");
  v.innerHTML = '<div style="background:#fff;width:100%;height:100%;display:flex;flex-direction:column"><div style="display:flex;gap:8px"><button id="speichern">Speichern</button><button>↺90</button><button>↻90</button><button>180</button></div></div>';
  document.body.appendChild(v);
};
`;

let B = null;
beforeAll(async () => { B = await buehne(SZENE); if (B.page) await B.page.addStyleTag({ content: CSS }); }, 120000);
afterAll(async () => { if (B) await B.zu(); });

const lage = async (page) => page.evaluate(() => {
  const d = document.querySelector("details.off-kaskaden");
  const s = document.getElementById("speichern");
  let oben = null;
  if (s) { const r = s.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); oben = e === s ? "speichern" : (e ? (e.className || e.tagName) : "rien"); }
  return { offen: !!(d && d.open), leiste: Math.round(document.querySelector(".off-leiste").getBoundingClientRect().height), oben };
});

describe("ui:kaskade_leiste_kompakt — la barre ne couvre jamais un dialogue ouvert (Chromium, 1280 et 390)", () => {
  for (const [breite, telefon] of [[1280, false], [390, true]]) {
    it(`${breite} px : ① sans dialogue ${telefon ? "repliée" : "ouverte"} ; ② dialogue ouvert → repliée et « Speichern » dégagé ; ③ fermé → comme ①`, async (ctx) => {
      if (!B.page) { ctx.skip(B.grund); return; }
      const p = B.page;
      await p.setViewportSize({ width: breite, height: telefon ? 844 : 800 });
      await p.evaluate(() => { window.__dialog(false); window.__rendern(); });
      await p.waitForTimeout(80);
      const vor = await lage(p);
      expect(vor.offen, "① la fiche : ouverte au bureau, repliée au téléphone").toBe(!telefon);
      await p.evaluate(() => window.__dialog(true));
      await p.waitForTimeout(120);
      const mit = await lage(p);
      expect(mit.oben, `② ${breite} px : le centre de « Speichern » (barre ${mit.leiste} px)`).toBe("speichern");
      expect(mit.offen, "② la liste est repliée tant que le dialogue est ouvert").toBe(false);
      await p.evaluate(() => window.__dialog(false));
      await p.waitForTimeout(120);
      expect((await lage(p)).offen, "③ dialogue fermé : retour à ①").toBe(!telefon);
      expect(B.fehler).toEqual([]);
    }, 60000);
  }
});
