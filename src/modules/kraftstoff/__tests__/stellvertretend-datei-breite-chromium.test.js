// ============================================================
//  M9 (29.11.2026) — LE CHAMP « Datei (Foto oder PDF) » DU DIALOGUE « Beleg für Mitarbeiter hochladen » (stellvertretend)
//  NE DÉBORDE PLUS DE LA .modal, dans Chromium (vrai composant, feuille de la maison + feuilles du module).
//  Hier, l'<input type="file"> (data-feld="datei") prenait sa largeur intrinsèque (301 px en Inter 14 px) dans un libellé
//  de 268 px (320 de large) ou 248 px (300) : bord droit à 327 px, corps .modal-b en scrollWidth 319 pour 304 / 284.
//  Le dialogue est monté dans le VRAI conteneur du module, barre latérale comprise (legacy/App.jsx:5219 <div className="shell">,
//  :5255 <aside className={"side no-print"…}>, :5499 <main className="main">, :5620 <div className="content">, :15039 .rf-kraft : sans
//  l'aside, au-delà de 820 px, .main tomberait dans la colonne de la barre), avec la police
//  de l'application posée comme index.html:43 (`html,body{font-family:var(--jf)}`) : sans elle, Chromium rend en serif,
//  le champ est plus étroit et le défaut ne se voit pas. Le banc ROUGIT si, au pouce (300×700, 320×800, 390×844), en
//  sombre (320) ou au bureau (1280) :
//   ① un descendant de la .modal dépasse le bord droit de la boîte de contenu de la .modal (bordure et barre exclues),
//      avant ou après le choix d'un fichier ;
//   ② la .modal ou son corps .modal-b défile en largeur (scrollWidth > clientWidth) ;
//   ③ le champ de fichier n'est plus visible ou plus utilisable (largeur nulle, setInputFiles d'un PNG 1×1 inventé) ;
//   ④ la page défile en largeur.
//  Un témoin (300, 320) vérifie que, sans sa borne, le champ serait PLUS LARGE que son libellé (la police Inter est là).
//  ⑤ garde statique : la règle est bornée au champ (une seule, sans !important), styles.js ne nomme pas la classe,
//     l'import est posé ligne 8 sur la ligne existante, la feuille est lue par design.klassen-existieren.
//  BANC_BILDER=<dossier> : une capture de l'écran, défilé jusqu'au champ, par contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const lesenWennDa = (rel) => (fs.existsSync(path.join(process.cwd(), rel)) ? lies(rel) : "");
const FEUILLEN = ["belegWahl.css", "belegKommentar.css", "belegDatei.css"].map((f) => lesenWennDa(`src/modules/kraftstoff/components/${f}`)).join("\n");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43 : la police de l'application (Inter)
const BILDER = process.env.BANC_BILDER || "";
const KONTEXTE = [
  { name: "pouce", breite: 300, hoehe: 700, pouce: true, zeuge: true },
  { name: "pouce", breite: 320, hoehe: 800, pouce: true, zeuge: true },
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "pouce-sombre", breite: 320, hoehe: 800, pouce: true, dunkel: true, zeuge: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
];
// un PNG 1×1 inventé (transparent)
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { BelegStellvertretendDialog } from "src/modules/kraftstoff/components/BelegStellvertretend.jsx";
window.__zeigen = () => {
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const tx = { id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" };
  window.__root.render(createElement(BelegStellvertretendDialog, { a: { id: "an-a", maId: "ma-a", name: "Probe Fahrer", status: "ausgezahlt", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z", transaktion: tx, beleg: { id: "b-a", transaktionId: "tx-a", status: "fehlt" } } }));
};
`;

// L'assembleur de kommentar-label-chromium (mod-gemeinsam-1111), avec les imports DYNAMIQUES laissés hors du paquet :
// les gestes les font à l'appel (supabase.js…), le rendu du dialogue ne les appelle jamais.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".m9-datei-"));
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

/** Une page à elle (le pouce veut isMobile), réseau coupé, la maison + les feuilles du module, le VRAI conteneur (aside comprise). */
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

/** Les mesures : chaque descendant de la .modal contre le bord droit de sa boîte de contenu. */
const MESSEN = () => {
  const mo = document.querySelector(".modal"), mb = mo.querySelector(".modal-b");
  const feld = mo.querySelector('input[type=file][data-feld="datei"]'), lab = feld.closest("label");
  const mr = mo.getBoundingClientRect();
  const rechts = mr.left + mo.clientLeft + mo.clientWidth;   // bord droit de la boîte de contenu (bordure et barre exclues)
  const raus = [];
  for (const el of mo.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.right > rechts + 0.5) raus.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""}${el.dataset.feld ? `[data-feld=${el.dataset.feld}]` : ""} → ${Math.round(r.right * 10) / 10} > ${Math.round(rechts * 10) / 10}`);
  }
  const fr = feld.getBoundingClientRect(), lr = lab.getBoundingClientRect(), cl = getComputedStyle(lab), cf = getComputedStyle(feld);
  // le témoin : la largeur NATURELLE du champ, sans sa borne (rendue aussitôt)
  const alt = feld.style.maxWidth; feld.style.maxWidth = "none"; const natuerlich = feld.getBoundingClientRect().width; feld.style.maxWidth = alt;
  return {
    raus, rechts,
    modal: [mo.scrollWidth, mo.clientWidth], koerper: [mb.scrollWidth, mb.clientWidth],
    doc: [document.documentElement.scrollWidth, window.innerWidth],
    feld: { l: fr.left, r: fr.right, w: fr.width, h: fr.height, sichtbar: cf.visibility, anzeige: cf.display, minBreite: cf.minWidth, dateien: feld.files ? [...feld.files].map((d) => d.name) : [] },
    labInnen: [lr.left + parseFloat(cl.paddingLeft) + parseFloat(cl.borderLeftWidth), lr.right - parseFloat(cl.paddingRight) - parseFloat(cl.borderRightWidth)],
    natuerlich,
    schale: { side: document.querySelector(".shell > aside.side").getBoundingClientRect().right, main: document.querySelector(".shell > .main").getBoundingClientRect().toJSON() },
  };
};

async function pruefen(k) {
  const page = await seite(k);
  await page.evaluate(() => window.__zeigen());
  const feld = page.locator('[data-feld="datei"]');
  await feld.waitFor();
  const vor = await page.evaluate(MESSEN);
  if (BILDER) {   // l'écran, défilé jusqu'au champ (la .modal dépasse la hauteur de l'écran)
    fs.mkdirSync(BILDER, { recursive: true });
    await feld.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(BILDER, `stellvertretend-datei-${k.name}-${k.breite}x${k.hoehe}.png`) });
  }
  let gewaehlt = null, fehlerWahl = null;
  try {
    await feld.setInputFiles({ name: "tankbeleg-probe-1x1.png", mimeType: "image/png", buffer: PNG });
    gewaehlt = await page.evaluate(MESSEN);
  } catch (e) { fehlerWahl = String((e && e.message) || e).split("\n")[0]; }
  const fehler = page.fehler.slice();
  await page.context().close();
  return { vor, gewaehlt, fehlerWahl, fehler };
}

describe("①②③④ le champ Datei du dépôt stellvertretend reste dans la .modal", () => {
  for (const k of KONTEXTE) {
    it(`${k.name} ${k.breite}×${k.hoehe}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const m = await pruefen(k);
      const wo = `${k.name} ${k.breite}×${k.hoehe}`;
      expect(m.fehler, `${wo} : erreurs de page`).toEqual([]);
      if (k.zeuge) expect(m.vor.natuerlich, `${wo} — témoin : sans sa borne, le champ (Inter) serait plus large que son libellé`).toBeGreaterThan(m.vor.labInnen[1] - m.vor.labInnen[0]);
      for (const [wann, x] of [["avant le choix", m.vor], ["après le choix d'un fichier", m.gewaehlt]]) {
        if (!x) continue;
        expect(x.raus, `${wo}, ${wann} : ① sort de la boîte de contenu de la .modal`).toEqual([]);
        expect(x.modal[0], `${wo}, ${wann} : ② la .modal défile en largeur (${x.modal.join(" / ")})`).toBeLessThanOrEqual(x.modal[1]);
        expect(x.koerper[0], `${wo}, ${wann} : ② le corps .modal-b défile en largeur (${x.koerper.join(" / ")})`).toBeLessThanOrEqual(x.koerper[1]);
        expect(x.feld.r, `${wo}, ${wann} : le champ sort de son libellé`).toBeLessThanOrEqual(x.labInnen[1] + 0.5);
        expect(x.feld.w, `${wo}, ${wann} : ③ largeur du champ`).toBeGreaterThan(0);
        expect(x.feld.h, `${wo}, ${wann} : ③ hauteur du champ`).toBeGreaterThan(0);
        expect([x.feld.sichtbar, x.feld.anzeige], `${wo}, ${wann} : ③ champ visible`).toEqual(["visible", "inline-block"]);
        expect(x.doc[0], `${wo}, ${wann} : ④ la page défile en largeur`).toBeLessThanOrEqual(x.doc[1]);
      }
      expect(m.fehlerWahl, `${wo} : ③ setInputFiles`).toBeNull();
      expect(m.gewaehlt.feld.dateien, `${wo} : ③ le fichier est choisi`).toEqual(["tankbeleg-probe-1x1.png"]);
      if (!k.pouce) {   // témoin du montage : au bureau, .main est À CÔTÉ de la barre latérale, pas dans sa colonne
        expect(m.vor.schale.main.left, `${wo} : .main à droite de l'aside`).toBeGreaterThanOrEqual(m.vor.schale.side - 0.5);
        expect(m.vor.schale.main.width, `${wo} : .main n'est pas dans la colonne de la barre`).toBeGreaterThan(k.breite / 2);
      }
      if (k.pouce) expect(m.vor.feld.minBreite, `${wo} : la cible tactile (min-width:var(--tap)) reste`).toBe("44px");
    }, 60000);
  }
});

describe("⑤ garde statique", () => {
  it("la règle est bornée au champ Datei ; styles.js ne nomme pas la classe ; l'import est posé ligne 8 ; la feuille est lue par design.klassen-existieren", () => {
    const roh = lesenWennDa("src/modules/kraftstoff/components/belegDatei.css");
    const feuille = roh.replace(/\/\*[\s\S]*?\*\//g, "");
    const regeln = [...feuille.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((x) => [x[1].trim(), x[2].trim()]);
    // M9 (03.12, mini-lot kraftstoff) : une SECONDE règle, et une seule — le min-width:0 de la Kontrolle « Stellvertretend »,
    // bornée à sa section (sorti du JSX, banc agenten-responsive-planung (b) ; kraftstoff-rouges-1203.test.js).
    const K = '[data-anker="kraftstoff.beleg-stellvertretend-kontrolle"]';
    expect(regeln.map((x) => x[0])).toEqual([".modal input[type=file].kf-datei-wahl",   // 0,3,1, bornée à la .modal et au champ
      [`${K} .sec-b>div>label.lbl`, `${K} .kf-item[data-zeile]`, `${K} .kf-item-z`, `${K} .hint[data-teil="datei"]`, `${K} details[data-teil="pruefdetails"]`].join(",\n"),
      ".modal input[type=file].kf-datei-wahl::file-selector-button"]);   // 25.12. (A4) : le bouton du champ, à la mesure de la maison ; même portée
    expect(regeln[1][1]).toBe("min-width:0");
    expect(regeln[0][1]).toMatch(/(^|;)max-width:100%(;|$)/);
    expect(feuille).not.toMatch(/!important/);
    expect(lies("src/styles.js")).not.toMatch(/kf-datei-wahl/);
    const zeilen = lies("src/modules/kraftstoff/components/BelegStellvertretend.jsx").split("\n");
    expect(zeilen[7]).toMatch(/^import \{ tt \} from "\.\.\/\.\.\/\.\.\/i18n\.js";\s+import "\.\/belegKommentar\.css"; import "\.\/belegDatei\.css";\s+\/\/ /);
    const mitKlasse = zeilen.filter((z) => z.includes("kf-datei-wahl"));
    expect(mitKlasse).toHaveLength(1);
    expect(mitKlasse[0]).toMatch(/<input type="file" className="kf-datei-wahl" [^>]*data-feld="datei" \/>/);
    expect(lies("src/__tests__/design.klassen-existieren.test.js")).toContain('  + lesen("src/lib/komm12-ma-premium.css") + lesen("src/modules/kraftstoff/components/belegDatei.css")\n');
  });
});
