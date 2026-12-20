// ============================================================
//  PLANSPIEL 1215 — BANC DE SÉCURITÉ (règle REPRISE du 15.12. : « la Chefin ne doit plus jamais voir un chiffre faux »).
//  Dans l'app, la ville ne montre que ce que les lecteurs ont lu ; aucune valeur de la maquette qui diffère de la prod.
//  Méthode : la liste fixtures/verboten-1215.json (valeurs maquette ≠ prod, tirées de l'audit befund-profile.json et de
//  FOND-V23.md : 75 motifs, chacun vérifié absent du code de l'app) ; plus « Übungswelt » / « (erfunden) ».
//  Rendu parcouru, pour chaque profil : l'accueil, les 5 questions, CHAQUE élément du dessin dans ses 4 onglets, les deux
//  visites (Rundgang, Der Regelkreis) pas à pas. Aucun motif ne doit apparaître dans le texte rendu.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
// une entrée « aufgehoben » (avec sa raison) ne compte plus : décision écrite de REPRISE
const VERBOTEN = JSON.parse(fs.readFileSync(path.join(HIER, "fixtures/verboten-1215.json"), "utf8")).eintraege.filter((e) => !e.aufgehoben);
const IMMER = [{ id: "uebungswelt", muster: "Übungswelt" }, { id: "erfunden", muster: "\\(erfunden\\)" }, { id: "baustelle-erfunden", muster: "Baustelle [ABC] \\(erfunden\\)" },
  // HOTFIX 16.12 (Chefin) : plus aucun chantier inventé dans l'app, même sans « (erfunden) »
  { id: "baustelle-abc", muster: "Baustellen? [ABC]\\b|Baustellen A · B · C" }];
let server, browser, basis;
beforeAll(async () => {
  const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue (comme c3/rebase-planspiel-relais-boden)
  server = await createServer({ root: WURZEL, plugins: [paieAttrappe()], configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function alleTexte(p, zusatz = "") {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message));
  // PUPITRE 1217 : une couche de la ville qui tombe ne lève pas (kern.js l'attrape et l'écrit en console) : comptée aussi
  page.on("console", (m) => { if (zusatz && m.type() === "error" && /TypeError|ReferenceError|RangeError|is not a function|Cannot read/.test(m.text())) fehler.push(`console: ${m.text().slice(0, 200)}`); });
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
  await page.goto(`${basis}${SEITE}?p=${p}&an=1${zusatz}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  const porte = await page.evaluate(() => (window.__porteA61 ? window.__porteA61() : null));   // I157e (A61)
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true && window.PL_APP && window.PL_APP.lesen, null, { timeout: 90000 });
  await page.waitForTimeout(800);
  const texte = await page.evaluate((mitIds) => {
    const W = document.querySelector(".ps1215"), T = [["start", W.innerText]];
    for (const f of ["ueberblick", "laeuft", "platz", "wenn", "stellen"]) { window.PL_SEITE.frage(f, true); T.push([`frage:${f}`, W.innerText]); }
    window.PL_SEITE.frage(null);
    for (const id of window.PL.ids()) for (const r of ["was", "passiert", "stellen", "wenn"]) {
      try { window.PL.blatt.oeffnen(id, r); const b = W.querySelector(".pl-blatt"); T.push([`${id}:${r}`, b ? b.innerText : ""]); } catch (e) { T.push([`${id}:${r}`, `FEHLER ${e.message}`]); }
    }
    window.PL.blatt.schliessen();
    for (const k of ["tour", "kreis"]) {
      try {
        window.PL.ruf("spiel", k); let n = 0;
        while (n < 80) { const sp = W.querySelector(".pl-spiel"); T.push([`${k}#${n}`, sp ? sp.innerText : ""]); const w = W.querySelector('.pl-spiel [data-sp="weiter"]'); if (!w) break; w.click(); n += 1; }
        window.PL.spiel.ende();
      } catch (e) { T.push([`${k}`, `FEHLER ${e.message}`]); }
    }
    T.push(["ende", W.innerText]);
    if (mitIds) T.push(["ids", JSON.stringify(window.PL.ids())]);
    return T;
  }, !!zusatz);
  await page.close();
  return { texte, fehler, porte };
}

describe("Planspiel 1215 · Sicherheit : kein Wert der Maquette im Rendu der App", () => {
  for (const p of ["chefin", "einsatzleiter", "lohn", "master", "projektmanager", "kraftstoff", "teamleiter"]) {
    it(`${p} : aucun motif interdit, aucune erreur`, async () => {
      const { texte, fehler, porte } = await alleTexte(p);
      expect(porte, "I157e · porte A61 : faul est une fonction (et hatRecht, meineProfile)").toEqual(["function", "function", "function"]);
      expect(texte[0][1].trim().length, "I157e · écran monté, non vide").toBeGreaterThan(0);
      expect(texte.length).toBeGreaterThan(400);   // le parcours a bien couvert toute la ville
      const treffer = [];
      for (const v of [...VERBOTEN, ...IMMER]) {
        const re = new RegExp(v.muster);
        for (const [wo, t] of texte) { const m = re.exec(t || ""); if (m) { treffer.push(`${v.id} @ ${wo} : « ${t.slice(Math.max(0, m.index - 40), m.index + 50).replace(/\s+/g, " ")} »`); break; } }
      }
      expect(treffer).toEqual([]);
      expect(texte.filter(([, t]) => /^FEHLER /.test(t))).toEqual([]);
      expect(texte.filter(([, t]) => /undefined|NaN|\[object Object\]/.test(t)).map(([w]) => w)).toEqual([]);
      expect(fehler).toEqual([]);
    }, 600000);
  }
  // PUPITRE 1217 (clé planspiel:pupitre_1217 AN) : la ville sans les anciens Modelle v1 (app.ohneAlt) — même parcours entier
  it("chefin · pupitre AN : aucun motif interdit, aucune erreur (console comprise), aucun ancien Ablauf dans la ville", async () => {
    const { texte, fehler, porte } = await alleTexte("chefin", "&pult=1");
    expect(porte, "I157e · porte A61 : faul est une fonction (et hatRecht, meineProfile)").toEqual(["function", "function", "function"]);
    expect(texte[0][1].trim().length, "I157e · écran monté, non vide").toBeGreaterThan(0);
    expect(texte.length).toBeGreaterThan(400);
    const treffer = [];
    for (const v of [...VERBOTEN, ...IMMER]) {
      const re = new RegExp(v.muster);
      for (const [wo, t] of texte) { if (wo === "ids") continue; const m = re.exec(t || ""); if (m) { treffer.push(`${v.id} @ ${wo}`); break; } }
    }
    expect(treffer).toEqual([]);
    expect(texte.filter(([, t]) => /^FEHLER /.test(t))).toEqual([]);
    expect(texte.filter(([w, t]) => w !== "ids" && /undefined|NaN|\[object Object\]/.test(t)).map(([w]) => w)).toEqual([]);
    expect(fehler).toEqual([]);
    const ALT = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/lib/altWeg1217.gen.json"), "utf8")).alt;
    const ids = JSON.parse(texte.find(([w]) => w === "ids")[1]);
    expect(ids.filter((id) => /^abl\./.test(id) && ALT.includes(id.slice(4)))).toEqual([]);
  }, 600000);
  it("mitarbeiter : le Planspiel est absent (aucun onglet, aucune ville)", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
    await page.goto(`${basis}${SEITE}?p=mitarbeiter&an=1`, { timeout: 120000 });
    await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
    expect(await page.evaluate(() => (window.__porteA61 ? window.__porteA61() : null)), "I157e · porte A61").toEqual(["function", "function", "function"]);
    expect((await page.locator('[data-anker="mein-zwilling"]').innerText()).trim().length, "I157e · écran monté, non vide").toBeGreaterThan(0);
    expect(await page.locator('[data-geste="planspiel-reiter-planspiel"]').count()).toBe(0);
    expect(await page.evaluate(() => !!document.querySelector(".ps1215") || !!window.PL_APP)).toBe(false);
    await page.close();
  }, 300000);
});
