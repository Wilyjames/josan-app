// ============================================================
//  M9 (29.11.2026) — LE MESSAGE D'ERREUR `.hint.rot` RESTE UNE ERREUR DANS TROIS CARTES DE LA REFONTE, dans Chromium
//  (feuille de la maison entière : styles.js, qui porte la refonte — verwaltung.js, personal.js, hintFehlerVerwaltung.js — ;
//  police Inter de public/fonts (woff2 servis par une route, témoin qu'elle est appliquée) ; montage commun de la
//  coordination : .app-bg > .shell > aside.side.no-print + main.main > .content > le VRAI conteneur de la racine).
//  Hier :
//   • System-Health : verwaltung.js:162 (`fieldset.diagnose .sec-b .hint:not(.orange)`, 0,4,1, note pointillée) rendait
//     DiagnoseView.jsx:1131 « ⚠ … » (diagnose.werksreset.nicht-gelesen) en gris pointillé, clair et sombre ;
//   • Mein Konto : verwaltung.js:174 (`.rf-verwaltung-konto .sec-b .hint`, 0,3,0) ôtait à App.jsx:18005 {kNameHinweis}
//     (konto.name-leer) son fond et sa couleur ;
//   • Medizinisch : le Verbandbuch (Verbandbuch.jsx:38) écrivait `hint err`, une classe sans règle (note neutre), et
//     personal.js:24/:130 (0,4,0) auraient de toute façon écrasé `.hint.rot` sous .rf-personal-med .sec-b.
//  Exclu : .co-finanzen (controlling.js:52) — l'écran Finanzen affiche du Lohn (règle PAIE) ; la garde le vérifie.
//  Le banc ROUGIT si, pour CHAQUE conteneur, en clair et en sombre, au pouce 390 et au bureau 1280 :
//   ① l'erreur (balisage EXACT d'App.jsx / DiagnoseView.jsx, ou le VRAI Verbandbuch rendu après un refus de lecture)
//      n'a pas la couleur, le fond, les quatre bordures (barre gauche 3px, border-top sans pointillé) et la graisse
//      d'une `.hint.rot` HORS racine, dans le même document ; ce témoin porte les valeurs de styles.js:5321-5322 ;
//   ② une `.hint` de note voisine (même .sec-b) n'a plus le rendu de note de la refonte (fond, couleur, cadre) ;
//   ③ garde statique : les lignes citées portent toujours ce balisage ; la feuille est branchée en fin de REFONTE_CSS (avant le seul bloc tactile),
//      reprend les déclarations de styles.js, et chaque sélecteur bat STRICTEMENT la règle qui écrase (clair et sombre).
//  BANC_BILDER=<dossier> : une capture du conteneur par contexte. BANC_MESS=<fichier> : les mesures, une ligne par contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css, C } from "../../../styles.js";
import { REFONTE_CSS } from "../index.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const zeile = (rel, n) => lies(rel).split("\n")[n - 1] || "";
/** La SEULE ligne qui porte `marke` : { n (1-basé), text } — une citation ancrée sur une marque, pas sur un numéro. */
const zeileMit = (rel, marke) => {
  const z = lies(rel).split("\n"); const t = z.map((x, i) => (x.includes(marke) ? i : -1)).filter((i) => i >= 0);
  if (t.length !== 1) throw new Error(`${rel} : « ${marke} » ${t.length} fois (attendu : 1)`);
  return { n: t[0] + 1, text: z[t[0]] };
};
const BILDER = process.env.BANC_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43 : la police de l'application
const SCHRIFT_HOST = "http://banc-schrift.invalid";
const INTER = lies("public/fonts/inter.css").replace(/url\('\/fonts\//g, `url('${SCHRIFT_HOST}/fonts/`);

// Le balisage EXACT des lignes citées (la garde ③ vérifie que le source le porte toujours) ; textes inventés.
// System-Health : DiagnoseView.jsx (ancré sur les marques, 10.12 : l. 1100) fieldset.diagnose, son style en ligne, section.sec (dg.master-schalter), .sec-b,
// .drow > … .hint.rot (diagnose.werksreset.nicht-gelesen). La note voisine : une .hint dans la même .sec-b.
const DIAGNOSE = `<fieldset class="diagnose" style="border:0;padding:0;margin:0;min-width:0"><section class="sec" data-anker="dg.master-schalter">
  <div class="sec-h"><span class="sec-n">🎛</span><span class="sec-t">MASTER-SCHALTER</span></div>
  <div class="sec-b"><div class="drow"><span class="b w150">🏭 Werksreset</span><span class="grow fns">Werksreset: Probe.</span>
    <button class="btn-mini red">Werksreset ausführen</button><div class="hint rot" role="alert" data-anker="diagnose.werksreset.nicht-gelesen" data-m="fehler">⚠ Probe nicht gelesen</div></div>
    <div class="hint" data-m="note">Hinweis</div></div></section></fieldset>`;
// Mein Konto : App.jsx:17975 (racine), :17984 (Sec « Mein Zugang » ; section.sec > .sec-h + .sec-sub + .sec-b, App.jsx:882-885),
// :18005 (.rowbtns > span.hint.rot), :18008 (la note voisine .hint « mehrere Profile »).
const KONTO = `<div class="konto-schirm rf-verwaltung-konto" data-anker="konto.schirm"><section class="sec">
  <div class="sec-h"><span class="sec-n">🔑</span><span class="sec-t">Mein Zugang</span></div><div class="sec-sub">Deine Infos.</div>
  <div class="sec-b"><div class="rf-verwaltung-konto-ident" style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start">
    <div style="flex:1 1 260px;display:flex;flex-direction:column;gap:10px;min-width:220px">
      <div class="rowbtns" style="margin-top:2px"><button class="btn-prim" style="width:auto">Speichern</button><span class="hint rot" role="alert" data-anker="konto.name-leer" data-m="fehler">Bitte einen Namen eintragen.</span>
        <button class="btn-ghost" style="width:auto">🔑 Passwort ändern</button></div>
      <div class="hint" style="margin-top:2px" data-m="note">Dein Konto hat mehrere Profile: Probe.</div></div></div></div></section></div>`;
// Medizinisch : VerwaltungBereich.jsx:3104 (racine) ; le VRAI Verbandbuch y est rendu (section.sec > .sec-b, sa note
// « Vertraulich » et son erreur l.38 après un refus de lecture).
const MED = `<div class="jt-tor rf-personal-root rf-personal-med" data-anker="medizinisch" id="wurzel-vb"></div>`;

const CONTENEURS = [
  { name: "diagnose", html: DIAGNOSE, racine: "fieldset.diagnose" },
  { name: "konto", html: KONTO, racine: ".rf-verwaltung-konto" },
  { name: "personal-med", html: MED, racine: ".rf-personal-med", echt: true },
];
const KONTEXTE = [
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
  { name: "pouce-sombre", breite: 390, hoehe: 844, pouce: true, dunkel: true },
  { name: "bureau-sombre", breite: 1280, hoehe: 1000, pouce: false, dunkel: true },
];

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import Verbandbuch from "src/modules/arbeitsunfall/components/Verbandbuch.jsx";
import { _bancClientSetzen } from "src/modules/arbeitsunfall/repository.js";
window.__zeigen = () => {
  // le serveur refuse la lecture (pas 42501 : l'erreur s'affiche) — client du banc, aucune donnée
  _bancClientSetzen({ rpc: async () => ({ data: null, error: { message: "Verbandbuch nicht lesbar", code: "XX000" } }) });
  createRoot(document.getElementById("wurzel-vb")).render(h(Verbandbuch, {}));
};
`;

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  fs.mkdirSync(path.join(process.cwd(), "node_modules"), { recursive: true });   // un worktree peut n'en avoir aucun (les paquets se résolvent plus haut)
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hint-fehler-vw-"));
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

const rgb = (hex) => { const h = hex.replace("#", ""); return `rgb(${[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`; };

async function messen(r, k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (x) => x.abort());
  await ctx.route((u) => u.href.startsWith(SCHRIFT_HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2",
    body: fs.readFileSync(path.join(process.cwd(), "public/fonts", path.basename(new URL(x.request().url()).pathname))) }));
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  // le témoin HORS racine : une .hint.rot et une .hint dans .content, sans carte de la refonte
  const zeugen = `<div class="hors"><div class="hint rot" id="ref-rot">Zeuge</div><div class="hint" id="ref-note">Zeuge</div></div>`;
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\n${SCHRIFT}</style></head>`
    + `<body><div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content">${zeugen}${r.html}</div></main></div></div></body></html>`);
  await page.evaluate(async () => { await document.fonts.load("600 16px Inter"); await document.fonts.ready; });
  if (r.echt) {
    await page.addScriptTag({ content: skript });
    await page.evaluate(() => window.__zeigen());
    await page.locator('[data-anker="verbandbuch"] [role="alert"]').waitFor();
  }
  const m = await page.evaluate((sel) => {
    const lesen = (x) => { const cs = getComputedStyle(x);
      return { farbe: cs.color, fond: cs.backgroundColor, gras: cs.fontWeight, klasse: x.className,
        rand: ["Top", "Right", "Bottom", "Left"].map((s) => `${cs[`border${s}Width`]} ${cs[`border${s}Style`]}${cs[`border${s}Style`] === "none" ? "" : " " + cs[`border${s}Color`]}`) }; };
    const wurzel = document.querySelector(`.content ${sel}`);
    const im = [...wurzel.querySelectorAll(".sec-b .hint")];
    const probe = (fam) => { const sp = document.createElement("span"); sp.textContent = "Verbandbuch nicht lesbar"; sp.style.cssText = `font:600 16px ${fam};position:absolute;white-space:nowrap`; document.body.append(sp); const w = sp.getBoundingClientRect().width; sp.remove(); return w; };
    const fehlerEl = wurzel.querySelector('[role="alert"]');
    return {
      pfad: (() => { const p = []; for (let x = fehlerEl; x && x !== document.body; x = x.parentElement) p.unshift(x.tagName.toLowerCase() + (x.className ? "." + String(x.className).trim().split(/\s+/).join(".") : "")); return p.join(" > "); })(),
      inter: { geladen: [...document.fonts].some((f) => f.family.replace(/['"]/g, "") === "Inter" && f.status === "loaded"), check: document.fonts.check("600 16px Inter"),
        familie: getComputedStyle(fehlerEl).fontFamily, breiteInter: probe("Inter, monospace"), breiteRepli: probe("monospace") },
      ref: lesen(document.getElementById("ref-rot")), refNote: lesen(document.getElementById("ref-note")),
      rot: [fehlerEl].map((x) => ({ wo: x.dataset.anker || x.textContent.slice(0, 24), ...lesen(x) })),
      noten: im.filter((x) => x !== fehlerEl && !x.matches(".rot,.orange,.err")).map((x) => ({ wo: x.textContent.slice(0, 24), ...lesen(x) })),
    };
  }, r.racine);
  if (process.env.BANC_MESS) fs.appendFileSync(process.env.BANC_MESS, `${r.name} ${k.name} ${k.breite} ${JSON.stringify({ rot: m.rot, note: m.noten[0], ref: m.ref })}\n`);
  if (BILDER) {
    fs.mkdirSync(BILDER, { recursive: true });
    await page.locator(".content").screenshot({ path: path.join(BILDER, `${r.name}-${k.name}-${k.breite}.png`) });
  }
  await ctx.close();
  return { ...m, fehler };
}

const MESSUNGEN = new Map();
const gemessen = (r, k) => { const s = `${r.name}|${k.name}`; if (!MESSUNGEN.has(s)) MESSUNGEN.set(s, messen(r, k)); return MESSUNGEN.get(s); };

// le rendu de note de la refonte, par racine (la règle qui écrasait l'erreur, lue dans sa feuille)
const NOTE = {
  diagnose: { fond: "rgba(0, 0, 0, 0)", rahmen: /^1px dashed / },   // verwaltung.js:162
  konto: { fondNichtRot: true, rahmen: /^0px none$/ },               // verwaltung.js:174 (fond papier --rf-vw-hell, pas de cadre)
  "personal-med": { fond: "rgba(0, 0, 0, 0)", rahmen: /^1px dashed / }, // personal.js:130
};

describe("①② .hint.rot = l'erreur de styles.js dans System-Health, Mein Konto, Medizinisch ; la note voisine reste la note", () => {
  for (const r of CONTENEURS) {
    for (const k of KONTEXTE) {
      const wo = `.shell … ${r.racine} ${k.name} ${k.breite}`;
      it(`① ${wo} : l'erreur porte couleur, fond, bordures et graisse du témoin`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(r, k);
        expect(m.fehler).toEqual([]);
        expect(m.pfad, "le montage commun et le chemin de la racine").toMatch(/^div\.app-bg > div\.shell > main\.main > div\.content > /);
        expect(m.pfad).toMatch({ diagnose: /fieldset\.diagnose > section\.sec > div\.sec-b > div\.drow > div\.hint\.rot$/,
          konto: /div\.konto-schirm\.rf-verwaltung-konto > section\.sec > div\.sec-b > .* > div\.rowbtns > span\.hint\.rot$/,
          "personal-med": /div\.jt-tor\.rf-personal-root\.rf-personal-med > section\.sec > div\.sec-b > div\.hint\.rot$/ }[r.name]);
        // témoin Inter
        expect(m.inter.geladen && m.inter.check, "Inter chargée depuis public/fonts").toBe(true);
        expect(m.inter.familie, "l'erreur hérite de var(--jf)").toMatch(/^"?'?Inter/);
        expect(Math.abs(m.inter.breiteInter - m.inter.breiteRepli), "Inter rendue (largeur différente du repli)").toBeGreaterThan(5);
        // le témoin hors racine porte la règle de styles.js:5321-5322
        expect(m.ref.farbe, "témoin : couleur").toBe(k.dunkel ? rgb("#E39A96") : rgb(C.red));
        expect(m.ref.fond, "témoin : fond").toBe(k.dunkel ? rgb("#2E1616") : rgb(C.redSoft));
        expect(m.ref.rand, "témoin : seule la barre gauche").toEqual(["0px none", "0px none", "0px none", `3px solid ${k.dunkel ? rgb("#E39A96") : rgb(C.red)}`]);
        expect(m.rot.length).toBe(1);
        for (const x of m.rot) {
          const w = `${wo} [${x.wo}]`;
          expect(x.klasse, `${w} : classe`).toMatch(/\bhint\b.*\brot\b/);
          expect(x.farbe, `${w} : couleur`).toBe(m.ref.farbe);
          expect(x.fond, `${w} : fond`).toBe(m.ref.fond);
          expect(x.rand[0], `${w} : border-top sans pointillé`).not.toMatch(/dashed/);
          expect(x.rand, `${w} : bordures (barre gauche 3px)`).toEqual(m.ref.rand);
          expect(x.gras, `${w} : graisse`).toBe(m.ref.gras);
        }
      }, 90000);
      it(`② ${wo} : la .hint voisine garde le rendu de note de la refonte`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(r, k);
        const n = NOTE[r.name];
        expect(m.noten.length, "une note voisine dans la même .sec-b").toBeGreaterThan(0);
        for (const x of m.noten) {
          for (const seite of x.rand) expect(seite, `${wo} [${x.wo}] : cadre de note`).toMatch(k.pouce ? /^0px / : n.rahmen);   // 25.12.2026, ordre du Chef : au téléphone une note est un texte calme, sans cadre ni fond (telefonBuero1225.js)
          if (n.fond) expect(x.fond, `${wo} [${x.wo}] : fond de note`).toBe(n.fond);
          if (n.fondNichtRot) { expect(x.fond).not.toBe(m.ref.fond); if (!k.pouce) expect(x.fond).not.toBe("rgba(0, 0, 0, 0)"); }
          expect(x.farbe, `${wo} [${x.wo}] : couleur de note (pas l'erreur)`).not.toBe(m.ref.farbe);
        }
      }, 90000);
    }
  }
});

// la spécificité (a,b,c) d'un sélecteur simple (:not(.x) compte .x ; ni :is ni :where)
const spez = (sel) => {
  const s = sel.replace(/::?[a-z-]+(\([^)]*\))?/g, (p) => (p.startsWith("::") ? " " : ".x"));
  return [(s.match(/#[\w-]+/g) || []).length, (s.match(/\.[\w-]+|\[[^\]]+\]/g) || []).length, (s.replace(/\[[^\]]+\]/g, "").match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length];
};
const groesser = (a, b) => a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
const regeln = (feuille) => [...feuille.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((x) => ({ sel: x[1].split(",").map((s) => s.trim()), dekl: x[2].trim() }));

describe("③ garde statique", () => {
  it("les lignes citées portent toujours le balisage reproduit", () => {
    // 10.12 (rot-d) — DiagnoseView a bougé (9ad1e3aad1 fix-gros2 : l. 1083 → 1099, puis a84f48f628 : → 1100) :
    // les citations s'ancrent sur leurs marques (le fieldset, l'ancre de section, l'ancre de l'erreur), plus sur un numéro.
    // 9ad1e3aad1 (doku:fix_gros2_1208) : `disabled={fix ? false : !!props.nurLesen}` — AUS = l'attribut d'hier ; la scène
    // reproduit le cas non grisé (aucun attribut disabled rendu), le même dans les deux états.
    const DV = "src/modules/diagnose/components/DiagnoseView.jsx";
    const fs0 = zeileMit(DV, '<fieldset className="diagnose" disabled={');
    expect(fs0.text).toMatch(/<fieldset className="diagnose" disabled=\{(?:fix \? false : )?!!props\.nurLesen\} style=\{\{ border: 0, padding: 0, margin: 0, minWidth: 0 \}\}>/);
    const sec = zeileMit(DV, '<section className="sec" data-anker="dg.master-schalter">');
    expect(sec.n - fs0.n, "la section suit le fieldset de près (premier enfant de section)").toBeLessThan(8);
    expect(zeile(DV, sec.n + 3).trim()).toBe('<div className="sec-b">');
    const err = zeileMit(DV, 'data-anker="diagnose.werksreset.nicht-gelesen"');
    expect(err.text).toContain('<div className="hint rot" role="alert" data-anker="diagnose.werksreset.nicht-gelesen">⚠ {h3Hinweis.text}</div>');
    expect(err.n).toBeGreaterThan(sec.n);
    expect(zeile("src/legacy/App.jsx", 882)).toMatch(/^function Sec\(\{.*<section className=\{"sec"/);
    expect(zeile("src/legacy/App.jsx", 885)).toContain('<div className="sec-b">{children}</div></section>');
    expect(zeile("src/legacy/App.jsx", 17975)).toContain('<div className="konto-schirm rf-verwaltung-konto" data-anker="konto.schirm">');
    expect(zeile("src/legacy/App.jsx", 17984)).toContain('<Sec n={DROLE_IC[drole]||"🔑"} t={tt("Mein Zugang")}');
    expect(zeile("src/legacy/App.jsx", 18005)).toContain('<span className="hint rot" role="alert" data-anker="konto.name-leer">{tt(kNameHinweis)}</span>');
    expect(zeile("src/legacy/App.jsx", 18004)).toContain('<div className="rowbtns" style={{marginTop:2}}>');
    expect(zeile("src/legacy/App.jsx", 18008)).toContain('{mehrDispo&&<div className="hint" style={{marginTop:2}}>');
    expect(zeile("src/modules/verwaltung/components/VerwaltungBereich.jsx", 3104)).toMatch(/<div className="jt-tor rf-personal-root rf-personal-med" data-anker="medizinisch"><MedizinischTab [^>]*\/>\{t01SchalterAn\(ARBEITSUNFALL_SCHALTER\) && <Verbandbuch /);
    expect(zeile("src/modules/arbeitsunfall/components/Verbandbuch.jsx", 38), "Verbandbuch.jsx:38 : l'erreur porte `hint rot`").toMatch(/\{fehler \? <div className="hint rot" role="alert">\{tt\(fehler\)\}<\/div>/);
    expect(lies("src/modules/arbeitsunfall/components/Verbandbuch.jsx")).not.toMatch(/className="hint err"/);
  });

  it("hintFehlerVerwaltung.js : branchée en fin de REFONTE_CSS, déclarations de styles.js:5321-5322, plus forte que chaque règle fautive", async () => {
    const rel = "src/styles/refonte/hintFehlerVerwaltung.js";
    expect(fs.existsSync(path.join(process.cwd(), rel)), `${rel} existe`).toBe(true);
    const { REFONTE_HINT_FEHLER_VERWALTUNG_CSS: F } = await import("../hintFehlerVerwaltung.js");
    const R = regeln(F);
    const quelleHell = css.match(/(?:^|[}\n])\.hint\.rot\{([^}]*)\}/)[1];
    const quelleDunkel = css.match(/\[data-theme=dark\] \.hint\.rot\{([^}]*)\}/)[1];
    expect(quelleHell).toBe(`background:${C.redSoft};color:${C.red};border-left:3px solid ${C.red};font-weight:600`);
    // chaque sélecteur finit par .hint.rot ; les notes (.hint seule, .orange) ne sont pas visées ; ni Finanzen ni pilotage (PAIE)
    for (const x of R) for (const s of x.sel) expect(s).toMatch(/ \.hint\.rot$/);
    expect(F).not.toMatch(/co-finanzen|data-rf-pilotage|WirtschaftCockpit|\.orange|lohn/i);
    // les règles fautives, lues dans leurs feuilles, et la spécificité calculée
    const { REFONTE_VERWALTUNG_CSS: V } = await import("../verwaltung.js");
    const { REFONTE_PERSONAL_CSS: P } = await import("../personal.js");
    const finde = (feuille, sel) => regeln(feuille).find((x) => x.sel.includes(sel));
    const FAUTIVES = [
      { racine: "fieldset.diagnose", regel: finde(V, "fieldset.diagnose .sec-b .hint:not(.orange)"), spez: [0, 4, 1], rahmen: true },
      { racine: ".rf-verwaltung-konto", regel: finde(V, ".rf-verwaltung-konto .sec-b .hint"), spez: [0, 3, 0], rahmen: false },
      { racine: ".rf-personal-med", regel: finde(P, ".rf-personal-root .sec-b>.hint:not(.orange)"), spez: [0, 4, 0], rahmen: true },
      { racine: ".rf-personal-med", regel: finde(P, ".rf-personal-med .sec-b>.hint:not(.orange)"), spez: [0, 4, 0], rahmen: true },
    ];
    for (const f of FAUTIVES) {
      expect(f.regel, `${f.racine} : la règle fautive existe toujours`).toBeTruthy();
      const fsel = f.regel.sel.find((s) => /\.hint/.test(s) && (s.startsWith(f.racine) || s.startsWith(".rf-personal-root")));
      expect(spez(fsel), `${fsel}`).toEqual(f.spez);
      const hell = R.find((x) => !x.sel[0].startsWith("[data-theme=dark]") && x.sel.some((s) => s.includes(f.racine)));
      const dunkel = R.find((x) => x.sel[0].startsWith("[data-theme=dark]"));
      const hs = hell.sel.find((s) => s.includes(f.racine));
      const ds = dunkel.sel.find((s) => s.includes(f.racine));
      expect(ds).toBe(`[data-theme=dark] ${hs}`);
      expect(groesser(spez(hs), f.spez), `clair ${hs} ${spez(hs)} > ${fsel} ${f.spez}`).toBe(true);
      expect(groesser(spez(ds), f.spez) && groesser(spez(ds), spez(hs)), `sombre ${ds} ${spez(ds)}`).toBe(true);
      expect(hell.dekl, `${f.racine} : ${f.rahmen ? "border:0 (le cadre de la note) puis " : ""}les déclarations de styles.js:5321`).toBe(f.rahmen ? `border:0;${quelleHell}` : quelleHell);
      expect(dunkel.dekl, "sombre : les déclarations de styles.js:5322").toBe(quelleDunkel);
    }
    // branchée EN FIN : après verwaltung.js et personal.js dans REFONTE_CSS
    const stelle = (sel) => REFONTE_CSS.search(new RegExp(`(^|[,}\\n])${sel.replace(/[.[\]=()>]/g, "\\$&")}[,{]`));
    for (const s of ["fieldset.diagnose .sec-b .hint:not(.orange)", ".rf-verwaltung-konto .sec-b .hint", ".rf-personal-med .sec-b>.hint:not(.orange)"]) {
      expect(stelle(s), `${s} dans REFONTE_CSS`).toBeGreaterThan(-1);
      for (const x of R) for (const t of x.sel) expect(stelle(t), `${t} après ${s}`).toBeGreaterThan(stelle(s));
    }
    // en fin de REFONTE_CSS, juste avant le bloc tactile, qui reste le dernier (css-mobile-b-tap, m2-403-tablet-ziel)
    expect(lies("src/styles/refonte/index.js")).toMatch(/REFONTE_TELEFON_KLEBEND_CSS \+ REFONTE_HINT_FEHLER_VERWALTUNG_CSS \+ REFONTE_TELEFON_ZIEL_CSS\)\);/);
    expect(lies("src/styles.js"), "styles.js ne connaît pas hintFehlerVerwaltung").not.toMatch(/hintFehlerVerwaltung|HINT_FEHLER_VERWALTUNG/);
  });

  it("exclusion PAIE : .co-finanzen (controlling.js:52) reste tel quel — l'écran Finanzen affiche du Lohn", () => {
    expect(zeile("src/legacy/App.jsx", 17267)).toContain('<div className="co-finanzen" data-anker="finanzen">');
    expect(zeile("src/legacy/App.jsx", 17502)).toMatch(/<Kpi l="Lohn"/);
    expect(zeile("src/styles/refonte/controlling.js", 52)).toContain('r(".hint", "background:var(--grund);border:1px solid var(--linie-weich);color:var(--tx-muted)")');
  });
});
