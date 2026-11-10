// ROUGE VOULU : au téléphone (390×844), la Zeiterfassung ne laisse qu'environ 190 px sur 844 pour lire les lignes — à verdir par la correction dans src/styles.js (bloc ANKER-Z2-ZEITERFASSUNG, @media(max-width:430px), l. 12094-12095)
// ============================================================
//  PARCOURS 092 (11.11.2026) · Administrator (master) · Leistungsnachweise
//  et heures — DURCHFÜHRUNG › ZEITERFASSUNG AU TÉLÉPHONE.
//
//  MESURÉ (build de prod local, monde de banc PGlite, Playwright 390×844,
//  compte master, Kommunikation › Durchführung › 🕐 Zeiterfassung, la liste
//  défilée jusqu'à la 2e personne) :
//    · .mainbar (sticky)            0 → 121 px
//    · header.schirm-kopf.ze-kopf   (sticky, z 20) 120 → 416 px
//    · .ze-filter (sticky, top 0)   0 → 469 px : quatre puces + trois choix,
//      chacun à toute la largeur sous 430 px (styles.js l. 12096) ;
//    · .aktionen-unten.ze-unten     (sticky bottom) 659 → 780 px ;
//    · nav.mobbar (fixed)           781 → 844 px.
//  Il reste 469 → 659 = 190 px (un cinquième de l'écran) pour la liste des
//  personnes, dont une carte (Ist von, Ist bis, Speichern, Freigeben,
//  Vorschlag, Abrechnung, Präsenz, Durchführung) mesure plus de 700 px :
//  on saisit une heure par une fente. Au bureau (1366×768) la bande libre
//  est de 496 px : le défaut est propre au téléphone.
//
//  LE BANC : la VRAIE feuille (`css` de src/styles.js) dans un vrai Chromium
//  390×844 tactile, avec le squelette relevé sur l'écran réel (chaînes de
//  classes app-bg > shell > main > content > ze ; en-tête, filtres et pied
//  copiés tels que l'écran les rend). Il mesure la bande que les éléments
//  collants laissent libre une fois la liste défilée, et en exige au moins
//  la moitié de la hauteur. Sans navigateur dans le conteneur, il le dit et
//  se tait (motif de src/__tests__/ext11.ma-mobil-390.test.js).
//
//  CORRECTION PROPOSÉE (remplacement ligne pour ligne, styles.js garde
//  21440 lignes) : sous 430 px, ni l'en-tête ni les filtres ne collent —
//    l. 12094 : ` .ze{gap:var(--sp-3)} .ze-kopf{position:static}`
//    l. 12095 : ` .ze-filter{position:static;padding:var(--sp-2) 0;gap:var(--sp-2)}`
//  Le pied `.ze-unten` peut rester collant (la pile d'annulation au pouce).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null;
let page = null;
let grund = "";

beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

// Relevé sur l'écran réel (outerHTML, master, KW 46 du monde de banc).
const KOPF = "<header class=\"schirm-kopf ze-kopf\" data-anker=\"ze-kopf\"><div class=\"ze-kopf-t\"><h2>Zeiterfassung</h2><p class=\"schirm-sub schirm-lese\">Plan und Wirklichkeit nebeneinander</p></div><div data-anker=\"U-ZE-12\" class=\"schirm-akt ze-akt\"><button type=\"button\" class=\"btn-ghost\" data-anker=\"ze-export-nachweis\" disabled=\"\" title=\"Der Nachweis wird im Lohn-Monat übergeben.\">An den Nachweis</button><button type=\"button\" class=\"btn-ghost\" data-anker=\"ze-export-lnw\" disabled=\"\" title=\"Die LNW-Vorbereitung liegt im LN-Management.\">An die LNW-Vorbereitung</button><button type=\"button\" class=\"btn-prim\" data-anker=\"ze-abschluss\" disabled=\"\" title=\"Der Monat wird im Lohn-Monat abgeschlossen.\">Monat abschließen</button></div><p class=\"ze-wo\" data-anker=\"ze-wo\"><span>Der Nachweis wird im Lohn-Monat übergeben.</span><span>Die LNW-Vorbereitung liegt im LN-Management.</span><span>Der Monat wird im Lohn-Monat abgeschlossen.</span></p></header>";
const FILTER = "<div class=\"ze-filter\" data-anker=\"ze-filter\" role=\"group\" aria-label=\"Filter\"><button type=\"button\" data-anker=\"ze-filter-vor_abschluss\" class=\"ze-f\" aria-pressed=\"false\" title=\"\">Vor dem Abschluss zu erfassen<span class=\"ze-f-z\">8</span></button><button type=\"button\" data-anker=\"ze-filter-ohne_befund\" class=\"ze-f\" aria-pressed=\"false\" title=\"\">Abwesend ohne Befund<span class=\"ze-f-z\">0</span></button><button type=\"button\" data-anker=\"ze-filter-abweichung\" class=\"ze-f\" aria-pressed=\"false\" title=\"\">Abweichung Ist zum Plan<span class=\"ze-f-z\">1</span></button><button type=\"button\" data-anker=\"ze-filter-klaerung\" class=\"ze-f\" aria-pressed=\"false\" title=\"\">In Klärung<span class=\"ze-f-z\">0</span></button><label class=\"ze-f-feld\"><span class=\"lbl\">Baustelle</span><div class=\"jw inp\"><button type=\"button\" class=\"jw-knopf\" data-anker=\"ze-filter-baustelle\" aria-haspopup=\"listbox\" aria-expanded=\"false\"><span class=\"jw-wert\" title=\"Alle\">Alle</span><span class=\"jw-pfeil\" aria-hidden=\"true\">▾</span></button></div></label><label class=\"ze-f-feld\"><span class=\"lbl\">Person</span><div class=\"jw inp\"><button type=\"button\" class=\"jw-knopf\" data-anker=\"ze-filter-person\" aria-haspopup=\"listbox\" aria-expanded=\"false\"><span class=\"jw-wert\" title=\"Alle\">Alle</span><span class=\"jw-pfeil\" aria-hidden=\"true\">▾</span></button></div></label><label class=\"ze-f-feld\"><span class=\"lbl\">Erfasst von</span><div class=\"jw inp\"><button type=\"button\" class=\"jw-knopf\" data-anker=\"ze-filter-kanal\" aria-haspopup=\"listbox\" aria-expanded=\"false\"><span class=\"jw-wert\" title=\"Alle\">Alle</span><span class=\"jw-pfeil\" aria-hidden=\"true\">▾</span></button></div></label></div>";
const UNTEN = "<div class=\"aktionen-unten ze-unten\" data-anker=\"ze-unten\"><button type=\"button\" class=\"btn-ghost\" data-anker=\"ze-abwesenheit\" title=\"\">Abwesenheit über einen Zeitraum</button><button type=\"button\" class=\"btn-danger\" data-anker=\"ze-ruecknahme\" disabled=\"\" title=\"In dieser Sitzung wurde nichts gesetzt, das sich zurücknehmen ließe.\">Letzten Schritt zurücknehmen</button></div>";
// Une carte par personne : au téléphone une carte réelle dépasse 700 px.
const KARTEN = Array.from({ length: 6 }, (_, i) => `<section class="ze-kasten"><div style="height:720px" data-karte="${i}">Person ${i}</div></section>`).join("");
const SEITE = `<div class="app-bg"><div class="shell"><main class="main">
<header class="mainbar no-print"><div style="height:121px">KW 46 · 09.11-15.11.26</div></header>
<div class="content"><div class="ze">${KOPF}${FILTER}<div class="ze-liste-wrap">${KARTEN}</div>${UNTEN}</div></div>
</main><nav class="mobbar no-print"><div style="height:63px">Durchführung · Lage · Mehr</div></nav></div></div>`;

describe("PARCOURS 092 · Zeiterfassung au téléphone : la liste reste lisible", () => {
  it("une fois la liste défilée, les éléments collants laissent au moins la moitié de l'écran", async () => {
    if (!page) { console.warn("[parcours-092] kein Chromium — Bank übersprungen: " + grund); return; }
    await page.setContent(`<!doctype html><html lang="de" data-theme="light" data-fs="norm"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${SEITE}</body></html>`);
    // On défile la page jusqu'à la 3e carte, comme le pouce le ferait.
    const y = await page.evaluate(() => document.querySelector('[data-karte="2"]').getBoundingClientRect().top - 300);
    await page.evaluate((dy) => window.scrollBy(0, dy), y);
    const m = await page.evaluate(() => {
      const vh = innerHeight;
      const box = (s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, pos: getComputedStyle(e).position }; };
      const klebt = (b) => (b.pos === "sticky" || b.pos === "fixed") && b.bottom > 0 && b.top < vh;
      const oben = [".mainbar", ".ze-kopf", ".ze-filter"].map(box).filter(klebt);
      const unten = [".ze-unten", ".mobbar"].map(box).filter(klebt);
      const deckelUnten = Math.max(0, ...oben.map((b) => b.bottom));
      const bodenOben = Math.min(vh, ...unten.map((b) => b.top));
      return { vh, frei: Math.round(bodenOben - deckelUnten), deckelUnten: Math.round(deckelUnten), bodenOben: Math.round(bodenOben) };
    });
    expect(m.frei, `bande libre ${m.frei} px (collant en haut jusqu'à ${m.deckelUnten} px, en bas dès ${m.bodenOben} px) sur ${m.vh}`)
      .toBeGreaterThanOrEqual(m.vh / 2);
  }, 60000);
});
