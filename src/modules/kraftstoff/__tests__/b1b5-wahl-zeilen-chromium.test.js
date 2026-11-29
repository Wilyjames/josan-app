// ============================================================
//  B1+B5 (M3 b15n, 29.11.2026) — LES LIGNES DE CHOIX DES DIALOGUES « Beleg ablehnen » ET « Teilannahme », dans Chromium.
//  Les vrais composants sont assemblés (rolldown) et posés dans un vrai Chromium. La feuille de la maison (`css` de
//  styles.js) et la feuille du module (belegWahl.css, que l'assembleur vide) sont posées comme Vite les pose.
//   ① de 320 à 1600 px, DEUX choix ne partagent JAMAIS une ligne : chaque <label> commence sous la précédente.
//      C'est le défaut de dab6530e62 : sous 820 px, label:has(> input[type=radio]){display:inline-flex} gagnait sur
//      .dup-tag-wahl, et les choix se posaient côte à côte ;
//   ② le texte est à droite de son rond ou de sa case, sur la même hauteur, et quand il passe à la ligne il reste
//      dans sa colonne ; ③ 44 px de haut au moins ; l'input garde sa taille (20 px, 24 px sous 620 px) ;
//      rien ne déborde ;
//   ④ garde statique (avec ou sans Chromium) : la règle bornée bat celle de la maison (spécificité 0,2,0 > 0,1,2),
//      aucune règle de la feuille ne sort de .kf-wahl-liste, et le JSX ne porte aucune largeur en px.
//  BANC_BILDER=<dossier> : enregistre aussi une capture du dialogue par largeur.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const FEUILLE = lies("src/modules/kraftstoff/components/belegWahl.css");
const BREITEN = [320, 390, 768, 1280, 1600];
const BILDER = process.env.BANC_BILDER || "";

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
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

/** Mesure, pour chaque fieldset .kf-wahl-liste, chaque choix : la label, son input, les lignes de son texte. */
async function messen(welcher, breite) {
  const page = await c.seite(skript, { breite, hoehe: 1000, css: css + "\n" + FEUILLE });
  await page.evaluate((x) => window.__zeigen(x), welcher);
  await page.locator(".kf-wahl-liste .kf-wahl").first().waitFor();
  const m = await page.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height }; };
    return {
      doc: [document.documentElement.scrollWidth, window.innerWidth],
      listen: [...document.querySelectorAll(".kf-wahl-liste")].map((fs) => ({
        feld: fs.dataset.feld, fs: r(fs),
        wahl: [...fs.querySelectorAll(":scope > .kf-wahl")].map((lab) => {
          const inp = lab.querySelector("input");
          const rg = document.createRange();
          const texte = [...lab.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
          const zeilen = [];
          for (const t of texte) { rg.selectNodeContents(t); for (const z of rg.getClientRects()) if (z.width > 0) zeilen.push({ l: z.left, r: z.right, t: z.top, b: z.bottom }); }
          return { text: lab.textContent.trim(), lab: r(lab), inp: r(inp), zeilen, anzeige: getComputedStyle(lab).display };
        }),
      })),
    };
  });
  if (BILDER) {
    fs.mkdirSync(BILDER, { recursive: true });
    await page.locator(".modal").screenshot({ path: path.join(BILDER, `${welcher}-${breite}.png`) });
  }
  const fehler = page.fehler.slice();
  await page.context().close();
  return { ...m, fehler };
}

describe("①②③ une option par ligne, le texte à côté de son rond, 44 px, de 320 à 1600 px", () => {
  for (const welcher of ["ablehnen", "teilannahme"]) {
    for (const breite of BREITEN) {
      it(`${welcher}, ${breite} px`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await messen(welcher, breite);
        expect(m.fehler).toEqual([]);
        expect(m.doc[0], "pas de défilement horizontal").toBeLessThanOrEqual(m.doc[1]);
        expect(m.listen.map((l) => l.feld)).toEqual(welcher === "ablehnen" ? ["grund"] : ["angenommen", "grund"]);
        const soll = breite <= 620 ? 24 : 20;
        for (const liste of m.listen) {
          expect(liste.wahl.length, `${liste.feld} : au moins deux choix`).toBeGreaterThan(1);
          liste.wahl.forEach((w, i) => {
            const wer = `${liste.feld} « ${w.text} »`;
            expect(w.anzeige, wer).toBe("grid");
            // ① une ligne à elle : toute la largeur du fieldset, et elle commence sous la précédente
            expect(w.lab.w, `${wer} : pleine largeur`).toBeGreaterThanOrEqual(liste.fs.w - 1);
            if (i > 0) expect(w.lab.t, `${wer} partage une ligne avec « ${liste.wahl[i - 1].text} »`).toBeGreaterThanOrEqual(liste.wahl[i - 1].lab.b - 0.5);
            // ③ la loi du pouce, et l'input garde sa taille
            expect(w.lab.h, `${wer} : 44 px au moins`).toBeGreaterThanOrEqual(44 - 0.5);
            expect(Math.round(w.inp.w), `${wer} : largeur de l'input`).toBe(soll);
            expect(Math.round(w.inp.h), `${wer} : hauteur de l'input`).toBe(soll);
            // ② le texte à droite de son input, dans sa colonne ; la première ligne à la hauteur de l'input
            expect(w.zeilen.length, `${wer} : du texte`).toBeGreaterThan(0);
            for (const z of w.zeilen) {
              expect(z.l, `${wer} : le texte est à droite de l'input`).toBeGreaterThanOrEqual(w.inp.r);
              expect(z.r, `${wer} : le texte reste dans sa ligne`).toBeLessThanOrEqual(w.lab.r + 0.5);
            }
            const z0 = w.zeilen[0];
            expect(z0.t < w.inp.b && z0.b > w.inp.t, `${wer} : le texte est à la hauteur de l'input`).toBe(true);
          });
        }
      }, 60000);
    }
  }
});

describe("④ garde statique : la règle bornée bat celle de la maison ; rien ne sort du contexte ; pas de px en JSX", () => {
  const spez = (sel) => {
    const ohneHas = sel.replace(/:has\(([^)]*)\)/g, (_, x) => " " + x);   // :has() compte comme son argument
    const ids = (ohneHas.match(/#[\w-]+/g) || []).length;
    const klassen = (ohneHas.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length;
    const typen = (ohneHas.replace(/\[[^\]]+\]|\.[\w-]+|#[\w-]+|:[\w-]+/g, " ").match(/[a-z][\w-]*/gi) || []).length;
    return [ids, klassen, typen];
  };
  const groesser = (a, b) => a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
  it("la règle de la ligne bat label:has(> input[type=radio|checkbox]) de la maison", () => {
    expect(css).toContain("label:has(> input[type=radio]){min-height:44px;display:inline-flex");
    expect(spez("label:has(> input[type=radio])")).toEqual([0, 1, 2]);
    const regel = FEUILLE.match(/(^|\n)([^{}\n]*\.kf-wahl)\{display:grid;/);
    expect(regel, "la règle en grille de .kf-wahl").toBeTruthy();
    expect(spez(regel[2].trim())).toEqual([0, 2, 0]);
    expect(groesser(spez(regel[2].trim()), spez("label:has(> input[type=radio])"))).toBe(true);
    expect(groesser(spez(regel[2].trim()), spez("label:has(> input[type=checkbox])"))).toBe(true);
  });
  it("chaque sélecteur de belegWahl.css commence par .kf-wahl-liste ; styles.js ne nomme pas ces classes", () => {
    const ohneKommentar = FEUILLE.replace(/\/\*[\s\S]*?\*\//g, "");
    const selektoren = [...ohneKommentar.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((x) => x[1].split(",")).map((s) => s.trim()).filter(Boolean);
    expect(selektoren.length).toBeGreaterThan(0);
    for (const s of selektoren) expect(s, s).toMatch(/^\.kf-wahl-liste\b/);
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
