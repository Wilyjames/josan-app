// HOTFIX 22.12.2026 (capture du Chef, 13:58) — « Profil wählen » s'affichait en boutons bruts : la feuille critique ne portait aucune
//  règle de cet écran. Ici la VRAIE feuille critique (celle du build) sur le balisage de l'écran, dans Chromium :
//  ① chaque tuile a son fond, son espacement, sa hauteur ; aucun bouton brut ; aucun texte dehors, à 320, 390, 412 et 1440 ;
//  ② le style calculé de chaque élément est celui de la feuille entière ;
//  ③ sans navigateur : toute règle des écrans de démarrage (choix du profil, chargement, attente, Kundenmodus) est dans la critique —
//     une règle .pw-… ajoutée demain à styles.js et oubliée ici rougit.
//  L'app entière (connexion réelle, feuille entière retenue sur le réseau) : scripts/c2-vitesse/start-schirme.mjs.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { chromium } from "playwright";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { genLesen } from "../../../scripts/lib/css-kritisch-1221.mjs";
import { alleSchluessel, stilLaden } from "../../../scripts/c2-vitesse/css-teilmenge.mjs";
import { PW_STIL } from "../../components/profilWahlStil.js";
import { PwIcon, PwTitel } from "../../components/ProfilWahlZier.jsx";
import LinienLogo from "../../components/LinienLogo.jsx";
import { DROLE_LABEL, DROLE_DESC } from "../../lib/roles.js";

const GEN = genLesen(), APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "lohn", "verwaltung", "lnb", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "material"];
const kachel = (rolle, name, text) => h("button", { key: rolle, className: "pw-tile" }, h("span", { className: "pw-ic" }, h(PwIcon, { rolle, ersatz: "👤" })), h("span", { className: "pw-txt" }, h("span", { className: "pw-role" }, name), text && h("span", { className: "pw-desc" }, text)));
const fam = (titel, l) => h("section", { key: titel, className: "pw-fam" }, h("div", { className: "pw-fam-h" }, h("span", null, titel)), h("div", { className: "pw-grid" }, l));
// le balisage de ProfilWahl (legacy/App.jsx, non exporté) ; ses classes sont comparées à la source plus bas
const SCHIRM = renderToStaticMarkup(h("div", { className: "pw-root" }, h("style", { dangerouslySetInnerHTML: { __html: PW_STIL } }), h("div", { className: "pw-bg1" }), h("div", { className: "pw-bg2" }), h("div", { className: "pw-panel" },
  h("div", { className: "pw-kopf" }, h(LinienLogo, { farbe: "gold", breite: 132, className: "pw-logo" }), h("span", { className: "pw-marke" }, "Josan Cockpit"), h("h1", { className: "pw-h1" }, h(PwTitel, { satz: "Profil wählen" })), h("p", { className: "pw-sub" }, "Wähle dein Profil, um fortzufahren.")),
  h("div", { className: "pw-korb" }, fam("Büro", ROLLEN.map((r) => kachel(r, DROLE_LABEL[r] || r, DROLE_DESC[r]))), fam("Mitarbeiter", [kachel("akte", "Bank Person 001", "Schichten bestätigen · Verfügbarkeit · Anträge — als Mitarbeiter")])),
  h("button", { className: "pw-out" }, h("span", null, "Abmelden")))));

let browser, voll;
beforeAll(async () => { voll = (await stilLaden()).m.css; browser = await chromium.launch({ args: ["--no-sandbox"] }); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const messen = async (css, breite) => {
  const p = await browser.newPage({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, reducedMotion: "reduce" });
  await p.route("**/*", (r) => r.abort());
  await p.setContent(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width"><style id="josan-app-stil"></style></head><body><div id="root"><div class="app-bg">${SCHIRM}</div></div><button id="roh">x</button></body></html>`);
  await p.evaluate((t) => { document.getElementById("josan-app-stil").textContent = t; }, css);
  const r = await p.evaluate(() => {
    for (const a of document.getAnimations()) { try { a.finish(); } catch { a.cancel(); } }
    const roh = document.createElement("iframe"); document.body.appendChild(roh); const rb = roh.contentDocument.createElement("button"); roh.contentDocument.body.appendChild(rb); const grau = roh.contentWindow.getComputedStyle(rb).backgroundColor; roh.remove();
    const t = [...document.querySelectorAll(".pw-tile")], cs = (x) => getComputedStyle(x), nr = (x) => t.indexOf(x);
    const aus = { n: t.length, seite: document.documentElement.scrollWidth > innerWidth + 1,
      roh: t.filter((x) => cs(x).backgroundColor === grau && cs(x).backgroundImage === "none").map(nr), eng: t.filter((x) => parseFloat(cs(x).paddingTop) < 8 || parseFloat(cs(x).paddingLeft) < 8).map(nr), niedrig: t.filter((x) => x.getBoundingClientRect().height < 44).map(nr),
      eckig: t.filter((x) => !(parseFloat(cs(x).borderTopLeftRadius) >= 6)).map(nr), ohneAbstand: t.filter((x, i) => i && t[i - 1].parentNode === x.parentNode && (() => { const a = t[i - 1].getBoundingClientRect(), b = x.getBoundingClientRect(); return !(b.top - a.bottom >= 4 || b.left - a.right >= 4); })()).map(nr),
      heraus: t.filter((x) => { const r0 = x.getBoundingClientRect(); return [...x.querySelectorAll(".pw-ic,.pw-role,.pw-desc")].some((y) => { const q = y.getBoundingClientRect(); return q.left < r0.left - 1 || q.right > r0.right + 1 || q.top < r0.top - 1 || q.bottom > r0.bottom + 1; }); }).map(nr),
      stile: [...document.querySelectorAll("#root, #root *")].flatMap((el) => [null, "::before", "::after"].map((ps) => { const c = getComputedStyle(el, ps); let z = `${el.tagName}.${el.getAttribute("class") || ""}${ps || ""} `; for (let i = 0; i < c.length; i++) if (!c[i].startsWith("--")) z += `${c[i]}:${c.getPropertyValue(c[i])};`; return z; })) };
    return aus;
  });
  await p.close(); return r;
};

describe("« Profil wählen » sous la feuille critique", () => {
  for (const breite of [320, 390, 412, 1440]) it(`${breite} : chaque tuile est mise en page, comme sous la feuille entière`, async () => {
    const k = await messen(GEN.css, breite), v = await messen(voll, breite), { stile: a, ...sicht } = k, { stile: b, ...ganz } = v;
    expect(sicht).toEqual({ n: 15, seite: false, roh: [], eng: [], niedrig: [], eckig: [], ohneAbstand: [], heraus: [] }); expect(ganz).toEqual(sicht);
    expect(a.length).toBe(b.length); expect(a.filter((x, i) => x !== b[i]).slice(0, 3)).toEqual([]);
  }, 60000);
  it("contre-épreuve : sans les règles .pw-…, l'image du Chef (15 boutons bruts)", async () => {
    const ohne = GEN.css.replace(/\.pw-/g, ".weg-"), k = await messen(ohne, 412); expect(k.roh).toHaveLength(15); expect(k.eng).toHaveLength(15); expect(k.ohneAbstand.length).toBeGreaterThan(0);
  }, 60000);
  it("le balisage de ce banc = celui de ProfilWahl dans App.jsx (mêmes classes)", () => {
    const i = APP.indexOf("function ProfilWahl("), quelle = APP.slice(i, APP.indexOf("\n}", i)), klassen = (t, re) => [...new Set([...t.matchAll(re)].flatMap((m) => m[1].split(/\s+/)))].filter((x) => x.startsWith("pw-")).sort();
    const q = klassen(quelle, /className="([^"]+)"/g); expect(i).toBeGreaterThan(0); expect(q.length).toBeGreaterThan(12);
    expect(klassen(SCHIRM, /class="([^"]+)"/g).filter((x) => !["pw-h1-gold", "pw-zug"].includes(x))).toEqual(q);
  });
  it("toute règle des écrans de démarrage est dans la feuille critique", () => {
    const da = new Set(GEN.regeln), start = alleSchluessel(voll).filter((k) => /\.(pw-|kmo-|boot\b|boot-|laedt|wtoast\b|toasts?\b)/.test(k.replace(/"[^"]*"/g, "")));   // seulement des classes : « auditmappe.laedt » entre guillemets est le nom d'une ancre, pas la classe .laedt
    expect(start.length).toBeGreaterThan(60); expect(start.filter((k) => !da.has(k))).toEqual([]);   // manque → node scripts/c2-vitesse/start-schirme.mjs --sammeln f.json, puis css-kritisch.mjs --dazu f.json
  });
});
