// ============================================================
//  B1+B5 (M3 b15n puis b15t, 29.11.2026) — LES LIGNES DE CHOIX DES DIALOGUES « Beleg ablehnen » ET « Teilannahme », dans Chromium.
//  Les vrais composants sont assemblés (rolldown) et posés dans un vrai Chromium. La feuille de la maison (`css` de
//  styles.js, avec la couche tactile de bueroEcrans.js et la tablette) et la feuille du module (belegWahl.css, que
//  l'assembleur vide) sont posées comme Vite les pose.
//  TROIS CONTEXTES, car le pouce est le cas principal de ces écrans :
//   · « bureau » : le dialogue seul, souris, de 320 à 1600 px ;
//   · « shell » : le dialogue dans `.shell .main .content .rf-kraft`, le vrai conteneur du module, souris, de 320 à 1600 px ;
//   · « pouce » : le même, hasTouch + isMobile (pointer:coarse), à 320, 390 et 844×390 (paysage). Un TÉMOIN vérifie
//     d'abord que la règle tactile hostile `.shell label:has(>input[type=radio])` (bueroEcrans.js:57) est bien vivante.
//  Dans chaque contexte, deux mesures : avec les libellés tels quels, puis avec un LIBELLÉ LONG injecté dans le dernier
//  choix de chaque liste. Le banc ROUGIT si :
//   ① deux choix partagent une ligne (une <label> commence avant la fin de la précédente), si un choix n'a pas la
//      pleine largeur, ou si son display n'est pas `grid` ;
//   ② une ligne du texte n'est pas à droite de son input, ou déborde ; si la première ligne n'est pas à la hauteur de
//      l'input ; si le libellé long ne passe pas à la ligne DANS sa colonne ;
//   ③ un choix fait moins de 44 px de haut, ou l'input ne fait pas 20 px (24 px sous 620 px) ; la page défile en largeur.
//   ④ garde statique (avec ou sans Chromium) : la règle bornée bat les TROIS règles de la maison qui posent inline-flex
//      (spécificité calculée), aucune règle de la feuille ne sort de .kf-wahl-liste, pas de px en JSX.
//  BANC_BILDER=<dossier> : enregistre aussi une capture du dialogue par contexte et largeur.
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
const FEUILLE = lies("src/modules/kraftstoff/components/belegWahl.css");
const BILDER = process.env.BANC_BILDER || "";
const LANG = "Betrag oder Datum passt nicht zum Foto, bitte den Beleg noch einmal vollständig und gut lesbar fotografieren";

const BREITEN = [320, 390, 768, 1280, 1600];
const KONTEXTE = [
  ...BREITEN.map((b) => ({ name: "bureau", breite: b, hoehe: 1000, shell: false, pouce: false })),
  ...BREITEN.map((b) => ({ name: "shell", breite: b, hoehe: 1000, shell: true, pouce: false })),
  { name: "pouce", breite: 320, hoehe: 800, shell: true, pouce: true },
  { name: "pouce", breite: 390, hoehe: 844, shell: true, pouce: true },
  { name: "pouce", breite: 844, hoehe: 390, shell: true, pouce: true },
];

const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { BelegAblehnenDialog } from "src/modules/kraftstoff/components/BelegAblehnen.jsx";
import { BelegTeilannahmeDialog } from "src/modules/kraftstoff/components/BelegTeilannahme.jsx";
window.__zeigen = (welcher) => {
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const a = { name: "Probe" };
  const beleg = { id: "b", status: "eingereicht", belegBetrag: 30, dateien: ["d1", "d2", "d3"] };
  window.__root.render(createElement(welcher === "ablehnen" ? BelegAblehnenDialog : BelegTeilannahmeDialog, { a, beleg }));
};
`;

// L'assembleur de mod-gemeinsam-1111, avec les imports DYNAMIQUES laissés hors du paquet. Les gestes les font à
// l'appel (supabase.js, belegAblehnen.js:139, belegTeilannahme.js:189) et leur graphe ferait d'autres morceaux.
// Le rendu des dialogues ne les appelle jamais. Seul le graphe statique de l'écran, celui que Vite charge, est assemblé.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".b1b5-wahl-"));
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

/** Une page à elle (le pouce veut isMobile, que l'outil commun ne pose pas), réseau coupé, la maison + la feuille. */
async function seite(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const koerper = k.shell
    // le VRAI conteneur du module (M3, 29.11) : Kraftstoff est rendu dans .shell … .rf-kraft (legacy/App.jsx:15039)
    ? `<div class="shell"><div class="main"><div class="content"><div class="rf-kraft"><div id="wurzel"></div></div><label id="zeuge"><input type="radio" name="zeuge"> Zeuge</label></div></div></div>`
    : `<div id="wurzel"></div>`;
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${FEUILLE}</style></head><body>${koerper}</body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

/** Mesure, pour chaque fieldset .kf-wahl-liste, chaque choix : la label, son input, les lignes de son texte. */
const MESSEN = () => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height }; };
  const zeuge = document.getElementById("zeuge");
  return {
    doc: [document.documentElement.scrollWidth, window.innerWidth],
    grob: matchMedia("(pointer:coarse)").matches,
    zeuge: zeuge ? getComputedStyle(zeuge).display : null,
    listen: [...document.querySelectorAll(".modal fieldset")].map((fs) => ({
      feld: fs.dataset.feld, fs: r(fs),
      wahl: [...fs.querySelectorAll(":scope > label")].map((lab) => {
        const inp = lab.querySelector("input");
        const rg = document.createRange();
        const zeilen = [];
        for (const t of [...lab.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim())) {
          rg.selectNodeContents(t);
          for (const z of rg.getClientRects()) if (z.width > 0) zeilen.push({ l: z.left, r: z.right, t: z.top, b: z.bottom });
        }
        return { text: lab.textContent.trim(), lab: r(lab), inp: r(inp), zeilen, anzeige: getComputedStyle(lab).display };
      }),
    })),
  };
};

async function messen(welcher, k) {
  const page = await seite(k);
  await page.evaluate((x) => window.__zeigen(x), welcher);
  await page.locator(".modal fieldset label").first().waitFor();
  const kurz = await page.evaluate(MESSEN);
  const tag = `${welcher}-${k.name}-${k.breite}x${k.hoehe}`;
  if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.locator(".modal").screenshot({ path: path.join(BILDER, `${tag}.png`) }); }
  // le libellé long : dans le DERNIER choix de chaque liste, le texte est remplacé (React ne re-rend pas : aucun état ne change)
  await page.evaluate((lang) => {
    for (const fs of document.querySelectorAll(".modal fieldset")) {
      const labs = fs.querySelectorAll(":scope > label");
      const t = [...labs[labs.length - 1].childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).pop();
      t.textContent = lang;
    }
  }, LANG);
  const lang = await page.evaluate(MESSEN);
  if (BILDER) await page.locator(".modal").screenshot({ path: path.join(BILDER, `${tag}-lang.png`) });
  const fehler = page.fehler.slice();
  await page.context().close();
  return { kurz, lang, fehler };
}

function pruefen(m, k, welcher, mitLang) {
  const wo = `${welcher}, ${k.name} ${k.breite}×${k.hoehe}${mitLang ? ", libellé long" : ""}`;
  expect(m.doc[0], `${wo} : pas de défilement horizontal`).toBeLessThanOrEqual(m.doc[1]);
  expect(m.listen.map((l) => l.feld), wo).toEqual(welcher === "ablehnen" ? ["grund"] : ["angenommen", "grund"]);
  const soll = k.breite <= 620 ? 24 : 20;
  for (const liste of m.listen) {
    expect(liste.wahl.length, `${wo} ${liste.feld} : au moins deux choix`).toBeGreaterThan(1);
    liste.wahl.forEach((w, i) => {
      const wer = `${wo} · ${liste.feld} « ${w.text.slice(0, 30)} »`;
      expect(w.anzeige, `${wer} : display`).toBe("grid");
      // ① une ligne à elle : toute la largeur du fieldset, et elle commence sous la précédente
      expect(w.lab.w, `${wer} : pleine largeur`).toBeGreaterThanOrEqual(liste.fs.w - 1);
      if (i > 0) expect(w.lab.t, `${wer} partage une ligne avec la précédente`).toBeGreaterThanOrEqual(liste.wahl[i - 1].lab.b - 0.5);
      // ③ la loi du pouce, et l'input garde sa taille
      expect(w.lab.h, `${wer} : 44 px au moins`).toBeGreaterThanOrEqual(44 - 0.5);
      expect(Math.round(w.inp.w), `${wer} : largeur de l'input`).toBe(soll);
      expect(Math.round(w.inp.h), `${wer} : hauteur de l'input`).toBe(soll);
      // ② le texte à droite de son input, dans sa colonne ; la première ligne à la hauteur de l'input
      expect(w.zeilen.length, `${wer} : du texte`).toBeGreaterThan(0);
      for (const z of w.zeilen) {
        expect(z.l, `${wer} : une ligne du texte passe sous l'input (gauche ${z.l.toFixed(1)} < ${w.inp.r.toFixed(1)})`).toBeGreaterThanOrEqual(w.inp.r);
        expect(z.r, `${wer} : le texte déborde de sa ligne`).toBeLessThanOrEqual(w.lab.r + 0.5);
      }
      // une ligne : elle est à la hauteur de l'input ; plusieurs lignes : l'input est centré sur le bloc (align-items:center),
      // son milieu tombe donc DANS le bloc de texte, entre le haut de la première ligne et le bas de la dernière
      const oben = Math.min(...w.zeilen.map((z) => z.t)), unten = Math.max(...w.zeilen.map((z) => z.b)), mitte = (w.inp.t + w.inp.b) / 2;
      if (new Set(w.zeilen.map((z) => Math.round(z.t))).size === 1) expect(oben < w.inp.b && unten > w.inp.t, `${wer} : le texte est à la hauteur de l'input`).toBe(true);
      else expect(mitte > oben && mitte < unten, `${wer} : l'input est à côté de son bloc de texte (milieu ${mitte.toFixed(1)} hors de ${oben.toFixed(1)}–${unten.toFixed(1)})`).toBe(true);
    });
    if (mitLang && k.breite <= 390) {
      const w = liste.wahl[liste.wahl.length - 1];
      const zeilenTops = new Set(w.zeilen.map((z) => Math.round(z.t)));
      expect(zeilenTops.size, `${wo} ${liste.feld} : le libellé long passe à la ligne (le banc mesure bien le cas)`).toBeGreaterThan(1);
    }
  }
}

describe("①②③ une option par ligne, le texte à côté de son rond, 44 px — bureau, .shell et pouce", () => {
  for (const welcher of ["ablehnen", "teilannahme"]) {
    for (const k of KONTEXTE) {
      it(`${welcher}, ${k.name} ${k.breite}×${k.hoehe}`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await messen(welcher, k);
        expect(m.fehler).toEqual([]);
        // le contexte est le vrai : au pouce, la règle tactile de la maison est vivante (le témoin, une <label> nue
        // dans .shell, est en inline-flex) ; à la souris, elle ne s'applique pas
        expect(m.kurz.grob, `${k.name} : pointer:coarse`).toBe(k.pouce);
        if (k.shell && k.pouce) expect(m.kurz.zeuge, "témoin : .shell label:has(>input[type=radio]) est vivante").toBe("inline-flex");
        pruefen(m.kurz, k, welcher, false);
        pruefen(m.lang, k, welcher, true);
      }, 60000);
    }
  }
});

describe("④ garde statique : la règle bornée bat les trois règles de la maison ; rien ne sort du contexte ; pas de px en JSX", () => {
  const spez = (sel) => {
    const ohneHas = sel.replace(/:(?:has|is)\(([^)]*)\)/g, (_, x) => " " + x.split(",")[0]);   // :has()/:is() comptent comme leur argument (le premier ici)
    const ids = (ohneHas.match(/#[\w-]+/g) || []).length;
    const klassen = (ohneHas.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length;
    const typen = (ohneHas.replace(/\[[^\]]+\]|\.[\w-]+|#[\w-]+|:[\w-]+/g, " ").match(/[a-z][\w-]*/gi) || []).length;
    return [ids, klassen, typen];
  };
  const groesser = (a, b) => a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
  // les trois règles qui posent inline-flex sur une <label> à rond ou à case, telles qu'elles sont dans la maison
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
    expect(regel, "la règle en grille").toBeTruthy();
    const unser = spez(regel[2].trim());
    expect(regel[2].trim()).toBe(".kf-wahl-liste > label.kf-wahl:has(> input[type])");
    expect(unser).toEqual([0, 3, 2]);
    for (const [wo, sel, quelle, soll] of GEGNER) {
      if (quelle) expect(quelle, wo).toContain(sel);
      expect(spez(sel), `${wo} ${sel}`).toEqual(soll);
      expect(groesser(unser, soll), `0,3,2 doit battre ${wo} (${soll})`).toBe(true);
    }
  });
  it("chaque sélecteur de belegWahl.css commence par .kf-wahl-liste ; styles.js ne nomme pas ces classes", () => {
    const ohneKommentar = FEUILLE.replace(/\/\*[\s\S]*?\*\//g, "");
    const selektoren = [...ohneKommentar.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((x) => x[1].split(",")).map((s) => s.trim()).filter(Boolean);
    expect(selektoren.length).toBe(2);
    for (const s of selektoren) expect(s, s).toMatch(/^\.kf-wahl-liste > label\.kf-wahl:has\(> input\[type\]\)/);
    expect(lies("src/styles.js")).not.toMatch(/kf-wahl/);
  });
  it("les deux dialogues importent la feuille, portent les classes, et aucune largeur en px", () => {
    for (const [rel, n] of [["src/modules/kraftstoff/components/BelegAblehnen.jsx", 1], ["src/modules/kraftstoff/components/BelegTeilannahme.jsx", 2]]) {
      const src = lies(rel);
      expect(src, rel).toContain('import "./belegWahl.css";');
      expect((src.match(/<fieldset className="lbl kf-wahl-liste"/g) || []).length, rel).toBe(n);
      expect(src.match(/<label key=\{[a-z]\} className="[^"]*"/g).every((x) => /\bkf-wahl\b/.test(x)), rel).toBe(true);
      expect(src, rel).not.toMatch(/\b(width|maxWidth|minWidth|minHeight)\s*:\s*\d/);
    }
  });
});
