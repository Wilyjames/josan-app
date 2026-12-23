// Clavier et lecteur d'écran (clé ui:tastatur_1223) : focus, Tab, Échap, noms des champs. Vrai Chromium, données inventées.
/* global a, b:writable, box, f, x */   // éléments nommés par leur id, dans la page du banc
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import { createRequire } from "node:module";
import { TASTATUR_1223 } from "../tastatur1223.js";

const { chromium } = createRequire(import.meta.url)("playwright"), CODE = fs.readFileSync(new URL("../tastatur1223.js", import.meta.url), "utf8");
let b, ctx, p; const fehler = [];
beforeAll(async () => { b = await chromium.launch(); ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route("**/*", (r) => r.fulfill(r.request().url().endsWith("/t.js") ? { contentType: "text/javascript", body: CODE } : { contentType: "text/html", body: "<!doctype html><body></body>" })); }, 60000);
afterAll(async () => { if (b) await b.close(); expect(fehler).toEqual([]); });
const aktiv = () => p.evaluate(() => document.activeElement.id || document.activeElement.tagName), warte = (ms = 300) => p.waitForTimeout(ms);
const auf = (html, z = 50) => p.evaluate(([h, n]) => { const d = document.createElement("div"); d.className = "modal-bg"; d.style.cssText = `position:fixed;inset:0;z-index:${n}`; d.innerHTML = h; document.body.append(d); d.querySelectorAll(".zu").forEach((k) => k.addEventListener("click", () => { (window.zu ||= []).push(k.id); d.remove(); })); }, [html, z]);
const EINS = '<div class="modal" id="box"><div class="modal-h"><b>Bus prüfen</b><button class="m-x zu" id="x">×</button></div><label class="lbl">Bemerkung</label><input id="f"><button id="ok">Speichern</button></div>';
beforeEach(async () => {
  if (p) await p.close(); p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(String(e))); await p.goto("https://app.invalid/plan");
  await p.evaluate(() => { document.body.innerHTML = '<main><button id="vor">vorher</button><button id="auf">öffnen</button></main>'; window.schluessel = true; });
  await p.addScriptTag({ type: "module", content: 'import * as t from "/t.js"; Object.assign(window, t); window.weg = t.tastatur1223Installieren({ an: () => window.schluessel });' }); await p.waitForFunction(() => !!window.weg);
});

describe("clavier dans les fenêtres", () => {
  it("AUS : ni attribut, ni focus, ni touche", async () => {
    expect(TASTATUR_1223).toBe("ui:tastatur_1223");
    await p.evaluate(() => { window.schluessel = false; }); await p.focus("#auf"); await auf(EINS); await warte();
    const vorher = await p.evaluate(() => document.querySelector("#box").outerHTML); expect(await aktiv()).toBe("auf"); expect(vorher).not.toContain("aria-");
    await p.keyboard.press("Escape"); await warte(); expect(await p.locator("#box").count()).toBe(1);
  });
  it("la fenêtre prend le focus et un nom ; Tab y tourne ; Échap la ferme par son propre bouton ; le focus revient", async () => {
    await p.click("#auf"); await auf(EINS); await warte();
    expect(await aktiv()).toBe("box"); expect(await p.evaluate(() => [box.getAttribute("role"), box.getAttribute("aria-label"), f.getAttribute("aria-label")])).toEqual(["dialog", "Bus prüfen", "Bemerkung"]);
    const weg = []; for (let i = 0; i < 4; i++) { await p.keyboard.press("Tab"); weg.push(await aktiv()); } expect(weg).toEqual(["x", "f", "ok", "x"]);
    await p.keyboard.press("Shift+Tab"); expect(await aktiv()).toBe("ok");
    await p.keyboard.press("Escape"); await warte(); expect(await p.evaluate(() => window.zu)).toEqual(["x"]); expect(await aktiv()).toBe("auf");
  });
  it("Échap laisse la main : dans un champ, pendant une signature, touche déjà prise, fenêtre sans bouton de fermeture", async () => {
    await auf(EINS); await warte(); await p.focus("#f"); await p.keyboard.press("Escape"); await warte(); expect(await p.locator("#box").count()).toBe(1);
    await p.focus("#ok"); await p.evaluate(() => { const c = document.createElement("canvas"); c.className = "signatur-pad"; box.append(c); }); await p.keyboard.press("Escape"); await warte(); expect(await p.locator("#box").count()).toBe(1);
    await p.evaluate(() => { document.querySelector("canvas").remove(); window.addEventListener("keydown", window.nimm = (e) => e.preventDefault()); }); await p.keyboard.press("Escape"); await warte(); expect(await p.locator("#box").count()).toBe(1);
    await p.evaluate(() => { window.removeEventListener("keydown", window.nimm); x.remove(); }); await p.focus("#ok"); await p.keyboard.press("Escape"); await warte(); expect(await p.locator("#box").count()).toBe(1);
  });
  it("le bouton de fermeture peut être un LeseKnopf (span role=button)", async () => {
    await auf('<div class="modal" id="box"><b>Fahrzeugpostfach</b><span role="button" tabindex="0" class="m-x zu" id="x" aria-label="Schließen">×</span></div>'); await warte(); await p.keyboard.press("Escape"); await warte(); expect(await p.evaluate(() => window.zu)).toEqual(["x"]);
  });
  it("deux fenêtres : seule celle du dessus se ferme, une seule par touche ; le focus revient dans l'autre", async () => {
    await auf(EINS); await warte(); await p.focus("#ok"); await auf('<div class="modal" id="frage"><b>Wirklich?</b><button id="nein" class="zu">Abbrechen</button><button id="ja">Löschen</button></div>', 90); await warte();
    expect(await aktiv()).toBe("frage"); await p.keyboard.press("Escape"); await warte(); expect(await p.evaluate(() => window.zu)).toEqual(["nein"]); expect(await aktiv()).toBe("ok");
  });
  it("une fenêtre qui a sa propre écoute d'Échap ne se ferme pas deux fois", async () => {
    await auf(EINS); await auf('<div class="modal" id="z"><b>Zweite</b><button class="zu" id="zz">Schließen</button></div>', 90); await warte();
    await p.evaluate(() => window.addEventListener("keydown", (e) => { if (e.key === "Escape") { const q = document.querySelector("#z"); if (q) q.parentElement.remove(); } }));
    await p.keyboard.press("Escape"); await warte(); expect(await p.locator("#box").count()).toBe(1); expect(await p.evaluate(() => window.zu || [])).toEqual([]);
  });
});

describe("noms des champs", () => {
  it("boutons réduits à un signe : la bulle, la ligne, sinon rien d'inventé ; un bouton qui parle reste", async () => {
    await p.evaluate(() => { document.querySelector("main").innerHTML = '<button id="a" title="Suche in der App">🔍</button><button id="b">Speichern</button><button id="c">×</button><button id="d" aria-label="Eigen">×</button><table><tr><td>P-1 Probe</td><td><button id="e">×</button></td><td><button id="f" title="Verbunden">🔗</button></td></tr></table>'; });
    await warte(); expect(await p.evaluate(() => [..."abcdef"].map((i) => document.getElementById(i).getAttribute("aria-label")))).toEqual(["Suche in der App", null, null, "Eigen", "Entfernen: P-1 Probe", "Verbunden: P-1 Probe"]);
  });
  it("colonne et ligne du tableau ; étiquette juste avant ; jamais celle d'un autre champ ; un nom donné reste", async () => {
    await p.evaluate(() => { document.querySelector("main").innerHTML = `<table><thead><tr><th>Name</th><th>E-Mail</th></tr></thead><tbody><tr><td><input id="a" value="P-1 Probe"></td><td><input id="b" placeholder="—"></td></tr></tbody></table>
      <div><span class="lbl">Von</span><div><input id="c" type="date"></div></div><div><label class="lbl">Betrag</label><input id="d"><input id="e"></div><label>Ort <input id="g"></label><input id="h" aria-label="Suche"><p>1</p><input id="i">`; });
    await warte(); const n = await p.evaluate(() => Object.fromEntries([..."abcdeghi"].map((i) => [i, document.getElementById(i).getAttribute("aria-label")])));
    expect(n).toEqual({ a: "Name", b: "E-Mail: P-1 Probe", c: "Von", d: "Betrag", e: null, g: null, h: "Suche", i: null });
    await p.evaluate(() => { a.value = "P-2 Muster"; document.querySelector("main").append(document.createElement("i")); }); await warte(); expect(await p.evaluate(() => b.getAttribute("aria-label"))).toBe("E-Mail: P-2 Muster");
  });
});
