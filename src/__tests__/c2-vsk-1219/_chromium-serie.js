// ============================================================
//  C2-VSK (I150k, compte 2, 19.12.2026) — le déroulé Chromium A61 des bancs vraies données : les MÊMES écrans V2 que
//  _serie.jsx (V2LageVoll, V2Vergleich, V2Krise, V2Dossier, V2WochenplanBand…), montés avec createRoot dans un vrai
//  Chromium. Porte A61 : FaulerBildschirm.jsx, rechte.js et fixProfileSicht1216.js importés en espace de noms, porte appTor
//  remplie comme l'app ; « faul est une fonction » et « écran monté non vide » vérifiés. État déposé par appStandMelden,
//  droits par alsProfil (setRechteZeilen(standardZeilen())), clés echte_daten ET sans_kopie « an ». Aucun réseau.
//  Aucun fichier de paie importé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";
import { c2Schluessel } from "./_schluessel.js";
const istPaie = () => false;   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie retirée : plus aucune attrape dans l'assemblage.
const FIXES = { "fix:v2_inverse_sicht_1219": "an" };   // = _serie.jsx FIXES (sans React côté node)   // lu côté node (il lit src/), passé à la page en JSON

const BUEHNE = (faelle, schluessel) => `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as _faul from "src/components/FaulerBildschirm.jsx"; import * as _rechte from "src/lib/rechte.js"; import * as _profile from "src/lib/fixProfileSicht1216.js";
import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { appStandMelden, appStandTeilMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "src/lib/rechteSpeicher.js";
import { standardRollen } from "src/lib/rechteKatalog.js";
import { VERLAUF_RECHT } from "src/modules/v2/anschluss/sicht.js";
import { V2LageVoll } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Tafel } from "src/modules/v2/ansicht/tafel/V2Tafel.jsx";
import { FAELLE } from "${faelle}";
import { css } from "src/styles.js";   // la feuille de l'app, assemblée ici (sa part de paie vaut "") et posée dans la page
{ const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); }
// = _scene.jsx standardZeilen / alsProfil (copies de anschluss/__tests__/_rechte.js, qui n'est plus importé)
const standardZeilen = () => { const z = []; for (const recht of [...new Set(Object.values(VERLAUF_RECHT).flat())]) for (const d of standardRollen(recht) || []) if (DROLE_ZU_ROLLE[d]) z.push({ rolle: DROLE_ZU_ROLLE[d], permission: recht }); return z; };
const alsProfil = (drole) => { akteurLeserSetzen(drole ? () => ({ name: "", rolle: drole, drole }) : null); setRechteZeilen(standardZeilen()); };
appTorSetzen({ faul: _faul.default, hatRecht: _rechte.hatRecht, meineProfile: _profile.meineProfile });   // A61 : la porte, comme l'app
window.__faulTyp = () => typeof appTorTeil("faul");
const TEIL = ["fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "vertretungsplan"];
const SCHIRME = { lageVoll: (heute) => h(V2LageVoll, { daten: null, faelle: [], heute, onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand), dossier: () => h(V2Dossier), vergleich: () => h(V2Vergleich), krise: () => h(V2Krise), tafel: () => h(V2Tafel) };
const ALLE = { ...Object.fromEntries(${JSON.stringify(schluessel)}.map((k) => [k, "an"])), "concept:v2_echte_daten_1217": "an", "fix:v2_sans_kopie_1219": "an", ...${JSON.stringify(FIXES)} };
window.__zeigen = (id, art, i, profil, an) => {
  const f = FAELLE.find((x) => x.id === id); const s = f[art][i];
  const k = an ? ALLE : Object.fromEntries(Object.entries(ALLE).filter(([x]) => x !== "concept:v2_echte_daten_1217"));
  _readFromFuerBank(k); schalterLeserSetzen(() => k); alsProfil(profil); _appStandLeeren();
  const stand = typeof s.stand === "function" ? s.stand() : s.stand;
  const jetzt = s.alter == null ? {} : { jetzt: () => Date.now() / 60000 - s.alter };
  if (stand) appStandMelden(stand, { an: () => true, ...jetzt });
  // les parts (Fuhrpark, Unterkünfte…) passent par appStandTeilMelden, comme leurs hôtes dans l'app (= _scene.jsx TEIL)
  const teil = stand ? Object.fromEntries(TEIL.filter((x) => stand[x] !== undefined).map((x) => [x, stand[x]])) : {};
  if (Object.keys(teil).length) appStandTeilMelden(teil, { an: () => true, ...jetzt });
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) },
    ...s.schirme.map((x) => h("section", { key: x, "data-vsk-schirm": x }, SCHIRME[x](s.heute || "2026-12-15")))));
};
`;
// ---------- RÈGLE C1 07:44Z : l'assemblage n'ouvre AUCUN fichier de paie ----------
// Les noms que les fichiers NON-paie importent de chaque module de paie (le nom du fichier est testé AVANT toute lecture).
function paieNamen(wurzel = process.cwd()) {
  const namen = new Map();
  const RE = /import\s*(\{[^}]*\}|\*\s+as\s+\w+|\w+(?:\s*,\s*\{[^}]*\})?)\s*from\s*["']([^"']+)["']|export\s*(\{[^}]*\})\s*from\s*["']([^"']+)["']/g;
  const ziel = (von, spec) => { const b = path.resolve(path.dirname(von), spec); for (const k of [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`]) { const rel = path.relative(wurzel, k).split(path.sep).join("/"); if (istPaie(rel)) return rel; } return null; };
  const gehen = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name); const rel = path.relative(wurzel, p).split(path.sep).join("/");
      if (istPaie(rel)) continue;   // AVANT tout stat ou lecture
      if (e.isDirectory()) { if (e.name !== "node_modules") gehen(p); continue; }
      if (!/\.(m?js|jsx)$/.test(e.name)) continue;
      for (const m of fs.readFileSync(p, "utf8").matchAll(RE)) {
        const [klause, spec] = m[1] ? [m[1], m[2]] : [m[3], m[4]];
        if (!spec.startsWith(".")) continue;
        const z = ziel(p, spec); if (!z) continue;
        const set = namen.get(z) || new Set(); namen.set(z, set);
        const kl = klause.trim();
        if (!kl.startsWith("{") && !kl.startsWith("*")) set.add("default");
        for (const x of (kl.match(/\{([^}]*)\}/) || [, ""])[1].split(",")) { const n = x.trim().split(/\s+as\s+/)[0].trim(); if (/^\w+$/.test(n)) set.add(n); }
      }
    }
  };
  gehen(path.join(wurzel, "src"));
  return namen;
}
// Le module d'un fichier de paie dans le script : chaque nom = l'attrappe de ./_paieAttrappe.js (lève à l'appel, sauf la pose
// d'un lecteur au chargement : …Quelle / …Setzen / …Leser avec des fonctions). Le fichier n'est jamais ouvert.
const attrappeCode = (rel, namen) => (/^src\/styles\//.test(rel)
  // une feuille de style de paie (styles/refonte/lohn.js, importée par styles.js) : chaque part vaut "" (aucune règle de paie)
  ? `${[...namen].filter((n) => n !== "default").map((n) => `export const ${n} = "";`).join("\n")}\nexport default "";`
  : `const POSE = /(Quelle|Setzen|setzen|Leser|LeserSetzen)$/;
const f = (n) => Object.freeze(function paieAttrappe(...a) { if (POSE.test(n) && a.length > 0 && a.every((x) => typeof x === "function" || x == null)) return undefined; throw new Error("banc : appel de paie refusé (${rel} · " + n + ")"); });
${[...namen].filter((n) => n !== "default").map((n) => `export const ${n} = f(${JSON.stringify(n)});`).join("\n")}
export default f("default");`);
export const ATTRAPPEN = new Set();   // les modules de paie remplacés dans le script (relevé)
async function buendelnOhnePaie(quelle) {
  const { rolldown } = await import("rolldown");
  const wurzel = process.cwd().split(path.sep).join("/");
  const namen = paieNamen();
  const ohnePaie = { name: "ohne-paie",
    async resolveId(src, von) {
      if (!von || !src.startsWith(".")) return null;
      const b = path.resolve(path.dirname(von), src).split(path.sep).join("/");
      for (const k of [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`]) { const rel = path.posix.relative(wurzel, k); if (istPaie(rel)) return `\0paie:${rel}`; }
      return null;
    },
    // rolldown lit les fichiers en Rust (le surveillant node ne le voit pas) : ce hook passe AVANT toute lecture native ; un
    // fichier de paie qui y arriverait (résolu autrement) fait ÉCHOUER l'assemblage. Assemblage réussi ⇒ 0 fichier de paie lu.
    load: (id) => {
      if (id.startsWith("\0paie:")) { ATTRAPPEN.add(id.slice(6)); return { code: attrappeCode(id.slice(6), namen.get(id.slice(6)) || new Set()), moduleType: "js" }; }
      if (!id.startsWith("\0") && istPaie(path.posix.relative(wurzel, id.split(path.sep).join("/")))) throw new Error(`banc : fichier de paie atteint par l'assemblage (${id})`);
      return null;
    } };
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".c2-vsk-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${wurzel}/src/`));
  try {
    // mêmes options que mod-gemeinsam-1111/_chromium.js (zusammensetzen), + le greffon ohne-paie EN PREMIER
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [ohnePaie, { name: "css-leer", load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz],
      logLevel: "silent",
    }));
  } catch (e) {
    const grund = String((e && e.message) || e).split("\n").filter(Boolean).slice(0, 3).join(" ");
    return `window.__buendelFehler = ${JSON.stringify(grund)}; throw new Error(${JSON.stringify(`[buendeln] Assemblage impossible : ${grund}`)});`;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto}";
const text0 = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
const KOPIE = ["alle Daten erfunden", "Mitarbeiter X", "Baustelle A", "Baustelle B", "(erfunden)", "Gerechnet auf einer Kopie"];

export function chromiumSerie(titel, faellePfad, FAELLE) {
  let c, skript;
  beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendelnOhnePaie(BUEHNE(faellePfad, c2Schluessel())); }, 240000);
  afterAll(async () => { if (c && c.browser) await c.browser.close(); });

  async function zeigen(f, art, i, { profil = "chefin", an = true } = {}) {
    const s = f[art][i];
    const ctx = await c.browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
    await ctx.clock.setFixedTime(new Date(`${s.heute || "2026-12-15"}T09:00:00Z`));
    const anfragen = [];
    await ctx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await ctx.newPage();
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e && e.message)));
    await page.setContent(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    if (await page.evaluate(() => typeof window.__zeigen) !== "function") throw new Error(`scène non posée : ${fehler.join(" | ")} ${await page.evaluate(() => window.__buendelFehler || "")}`);
    await page.evaluate(([id, a, n, p, x]) => window.__zeigen(id, a, n, p, x), [f.id, art, i, profil, an]);
    await page.locator("[data-vsk-schirm]").first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(300);
    // le texte du DOM MONTÉ par React dans Chromium (balises → espace, comme _scene.text) : les blocs repliés et la casse CSS
    // n'y changent rien ; innerText sert seulement au contrôle « écran monté non vide ».
    const text = text0(await page.locator("#wurzel").innerHTML());
    const kopie = await page.locator("[data-v2-kopie]").count();
    const leer = await page.evaluate(() => [...document.querySelectorAll("[data-vsk-schirm]")].filter((e) => !e.innerText.trim()).length);   // innerText : visible
    const faul = await page.evaluate(() => window.__faulTyp());
    await ctx.close();
    return { text, kopie, leer, faul, anfragen, fehler };
  }
  const sichtbar = (s) => s.muss;

  describe(`${titel} · Chromium A61`, () => {
    it("A61 : faul est une fonction ; chaque écran monté non vide ; aucun réseau, aucune erreur de page", async () => {
      expect(c.browser, c.grund).toBeTruthy();
      expect(skript.startsWith("window.__buendelFehler"), skript.slice(0, 300)).toBe(false);   // aucun fichier de paie atteint
      for (const f of FAELLE) for (let i = 0; i < f.echt.length; i += 1) {
        const b = await zeigen(f, "echt", i);
        expect(b.faul, f.id).toBe("function");
        expect(b.leer, f.id).toBe(0);
        expect(b.text.trim().length, f.id).toBeGreaterThan(100);
        expect(b.anfragen, f.id).toEqual([]);
        expect(b.fehler, f.id).toEqual([]);
      }
    }, 300000);
    for (const f of FAELLE) {
      it(`${f.id} : ECHT vraie valeur dans l'écran monté, 0 [data-v2-kopie] · FEHLT « nicht gelesen » · MA rien d'autrui · KOPIE → ROUGE`, async () => {
        const s = f.echt[0];
        for (let i = 0; i < f.echt.length; i += 1) {
          const e = await zeigen(f, "echt", i);
          expect(sichtbar(f.echt[i]).filter((m) => !m.test(e.text)).map(String), `${f.id} · ${e.text.slice(0, 1500)}`).toEqual([]);
          expect(e.kopie, f.id).toBe(0);
          expect(KOPIE.filter((k) => e.text.includes(k)), f.id).toEqual([]);
        }
        const l = await zeigen(f, "fehlt", 0);
        expect(l.text, f.id).toContain("nicht gelesen");
        expect(l.kopie, f.id).toBe(0);
        expect(sichtbar(s).filter((m) => m.test(l.text)).map(String), f.id).toEqual([]);
        const m = await zeigen(f, "echt", 0, { profil: "mitarbeiter" });
        expect(m.text, f.id).not.toMatch(/\bMA-0\d\b|Baustelle (Nord|Süd|Ost|West)\b|Ziel suchen|KW\d\d-\d{4}\||\d+(,\d)? Std\. möglich/);
        expect(sichtbar(s).filter((x) => x.test(m.text)).map(String), f.id).toEqual([]);
        expect(m.kopie, f.id).toBe(0);
        const k = await zeigen(f, "echt", 0, { an: false });
        expect(k.kopie + KOPIE.filter((x) => k.text.includes(x)).length, `${f.id} : la copie n'est pas rendue`).toBeGreaterThan(0);
        expect(sichtbar(s).filter((x) => !x.test(k.text)).length, `${f.id} : le juge ne mord pas`).toBeGreaterThan(0);
      }, 180000);
    }
  });
}
