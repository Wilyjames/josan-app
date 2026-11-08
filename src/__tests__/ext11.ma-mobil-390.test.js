// ============================================================
//  EXT-11 · 28.10.2026 — LES ÉCRANS DU MITARBEITER AU TÉLÉPHONE (390 × 844).
//
//  LE RELEVÉ (scripts/ext11/ma-mobil-sonde.mjs, Playwright contre `npx vite`,
//  `?dev=ma`, réseau Supabase coupé ; captures docs/AUTOPILOT/EXT-11/) :
//  aucun défilement en largeur, aucune cible sous 44 px, aucun saut au
//  changement d'onglet. Trois défauts restaient, que ce banc tient :
//
//   ① LES MODALES DES ANTRÄGE DÉBORDAIENT DE 12 PX À DROITE. Urlaub,
//     Krankmeldung, Gespräch, Sonstiger Antrag : le libellé `.lbl`, la boîte
//     `.jw.inp` (le choix « Art ») et la `textarea.inp` prenaient 100 % de la
//     modale PLUS leurs 12 px de marge. `.modal textarea.inp` (0,2,1) et
//     `.lbl{width:100%}` passaient devant `.modal>.inp{width:calc(100% - 24px)}`
//     (0,2,0) : le bord droit tombait à 394 px pour une modale qui s'arrête à
//     382, le texte et la flèche « ▾ » étaient coupés.
//   ② LE TOAST COUVRAIT LA BARRE D'ONGLETS ET LE BOUTON « SENDEN ». Au
//     téléphone il se pose à 10 px du bas : chez le Mitarbeiter, c'est la
//     place de la barre d'onglets ; une modale ouverte, c'est celle de ses
//     boutons (`.m-actions`). Le message d'erreur cachait précisément le
//     geste qui l'avait fait naître.
//   ③ L'UNTERSCHRIFT DU LN SE SIGNAIT DANS UNE BOÎTE DANS LA BOÎTE. La liste
//     des zones `.dka-liste` est bornée au téléphone (Wortlaut 442 : min(56vh,
//     480px)) et défile à l'intérieur. Le pad s'ouvre DANS une zone de cette
//     liste : « Unterschrift speichern » et « Abbrechen » naissaient sous le
//     bord de la boîte (bouton à 689 px, boîte close à 658), à atteindre en
//     faisant défiler une liste dont le pad, `touch-action:none`, mange le
//     doigt. La borne reste pour la liste ; elle se lève le temps qu'un pad y
//     est ouvert (une zone de plus, pas une liste sans fin).
//
//   ④ LE REFUS D'UNE MODALE NAISSAIT SOUS LA RANGÉE COLLANTE. Urlaub →
//     « Senden » à vide : « ⚠ Bitte Datum wählen. » à 691..732 px, la rangée
//     `.modal>.m-actions` (sticky) dès 708, la modale immobile. Le message est
//     là, à côté du bouton (n°124), mais à moitié sous « Abbrechen ».
//     `lib/fehlerInSicht.js` fait défiler la modale de ce recouvrement.
//
//  LE BANC NE SIMULE PAS LA CASCADE : il pose la VRAIE feuille (`css` de
//  src/styles.js) dans un vrai Chromium à 390 × 844, tactile, avec le
//  squelette relevé sur l'écran réel (chaînes de classes de la sonde), et
//  mesure les boîtes. Sans navigateur dans le conteneur, il le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { readFileSync } from "node:fs";
import { css } from "../styles.js";
import { fehlerInSicht } from "../lib/fehlerInSicht.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null;
let page = null;
let grund = "";
const FENSTER = [[390, 844], [768, 1024]];
let fenster = { width: 390, height: 844 };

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

/** Pose la vraie feuille et un squelette, rend les boîtes demandées. */
async function boites(html, sels) {
  await page.setViewportSize(fenster);
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div>${html}</div></body></html>`);
  return page.evaluate((sels) => Object.fromEntries(Object.entries(sels).map(([k, s]) => {
    const e = document.querySelector(s); if (!e) return [k, null];
    const r = e.getBoundingClientRect(); return [k, { top: r.top, bottom: r.bottom, left: r.left, right: r.right, sh: e.scrollHeight, ch: e.clientHeight }];
  })), sels);
}
const ohne = () => { if (!page) { console.warn("[ext11] kein Chromium — Bank übersprungen: " + grund); return true; } return false; };

const MODAL = `<div class="app-bg"><div class="maapp"><div class="modal-bg"><div class="modal">
  <div class="modal-h"><h3>Urlaub / Abwesenheit</h3></div>
  <button class="linkbtn no-print">Urlaubsantrag-Formular herunterladen / drucken</button>
  <label class="lbl">Art</label>
  <div class="jw inp"><button type="button" class="jw-knopf"><span class="jw-wert">Urlaub</span><span class="jw-pfeil">▾</span></button></div>
  <div class="row2"><div><label class="lbl">Von</label><input class="inp" type="date"></div><div><label class="lbl">Bis</label><input class="inp" type="date"></div></div>
  <label class="lbl">Anmerkung (optional)</label>
  <textarea class="inp ta"></textarea>
  <label class="lbl">Dokument (optional — z. B. Nachweis / Buchung)</label>
  <label class="btn-ghost filebtn full">Foto / PDF auswählen</label>
  <div class="m-actions"><button class="btn-ghost">Abbrechen</button><button class="btn-prim">Senden</button></div>
</div></div><nav class="tabbar"><button>Heute</button></nav></div>
<div class="toasts"><div class="toast err">Bitte Von und Bis wählen</div></div></div>`;

// 28.10.2026 (Koordinator : « Dasselbe für 768 px prüfen ») — les mêmes mesures à la
// tablette. Sonde à 768 × 1024 : ① la boîte « Art » sortait de 22 px (776 pour 754),
// ② le toast tombait sur la barre d onglets, ③ « Unterschrift speichern » à 779 dans
// une liste bornée à 400 px ; ⑤ les libellés des onglets coupés (« Stun… », « Antr… »).
for (const [W, H] of FENSTER) describe(`${W} × ${H}`, () => {
  beforeEach(() => { fenster = { width: W, height: H }; });
  describe(`EXT-11 ① — die Antrags-Modale bleibt in ihrem Rahmen (${W} px)`, () => {
    it("Label, Auswahl und Textfeld enden vor dem rechten Rand der Modale", async () => {
      if (ohne()) return;
      const b = await boites(MODAL, { modal: ".modal", lbl: ".modal>label.lbl", jw: ".modal>.jw.inp", ta: ".modal>textarea.inp", file: ".modal>.filebtn" });
      for (const k of ["lbl", "jw", "ta", "file"]) {
        expect(b[k], k).not.toBeNull();
        expect(b[k].right, `${k} rechts ${b[k].right} > Modale ${b.modal.right}`).toBeLessThanOrEqual(b.modal.right + 0.5);
        expect(b[k].left, k).toBeGreaterThanOrEqual(b.modal.left - 0.5);
      }
    });
  });

  describe(`EXT-11 ② — die Meldung verdeckt nicht den Geste, der sie ausgelöst hat (${W} px)`, () => {
    it("bei offener Modale überdeckt der Toast die Knöpfe der Modale nicht", async () => {
      if (ohne()) return;
      const b = await boites(MODAL, { toast: ".toast", akt: ".modal .m-actions" });
      const deckt = b.toast.bottom > b.akt.top && b.toast.top < b.akt.bottom;
      expect(deckt, `Toast ${b.toast.top}..${b.toast.bottom} über Knöpfen ${b.akt.top}..${b.akt.bottom}`).toBe(false);
      expect(b.toast.top).toBeGreaterThanOrEqual(0);
      expect(b.toast.bottom).toBeLessThanOrEqual(H);
    });
    it("ohne Modale steht der Toast über der Tab-Leiste des Mitarbeiters, im Bild", async () => {
      if (ohne()) return;
      const ohneModal = MODAL.replace(/<div class="modal-bg">[\s\S]*?<\/div><\/div><nav/, "<nav");
      const b = await boites(ohneModal, { toast: ".toast", tab: ".tabbar" });
      expect(b.toast.bottom, `Toast endet ${b.toast.bottom}, Tab-Leiste beginnt ${b.tab.top}`).toBeLessThanOrEqual(b.tab.top + 0.5);
      expect(b.toast.top).toBeGreaterThanOrEqual(0);
    });
  });

  describe(`EXT-11 ③ — das LN-Pad und seine Knöpfe liegen in der Seite, nicht in einer Box in der Box (${W} px)`, () => {
    const zone = (pad) => `<li class="dka-zone"><span class="dka-e-label">Sachlich richtig durch SAKRA — Datum, Unterschrift</span><span class="wchip amber">offen</span>${pad}</li>`;
    const PAD = `<div class="dka-pad"><div class="vu"><p class="hint">Vor dem Unterschreiben ganz lesen.</p><div style="height:260px">Blatt</div>
      <label class="lbl">Unterschrift *</label><div class="vu-pad"><div class="signatur-wrap"><canvas class="signatur-pad" style="height:180px;touch-action:none"></canvas>
      <div class="signatur-fuss"><span class="fns">Hier mit dem Finger unterschreiben</span><button class="linkbtn">Löschen</button></div></div></div>
      <button class="btn-prim" id="speichern">Unterschrift speichern</button><button class="btn-ghost" id="abbrechen">Abbrechen</button></div></div>`;
    const LISTE = (inhalt) => `<div class="app-bg"><div class="maapp"><div class="macontent"><div class="dka"><section class="dka-block"><h4>Unterschriften · 0 / 2</h4>
      <ul class="dka-liste">${inhalt}</ul></section></div></div></div></div>`;
    it("ein offenes Pad: die Liste schneidet nichts ab, Speichern ist ohne inneres Scrollen erreichbar", async () => {
      if (ohne()) return;
      const b = await boites(LISTE(zone("") + zone(PAD) + zone("") + zone("")), { liste: ".dka-liste", knopf: "#speichern", ab: "#abbrechen" });
      expect(b.liste.sh, `Liste ${b.liste.sh} px Inhalt in ${b.liste.ch} px Box`).toBeLessThanOrEqual(b.liste.ch + 1);
      expect(b.ab.bottom).toBeLessThanOrEqual(b.liste.bottom + 0.5);
    });
    it("Gegenprobe (Wortlaut 442 bleibt): ohne Pad behält eine lange Liste ihre Grenze", async () => {
      if (ohne()) return;
      const viele = Array.from({ length: 30 }, () => zone("")).join("");
      const b = await boites(LISTE(viele), { liste: ".dka-liste" });
      expect(b.liste.sh).toBeGreaterThan(b.liste.ch + 1);
      expect(b.liste.ch).toBeLessThanOrEqual(480 + 1);
      expect(b.liste.ch).toBeLessThan(H);
    });
  });

  describe(`EXT-11 ⑤ — die Tab-Leiste des Mitarbeiters zeigt ihre Wörter ganz (${W} px)`, () => {
    it("kein Tab-Name wird abgeschnitten", async () => {
      if (ohne()) return;
      const knopf = (w) => `<button><svg width="22" height="22"></svg><span>${w}</span></button>`;
      await boites(`<div class="app-bg"><div class="maapp"><nav class="tabbar" data-anker="ma-tabbar">${["Heute", "Plan", "Stunden", "Chat", "Material", "Anträge", "Profil"].map(knopf).join("")}</nav></div></div>`, {});
      const gekuerzt = await page.evaluate(() => [...document.querySelectorAll(".tabbar span")].filter((e) => e.scrollWidth > e.clientWidth + 0.5).map((e) => `${e.textContent} ${e.scrollWidth}/${e.clientWidth}`));
      expect(gekuerzt).toEqual([]);
    });
  });
});

describe("EXT-11 ④ — der Refus einer Modale kommt unter der klebenden Knopfreihe hervor", () => {
  beforeEach(() => { fenster = { width: 390, height: 844 }; });
  const MIT_FEHLER = MODAL.replace('<div class="m-actions">', '<div class="hint" role="alert" id="fehler" style="margin-top:10px">⚠ Bitte Datum wählen.</div><div class="m-actions">');
  const lage = () => page.evaluate(() => { const f = document.querySelector("#fehler").getBoundingClientRect(); const a = document.querySelector(".modal>.m-actions").getBoundingClientRect();
    const m = document.querySelector(".modal").getBoundingClientRect(); return { fTop: f.top, fBot: f.bottom, aTop: a.top, mTop: m.top }; });
  it("ohne Eingriff liegt die Meldung unter der Knopfreihe (der gemessene Befund), mit fehlerInSicht ganz darüber", async () => {
    if (ohne()) return;
    await boites(MIT_FEHLER, {});
    const vor = await lage();
    expect(vor.fBot, "Befund im Skelett nachgebildet").toBeGreaterThan(vor.aTop);
    await page.evaluate(`(${fehlerInSicht.toString()})(document.querySelector("#fehler"))`);
    const nach = await lage();
    expect(nach.fBot, `Meldung endet ${nach.fBot}, Knopfreihe beginnt ${nach.aTop}`).toBeLessThanOrEqual(nach.aTop);
    expect(nach.fTop).toBeGreaterThanOrEqual(nach.mTop);
  });
  it("sichtbar oder außerhalb einer Modale bewegt fehlerInSicht nichts", async () => {
    if (ohne()) return;
    await boites(`<div class="modal" style="max-height:600px;overflow:auto"><div class="hint" id="f">ok</div><div class="m-actions"><button>Senden</button></div></div><p id="p">außen</p>`, {});
    expect(await page.evaluate(`(${fehlerInSicht.toString()})(document.querySelector("#f"))`)).toBe(0);
    expect(await page.evaluate(`(${fehlerInSicht.toString()})(document.querySelector("#p"))`)).toBe(0);
    expect(fehlerInSicht(null)).toBe(0);
  });
  it("AntragModal hängt seine Meldung an fehlerInSicht (Quelle)", () => {
    const app = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    const von = app.indexOf("function AntragModal("); const modal = app.slice(von, app.indexOf("\nfunction ", von + 10));
    expect(modal).toMatch(/useEffect\(\(\)=>\{if\(fehler\)fehlerInSicht\(fehlerRef\.current\);\},\[fehler\]\)/);
    expect(modal).toMatch(/role="alert" ref=\{fehlerRef\}/);
  });
});

// 28.10.2026 · Koordinator, FRAGE 1 — « Untergrenze 12 px für Fließtext und Labels zwischen
// 621 und 1024 px, die Telefon-Typografie bis 1024 ausdehnen ; Dispo NICHT anfassen ».
// Sonde avant : à 768 et à 1024 px, 56 textes sous 12 px sur Heute, 77 sur le Profil
// (9 à 10 px : .sec-t, .lbl, .vd-w, small, .wchip …). Après : 2 à 7, ceux du téléphone
// (11,5 px, la pastille de la cloche, .csk-ini).
const SCHRIFT = `<div class="app-bg"><div class="maapp"><div class="macontent">
  <label class="lbl" id="s-lbl">Neues Passwort</label><small id="s-small">vor 2 Std.</small><span class="fns" id="s-fns">Hinweis</span>
  <span class="wchip" id="s-wchip">offen</span><span class="vd-w" id="s-vdw">Mi</span><em id="s-em">neu</em>
  <span id="s-xxs" style="font-size:var(--fs-xs)">Token</span><span id="s-mikro" style="font-size:var(--t-mikro)">Mikro</span>
</div></div><div class="dispo"><label class="lbl" id="d-lbl">Dispo</label><small id="d-small">Dispo</small></div></div>`;
const groessen = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[id]")].map((e) => [e.id, parseFloat(getComputedStyle(e).fontSize)])));

for (const [W, H] of FENSTER) describe(`EXT-11 ⑥ — Schrift des Mitarbeiters nicht unter 12 px (${W} px)`, () => {
  beforeEach(() => { fenster = { width: W, height: H }; });
  it("Labels, Kleingedrucktes, Chips und Tokens unter .maapp ≥ 12 px", async () => {
    if (ohne()) return;
    await boites(SCHRIFT, {});
    const g = await groessen();
    for (const id of ["s-lbl", "s-small", "s-fns", "s-wchip", "s-vdw", "s-em", "s-xxs", "s-mikro"])
      expect(g[id], `${id} ${g[id]} px`).toBeGreaterThanOrEqual(12);
  });
});

describe("EXT-11 ⑥ Gegenprobe — die Dispo-Schirme behalten ihre Schrift (768 px)", () => {
  it("außerhalb von .maapp ändert die Ausdehnung nichts", async () => {
    if (ohne()) return;
    fenster = { width: 768, height: 1024 };
    await boites(SCHRIFT, {});
    const mit = await groessen();
    const von = css.indexOf("@media (min-width:621px) and (max-width:1024px){.maapp{--fs-3xs");
    const ohneRegel = von < 0 ? css : css.slice(0, von) + css.slice(css.indexOf("}}", von) + 2);
    expect(ohneRegel.length, "die Regel wurde gefunden").toBeLessThan(css.length);
    await page.setContent(`<!doctype html><html data-theme="light"><head><style>${ohneRegel}</style></head><body><div>${SCHRIFT}</div></body></html>`);
    const vor = await groessen();
    expect(mit["d-lbl"]).toBe(vor["d-lbl"]);
    expect(mit["d-small"]).toBe(vor["d-small"]);
    expect(mit["s-lbl"], "Zeuge : unter .maapp hat sie gewirkt").toBeGreaterThan(vor["s-lbl"]);
  });
});

describe("EXT-11 ⑦ — die Social-Links im Profil sind 44 px hoch (Tablet, 768 px)", () => {
  it("a.soc ≥ 44 px", async () => {
    if (ohne()) return;
    fenster = { width: 768, height: 1024 };
    const b = await boites(`<div class="app-bg"><div class="maapp"><div class="macontent"><div class="soc-row"><a class="soc soc-fb" href="#f">Facebook</a></div></div></div></div>`, { a: "a.soc" });
    expect(b.a.bottom - b.a.top).toBeGreaterThanOrEqual(43.5);
  });
});
