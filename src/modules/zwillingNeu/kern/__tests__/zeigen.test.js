// Après « Öffnen » : l'écran commence en haut, puis la ligne de la carte vient sous les yeux ; la personne garde la main. Vrai Chromium, données inventées.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import { createRequire } from "node:module";
import { sucheVon } from "../zeigen.js";

const { chromium } = createRequire(import.meta.url)("playwright"), CODE = fs.readFileSync(new URL("../zeigen.js", import.meta.url), "utf8");
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((x) => x && fs.existsSync(x));   // 24.12 : le Chromium de la machine d'abord
let b, ctx, p; const fehler = [];
beforeAll(async () => { b = await chromium.launch(PFAD ? { executablePath: PFAD } : {}); ctx = await b.newContext({ viewport: { width: 360, height: 780 }, hasTouch: true });
  await ctx.route("**/*", (r) => r.fulfill(r.request().url().endsWith("/zeigen.js") ? { contentType: "text/javascript", body: CODE } : { contentType: "text/html", body: "<!doctype html><body></body>" })); }, 60000);
afterAll(async () => { if (b) await b.close(); expect(fehler).toEqual([]); });
const warte = (ms) => p.waitForTimeout(ms), y = () => p.evaluate(() => Math.round(scrollY)), oben = (id) => p.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
beforeEach(async () => {
  if (p) await p.close(); p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(String(e))); await p.goto("https://app.invalid/mein_zwilling");
  await p.addScriptTag({ type: "module", content: 'import * as z from "/zeigen.js"; Object.assign(window, z);' }); await p.waitForFunction(() => !!window.zeigen);
  await p.evaluate(() => { document.body.innerHTML = '<main><li class="zn-karte" style="height:5000px">Bus 1</li></main>'; scrollTo(0, 4030);
    window.zeilen = (von, n) => Array.from({ length: n }, (_, i) => `<tr style="height:60px" ${von + i === 1 ? 'id="b"' : ""}><td>Bus ${von + i}</td></tr>`).reverse().join("");
    window.oeffne = (html) => { history.pushState(null, "", "/fzwartung"); document.body.innerHTML = `<nav>Bus 1</nav><main>${html}</main>`; }; });
});

describe("la ligne de la carte sous les yeux", () => {
  it("les mots de la carte : lieu entier, ses parties, la personne ; rien sans lieu ; « zuerst: … bis … » sans ses mots", () => {
    expect(sucheVon({ wo: "Hof, XX-UE 107", person: "P-1" })).toEqual([["P-1", "Hof, XX-UE 107"], "Hof, XX-UE 107", "Hof", "XX-UE 107", "P-1"]);
    expect(sucheVon({ wo: "Probe Hof", person: "P-Nora", ziel: { view: "dokumente" } })).toEqual([["P-Nora", "Probe Hof"], "P-Nora"]); expect(sucheVon({ wo: "P-Nora", person: "P-Nora" })).toEqual(["P-Nora"]);   // un écran de personnes : la personne, jamais un autre du même lieu
    expect(sucheVon({ wo: "zuerst: Aort, bis Do 24.12." })).toEqual(["Aort"]); for (const x of ["Aort und 5 weitere Baustellen", "Aort und 5 weitere", "Aort und 1 weiteres Fahrzeug"]) expect(sucheVon({ wo: x })).toEqual(["Aort"]); expect(sucheVon({ wo: null, person: null })).toEqual([]); expect(sucheVon(null)).toEqual([]);
    expect(sucheVon({ art: "aufgabe", was: "Einweisung vorbereiten", wo: null })).toEqual(["Einweisung vorbereiten"]);
    expect(sucheVon({ was: "Bus 5 Panne: gemeldet" })).toEqual(["Bus 5"]); expect(sucheVon({ was: "XX-UE 107: TÜV läuft ab" })).toEqual(["XX-UE 107"]);
  });
  it("le mot dans la bande de Josan au bas de la page ne compte pas : la vraie ligne, sinon rien", async () => {
    const r = await p.evaluate(() => { const id = (e) => e && (e.id || e.tagName), band = '<section data-anker="josan-band"><button><span id="band">Projekt Zwei · Los 2</span></button></section>', mote = ["Projekt Zwei · Los 2", "Projekt Zwei"];
      oeffne(`<div id="echt">Projekt Zwei</div>${band}`); const a = id(zeileMit(document.body, mote)); oeffne(band); return [a, id(zeileMit(document.body, mote))]; });
    expect(r).toEqual(["echt", null]);
  });
  it("personne et Baustelle : la ligne qui porte les deux ; un autre de la même Baustelle ne compte pas (« Nachweis öffnen », Administrator)", async () => {
    const r = await p.evaluate(() => { const id = (e) => e && (e.id || e.tagName), tr = (i, w, o) => `<table><tr id="${i}"><td>${w}</td><td>${o}</td></tr></table>`;
      oeffne(tr("falsch", "P-Falk", "Probe Hof") + tr("woanders", "P-Nora", "Aort") + tr("beide", "P-Nora", "Probe Hof")); const a = id(zeileMit(document.body, [["P-Nora", "Probe Hof"]]));
      oeffne(tr("falsch", "P-Falk", "Probe Hof") + tr("nora", "P-Nora", "Aort")); return [a, id(zeileMit(document.body, [["P-Nora", "Probe Hof"]])), id(zeileMit(document.body, [["P-Nora", "Probe Hof"], "P-Nora", "Probe Hof"]))]; });
    expect(r).toEqual(["beide", null, "nora"]);
  });
  it("un lien avec une semaine change l'adresse avant l'appel : la ligne vient quand même ; tant que la Lage est là, on attend", async () => {
    await p.evaluate(() => { const von = location.pathname; history.pushState(null, "", "/plan/kw52-2026"); document.body.innerHTML = '<main><ul class="lgn-ursachen"><li id="lage">Bus 1</li></ul></main>'; zeigen(["Bus 1"], { von }); });
    await warte(300); expect(await p.evaluate(() => document.querySelectorAll("[data-suchziel]").length)).toBe(0);
    await p.evaluate(() => { document.body.innerHTML = `<main><div style="height:3000px"></div><b id="b">Bus 1</b></main>`; }); await warte(400); const o = await oben("b"); expect(o).toBeGreaterThan(0); expect(o).toBeLessThan(780);
  });
  it("le nom dans une cellule collée au bord de son tableau (Dokumente, Übersicht) : la ligne compte", async () => {
    expect(await p.evaluate(() => { oeffne('<table><tr id="z"><td style="position:sticky;left:0">P-Nora</td><td>gültig</td></tr></table>'); const e = zeileMit(document.body, ["P-Nora"]); return e && e.id; })).toBe("z");
  });
  it("un endroit nommé : la ligne s'y cherche, sinon l'endroit lui-même, ce qui est replié s'ouvre ; un endroit que l'écran ne porte pas : les mots", async () => {
    const lauf = (html, mote, ort) => p.evaluate(async ([h, m, o]) => { history.pushState(null, "", "/mein_zwilling"); let auf = 0; zeigen(m, { ort: o, falten: () => { auf += 1; } }); oeffne(h); await new Promise((r) => setTimeout(r, 1100)); const e = document.querySelector("[data-suchziel]"); return [e && e.id, auf]; }, [html, mote, ort]);
    const ort = (innen) => `<table><tr id="oben"><td>P-Nora</td></tr></table><div style="height:3000px"></div><section id="ort" data-anker="stamm.rechte">Rechte<table>${innen}</table></section>`;
    expect(await lauf(ort('<tr id="drin"><td>P-Nora</td></tr>'), ["P-Nora"], "stamm.rechte")).toEqual(["drin", 1]);
    expect(await lauf(ort(""), ["P-Nora"], "stamm.rechte")).toEqual(["ort", 1]); const o = await oben("ort"); expect(o).toBeGreaterThanOrEqual(0); expect(o).toBeLessThan(780);
    expect(await lauf(ort(""), ["P-Nora"], "gibt.es.nicht")).toEqual(["oben", 0]);
  });
  it("mot entier, ligne de liste avant un titre, jamais le menu ni une ligne cachée", async () => {
    const r = await p.evaluate(() => { const id = (e) => e && (e.id || e.tagName); oeffne(`<h2>Bus 1 und andere</h2><table>${zeilen(1, 14)}</table>`); const a = [id(zeileMit(document.body, ["Bus 1"])), id(zeileMit(document.body, ["Bus 99"]))];
      oeffne('<div style="position:fixed;bottom:0"><li>Bus 1</li></div><ul style="visibility:hidden"><li>Bus 1</li></ul><ul><li id="x" style="display:none">Bus 1</li><li id="y">bus  1</li></ul>'); return [...a, id(zeileMit(document.body, ["Bus 1"]))]; });
    expect(r).toEqual(["b", null, "y"]);
  });
  it("une colonne de noms collée sur le côté compte, une barre collée en haut non", async () => {
    const r = await p.evaluate(() => { oeffne('<div style="position:sticky;top:0"><li id="b">Kim Probe</li></div><table><tr id="z"><td style="position:sticky;left:0">Kim Probe</td><td>1</td></tr></table>'); return (zeileMit(document.body, ["Kim Probe"]) || {}).id; });
    expect(r).toBe("z");
  });
  it("attend l'écran demandé, monte en haut, puis montre la ligne quand la liste arrive", async () => {
    await p.evaluate(() => { zeigen(["Bus 1"]); }); await warte(400); expect(await y()).toBe(4030);
    await p.evaluate(() => oeffne('<p style="height:6000px">Wird geladen</p>')); await warte(400); expect(await y()).toBe(0);
    await p.evaluate(() => { document.querySelector("main").innerHTML = `<table>${zeilen(1, 80)}</table>`; }); await warte(400);
    const o = await oben("b"); expect(o).toBeGreaterThan(0); expect(o).toBeLessThan(780); expect(await p.evaluate(() => document.getElementById("b").dataset.suchziel)).toBe("an");
  });
  it("rangée dans une liste fermée : elle s'ouvre, mais seulement si rien de visible ne porte le mot", async () => {
    const zu = `<details><summary>Alle 30</summary><table>${"<tr style='height:60px'><td>Zug</td></tr>".repeat(30)}<tr id="b" style="height:60px"><td>Bus 1</td></tr></table></details>`, auf = () => p.evaluate(() => document.querySelector("details").open);
    await p.evaluate((h) => { zeigen(["Bus 1"]); oeffne(h); }, zu); await warte(500); expect(await auf()).toBe(false); await warte(1600); expect(await auf()).toBe(true); const o = await oben("b"); expect(o).toBeGreaterThan(0); expect(o).toBeLessThan(780);
    await p.evaluate((h) => { history.pushState(null, "", "/x"); zeigen(["Bus 1"]); oeffne(`<p>Bus 1</p>${h}`); }, zu); await warte(2200); expect(await auf()).toBe(false);
  });
  it("ce qui se remplit au-dessus ne la chasse pas ; une fois calme, la page n'est plus touchée", async () => {
    await p.evaluate(() => { zeigen(["Bus 1"]); oeffne(`<div id="v"></div><table>${zeilen(1, 80)}</table>`); }); await warte(300);
    await p.evaluate(() => { document.documentElement.style.overflowAnchor = "none"; document.getElementById("v").style.height = "3000px"; }); await warte(400);
    const o = await oben("b"); expect(o).toBeGreaterThanOrEqual(0); expect(o).toBeLessThan(780);
    await warte(1700); await p.evaluate(() => scrollTo(0, 0)); await warte(400); expect(await y()).toBe(0);
  });
  it("le mot le plus précis gagne, même s'il arrive après : la personne d'en bas ne garde pas la page (Teamleiter, « Nachweis öffnen »)", async () => {
    await p.evaluate(() => { zeigen(["Probe Hof", "P-Nora"]); oeffne('<div id="v"></div><div style="height:3000px"></div><span id="n">P-Nora</span><div style="height:900px"></div>'); });
    await warte(300); expect(await y()).toBe(0); await warte(700); expect(await oben("n")).toBeLessThan(780);   // rien de plus précis : la personne
    await p.evaluate(() => { document.getElementById("v").innerHTML = '<div style="height:1500px"></div><b id="h">Probe Hof</b>'; }); await warte(400);
    const o = await oben("h"); expect(o).toBeGreaterThan(0); expect(o).toBeLessThan(780); expect(await p.evaluate(() => document.getElementById("h").dataset.suchziel)).toBe("an");
    await warte(1700); await p.evaluate(() => scrollTo(0, 0)); await warte(400); expect(await y()).toBe(0);
  });
  it("une section demandée (`stelle`) : tenue sous l'en-tête pendant que la page grandit, puis plus rien ne bouge", async () => {
    await p.evaluate(() => { oeffne('<div id="v" style="height:2000px"></div><section id="b" class="mx-card" style="height:500px"><h3 style="height:200px">Titel</h3><button data-anker="mein-teil">Speichern</button></section><div style="height:3000px"></div>'); document.documentElement.style.overflowAnchor = "none"; zeigen([], { stelle: "mein-teil" }); }); await warte(300); expect(await oben("b")).toBe(96);
    await p.evaluate(() => { document.getElementById("v").style.height = "4000px"; }); await warte(300); expect(await oben("b")).toBe(96);
    await warte(1900); await p.evaluate(() => scrollTo(0, 0)); await warte(400); expect(await y()).toBe(0);
  });
  it("un lien avec une semaine change l'adresse avant l'appel : la ligne vient quand même ; tant que les cartes sont là, on attend", async () => {
    await p.evaluate(() => { const von = location.pathname; history.pushState(null, "", "/plan/kw52-2026"); zeigen(["Bus 1"], { von }); });
    await warte(300); expect(await p.evaluate(() => document.querySelectorAll("[data-suchziel]").length)).toBe(0);
    await p.evaluate(() => { document.body.innerHTML = `<main><div style="height:3000px"></div><b id="b">Bus 1</b></main>`; }); await warte(400); const o = await oben("b"); expect(o).toBeGreaterThan(0); expect(o).toBeLessThan(780);
  });
  it("la personne touche : plus rien ne bouge ; rien de trouvé : la page reste en haut ; un ancrage de l'app : on ne remonte pas", async () => {
    await p.evaluate(() => { zeigen(["Bus 1"]); oeffne("<p>leer</p>"); }); await warte(300); await p.touchscreen.tap(50, 50); await p.evaluate(() => { document.querySelector("main").innerHTML = `<table>${zeilen(1, 80)}</table>`; }); await warte(400); expect(await y()).toBe(0);
    await p.evaluate(() => { history.pushState(null, "", "/x"); zeigen(["Zug 9"]); oeffne(`<table>${zeilen(1, 80)}</table>`); }); await warte(400); expect(await y()).toBe(0);
    await p.evaluate(() => { history.pushState(null, "", "/x"); zeigen([], { anker: true }); oeffne(`<table>${zeilen(1, 80)}</table>`); scrollTo(0, 900); }); await warte(400); expect(await y()).toBe(900);
  });
  it("der Ort, den die Regel kennt, nur wenn sonst nichts gefunden ist ; gibt es ihn nicht : die Seite bleibt oben", async () => {
    const h = `<p style="height:4000px">viel</p><div class="kf" id="k" data-anker="regel.ort">Position</div><p style="height:900px"></p>`;
    await p.evaluate((x) => { scrollTo(0, 500); zeigen([], { sonst: ["regel.ort"] }); oeffne(x); }, h); await warte(400); expect(await y()).toBe(0); await warte(3000); expect(await oben("k")).toBeLessThan(780); expect(await oben("k")).toBeGreaterThan(0);
    await p.evaluate((x) => { history.pushState(null, "", "/x"); zeigen([], { sonst: ["regel.fehlt"] }); oeffne(x); }, h); await warte(3500); expect(await y()).toBe(0);
  }, 20000);
  const antraege = (ids, mehr = "") => ids.map((id) => `<div class="antrag-row" ${id < "a3" ? `data-id="${id}"` : `data-such-key="antrag:${id}"`} id="${id}" style="height:300px"><b>Muster Anna</b>${id === mehr ? '<i data-anker="im-plan">trifft</i>' : ""}</div>`).join("");
  it("die Karte kennt den Antrag : genau er, auch wenn dieselbe Person drei hat und er später kommt ; auch in einer geschlossenen Liste", async () => {
    await p.evaluate((h) => { zeigen(["Muster Anna"], { such: ["antrag:a3"] }); oeffne(h); }, antraege(["a1", "a2"])); await warte(700); expect(await y()).toBe(0); expect(await p.evaluate(() => document.querySelector('[data-suchziel="an"]'))).toBe(null);
    await p.evaluate((h) => { document.querySelector("main").innerHTML = `<p style="height:4300px">viel</p>${h}`; }, antraege(["a1", "a2", "a3", "a4"])); await warte(400);
    const o = await oben("a3"); expect(o).toBeGreaterThanOrEqual(0); expect(o).toBeLessThan(500); expect(await p.evaluate(() => document.getElementById("a3").dataset.suchziel)).toBe("an");
    await p.evaluate((h) => { history.pushState(null, "", "/x"); zeigen([], { such: ["antrag:a3"] }); oeffne(`<p style="height:3000px">viel</p><details><summary>Bearbeitet</summary>${h}</details>`); }, antraege(["a1", "a3"])); await warte(500);
    expect(await p.evaluate(() => document.querySelector("details").open)).toBe(true); expect(await oben("a3")).toBeLessThan(500);
  });
  it("ein geschützter Fall nennt keinen Antrag : der Schirm zeigt den ersten, der eine Schicht trifft ; ist er weg, helfen nach einer Weile die Worte", async () => {
    await p.evaluate((h) => { zeigen([], { such: ["im-plan"] }); oeffne(`<p style="height:2000px">viel</p>${h}`); }, antraege(["a1", "a2", "a3"], "a2")); await warte(500); expect(await p.evaluate(() => document.getElementById("a2").dataset.suchziel)).toBe("an");
    await p.evaluate((h) => { history.pushState(null, "", "/x"); zeigen(["Muster Anna"], { such: ["antrag:weg"] }); oeffne(`<p style="height:2000px">viel</p>${h}`); }, antraege(["b1"])); await warte(900); expect(await y()).toBe(0); await warte(2700); expect(await p.evaluate(() => document.getElementById("b1").dataset.suchziel)).toBe("an");
  });
  it("höher als ihr Rahmen : ihr Anfang ist zu sehen, nicht ihre Mitte", async () => {
    await p.evaluate((h) => { zeigen([], { such: ["antrag:a2"] }); oeffne(`<p style="height:2000px">viel</p><div id="r" style="height:320px;overflow-y:auto">${h}</div><p style="height:2000px">viel</p>`); }, antraege(["a1", "a2", "a3"])); await warte(500);
    const [z, r] = [await oben("a2"), await oben("r")]; expect(z - r).toBeGreaterThanOrEqual(0); expect(z - r).toBeLessThan(40); expect(r).toBeGreaterThan(-20);
  });
}, 60000);
