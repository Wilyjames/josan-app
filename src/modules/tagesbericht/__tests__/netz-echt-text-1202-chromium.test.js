// ============================================================
//  NETZ · le texte de « Vorschläge des Netzes » à 320 px, dans Chromium (M9, 02.12, lot netz-echt-anwenden ; demande de la
//  propriétaire : « fais attention au CSS, que ça ne casse pas le code »). Le VRAI composant est assemblé (rolldown) et
//  monté (createRoot) dans un vrai Chromium avec la feuille de la maison (`css` de styles.js, qui porte TAGESBERICHT_CSS),
//  à 320 et 390 px. Le dépôt est un faux : echtStatus rend l'état du réseau ; le montage le LIT (useEffect) sous la clé AN.
//  Le banc ROUGIT si :
//   ① AUS : le texte n'est pas celui d'hier, ou echtStatus est appelé ;
//   ② AN (réel, automatique) : le texte du réel n'apparaît pas après le montage, ou n'est pas dans le même <p class="tb-hinweis"> ;
//   ③ AUS comme AN : la page défile en largeur, le <p> déborde de son bloc, ou le texte ne passe pas à la ligne à 320 px ;
//      le <p> n'a pas les mêmes styles calculés sous AN que sous AUS (aucune règle CSS neuve).
//  Sans Chromium : le banc le dit et se tait. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import NetzVorschlaege from "src/modules/tagesbericht/components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
const V = [{ id: "11111111-1111-4111-8111-111111111111", tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1",
  quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" }];
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall", frist_werktage: 0 }] }];
window.__zeigen = ({ karte, darfEntscheiden, echt }) => {
  window.__aufrufe = 0;
  schalterLeserSetzen(() => karte);
  const repo = { lesen: async () => V, entscheiden: async () => ({}), stand: async () => ({ fehler: "x", code: "42501" }),
    echtStatus: async () => { window.__aufrufe += 1; return echt; } };
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(createElement(NetzVorschlaege, { darfEntscheiden, modelle: M, start: V, repo, jetzt: Date.parse("2026-12-02T10:00:00Z") }));
};
`;

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".netz-echt-text-"));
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

const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
const ALT_L = "Das Netz schlägt nur vor. Nichts startet von allein: ein Ablauf beginnt erst mit Ihrem „Annehmen“.";
const ALT_B = "Das Netz schlägt nur vor. Über die Vorschläge entscheidet die Geschäftsführung.";
const NEU = /^Das Netz läuft im Echtbetrieb: Als „frei“ eingestufte Abläufe und Schritte laufen automatisch\. Neue, noch nicht eingestufte Elemente schlägt das Netz nur vor; geschützte Entscheidungen \(Personen, Lohn, Geld, Kunde, Unterschrift\) bleiben bei (Ihnen|der Geschäftsführung)\.$/;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const MESSEN = () => {
  const p = document.querySelector('[data-anker="tagesbericht.netz"] > p.tb-hinweis');
  const sec = document.querySelector('[data-anker="tagesbericht.netz"]');
  const rg = document.createRange(); rg.selectNodeContents(p);
  const zeilen = [...rg.getClientRects()].filter((z) => z.width > 0).map((z) => ({ l: z.left, r: z.right, t: Math.round(z.top) }));
  const b = p.getBoundingClientRect(); const s = sec.getBoundingClientRect();
  const st = getComputedStyle(p);
  return { text: p.textContent, klasse: p.className, doc: [document.documentElement.scrollWidth, window.innerWidth], p: { l: b.left, r: b.right, w: b.width },
    sec: { l: s.left, r: s.right }, zeilen: new Set(zeilen.map((z) => z.t)).size, rechts: Math.max(...zeilen.map((z) => z.r)), links: Math.min(...zeilen.map((z) => z.l)),
    stil: [st.fontSize, st.lineHeight, st.whiteSpace, st.overflowWrap, st.marginTop, st.marginBottom, st.paddingLeft, st.color].join("|"), aufrufe: window.__aufrufe };
};

async function messen(breite, karte, darfEntscheiden, echt) {
  const page = await c.seite(skript, { breite, hoehe: 900, css });
  await page.evaluate((x) => window.__zeigen(x), { karte, darfEntscheiden, echt });
  await page.locator('[data-anker="tagesbericht.netz"] > p.tb-hinweis').first().waitFor();
  await page.waitForTimeout(50);   // le montage lit l'état (useEffect, promesse)
  const m = await page.evaluate(MESSEN);
  m.fehler = page.fehler.slice();
  await page.context().close();
  return m;
}

describe("NETZ · texte de « Vorschläge des Netzes » à 320 / 390 px — AUS et AN", () => {
  for (const breite of [320, 390]) {
    for (const darfEntscheiden of [true, false]) {
      const wer = darfEntscheiden ? "Leitung" : "Büro";
      it(`${breite} px, ${wer} : AUS = le texte d'hier, aucun appel ; AN = le texte du réel ; ni débordement, ni défilement, retour à la ligne`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const aus = await messen(breite, KARTE, darfEntscheiden, { echt: true, automatisch: true });
        const an = await messen(breite, { ...KARTE, "netz:echt_anwenden_1202": "an" }, darfEntscheiden, { echt: true, automatisch: true });
        const test = await messen(breite, { ...KARTE, "netz:echt_anwenden_1202": "an" }, darfEntscheiden, { echt: false, automatisch: false });
        for (const m of [aus, an, test]) expect(m.fehler).toEqual([]);
        expect(aus.text).toBe(darfEntscheiden ? ALT_L : ALT_B);
        expect(aus.aufrufe).toBe(0);
        expect(an.text).toMatch(NEU);
        expect(an.text.endsWith(darfEntscheiden ? "bei Ihnen." : "bei der Geschäftsführung.")).toBe(true);
        expect(an.aufrufe).toBe(1);
        expect(test.text).toBe(aus.text);
        for (const [name, m] of [["AUS", aus], ["AN", an]]) {
          const wo = `${breite} px, ${wer}, ${name}`;
          expect(m.klasse, wo).toBe("tb-hinweis");
          expect(m.doc[0], `${wo} : pas de défilement horizontal`).toBeLessThanOrEqual(m.doc[1]);
          expect(m.p.r, `${wo} : le <p> dans la fenêtre`).toBeLessThanOrEqual(m.doc[1] + 0.5);
          expect(m.rechts, `${wo} : le texte ne déborde pas de son <p>`).toBeLessThanOrEqual(m.p.r + 0.5);
          expect(m.links, wo).toBeGreaterThanOrEqual(m.p.l - 0.5);
          expect(m.p.r, `${wo} : le <p> dans sa section`).toBeLessThanOrEqual(m.sec.r + 0.5);
        }
        if (breite === 320) expect(an.zeilen, "320 px : le texte du réel passe à la ligne").toBeGreaterThan(1);
        expect(an.stil, "mêmes styles calculés (aucune règle neuve)").toBe(aus.stil);
      }, 60000);
    }
  }
});
