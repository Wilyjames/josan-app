// ============================================================
//  NETZ · COCKPIT MESURÉ DANS CHROMIUM (M9, 02.12, lot netz-cockpit-1202). Scène browser/netz-cockpit.jsx : le vrai onglet
//  Abläufe, la vraie feuille, la clé « an », un client simulé.
//  320 / 375 / 768 / 1280 px × clair / sombre × « Was ist das hier? » ouvert / replié :
//   · aucun défilement horizontal, aucun élément du Cockpit au-delà de la fenêtre ;
//   · chaque bouton du Cockpit ≥ 44 × 44 px ;
//   · contraste AA (≥ 4,5:1 ; ≥ 3:1 pour le texte ≥ 18,66 px gras / 24 px) de chaque texte du Cockpit, mesuré sur le fond réel ;
//   · UNE lecture groupée : 4 RPC du réseau au montage ;
//   · la feuille « Wie funktioniert das? » s'ouvre et tient dans 320 px ; l'état vide « Alles erledigt 🎉 ».
//   · r2 (P2) : barre de progression ≥ 3:1 sur sa piste, dans les deux thèmes ; bannière en 3 colonnes ; « Ja » / « Nein » sur
//     une ligne ; la feuille d'aide n'a qu'UN bouton.
//   · r3d (P2) : ⏸ / ▶ réussis après un refus : aucun défilement, le message reste à l'écran ; (P3) « Nachtragen » sans césure ;
//   · r3c (P1) : « Nachtragen » dans son bouton à 320/375/768/1280 × clair/sombre ; la ligne « neue Abläufe » à sa taille.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/netz-cockpit.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

// dans la page : mesures du Cockpit
const messen = () => {
  const d = document.documentElement;
  const c = document.querySelector("[data-anker='tagesbericht.netz.cockpit']");
  const alle = c ? [c, ...c.querySelectorAll("*")] : [];
  const rechts = Math.max(...alle.map((e) => e.getBoundingClientRect().right));
  const links = Math.min(...alle.map((e) => e.getBoundingClientRect().left));
  const klein = [...(c ? c.querySelectorAll("button") : [])].map((b) => { const r = b.getBoundingClientRect(); return { t: b.innerText.slice(0, 30), w: r.width, h: r.height }; })
    .filter((b) => b.w < 44 || b.h < 44);
  // contraste : la couleur du texte sur le premier fond opaque des ancêtres
  const rgb = (s) => {
    let m = /rgba?\(([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    m = /color\(srgb ([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    return null;
  };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => {
    const schichten = [];
    for (let x = e; x; x = x.parentElement) { const b = rgb(getComputedStyle(x).backgroundColor); if (b && b.a > 0) { schichten.push(b); if (b.a >= 1) break; } }
    if (!schichten.length || schichten[schichten.length - 1].a < 1) schichten.push(rgb(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 });
    let o = schichten.pop();
    while (schichten.length) { const s = schichten.pop(); o = { r: s.r * s.a + o.r * (1 - s.a), g: s.g * s.a + o.g * (1 - s.a), b: s.b * s.a + o.b * (1 - s.a), a: 1 }; }
    return o;
  };
  const schwach = []; let gemessen = 0; let unlesbar = 0; let minK = 99;
  for (const e of alle) {
    const eigen = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!eigen) continue;
    const st = getComputedStyle(e);
    if (st.visibility === "hidden" || st.display === "none") continue;
    const fg = rgb(st.color); const bg = fond(e);
    if (!fg || !bg) { unlesbar += 1; continue; }
    const btn = e.closest("button");
    const l1 = lum(fg); const l2 = lum(bg);
    const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(st.fontSize); const fett = Number(st.fontWeight) >= 700;
    const soll = px >= 24 || (fett && px >= 18.66) ? 3 : 4.5;
    gemessen += 1; if (k < minK) minK = k;
    if (k < soll && !(btn && btn.disabled)) schwach.push(`${e.textContent.trim().slice(0, 40)} ${k.toFixed(2)}<${soll}`);
  }
  // r2 (P2) : la barre (remplissage sur sa piste) ≥ 3:1 ; la bannière en 3 colonnes ; « Ja » / « Nein » sur une ligne
  const kontrast = (a, b) => { const l1 = lum(a); const l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const balken = [...(c ? c.querySelectorAll("[data-cockpit-balken-voll]") : [])].map((v) => kontrast(rgb(getComputedStyle(v).backgroundColor), fond(v.parentElement)));
  const zg = c ? c.querySelector("[data-cockpit='zahlen']") : null;
  const zahlenZeilen = zg ? new Set([...zg.children].map((k) => Math.round(k.getBoundingClientRect().top))).size : 0;
  const jaNein = [...(c ? c.querySelectorAll("[data-cockpit-karte='warten']") : [])].map((k) => {
    const ja = k.querySelector("[data-cockpit-geste='ja']"); const nein = k.querySelector("[data-cockpit-geste='nein']");
    // r3 (P2) : même ligne ET chaque libellé sur UNE ligne (« Ja, machen » ne se coupe plus)
    const eineZeile = (b) => { const st = getComputedStyle(b); const lh = parseFloat(st.lineHeight) || parseFloat(st.fontSize) * 1.3;
      const inhalt = b.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom); return inhalt < lh * 1.8 && b.scrollWidth <= b.clientWidth + 1; };
    return Math.abs(ja.getBoundingClientRect().top - nein.getBoundingClientRect().top) < 1 && eineZeile(ja) && eineZeile(nein); });
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, breite: window.innerWidth, klein, schwach, gemessen, unlesbar, minK, balken, zahlenZeilen, jaNein,
    text: c ? c.innerText : "", rufe: [...window.__rufe] };
};

describe("NETZ · Cockpit — Chromium, 4 largeurs × clair/sombre × aide ouverte/repliée", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA, une lecture groupée", async () => {
    const fehler = [];
    for (const breite of [320, 375, 768, 1280]) for (const dark of ["0", "1"]) for (const was of ["auf", "zu"]) {
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}&was=${was}`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit-karte='warten']", { timeout: 90000 });
      await page.waitForFunction(() => document.querySelectorAll("[data-cockpit-karte='laufen']").length === 2);
      const m = await page.evaluate(messen);
      const name = `${breite}px ${dark === "1" ? "dunkel" : "hell"} Hilfe ${was}`;
      console.log(`[cockpit] ${name}: ${m.gemessen} textes, contraste min ${m.minK.toFixed(2)}:1, illisibles ${m.unlesbar}`);
      if (m.scroll > 0) fehler.push(`${name}: défilement horizontal ${m.scroll}`);
      if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${name}: déborde (${m.links}…${m.rechts})`);
      if (m.klein.length) fehler.push(`${name}: cibles < 44 px ${JSON.stringify(m.klein)}`);
      if (m.schwach.length) fehler.push(`${name}: contraste ${m.schwach.join(" | ")}`);
      if (m.gemessen < 40) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
      if (!m.balken.length || m.balken.some((k) => k < 3)) fehler.push(`${name}: barre < 3:1 ${JSON.stringify(m.balken.map((k) => k.toFixed(2)))}`);   // r2 (P2.1)
      if (m.zahlenZeilen !== 1) fehler.push(`${name}: bannière sur ${m.zahlenZeilen} lignes`);   // r2 (P2.3) : 3 colonnes, même à 320 px
      if (!m.jaNein.length || m.jaNein.some((x) => !x)) fehler.push(`${name}: « Ja » / « Nein » pas sur une ligne (ou un libellé coupé)`);   // r2 (P2.4)
      if (breite === 320 && was === "zu") console.log(`[cockpit] barre ${m.balken.map((k) => k.toFixed(2)).join("/")}:1 (${dark === "1" ? "sombre" : "clair"})`);
      expect(m.text.includes("Hier siehst du alle Abläufe im Betrieb")).toBe(was === "auf");
      expect(m.text).toContain("Das Netz arbeitet automatisch");
      expect(m.rufe.slice().sort()).toEqual(["netz_echt_status", "netz_leitung_lesen", "netz_schutz_einstufung", "netz_steuerung_versionen", "tagesbericht_netz_vorschlaege_lesen"]);   // r3 : + l'Einstufung (clé AN), même lecture groupée
      expect(m.text).toContain("2 neue Abläufe – bitte einstufen");
      if (breite === 320 && was === "zu") {   // la feuille « Wie funktioniert das? »
        await page.click("[data-cockpit-geste='wie']");
        await page.waitForSelector("[data-cockpit='wie']");
        const b = await page.evaluate(() => { const d = document.querySelector("[role='dialog'] .modal") || document.querySelector("[role='dialog']");
          const r = d.getBoundingClientRect(); return { rechts: r.right, links: r.left, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            punkte: document.querySelectorAll("[data-cockpit='wie'] li").length }; });
        if (b.rechts > 320.5 || b.links < -0.5 || b.scroll > 0) fehler.push(`${name}: feuille d'aide déborde ${JSON.stringify(b)}`);
        expect(b.punkte).toBe(5);
        expect(await page.evaluate(() => document.querySelectorAll("[role='dialog'] button").length)).toBe(1);   // r2 (P3) : un seul bouton pour fermer
      }
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);

  // r3c (P1, M3) : « Entscheidung nachtragen » (150 px de texte) débordait d'un bouton de 110 px à 320 px (illisible en sombre)
  it("r3c : « Nachtragen » tient dans son bouton (4 largeurs × clair/sombre) ; la ligne « neue Abläufe » à la taille de son texte, ≥ 44 px", async () => {
    const fehler = [];
    for (const breite of [320, 375, 768, 1280]) for (const dark of ["0", "1"]) {
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}&was=zu&nach=1`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit-nachtragen]", { timeout: 90000 });
      const name = `${breite}px ${dark === "1" ? "dunkel" : "hell"}`;
      const m = await page.evaluate(messen);
      const n = await page.evaluate(() => {
        const karte = document.querySelector("[data-cockpit-nachtragen]").closest("[data-cockpit-karte='warten']");
        const b = karte.querySelector("[data-cockpit-geste='ja']");
        const rb = b.getBoundingClientRect(); const rk = karte.getBoundingClientRect();
        // le texte entier dans le bouton : aucun débordement (scroll) ; chaque ligne du texte dans le cadre du bouton
        const rg = document.createRange(); rg.selectNodeContents(b);
        const zeilen = [...rg.getClientRects()];
        const drin = zeilen.every((z) => z.left >= rb.left - 0.5 && z.right <= rb.right + 0.5);
        // r3d (P3) : « Nachtragen » jamais coupé (« Nachtra-/gen ») : le mot sur UNE ligne, hyphens none
        const tn = [...b.childNodes].find((x) => x.nodeType === 3 && x.textContent.includes("Nachtragen"));
        const wr = document.createRange(); if (tn) { const i = tn.textContent.indexOf("Nachtragen"); wr.setStart(tn, i); wr.setEnd(tn, i + 10); }
        const wortZeilen = tn ? new Set([...wr.getClientRects()].map((z) => Math.round(z.top))).size : 0;
        const e = document.querySelector("[data-cockpit-geste='einstufen']");
        const re = e ? e.getBoundingClientRect() : null; const rp = e ? e.parentElement.getBoundingClientRect() : null;
        return { wortZeilen, hyphens: getComputedStyle(b).hyphens, text: b.innerText.trim(), ueber: b.scrollWidth - b.clientWidth, drin, inKarte: rb.left >= rk.left - 0.5 && rb.right <= rk.right + 0.5,
          hoehe: rb.height, einstufen: e ? { breite: re.width, eltern: rp.width, hoehe: re.height } : null };
      });
      if (n.text !== "✅ Nachtragen") fehler.push(`${name}: libellé « ${n.text} »`);
      if (n.ueber > 1 || !n.drin || !n.inKarte) fehler.push(`${name}: « Nachtragen » déborde (${n.ueber} px, drin ${n.drin}, in Karte ${n.inKarte})`);
      if (n.hoehe < 44) fehler.push(`${name}: bouton ${n.hoehe} px`);
      if (n.wortZeilen !== 1 || n.hyphens !== "none") fehler.push(`${name}: « Nachtragen » coupé (${n.wortZeilen} lignes, hyphens ${n.hyphens})`);
      if (m.scroll > 0 || m.rechts > breite + 0.5) fehler.push(`${name}: défilement / débordement`);
      if (m.schwach.length) fehler.push(`${name}: contraste ${m.schwach.join(" | ")}`);
      if (m.klein.length) fehler.push(`${name}: cibles < 44 px ${JSON.stringify(m.klein)}`);
      if (!n.einstufen) fehler.push(`${name}: ligne « neue Abläufe » absente`);
      else {
        if (n.einstufen.hoehe < 44) fehler.push(`${name}: « neue Abläufe » ${n.einstufen.hoehe} px de haut`);
        if (breite >= 768 && n.einstufen.breite >= n.einstufen.eltern - 1) fehler.push(`${name}: « neue Abläufe » sur toute la largeur`);
      }
      if (breite === 320) console.log(`[cockpit r3c] ${name}: « ${n.text} » ${n.hoehe.toFixed(0)} px, débord ${n.ueber} ; neue Abläufe ${n.einstufen && n.einstufen.breite.toFixed(0)}/${n.einstufen && n.einstufen.eltern.toFixed(0)} px`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);

  // r3d (P2, M3) : après un ⏸ / ▶ réussi (rouge affiché dans la Steuerung), plus de défilement vers la Steuerung — le message reste à l'écran
  it("r3d : ⏸ puis ▶ réussis après un refus : le message reste visible, scrollY ne bouge pas", async () => {
    const fehler = [];
    for (const [art, ok] of [["pause", "Pausiert."], ["weiter", "Fortgesetzt."]]) for (const breite of [320, 1280]) {
      const page = await browser.newPage({ viewport: { width: breite, height: 700 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?was=zu&steuern=${art}`, { timeout: 120000 });
      await page.waitForSelector(`[data-cockpit-steuer='${art}']`, { timeout: 90000 });
      const klick = async () => { await page.click(`[data-cockpit-steuer='${art}']`); await page.click(".btn-prim"); };
      await klick();
      await page.waitForSelector("[data-anker='tagesbericht.netz.steuerung.hinweis']", { timeout: 90000 });
      await page.waitForTimeout(1500);   // le défilement vers la Steuerung (voulu, sur le refus) est fini
      await klick();
      await page.waitForFunction((t) => { const e = document.querySelector("[data-cockpit-meldung-steuern]"); return !!e && e.textContent.includes(t); }, ok, { timeout: 90000 });
      const y0 = await page.evaluate(() => window.scrollY);
      await page.waitForTimeout(1500);
      const m = await page.evaluate(() => { const e = document.querySelector("[data-cockpit-meldung-steuern]"); const r = e.getBoundingClientRect();
        return { y: window.scrollY, sichtbar: r.top >= 0 && r.bottom <= window.innerHeight, rot: document.querySelectorAll("[data-anker='tagesbericht.netz.steuerung.hinweis']").length }; });
      const name = `${art} ${breite}px`;
      if (Math.abs(m.y - y0) > 1) fehler.push(`${name}: scrollY ${y0} → ${m.y}`);
      if (!m.sichtbar) fehler.push(`${name}: message hors de l'écran`);
      if (m.rot !== 0) fehler.push(`${name}: le rouge reste`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);

  it("état vide : « Alles erledigt 🎉 », sans débordement à 320 px", async () => {
    const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}${SEITE}?leer=1`, { timeout: 120000 });
    await page.waitForSelector("[data-cockpit-leer]", { timeout: 90000 });
    const m = await page.evaluate(messen);
    expect(m.text).toContain("Alles erledigt 🎉");
    expect(m.scroll).toBeLessThanOrEqual(0);
    expect(m.rechts).toBeLessThanOrEqual(320.5);
    expect(m.klein).toEqual([]);
    await page.close();
  }, 180000);
});
