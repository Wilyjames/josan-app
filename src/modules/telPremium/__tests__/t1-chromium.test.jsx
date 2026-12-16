// ============================================================
//  TEL-PREMIUM 1215 · T1 — banc visuel dans Chromium (390 × 844, clair et sombre), écrans communs inventés :
//  Zentrale (bandeau du haut, tuiles, cartes, liste, champ, boutons, dialogue, barre du bas .mobbar) et Mitarbeiter
//  (.maapp : .mx-top, tuiles, carte, liste, segments, barre du bas .mx-tabbar). Feuilles réelles de la maison + la couche.
//   ① AUS (feuilles de la couche chargées, attribut absent) : capture IDENTIQUE à l'octet à la base (sans la couche) ;
//   ② AN : pas de défilement en largeur, aucun texte coupé dans boutons/tuiles/barres ;
//   ③ AN : cibles (boutons, onglets, champs, barres) ≥ 2.75rem ;
//   ④ AN : contraste AA du texte des composants (couleur calculée sur le fond effectif) ;
//   ⑤ AN : un titre amené à l'écran (scrollIntoView) n'est pas caché sous le bandeau sticky ; la barre du bas ≤ --tp-fuss-hoehe.
//  Tout réseau bloqué. CAPTURES (facultatif) : TP_BILDER=<dossier> écrit les captures ; sans elle, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css as HAUS_CSS } from "../../../styles.js";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({}), rpc: async () => ({ data: null, error: null }) } }));
vi.setConfig({ testTimeout: 180000 });

const D = new URL("../", import.meta.url);
const SCHICHT = ["basis.css", "komponenten.css", "t2-mitarbeiter.css", "t3-zentrale.css", "t4-fachbereiche.css"].map((n) => fs.readFileSync(new URL(n, D), "utf8")).join("\n");
const BASIS = `${HAUS_CSS}\n${MA_APP_TOKENS_CSS}\n${MA_APP_CSS}\nhtml,body{margin:0;font-family:var(--jf)}\n*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}`; // banc : rendu figé, mêmes conditions pour base, AUS et AN
const BILDER = process.env.TP_BILDER || "";

const kpi = (z, l) => `<div class="kpi"><span class="ka gold"></span><div class="kpi-row"><div class="kv">${z}</div></div><div class="kl">${l}</div></div>`;
const sec = (id, t, n) => `<div class="sec"><div class="sec-h"><div class="sec-t" id="${id}">${t}</div></div><div class="sec-b">${Array.from({ length: n }, (_, i) => `<div class="drow">Musterbaustelle ${i + 1} · Kolonne Nord · 6 Std.</div>`).join("")}<p class="hint">Hinweis: Die Angaben sind Beispieldaten.</p><label class="lbl" for="${id}-f">Notiz</label><input class="inp" id="${id}-f" type="text" value="Material bestellt"><div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;margin-top:0.5rem"><button class="btn-prim">Speichern</button><button class="linkbtn">Alle anzeigen</button></div></div></div>`;
const ZENTRALE = `<div class="shell"><main class="main"><div class="mainbar"><div class="mod-kopf-titel">Übersicht</div><button class="btn-ghost">Suchen</button></div><div class="content" style="padding:0 1rem 6rem">
<div class="kpis">${kpi("12", "Offene Aufträge heute")}${kpi("3", "Krankmeldungen")}${kpi("148 Std.", "Geplante Stunden diese Woche")}${kpi("nicht gemessen", "Tankbelege offen")}</div>
${sec("t-baustellen", "Baustellen", 4)}${sec("t-team", "Team", 6)}${sec("t-material", "Material", 6)}
<div class="modal" style="position:static;margin:1rem 0"><div class="modal-h">Eintrag bearbeiten</div><div class="modal-b">Ein Beispieltext im Dialog.</div><div class="seg2"><button role="tab" aria-selected="true">Heute</button><button role="tab">Woche</button></div></div>
</div></main></div>
<nav class="mobbar"><button class="on"><span>Start</span></button><button><span>Planung</span></button><button><span>Team</span></button><button><span>Postfach</span></button><button class="mobbar-mehr"><span>Mehr</span></button></nav>`;
const MA = `<div class="maapp"><div class="mx-top"><div class="mx-hi"><small>Dienstag, 15. Dezember</small><b>Guten Abend</b></div></div><div class="mx-page" style="padding-bottom:6rem">
<div class="mx-kpis" style="display:grid;grid-template-columns:1fr 1fr"><div class="mx-kpi"><small>Resturlaub</small><b>12 Tage</b><span>davon verplant: 3</span></div><div class="mx-kpi"><small>Stunden diesen Monat</small><b>96 Std.</b><span>nicht gemessen: 2 Tage</span></div></div>
<div class="mx-card"><div class="mx-sec-h" id="m-heute">Heute</div><div class="mx-row">Baustelle Musterstraße · 7:00</div><div class="mx-row">Baustelle Beispielweg · 13:00</div><div class="mx-seg"><button aria-pressed="true">Tag</button><button>Woche</button></div><label class="mx-fld">Bemerkung<input type="text" value="Alles erledigt"></label><div style="display:flex;gap:0.5rem;margin-top:0.5rem"><button class="mx-btn gold">Melden</button></div></div>
</div><nav class="mx-tabbar"><button aria-current="page"><span>Heute</span></button><button><span>Plan</span></button><button><span>Stunden</span></button><button><span>Team</span></button><button><span>Anträge</span></button><button><span>Profil</span></button></nav></div>`;
const SZENEN = { zentrale: ZENTRALE, mitarbeiter: MA };

let browser = null, grund = "";
beforeAll(async () => {
  try { const { chromium } = await import("playwright"); browser = await chromium.launch(); } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
});
afterAll(async () => { if (browser) await browser.close(); });

async function seite({ html, thema, schicht, an }) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${thema}"${an ? ' data-tel-premium="an"' : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${BASIS}</style>${schicht ? `<style>${SCHICHT}</style>` : ""}</head><body>${html}</body></html>`);
  page.fehler = fehler;
  return { page, ctx };
}
const bild = async (page) => page.screenshot({ fullPage: true, animations: "disabled" });

describe("TEL-PREMIUM T1 · Chromium 390", () => {
  for (const thema of ["light", "dark"]) {
    for (const [name, html] of Object.entries(SZENEN)) {
      it(`① ${name} ${thema} : AUS identique à la base`, async () => {
        if (!browser) { console.warn(`Chromium absent : ${grund}`); return; }
        const a = await seite({ html, thema, schicht: false, an: false });
        const b = await seite({ html, thema, schicht: true, an: false });
        const [x, y] = [await bild(a.page), await bild(b.page)];
        expect(await b.page.evaluate(() => document.documentElement.hasAttribute("data-tel-premium"))).toBe(false);
        expect(Buffer.compare(x, y)).toBe(0);
        if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); fs.writeFileSync(path.join(BILDER, `${name}-${thema}-aus.png`), y); }
        await a.ctx.close(); await b.ctx.close();
      });

      it(`②–⑤ ${name} ${thema} : AN — largeur, cibles, contraste, sticky`, async () => {
        if (!browser) return;
        const { page, ctx } = await seite({ html, thema, schicht: true, an: true });
        if (BILDER) fs.writeFileSync(path.join(BILDER, `${name}-${thema}-an.png`), await bild(page));
        const r = await page.evaluate(() => {
          const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
          const breite = document.documentElement.scrollWidth <= document.documentElement.clientWidth;
          const ziele = [...document.querySelectorAll("button, input, [role=tab]")].map((e) => ({ t: e.textContent.trim() || e.tagName, h: e.getBoundingClientRect().height })).filter((z) => z.h < 2.75 * rem - 0.5);
          const gekappt = [...document.querySelectorAll("button, .kv, .kl, .mx-kpi > *, .sec-t, .mod-kopf-titel, .mx-hi b")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim());
          const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
          const fond = (e) => { for (let n = e; n; n = n.parentElement) { const cs = getComputedStyle(n); const c = rgb(cs.backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] > 0.9)) return c; if (cs.backgroundImage !== "none") return null; } return thema === "dark" ? [27, 34, 45] : [255, 255, 255]; };
          const lum = (c) => { const v = c.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
          const k = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
          const thema = document.documentElement.dataset.theme;
          const schwach = [...document.querySelectorAll(".kv, .kl, .sec-t, .drow, .hint, .lbl, .inp, .btn-prim, .btn-ghost, .linkbtn, .modal-h, .modal-b, .mod-kopf-titel, .mobbar button, .mx-hi b, .mx-hi small, .mx-kpi > *, .mx-sec-h, .mx-row, .mx-fld, .mx-btn, .mx-tabbar button")]
            .map((e) => { const f = fond(e); return { t: e.textContent.trim().slice(0, 30), v: f ? k(rgb(getComputedStyle(e).color), f) : 0 }; }).filter((x) => x.v < 4.5).map((x) => `${x.t} ${x.v.toFixed(2)}`);
          const titel = document.querySelector("#t-material, #m-heute");
          titel.scrollIntoView();
          const kopf = document.querySelector(".mainbar, .mx-top");
          const kb = kopf.getBoundingClientRect(), tb = titel.getBoundingClientRect();
          const sticky = getComputedStyle(kopf).position === "sticky" || getComputedStyle(kopf).position === "fixed";
          const leiste = document.querySelector(".mobbar, .mx-tabbar");
          const fuss = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tp-fuss-hoehe")) * rem;
          return { breite, ziele, gekappt, schwach, verdeckt: sticky && tb.top < kb.bottom - 1, leisteZuHoch: leiste.getBoundingClientRect().height > fuss + 0.5 ? leiste.getBoundingClientRect().height : 0 };
        });
        expect(r.breite).toBe(true);
        expect(r.ziele).toEqual([]);
        expect(r.gekappt).toEqual([]);
        expect(r.schwach).toEqual([]);
        expect(r.verdeckt).toBe(false);
        expect(r.leisteZuHoch).toBe(0); // la barre du bas tient dans --tp-fuss-hoehe (donc dans --tp-fuss-raum)
        expect(page.fehler).toEqual([]);
        await ctx.close();
      });
    }
  }
});
