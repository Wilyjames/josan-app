// ============================================================
//  M9 (02.12.2026) — CSS-HOTFIX P1 (audit CSS de M3, 02.12) : la TankBelegAkte DANS la feuille TankBlattDetail.
//  Cause : `.maapp .mx-sh-b` (ma-app.js:185) est une colonne flex qui défile ; `.mx-nk-sum` (ma-app.js:720) a
//  overflow:hidden, donc min-height:0 et flex-shrink:1 — la boîte s'écrasait (375 px : .mxb3-akte 309 px pour 618 px de
//  contenu, « Weiteren Tankbeleg hochladen » sous la coupe, scrollHeight == clientHeight, la Strecke coupée 111/223).
//  Remède au composant : flexShrink:0 en ligne sur les .mx-nk-sum enfants de .mx-sh-b (TankBlattDetail, TankBelegAkte,
//  TankBlattBeleg ×2). Aucune feuille touchée.
//  Mesure dans un vrai Chromium, feuille de la maison entière (styles.js `css`, qui porte QUALITAET_CSS → MA_APP_CSS),
//  balisage rendu par les VRAIS composants (renderToStaticMarkup), dans .maapp > Blatt (.mx-scrim.on + .mx-sheet.on).
//  320 et 375 px (×568 et ×812), clair et sombre :
//   ① chaque .mx-nk-sum de la feuille (Strecke, Akte) : clientHeight == scrollHeight (rien de coupé) ;
//   ② la feuille défile (scrollHeight > clientHeight du corps) ;
//   ③ « Weiteren Tankbeleg hochladen » : dans la partie peinte de sa boîte, puis scrollIntoView (seul le corps de la feuille
//     défile, aucune boîte overflow:hidden), puis elementFromPoint en son centre = le bouton (cliquable) ;
//   ④ MUTANT : le style en ligne retiré dans la page → ① ROUGE (le banc mord ; ce sont les mesures « avant »).
//  BANC_MESS=<fichier> : les mesures en JSON. Sans Chromium : le banc le dit et se tait. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => d === "kraftstoff:mehrere_belege_1201" }));
const { css } = await import("../../../styles.js");
const { default: TankBlattDetail } = await import("../TankBlattDetail.jsx");
const { default: TankBelegAkte } = await import("../TankBelegAkte.jsx");

const ANFRAGE = {
  id: "an-probe", nummer: "KA-77", status: "beleg_erhalten", maId: "ma-probe", createdAt: "2026-11-30T07:00:00.000Z",
  startAdresse: "Lager Nord, Industriestraße 12, 10115 Berlin", zielAdresse: "Baustelle Süd, Am Bahndamm 4, 14467 Potsdam",
  umwege: [{ adresse: "Tankstelle Ringstraße 8, 10827 Berlin", grund: "Tanken" }],
  betragFreigegeben: 120, transaktion: { id: "tx-probe", betrag: 120 },
  beleg: { id: "bl-probe", status: "eingereicht", betragGesendet: 120, belegBetrag: 226.45, dateien: ["d1", "d2", "d3"],
    teile: [
      { id: "t1", betrag: 62.4, status: "geprueft", betragGeprueft: 62.4, dateien: ["d1"], ocrBetrag: 62.4, createdAt: "2026-11-30T08:10:00.000Z" },
      { id: "t2", betrag: 59.9, status: "eingereicht", dateien: ["d2"], ocrBetrag: 59.9, createdAt: "2026-11-30T12:40:00.000Z" },
      { id: "t3", betrag: 104.15, status: "eingereicht", dateien: ["d3"], ocrBetrag: 104.15, ueberzogen: true, createdAt: "2026-12-01T06:55:00.000Z" },
    ] },
};
const HTML = renderToStaticMarkup(
  <div className="maapp">
    <div className="mx-scrim on" />
    <div className="mx-sheet on" role="dialog" aria-modal="true">
      <TankBlattDetail anfrage={ANFRAGE} onClose={() => {}} onTeam={() => {}} onBeleg={() => {}}
        akte={<TankBelegAkte anfrage={ANFRAGE} onTeilHinzufuegen={async () => ({})} />} />
    </div>
  </div>);

const PFAD = [process.env.CHROME_PATH].find((p) => p && fs.existsSync(p));
let browser = null, grund = "";
const mess = [];
beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => {
  if (browser) await browser.close();
  if (process.env.BANC_MESS) fs.writeFileSync(process.env.BANC_MESS, JSON.stringify(mess, null, 1));
});

async function seite(breite, hoehe, thema) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe } });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html data-theme="${thema}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${HTML}</body></html>`);
  return { ctx, page };
}
const messen = (page) => page.evaluate(() => {
  const k = document.querySelector(".mx-sh-b");
  const boxen = [...k.children].filter((e) => e.classList.contains("mx-nk-sum")).map((e) => ({
    was: e.classList.contains("mxb3-akte") ? "akte" : "strecke", h: e.clientHeight, inhalt: e.scrollHeight }));
  const knopf = [...document.querySelectorAll("button")].find((b) => /Weiteren Tankbeleg hochladen/.test(b.textContent));
  const akte = knopf.closest(".mxb3-akte");
  // avant tout défilement : le bouton est-il DANS la partie peinte de sa boîte (overflow:hidden) ? (y relatifs au haut de la boîte)
  const imKasten = knopf.getBoundingClientRect().bottom <= akte.getBoundingClientRect().bottom + 0.5;
  const knopfImKasten = Math.round(knopf.getBoundingClientRect().top - akte.getBoundingClientRect().top);
  knopf.scrollIntoView({ block: "center" });
  // scrollIntoView sait faire défiler une boîte overflow:hidden — un doigt, non : un tel défilement ne compte pas
  const versteckt = []; for (let e = knopf.parentElement; e && e !== k; e = e.parentElement) if (e.scrollTop > 0) versteckt.push(e.className || e.tagName);
  const r = knopf.getBoundingClientRect();
  const kr = k.getBoundingClientRect();
  const oben = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { boxen, koerper: { h: k.clientHeight, inhalt: k.scrollHeight, scrollTop: k.scrollTop }, imKasten, knopfImKasten, versteckt,
    knopfY: Math.round(r.top), schnittY: Math.round(kr.bottom),
    klickbar: !!oben && (oben === knopf || knopf.contains(oben)) && versteckt.length === 0 && imKasten, seitlich: document.documentElement.scrollWidth > document.documentElement.clientWidth };
});

describe("P1 · TankBelegAkte in TankBlattDetail : ganz sichtbar, Knopf erreichbar", () => {
  for (const [breite, hoehe] of [[320, 568], [375, 812]]) for (const thema of ["light", "dark"]) {
    it(`${breite}×${hoehe} ${thema}`, async () => {
      if (!browser) { console.warn("[css-hotfix-1202] sans Chromium : " + grund); return; }
      const { ctx, page } = await seite(breite, hoehe, thema);
      try {
        const nachher = await messen(page);
        // ④ mutant : le remède retiré dans la page (les mesures « avant »)
        await page.evaluate(() => { for (const e of document.querySelectorAll(".mx-sh-b>.mx-nk-sum")) { e.style.flexShrink = ""; e.scrollTop = 0; } document.querySelector(".mx-sh-b").scrollTop = 0; });
        const vorher = await messen(page);
        mess.push({ breite, hoehe, thema, vorher, nachher });
        expect(nachher.boxen.map((b) => b.was).sort()).toEqual(["akte", "strecke"]);
        for (const b of nachher.boxen) expect(b.h, b.was).toBe(b.inhalt);          // ①
        expect(nachher.koerper.inhalt).toBeGreaterThan(nachher.koerper.h);           // ②
        expect(nachher.klickbar).toBe(true);                                         // ③
        expect(nachher.seitlich).toBe(false);
        expect(vorher.boxen.some((b) => b.h < b.inhalt)).toBe(true);                 // ④ le banc mord
        expect(vorher.klickbar).toBe(false);
      } finally { await ctx.close(); }
    }, 60000);
  }
});
