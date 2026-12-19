// ============================================================
//  ROUGES · 19.12.2026 — banc de fix:planspiel_einstellen_erhalten_1219 (AUS) : la ligne ouverte de l'onglet « Einstellen »
//  survit au redessin de la fiche. Constat (app-pruefen, tournée instrumentée) : le clic sur une ligne « se perd » — la fiche
//  de la ville refait son innerHTML et PL_APP.einstellenMontieren démontait la racine React (état perdu).
//  La scène joue dans Chromium (outil des bancs, _chromium.js) le vrai composant Einstellen monté par LES MÊMES instructions
//  que host/appDaten.jsx (② vérifie qu'elles y sont mot pour mot), la fiche redessinée comme planspiel.gen.js (innerHTML).
//   ① AUS (clé absente, « aus », « AN ») : après un redessin, la ligne revient à la liste (le défaut d'avant, inchangé) ;
//   ① AN : la ligne reste ouverte, la valeur choisie et le Grund gardés ; un AUTRE élément → la liste ; une seule racine ;
//   ② source : appDaten.jsx — même nombre de lignes que l'essai, 3 lignes complétées, l'expression d'avant dedans ;
//   ③ gardes. DONNÉES INVENTÉES (réglages du banc einstellen-1215).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs, { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromiumOeffnen, einSkript } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js"; import { ohneDemoNetz } from "../../__tests__/_ohneDemoNetz1219.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const BASIS = "1872d2782d";   // tête de l'essai
const APP_DATEN = "src/modules/planspiel1215/host/appDaten.jsx";
const UNMOUNT = "    try { if (app._o5 && !o5Erhalten(app, el, element)) { app._o5.unmount(); app._o5 = null; } } catch { app._o5 = null; }";
const RENDER = "    try { if (!app._o5) app._o5 = createRoot(el); o5Gemerkt(app, el, element); app._o5.render(<Einstellen element={el2} profil={profil} rechte={rechte} porten={porten} />); } catch (e) { console.error(e); }";

// L'assemblage (comme ziele-porte-1219) : la chaîne d'Einstellen tire src/supabase.js (client de la base, gardes d'hôte au
// chargement) ; dans la scène il est remplacé par un module inerte (comme vi.mock("…/supabase.js") de ziele-porte-1219) :
// aucune adresse, aucune requête — la page coupe de toute façon toute sortie.
const SUPABASE_LEER = `const nein = async () => ({ data: null, error: { message: "Banc : keine Datenbank" } });
const kette = new Proxy(function () {}, { get: (_, k) => (k === "then" ? undefined : kette), apply: () => kette });
export const UMGEBUNG = "staging"; export const IST_STAGING = true;
export const supabase = { from: () => kette, rpc: nein, channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel() {}, auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } };
export function sitzungOertlichSchliessen() {} export const supabaseSpeicher = null;`;
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".ee-1219-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  const leer = { name: "leer", load(id) { if (/[\\/]src[\\/]supabase\.js$/.test(id)) return { code: SUPABASE_LEER, moduleType: "js" };
    if (/\.json$/.test(id) && !id.startsWith("\0")) return { code: `export default ${readFileSync(id, "utf8")};`, moduleType: "js" };
    return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
    resolveId: (src, von) => (/\?(url|raw|worker|inline)(&|$)/.test(src) || (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || "").split("\\").join("/"))) ? "\0leer:" + src : null) };
  const define = { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' };
  try { return await einSkript((extra) => rolldown({ input: eingang, transform: { jsx: "react-jsx", define }, plugins: [leer, ...extra], logLevel: "silent" })); }
  finally { rmSync(dir, { recursive: true, force: true }); }
}

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import Einstellen from "src/modules/planspiel1215/host/einstellen/Einstellen.jsx";
import { o5Erhalten, o5Gemerkt } from "src/modules/planspiel1215/host/einstellen/erhalten1219.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
const ALLE = { sollRegeln: true, reglerRegeln: true, selbstDarf: true, netzLeitung: true };
const EL = {
  g3: { id: "g3", name: "Bahnhof Drei", einstellungen: [
    { key: "soll.glied.3", name: "Soll · Glied 3", art: "zahl", einheit: "%", start: 80, heute: 80, min: 1, max: 100 },
    { key: "frist.objektiv.ln_3t", name: "Frist LN", art: "zahl", einheit: "Tage", start: 3, heute: 3, min: 1, max: 30 } ] },
  g4: { id: "g4", name: "Bahnhof Vier", einstellungen: [
    { key: "soll.glied.4", name: "Soll · Glied 4", art: "zahl", einheit: "%", start: 80, heute: 80, min: 1, max: 100 } ] },
};
const app = {}; const profil = "chefin", rechte = ALLE, porten = {};
window.__wurzeln = 0;
const createRootZ = (el) => { window.__wurzeln += 1; return createRoot(el); };
// les instructions de host/appDaten.jsx (einstellenMontieren), mot pour mot (createRoot compté ici)
function montieren(el, element) {
  try { if (app._o5 && !o5Erhalten(app, el, element)) { app._o5.unmount(); app._o5 = null; } } catch { app._o5 = null; }
  if (!el) return;
  const el2 = element;
  try { if (!app._o5) app._o5 = createRootZ(el); o5Gemerkt(app, el, element); app._o5.render(h(Einstellen, { element: el2, profil, rechte, porten })); } catch (e) { console.error(e); }
}
// la fiche de la ville : innerHTML refait à chaque redessin (planspiel.gen.js, zeichnen)
window.zeichnen = (id) => { const w = document.getElementById("wurzel"); w.innerHTML = '<div class="pl-blatt"><p>Fiche ' + id + '</p><div class="pl-o5"></div></div>'; montieren(w.querySelector(".pl-o5"), EL[id]); };
window.karte = (k) => schalterLeserSetzen(() => k);
`;

let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 180000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

async function spielen(karte) {
  const p = await C.seite(skript);
  const bereit = await p.evaluate(() => ({ karte: typeof window.karte, fehler: window.__buendelFehler || null }));
  if (bereit.karte !== "function") throw new Error(`scène non chargée : ${JSON.stringify(bereit)} ${JSON.stringify(p.fehler)}`);
  await p.evaluate((k) => { window.karte(k); window.zeichnen("g3"); }, karte);
  await p.waitForSelector('button[data-key="soll.glied.3"]');
  await p.click('button[data-key="soll.glied.3"]');
  await p.waitForSelector('[data-einstellen][data-key="soll.glied.3"]');
  await p.click('[data-einstellen][data-key="soll.glied.3"] button[aria-label="mehr"]');
  const vorher = await p.textContent("[data-wert]");
  await p.evaluate(() => window.zeichnen("g3"));   // le redessin de la même fiche
  await p.waitForTimeout(150);
  const r = await p.evaluate(() => ({ offen: (document.querySelector("[data-einstellen][data-key]") || { dataset: {} }).dataset.key || null,
    wert: (document.querySelector("[data-wert]") || {}).textContent || null, bloecke: document.querySelectorAll("[data-einstellen]").length,
    o5: document.querySelectorAll(".pl-o5").length, wurzeln: window.__wurzeln }));
  await p.evaluate(() => window.zeichnen("g4"));   // un autre élément
  await p.waitForTimeout(150);
  r.andere = await p.evaluate(() => ({ offen: (document.querySelector("[data-einstellen][data-key]") || { dataset: {} }).dataset.key || null, liste: [...document.querySelectorAll("[data-einstellen] button[data-key]")].map((b) => b.dataset.key), wurzeln: window.__wurzeln }));
  r.vorher = vorher; r.fehler = p.fehler; await p.close(); return r;
}

describe("fix:planspiel_einstellen_erhalten_1219 · Chromium", () => {
  it("① AUS (absente, « aus », « AN ») : après le redessin, la ligne revient à la liste — l'écran d'avant", async (ctx) => {
    if (C.grund) return ctx.skip();
    for (const k of [{}, { "fix:planspiel_einstellen_erhalten_1219": "aus" }, { "fix:planspiel_einstellen_erhalten_1219": "AN" }]) {
      const r = await spielen(k);
      expect(r.fehler, JSON.stringify(k)).toEqual([]);
      expect(r.offen, JSON.stringify(k)).toBeNull();
      expect(r.wurzeln, JSON.stringify(k)).toBe(2);   // démontée puis une nouvelle racine
      expect(r.andere.liste).toEqual(["soll.glied.4"]);
    }
  }, 120000);

  it("① AN : la ligne reste ouverte, la valeur choisie gardée ; une seule racine ; un autre élément → la liste", async (ctx) => {
    if (C.grund) return ctx.skip();
    const r = await spielen({ "fix:planspiel_einstellen_erhalten_1219": "an" });
    expect(r.fehler).toEqual([]);
    expect(r.offen).toBe("soll.glied.3");
    expect(r.wert).toBe(r.vorher);
    expect(r.vorher).not.toBe("80 %");   // « mehr » a bien changé la valeur avant le redessin
    expect(r.bloecke).toBe(1); expect(r.o5).toBe(1);
    expect(r.wurzeln).toBe(1);
    expect(r.andere.offen).toBeNull(); expect(r.andere.liste).toEqual(["soll.glied.4"]); expect(r.andere.wurzeln).toBe(2);
  }, 120000);
});

describe("fix:planspiel_einstellen_erhalten_1219 · source et gardes", () => {
  it("② appDaten.jsx : même nombre de lignes que l'essai, 3 lignes complétées, les instructions d'avant dedans", () => {
    const alt = execFileSync("git", ["show", `${BASIS}:${APP_DATEN}`], { cwd: WURZEL, maxBuffer: 64 << 20 }).toString("utf8").split("\n");
    const neu = fs.readFileSync(path.join(WURZEL, APP_DATEN), "utf8").split("\n");
    expect(neu.length).toBe(alt.length);
    const g = neu.map((l, i) => [ohneDemoNetz(l), alt[i]]).filter(([a, b]) => a !== b);   // borné à CE lot : les fragments du lot demo_netzverlauf_1219 retirés, à l'octet
    expect(g).toHaveLength(3);
    expect(g[0][0]).toBe(`${g[0][1].replace("   // O5", ' import { o5Erhalten, o5Gemerkt } from "./einstellen/erhalten1219.js";   // O5')}`);
    expect(g[1][1]).toBe("    try { if (app._o5) { app._o5.unmount(); app._o5 = null; } } catch { app._o5 = null; }");
    expect(g[1][0].startsWith(UNMOUNT)).toBe(true);
    expect(g[2][1]).toBe("    try { app._o5 = createRoot(el); app._o5.render(<Einstellen element={el2} profil={profil} rechte={rechte} porten={porten} />); } catch (e) { console.error(e); }");
    expect(g[2][0]).toBe(RENDER);
  });

  it("③ gardes : ni paie, ni réseau, ni écriture ; fiche", () => {
    const s = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/einstellen/erhalten1219.js"), "utf8");
    expect(s).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|lohnPruefung|fetch\(|localStorage|\.rpc\(|\.insert\(|\.update\(/i);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/fix-planspiel-einstellen-erhalten-1219.md"), "utf8");
    expect(f).toContain("fix:planspiel_einstellen_erhalten_1219"); expect(f).toMatch(/Empfehlung: an/); expect(f).toMatch(/\*\*Rückweg\*\* :/); expect(f).toMatch(/\*\*Profil\*\* :/);
  });
});
