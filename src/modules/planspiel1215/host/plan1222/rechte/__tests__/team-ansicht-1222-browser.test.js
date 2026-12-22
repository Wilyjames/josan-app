// AU-8.9 (22.12.2026) : la vue d'équipe sur une vraie page (Chromium, réseau coupé, données INVENTÉES) : tout est masqué avant d'être peint,
// aussi ce qui arrive après ; Échap ne dévoile rien ; « Beenden » rend chaque texte ; noms pas lus → la vue reste fermée.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../../.."), M = "/src/modules/planspiel1215/host/plan1222/rechte";
let server, browser, p;
beforeAll(async () => {
  server = await createServer({ root: DEPOT, configFile: path.join(DEPOT, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); const basis = `http://127.0.0.1:${server.httpServer.address().port}`; browser = await chromium.launch(); p = await browser.newPage();
  await p.route("**/*", (x) => { const u = new URL(x.request().url()); if (u.pathname === "/leer") return x.fulfill({ contentType: "text/html", body: "<!doctype html><title>Linus Tannreich</title><body></body>" }); return u.hostname === "127.0.0.1" ? x.continue() : x.abort(); });
  await p.goto(`${basis}/leer`);
  await p.addScriptTag({ type: "module", content: `import * as T from "${M}/teamAnsicht1222.js"; import * as K from "${M}/teamMaske1222.js"; import * as O from "${M}/ortMaske1222.js";
    const Q = { personen: ["Linus Tannreich", "Mara Vogel-Stein", "Ole Krug"], baustellen: ["BS Nordkai 12, Musterhafen"] };
    window.B = { ...T, ...K, ...O, Q, lesen: async () => ({ carnet: Q.baustellen, mitarbeiter: Q.personen.map((name, i) => ({ id: "m" + i, name })) }), ruhe: () => new Promise((r) => { setTimeout(r, 0); }) };` });
  await p.waitForFunction(() => window.B, null, { timeout: 90000 });
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("la page", () => {
  it("textes, étiquettes, dessins sur deux lignes et ce qui arrive après ; à la fin tout est rendu", async () => {
    const r = await p.evaluate(async () => { const { B } = window, b = document.body;
      b.innerHTML = '<p id="a">Linus Tannreich</p><button aria-label="Mara Vogel-Stein öffnen" title="krank">x</button><svg><text><tspan>BS Nordkai 12,</tspan><tspan>Musterhafen</tspan></text></svg>';
      const vorher = b.innerHTML, L = B.maskeLegen(b, B.maskeBauen(B.Q), () => ({ namen: true, orte: true })), a = document.getElementById("a");
      const q = document.createElement("p"); q.textContent = "Ole Krug"; b.append(q); a.firstChild.nodeValue = "Mara Vogel-Stein, Urlaub"; await B.ruhe();
      const drin = b.innerHTML, titel = document.title; q.remove(); a.firstChild.nodeValue = "Linus Tannreich"; await B.ruhe(); L.beenden(); return { drin, titel, gleich: b.innerHTML === vorher, titel2: document.title }; });
    for (const w of ["Linus", "Tannreich", "Mara", "Vogel", "Krug", "Nordkai", "Musterhafen", "krank", "Urlaub"]) expect(r.drin, w).not.toContain(w);
    expect(r.titel).toBe("Person 1"); expect(r.gleich).toBe(true); expect(r.titel2).toBe("Linus Tannreich");
  });
  it("un seul bouton ; Échap ne dévoile rien ; « Namen » les montre ; « Beenden » termine", async () => {
    const r = await p.evaluate(async () => { const { B } = window, d = document, t = () => d.getElementById("a").textContent;
      d.body.innerHTML = '<div class="ps1215"><div class="pl"><span class="pl-werk"></span></div></div><p id="a">Linus Tannreich, krank</p>';
      const app = { name: "Mara Vogel-Stein" }, k = B.teamAnlegen(app); B.teamAnlegen(app); const aus = { n: d.querySelectorAll("[data-ta-knopf]").length };
      await B.teamStarten(app, { lesen: B.lesen }); aus.an = [t(), k.getAttribute("aria-pressed")];
      d.dispatchEvent(new Event("fullscreenchange")); d.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await B.ruhe(); aus.esc = [t(), B.teamOffen()];
      d.querySelector('[data-ta-wahl="namen"]').click(); aus.namen = t(); d.querySelector("[data-ta-ende]").click(); aus.ende = [t(), B.teamOffen(), d.querySelectorAll("[data-ta-leiste]").length, sessionStorage.length]; return aus; });
    expect(r).toEqual({ n: 1, an: ["Person 1, abwesend", "true"], esc: ["Person 1, abwesend", true], namen: "Linus Tannreich, abwesend", ende: ["Linus Tannreich, krank", false, 0, 0] });
  });
  it("noms pas lus : la vue reste fermée et le dit", async () => {
    const r = await p.evaluate(async () => { const { B } = window; const x = await B.teamStarten({}, { lesen: async () => { throw new Error("x"); } }); return [x, B.teamOffen(), document.querySelector('[role="alert"]').textContent]; });
    expect(r[0]).toBe(null); expect(r[1]).toBe(false); expect(r[2]).toContain("nicht gelesen");
  });
  it("compte restreint : le chantier caché est tu dans la ville, aussi ce qui arrive après ; hors de la ville rien ne change ; levé → rendu", async () => {
    const r = await p.evaluate(async () => { const { B } = window, d = document; d.body.innerHTML = '<p id="aussen">Südtor 7</p><div class="ps1215"><b id="a" title="Südtor 7 öffnen">Rechnung 5 – Südtor 7</b><svg><title>Nordwerk</title></svg></div>';
      const lesen = async () => ({ carnet: ["Südtor 7", "Nordwerk"] }), sicht = () => new Map([["nordwerk", true]]), W = d.querySelector(".ps1215"), vorher = W.innerHTML;
      const L = await B.ortMaskeAnlegen({ lesen, sicht }), L2 = await B.ortMaskeAnlegen({ lesen, sicht }); const q = d.createElement("p"); q.textContent = "Südtor 7"; W.append(q); await B.ruhe();
      const drin = W.innerHTML; q.remove(); await B.ortMaskeAnlegen({ lesen, sicht: () => null }); return { gleich: L === L2, drin, aussen: d.getElementById("aussen").textContent, zurueck: W.innerHTML === vorher }; });
    expect(r.drin).not.toContain("Südtor"); expect(r.drin).toContain("Nordwerk"); expect(r.drin).toContain("Rechnung 5 – nicht verfügbar");
    expect([r.gleich, r.aussen, r.zurueck]).toEqual([true, "Südtor 7", true]);
  });
});
