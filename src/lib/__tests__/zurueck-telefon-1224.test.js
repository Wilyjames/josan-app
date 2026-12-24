// MA-TELEFON · 24.12.2026 — « Zurück » du téléphone et le brouillon qui revient, dans un vrai Chromium à 360. Données inventées.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import fs from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright"), SRC = new URL("../../", import.meta.url);
const DA = ["/lib/zurueckTelefon.js", "/lib/tastatur1223.js", "/lib/entwurfTelefon.js", "/lib/entwurfFoto.js", "/lib/abmeldePutz.js", "/lib/dateiWarteIdb.js", "/modules/zwillingNeu/kern/blattWeg.js"];
const ERSATZ = { "/lib/storage.js": "export const kontoAktuell = () => window.konto;", "/lib/schalterKarte.js": "export const schalterAn = () => window.schluessel === true;" };
let b, p, ctx; const fehler = [];
beforeAll(async () => { b = await chromium.launch(); });
afterAll(async () => { if (b) await b.close(); expect(fehler).toEqual([]); });
const warte = (ms = 350) => p.waitForTimeout(ms), da = (q) => p.locator(q).count(), pfad = () => new URL(p.url()).pathname;
const BLATT = '<div class="modal"><b>Verlust melden</b><button class="m-x">×</button><label>Grund<textarea id="grund"></textarea></label><input type="search" id="suche"><button id="senden">Senden</button></div>';
const auf = (html = BLATT, id = "blatt") => p.evaluate(([h, n]) => { const d = document.createElement("div"); d.className = "modal-bg"; d.id = n; d.style.cssText = "position:fixed;inset:0;background:#fff"; d.innerHTML = h; document.body.append(d);
  d.querySelectorAll(".m-x,#senden").forEach((k) => { k.onclick = () => d.remove(); }); }, [html, id]);
async function neu(breite = 360) {
  if (ctx) await ctx.close(); ctx = await b.newContext({ viewport: { width: breite, height: 780 } });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()).pathname; return r.fulfill(ERSATZ[u] || DA.includes(u) ? { contentType: "text/javascript", body: ERSATZ[u] || fs.readFileSync(new URL("." + u, SRC), "utf8") } : { contentType: "text/html", body: '<!doctype html><body><main class="maapp"><button id="k">x</button></main></body>' }); });
  p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(String(e))); await start();
}
async function start(schluessel = true) {
  await p.goto("https://app.invalid/lage"); await p.evaluate(() => history.pushState(null, "", "/plan"));
  await p.evaluate((s) => { window.schluessel = s; window.konto = "k1"; window.fragen = []; }, schluessel);
  await p.addScriptTag({ type: "module", content: 'import * as z from "/lib/zurueckTelefon.js"; import * as e from "/lib/entwurfTelefon.js"; import * as a from "/lib/abmeldePutz.js"; z.zurueckTelefonInstallieren({ fragen: (f) => { window.fragen.push(f); return () => { window.zugemacht = true; }; } }); window.vergessen = e.entwurfTelefonInstallieren().vergessen; window.abmelden = a.abmeldenPutzen; window.fertig = true;' });
  await p.waitForFunction(() => window.fertig); await p.click("#k");
}
beforeEach(() => neu());

describe("« Zurück » du téléphone", () => {
  it("ferme la feuille, la page reste ; le suivant quitte la page", async () => {
    await auf(); await warte(); await p.goBack(); await warte(); expect([await da("#blatt"), pfad()]).toEqual([0, "/plan"]);
    await p.goBack(); await warte(); expect(pfad()).toBe("/lage");
  });
  it("fermée par son bouton : un seul « Zurück » quitte ensuite la page", async () => {
    await auf(); await warte(); await p.click(".m-x"); await warte(); await p.goBack(); await warte(); expect(pfad()).toBe("/lage");
  });
  it("deux feuilles : celle du dessus d'abord", async () => {
    await auf(); await warte(); await auf(BLATT, "zwei"); await warte(); await p.goBack(); await warte(); expect([await da("#blatt"), await da("#zwei"), pfad()]).toEqual([1, 0, "/plan"]);
    await p.goBack(); await warte(); expect([await da("#blatt"), pfad()]).toEqual([0, "/plan"]);
  });
  it("une saisie commencée : la question d'abord, rien ne se ferme ; un oui ferme, « weiter » garde", async () => {
    await auf(); await warte(); await p.fill("#grund", "Zaun fehlt"); await p.goBack(); await warte();
    expect([await da("#blatt"), pfad(), await p.inputValue("#grund"), await p.evaluate(() => window.fragen.length)]).toEqual([1, "/plan", "Zaun fehlt", 1]);
    await p.evaluate(() => window.fragen[0].weiter()); await p.goBack(); await warte(); expect([await da("#blatt"), await p.evaluate(() => window.fragen.length)]).toEqual([1, 2]);
    await p.goBack(); await warte(); expect([await da("#blatt"), await p.evaluate(() => window.zugemacht)]).toEqual([1, true]);   // « Zurück » sur la question = weiter ausfüllen
    await p.goBack(); await warte(); await p.evaluate(() => window.fragen[2].verwerfen()); await warte(); expect([await da("#blatt"), pfad()]).toEqual([0, "/plan"]);
  });
  it("une recherche n'est pas une saisie ; une feuille sans sortie (un secret) reste ouverte", async () => {
    await auf(); await warte(); await p.fill("#suche", "abc"); await p.goBack(); await warte(); expect(await da("#blatt")).toBe(0);
    await auf('<div class="modal"><b>Neues Passwort</b><button>Notiert</button></div>'); await warte(); await p.goBack(); await warte(600); expect([await da("#blatt"), pfad()]).toEqual([1, "/plan"]);
    await p.goBack(); await warte(600); expect([await da("#blatt"), pfad()]).toEqual([1, "/plan"]);
  });
  it("une feuille qui pose déjà sa propre entrée la garde : une seule entrée", async () => {
    const n = await p.evaluate(() => history.length); await auf(); await p.evaluate(() => { history.pushState({ eigen: 1 }, ""); addEventListener("popstate", () => document.querySelector("#blatt")?.remove(), { once: true }); });
    await warte(); expect(await p.evaluate(() => history.length)).toBe(n + 1); await p.goBack(); await warte(); expect([await da("#blatt"), pfad()]).toEqual([0, "/plan"]);
  });
  it("une fenêtre <dialog> se ferme par son propre geste ; « Groß schreiben » garde le texte, sans question", async () => {
    await p.evaluate(() => { document.body.insertAdjacentHTML("beforeend", '<dialog id="gross" class="tb-schreib-blatt"><textarea id="t"></textarea><button>Fertig</button></dialog>'); const d = document.querySelector("#gross"); d.oncancel = (e) => { e.preventDefault(); d.close(); }; d.insertAdjacentHTML("afterend", "<i></i>"); d.showModal(); });
    await warte(); await p.fill("#t", "Bericht"); await p.goBack(); await warte();
    expect(await p.evaluate(() => [document.querySelector("#gross").open, document.querySelector("#t").value, window.fragen.length, location.pathname])).toEqual([false, "Bericht", 0, "/plan"]);
  });
  it("un long texte dans la page, à côté de son bouton d'envoi : la question ; envoyé ou écrit dans une discussion : aucune", async () => {
    const karte = (ph) => p.evaluate((h) => { document.querySelector("main").innerHTML = `<div><section><label>Grund<textarea id="g" placeholder="${h}"></textarea></label><button id="s">Antrag senden</button></section></div>`; }, ph);
    await karte(""); await p.fill("#g", "Zahnarzt"); await p.goBack(); await warte(); expect([pfad(), await p.evaluate(() => window.fragen.length), await p.inputValue("#g")]).toEqual(["/plan", 1, "Zahnarzt"]);
    await p.evaluate(() => window.fragen[0].weiter()); await p.click("#s"); await p.goBack(); await warte(); expect(pfad()).toBe("/lage");
    await neu(); await karte("Nachricht schreiben"); await p.fill("#g", "Hallo"); await p.goBack(); await warte(); expect(pfad()).toBe("/lage");
  });
  it("le bureau ne change pas : aucune entrée posée", async () => {
    await neu(1440); const n = await p.evaluate(() => history.length); await auf(); await warte(); expect(await p.evaluate(() => history.length)).toBe(n);
  });
});

describe("le brouillon (ma:entwurf_bleibt_1224)", () => {
  const magasin = () => p.evaluate(() => localStorage.getItem("v2:entwurf-telefon"));
  it("l'app se ferme au milieu : le texte revient dans la même feuille, et une ligne le dit", async () => {
    await auf(); await warte(); await p.fill("#grund", "Zaun fehlt"); await start(); await auf(); await warte();
    expect([await p.inputValue("#grund"), await da('[data-anker="ma.entwurf.wieder"]')]).toEqual(["Zaun fehlt", 1]);
    await p.focus("#grund"); await p.goBack(); await warte(); expect([await da("#blatt"), await p.evaluate(() => window.fragen.length)]).toEqual([1, 1]);   // revenu, il reste une saisie
  });
  it("envoyée ou fermée : effacé ; une autre feuille ne le reçoit pas ; un champ déjà rempli non plus", async () => {
    await auf(); await warte(); await p.fill("#grund", "Zaun fehlt"); await start(); await auf(BLATT.replace("Verlust melden", "Verlust melden · Gleis 2")); await warte(); expect(await p.inputValue("#grund")).toBe("");
    await p.click(".m-x"); await warte(); await auf(BLATT.replace("</textarea>", "schon da</textarea>")); await warte(); expect(await p.inputValue("#grund")).toBe("schon da");
    await p.click("#senden"); await warte(); expect(await magasin()).toBe(null);
  });
  it("un autre compte ne lit rien ; clé AUS : rien n'est écrit ni lu", async () => {
    await auf(); await warte(); await p.fill("#grund", "Zaun fehlt"); await start(); await p.evaluate(() => { window.konto = "k2"; }); await auf(); await warte(); expect(await p.inputValue("#grund")).toBe("");
    await p.evaluate(() => localStorage.clear()); await start(false); await auf(); await warte(); await p.fill("#grund", "abc"); await warte(); expect(await magasin()).toBe(null);
  });

  // ————— photo, liste, Ja / Nein : la feuille imite l'écran — le champ de photo se vide aussitôt lu, la liste vit dans son bouton
  const VOLL = '<div class="modal"><b>Schaden melden</b><button class="m-x">×</button><label class="mx-file"><input type="file" id="bild" multiple hidden></label><div id="namen"></div><button class="jw-knopf" aria-label="Zustand" aria-controls="li">gut</button><button data-ja="au" aria-pressed="false">Ja</button><button data-nein="au" aria-pressed="false">Nein</button><label>Grund<textarea id="grund"></textarea></label><button id="senden">Senden</button></div>';
  const voll = async () => { await auf(VOLL); await p.evaluate(() => {
    const q = (s) => document.querySelector("#blatt " + s), dateien = window.dateien = [], malen = () => { q("#namen").innerHTML = "<style>.raus{width:44px;height:44px}</style>" + dateien.map((d) => `<p>${d.name}<button class="raus mx-x" aria-label="Datei entfernen"></button></p>`).join(""); document.querySelectorAll(".raus").forEach((k, i) => { k.onclick = () => { dateien.splice(i, 1); malen(); }; }); };
    q("#bild").onchange = async (e) => { const l = [...e.target.files]; e.target.value = ""; for (const f of l) dateien.push({ name: f.name, text: await f.text() }); malen(); };
    const k = q(".jw-knopf"), setze = (w) => { k.textContent = w; k.josanWahl = { wert: w, setzen: (x) => { setze(x); return true; } }; }; setze("gut");
    document.querySelectorAll("[data-ja],[data-nein]").forEach((b) => { b.onclick = () => document.querySelectorAll("[data-ja],[data-nein]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); });
    document.querySelector("#li")?.remove(); document.body.insertAdjacentHTML("beforeend", '<div id="li" class="jw-blatt" style="position:fixed;bottom:0;z-index:9"><button class="jw-zeile" data-wert="defekt">Defekt</button></div>'); document.querySelector("#li button").onclick = () => setze("defekt");
  }); await warte(); };
  const bild = (name, text = name) => ({ name, mimeType: "image/jpeg", buffer: Buffer.from(text) });
  const stand = () => p.evaluate(() => [window.dateien.map((d) => d.name + "=" + d.text).join(), document.querySelector(".jw-knopf").textContent, document.querySelector('[aria-pressed="true"]')?.textContent || "", document.querySelector("#grund").value]);
  const lager = () => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("josan-entwurf", 1); r.onupgradeneeded = () => r.result.createObjectStore("warten"); r.onsuccess = () => { const a = r.result.transaction("warten").objectStore("warten").getAllKeys(); a.onsuccess = () => { r.result.close(); ok(a.result.length); }; }; }));
  it("la photo, le choix de liste et le Ja / Nein reviennent avec le texte ; « Zurück » demande", async () => {
    await voll(); await p.setInputFiles("#bild", [bild("a.jpg", "eins")]); await p.setInputFiles("#bild", [bild("b.jpg", "zwei")]); await p.click(".jw-zeile"); await p.click("[data-nein]"); await p.fill("#grund", "Zaun fehlt"); await warte();
    await start(); await voll(); await warte(500); expect(await stand()).toEqual(["a.jpg=eins,b.jpg=zwei", "defekt", "Nein", "Zaun fehlt"]);
    expect(await p.locator('[data-anker="ma.entwurf.wieder"]').allTextContents()).toEqual(["Deine angefangene Eingabe ist wieder da. Bitte kurz prüfen."]);
    await p.goBack(); await warte(); expect([await da("#blatt"), await p.evaluate(() => window.fragen.length)]).toEqual([1, 1]);
  });
  it("une photo seule compte comme une saisie ; retirée à la main, elle ne revient pas ; envoyée, elle est effacée du téléphone", async () => {
    await voll(); await p.setInputFiles("#bild", [bild("a.jpg"), bild("b.jpg")]); await warte(); await p.goBack(); await warte(); expect(await p.evaluate(() => window.fragen.length)).toBe(1); await p.evaluate(() => window.fragen[0].weiter());
    await p.locator(".raus").first().click(); await warte(); await start(); await voll(); await warte(500); expect((await stand())[0]).toBe("b.jpg=b.jpg");
    await p.locator(".raus").first().click(); await warte(); await start(); await voll(); await warte(500); expect([(await stand())[0], await lager()]).toEqual(["", 0]);
    await p.setInputFiles("#bild", [bild("c.jpg")]); await warte(); expect(await lager()).toBe(1); await p.click("#senden"); await warte(); expect([await lager(), await magasin()]).toEqual([0, null]);
  });
  it("la photo n'est plus sur le téléphone : l'écran le dit ; clé AUS : rien n'est gardé ; une photo qui part aussitôt n'est jamais rejouée", async () => {
    await voll(); await p.setInputFiles("#bild", [bild("a.jpg")]); await warte(); await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open("josan-entwurf", 1); r.onsuccess = () => { const x = r.result.transaction("warten", "readwrite"); x.objectStore("warten").clear(); x.oncomplete = () => { r.result.close(); ok(); }; }; }));
    await start(); await voll(); await warte(500); expect(await p.locator('[data-anker="ma.entwurf.wieder"]').textContent()).toContain("Das Foto bitte neu wählen."); await p.click(".m-x"); await warte();
    await auf(BLATT.replace("<button id", '<input type="file" id="pfFoto"><button id')); await warte(); await p.setInputFiles("#pfFoto", [bild("a.jpg")]); await warte(); expect([await lager(), await magasin()]).toEqual([0, null]);
    await start(false); await voll(); await p.setInputFiles("#bild", [bild("a.jpg")]); await p.click(".jw-zeile"); await warte(); expect([await lager(), await magasin()]).toEqual([0, null]);
  });

  // ————— un téléphone partagé : rien de la personne partie ne reste (MA-RECETTE T1, 24.12.)
  const beide = async () => [await magasin(), await lager()], angefangen = async () => { await voll(); await p.setInputFiles("#bild", [bild("a.jpg")]); await p.fill("#grund", "Fieber"); await warte(); expect(await lager()).toBe(1); };
  it("« Abmelden » : le texte et la photo quittent l'appareil, même une photo encore en train de s'écrire", async () => {
    await angefangen(); await p.evaluate(() => window.abmelden()); await warte(); expect(await beide()).toEqual([null, 0]);
    await p.setInputFiles("#bild", [bild("b.jpg", "x".repeat(3e6))]); await p.evaluate(() => window.vergessen()); await warte(); expect(await beide()).toEqual([null, 0]);
  });
  it("un autre compte se connecte : tout s'efface aussitôt, sans rechargement ni saisie", async () => {
    await angefangen(); await p.evaluate(() => { window.konto = ""; document.querySelector(".maapp").classList.remove("maapp"); document.querySelector("#blatt").remove(); }); await warte(); expect((await beide())[1]).toBe(1);
    await p.evaluate(() => { window.konto = "k2"; document.body.append(document.createElement("i")); }); await warte(); expect(await beide()).toEqual([null, 0]);
  });
  it("la session tombe seule : la même personne retrouve sa saisie, avec ou sans rechargement", async () => {
    await angefangen(); await p.evaluate(() => { window.konto = ""; const m = document.querySelector("main"); m.classList.remove("maapp"); document.querySelector("#blatt").remove(); }); await warte();
    await p.evaluate(() => { window.konto = "k1"; document.querySelector("main").classList.add("maapp"); }); await voll(); await warte(500); expect([(await stand())[0], (await stand())[3]]).toEqual(["a.jpg=a.jpg", "Fieber"]);
    await start(); await p.evaluate(() => { window.konto = ""; }); await start(); await voll(); await warte(500); expect((await stand())[3]).toBe("Fieber");
  });
  it("après trois jours : le texte et la photo sont effacés, pas seulement ignorés ; la clé éteinte entre-temps n'y change rien", async () => {
    for (const an of [true, false]) { await start(); await angefangen(); await p.evaluate(() => { const o = JSON.parse(localStorage.getItem("v2:entwurf-telefon")); for (const e of Object.values(o.e)) e.t -= 4 * 86400000; localStorage.setItem("v2:entwurf-telefon", JSON.stringify(o)); });
      await start(an); await warte(); expect(await beide()).toEqual([null, 0]); }
  });
});
