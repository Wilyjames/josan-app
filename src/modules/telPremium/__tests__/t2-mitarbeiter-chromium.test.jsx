// ============================================================
//  TEL-PREMIUM 1215 · T2 · banc visuel Chromium des écrans Mitarbeiter.
//  Les VRAIES feuilles de l'app (styles.js `css` = coque MA ma-app.js comprise, maDesign2/stil.js, maHeute/stil.js,
//  les .css MA : ma-shell, ma-responsiv, ma-b3, ma-c2-host, team-b1, team-b2), sur la structure réelle des écrans
//  (classes mx-* : en-tête, héros Heute, sections, rangées, tâches, boutons, champs, feuille Einreichen).
//  Données inventées, tout réseau bloqué. 390, clair et sombre, clé AUS et AN :
//   ① AUS : la couche (T1 + T2) ne change rien (styles calculés identiques à la base sans t2-mitarbeiter.css ; T1 vérifie la sienne) ;
//   ② AN : pas de défilement en largeur, aucun texte qui dépasse sa boîte ;
//   ③ AN : boutons, liens et croix visibles ≥ 2.75rem (44 px) de haut ;
//   ④ AN : le titre de section n'est pas caché par l'en-tête sticky ;
//   ⑤ AN : l'or du texte des liens passe AA ; ⑥ aucune erreur de page.
//  CAPTURES (facultatif) : T2_BILDER=<dossier> écrit les captures ; sans elle, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { MQ2_CSS } from "../../maDesign2/stil.js";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({}), rpc: async () => ({ data: null, error: null }) } }));
vi.setConfig({ testTimeout: 180000 });

const BILDER = process.env.T2_BILDER || "";
const lies = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
const MA_DATEIEN = ["../../ma-design/ma-shell.css", "../../ma-design/ma-responsiv.css", "../../maB3/ma-b3.css", "../../ma-einreichen/ma-c2-host.css", "../../maTeamB1/team-b1.css", "../../maTeamB2/team-b2.css"].map(lies).join("\n");
const T1 = lies("../basis.css") + "\n" + lies("../komponenten.css");
const T2 = lies("../t2-mitarbeiter.css");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";

const I = '<svg viewBox="0 0 24 24"><path d="M5 12h14" stroke="currentColor"/></svg>';
const ROW = (t, s) => `<button class="mx-row" type="button"><span class="mx-ri">${I}</span><span class="mx-tx"><b>${t}</b><small>${s}</small></span><span class="mx-chev">${I}</span></button>`;
const TASK = (t, s) => `<div class="mx-card mx-task"><div class="mx-row"><span class="mx-tic">${I}</span><span class="mx-tx"><b>${t}</b><small>${s}</small></span><button class="mx-btn sm line" type="button">Öffnen</button></div></div>`;

const HEUTE = `
<header class="mahead"><div class="mahead-l"><div><span class="mc-kw">Mittwoch, 16.12. · KW 51</span><span class="ma-gruss"><b>Guten Morgen, Testperson</b></span></div></div>
  <div class="mahead-r"><span class="nbell-wrap"><button class="nbell" type="button" aria-label="Mitteilungen">${I}<i class="nbell-badge">3</i></button></span><button class="iconbtn ma-avatar" type="button" aria-label="Profil">TP</button></div></header>
<div class="mx-page">
  <section class="mx-hero"><div class="mx-k"><span class="mx-live"></span>Heute im Einsatz</div><h2>06:30 – 15:00</h2><div class="mx-site">Baustelle Musterweg 12 (erfunden)</div>
    <div class="mx-meta"><span>${I}Gleis 3</span><span>${I}8,5 Std.</span></div><div class="mx-acts"><button class="mx-btn gold" type="button">Einchecken</button><button class="mx-btn glass" type="button">Route</button></div></section>
  <div class="mx-sec-h" id="t2-titel"><h3>Für dich heute</h3><small>3 offen</small><a class="mx-r" href="#t2-titel">Alle</a></div>
  ${TASK("Tankbeleg nachreichen", "Beleg vom 14.12. fehlt noch, bitte Foto hochladen, damit die Abrechnung des Fahrzeugs vollständig ist")}
  ${TASK("Unterweisung bestätigen", "PSA & Sicherheit · 5 Min.")}
  <div class="mx-sec-h"><h3>Meine Woche</h3><small>KW 51</small></div>
  <div class="mx-card"><div class="mx-rows">${ROW("Material abholen", "Lager Nord · bis Freitag")}${ROW("Fahrgemeinschaft", "Abfahrt 05:45 · 3 Plätze frei")}${ROW("Bautagebuch", "Eintrag für heute fehlt")}</div></div>
  <p class="mx-lead">Hier siehst du, was heute <b>für dich</b> ansteht. Arbeitszeit: nicht gemessen.</p>
  <div class="mx-card"><div class="mx-fld"><span>Kennzeichen</span><input type="text" value="XX-TP 123"></div><p class="mx-hint2">Das Kennzeichen steht im Fahrzeugschein.</p><button class="mx-btn full line" type="button">Speichern</button></div>
  <div class="mx-card"><span class="mx-mini">${I}Foto</span> <a class="mx-lnk" href="#t2-titel">Verlauf ansehen</a> <button class="mx-ib0" type="button" aria-label="Mehr">${I}</button></div>
  <div style="height:3rem"></div>
</div>`;

const BLATT = `
<div class="ma-c2-hote ma-c2-fix" style="position:relative;inset:auto">
  <div class="mx-scrim on"></div>
  <div class="mx-sheet on" style="position:relative;transform:none">
    <div class="mx-sh-h"><span class="mx-tic">${I}</span><span class="mx-tx"><b>Einreichen</b><small>Was möchtest du melden?</small></span><button class="mx-x" type="button" aria-label="Schließen">${I}</button></div>
    <div class="mx-sh-b"><div class="mx-info">${I}<span>Anträge gehen an deine Einsatzleitung. <b>Krankmeldung</b> bitte vor Schichtbeginn.</span></div>
      <div class="mx-rows">${ROW("Urlaubsantrag", "Freie Tage beantragen")}${ROW("Krankmeldung", "Mit oder ohne AU-Bescheinigung")}${ROW("Arbeitsunfall melden", "Sofort, auch ohne Verletzung")}</div></div>
    <div class="mx-sh-f"><button class="mx-btn line" type="button">Abbrechen</button><button class="mx-btn pri" type="button">Weiter</button></div>
  </div>
</div>`;

const SCHIRME = { heute: HEUTE, einreichen: BLATT };

let c;
beforeAll(async () => { c = await chromiumOeffnen(); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ thema, an, mitT2 = true }, inhalt) {
  const ctx = await c.browser.newContext({ viewport: { width: 390, height: 1100 }, hasTouch: true, isMobile: true, colorScheme: thema });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${thema}"${an ? " data-tel-premium" : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${MQ2_CSS}\n${MA_DATEIEN}\n${T1}\n${mitT2 ? T2 : ""}\n${SCHRIFT}</style></head><body><div class="maapp" id="t2-buehne">${inhalt}</div></body></html>`);
  page.fehler = fehler;
  return page;
}

const STILE = () => [...document.querySelectorAll("#t2-buehne *")].map((e) => { const s = getComputedStyle(e); return [e.tagName, e.className && String(e.className), s.height, s.width, s.padding, s.fontSize, s.fontWeight, s.color, s.backgroundColor, s.borderRadius, s.boxShadow].join("|"); });

const MESSEN = () => {
  const ueber = [];
  for (const e of document.querySelectorAll("#t2-buehne b, #t2-buehne small, #t2-buehne h2, #t2-buehne h3, #t2-buehne .mx-btn, #t2-buehne .mx-lnk")) {
    const s = getComputedStyle(e);
    if (s.webkitLineClamp && s.webkitLineClamp !== "none") continue;
    if (s.textOverflow === "ellipsis") continue;
    if (e.scrollWidth > e.clientWidth + 1 && s.overflow !== "visible") ueber.push(e.textContent.trim().slice(0, 40));
  }
  const klein = [];
  for (const e of document.querySelectorAll("#t2-buehne button, #t2-buehne a, #t2-buehne .mx-mini")) {
    const r = e.getBoundingClientRect();
    if (r.width === 0) continue;
    if (r.height < 43.5) klein.push(`${e.className || e.tagName}:${Math.round(r.height)}`);
  }
  const kopf = document.querySelector(".mahead");
  const titel = document.querySelector("#t2-titel h3");
  let verdeckt = false;
  if (kopf && titel) { titel.scrollIntoView({ block: "start" }); const k = kopf.getBoundingClientRect(); const t = titel.getBoundingClientRect(); verdeckt = t.top < k.bottom - 1; }
  const lnk = document.querySelector(".mx-sec-h .mx-r");
  return { doc: [document.documentElement.scrollWidth, window.innerWidth], ueber, klein, verdeckt, lnkFarbe: lnk ? getComputedStyle(lnk).color : null, grund: getComputedStyle(document.querySelector(".maapp")).backgroundColor };
};

const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);
const lum = (c3) => { const c = c3.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrast = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

async function bild(page, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.screenshot({ path: path.join(BILDER, `${name}.png`), fullPage: true, animations: "disabled" });
}

describe("TEL-PREMIUM 1215 · T2 · Chromium 390 (clair / sombre, AUS / AN)", () => {
  for (const thema of ["light", "dark"]) {
    it(`① AUS ${thema} : la couche T2 ne change rien`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const [name, html] of Object.entries(SCHIRME)) {
        const mit = await seite({ thema, an: false, mitT2: true }, html);
        const ohne = await seite({ thema, an: false, mitT2: false }, html);
        expect(await mit.evaluate(STILE), `${name} ${thema}`).toEqual(await ohne.evaluate(STILE));
        await bild(mit, `${name}-390-${thema}-aus`);
        expect(mit.fehler).toEqual([]);
        await mit.context().close(); await ohne.context().close();
      }
    });

    it(`②–⑥ AN ${thema} : pas de débordement, cibles ≥ 2.75rem, titre visible, or AA`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const [name, html] of Object.entries(SCHIRME)) {
        const page = await seite({ thema, an: true }, html);
        await bild(page, `${name}-390-${thema}-an`);
        const m = await page.evaluate(MESSEN);
        expect(m.doc[0], `${name} ${thema} ②`).toBeLessThanOrEqual(m.doc[1]);
        expect(m.ueber, `${name} ${thema} ② texte coupé`).toEqual([]);
        expect(m.klein, `${name} ${thema} ③`).toEqual([]);
        expect(m.verdeckt, `${name} ${thema} ④`).toBe(false);
        if (m.lnkFarbe) expect(kontrast(m.lnkFarbe, m.grund), `${name} ${thema} ⑤`).toBeGreaterThanOrEqual(4.5);
        expect(page.fehler, `${name} ${thema} ⑥`).toEqual([]);
        await page.context().close();
      }
    });
  }
});
