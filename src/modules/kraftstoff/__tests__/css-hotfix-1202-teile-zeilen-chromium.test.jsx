// ============================================================
//  M9 (02.12.2026) — CSS-HOTFIX P2 (audit CSS de M3, 02.12) : les lignes de Teilbelege et les groupes Lexoffice.
//  (a) Teilbelege.jsx TeilZeile (MA et Leitstand) : rangée flex qui passe à la ligne (gap) ; statut, 📎, OCR, date
//      insécables ; le « · » HORS de la pastille .kf-ocr ; l'avertissement « übersteigt … » en bloc (ligne entière) ;
//      « ✎ Entscheidung ändern » toujours sur sa propre ligne ; DateiLink marginLeft 6 comme la variante linkbtn.
//  (b) LexofficeStatus.jsx : chaque Teil = un groupe inline-flex (pastille, pastilles secondaires « Teil n: », bouton
//      aria-label « Teil n: … » ; une seule unité : le balisage d'hier) ; aucune pastille / aucun bouton d'un Teil ne chevauche ceux d'un autre ; écart de rangée.
//  (c) LeitstandBelege : la .kf-liste d'une phase qui porte un Beleg à Teile prend `.ganz` (styles.js:3533, existante) —
//      pas de défilement dans le défilement, « Beleg abschließen » dans la page.
//  Vrai Chromium, feuille de la maison entière (styles.js `css`), balisage des VRAIS composants (renderToStaticMarkup).
//  320 / 375 / 768 / 1280 px, clair et sombre. BANC_MESS=<fichier> : les mesures. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";

const AN = new Set(["kraftstoff:mehrere_belege_1201", "kraftstoff:lexoffice_status_1201"]);
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => AN.has(d) }));
let zeilen = [];
vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: zeilen, error: null }) }) }) }), rpc: vi.fn() } }));

const { css } = await import("../../../styles.js");
const { TeilbelegeMa } = await import("../components/Teilbelege.jsx");
const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");
const L = await import("../lexofficeStatus.js");

const BELEG = { id: "bl-probe", transaktionId: "tx-probe", status: "eingereicht", betragGesendet: 120, belegBetrag: 226.45, dateien: ["d1", "d2", "d3"],
  teile: [
    { id: "t1", betrag: 62.4, status: "geprueft", betragGeprueft: 62.4, dateien: ["d1"], ocrBetrag: 62.4, createdAt: "2026-11-30T08:10:00.000Z" },
    { id: "t2", betrag: 59.9, status: "eingereicht", dateien: ["d2", "d2b"], ocrBetrag: 59.9, createdAt: "2026-11-30T12:40:00.000Z" },
    { id: "t3", betrag: 104.15, status: "eingereicht", dateien: ["d3"], ocrBetrag: 104.15, ueberzogen: true, createdAt: "2026-12-01T06:55:00.000Z" },
  ] };
const ANFRAGE = { id: "an-probe", maId: "ma-probe", name: "Probe Fahrerin", status: "beleg_erhalten", createdAt: "2026-11-30T07:00:00.000Z",
  betragVorschlag: 120, betragFreigegeben: 120, transaktion: { id: "tx-probe", anfrageId: "an-probe", betrag: 120, gesendetAm: "2026-11-30T07:30:00.000Z" }, beleg: BELEG };
const LT = { anfragen: [ANFRAGE], bewegungen: [], konten: {}, chats: [], belegverluste: [], belegPruefen: () => {}, belegAblehnen: () => {},
  pruefungWiederOeffnen: () => {}, belegTeilPruefen: () => {}, belegTeilAblehnen: () => {}, belegAbschliessen: () => {}, chatSenden: () => {} };
const LEX = [
  { beleg_id: "bl-probe", teil_id: "t1", status: "wartet_freigabe", betrag_gesendet: "62.40", betrag_aktuell: "60.00" },
  { beleg_id: "bl-probe", teil_id: "t2", status: "gesendet", betrag_gesendet: "59.90", betrag_aktuell: "62.00" },
  { beleg_id: "bl-probe", teil_id: "t3", status: "verworfen", betrag_gesendet: null, betrag_aktuell: "104.15" },
];

let HTML_MA = "", HTML_LT = "";
const PFAD = [process.env.CHROME_PATH].find((p) => p && fs.existsSync(p));
let browser = null, grund = "";
const mess = [];
beforeAll(async () => {
  zeilen = LEX; L.lexofficeCacheLeeren(); await L.lexofficeZeilenLaden();
  HTML_MA = renderToStaticMarkup(<div className="kf-item" style={{ margin: 16 }}><TeilbelegeMa anfrage={ANFRAGE} oeffnen={() => {}} onTeilHinzufuegen={() => {}} /></div>);
  HTML_LT = renderToStaticMarkup(<LeitstandBelege lt={LT} drole="kraftstoff" wer="Probe KM" toast={() => {}} />);
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => {
  if (browser) await browser.close();
  if (process.env.BANC_MESS) fs.writeFileSync(process.env.BANC_MESS, JSON.stringify(mess, null, 1));
});

async function seite(html, breite, thema) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 } });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html data-theme="${thema}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div class="content" style="padding:0 16px">${html}</div></body></html>`);
  return { ctx, page };
}
const zeilenMessen = (page) => page.evaluate(() => {
  const ueber = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  const zeilen = [...document.querySelectorAll('[data-anker="kraftstoff.teilbeleg"]')].map((z) => {
    const zr = z.getBoundingClientRect();
    const stuecke = [...z.querySelectorAll(':scope>.kf-chip, :scope>button.linkbtn, :scope>.kf-datei>button, .kf-ocr:not(.warn), :scope>.fns')];
    const mehrzeilig = stuecke.filter((e) => e.getClientRects().length > 1 || e.getBoundingClientRect().height > 2 * parseFloat(getComputedStyle(e).lineHeight || "20") + 12)
      .map((e) => e.textContent.trim());
    const punktInOcr = [...z.querySelectorAll(".kf-ocr")].some((e) => /·/.test(e.textContent));
    const warn = z.querySelector(".kf-ocr.warn");
    const aendern = z.querySelector('[data-anker="kraftstoff.teilbeleg-aendern"]');
    const andere = [...z.children].filter((e) => !e.contains(aendern) && e !== warn && !e.classList.contains("kf-abl"));
    return { breite: Math.round(zr.width), ueberlauf: z.scrollWidth - z.clientWidth, mehrzeilig, punktInOcr,
      warnGanz: warn ? warn.getBoundingClientRect().width >= zr.width - 2 : null,
      aendernEigeneZeile: aendern ? andere.every((e) => e.getBoundingClientRect().bottom <= aendern.getBoundingClientRect().top + 1) : null };
  });
  const lx = document.querySelector('[data-anker="kraftstoff.lexoffice-zeile"]');
  let lexUeberlappung = [];
  if (lx) {
    const teile = [...lx.querySelectorAll(".kf-chip, button")].map((e) => ({ e, r: e.getBoundingClientRect(), t: e.textContent.trim().slice(0, 40) }));
    for (let i = 0; i < teile.length; i++) for (let j = i + 1; j < teile.length; j++) if (ueber(teile[i].r, teile[j].r)) lexUeberlappung.push([teile[i].t, teile[j].t]);
  }
  const listen = [...document.querySelectorAll(".kf-liste")].filter((l) => l.querySelector('[data-anker="kraftstoff.teilbelege-pruefung"]'))
    .map((l) => ({ ganz: l.classList.contains("ganz"), innenScroll: l.scrollHeight - l.clientHeight }));
  return { zeilen, lexUeberlappung, lexAria: lx ? [...lx.querySelectorAll("button[aria-label]")].map((b) => b.getAttribute("aria-label")) : [],
    listen, seitlich: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});

describe("P2 · Teilbelege-Zeilen, Lexoffice-Gruppen, Leitstand-Liste", () => {
  it("SSR : la liste du Leitstand qui porte un Beleg à Teile prend .ganz ; les groupes Lexoffice disent leur Teil", () => {
    expect(HTML_LT).toMatch(/<div class="kf-liste ganz">/);
    expect(HTML_LT).toContain('aria-label="Teil 1: An Lexoffice freigeben"');
    expect(HTML_LT).toContain(">Teil 2: Betrag geändert — in Lexoffice prüfen</span>");
    expect((HTML_LT.match(/<span data-teil="[123]"/g) || []).length).toBe(3);
    expect(HTML_MA).not.toMatch(/class="kf-ocr"> ·/);
  });
  for (const breite of [320, 375, 768, 1280]) for (const thema of ["light", "dark"]) {
    it(`${breite} ${thema}`, async () => {
      if (!browser) { console.warn("[css-hotfix-1202] sans Chromium : " + grund); return; }
      for (const [wo, html] of [["ma", HTML_MA], ["leitstand", HTML_LT]]) {
        const { ctx, page } = await seite(html, breite, thema);
        try {
          const m = await zeilenMessen(page);
          mess.push({ wo, breite, thema, ...m });
          expect(m.zeilen.length, wo).toBe(3);
          for (const z of m.zeilen) {
            expect(z.ueberlauf, wo).toBeLessThanOrEqual(0);
            expect(z.mehrzeilig, wo).toEqual([]);
            expect(z.punktInOcr, wo).toBe(false);
            if (z.warnGanz !== null) expect(z.warnGanz, wo).toBe(true);
            if (z.aendernEigeneZeile !== null) expect(z.aendernEigeneZeile, wo).toBe(true);
          }
          expect(m.seitlich, wo).toBeLessThanOrEqual(0);
          if (wo === "leitstand") {
            expect(m.lexUeberlappung).toEqual([]);
            expect(m.lexAria).toContain("Teil 1: An Lexoffice freigeben");
            expect(m.listen).toEqual([{ ganz: true, innenScroll: 0 }]);
          }
        } finally { await ctx.close(); }
      }
    }, 60000);
  }
});
