// ============================================================
//  HOTFIX 4 (#43) — « Die Signatur von Sakra und Bauüberwacher passt nicht
//  auf den Bildschirm ».
//
//  LE RELEVÉ (Playwright contre `npx vite`, `?dev=ma&mid=bertil-bornemann`,
//  données de démo, réseau extérieur coupé, Leistungsnachweis InfraGO) :
//   · Bauüberwacher (pad dans le lecteur 513) : à 360 × 740 « Fertig » à
//     733..778 pour un écran de 740, la boîte du pad bornée à 58 % (363 px
//     pour 409 de contenu) ; couché (844 × 390), « Fertig » à 394..439 sous
//     le bord, la colonne du pad à 337 px pour 394 de contenu.
//   · Sakra (pad de l'écran du document) : couché, le pad de 180 px, son
//     cadre et « Unterschrift speichern » ne tiennent pas ensemble entre
//     l'en-tête et la barre d'onglets ; et l'écran amenait à l'œil le bloc
//     ENTIER (feuille comprise) au lieu du champ et de son bouton.
//
//  LE BANC pose la VRAIE feuille (`css` de src/styles.js) et les VRAIS
//  composants (DokumentLeser, VorlageUnterschrift, SignaturPad, rendus côté
//  serveur) dans un vrai Chromium, aux trois tailles du téléphone, et mesure.
//  La boîte du Bauüberwacher (`KundePad`, interne à DokumentAnsicht) est
//  reprise ici classe pour classe. Sans Chromium dans le conteneur, la
//  partie navigateur le dit et se tait ; la partie logique joue toujours.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../styles.js";
import DokumentLeser from "../components/DokumentLeser.jsx";
import VorlageUnterschrift from "../components/VorlageUnterschrift.jsx";
import SignaturPad from "../components/SignaturPad.jsx";
import { padMessen } from "../components/signaturPadMessen.js";
import { stift } from "../lib/dokument/original/werkzeug.js";
import { unterschriftFeld } from "../lib/dokument/original/unterschriftFelder.js";

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const GROESSEN = [[390, 844], [360, 740], [844, 390]];
// Une feuille couchée (A4 paysage, comme le Leistungsnachweis InfraGO), PNG 1 × 1.
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const SEITE = { nr: 1, bild: PNG, pdfBreite: 842, pdfHoehe: 595 };

// ------------------------------------------------------------
//  Ce que l'écran du document fait après « Hier unterschreiben » : lu dans
//  la SOURCE de DokumentAnsicht, pour que le banc juge le code livré.
// ------------------------------------------------------------
const ANSICHT = lies("src/modules/dateien/components/DokumentAnsicht.jsx");
// NACHTRAG : l'écran garde le pad à l'œil (padImBlick) ; avant, un seul coup (padInSicht).
const RUF = /padImBlick\(el\)/.test(ANSICHT) ? "padImBlick(el)" : /padInSicht\(el\)/.test(ANSICHT) ? "padInSicht(el)" : null;
const ohneExport = (src) => src.replace(/^export\s+/gm, "");
const HELFER_SKRIPT = RUF
  ? ohneExport(lies("src/components/padInSicht.js")) + `\nwindow.__zumPad = (el) => ${RUF};`
  : "window.__zumPad = (el) => el.scrollIntoView({ block: \"center\" });";
const MESSEN_SKRIPT = ohneExport(lies("src/components/signaturPadMessen.js")) + "\nwindow.__padMessen = padMessen;";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null, ctx = null, page = null, grund = "";
beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    // --disable-gpu : dans ce conteneur, Chromium tombait (SEGV, « SharedImageManager »)
    // au hasard d'une passe, sur l'ancien code comme sur le nouveau.
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });
const ohne = () => { if (!page) { console.warn("[hotfix4] kein Chromium — Browser-Bank übersprungen: " + grund); return true; } return false; };

async function setzen([w, hh], html) {
  // Une page neuve à chaque cas : un plantage du moteur n'emporte que ce cas
  // (et son unique reprise), pas toute la suite.
  if (page && !page.isClosed()) await page.close().catch(() => {});
  page = await ctx.newPage();
  await page.setViewportSize({ width: w, height: hh });
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${html}</body></html>`);
  await page.addScriptTag({ content: MESSEN_SKRIPT });
  await page.addScriptTag({ content: HELFER_SKRIPT });
}
/** Les rectangles, la bande libre, et l'accord du canvas après mesure. */
const lesen = (knopf) => page.evaluate((knopf) => {
  const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const cv = document.querySelector("canvas.signatur-pad");
  window.__padMessen(cv, Number(String(cv.style.height || "").replace("px", "")) || 150, true, window.devicePixelRatio);
  const k = document.querySelector(knopf);
  const kopf = document.querySelector(".mahead"), fuss = document.querySelector(".tabbar"), box = cv.closest(".dle-pad");
  const band = { o: kopf ? kopf.getBoundingClientRect().bottom : 0, u: fuss ? fuss.getBoundingClientRect().top : innerHeight };
  if (box) { const b = box.getBoundingClientRect(); band.o = Math.max(band.o, b.top); band.u = Math.min(band.u, b.bottom); }
  // B-04 v2 : quer ist der Block des MA-Geräts eine fixierte Vollbild-Ansicht über Kopf und Tab-Leiste —
  // sein Band ist der ganze Schirm, und er muss den Kopf wirklich decken.
  const blk = cv.closest(".dka-pad");
  let voll = null;
  if (blk && getComputedStyle(blk).position === "fixed") {
    const trifft = (e) => { if (!e) return true; const r = e.getBoundingClientRect(); const t = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(Math.max(0, r.top) + Math.min(r.height, innerHeight) / 2)); return !!t && blk.contains(t); };
    band.o = 0; band.u = innerHeight;
    voll = { kopf: trifft(kopf), fuss: trifft(fuss), scrollt: blk.scrollHeight > blk.clientHeight + 1 };
  }
  return { vw: innerWidth, vh: innerHeight, pad: R(cv), knopf: R(k), band, voll,
    bild: { w: cv.width, h: cv.height, cw: cv.clientWidth, ch: cv.clientHeight } };
}, knopf);
const drin = (q, m) => q.l >= -0.5 && q.r <= m.vw + 0.5 && q.t >= m.band.o - 0.5 && q.b <= m.band.u + 0.5;
const text = (q) => `${Math.round(q.l)},${Math.round(q.t)}..${Math.round(q.r)},${Math.round(q.b)}`;

// ------------------------------------------------------------
//  Le pad du Bauüberwacher, tel que KundePad le rend (DokumentAnsicht.jsx).
// ------------------------------------------------------------
function kundePad() {
  return h("div", { className: "dka-kpad", "data-anker": "dokument.kunde-pad", lang: "de" },
    h("label", { className: "dka-kpad-name" }, h("span", null, "Name des Bauüberwachers"),
      h("input", { className: "inp", defaultValue: "Fr. Lang" }),
      h("small", { className: "dka-e-grund" }, "Den Namen antippen, um ihn zu ändern.")),
    h("label", { className: "dka-kpad-name" }, h("span", null, "Firma oder Organisation"),
      h("input", { className: "inp", defaultValue: "" })),
    h(SignaturPad, { onChange: () => {}, height: 110, t: (s) => s }),
    h("button", { className: "btn-prim btn-prim-breit dka-kpad-fertig", "data-anker": "dokument.kunde-fertig" }, "Fertig"));
}
const LESER = renderToStaticMarkup(h(DokumentLeser, {
  seiten: [SEITE], feld: unterschriftFeld("LNW-INFRAGO", "auftraggeber"), zoneLabel: "Sachlich richtig durch Auftraggeber",
  titel: "Formular im Original", t: (s) => s, onSchliessen: () => {}, pad: kundePad(),
}));
// Debout, le lecteur dit « quer halten » sous l'en-tête (le rendu serveur ne
// connaît pas la fenêtre) : on le pose comme l'écran réel.
const QUER = '<p class="dle-quer" role="status">Das Gerät quer halten: das Blatt wird größer und lässt sich Zeile für Zeile lesen.</p>';

// ------------------------------------------------------------
//  Le pad de la Sakra dans l'écran du document, au téléphone du Mitarbeiter.
// ------------------------------------------------------------
const VU = renderToStaticMarkup(h(VorlageUnterschrift, {
  seite: SEITE, feld: unterschriftFeld("LNW-INFRAGO", "sakra"), label: "Sachlich richtig durch SAKRA — Datum, Unterschrift",
  onChange: () => {}, t: (s) => s,
}));
const MA = `<div class="app-bg"><div class="maapp"><header class="mahead"><div><b>Bertil Bornemann</b></div></header>
<div class="macontent"><div class="dka"><section class="dka-block"><div style="height:1400px">Dokument</div><h4>Unterschriften · 0 / 2</h4>
<ul class="dka-liste"><li class="dka-zone"><span class="dka-e-label">Sachlich richtig durch SAKRA — Datum, Unterschrift</span><span class="wchip amber">offen</span>
<div class="dka-pad" data-anker="dokument.unterschrift-pad"><button type="button" class="btn-ghost dka-lesen">Vor dem Unterschreiben ganz lesen</button>
${VU}<div class="dka-pad-akt"><button class="btn-prim" data-anker="dokument.unterschrift-speichern">Unterschrift speichern</button><button class="btn-ghost">Abbrechen</button></div></div></li>
<li class="dka-zone"><span class="dka-e-label">Sachlich richtig durch Auftraggeber</span></li></ul></section><div style="height:1400px">Rückgabe, Versionen</div></div></div>
<nav class="tabbar"><button>Heute</button><button>Plan</button><button>Profil</button></nav></div></div>`;

for (const G of GROESSEN) {
  const [w, hh] = G;
  describe(`${w} × ${hh}`, { retry: 1 }, () => {
    it("Bauüberwacher: Pad und « Fertig » liegen vollständig im Bildschirm, ohne Scrollen", async () => {
      if (ohne()) return;
      await setzen(G, hh > w ? LESER.replace("</header>", "</header>" + QUER) : LESER);
      const m = await lesen('[data-anker="dokument.kunde-fertig"]');
      expect(drin(m.pad, m), `Pad ${text(m.pad)} außerhalb von 0,${m.band.o}..${m.vw},${m.band.u}`).toBe(true);
      expect(drin(m.knopf, m), `Fertig ${text(m.knopf)} außerhalb von 0,${m.band.o}..${m.vw},${m.band.u}`).toBe(true);
      expect(m.knopf.t, "Fertig liegt nicht über dem Pad").toBeGreaterThanOrEqual(m.pad.b - 0.5);
    });

    it("Sakra (MA-Gerät): nach « Hier unterschreiben » liegen Pad und « Unterschrift speichern » zwischen Kopf und Tab-Leiste", async () => {
      if (ohne()) return;
      await setzen(G, MA);
      await page.evaluate(() => { window.scrollTo(0, 0); window.__zumPad(document.querySelector('[data-anker="dokument.unterschrift-pad"]')); });
      await page.waitForTimeout(1500);   // la maison défile en douceur (html{scroll-behavior:smooth})
      const m = await lesen('[data-anker="dokument.unterschrift-speichern"]');
      expect(drin(m.pad, m), `Pad ${text(m.pad)} außerhalb von 0,${Math.round(m.band.o)}..${m.vw},${Math.round(m.band.u)}`).toBe(true);
      expect(drin(m.knopf, m), `Speichern ${text(m.knopf)} außerhalb von 0,${Math.round(m.band.o)}..${m.vw},${Math.round(m.band.u)}`).toBe(true);
      // B-04 v2 : quer (niedriger Querbildschirm) die Vollbild-Ansicht, hochkant der Block in der Seite wie bisher.
      if (w > hh && hh <= 500) expect(m.voll, "quer: das Pad ist eine Vollbild-Ansicht, die Kopf und Tab-Leiste deckt und nicht scrollt").toEqual({ kopf: true, fuss: true, scrollt: false });
      else expect(m.voll, "hochkant: kein Vollbild").toBe(null);
    });

    it("das Bild hinter dem Canvas hat das Seitenverhältnis des Canvas am Schirm (kein Strecken, keine Stauchung)", async () => {
      if (ohne()) return;
      for (const html of [LESER, MA]) {
        await setzen(G, html);
        const { bild: b } = await lesen("canvas.signatur-pad");
        expect(b.w / b.h, `Bild ${b.w}×${b.h} für ${b.cw}×${b.ch}`).toBeCloseTo(b.cw / b.ch, 1);
        expect(b.h, "volle Dichte").toBe(Math.round(b.ch * 3));
      }
    });
  });
}

// ------------------------------------------------------------
//  NACHTRAG (sonde du 30.10, app réelle) : le pad est posé dans la bande,
//  PUIS le contenu au-dessus grandit encore (+841 px à 360 × 740, +945 px
//  couché) et le bouton sort de la bande ; après un trait, de même. Le banc
//  rejoue ces deux glissements sur l'écran du Mitarbeiter.
// ------------------------------------------------------------
// Juste au-dessus du champ, dans la partie visible : l'ancrage du défilement
// de Chromium ne le compense pas (comme la ligne qui apparaît après un trait).
// B-04 v2 : in der fixierten Vollbild-Ansicht (quer) wächst nichts im Pad ; was nach dem Strich wächst, wächst dahinter in der Seite.
const WACHSEN_VOR_FELD = (px) => { const d = document.createElement("div"); d.style.height = px + "px"; d.textContent = "nach dem Strich"; const f0 = document.querySelector(".signatur-wrap"); const b = f0.closest(".dka-pad"); const f = b && getComputedStyle(b).position === "fixed" ? b : f0; f.parentNode.insertBefore(d, f); };
const WACHSEN = (px) => { const d = document.createElement("div"); d.style.height = px + "px"; d.textContent = "spät geladen"; const z = document.querySelector(".dka-block"); z.insertBefore(d, z.firstChild); };
for (const G of [[360, 740], [844, 390]]) {
  const [w, hh] = G;
  describe(`${w} × ${hh} · Nachtrag`, { retry: 1, timeout: 45000 }, () => {
    it("wächst der Inhalt über dem Pad nach dem Öffnen nach, bleiben Pad und « Unterschrift speichern » im Band", async () => {
      if (ohne()) return;
      await setzen(G, MA);
      await page.evaluate(() => { window.scrollTo(0, 0); window.__zumPad(document.querySelector('[data-anker="dokument.unterschrift-pad"]')); });
      await page.waitForTimeout(400);
      await page.evaluate(WACHSEN, 900);
      await page.waitForTimeout(1800);
      const m = await lesen('[data-anker="dokument.unterschrift-speichern"]');
      expect(drin(m.pad, m), `Pad ${text(m.pad)} außerhalb von 0,${Math.round(m.band.o)}..${m.vw},${Math.round(m.band.u)}`).toBe(true);
      expect(drin(m.knopf, m), `Speichern ${text(m.knopf)} außerhalb von 0,${Math.round(m.band.o)}..${m.vw},${Math.round(m.band.u)}`).toBe(true);
    });

    it("verschiebt ein Strich die Seite, kommen Pad und Knopf zurück ins Band — scrollt die Person selbst, bleibt es ihr Scrollen", async () => {
      if (ohne()) return;
      await setzen(G, MA);
      await page.evaluate(() => { window.scrollTo(0, 0); window.__zumPad(document.querySelector('[data-anker="dokument.unterschrift-pad"]')); });
      await page.waitForTimeout(3200);   // la garde de l'ouverture est échue
      const r = await page.locator("canvas.signatur-pad").boundingBox();
      await page.mouse.move(r.x + 20, r.y + r.height / 2); await page.mouse.down();
      await page.mouse.move(r.x + r.width / 2, r.y + 10, { steps: 6 }); await page.mouse.move(r.x + r.width - 20, r.y + r.height / 2, { steps: 6 });
      await page.mouse.up();
      await page.evaluate(WACHSEN_VOR_FELD, 300);
      await page.waitForTimeout(1600);
      const m = await lesen('[data-anker="dokument.unterschrift-speichern"]');
      expect(drin(m.pad, m), `Pad ${text(m.pad)} außerhalb von 0,${Math.round(m.band.o)}..${m.vw},${Math.round(m.band.u)}`).toBe(true);
      expect(drin(m.knopf, m), `Speichern ${text(m.knopf)} außerhalb von 0,${Math.round(m.band.o)}..${m.vw},${Math.round(m.band.u)}`).toBe(true);
      // Un second trait, puis la personne fait défiler elle-même : la garde
      // du trait se tait, rien ne la ramène.
      const r2 = await page.locator("canvas.signatur-pad").boundingBox();
      await page.mouse.move(r2.x + 30, r2.y + r2.height / 2); await page.mouse.down();
      await page.mouse.move(r2.x + r2.width - 30, r2.y + r2.height / 2, { steps: 6 }); await page.mouse.up();
      await page.mouse.wheel(0, -400);
      await page.waitForTimeout(500);
      const y0 = await page.evaluate(() => scrollY);
      await page.waitForTimeout(1500);
      const y1 = await page.evaluate(() => scrollY);
      expect(Math.abs(y1 - y0), "kein Zurückziehen gegen das eigene Scrollen").toBeLessThan(2);
    });
  });
}

describe("die Geometrie ohne Browser", () => {
  it("padMessen nimmt die Höhe am Schirm, wenn die Feuille sie begrenzt", () => {
    const ctx = { setTransform() {}, scale() {} };
    const c = { offsetWidth: 349, offsetHeight: 101, width: 0, height: 0, getContext: () => ctx };
    padMessen(c, 110, true, 3);
    expect(c.width).toBe(1047);
    expect(c.height, "101 px am Schirm, nicht die 110 der Vorgabe").toBe(303);
    expect(c.width / c.height).toBeCloseTo(c.offsetWidth / c.offsetHeight, 2);
  });

  it("ohne Höhe am Schirm (versteckt) bleibt die Vorgabe des Hosts", () => {
    const ctx = { setTransform() {}, scale() {} };
    const c = { offsetWidth: 340, width: 0, height: 0, getContext: () => ctx };
    padMessen(c, 150, true, 2);
    expect([c.width, c.height]).toEqual([680, 300]);
  });

  it("im PDF bleibt die Unterschrift im Seitenverhältnis, ganz im Feld, unten links", async () => {
    for (const [iw, ih, feld] of [[1047, 330, { x: 10, y: 20, w: 120, h: 30 }], [918, 540, { x: 0, y: 0, w: 60, h: 80 }], [300, 900, { x: 5, y: 5, w: 200, h: 20 }]]) {
      const gemalt = [];
      const pdf = { embedPng: async () => ({ width: iw, height: ih }), embedJpg: async () => ({ width: iw, height: ih }) };
      const seite = { drawImage: (img, o) => gemalt.push(o) };
      const s = stift(pdf, seite, {}, { geschrieben: [], gekuerzt: [] }, 1);
      expect(await s.bild("unterschrift.banc.bild", PNG, feld)).toBe(true);
      const o = gemalt[0];
      expect(o.width / o.height, "kein Verzerren").toBeCloseTo(iw / ih, 6);
      expect(o.width).toBeLessThanOrEqual(feld.w + 1e-9);
      expect(o.height).toBeLessThanOrEqual(feld.h + 1e-9);
      expect([o.x, o.y]).toEqual([feld.x, feld.y]);
    }
  });
});
