// ============================================================
//  HOTFIX 30.11.2026 — LE JOURNAL « Stellvertretend hochgeladene Belege » NE DÉBORDE PAS, dans Chromium (vrai composant,
//  feuille de la maison + feuilles du module, monté dans le VRAI conteneur : .shell, aside, .main, .content, .rf-kraft —
//  comme stellvertretend-datei-breite-chromium). Le banc ROUGIT si, à 320 px (clair et sombre), 390 px ou au bureau (1280) :
//   ① un descendant de la section dépasse le bord droit de sa ligne .kf-item (bordure exclue), Prüfdetails replié ou ouvert ;
//   ② une ligne .kf-item ou la page défile en largeur ;
//   ③ le nom de fichier visible prend plus d'une ligne (il est tronqué proprement, son nom complet en title) ;
//   ④ l'empreinte se voit Prüfdetails replié, ou ne se voit pas Prüfdetails ouvert.
//  DONNÉES INVENTÉES (noms neutres, UUID fabriqués).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const lesenWennDa = (rel) => (fs.existsSync(path.join(process.cwd(), rel)) ? lies(rel) : "");
const FEUILLEN = ["belegWahl.css", "belegKommentar.css", "belegDatei.css"].map((f) => lesenWennDa(`src/modules/kraftstoff/components/${f}`)).join("\n");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html : la police de l'application
const KONTEXTE = [
  { name: "pouce", breite: 320, hoehe: 800, pouce: true },
  { name: "pouce-sombre", breite: 320, hoehe: 800, pouce: true, dunkel: true },
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
];
const SHA = "f31b9c" + "0123456789abcdef".repeat(3) + "0123456789";
const LANG = "IMG_20261129_1234567890123456789012345678901234567890_tankbeleg_nachgereicht.jpg";

const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { StellvertretendKontrolle } from "src/modules/kraftstoff/components/BelegStellvertretend.jsx";
window.__zeigen = () => {
  const zeilen = [
    { id: "p-1", aktion: "ersetzen", am: "2026-11-30T13:29:18.000Z", akteur: "00000000-0000-4000-8000-00000000b001", akteur_rolle: "material",
      mitarbeiter_id: "ma-1", transaktion_id: "11111111-2222-4333-8444-555555555555", eingang: "whatsapp", eingang_am: "2026-11-30",
      begruendung: "Foto per WhatsApp erhalten, Original folgt per Post", datei_name: "Tankbelege_65.pdf", datei_groesse: 1089776,
      sha256: "${SHA}", ersetzt_datei_ids: ["5il1pi5"], abweichung: true, abweichung_grund: "Betrag weicht ab" },
    { id: "p-2", aktion: "hochladen", am: "2026-11-29T09:00:00.000Z", akteur: "00000000-0000-4000-8000-00000000f00d", akteur_rolle: "material",
      mitarbeiter_id: "ma-unbekannt-0000-4000-8000-000000000002", transaktion_id: "99999999-aaaa-4bbb-8ccc-dddddddddddd", eingang: "email",
      begruendung: "Beleg per E-Mail erhalten", datei_name: "${LANG}", datei_groesse: 845000, sha256: "${"a".repeat(64)}",
      ersetzt_datei_ids: ["ksv-0123456789abcdef-mabc12", "ksv-fedcba9876543210-mabc34", "ksv-00112233445566778-mabc56"], abweichung: false },
  ];
  const karten = [{ id: "an-1", maId: "ma-1", name: "MA Eins", nummer: "K-12", transaktion: { id: "11111111-2222-4333-8444-555555555555", maId: "ma-1", betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z" },
    beleg: { id: "b-1", status: "eingereicht", stellvertretend: { protokollId: "p-1", akteur: "Büro Zwei", rolle: "material" } } }];
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(createElement(StellvertretendKontrolle, { zeilen, karten, namen: {} }));
};
`;

// L'assembleur de stellvertretend-datei-breite-chromium : les imports DYNAMIQUES restent hors du paquet (les gestes
// les font à l'appel — supabase.js… —, le rendu du journal avec des lignes injectées ne les appelle jamais).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-beleg-"));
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
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}\n${FEUILLEN}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><div class="rf-kraft"><div id="wurzel"></div></div></div></main></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

const MESSEN = ({ sha }) => {
  const raus = [], zeilen = [];
  for (const item of document.querySelectorAll("[data-anker='kraftstoff.beleg-stellvertretend-kontrolle'] .kf-item")) {
    const ir = item.getBoundingClientRect();
    const rechts = ir.left + item.clientLeft + item.clientWidth;
    for (const el of item.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > rechts + 0.5) raus.push(`${item.dataset.zeile} ${el.tagName.toLowerCase()}${el.dataset.teil ? "[" + el.dataset.teil + "]" : ""} → ${Math.round(r.right)} > ${Math.round(rechts)}`);
    }
    const nm = item.querySelector("[data-teil=datei] span[title]");
    zeilen.push({ id: item.dataset.zeile, scroll: [item.scrollWidth, item.clientWidth],
      name: nm ? { h: nm.getBoundingClientRect().height, zeile: parseFloat(getComputedStyle(nm).lineHeight) || 20, title: nm.title } : null });
  }
  const sek = document.querySelector("[data-anker='kraftstoff.beleg-stellvertretend-kontrolle']");
  const sr = sek.getBoundingClientRect();
  for (const el of sek.querySelectorAll(".sec-b > div:first-child *")) {   // les filtres
    const r = el.getBoundingClientRect();
    if (r.width && r.right > sr.right + 0.5) raus.push(`filtre ${el.tagName.toLowerCase()} → ${Math.round(r.right)} > ${Math.round(sr.right)}`);
  }
  const text = document.body.innerText;
  return { raus, zeilen, doc: [document.documentElement.scrollWidth, window.innerWidth], shaImText: text.includes(sha) };
};

describe("①②③④ le journal stellvertretend reste dans sa carte", () => {
  for (const k of KONTEXTE) {
    it(`${k.name} ${k.breite}×${k.hoehe}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite(k);
      await page.evaluate(() => window.__zeigen());
      await page.locator("[data-zeile=p-2]").waitFor();
      const zu = await page.evaluate(MESSEN, { sha: SHA });
      await page.evaluate(() => { for (const d of document.querySelectorAll("details[data-teil=pruefdetails]")) d.open = true; });
      const offen = await page.evaluate(MESSEN, { sha: SHA });
      const fehler = page.fehler.slice();
      await page.context().close();
      const wo = `${k.name} ${k.breite}×${k.hoehe}`;
      expect(fehler, `${wo} : erreurs de page`).toEqual([]);
      expect(zu.zeilen.map((z) => z.id)).toEqual(["p-1", "p-2"]);
      for (const [wann, m] of [["Prüfdetails replié", zu], ["Prüfdetails ouvert", offen]]) {
        expect(m.raus, `${wo}, ${wann} : ① déborde`).toEqual([]);
        for (const z of m.zeilen) expect(z.scroll[0], `${wo}, ${wann}, ${z.id} : ② la ligne défile en largeur`).toBeLessThanOrEqual(z.scroll[1]);
        expect(m.doc[0], `${wo}, ${wann} : ② la page défile en largeur`).toBeLessThanOrEqual(m.doc[1]);
        const n2 = m.zeilen[1].name;
        expect(n2, `${wo} : ③ nom de fichier tronqué avec title`).not.toBeNull();
        expect(n2.title).toBe(LANG);
        expect(n2.h, `${wo}, ${wann} : ③ le nom de fichier tient sur une ligne`).toBeLessThan(n2.zeile * 1.6);
      }
      expect(zu.shaImText, `${wo} : ④ l'empreinte se lit Prüfdetails replié`).toBe(false);
      expect(offen.shaImText, `${wo} : ④ l'empreinte se lit Prüfdetails ouvert`).toBe(true);
    }, 60000);
  }
});
