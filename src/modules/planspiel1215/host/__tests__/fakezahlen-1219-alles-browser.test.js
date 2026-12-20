// ============================================================
//  HOTFIX 19.12. — fix:planspiel_keine_fakezahlen_1219 À LA SOURCE (COORD 05:59Z, le Chef : « rien d'inventé »), Chromium.
//  Scène browser/planspiel.jsx ?an=1&prod=1&fakezahlen=1 (les clés Planspiel/Leitstand AN dans la carte de prod relevée à
//  00:50Z, + la clé du correctif), 5 profils du bureau (chefin, master, teamleiter, einsatzleiter, verwaltung) :
//   · TOUT ce que la ville montre : l'écran (.ps1215 en entier, étiquettes de la ville comprises), la fiche de CHAQUE élément
//     (PL.ids() → PL_SEITE.oeffne), chaque question (laeuft, platz, stellen, ueberblick, wenn), chaque histoire (stunde, kreis,
//     profil:<p>, et celle de chaque élément qui en a une), et le texte écrit sur un canvas (fillText / strokeText interceptés) ;
//   · LISTE INTERDITE : les 75 motifs de verboten-1215 (fixtures/verboten-1215.json), les heures, pertes et lücke de daten.json
//     (« n Std. »), ses « offen » (« n offen », « n offene Fälle », « Kraftstoff (7) »…), son monde (« Übungswelt », « (erfunden) »,
//     « KW 51/2026 », « Mo 14.12., 05:30 »), la valeur d'or Z-MON-04 et les compteurs figés (zaehler) ;
//   · aucun « null », « undefined », « NaN », « [object Object] » à l'écran, aucune erreur de page ni de console (seules les deux
//     lignes du realtime sans serveur de la scène sont écartées, comme dans fakezahlen-1219-browser).
//  Clé AUS (fakezahlen=0) : la même ville montre encore ses nombres de daten.json (le banc sait les voir).
//  DONNÉES INVENTÉES : l'Übungswelt de la scène ; seule l'ABSENCE de ses nombres est vérifiée, clé AN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const json = (p) => JSON.parse(fs.readFileSync(path.join(WURZEL, p), "utf8"));
const D = json("docs/planspiel-1215/daten.json"), ZR = json("docs/planspiel-1215/zahlen-register.json");
// une entrée « aufgehoben » (avec sa raison) ne compte plus : décision écrite de REPRISE (comme planspiel-1215-sicherheit)
const VERBOTEN = json("src/modules/planspiel1215/host/__tests__/fixtures/verboten-1215.json").eintraege.filter((e) => !e.aufgehoben);

// ---------- la liste interdite, lue dans les fichiers du monde d'exercice ----------
const de = (x) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const STUNDEN = new Set();
const std = (x) => { if (typeof x === "number" && x !== 0) STUNDEN.add(de(x)); };
D.kette.glieder.forEach((g) => { std(g.stunden); std(g.wirksam); std(g.verlust); });
std(D.kette.luecke);
D.kette.projekte.forEach((p) => { std(p.luecke); std(p.basis); std(p.ende); p.glieder.forEach((g) => { std(g.stunden); std(g.wirksam); std(g.verlust); }); });
D.bedingungen.forEach((b) => std(b.stunden));
Object.values((D.gewichte && D.gewichte.werte) || {}).forEach((w) => { std(w.soll_h); std(w.ist_h); std(w.verlust_h); });
const EINZAHL = { "offene Fälle": "offener Fall", "Belege ohne Betrag": "Beleg ohne Betrag", "Störungen": "Störung" };
const gold = ZR.zeilen.find((z) => z.id === "Z-MON-04");
const Z = D.listen.zaehler;
const MUSTER = [
  ...[...STUNDEN].map((v) => ({ id: `daten.std ${v}`, re: new RegExp(`(?<![\\d,.])${esc(v)}\\s*Std\\b`) })),
  // une heure décimale de daten.json (« 280,5 », « 127,5 »…) ne peut venir d'aucune donnée réelle par hasard : interdite même sans unité
  ...[...STUNDEN].filter((v) => v.includes(",")).map((v) => ({ id: `daten.std.nackt ${v}`, re: new RegExp(`(?<![\\d,.])${esc(v)}(?![\\d])`) })),
  ...D.bedingungen.filter((b) => b.offen > 0).flatMap((b) => [
    { id: `daten.offen ${b.key}`, re: new RegExp(`(?<![\\d,.])${b.offen}\\s+(offen|${esc(b.einheit)}|${esc(EINZAHL[b.einheit] || b.einheit)})\\b`) },
    { id: `daten.offen.label ${b.key}`, re: new RegExp(`${esc(b.label)}\\s*\\(${b.offen}\\)`) },
  ]),
  { id: "daten.welt", re: /Übungswelt|\(erfunden\)|KW 51\/2026|Mo 14\.12\., 05:30/ },
  ...(gold ? [{ id: "gold Z-MON-04", re: new RegExp(esc(gold.gold.anzeige)) }] : []),
  { id: "zaehler", re: new RegExp(`(?<![\\d,.])(${[Z.katalog.ist, Z.schalter.ist, Z.schalter.konzept].join("|")})(?![\\d,])|\\b${Z.signale.ist} Signal|\\b${Z.funktionen.ist} Funktion|\\b(${Z.module.ist}|${Z.module.konzept}) Modul|\\b${Z.ablaeufe.ist} Abl[äa]uf|\\b${Z.ketten.ist} Kette|\\b${Z.starter.ist} Starter`) },
  ...VERBOTEN.map((v) => ({ id: `verboten ${v.id}`, re: new RegExp(v.muster) })),
  { id: "artefakt", re: /\bnull\b|\bundefined\b|\bNaN\b|\[object Object\]/ },
];
// un même nombre peut être une vraie règle de l'app : « Dringlichkeit vor Schichtbeginn 72 Std. » = la Vorwarnung du moteur réel
// (docs/planspiel-1215/stadt/motor-echt.gen.js:327, hier: 72), pas les 72 Std. de la Baustelle B de daten.json
const ECHT = [/Dringlichkeit vor Schichtbeginn\s*$/];
const treffer = (texte) => {
  const out = [];
  for (const [wo, t] of texte) for (const m of MUSTER) { const r = m.re.exec(t); if (r && /^daten\.std /.test(m.id) && ECHT.some((e) => e.test(t.slice(Math.max(0, r.index - 60), r.index)))) continue; if (r) out.push(`${m.id} @ ${wo} : « ${t.slice(Math.max(0, r.index - 40), r.index + r[0].length + 20).replace(/\s+/g, " ")} »`); }
  return out;
};

let server, browser, basis;
beforeAll(async () => {
  const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue (comme c3/rebase-planspiel-relais-boden)
  server = await createServer({ root: WURZEL, plugins: [paieAttrappe()], configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const SCENE_OHNE_REALTIME = [
  /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/v1\/websocket\?[^']*' failed: Error in connection establishment: net::ERR_UNSAFE_PORT$/,
  /^\[realtime\] [a-z_]+ : Kanal abgewiesen \(CHANNEL_ERROR\) — Echtzeit tot, Daten laufen nur noch über das 15-s-Netz channel error: transport failure$/,
];
const oeffnen = async ({ profil = "chefin", breite = 1280, fake = "1" } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 } });
  const page = await context.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !SCENE_OHNE_REALTIME.some((r) => r.test(m.text()))) fehler.push(m.text()); });
  // le texte écrit sur un canvas : fillText / strokeText interceptés avant la ville
  await page.addInitScript(() => {
    const T = (window.__canvasTexte = []);
    for (const P of [window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype, window.OffscreenCanvasRenderingContext2D && OffscreenCanvasRenderingContext2D.prototype].filter(Boolean)) {
      for (const f of ["fillText", "strokeText"]) { const alt = P[f]; P[f] = function (t, ...a) { T.push(String(t)); return alt.call(this, t, ...a); }; }
    }
  });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${profil}&an=1&prod=1&fakezahlen=${fake}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.lesen), null, { timeout: 90000 });   // l'état APRÈS les lectures (la fenêtre : fakezahlen-1219-browser ④)
  await page.waitForTimeout(800);
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(200); }
  return { context, page, fehler };
};

/** Tout le texte que la ville montre : l'écran, chaque fiche, chaque question, chaque histoire, le canvas. */
const allesLesen = (page) => page.evaluate(async () => {
  const T = [], ruhe = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  const sicht = () => { const s = document.querySelector(".ps1215"); return s ? s.innerText || s.textContent || "" : ""; };
  const svg = () => [...document.querySelectorAll(".ps1215 svg text")].map((t) => t.textContent).join(" · ");
  const seite = () => [...document.querySelectorAll(".pl-seite:not([hidden]), .pl-fragen:not([hidden])")].map((e) => e.innerText || e.textContent || "").join(" · ");
  const SPIELE = new Set(), spiele = () => document.querySelectorAll("[data-spiel]").forEach((b) => SPIELE.add(b.getAttribute("data-spiel")));
  T.push(["écran", sicht()], ["ville", svg()]); spiele();
  const ids = (window.PL && window.PL.ids ? window.PL.ids() : []) || [];
  for (const id of ids) { try { window.PL_SEITE.oeffne(id); } catch (e) { T.push([`fiche ${id}`, `FEHLER ${e && e.message}`]); continue; } await ruhe(); T.push([`fiche ${id}`, seite()], [`ville ${id}`, svg()]); spiele(); }
  for (const f of ["laeuft", "platz", "stellen", "ueberblick", "wenn"]) { try { window.PL_SEITE.frage(f); } catch (e) { T.push([`frage ${f}`, `FEHLER ${e && e.message}`]); continue; } await ruhe(); T.push([`frage ${f}`, seite() + " · " + sicht()]); spiele(); }
  // les histoires que la ville PROPOSE (un bouton data-spiel vu à l'écran, dans une fiche ou une question), et leurs suites
  // + les histoires bâties sur la chaîne (stunde, kreis, tour) et celle de chaque profil de la ville, même sans bouton à l'écran :
  // affichées par le même lecteur, elles ne doivent porter aucun nombre de daten.json non plus
  const G = window.PL && window.PL.spiel && window.PL.spiel.geschichte, kenn = [...new Set([...SPIELE, "stunde", "kreis", "tour", ...ids.filter((i) => /^prof\./.test(i)).map((i) => `profil:${i.slice(5)}`)])];
  // chaque histoire telle que le lecteur de l'app l'AFFICHE (PL.spiel.start, étape par étape : .pl-spiel après le nettoyage de
  // l'app, et les états posés sur la ville), avec ses suites (« folge »)
  const spielText = () => { const e = document.querySelector(".pl-spiel"); return e && !e.hidden ? e.innerText || e.textContent || "" : ""; };
  if (G) for (const k of kenn) {
    let ok = false; try { ok = window.PL.spiel.start(k); } catch (e) { T.push([`histoire ${k}`, `FEHLER ${e && e.message}`]); continue; }
    if (!ok) continue; await ruhe();
    for (let n = 0; n < 40; n += 1) {
      const L = window.PL.spiel.lauf(); if (!L) break; const vor = L.i;
      T.push([`histoire ${k} · ${n + 1}`, spielText() + " · " + svg()]);
      (L.schritte[L.i].folge || []).forEach((f) => { if (f && f.spiel && !kenn.includes(f.spiel)) kenn.push(f.spiel); });
      window.PL.spiel.taste({ key: "ArrowRight" }); await ruhe();
      const L2 = window.PL.spiel.lauf(); if (!L2 || L2.i === vor) break;
    }
    try { window.PL.spiel.ende(); } catch (e) { /* déjà fermée */ } await ruhe();
  }
  T.push(["canvas", (window.__canvasTexte || []).join(" · ")]);
  return { T, ids: ids.length, histoires: kenn.length };
});

describe("HOTFIX 19.12. · fix:planspiel_keine_fakezahlen_1219 à la source · Chromium · tout ce que la ville montre", () => {
  it("clé AUS : la même lecture voit encore les nombres de daten.json (le banc sait les voir)", async () => {
    const { context, page } = await oeffnen({ fake: "0" });
    try {
      const r = await allesLesen(page);
      const t = treffer(r.T).filter((x) => /^daten\./.test(x));
      expect(t.length, "clé AUS : aucun nombre de daten.json vu — le banc serait aveugle").toBeGreaterThan(0);
    } finally { await context.close(); }
  }, 600000);

  for (const profil of ["chefin", "master", "teamleiter", "einsatzleiter", "verwaltung"]) for (const breite of [1280, 390]) {
    it(`clé AN · ${profil} · ${breite} : 0 nombre de daten.json, 0 motif interdit, 0 artefact, 0 erreur (écran, fiches, questions, histoires, canvas)`, async () => {
      const { context, page, fehler } = await oeffnen({ profil, breite });
      try {
        expect(await page.evaluate(() => window.PL.ohneFakezahlen())).toBe(true);
        const r = await allesLesen(page);
        expect(r.ids, "la ville a des éléments").toBeGreaterThan(50);
        if (process.env.FAKE_BERICHT) fs.appendFileSync(process.env.FAKE_BERICHT, JSON.stringify({ profil, breite, ids: r.ids, histoires: r.histoires, treffer: treffer(r.T), fehler }) + "\n");
        expect(treffer(r.T)).toEqual([]);
        expect(r.T.filter(([, t]) => /^FEHLER/.test(t))).toEqual([]);
        expect(fehler).toEqual([]);
      } finally { await context.close(); }
    }, 900000);
  }

});
