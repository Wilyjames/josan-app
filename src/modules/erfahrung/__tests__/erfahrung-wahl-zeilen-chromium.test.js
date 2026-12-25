// ============================================================
//  M9 (29.11.2026) — LES LISTES « Gilt für » ET « Quelle » DU FORMULAIRE « Lehre festhalten » (ErfahrungAbschnitt.jsx,
//  l.256 et l.271), dans Chromium. Même méthode que kraftstoff/__tests__/b1b5-wahl-zeilen-chromium.test.js.
//  La VRAIE carte (`ErfahrungKarte`, celle que `ErfahrungAbschnitt` branche) est assemblée (rolldown) et posée dans un vrai
//  Chromium, avec la feuille de la maison (`css` de styles.js : couche tactile bueroEcrans.js, tablette, refonte) et la
//  feuille du module (erfahrungWahl.css, que l'assembleur vide ; absente, elle compte pour vide).
//  MONTAGE COMMUN (coordination, 29.11) : `.app-bg > .shell > aside.side.no-print + main.main > .content` (legacy/App.jsx:5219,
//  5255, 5499, 5620 ; menu fermé : sans `.no-print`, l'aside couvre la page au pouce). La police de l'application, Inter, est
//  chargée depuis public/fonts/inter.css (woff2 en data: URL), avec `html,body{font-family:var(--jf)}` comme index.html:43,
//  et le banc attend `document.fonts.ready` ; un témoin prouve qu'Inter est chargée et appliquée. Puis la VRAIE chaîne de chacun
//  des QUATRE hôtes de la carte, relevée dans le code (chaque ancêtre entre `.content` et le wirt, chaque classe, à la ligne) :
//   · ln : `.content` > `div.ln-mgmt.rf-ln[data-anker=ln]` (LnManagementView.jsx:1148) > `section.sec.rf-ln-lnw-vorbereitung
//     [data-anker=ln.lnw-vorbereitung]` (le `<Sec n="LNW">` de LnManagementView.jsx:1266, peint par LnSec.jsx:25) > `div.sec-b`
//     (LnSec.jsx:29) > `section.lnw-tab[data-anker=lnw.schirm]` (LnwTab.jsx:400, monté à LnManagementView.jsx:1276)
//     > `div[data-anker=erfahrung.wirt]` (LnwTab.jsx:520) ;
//   · unterkunft : `.content` > `div.kf-lt.stk.uk-bereich.rf-log.rf-log-uk[data-uk-zentrale=ja]` (UnterkunftBereich.jsx:290)
//     > `div.uke[data-anker=unterkunft-entscheidung]` (UnterkunftEntscheidung.jsx:1310, monté à UnterkunftBereich.jsx:312)
//     > `div.uke-liste` (UnterkunftEntscheidung.jsx:1526) > `article.uke-fall.card` (UkeFall, :286, rendu à :1532)
//     > `details.uke-fall-mehr[open]` (:355, fermé à :972 ; « Fakten und Entscheidung », ouvert comme le doigt)
//     > `div[data-anker=erfahrung.wirt]` (:666). Le wirt n'est PAS dans `.uke-suche` (ouverte à :529, fermée à :623) ;
//   · material, onglet du module Material (carte `kompakt`, formulaire `eingebettet`) : `.content` > `div.mat-mod
//     [data-anker=material]` (MaterialView, legacy/App.jsx:15613, route App.jsx:5735) > `div.ln-mgmt.mat-verf
//     [data-anker=matverfolgung]` (MaterialVerfolgung.jsx:839, montée `eingebettet` à App.jsx:15758 : sans data-qr-zentrale)
//     > `section.sec` (MaterialVorschlaege.jsx:129, montée à MaterialVerfolgung.jsx:1133) > `div.sec-b` (:132)
//     > `div.kf-liste` (:134) > `div.kf-item.mat-vorschlag-card.mv-ruhig.<farbe>` (:139) > `div[data-anker=erfahrung.wirt]` (:198) ;
//   · material-qr, la route AUTONOME `matverfolgung` (App.jsx:5737, MatVerfolgungStandalone App.jsx:15395, qui rend
//     MaterialVerfolgung à App.jsx:15406, non `eingebettet`) : `.content` > `div.ln-mgmt.mat-verf[data-anker=matverfolgung]
//     [data-qr-zentrale=ja]` (MaterialVerfolgung.jsx:839), SANS `.mat-mod`, puis la même suite que material (:129 → :198).
//  La carte est rendue DANS le wirt (ErfahrungAbschnitt rend ErfahrungKarte sans enveloppe, ErfahrungAbschnitt.jsx:504),
//  et chaque test vérifie son chemin par un sélecteur complet (`>` de `.app-bg` au formulaire) et la classe EXACTE de chaque
//  ancêtre (remontée de parentElement du wirt à `.content`).
//  CONTEXTES : bureau 1280 (souris) ; pouce 300×700, 320, 390, 844×390 (isMobile, hasTouch, pointer:coarse) ; souris 390 ;
//  sombre (data-theme=dark) au pouce 390 et au bureau. Un TÉMOIN, une <label> à rond HORS des listes, reste en inline-flex au
//  pouce et à la souris 390 : la règle de la maison est intacte, seule la liste y échappe.
//  Dans chaque contexte, deux mesures : libellés tels quels, puis un LIBELLÉ LONG dans la dernière option de chaque liste.
//  Le banc ROUGIT si :
//   ① deux options partagent une ligne, si une option n'a pas la pleine largeur, ou si son display n'est pas `grid` ;
//   ② une ligne du texte n'est pas à droite de sa case, ou déborde ; si la case n'est pas au milieu du bloc de texte ;
//      si le libellé long ne passe pas à la ligne DANS sa colonne (à 390 et moins) ;
//   ③ une option fait moins de 44 px de haut ; la page défile en largeur ;
//   ④ garde statique : la règle bat les TROIS règles de la maison qui posent inline-flex (spécificité calculée), aucune
//      règle de la feuille ne sort de `label.kp-a-kopf.erf-wahl`, seules les deux listes portent la classe, pas de px en JSX.
//  BANC_BILDER=<dossier> : une capture du formulaire par hôte et contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { BUERO_ECRANS_CSS } from "../../../styles/bueroEcrans.js";
import { TABLET_CSS } from "../../../styles/tablet.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const lesenWennDa = (rel) => (fs.existsSync(path.join(process.cwd(), rel)) ? lies(rel) : "");
const FEUILLE_PFAD = "src/modules/erfahrung/components/erfahrungWahl.css";
const FEUILLE = lesenWennDa(FEUILLE_PFAD);
const BILDER = process.env.BANC_BILDER || "";
// Inter, telle que l'application la sert (public/fonts) : les url('/fonts/…woff2') de inter.css deviennent des data: URL
const INTER = lesenWennDa("public/fonts/inter.css").replace(/url\('\/fonts\/([\w.-]+\.woff2)'\)/g,
  (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(process.cwd(), "public/fonts", f)).toString("base64")})`);
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43 : la police de l'application (Inter)
const LANG = "Art der Baustelle oder Leistung: Gleiserneuerung mit nächtlicher Sperrpause und zweitem Sicherungsposten am Bahnübergang";

const KONTEXTE = [
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
  { name: "pouce", breite: 300, hoehe: 700, pouce: true },
  { name: "pouce", breite: 320, hoehe: 800, pouce: true },
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "pouce", breite: 844, hoehe: 390, pouce: true },
  { name: "souris", breite: 390, hoehe: 844, pouce: false },
  { name: "pouce-sombre", breite: 390, hoehe: 844, pouce: true, dunkel: true },
  { name: "bureau-sombre", breite: 1280, hoehe: 1000, pouce: false, dunkel: true },
];

// Le wirt : la carte y est rendue directement (ErfahrungAbschnitt.jsx:504-505, sans enveloppe), comme dans les écrans.
const WIRT = '<div data-anker="erfahrung.wirt"></div>';
// Le reste de MaterialVorschlaege, commun aux deux chemins Material (MaterialVorschlaege.jsx:129-139, 198)
const VORSCHLAEGE = `<section class="sec"><div class="sec-h"><span class="sec-n"></span><span class="sec-t">VORSCHLÄGE DES RADARS (1)</span></div>`
  + `<div class="sec-b"><div class="kf-liste" style="margin-top:10px"><div class="kf-item mat-vorschlag-card mv-ruhig blau">${WIRT}</div></div></div></section>`;
const HOSTS = {
  ln: { bereich: "ln", kompakt: false,
    rahmen: `<div class="ln-mgmt rf-ln" data-anker="ln">`                                           // LnManagementView.jsx:1148
      + `<section class="sec rf-ln-lnw-vorbereitung" data-anker="ln.lnw-vorbereitung">`               // LnManagementView.jsx:1266 → LnSec.jsx:25
      + `<div class="sec-h"><span class="sec-n"></span><span class="sec-t">Leistungsnachweis vorbereiten</span></div>`
      + `<div class="sec-b">`                                                                          // LnSec.jsx:29
      + `<section class="lnw-tab" aria-label="LNW-Vorbereitung" data-anker="lnw.schirm">${WIRT}</section>`   // LnwTab.jsx:400, wirt :520
      + `</div></section></div>`,
    // [classe exacte, sélecteur] de chaque ancêtre, de `.content` (exclu) au wirt (exclu), du haut vers le bas
    kette: [["ln-mgmt rf-ln", 'div.ln-mgmt.rf-ln[data-anker="ln"]'],
      ["sec rf-ln-lnw-vorbereitung", 'section.sec.rf-ln-lnw-vorbereitung[data-anker="ln.lnw-vorbereitung"]'],
      ["sec-b", "div.sec-b"],
      ["lnw-tab", 'section.lnw-tab[data-anker="lnw.schirm"]']] },
  unterkunft: { bereich: "unterkunft", kompakt: false,
    rahmen: `<div class="kf-lt stk uk-bereich rf-log rf-log-uk" data-uk-zentrale="ja" data-uk-gruppe="entscheiden">`   // UnterkunftBereich.jsx:290
      + `<div class="uke" data-anker="unterkunft-entscheidung">`                                     // UnterkunftEntscheidung.jsx:1310
      + `<div class="uke-liste" data-anker="unterkunft-entscheidung.liste">`                          // :1526
      + `<article class="uke-fall card" data-anker="unterkunft-entscheidung.fall">`   // :286
      + `<details class="uke-fall-mehr" data-anker="unterkunft-entscheidung.fall.mehr" open>`        // :355 (fermé à :972)
      + `<summary class="uke-fall-mehr-auf">Fakten und Entscheidung</summary>${WIRT}`                 // wirt :666
      + `</details></article></div></div></div>`,
    kette: [["kf-lt stk uk-bereich rf-log rf-log-uk", 'div.kf-lt.stk.uk-bereich.rf-log.rf-log-uk[data-uk-zentrale="ja"]'],
      ["uke", 'div.uke[data-anker="unterkunft-entscheidung"]'],
      ["uke-liste", 'div.uke-liste[data-anker="unterkunft-entscheidung.liste"]'],
      ["uke-fall card", 'article.uke-fall.card[data-anker="unterkunft-entscheidung.fall"]'],
      ["uke-fall-mehr", 'details.uke-fall-mehr[open][data-anker="unterkunft-entscheidung.fall.mehr"]']] },
  material: { bereich: "material", kompakt: true,
    rahmen: `<div data-anker="material" class="mat-mod" data-mat-seg="verfolgung">`                  // App.jsx:15613
      + `<div data-anker="matverfolgung" class="ln-mgmt mat-verf" data-qr-gruppe="pruefen">`          // MaterialVerfolgung.jsx:839 (eingebettet, App.jsx:15758)
      + `${VORSCHLAEGE}</div></div>`,
    kette: [["mat-mod", 'div.mat-mod[data-anker="material"]'],
      ["ln-mgmt mat-verf", 'div.ln-mgmt.mat-verf[data-anker="matverfolgung"]:not([data-qr-zentrale])'],
      ["sec", "section.sec"], ["sec-b", "div.sec-b"], ["kf-liste", "div.kf-liste"],
      ["kf-item mat-vorschlag-card mv-ruhig blau", "div.kf-item.mat-vorschlag-card.mv-ruhig.blau"]] },
  "material-qr": { bereich: "material", kompakt: true,
    rahmen: `<div data-anker="matverfolgung" class="ln-mgmt mat-verf" data-qr-zentrale="ja" data-qr-gruppe="pruefen">`   // MaterialVerfolgung.jsx:839 (App.jsx:5737 → 15406)
      + `${VORSCHLAEGE}</div>`,
    kette: [["ln-mgmt mat-verf", 'div.ln-mgmt.mat-verf[data-anker="matverfolgung"][data-qr-zentrale="ja"]'],
      ["sec", "section.sec"], ["sec-b", "div.sec-b"], ["kf-liste", "div.kf-liste"],
      ["kf-item mat-vorschlag-card mv-ruhig blau", "div.kf-item.mat-vorschlag-card.mv-ruhig.blau"]] },
};
const MONTAGE = ".app-bg > .shell > aside.side.no-print + main.main > .content";   // le montage commun, lui aussi par des `>`
const WIRT_SEL = 'div[data-anker="erfahrung.wirt"]';
/** le sélecteur COMPLET d'un hôte : du montage commun au formulaire de la carte, par des `>` (aucun ancêtre en plus ni en moins) */
const pfad = (host) => [MONTAGE, ...HOSTS[host].kette.map(([, sel]) => sel), WIRT_SEL].join(" > ");

const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { ErfahrungKarte } from "src/modules/erfahrung/components/ErfahrungAbschnitt.jsx";
window.__zeigen = (bereich, kompakt) => {
  const w = document.querySelector('[data-anker="erfahrung.wirt"]');
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const erfahrung = {
    bereich, gelesen: true, statistik: null,
    kontext: { kunde: "Musterbahn", art: "Gleisbau", unterkunft: "Pension Muster" },
    lehren: { treffen: [], unklar: [], geschlossen: [] },
    quellenKandidaten: [
      { verlaufId: "v1", am: "2026-11-03T09:00:00.000Z", motivLabel: "Material fehlte", baustelle: "Musterstadt Nord", text: "Bake nachgeliefert" },
      { verlaufId: "v2", am: "2026-11-07T09:00:00.000Z", motivLabel: "Absprache", baustelle: "Musterstadt Süd" },
    ],
  };
  window.__root.render(createElement(ErfahrungKarte, { erfahrung, kompakt, darfSchreiben: true, onSchreiben: async () => ({}) }));
};
`;

// L'assembleur de b1b5-wahl-zeilen : les imports DYNAMIQUES restent hors du paquet (le rendu de la carte ne les appelle pas).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".erf-wahl-"));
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

async function seite(k, host) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const koerper = `<div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content">${HOSTS[host].rahmen}<label id="zeuge"><input type="radio" name="zeuge"> Zeuge</label></div></main></div></div>`;
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\n${SCHRIFT}\n${FEUILLE}</style></head><body>${koerper}</body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

/** Mesure les deux listes : chaque option (label), sa case, les lignes de son texte, et la boîte de contenu du parent. */
const MESSEN = () => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height }; };
  const zeuge = document.getElementById("zeuge");
  const liste = (anker) => {
    const labs = [...document.querySelectorAll(`[data-anker="erfahrung.wirt"] input[data-anker="${anker}"]`)].map((i) => i.closest("label"));
    const eltern = labs.length ? labs[0].parentElement : null;
    const st = eltern ? getComputedStyle(eltern) : null;
    const innen = eltern ? eltern.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight) : 0;
    return {
      anker, innen,
      wahl: labs.map((lab) => {
        const inp = lab.querySelector(":scope > input");
        const span = lab.querySelector(":scope > span");
        const rg = document.createRange();
        rg.selectNodeContents(span);
        const zeilen = [...rg.getClientRects()].filter((z) => z.width > 0).map((z) => ({ l: z.left, r: z.right, t: z.top, b: z.bottom }));
        return { text: lab.textContent.trim(), lab: r(lab), inp: r(inp), zeilen, anzeige: getComputedStyle(lab).display };
      }),
    };
  };
  return {
    doc: [document.documentElement.scrollWidth, window.innerWidth],
    grob: matchMedia("(pointer:coarse)").matches,
    zeuge: zeuge ? getComputedStyle(zeuge).display : null,
    // le témoin de la police : une face « Inter » de inter.css est chargée (data: URL), et le texte des listes est en Inter
    inter: [...document.fonts].some((f) => f.family.replace(/["']/g, "") === "Inter" && f.status === "loaded" && document.fonts.check("14px Inter")),
    schrift: (() => { const s = document.querySelector('[data-anker="erfahrung.wirt"] input[data-anker="erfahrung.festhalten-geltung"] + span'); return s ? getComputedStyle(s).fontFamily : null; })(),
    listen: [liste("erfahrung.festhalten-geltung"), liste("erfahrung.festhalten-quelle")],
  };
};

// Une page de Chromium qui CRASHE (mémoire de la machine, plusieurs bancs à la fois) n'est pas un verdict : on la rejoue,
// deux fois au plus, dans un contexte neuf. Aucune assertion ne passe par ici : seules les erreurs du navigateur.
const ABSTURZ = /crashed|Timeout \d+ms exceeded|Target page, context or browser has been closed/;
async function mitSeite(host, k, was) {
  for (let versuch = 1; ; versuch++) {
    try { return await einmal(host, k, was); }
    catch (e) { if (versuch >= 3 || !ABSTURZ.test(String(e && e.message))) throw e; }
  }
}
const messen = (host, k) => mitSeite(host, k, messenAuf);

async function einmal(host, k, was) {
  const page = await seite(k, host);
  try { return await was(page, host, k); }
  finally { await page.context().close().catch(() => {}); }
}

/** Le chemin RÉEL : le sélecteur complet de l'hôte trouve le wirt (et lui seul), qui porte le formulaire ; et la classe
 *  exacte de chaque ancêtre, remontée de parentElement du wirt jusqu'à `main.main > .content` (exclu). */
const KETTE_LESEN = (sel) => {
  const wirte = [...document.querySelectorAll('[data-anker="erfahrung.wirt"]')];
  const treffer = [...document.querySelectorAll(sel)];
  const ahnen = [];
  for (let e = wirte[0] && wirte[0].parentElement; e && !e.matches("main.main > .content"); e = e.parentElement) ahnen.unshift([e.tagName.toLowerCase(), e.getAttribute("class") || ""]);
  return { wirte: wirte.length, treffer: treffer.length, derselbe: treffer[0] === wirte[0],
    form: document.querySelectorAll(sel + ' [data-anker="erfahrung.festhalten"]').length,
    karteDirekt: !!(wirte[0] && wirte[0].children.length === 1), ahnen };
};
function kettePruefen(kette, host) {
  expect(kette.wirte, `${host} : un seul wirt`).toBe(1);
  expect(kette.treffer, `${host} : le sélecteur complet ${pfad(host)} trouve le wirt`).toBe(1);
  expect(kette.derselbe, `${host} : c'est bien le wirt de la carte`).toBe(true);
  expect(kette.form, `${host} : le formulaire « Lehre festhalten » est sous ce chemin`).toBe(1);
  expect(kette.karteDirekt, `${host} : la carte est l'enfant unique du wirt (ErfahrungAbschnitt.jsx:504)`).toBe(true);
  expect(kette.ahnen, `${host} : chaque ancêtre entre .content et le wirt, avec sa classe exacte`)
    .toEqual(HOSTS[host].kette.map(([klasse, sel]) => [sel.match(/^[a-z]+/)[0], klasse]));
}

async function zeigen(page, host) {
  await page.evaluate(([b, kp]) => window.__zeigen(b, kp), [HOSTS[host].bereich, HOSTS[host].kompakt]);
  await page.locator('[data-anker="erfahrung.wirt"] [data-anker="erfahrung.festhalten"]').waitFor({ state: "attached" });
  // le formulaire est replié (details) : on l'ouvre, comme le doigt
  await page.evaluate(() => { for (const d of document.querySelectorAll('[data-anker="erfahrung.wirt"] details')) d.open = true; });
  await page.evaluate(() => document.fonts.ready);
}

async function messenAuf(page, host, k) {
  await zeigen(page, host);
  const kette = await page.evaluate(KETTE_LESEN, pfad(host));
  const kurz = await page.evaluate(MESSEN);
  const tag = `${host}-${k.name}-${k.breite}x${k.hoehe}`;
  const form = page.locator('[data-anker="erfahrung.wirt"] [data-anker="erfahrung.festhalten"]');
  if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await form.screenshot({ path: path.join(BILDER, `${tag}.png`) }); }
  // le libellé long, dans la DERNIÈRE option de chaque liste (React ne re-rend pas : aucun état ne change)
  await page.evaluate((lang) => {
    for (const a of ["erfahrung.festhalten-geltung", "erfahrung.festhalten-quelle"]) {
      const labs = [...document.querySelectorAll(`[data-anker="erfahrung.wirt"] input[data-anker="${a}"]`)].map((i) => i.closest("label"));
      labs[labs.length - 1].querySelector(":scope > span").textContent = lang;
    }
  }, LANG);
  const lang = await page.evaluate(MESSEN);
  if (BILDER) await form.screenshot({ path: path.join(BILDER, `${tag}-lang.png`) });
  return { kette, kurz, lang, fehler: page.fehler.slice() };
}

// ⑤ LE FOCUS AU CLAVIER : Tab depuis le haut de la page jusqu'à la PREMIÈRE case de chaque liste. La case reçoit le focus
// (:focus-visible), son anneau se voit (outline non nul, ou box-shadow), et la ligne ne bouge pas : la boîte de la <label>
// (rapportée au formulaire, pour ignorer un défilement) et celle de la case (rapportée à sa label) sont identiques avant et
// après le focus.
const ZEILE_LESEN = (anker) => {
  const inp = document.querySelector(`[data-anker="erfahrung.wirt"] input[data-anker="${anker}"]`);
  const lab = inp.closest("label"), form = document.querySelector('[data-anker="erfahrung.wirt"] [data-anker="erfahrung.festhalten"]');
  const r = (e, bez) => { const b = e.getBoundingClientRect(), o = bez.getBoundingClientRect(); return [b.left - o.left, b.top - o.top, b.width, b.height].map((x) => Math.round(x * 100) / 100); };
  const st = getComputedStyle(inp);
  return { lab: r(lab, form), inp: r(inp, lab), aktiv: document.activeElement === inp, sichtbar: inp.matches(":focus-visible"),
    outline: [st.outlineStyle, st.outlineWidth], schatten: st.boxShadow };
};
async function fokusAuf(page, host) {
  await zeigen(page, host);
  const kette = await page.evaluate(KETTE_LESEN, pfad(host));
  const aus = {};
  await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
  for (const anker of ["erfahrung.festhalten-geltung", "erfahrung.festhalten-quelle"]) {
    const vor = await page.evaluate(ZEILE_LESEN, anker);
    let nach = vor, tabs = 0;
    while (!nach.aktiv && tabs < 200) {
      await page.keyboard.press("Tab"); tabs++;
      nach = await page.evaluate(ZEILE_LESEN, anker);
    }
    aus[anker] = { vor, nach, tabs };
  }
  return { kette, aus, fehler: page.fehler.slice() };
}

function pruefen(m, k, host, mitLang) {
  const wo = `${host}, ${k.name} ${k.breite}×${k.hoehe}${mitLang ? ", libellé long" : ""}`;
  expect(m.doc[0], `${wo} : pas de défilement horizontal`).toBeLessThanOrEqual(m.doc[1]);
  expect(m.listen.map((l) => l.wahl.length), `${wo} : 3 options « Gilt für », 2 « Quelle »`).toEqual([3, 2]);
  for (const liste of m.listen) {
    liste.wahl.forEach((w, i) => {
      const wer = `${wo} · ${liste.anker} « ${w.text.slice(0, 30)} »`;
      expect(w.anzeige, `${wer} : display`).toBe("grid");
      // ① une ligne à elle : toute la largeur du parent, et elle commence sous la précédente
      expect(w.lab.w, `${wer} : pleine largeur (${w.lab.w.toFixed(1)} < ${liste.innen.toFixed(1)})`).toBeGreaterThanOrEqual(liste.innen - 1);
      if (i > 0) expect(w.lab.t, `${wer} partage une ligne avec la précédente`).toBeGreaterThanOrEqual(liste.wahl[i - 1].lab.b - 0.5);
      // ③ la loi du pouce
      expect(w.lab.h, `${wer} : 44 px au moins`).toBeGreaterThanOrEqual(44 - 0.5);
      // ② le texte à droite de sa case, dans sa colonne, sans déborder
      expect(w.zeilen.length, `${wer} : du texte`).toBeGreaterThan(0);
      for (const z of w.zeilen) {
        expect(z.l, `${wer} : une ligne du texte passe sous la case (gauche ${z.l.toFixed(1)} < ${w.inp.r.toFixed(1)})`).toBeGreaterThanOrEqual(w.inp.r);
        expect(z.r, `${wer} : le texte déborde de sa ligne`).toBeLessThanOrEqual(w.lab.r + 0.5);
      }
      // une ligne : le texte est à la hauteur de la case ; plusieurs : le milieu de la case tombe DANS le bloc de texte
      const oben = Math.min(...w.zeilen.map((z) => z.t)), unten = Math.max(...w.zeilen.map((z) => z.b)), mitte = (w.inp.t + w.inp.b) / 2;
      if (new Set(w.zeilen.map((z) => Math.round(z.t))).size === 1) expect(oben < w.inp.b && unten > w.inp.t, `${wer} : le texte est à la hauteur de la case`).toBe(true);
      else expect(mitte > oben && mitte < unten, `${wer} : la case est au milieu de son bloc de texte (milieu ${mitte.toFixed(1)} hors de ${oben.toFixed(1)}–${unten.toFixed(1)})`).toBe(true);
    });
    if (mitLang && k.breite <= 390) {
      const w = liste.wahl[liste.wahl.length - 1];
      expect(new Set(w.zeilen.map((z) => Math.round(z.t))).size, `${wo} ${liste.anker} : le libellé long passe à la ligne (le banc mesure bien le cas)`).toBeGreaterThan(1);
    }
  }
}

describe("①②③ une option par ligne, le texte à côté de sa case, 44 px — quatre hôtes, bureau, pouce, souris, sombre", () => {
  for (const host of Object.keys(HOSTS)) {
    for (const k of KONTEXTE) {
      it(`${host}, ${k.name} ${k.breite}×${k.hoehe}`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await messen(host, k);
        expect(m.fehler).toEqual([]);
        kettePruefen(m.kette, host);
        expect(m.kurz.grob, `${k.name} : pointer:coarse`).toBe(k.pouce);
        expect(m.kurz.inter, "témoin : la police Inter (public/fonts/inter.css) est chargée").toBe(true);
        expect(m.kurz.schrift, "témoin : le texte des listes est en Inter (var(--jf))").toMatch(/^"?Inter"?,/);
        // le témoin : une <label> à rond hors des listes garde l'inline-flex de la maison (pouce : bueroEcrans.js:57 ;
        // souris 390 : styles.js ≤ 820 px) — la règle globale est intacte
        if (k.pouce || k.breite <= 820) expect(m.kurz.zeuge, "témoin : la règle de la maison pose toujours inline-flex hors des listes").toBe("inline-flex");
        pruefen(m.kurz, k, host, false);
        pruefen(m.lang, k, host, true);
      }, 200000);
    }
  }
});

const FOKUS_KONTEXTE = [KONTEXTE[0], KONTEXTE[1], KONTEXTE.find((k) => k.name === "souris")];   // bureau 1280, pouce 300×700, souris 390
describe("⑤ focus au clavier : la case reçoit le focus par Tab, l'anneau se voit, la ligne ne bouge pas — quatre hôtes", () => {
  for (const host of Object.keys(HOSTS)) {
    for (const k of FOKUS_KONTEXTE) {
      it(`${host}, ${k.name} ${k.breite}×${k.hoehe} : focus`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await mitSeite(host, k, fokusAuf);
        expect(m.fehler).toEqual([]);
        kettePruefen(m.kette, host);
        for (const [anker, { vor, nach, tabs }] of Object.entries(m.aus)) {
          const wo = `${host}, ${k.name} ${k.breite}×${k.hoehe} · ${anker}`;
          expect(vor.aktiv, `${wo} : la case n'a pas le focus avant Tab`).toBe(false);
          expect(nach.aktiv, `${wo} : la case reçoit le focus au clavier (${tabs} Tab)`).toBe(true);
          expect(nach.sichtbar, `${wo} : :focus-visible`).toBe(true);
          // outline non nulle, ou une ombre dont une longueur au moins n'est pas nulle (« 0 0 0 0px » ne compte pas)
          const schattenLaengen = (nach.schatten && nach.schatten !== "none" ? nach.schatten.match(/-?\d*\.?\d+px/g) || [] : []).map(parseFloat);
          const ring = (nach.outline[0] !== "none" && parseFloat(nach.outline[1]) > 0) || schattenLaengen.some((x) => x !== 0);
          expect(ring, `${wo} : l'anneau de focus se voit (outline ${nach.outline.join(" ")}, box-shadow ${nach.schatten})`).toBe(true);
          expect(nach.lab, `${wo} : la ligne ne bouge pas au focus`).toEqual(vor.lab);
          expect(nach.inp, `${wo} : la case ne bouge pas dans sa ligne au focus`).toEqual(vor.inp);
        }
      }, 200000);
    }
  }
});

describe("④ garde statique : la règle bat les trois règles de la maison ; rien ne sort des deux listes ; pas de px en JSX", () => {
  const spez = (sel) => {
    const ohneHas = sel.replace(/:(?:has|is)\(([^)]*)\)/g, (_, x) => " " + x.split(",")[0]);
    const ids = (ohneHas.match(/#[\w-]+/g) || []).length;
    const klassen = (ohneHas.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length;
    const typen = (ohneHas.replace(/\[[^\]]+\]|\.[\w-]+|#[\w-]+|:[\w-]+/g, " ").match(/[a-z][\w-]*/gi) || []).length;
    return [ids, klassen, typen];
  };
  const groesser = (a, b) => a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
  const GEGNER = [
    ["styles.js (≤ 820 px)", "label:has(> input[type=radio])", css, [0, 1, 2]],
    ["styles.js (≤ 820 px)", "label:has(> input[type=checkbox])", css, [0, 1, 2]],
    ["bueroEcrans.js:57 (pouce)", ".shell label:has(>input[type=radio])", BUERO_ECRANS_CSS, [0, 2, 2]],
    ["bueroEcrans.js:57 (pouce)", ".shell label:has(>input[type=checkbox])", BUERO_ECRANS_CSS, [0, 2, 2]],
    ["tablet.js:48 (tablette)", ".ckl label:has(> input[type=checkbox])", null, [0, 2, 2]],
  ];
  it("la règle de la ligne (0,3,2) bat chacune des trois", () => {
    expect(css, "la couche tactile est dans la feuille de la maison").toContain(".shell label:has(>input[type=radio])");
    expect(TABLET_CSS).toMatch(/label:has\(> input\[type=checkbox\],> input\[type=radio\]\)\{display:inline-flex/);
    const regel = FEUILLE.match(/(^|\n)([^{}\n]+)\{display:grid;/);
    expect(regel, `la règle en grille de ${FEUILLE_PFAD}`).toBeTruthy();
    const unser = spez(regel[2].trim());
    expect(regel[2].trim()).toBe("label.kp-a-kopf.erf-wahl:has(> input[type])");
    expect(unser).toEqual([0, 3, 2]);
    for (const [wo, sel, quelle, soll] of GEGNER) {
      if (quelle) expect(quelle, wo).toContain(sel);
      expect(spez(sel), `${wo} ${sel}`).toEqual(soll);
      expect(groesser(unser, soll), `0,3,2 doit battre ${wo} (${soll})`).toBe(true);
    }
  });
  it("chaque sélecteur de erfahrungWahl.css commence par label.kp-a-kopf.erf-wahl ; styles.js ne nomme pas la classe", () => {
    const ohneKommentar = FEUILLE.replace(/\/\*[\s\S]*?\*\//g, "");
    const selektoren = [...ohneKommentar.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((x) => x[1].split(",")).map((s) => s.trim()).filter(Boolean);
    expect(selektoren.length).toBe(3);
    for (const s of selektoren) expect(s, s).toMatch(/^label\.kp-a-kopf\.erf-wahl(?::has\(> input\[type\]\)| > input\[type\] ~ span$)/);   // 23.12 : le texte de la case sans :has() (même portée, 0,3,3) — sous un :has(), « > span » vise tous les span de la page
    expect(lies("src/styles.js")).not.toMatch(/erf-wahl/);
  });
  it("ErfahrungAbschnitt importe la feuille ; seules les deux listes portent erf-wahl ; aucune taille en px dans le JSX", () => {
    const rel = "src/modules/erfahrung/components/ErfahrungAbschnitt.jsx";
    const src = lies(rel);
    expect(src, rel).toContain('import "./erfahrungWahl.css";');
    const mit = src.match(/<label [^>]*className="[^"]*\berf-wahl\b[^"]*"/g) || [];
    expect(mit.length, "deux <label> (Gilt für, Quelle)").toBe(2);
    expect(mit.every((x) => /className="kp-a-kopf erf-wahl"/.test(x)), "sur la label .kp-a-kopf de chaque liste").toBe(true);
    expect(src.match(/erf-wahl/g).length, "la classe n'apparaît nulle part ailleurs dans le composant").toBe(2);
    expect(src, rel).not.toMatch(/\b(width|maxWidth|minWidth|minHeight|height)\s*:\s*\d/);
    // Verwaltung reste hors du lot
    expect(lies("src/modules/verwaltung/components/VerwaltungBereich.jsx")).not.toMatch(/erf-wahl/);
  });
});
