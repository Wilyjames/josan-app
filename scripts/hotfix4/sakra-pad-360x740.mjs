#!/usr/bin/env node
// ============================================================
//  HOTFIX 4 · FEHLER 21 — LE PAD DE LA SAKRA APRÈS UN TRAIT, À 360 × 740,
//  DANS L'APPLICATION QUI TOURNE.
//
//  Auflage avant déploiement, K3-PRÜFER-D (#36 6525085629, Befund 3), mot
//  pour mot : « Das Sakra-Pad nach einem Strich bei 360×740 ist in der
//  echten App nicht gemessen, nur in jsdom. Das muss vor dem Deploy auf
//  einem Gerät oder in Playwright belegt werden. »
//
//  CE QUE LE BANC EXISTANT FAIT DÉJÀ, et pourquoi il ne suffit pas :
//  `src/__tests__/hotfix4-signatur-pad-layout.test.jsx` tourne dans un VRAI
//  Chromium, avec la VRAIE feuille et les VRAIS composants — mais rendus en
//  markup STATIQUE (`page.setContent`), sans React qui vit derrière. Le
//  garde-fou `padImBlick` y est réinjecté à la main, et la ligne qui
//  apparaît après un trait y est REJOUÉE par un `div` inséré
//  (`WACHSEN_VOR_FELD`). C'est une bonne mesure de la feuille ; ce n'est pas
//  l'application. Ici : vite, l'écran du Mitarbeiter, le document ouvert, le
//  pad ouvert par SON bouton, et un trait au DOIGT sur le canvas.
//
//  CE QUI EST MESURÉ, après le trait et sans que personne ne défile :
//    (1) le trait a bien pris      — l'encre est sur le canvas (pixels lus).
//    (2) le pad est dans la bande  — sous l'en-tête `.mahead`, au-dessus de
//                                    la barre d'onglets `.tabbar`, dans la
//                                    largeur de l'écran.
//    (3) « Unterschrift speichern » est dans la bande, lui aussi, et il est
//        ATTEIGNABLE : `elementFromPoint` à son centre tombe sur lui, pas
//        sur un élément fixe posé par-dessus.
//    (4) personne n'a défilé      — `scrollY` est le même avant et après la
//        mesure ; le banc ne fait défiler à aucun moment.
//
//  Local seulement : vite + les mondes de démo, données inventées, réseau
//  extérieur coupé par une route qui n'autorise que l'origine de vite.
//  Pas de staging, pas de prod, rien d'écrit. Le serveur vite vit DANS cette
//  exécution et est arrêté dans le `finally` — aucun processus ne survit.
//
//  B-04 v2 (31.10.2026) : QUER (niedriger Querbildschirm, Höhe ≤ 500 px) ist
//  das Pad eine VOLLBILD-ANSICHT über der ganzen App. Dort ist die Bande der
//  ganze Schirm, und es kommen hinzu :
//    (6) die Ansicht ist fixiert und deckt den Schirm, also Kopf und
//        Tab-Leiste : die Mitte von `.mahead` und `.tabbar` trifft die Ansicht.
//    (7) jeder Knopf und Link der Ansicht liegt ganz am Schirm und ist frei
//        (elementFromPoint an seiner Mitte), und die Ansicht scrollt nicht
//        (scrollHeight ≤ clientHeight) : kein Scrollen nötig.
//    (8) die Fußleiste : « Abbrechen » links, « Unterschrift speichern »
//        rechts, gleich hoch, auf einer Linie.
//    (9) « Blatt anzeigen » : ein Tap klappt das Blatt in der Ansicht auf,
//        es liegt am Schirm, (7) und (8) gelten weiter.
//  Hochkant gelten (1)–(5) wie bisher.
//
//  B-04 v3 (31.10.2026, Urteil K4-PRÜFER-29 #43 6539912547) :
//    (10) Kreis → Kreis : ein gezeichneter Kreis bleibt am Schirm ein Kreis
//         (Seitenverhältnis 1,0 ± 0,02), nach « Blatt anzeigen » und nach
//         « Blatt ausblenden », und die Tinte geht dabei nicht verloren.
//         In allen Formaten, hochkant eingeschlossen.
//    (11) Nichts kleiner (K1E-15) : quer ist das Pad mit UND ohne Blatt
//         mindestens so groß wie auf der Basis 896357c0c.
//    (13) Name-Kasten + langer Fehler (synthetisch ins laufende DOM, wie
//         DokumentAnsicht.jsx sie rendert ; die Demo-Welt hat keine
//         Kunden-Zone) : das Pad bleibt quer ≥ Basis, mit und ohne Blatt ;
//         reicht der Platz nicht, scrollt die Ansicht (K1E-15 Rückfall).
//    (6t) Toasts : .toasts liegt über der Ansicht (Auflage 5).
//    (12) Escape : quer schließt es die Ansicht wie « Abbrechen » (und die
//         Scroll-Sperre ist gelöst) ; hochkant bleibt das Pad offen
//         (heutiges Verhalten, kein Zug geht durch ein Versehen verloren).
//    (6) misst jetzt zusätzlich die Geometrie : z-index der Ansicht über
//         Kopf und Tab-Leiste, deckender Grund — nicht nur den Treffer, der
//         « vakuum » grün war, wenn der Kopf weggescrollt ist.
//
//    node scripts/hotfix4/sakra-pad-360x740.mjs [--vp 360x740,844x390,740x360,667x375] [--mid arvid-brachfeld] [--dump <dir>]
//
//  Sortie 0 = tout vert · 1 = ROT (une mesure échoue) · 2 = banc cassé
//  (pas de Chromium, vite ne part pas, l'écran n'arrive pas). On distingue
//  les deux : un banc cassé n'est pas un verdict sur le code.
// ============================================================
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
// B-04 K1E-15 : le couche (844 x 390, FEHLER 21 quer) fait partie du banc par defaut.
const VP = arg("vp", "360x740,844x390,740x360,667x375").split(",").map((x) => x.split("x").map(Number));
const MID = arg("mid", "arvid-brachfeld");
const DUMP = arg("dump", "");
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bericht = [];
let code = 0;
const sag = (s) => { console.log(s); bericht.push(s); };
const rot = (s) => { code = Math.max(code, 1); sag("ROT  " + s); };
const gruen = (s) => sag("grün " + s);
const kaputt = (s) => { code = 2; sag("BANK " + s); };
const nr = (x) => Math.round(x);
// K1E-15 « nichts kleiner » : die Pad-Fläche der Basis 896357c0c (Urteil K4-PRÜFER-29, §3).
const BASIS = { "844x390": [430, 101], "740x360": [430, 94], "667x375": [430, 98] };
const ASPEKT_TOL = 0.02;

/** (10) Der Zug am Schirm : Begrenzungsrahmen der Tinte im Bitmap, umgerechnet
 *  in CSS-Pixel mit der waagerechten UND der senkrechten Anzeige-Skala. */
const ZUG = () => {
  const cv = document.querySelector("canvas.signatur-pad");
  if (!cv) return { fehlt: true };
  const r = cv.getBoundingClientRect();
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1, tinte = 0;
  try {
    const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
      const i = (y * cv.width + x) * 4;
      if (d[i + 3] > 16 && (d[i] < 240 || d[i + 1] < 240 || d[i + 2] < 240)) {
        tinte++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  } catch (e) { return { fehlt: true }; }
  if (!tinte) return { tinte: 0, pw: r.width, ph: r.height, cw: cv.width, ch: cv.height };
  const sx = r.width / cv.width, sy = r.height / cv.height;
  const bw = (x1 - x0 + 1) * sx, bh = (y1 - y0 + 1) * sy;
  return { tinte, pw: r.width, ph: r.height, cw: cv.width, ch: cv.height, bw, bh, aspekt: bw / bh };
};

/** Les rectangles, la bande libre, l'encre, et qui reçoit le clic au centre du bouton. */
const MESSEN = () => {
  const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const cv = document.querySelector("canvas.signatur-pad");
  const k = document.querySelector('[data-anker="dokument.unterschrift-speichern"]');
  if (!cv || !k) return { fehlt: !cv ? "canvas.signatur-pad" : "dokument.unterschrift-speichern" };
  const kopf = document.querySelector(".mahead");
  const fuss = document.querySelector(".tabbar");
  const band = { o: kopf ? kopf.getBoundingClientRect().bottom : 0, u: fuss ? fuss.getBoundingClientRect().top : innerHeight };
  // L'encre : on compte les pixels non transparents ET non blancs. Un canvas
  // vide en rend 0 — c'est ce qui dit si le trait a pris.
  let tinte = -1;
  try {
    const g = cv.getContext("2d");
    const d = g.getImageData(0, 0, cv.width, cv.height).data;
    tinte = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 16 && (d[i] < 240 || d[i + 1] < 240 || d[i + 2] < 240)) tinte++;
  } catch (e) { tinte = -1; }
  // Le pad reste-t-il libre sous le doigt ? Trois points dans son tiers bas :
  // si une barre collante s y pose, c est la barre qui recoit le trait.
  const prob = [0.2, 0.5, 0.8].map((fx) => {
    const r = cv.getBoundingClientRect();
    const x = Math.round(r.left + r.width * fx);
    const y = Math.round(r.bottom - Math.max(6, r.height * 0.12));
    const t = document.elementFromPoint(x, y);
    // elementFromPoint rend null HORS de l ecran : ce n est pas « couvert »,
    // c est « pas a l ecran » — et ca, c est le cas ② qui le dit. On le
    // distingue, sinon ⑤ accuse une barre qui n existe pas.
    const imSchirm = x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight;
    return { x, y, imSchirm, aufDemPad: !!t && (t === cv || cv.contains(t)),
      traf: t ? (t.className || t.tagName) + "" : (imSchirm ? "nichts" : "ausserhalb des Schirms") };
  });
  // Atteignable : le centre du bouton tombe-t-il sur lui (ou sur un enfant) ?
  const kr = k.getBoundingClientRect();
  const traf = document.elementFromPoint(Math.round(kr.left + kr.width / 2), Math.round(kr.top + kr.height / 2));
  const aufDemKnopf = !!traf && (traf === k || k.contains(traf) || traf.contains(k));
  const block = document.querySelector('[data-anker="dokument.unterschrift-pad"]');
  // B-04 v2 : quer ist der Block eine fixierte Vollbild-Ansicht.
  const quer = innerWidth > innerHeight && innerHeight <= 500;
  let voll = null;
  if (quer && block) {
    const mitteTrifft = (e) => {
      if (!e || !e.getClientRects().length) return "Ansicht";   // nicht da : nichts zu decken
      const r = e.getBoundingClientRect();
      const o = Math.max(0, r.top), u = Math.min(innerHeight, r.bottom), li = Math.max(0, r.left), re = Math.min(innerWidth, r.right);
      if (u - o < 1 || re - li < 1) return "Ansicht";            // nicht am Schirm : nichts zu decken
      const t = document.elementFromPoint(Math.round((li + re) / 2), Math.round((o + u) / 2));
      return t && block.contains(t) ? "Ansicht" : (t ? (t.className || t.tagName) + "" : "nichts");
    };
    const kn = [...block.querySelectorAll("button,input,a[href]")].filter((e) => e.getClientRects().length).map((e) => {
      const r = e.getBoundingClientRect();
      const t = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
      return { text: (e.textContent || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 40), q: R(e),
        ganz: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5,
        frei: !!t && (t === e || e.contains(t)) };   // streng : der Block selbst (oder sein ::after) zählt NICHT als frei
    });
    const ab = block.querySelector('[data-anker="dokument.unterschrift-abbrechen"]');
    const zi = (e) => { const z = e ? parseInt(getComputedStyle(e).zIndex, 10) : NaN; return Number.isFinite(z) ? z : 0; };
    const bg = getComputedStyle(block).backgroundColor;
    const alpha = /rgba?\(([^)]*)\)/.test(bg) ? (bg.match(/rgba?\(([^)]*)\)/)[1].split(",")[3] ?? "1") : "0";
    voll = { pos: getComputedStyle(block).position, rect: R(block), kopf: mitteTrifft(kopf), fuss: mitteTrifft(fuss), kn,
      z: zi(block), zKopf: zi(kopf), zFuss: zi(fuss), deckend: Number(alpha) >= 0.999, bg,
      zToasts: document.querySelector(".toasts") ? zi(document.querySelector(".toasts")) : null,
      sh: block.scrollHeight, ch: block.clientHeight, sw: block.scrollWidth, cw: block.clientWidth,
      ab: ab ? R(ab) : null, blatt: (() => { const f = block.querySelector(".vu-blatt"); return f && f.getClientRects().length ? R(f) : null; })() };
    band.o = 0; band.u = innerHeight;
  }
  return { vw: innerWidth, vh: innerHeight, pad: R(cv), knopf: R(k), band, tinte, quer, voll,
    block: block ? R(block) : null, prob,
    cw: cv.width, ch: cv.height, aufDemKnopf, trafKlasse: traf ? (traf.className || traf.tagName) + "" : "nichts",
    scrollY: Math.round(window.scrollY), knopfAus: !!k.disabled };
};

const drin = (q, m) => q.l >= -0.5 && q.r <= m.vw + 0.5 && q.t >= m.band.o - 0.5 && q.b <= m.band.u + 0.5;
const txt = (q) => `${nr(q.l)},${nr(q.t)}..${nr(q.r)},${nr(q.b)}`;

async function lauf() {
  if (!PFAD) { kaputt("kein Chromium im Container (CHROME_PATH / /opt/pw-browsers/chromium)"); return; }
  let chromium;
  try { ({ chromium } = await import("../lib/playwright-garde.mjs")); }
  catch (e) { kaputt("playwright fehlt: " + String(e && e.message).split("\n")[0]); return; }
  let viteStarten;
  try { ({ viteStarten } = await import("../r354/_harness.mjs")); }
  catch (e) { kaputt("Harness fehlt: " + String(e && e.message).split("\n")[0]); return; }

  let vite = null, browser = null;
  try {
    try { vite = await viteStarten(); }
    catch (e) { kaputt("vite startet nicht: " + String(e && e.message).split("\n")[0]); return; }
    const URSPRUNG = `http://127.0.0.1:${vite.port}`;
    // --disable-gpu : im Container fiel Chromium sonst zufällig mit SEGV
    // (SharedImageManager) — derselbe Vermerk steht in der jsdom-nahen Bank.
    browser = await chromium.launch({ executablePath: PFAD, args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });

    for (const [w, h] of VP) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true,
        deviceScaleFactor: 2, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
      // Rien ne sort : seule l'origine de vite passe.
      await ctx.route("**/*", (r) => (r.request().url().startsWith(URSPRUNG) ? r.continue() : r.abort()));
      const page = await ctx.newPage();
      const fehler = [];
      page.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
      try {
        await page.goto(`${URSPRUNG}/?dev=ma&mid=${MID}`, { waitUntil: "domcontentloaded", timeout: 120000 });
        if (!await page.waitForSelector('[data-anker="sakra-mappe-zu-dokument"]', { state: "attached", timeout: 120000 }).catch(() => null)) {
          kaputt(`${w}x${h}: die Mappe des Mitarbeiters erscheint nicht (mid=${MID})`); await ctx.close(); continue;
        }
        await warte(4000);
        await page.evaluate(() => { const b = document.querySelector(".fl-skip"); if (b) b.click(); });
        await warte(600);
        // Das Haus scrollt sanft (html{scroll-behavior:smooth}) : für die
        // Messung sofort, damit kein Lauf auf eine Animation wartet.
        await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });

        const auf = await page.evaluate(() => {
          const e = [...document.querySelectorAll('[data-anker="sakra-mappe-zu-dokument"]')].find((x) => /^LNW-/.test(x.getAttribute("data-vorlage") || ""));
          if (!e) return "kein LNW in der Mappe";
          const b = e.querySelector('[data-anker="sakra-mappe-zu-oeffnen"]');
          if (!b) return "LNW ohne Öffnen-Knopf";
          b.click(); return "ok:" + e.getAttribute("data-vorlage");
        });
        if (!String(auf).startsWith("ok:")) { kaputt(`${w}x${h}: ${auf}`); await ctx.close(); continue; }
        sag(`     ${w}x${h}: Leistungsnachweis offen (${String(auf).slice(3)})`);
        await page.waitForSelector('[data-anker="dokument.pdf-ansicht"]', { state: "attached", timeout: 60000 }).catch(() => {});
        await warte(1500);

        // WIE EIN MENSCH : er scrollt selbst bis zu den Unterschriften —
        // das ist SEIN Scrollen, es gehört zum Weg und wird nicht gemessen.
        const hin = await page.evaluate(() => {
          const z = document.querySelector('[data-anker="dokument.unterschriften"]');
          if (!z) return "keine Sektion Unterschriften";
          z.scrollIntoView({ block: "start", behavior: "instant" });
          return "ok";
        });
        if (hin !== "ok") { kaputt(`${w}x${h}: ${hin}`); await ctx.close(); continue; }
        await warte(700);
        // Dann tippt er auf den Knopf — mit dem Finger, auf seine echten
        // Koordinaten, nicht per el.click(): ein Tap ist eine Geste, und die
        // Wache des Schirms unterscheidet sie von einem Aufruf.
        const kn = page.locator('[data-anker="dokument.unterschrift-oeffnen"]').first();
        if (!await kn.count()) { kaputt(`${w}x${h}: kein Knopf « In der App unterschreiben »`); await ctx.close(); continue; }
        await kn.scrollIntoViewIfNeeded().catch(() => {});
        await warte(400);
        const kb = await kn.boundingBox();
        if (!kb) { kaputt(`${w}x${h}: der Knopf hat keine Box`); await ctx.close(); continue; }
        await page.touchscreen.tap(kb.x + kb.width / 2, kb.y + kb.height / 2);
        if (!await page.waitForSelector("canvas.signatur-pad", { state: "attached", timeout: 30000 }).catch(() => null)) {
          kaputt(`${w}x${h}: das Pad erscheint nicht`); await ctx.close(); continue;
        }
        // Die Wache des Öffnens läuft ab (dieselbe Wartezeit wie in der
        // bestehenden Bank), dann ist der Strich der nächste Anstoß.
        await warte(3400);

        const box = await page.locator("canvas.signatur-pad").boundingBox();
        if (!box) { kaputt(`${w}x${h}: das Pad hat keine Box`); await ctx.close(); continue; }

        // EIN Strich, am Finger, wie die Auflage ihn meint.
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2).catch(() => {});
        const y0 = box.y + box.height * 0.62;
        await page.mouse.move(box.x + 18, y0);
        await page.mouse.down();
        for (let i = 1; i <= 16; i++) {
          await page.mouse.move(box.x + 18 + (box.width - 36) * i / 16, y0 - box.height * 0.3 * Math.sin((i / 16) * Math.PI));
        }
        await page.mouse.up();
        await warte(1800);

        const m = await page.evaluate(MESSEN);
        if (m.fehlt) { kaputt(`${w}x${h}: ${m.fehlt} fehlt nach dem Strich`); await ctx.close(); continue; }
        if (DUMP) { mkdirSync(DUMP, { recursive: true }); await page.screenshot({ path: path.join(DUMP, `sakra-pad-${w}x${h}.png`) }); }

        const BAND = `0,${nr(m.band.o)}..${m.vw},${nr(m.band.u)}`;
        const bandH = m.band.u - m.band.o;
        sag(`     ${w}x${h}: Band ${nr(bandH)} px hoch (${nr(m.band.o)}..${nr(m.band.u)} von ${m.vh})`
          + (m.block ? ` · Block « Pad + Aktionen » ${nr(m.block.h)} px hoch (${txt(m.block)})` : " · Block nicht gefunden")
          + (m.block ? ` · passt der Block ins Band? ${m.block.h <= bandH + 0.5 ? "ja" : "NEIN, er ist " + nr(m.block.h - bandH) + " px zu hoch"}` : ""));
        // (1) der Strich hat genommen
        if (m.tinte < 0) kaputt(`${w}x${h} ①: die Tinte ist nicht lesbar (getImageData)`);
        else if (m.tinte === 0) rot(`${w}x${h} ① der Strich hat nicht genommen: 0 Tinte-Pixel auf ${m.cw}x${m.ch}`);
        else gruen(`${w}x${h} ① der Strich hat genommen: ${m.tinte} Tinte-Pixel auf ${m.cw}x${m.ch}`);
        // (2) das Pad im Band
        if (!drin(m.pad, m)) rot(`${w}x${h} ② Pad ${txt(m.pad)} außerhalb von ${BAND}`);
        else gruen(`${w}x${h} ② Pad ${txt(m.pad)} im Band ${BAND}`);
        // (3) der Knopf im Band und erreichbar
        if (!drin(m.knopf, m)) rot(`${w}x${h} ③ « Unterschrift speichern » ${txt(m.knopf)} außerhalb von ${BAND}`);
        else if (!m.aufDemKnopf) rot(`${w}x${h} ③ « Unterschrift speichern » ${txt(m.knopf)} liegt im Band, aber verdeckt: der Punkt in seiner Mitte trifft ${m.trafKlasse}`);
        else if (m.knopfAus && m.tinte > 0) rot(`${w}x${h} ③ « Unterschrift speichern » ${txt(m.knopf)} im Band und frei, aber nach dem Strich noch GESPERRT: der Knopf nimmt die Unterschrift nicht`); else gruen(`${w}x${h} ③ « Unterschrift speichern » ${txt(m.knopf)} im Band, frei und freigegeben`);
        // (5) das Pad bleibt unter dem Finger frei
        const pr = m.prob || [];
        const drauss = pr.filter((q) => !q.imSchirm);
        const zu5 = pr.filter((q) => q.imSchirm && !q.aufDemPad);
        if (drauss.length === pr.length) sag(`     ${w}x${h} ⑤ nicht beurteilbar: das Pad liegt nicht am Schirm — das sagt ②, nicht ⑤`);
        else if (zu5.length) rot(`${w}x${h} ⑤ das Pad ist im unteren Drittel verdeckt: ${zu5.map((q) => `${q.x},${q.y} trifft ${q.traf}`).join(" · ")}`);
        else gruen(`${w}x${h} ⑤ das Pad ist im unteren Drittel frei (${pr.length - drauss.length} von ${pr.length} Punkten am Schirm)`);
        // (4) es kommt zur Ruhe. Der Schirm DARF das Pad heranholen — das ist
        // seine Aufgabe (padImBlick). Was er nicht darf: danach weiter
        // springen, während die Person unterschreibt. Zwei Lesungen, 1,6 s
        // auseinander, ohne dass das Banc etwas anfasst.
        await warte(1600);
        const m2 = await page.evaluate(MESSEN);
        const ruht = !m2.fehlt && Math.abs(m2.pad.t - m.pad.t) <= 1 && Math.abs(m2.knopf.t - m.knopf.t) <= 1 && m2.scrollY === m.scrollY;
        if (!ruht) rot(`${w}x${h} ④ der Schirm kommt nicht zur Ruhe: Pad ${nr(m.pad.t)} → ${nr(m2.pad.t)}, Knopf ${nr(m.knopf.t)} → ${nr(m2.knopf.t)}, scrollY ${m.scrollY} → ${m2.scrollY}`);
        else gruen(`${w}x${h} ④ der Schirm ruht: Pad und Knopf unverändert, scrollY ${m.scrollY}`);

        if (m.quer) {
          const pruefeVoll = (v, wo) => {
            if (!v) { rot(`${w}x${h} ⑥${wo} der Block fehlt`); return; }
            const deckt = v.pos === "fixed" && v.rect.l <= 0.5 && v.rect.t <= 0.5 && v.rect.r >= m.vw - 0.5 && v.rect.b >= m.vh - 0.5;
            if (!deckt || !(v.z > v.zKopf && v.z > v.zFuss) || !v.deckend) rot(`${w}x${h} ⑥${wo} Geometrie: position ${v.pos}, Block ${txt(v.rect)}, z ${v.z} gegen Kopf ${v.zKopf} / Tab-Leiste ${v.zFuss}, Grund ${v.bg}`);
            else if (v.kopf !== "Ansicht" || v.fuss !== "Ansicht") rot(`${w}x${h} ⑥${wo} keine Vollbild-Ansicht: position ${v.pos}, Block ${txt(v.rect)}, Mitte Kopf trifft ${v.kopf}, Mitte Tab-Leiste trifft ${v.fuss}`);
            else gruen(`${w}x${h} ⑥${wo} Vollbild-Ansicht ${txt(v.rect)} fixiert, z ${v.z} über Kopf ${v.zKopf} und Tab-Leiste ${v.zFuss}, Grund deckend`);
            const schlecht = v.kn.filter((x) => !x.ganz || !x.frei);
            if (schlecht.length) rot(`${w}x${h} ⑦${wo} nicht ganz sichtbar oder verdeckt: ${schlecht.map((x) => `« ${x.text} » ${txt(x.q)}${x.ganz ? "" : " (ragt hinaus)"}${x.frei ? "" : " (verdeckt)"}`).join(" · ")}`);
            else if (v.sh > v.ch + 1 || v.sw > v.cw + 1) rot(`${w}x${h} ⑦${wo} die Ansicht muss scrollen: ${v.sw}x${v.sh} für ${v.cw}x${v.ch}`);
            else gruen(`${w}x${h} ⑦${wo} ${v.kn.length} Knöpfe/Links ganz am Schirm und frei, kein Scrollen (${v.cw}x${v.ch}): ${v.kn.map((x) => x.text).join(" | ")}`);
            const a = v.ab, s = v.kn.find((x) => /Unterschrift speichern/.test(x.text));
            if (!a || !s) rot(`${w}x${h} ⑧${wo} Fußleiste unvollständig`);
            else if (!(a.r <= s.q.l) || Math.abs(a.h - s.q.h) > 0.5 || Math.abs(a.t - s.q.t) > 0.5 || a.b < m.pad.b) rot(`${w}x${h} ⑧${wo} Fußleiste schief: Abbrechen ${txt(a)}, Speichern ${txt(s.q)}`);
            else gruen(`${w}x${h} ⑧${wo} Abbrechen ${txt(a)} links, Speichern ${txt(s.q)} rechts, beide ${nr(a.h)} px, unter dem Pad`);
          };
          pruefeVoll(m2.voll || m.voll, "");
          // Auflage 5 : Toasts liegen über der Ansicht (sonst verschluckt sie den Grund eines Refus).
          { const v = m2.voll || m.voll;
            if (v && v.zToasts == null) sag(`     ${w}x${h} ⑥t kein .toasts im DOM — nicht beurteilbar`);
            else if (v && !(v.zToasts > v.z)) rot(`${w}x${h} ⑥t .toasts z ${v.zToasts} liegt unter der Ansicht z ${v.z}`);
            else if (v) gruen(`${w}x${h} ⑥t .toasts z ${v.zToasts} über der Ansicht z ${v.z}`); }
          sag(`     ${w}x${h}: Pad ${nr(m.pad.w)}x${nr(m.pad.h)} px`);
          // (9) das Blatt aufklappen — falls der Schalter da ist.
          const sch = page.locator('[data-anker="vorlage-unterschrift-blatt-schalter"]').first();
          if (await sch.count()) {
            const sb = await sch.boundingBox();
            await page.touchscreen.tap(sb.x + sb.width / 2, sb.y + sb.height / 2);
            await warte(1200);
            const m3 = await page.evaluate(MESSEN);
            if (!m3.voll || !m3.voll.blatt) rot(`${w}x${h} ⑨ « Blatt anzeigen » klappt kein Blatt auf`);
            else if (m3.voll.blatt.w < 40 || m3.voll.blatt.h < 40 || m3.voll.blatt.b > m.vh + 0.5) rot(`${w}x${h} ⑨ das Blatt liegt nicht sichtbar in der Ansicht: ${txt(m3.voll.blatt)}`);
            else gruen(`${w}x${h} ⑨ das Blatt ${txt(m3.voll.blatt)} liegt neben dem Pad ${txt(m3.pad)}`);
            if (m3.voll) pruefeVoll(m3.voll, "+Blatt");
            const b = BASIS[`${w}x${h}`];
            if (b) {
              const zu = [["ohne Blatt", m.pad], ["mit Blatt", m3.pad]].filter(([, q]) => q.w < b[0] - 0.5 || q.h < b[1] - 0.5);
              if (zu.length) rot(`${w}x${h} ⑪ das Pad ist kleiner als die Basis ${b[0]}x${b[1]}: ${zu.map(([n, q]) => `${n} ${nr(q.w)}x${nr(q.h)}`).join(" · ")}`);
              else gruen(`${w}x${h} ⑪ nichts kleiner: ohne Blatt ${nr(m.pad.w)}x${nr(m.pad.h)}, mit Blatt ${nr(m3.pad.w)}x${nr(m3.pad.h)} ≥ Basis ${b[0]}x${b[1]}`);
            }
            if (DUMP) await page.screenshot({ path: path.join(DUMP, `sakra-pad-${w}x${h}-blatt.png`) });
            const sb2 = await sch.boundingBox();
            if (sb2) { await page.touchscreen.tap(sb2.x + sb2.width / 2, sb2.y + sb2.height / 2); await warte(600); }
          } else sag(`     ${w}x${h} ⑨ kein Blatt-Schalter (keine Feuille geladen)`);
        }

        // (10) KREIS → KREIS. Löschen, einen Kreis ziehen, das Blatt auf- und
        // wieder zuklappen : der Kreis bleibt am Schirm rund, die Tinte bleibt.
        {
          const sch = page.locator('[data-anker="vorlage-unterschrift-blatt-schalter"]').first();
          const lo = page.locator(".signatur-fuss .linkbtn").first();
          if (!await sch.count() || !await lo.count()) sag(`     ${w}x${h} ⑩ nicht beurteilbar: kein Blatt-Schalter oder kein « Löschen »`);
          else {
            const tap = async (l) => { const q = await l.boundingBox(); await page.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); };
            await tap(lo); await warte(500);
            const pb = await page.locator("canvas.signatur-pad").boundingBox();
            const cx = pb.x + pb.width / 2, cy = pb.y + pb.height / 2, rad = Math.min(pb.width, pb.height) * 0.34;
            await page.mouse.move(cx + rad, cy); await page.mouse.down();
            for (let i = 1; i <= 64; i++) await page.mouse.move(cx + rad * Math.cos(2 * Math.PI * i / 64), cy + rad * Math.sin(2 * Math.PI * i / 64));
            await page.mouse.up(); await warte(800);
            const z0 = await page.evaluate(ZUG);
            await tap(sch); await warte(1200);
            const z1 = await page.evaluate(ZUG);
            if (DUMP) await page.screenshot({ path: path.join(DUMP, `sakra-pad-${w}x${h}-kreis-blatt.png`) });
            await tap(sch); await warte(1200);
            const z2 = await page.evaluate(ZUG);
            if (DUMP) await page.screenshot({ path: path.join(DUMP, `sakra-pad-${w}x${h}-kreis.png`) });
            const f = (z) => (z.fehlt ? "nicht lesbar" : !z.tinte ? `keine Tinte (Pad ${nr(z.pw)}x${nr(z.ph)})` : `${z.aspekt.toFixed(3)} (Kreis ${nr(z.bw)}x${nr(z.bh)} auf Pad ${nr(z.pw)}x${nr(z.ph)}, Bitmap ${z.cw}x${z.ch})`);
            const ok = (z) => !z.fehlt && z.tinte > 0 && Math.abs(z.aspekt - 1) <= ASPEKT_TOL;
            const txt3 = `ohne Blatt ${f(z0)} · nach « Blatt anzeigen » ${f(z1)} · nach « Blatt ausblenden » ${f(z2)}`;
            if (!ok(z0)) kaputt(`${w}x${h} ⑩ der Kreis ist schon vor dem Umschalten kein Kreis: ${txt3}`);
            else if (!ok(z1) || !ok(z2)) rot(`${w}x${h} ⑩ der Zug wird verzerrt oder geht verloren: ${txt3}`);
            else gruen(`${w}x${h} ⑩ Kreis bleibt Kreis (±${ASPEKT_TOL}): ${txt3}`);
          }
        }

        // (13) NAME-KASTEN + LANGER FEHLER — quer, synthetisch, mit und ohne Blatt.
        if (m.quer && BASIS[`${w}x${h}`]) {
          const b = BASIS[`${w}x${h}`];
          const sch = page.locator('[data-anker="vorlage-unterschrift-blatt-schalter"]').first();
          const rein = () => page.evaluate(() => {
            const p = document.querySelector(".dka-pad");
            const l = document.createElement("label"); l.className = "dka-pad-name"; l.setAttribute("data-bank", "13");
            l.innerHTML = "<span>Name des Unterzeichners beim Kunden</span><input class=\"inp\"><small class=\"fns\">Bitte in Blockschrift, wie auf dem Vordruck.</small>";
            p.querySelector(".dka-pad-dok").after(l);
            const f = document.createElement("div"); f.className = "dka-refus"; f.setAttribute("role", "alert"); f.setAttribute("data-bank", "13");
            f.textContent = "Die Unterschrift konnte nicht gespeichert werden: ".concat("Der Server hat die Anfrage abgelehnt, weil die Zone inzwischen von einer anderen Person bearbeitet wurde. ".repeat(3));
            p.appendChild(f);
          });
          const mass = () => page.evaluate(() => { const r = document.querySelector("canvas.signatur-pad").getBoundingClientRect(); const p = document.querySelector(".dka-pad"); return { w: r.width, h: r.height, sh: p.scrollHeight, ch: p.clientHeight }; });
          await rein(); await warte(500);
          const ohne = await mass();
          let mit = null;
          if (await sch.count()) { await sch.click(); await warte(800); mit = await mass(); if (DUMP) await page.screenshot({ path: path.join(DUMP, `sakra-pad-${w}x${h}-name-fehler-blatt.png`) }); await sch.click(); await warte(500); }
          await page.evaluate(() => document.querySelectorAll("[data-bank='13']").forEach((e) => e.remove()));
          const zu = [["ohne Blatt", ohne], ["mit Blatt", mit]].filter(([, q]) => q && (q.w < b[0] - 0.5 || q.h < b[1] - 0.5));
          const t13 = [["ohne Blatt", ohne], ["mit Blatt", mit]].filter(([, q]) => q).map(([n, q]) => `${n} ${nr(q.w)}x${nr(q.h)}${q.sh > q.ch + 1 ? " (Ansicht scrollt)" : ""}`).join(" · ");
          if (zu.length) rot(`${w}x${h} ⑬ Name + langer Fehler drücken das Pad unter die Basis ${b[0]}x${b[1]}: ${t13}`);
          else gruen(`${w}x${h} ⑬ Name + langer Fehler: Pad ≥ Basis ${b[0]}x${b[1]}: ${t13}`);
        }

        // (12) ESCAPE — quer wie « Abbrechen », hochkant unverändert.
        {
          await page.keyboard.press("Escape"); await warte(700);
          const e = await page.evaluate(() => ({ pad: !!document.querySelector("canvas.signatur-pad"),
            ov: getComputedStyle(document.documentElement).overflow }));
          if (m.quer) {
            if (e.pad) rot(`${w}x${h} ⑫ Escape schließt die Vollbild-Ansicht nicht`);
            else if (e.ov === "hidden") rot(`${w}x${h} ⑫ nach Escape ist die Ansicht zu, aber die Seite bleibt gesperrt (overflow ${e.ov})`);
            else gruen(`${w}x${h} ⑫ Escape schließt die Ansicht wie « Abbrechen », Seite wieder frei (overflow ${e.ov})`);
          } else if (!e.pad) rot(`${w}x${h} ⑫ hochkant schließt Escape das Pad — heutiges Verhalten verändert`);
          else gruen(`${w}x${h} ⑫ hochkant bleibt das Pad bei Escape offen (heutiges Verhalten)`);
        }

        if (fehler.length) sag(`     ${w}x${h}: ${fehler.length} Seitenfehler, erster: ${fehler[0]}`);
      } finally { await ctx.close().catch(() => {}); }
    }
  } catch (e) {
    kaputt("unerwartet: " + String((e && e.stack) || e).split("\n").slice(0, 2).join(" | "));
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (vite) vite.beenden();
  }
}

await lauf();
sag(code === 0 ? "ALLES GRÜN" : code === 1 ? "ROT" : "BANK KAPUTT (kein Urteil über den Code)");
process.exit(code);
