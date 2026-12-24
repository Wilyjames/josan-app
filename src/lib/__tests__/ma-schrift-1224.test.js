// MA-TELEFON · 24.12.2026 — la grande écriture du Mitarbeiter (lib/maSchrift1224.js), et les noms du Bautagebuch à 320. Vrai Chromium, données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createRequire } from "node:module";
import { css } from "../../styles.js";
import { maSchriftCss, maSchriftFolgen, MX_FS, TP_FS } from "../maSchrift1224.js";

const { chromium } = createRequire(import.meta.url)("playwright"); let b, p;
beforeAll(async () => { b = await chromium.launch(); p = await b.newPage({ viewport: { width: 320, height: 780 } }); });
afterAll(async () => { if (b) await b.close(); });
const TABS = ["Heute", "Plan", "Stunden", "Team", "Tank", "Material"];
const messen = async (schrift) => { await p.setContent(`<html data-maapp=""><style>${css}</style><style>${schrift}</style><div class="maapp"><div class="mx-top"><span id="kopf" style="font-size:var(--mx-fs-lg)">Kopf</span></div><div class="mx-page"><p id="text" style="font-size:var(--mx-fs-lg)">Treffpunkt</p></div><nav class="mx-tabbar">${TABS.map((t) => `<button><span>${t}</span></button>`).join("")}</nav></div></html>`);
  return p.evaluate(() => { const g = (q) => parseFloat(getComputedStyle(document.querySelector(q)).fontSize); return { kopf: g("#kopf"), text: g("#text"), rechts: Math.max(...[...document.querySelectorAll(".mx-tabbar span")].map((e) => e.getBoundingClientRect().right)) }; }); };

describe("la grande écriture", () => {
  it("à 100 % et en dessous : aucune règle, clé allumée ou non", () => { for (const n of [80, 90, 100]) for (const an of [true, false]) expect(maSchriftCss(n, an)).toBe(""); });
  it("clé AUS : le texte des cartes garde sa taille ; AN : il double, l'entête reste, les six mots de la barre restent à l'écran", async () => {
    expect((await messen(maSchriftCss(200, false))).text).toBe(15);
    const an = await messen(maSchriftCss(200, true)); expect([an.text, an.kopf]).toEqual([30, 15]); expect(an.rechts).toBeLessThanOrEqual(320);
  });
  it("les tailles connues ici sont celles de la palette et de telPremium", () => {
    const pal = fs.readFileSync(new URL("../../styles/ma-app.js", import.meta.url), "utf8").match(/\.maapp\{(--mx-fs-11:[^}]*)\}/)[1];
    expect(Object.fromEntries([...pal.matchAll(/--mx-fs-([\w-]+):([\d.]+)px/g)].map((m) => [m[1], +m[2]]))).toEqual({ ...MX_FS });
    const tp = ["basis", "t3-zentrale"].map((n) => fs.readFileSync(new URL(`../../modules/telPremium/${n}.css`, import.meta.url), "utf8")).join("");
    for (const [n, px] of Object.entries(TP_FS)) expect(+tp.match(new RegExp(`--tp-fs-${n}: ?([\\d.]+)rem`))[1] * 16).toBe(px);
  });
  it("la feuille se pose une fois, suit le réglage et part à 100 %", () => {
    const kopf = [], doc = { head: { appendChild: (e) => { kopf.push(e); } }, createElement: () => ({ remove() { kopf.splice(kopf.indexOf(this), 1); } }), getElementById: (id) => kopf.find((e) => e.id === id) || null };
    maSchriftFolgen(doc, 140); maSchriftFolgen(doc, 200); expect(kopf.length).toBe(1); expect(kopf[0].textContent).toBe(maSchriftCss(200)); maSchriftFolgen(doc, 100); expect(kopf.length).toBe(0); maSchriftFolgen(undefined, 200);
  });
});

describe("Stunden et Tank en grande écriture (24.12, l'après-midi)", () => {
  const wahl = [".antr-btns.antr-btns.antr-btns", ".mx-srow.mx-srow:not(.st) .mx-sdt", ".mx-kpis.mx-kpis", ".mx-tkc.mx-tkc .mx-l1 b", ".kfs-dot.kfs-dot>i"];
  it("dès 125 % : date au-dessus du chantier, tuiles à l'écran, nom entier, étapes lisibles", () => {
    for (const p of [125, 160, 200]) for (const w of wahl) expect(maSchriftCss(p, true), `${p} ${w}`).toContain(w);
  });
  it("à 100 % : rien", () => { expect(maSchriftCss(100, true)).toBe(""); });
});
