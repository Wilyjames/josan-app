// ============================================================
//  M9 (02.12) lexoffice-schluessel-app — le bloc « LEXOFFICE — API-SCHLÜSSEL » MESURÉ dans Chromium (vrai composant,
//  feuille de la maison + feuilles du module, vrai conteneur du Leitstand : .shell / aside / .main / .content / .rf-kraft,
//  police de l'app). Une fausse API (status / setzen / loeschen) note ce qu'elle reçoit ; aucun réseau.
//  À 320 px (clair et sombre), 390 px et au bureau (1280), à chaque état — ① sans clé, ② clé saisie, ③ enregistrée,
//  ④ confirmation « entfernen », ⑤ retirée — :
//   · aucun élément du bloc ne dépasse le bord droit de son contenu, la page ne défile pas en largeur ;
//   · le champ est type=password, VIDÉ après « Speichern » ; la valeur n'est partie qu'une fois, en argument ;
//   · rien en localStorage / sessionStorage, rien à la console, rien dans le DOM (hors du champ avant l'envoi) ;
//   · la ligne d'état : « Kein Schlüssel – Testbetrieb (trocken) » puis « Schlüssel gesetzt (…0000), geändert am … ».
//  CLÉ INVENTÉE.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lesenWennDa = (rel) => (fs.existsSync(path.join(process.cwd(), rel)) ? fs.readFileSync(path.join(process.cwd(), rel), "utf8") : "");
const FEUILLEN = ["belegWahl.css", "belegKommentar.css", "belegDatei.css"].map((f) => lesenWennDa(`src/modules/kraftstoff/components/${f}`)).join("\n");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const WERT = "test-schluessel-0000";
const KONTEXTE = [
  { name: "pouce", breite: 320, hoehe: 800, pouce: true },
  { name: "pouce-sombre", breite: 320, hoehe: 800, pouce: true, dunkel: true },
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "tablette", breite: 768, hoehe: 1024, pouce: false },   // M9 (02.12) audit M3 P3 : « Abbrechen » seul à la ligne à 768
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
];

const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import LexofficeSchluessel from "src/modules/kraftstoff/components/LexofficeSchluessel.jsx";
window.__rufe = [];
let zustand = { gesetzt: false, endet_auf: null, geaendert_am: null };
const api = {
  status: async () => { window.__rufe.push(["status"]); return zustand; },
  setzen: async (w) => { window.__rufe.push(["setzen", w]); zustand = { gesetzt: true, endet_auf: String(w).slice(-4), geaendert_am: "2026-12-02T13:05:00Z" }; return zustand; },
  loeschen: async () => { window.__rufe.push(["loeschen"]); zustand = { gesetzt: false, endet_auf: null, geaendert_am: "2026-12-02T13:06:00Z" }; return zustand; },
};
window.__toasts = [];
window.__zeigen = () => {
  const root = createRoot(document.getElementById("wurzel"));
  root.render(createElement(LexofficeSchluessel, { api, toast: (t, art) => window.__toasts.push(art ? t + " [" + art + "]" : t) }));
};
`;

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".m9-lxk-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [], konsole = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  page.on("console", (m) => konsole.push(m.text()));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}\n${FEUILLEN}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><div class="rf-kraft"><div id="wurzel"></div></div></div></main></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.konsole = konsole;
  return page;
}

const MESSEN = () => {
  const block = document.querySelector("[data-anker='kraftstoff.lexoffice-schluessel']");
  const r = block.getBoundingClientRect();
  const rechts = r.left + block.clientLeft + block.clientWidth;
  const raus = [];
  for (const el of block.querySelectorAll("*")) {
    const b = el.getBoundingClientRect();
    if (b.width === 0 && b.height === 0) continue;
    if (b.right > rechts + 0.5 || b.right > window.innerWidth + 0.5 || b.left < -0.5) raus.push(`${el.tagName.toLowerCase()}.${String(el.className || "").trim().split(/\s+/).join(".")} → ${Math.round(b.right)} > ${Math.round(rechts)}`);
  }
  const feld = block.querySelector("input[data-anker='kraftstoff.lexoffice-schluessel-feld']");
  return { raus, doc: [document.documentElement.scrollWidth, window.innerWidth], block: [block.scrollWidth, block.clientWidth],
    status: block.querySelector("[data-anker='kraftstoff.lexoffice-schluessel-status']").textContent,
    typ: feld.type, feldWert: feld.value, feldBreite: feld.getBoundingClientRect().width,
    speicher: (() => { try { return [localStorage.length, sessionStorage.length, JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage })]; } catch { return [0, 0, ""]; } })(),
    dom: document.body.innerHTML };
};

async function ablauf(k) {
  const page = await seite(k);
  await page.evaluate(() => window.__zeigen());
  const status = page.locator("[data-anker='kraftstoff.lexoffice-schluessel-status'][data-wert='leer']");
  await status.waitFor();
  const z = {};
  z.leer = await page.evaluate(MESSEN);
  // M9 (02.12) audit M3 P1-b / P2-a : une saisie refusée → toast "err", erreur sous le champ (aria), champ NON vidé
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-feld']").fill("kurz");
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-speichern']").click();
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-fehler']").waitFor();
  const refus = await page.evaluate(() => { const f = document.querySelector("[data-anker='kraftstoff.lexoffice-schluessel-feld']");
    return { wert: f.value, invalid: f.getAttribute("aria-invalid"), desc: f.getAttribute("aria-describedby"),
      hint: !!document.getElementById(f.getAttribute("aria-describedby") || "-") }; });
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-feld']").fill(WERT);
  z.getippt = await page.evaluate(MESSEN);
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-speichern']").click();
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-status'][data-wert='gesetzt']").waitFor();
  z.gesetzt = await page.evaluate(MESSEN);
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-entfernen']").click();
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-entfernen'][data-wert='bestaetigen']").waitFor();
  z.frage = await page.evaluate(MESSEN);
  const frage = await page.evaluate(() => {
    const ok = document.querySelector("[data-anker='kraftstoff.lexoffice-schluessel-entfernen'][data-wert='bestaetigen']");
    const ab = [...document.querySelectorAll("[data-anker='kraftstoff.lexoffice-schluessel-frage'] button")].find((b) => b !== ok);
    return { klasse: ok.className, text: ok.textContent, speichern: !!document.querySelector("[data-anker='kraftstoff.lexoffice-schluessel-speichern']"),
      zeile: (() => { const m = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }; return Math.abs(m(ok) - m(ab)) < 2; })(),
      gruppe: ok.parentElement === ab.parentElement && ok.parentElement.getAttribute("data-anker") === "kraftstoff.lexoffice-schluessel-frage" };
  });
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-entfernen'][data-wert='bestaetigen']").click();
  await page.locator("[data-anker='kraftstoff.lexoffice-schluessel-status'][data-wert='leer']").waitFor();
  z.entfernt = await page.evaluate(MESSEN);
  const rufe = await page.evaluate(() => window.__rufe);
  const toasts = await page.evaluate(() => window.__toasts);
  const out = { z, rufe, toasts, refus, frage, fehler: page.fehler.slice(), konsole: page.konsole.slice() };
  await page.context().close();
  return out;
}

describe("Lexoffice-Schlüssel · le bloc tient et ne garde rien (Chromium)", () => {
  for (const k of KONTEXTE) {
    it(`${k.name} ${k.breite}×${k.hoehe}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await ablauf(k);
      const wo = `${k.name} ${k.breite}`;
      expect(m.fehler, wo + " : erreurs de page").toEqual([]);
      for (const [wann, x] of Object.entries(m.z)) {
        expect(x.raus, `${wo}, ${wann} : un élément dépasse`).toEqual([]);
        expect(x.doc[0], `${wo}, ${wann} : la page défile en largeur`).toBeLessThanOrEqual(x.doc[1]);
        expect(x.block[0], `${wo}, ${wann} : le bloc défile en largeur`).toBeLessThanOrEqual(x.block[1]);
        expect(x.typ, `${wo}, ${wann}`).toBe("password");
        expect(x.feldBreite, `${wo}, ${wann} : champ visible`).toBeGreaterThan(100);
        expect(x.speicher[0] + x.speicher[1], `${wo}, ${wann} : stockage`).toBe(0);
        expect(x.speicher[2]).not.toContain(WERT);
        expect(x.dom, `${wo}, ${wann} : la valeur dans le DOM`).not.toContain(WERT);
      }
      expect(m.z.getippt.feldWert).toBe(WERT);   // le champ la tient tant qu'on n'a pas envoyé
      for (const wann of ["leer", "gesetzt", "frage", "entfernt"]) expect(m.z[wann].feldWert, `${wo}, ${wann} : champ vidé`).toBe("");
      // M9 (02.12) audit M3 : refus visible et en erreur ; confirmation en danger, sans ✓, Speichern masqué, groupe sur une ligne
      expect(m.refus).toEqual({ wert: "kurz", invalid: "true", desc: "lexoffice-schluessel-fehler", hint: true });
      expect(m.toasts.some((t) => t.endsWith("[err]")), wo + " : toast d'erreur").toBe(true);
      expect(m.toasts.filter((t) => t.startsWith("✓")).every((t) => !t.endsWith("[err]"))).toBe(true);
      expect(m.frage.klasse).toContain("btn-danger");
      expect(m.frage.klasse).not.toContain("bst-ok");
      expect(m.frage.text).not.toContain("✓");
      expect(m.frage.speichern, wo + " : Speichern masqué pendant la question").toBe(false);
      expect(m.frage.gruppe, wo + " : la question et ses deux boutons forment leur groupe").toBe(true);
      // au pouce, .btn-danger prend la largeur (convention de l'app, styles.js) ; dès 768 les deux boutons sur une ligne
      if (k.breite >= 768) expect(m.frage.zeile, wo + " : Entfernen et Abbrechen sur la même ligne").toBe(true);
      expect(m.z.leer.status).toBe("Hier ist kein Schlüssel eingetragen. Ein Schlüssel, der auf dem Server liegt, gilt weiter: Er wird zuerst benutzt.");
      expect(m.z.gesetzt.status).toBe("Schlüssel gesetzt (…0000), geändert am 02.12.2026, 14:05");
      expect(m.z.entfernt.status).toBe("Hier ist kein Schlüssel eingetragen. Ein Schlüssel, der auf dem Server liegt, gilt weiter: Er wird zuerst benutzt.");
      expect(m.rufe).toEqual([["status"], ["setzen", WERT], ["loeschen"]]);
      for (const t of [...m.toasts, ...m.konsole]) expect(t).not.toContain(WERT);
    }, 60000);
  }
});
