// PLANSPIEL 1222 · bild/ — la ville allumée, dans Chromium (scène scripts/planspiel-plan-1222/szene, DONNÉES INVENTÉES, réseau coupé) :
//  ① 1440 et 390 : aucune étiquette sur une autre, coupée ou sous un panneau ; valeurs des gares, ponts, anneau ; tout ce qui était là reste ;
//  ② la fiche dit la même valeur que la gare ; un morceau du registre s'ajoute sans remplacer ; une Schicht allume ses liens (T1) ;
//  ③ un fait nouveau change l'étiquette sans recharger (T4) ; ④ clé AUS : ni marque, ni feuille, ni place.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../../..");
const KEY = "planspiel:plan_konzept_1222";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: DEPOT, configFile: path.join(DEPOT, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = `http://127.0.0.1:${server.httpServer.address().port}`; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function stadt(breite, q) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" }), p = await ctx.newPage();
  await p.route("**/*", (x) => { const u = new URL(x.request().url()); return u.hostname === "127.0.0.1" || /^(data|blob):$/.test(u.protocol) ? x.continue() : x.abort(); });
  await p.goto(`${basis}/scripts/planspiel-plan-1222/szene/plan.html?p=chefin&alle=1${q}`, { timeout: 90000 });
  await p.click('[data-geste="planspiel-reiter-planspiel"]', { timeout: 90000 }); await p.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  if (q.includes(KEY)) await p.waitForFunction(() => document.querySelector(".plan1222 .chip"), null, { timeout: 60000 });
  // Fusion h94 : avec la clé, la première ouverture arrive sur « Mein Platz » (profile/stadt.jsx#empfangen). Ce banc mesure la VILLE : le panneau est fermé comme à la main.
  if (q.includes(KEY)) { const zu = p.locator(".ps1215-tor .pl-seite:not([hidden]) .pl-zu").first(); await zu.waitFor({ state: "visible", timeout: 30000 }); await zu.click(); await p.waitForFunction(() => { const s = document.querySelector(".ps1215-tor .pl-seite"); return !s || s.hidden || getComputedStyle(s).display === "none"; }, null, { timeout: 15000 }); }
  const lage = () => p.evaluate(() => [".pl-kopf", ".pl-werk", ".pl-zeit", "#pl-buehne"].map((x) => { const n = document.querySelector(`.ps1215-tor ${x}`), r = n && n.getBoundingClientRect(); return r ? [r.left, r.top, r.right, r.bottom].map(Math.round).join() : "-"; }).join("|"));
  if (q.includes(KEY)) await p.waitForSelector(".pl-frage .pl-blatt-i", { timeout: 60000 });   // profile/ : « Mein Platz » s'ouvre à la connexion, une fois
  await p.waitForTimeout(1500); for (let i = 0, alt = "", gleich = 0; i < 40 && gleich < 3; i += 1) { const neu = await lage(); gleich = neu === alt ? gleich + 1 : 0; alt = neu; await p.waitForTimeout(500); }   // l'en-tête se remplit pendant les lectures : mesurer quand il ne bouge plus
  return { p, zu: () => ctx.close() };
}
const einmal = (p) => p.evaluate(() => {
  const K = document.querySelector("#pl-buehne").getBoundingClientRect(), da = (n) => getComputedStyle(n).display !== "none" && n.getBoundingClientRect().width > 1;
  const L = [...document.querySelectorAll("#pl-buehne .chip")].filter(da).map((n) => ({ t: [...n.querySelectorAll("text")].map((x) => x.textContent).join(" "), r: n.getBoundingClientRect(), o: n.dataset.o }));
  const auf = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1, f = [];
  const P = [".pl-titel", ".pl-werk", ".pl-fragen", ".pl-zeichen", ".pl-zeit", ".pl-seit-platz", ".pl-seite", ".pl-start", ".seg2"].map((s) => document.querySelector(`.ps1215-tor ${s}`)).filter((n) => n && !n.hidden && da(n)).map((n) => n.getBoundingClientRect());
  L.forEach((a, i) => { if (a.r.left < K.left || a.r.right > K.right) f.push(`coupée ${a.o}`); if (P.some((q) => auf(a.r, q))) f.push(`sous un panneau ${a.o}`); for (let j = 0; j < i; j += 1) if (auf(a.r, L[j].r)) f.push(`${a.o} × ${L[j].o}`); });
  const imBild = [...document.querySelectorAll("#pl-buehne .orte .o")].filter((n) => { const t = n.querySelector(".treffer"), r = t && t.getBoundingClientRect(), x = r && (r.left + r.right) / 2, y = r && r.bottom - 8; return r && r.width > 1 && x > K.left + 8 && x < K.right - 8 && y > K.top + 8 && y < K.bottom - 8; }).map((n) => n.dataset.o);
  return { f, imBild, je: Object.fromEntries(L.map((x) => [x.o, x.t])), orte: document.querySelectorAll("#pl-buehne .orte .o").length };
});
// une lecture qui arrive déplace l'en-tête : la ville a 1,5 s pour se ranger, puis elle doit RESTER rangée (relevé deux fois)
async function chips(p) { let A = await einmal(p); for (let i = 0; i < 15 && A.f.length; i += 1) { await p.waitForTimeout(100); A = await einmal(p); } await p.waitForTimeout(300); return einmal(p); }

describe("la ville d'aujourd'hui, lisible", () => {
  it("1440 : valeurs, liens, fait nouveau", async () => {
    const { p, zu } = await stadt(1440, `&an=${KEY}&teile=1`); const E = await chips(p);
    expect(E.f).toEqual([]); expect(Object.keys(E.je).filter((x) => /^(bed\.(?!gleis)|g\d$)/.test(x))).toHaveLength(15); expect(await p.locator("#pl-buehne .orte .o.aus").count()).toBe(0);   // « Mein Platz » ouvert : la ville reste entière à côté
    await p.click(".pl-frage .pl-zu"); await p.waitForTimeout(900); await p.click(".pl-start .pl-zu"); await p.waitForTimeout(700); const A = await chips(p);
    expect(A.f).toEqual([]); expect(A.je.g3).toMatch(/61,8 von 90,9 Std\. −24 Std\. · hier hakt es/); expect(A.je["zw.tuerme"]).toMatch(/Ziel: 93,8 Std\. Abweichung: −39,8 Std\./);
    expect(A.je["org.haende"]).toMatch(/4 Maßnahmen/); expect(A.je["org.vorschlag"]).toMatch(/7/); expect(A.je["org.sinne"]).toMatch(/Ergebnis/);
    expect(Object.keys(A.je).filter((x) => /^bed\./.test(x) && x !== "bed.gleis")).toHaveLength(8); expect(Object.keys(A.je).filter((x) => /^g\d$/.test(x))).toHaveLength(7);
    await p.evaluate(() => window.PL_SEITE.oeffne("g3")); await p.waitForTimeout(900);
    expect(await p.textContent(".pl-seite")).toMatch(/Bestätigt[\s\S]*Was ist das\?[\s\S]*Punkt g3[\s\S]*61,8 Std\./); expect((await chips(p)).f).toEqual([]);
    await p.evaluate(() => window.PL.blatt.schliessen()); await p.click('[data-probe="schicht"]'); await p.waitForTimeout(400);
    const L = await p.evaluate(() => ({ an: [...document.querySelectorAll("#pl-buehne .orte .o:not(.aus)")].map((n) => n.dataset.o), bz: document.querySelectorAll(".bezuege .bz").length }));
    expect(L.an).toEqual(expect.arrayContaining(["g1", "g4", "bed.fahrzeug", "prof.fuhrpark", "prof.lnb"])); expect(L.an).not.toContain("bed.material"); expect(L.bz).toBeGreaterThan(4);
    await p.evaluate(() => { const A2 = window.PL_APP, s = structuredClone(A2.planStand); s.glieder[2].verlustStunden = 16; A2.planStand = s; A2.lesen = { ...A2.lesen }; }); await p.click(".p22-pfad button"); await p.waitForTimeout(400);
    expect((await chips(p)).je.g3).toMatch(/−16 Std\./); await zu();
  }, 120000);
  it.each([1440, 390])("%i : les 8 conditions, les gares et l'anneau restent nommés ou signalés, carte d'accueil ouverte puis fermée", async (breite) => {
    const { p, zu } = await stadt(breite, `&an=${KEY}`); await p.waitForFunction(() => window.PL_APP.lesen && window.PL_APP._q, null, { timeout: 60000 }); expect((await chips(p)).f).toEqual([]);
    await p.click(".pl-frage .pl-zu"); await p.waitForTimeout(1500);   // l'accueil du profil fermé : la carte « So geht's » revient, elle n'a pas encore été vue
    expect(await p.isVisible(".pl-start")).toBe(true);
    for (const karte of ["offen", "zu"]) {
      if (karte === "zu") { await p.click(".pl-start .pl-zu"); await p.waitForTimeout(700); }
      expect(await p.evaluate(() => document.querySelector(".ps1215-tor .pl").getBoundingClientRect().top)).toBeLessThan(breite < 600 ? 260 : 160);   // la ville vient d'abord
      const A = await chips(p), muss = A.imBild.filter((x) => /^(bed\.(?!gleis)|g\d$|org\.|zw\.)/.test(x));
      expect(A.f).toEqual([]); expect(muss.filter((x) => /^bed/.test(x))).toHaveLength(8); expect(muss.filter((x) => !(x in A.je))).toEqual([]);
      if (breite === 1440) expect(muss.filter((x) => /^g\d$/.test(x))).toHaveLength(7);
    }
    await zu();
  }, 120000);
  it("390 : rien ne se recouvre ; AUS : la ville d'hier, mêmes bâtiments", async () => {
    const [an, aus] = await Promise.all([stadt(390, `&an=${KEY}`), stadt(390, "")]); const E = await chips(an.p); await an.p.click(".pl-frage .pl-zu"); await an.p.waitForTimeout(900); const A = await chips(an.p), B = await chips(aus.p);
    expect(E.f).toEqual([]); expect(A.f).toEqual([]); expect(A.je.g3).toMatch(/hier hakt es/); expect(A.orte).toBe(B.orte);
    // le journal qui arrive (ou grandit) bien après la ville : ses étiquettes s'écartent
    await an.p.evaluate(() => { const alt = document.querySelector(".pl-seit-platz"), neu = document.createElement("div"); neu.className = "pl-seit-platz"; alt.replaceWith(neu); setTimeout(() => { neu.innerHTML = '<div class="ps-seit" style="height:11rem">Verlauf</div>'; }, 300); });
    await an.p.waitForTimeout(1200); expect((await chips(an.p)).f).toEqual([]);
    expect(await aus.p.evaluate(() => [document.querySelectorAll("[data-plan1222],.plan1222,.p22-unten").length, !!document.getElementById("ps1222-plan"), typeof window.PL_APP.planStadt])).toEqual([0, false, "undefined"]);
    await Promise.all([an.zu(), aus.zu()]);
  }, 120000);
});
