// ============================================================
//  TEL-PREMIUM 1215 · T3 — banc visuel Chromium de la couche Zentrale & navigation.
//  Les VRAIS composants (Mein Zwilling, Leitstand Netz, JosanKnopf) et le balisage réel des classes de la Glocke,
//  du fil de navigation, de la recherche et des Pflichten ; mondes inventés, tout réseau bloqué. 390, clair et sombre :
//   ① clé AUS (pas d'attribut) : capture identique, octet pour octet, à la base sans la couche ;
//   ② clé AN : pas de défilement en largeur, aucun texte coupé ;
//   ③ AN : cibles tactiles ≥ 2.75rem (44) sur les boutons des écrans ;
//   ④ AN : contraste AA (4.5:1) des textes mesurés ;
//   ⑤ AN : la pastille de l'assistant est dans la barre du bas, à sa place : ni un bouton de la barre, ni la dernière ligne ne sont recouverts (page défilée au bout) ;
//   ⑥ aucune erreur de page.
//  CAPTURES (facultatif) : T3_BILDER=<dossier> écrit les captures ; sans elle, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../../styles.js";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { ZP_CSS } from "../../zwillingRegler/premium/stil.js";

vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));
vi.setConfig({ testTimeout: 240000 });
const BILDER = process.env.T3_BILDER || "";
const lies = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
const MODUL_CSS = ["../../notifications/glockePanel.css", "../../gemeinsam/zentraleKopfKompakt.css", "../../navigation/navFadenCibles.css"].map(lies).join("\n");
const TP_CSS = lies("../basis.css") + "\n" + lies("../komponenten.css") + "\n" + lies("../t3-zentrale.css");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const PROD = JSON.parse(fs.readFileSync(new URL("../../../__tests__/chiffres-zwilling-1215/fixtures/karte-prod-cea39e9d30.json", import.meta.url), "utf8"));

const HEUTE = "2026-12-15";
const LEER = { heute: HEUTE, funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const z = (laufend, m = {}) => ({ laufend, verspaetet: 0, kein_traeger: 0, wartet_mensch: 0, wartet_fakt: 0, ...m });
const MODELLE = [{ id: "austritt", name: "Austritt (erfunden)" }, { id: "arbeitsunfall", name: "Arbeitsunfall (erfunden)" }];
const LS = {
  stichtag: HEUTE, profil: "gf", abteilungen: [], gelesen: { dossiers: true, aufgaben: true },
  netz: { gruen: 1, orange: 1, rot: 1, funktionen: [], laeufe: [
    { dossier: "d1", ablauf_id: "austritt", nr: 6, funktion_id: "tank_ln", abteilung: "lnb", motiv: "verspaetet", farbe: "orange", frist: "2026-12-14" },
    { dossier: "d3", ablauf_id: "arbeitsunfall", nr: 1, funktion_id: "einsatzleitung", abteilung: "einsatzleiter", motiv: "wartet_mensch", farbe: "rot", frist: null }] },
  blockaden: { schritte: [], ablaeufe: [{ ablauf_id: "austritt", ...z(1, { verspaetet: 1 }) }, { ablauf_id: "arbeitsunfall", ...z(1, { wartet_mensch: 1 }) }],
    funktionen: [], abteilungen: [{ abteilung: "einsatzleiter", ...z(1, { wartet_mensch: 1 }) }, { abteilung: "lnb", ...z(1, { verspaetet: 1 }) }], betrieb: z(2, { verspaetet: 1, wartet_mensch: 1 }) },
  masse: { fenster_tage: 90, schritte: [], funktionen: [], im_soll_anteil: null, engpaesse: [], signale: { offen: 0, angenommen: 0, verworfen: 0, automatisch_geschlossen: 0 } },
};

// Balisage réel (classes des composants) — données inventées
const GLOCKE = `<div class="nbell-panel" data-gl2="1" role="dialog" aria-label="Mitteilungen"><div class="ncenter">
  <div class="nc-head"><b class="nc-t">Mitteilungen</b></div>
  <div class="nc-sec">Heute</div>
  <div class="nc-main"><b class="nc-t">Tankbeleg fehlt (erfunden)</b><div class="nc-x">Baustelle Muster-Nord: Beleg für den Kanister noch nicht hochgeladen.</div><span class="nc-zeit">vor 12 Min.</span>
  <div class="nc-aktionen"><button type="button" class="nc-akt prim">Öffnen</button><button type="button" class="nc-akt">Später</button></div></div>
  <div class="nc-sec">Früher</div>
  <div class="nc-main"><b class="nc-t">Neue Aufgabe (erfunden)</b><div class="nc-x nc-vergangen">Prüfung der Wochenliste bis Freitag.</div><span class="nc-zeit">gestern</span></div>
</div></div>`;
const NAV = `<nav class="nav-faden" aria-label="Pfad"><ol class="nav-faden-liste"><li><a class="nav-faden-link" href="#a"><span class="nav-faden-link-wort">Zentrale</span></a></li><li class="nav-faden-sep" aria-hidden="true">›</li><li><span class="nav-faden-hier">Pflichten</span></li></ol></nav>
<div class="fsearch-bar"><span class="fsearch-ic" aria-hidden="true">⌕</span><input aria-label="Suchen" placeholder="Suchen…"><button type="button" class="fsearch-x" aria-label="Leeren">×</button></div>
<div class="kf-liste ganz pfl-deckung">${["Erste-Hilfe-Schulung (erfunden)", "Unterweisung Gleisbau (erfunden)", "Brandschutzhelfer (erfunden)", "Letzte Zeile der Liste (erfunden)"].map((t, i) => `<div class="kf-item"><div class="kf-item-h"><span class="kf-item-t">${t}</span><span class="kf-chip">${i + 2} von 6</span></div><div class="kf-item-g">Gedeckt bis 31.12.2026</div></div>`).join("")}</div>`;
const MOBBAR = `<div class="mobbar-platz no-print" aria-hidden="true"></div><nav class="mobbar no-print" aria-label="Schnellzugriff"><button class="on">◎<span>Start</span></button><button>✓<span>Aufgaben</span></button><button>☰<span>Mehr</span></button></nav>`;

async function rendern() {
  const k = { ...PROD };
  (await import("../../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  const MZ = (await import("../../tagesbericht/components/MeinZwilling.jsx")).default;
  const LSK = (await import("../../tagesbericht/components/NetzLeitstand.jsx")).default;
  const JK = (await import("../../smart/components/JosanKnopf.jsx")).default;
  const knopf = `<div class="jt-tor">${r(h(JK, { zahl: { gelesen: true, zahl: 3, dringend: 0 }, onOeffnen: () => {} }))}</div>`;
  return {
    "mein-zwilling": r(h(MZ, { start: LEER, heute: HEUTE, ich: { kontoId: "k-x", name: "", drole: "kraftstoff" }, netzLesen: async () => ({ schritte: [] }) })) + knopf,
    "leitstand-netz": r(h(LSK, { start: LS, modelle: MODELLE, funktionen: [] })) + knopf,
    "glocke": GLOCKE + knopf,
    "navigation-pflichten": NAV + knopf,
  };
}

let c;
let R;
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T09:00:00.000Z"));
  R = await rendern();
  vi.useRealTimers();
  c = await chromiumOeffnen();
}, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ an, thema, mitSchicht }, html) {
  const ctx = await c.browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const attr = `data-theme="${thema}"${an ? " data-tel-premium" : ""}`;
  const schicht = mitSchicht ? TP_CSS : "";
  await page.setContent(`<!doctype html><html ${attr}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${ZP_CSS}\n${MODUL_CSS}\n${SCHRIFT}\n${schicht}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content" id="z-buehne">${html}</div></main>${MOBBAR}</div></body></html>`);
  page.fehler = fehler;
  return page;
}

/* Mesures dans la page (AN) */
function MESSEN() {
  const px = (s) => parseFloat(s) || 0;
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const rgba = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const grund = (el) => { for (let e = el; e; e = e.parentElement) { const b = rgba(getComputedStyle(e).backgroundColor); if (b && b[3] > 0.9) return b; } return [255, 255, 255, 1]; };
  const sichtbar = (e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const aus = { breite: [document.documentElement.scrollWidth, window.innerWidth], abgeschnitten: [], klein: [], kontrast: [] };
  for (const e of document.querySelectorAll("#z-buehne *")) {
    if (!sichtbar(e)) continue;
    const s = getComputedStyle(e);
    if ((s.overflow === "hidden" || s.textOverflow === "ellipsis") && e.scrollWidth > e.clientWidth + 1 && e.textContent.trim()) aus.abgeschnitten.push(e.className + ": " + e.textContent.trim().slice(0, 40));
    const eigenerText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (eigenerText && s.opacity === "1") {
      const f = rgba(s.color); const g = grund(e);
      if (f && f[3] > 0.9) { const a = lum(f), b = lum(g); const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (k < 4.5) aus.kontrast.push(`${e.tagName}.${e.className}: ${k.toFixed(2)}`); }
    }
  }
  for (const e of document.querySelectorAll("#z-buehne :is(button, a[href], input), .jd-knopf")) {
    if (!sichtbar(e)) continue;
    const b = e.getBoundingClientRect();
    if (b.height < 43.5 || b.width < 43.5) aus.klein.push(`${e.tagName}.${e.className} ${Math.round(b.width)}×${Math.round(b.height)}`);
  }
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, document.documentElement.scrollHeight);
  const k = document.querySelector(".jd-knopf"); const bar = document.querySelector(".mobbar");
  const kb = k.getBoundingClientRect(); const bb = bar.getBoundingClientRect();
  const schneidet = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  /* 23.12.2026 : la pastille est DANS la barre, à sa place ; elle ne touche aucun de ses boutons */
  aus.pilleInBar = kb.top >= bb.top && kb.bottom <= bb.bottom;
  aus.pilleUeberKnopf = [...bar.querySelectorAll("button")].filter((e) => schneidet(kb, e.getBoundingClientRect())).map((e) => e.textContent.trim());
  aus.pilleUeberInhalt = [];
  for (const e of document.querySelectorAll("#z-buehne *")) {
    if (!sichtbar(e) || e.closest(".jt-tor") || e.children.length) continue;
    if (!e.textContent.trim() && !/^(BUTTON|INPUT|A)$/.test(e.tagName)) continue;
    const b = e.getBoundingClientRect();
    if (getComputedStyle(e).position !== "fixed" && !e.closest(".nbell-panel") && schneidet(kb, b)) aus.pilleUeberInhalt.push(e.tagName + "." + e.className + ": " + e.textContent.trim().slice(0, 30));
  }
  aus.pille = [Math.round(kb.width), Math.round(kb.height), Math.round(window.innerHeight - kb.bottom), Math.round(window.innerHeight - bb.top)];
  aus.ueber = px(getComputedStyle(document.querySelector(".mobbar")).paddingRight);
  return aus;
}

async function bild(page, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.screenshot({ path: path.join(BILDER, `${name}.png`), animations: "disabled" });
}

describe("TEL-PREMIUM T3 · Chromium 390 (clair / sombre, AUS / AN)", () => {
  for (const thema of ["light", "dark"]) {
    it(`${thema} · ① AUS identique à la base`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const [name, html] of Object.entries(R)) {
        const basis = await seite({ an: false, thema, mitSchicht: false }, html);
        const a = await basis.screenshot({ fullPage: true, animations: "disabled" });
        await bild(basis, `${name}-390-${thema}-aus`);
        const mit = await seite({ an: false, thema, mitSchicht: true }, html);
        const b = await mit.screenshot({ fullPage: true, animations: "disabled" });
        expect(Buffer.compare(a, b), `${thema} ${name} : AUS = base`).toBe(0);
        expect([...basis.fehler, ...mit.fehler]).toEqual([]);
        await basis.context().close(); await mit.context().close();
      }
    });
    it(`${thema} · ②–⑥ AN : largeur, texte, cibles, contraste, pastille`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const [name, html] of Object.entries(R)) {
        const page = await seite({ an: true, thema, mitSchicht: true }, html);
        await bild(page, `${name}-390-${thema}-an`);
        const m = await page.evaluate(MESSEN);
        const wo = `${thema} ${name}`;
        expect(m.breite[0], `${wo} ②`).toBeLessThanOrEqual(m.breite[1]);
        expect(m.abgeschnitten, `${wo} ② texte coupé`).toEqual([]);
        expect(m.klein, `${wo} ③`).toEqual([]);
        expect(m.kontrast, `${wo} ④`).toEqual([]);
        expect(m.pilleInBar, `${wo} ⑤ barre ${m.pille}`).toBe(true);
        expect(m.pilleUeberKnopf, `${wo} ⑤ boutons de la barre`).toEqual([]);
        expect(m.pilleUeberInhalt, `${wo} ⑤ contenu`).toEqual([]);
        expect(m.pille.slice(0, 2), `${wo} pastille compacte`).toEqual([44, 44]);
        expect(page.fehler, `${wo} ⑥`).toEqual([]);
        await page.context().close();
      }
    });
  }
});
