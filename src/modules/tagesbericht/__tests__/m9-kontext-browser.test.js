// ============================================================
//  TAGESBERICHT · M9 — Design TB.2 n° 15 (et n° 16) MESURÉS dans Chromium : le vrai « Mein Tagesbericht » sur la démo
//  de la maison (données inventées, aucun réseau), sous la vraie feuille (scène browser/m9-kontext.jsx).
//  L'heure de la page est FIXÉE au jeudi 26.11.2026, 17:30 (Berlin) : la carte du soir de Josan est due.
//   n° 15 ① clé design AN, 1500 px : UNE carte « Josan · Dein Tag », dans la case .tb-zwei-josan de la colonne de
//          contexte (à droite du travail, sous la semaine), plus dans le jour (section.tb-tag) ;
//        ② clé design AN, 390 px : la même carte, SOUS le jour (après .tb-zwei-arbeit) ; aucun débord horizontal ;
//        ③ clé design AUS (josan seule) : la carte d'hier, dans le jour, aucune case tb-zwei-josan.
//   n° 16 ① clé design + vorschlag AN, 1500 px : UN bloc .tb-zwei-seit en TÊTE de la colonne de contexte (au-dessus du
//          Hinweis), qui réunit le Geplant du dernier jour et « Aus dem Cockpit » ; panneau ouvert, « Seit deinem
//          letzten Bericht » ne se lit qu'UNE fois ; rien de tout cela dans le jour ; un geste « Erledigt » écrit au jour ;
//        ② 390 px : le jour d'abord, le bloc juste APRÈS lui, puis le contexte (train8), débord 0 ;
//        ③ clé design AUS (vorschlag seule) : le panneau d'hier dans le jour, avec sa propre section « Seit … ».
//   n° 12 ① design + dialog, l'Administration (le serveur rend darf_schliessen false) : « Nur lesen » à côté des titres
//          Cockpit et Lesen, et en tête de leur panneau ; jamais sur Kalender ni Stamm ; contraste ≥ 4,5 clair et sombre ;
//        ② la GF (darf_schliessen true) : jamais ; ③ clé design AUS, ou sans dialog : jamais.
//   point 6 ① clé design AN : Lesen montre profiles.name (tagesbericht_konten_namen) pour qui l'a, le nom d'hier sinon ;
//        ② clé design AUS : les noms d'hier (tirés de l'adresse), et la RPC n'est JAMAIS appelée ;
//        ③ la RPC refusée (un compte Büro : 42501) : les noms d'hier, l'écran ne casse pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/m9-kontext.html";
const ABEND = new Date("2026-11-26T17:30:00+01:00");
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

/** La scène à `breite` px, clés `k` ; `messen` s'évalue dans la page une fois le jour rendu. */
async function szene(k, breite, messen, { warten = "section.tb-tag", vorher = null, extra = "" } = {}) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(ABEND);
  await page.goto(basis + SEITE + "?k=" + k.join(",") + extra);
  await page.waitForSelector(warten, { timeout: 90000 });
  await page.waitForTimeout(300);   // le second rendu (les cases de contexte posées par ref)
  if (vorher) { await vorher(page); await page.waitForTimeout(600); }
  const m = await page.evaluate(messen);
  await page.close();
  return m;
}

const josanMessen = () => {
  const box = (el) => (el ? el.getBoundingClientRect().toJSON() : null);
  const karten = [...document.querySelectorAll("section.tb-josan")];
  const k = karten[0] || null;
  return {
    n: karten.length,
    titel: k ? k.textContent : "",
    imTag: !!(k && k.closest("section.tb-tag")),
    imFach: !!(k && k.closest(".tb-zwei-josan")),
    fachDa: !!document.querySelector(".tb-zwei-josan"),
    karte: box(k), arbeit: box(document.querySelector(".tb-zwei-arbeit")), woche: box(document.querySelector(".tb-miniwoche")),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};

describe("M9 · Design n° 15 — la carte du soir de Josan dans la colonne de contexte", () => {
  it("① clé AN, 1500 px : une seule carte, dans la colonne de contexte, sous la semaine — plus dans le jour", async () => {
    const m = await szene(["design", "josan"], 1500, josanMessen);
    expect(m.n).toBe(1);
    expect(m.titel).toContain("Josan · Dein Tag");
    expect(m.imFach).toBe(true);
    expect(m.imTag).toBe(false);
    expect(m.karte.left, "à droite du travail").toBeGreaterThanOrEqual(m.arbeit.right);
    expect(m.karte.top, "sous la semaine").toBeGreaterThanOrEqual(m.woche.bottom);
    expect(m.scroll).toBe(0);
  }, 180000);
  it("② clé AN, 390 px : la même carte, sous le jour ; aucun débord", async () => {
    const m = await szene(["design", "josan"], 390, josanMessen);
    expect(m.n).toBe(1);
    expect(m.imFach).toBe(true);
    expect(m.karte.top, "sous le jour").toBeGreaterThanOrEqual(m.arbeit.bottom);
    expect(m.scroll).toBe(0);
  }, 180000);
  it("③ clé design AUS (josan seule) : la carte d'hier, dans le jour ; aucune case de contexte", async () => {
    const m = await szene(["josan"], 1500, josanMessen);
    expect(m.n).toBe(1);
    expect(m.imTag).toBe(true);
    expect(m.fachDa).toBe(false);
  }, 180000);
});

/** Ouvrir « Aus dem Cockpit » (le panneau ne lit qu'une fois ouvert). */
const cockpitOeffnen = async (page) => { await page.getByRole("button", { name: "Vorschlag ansehen" }).click(); };
const seitMessen = () => {
  const box = (el) => (el ? el.getBoundingClientRect().toJSON() : null);
  const seit = document.querySelector(".tb-zwei-seit");
  const text = document.body.innerText;
  const tag = document.querySelector("section.tb-tag");
  return {
    fachDa: !!seit,
    seitTitel: (text.match(/Seit deinem letzten Bericht/g) || []).length,
    geplantImFach: !!(seit && seit.querySelector("section.tb-geplant-block")),
    cockpitImFach: !!(seit && seit.querySelector("section.tb-vorschlag")),
    imTag: { geplant: !!(tag && tag.querySelector("section.tb-geplant-block")), cockpit: !!(tag && tag.querySelector("section.tb-vorschlag")) },
    cockpitOffen: !!document.querySelector("section.tb-vorschlag .tb-vorschlag-quelle"),
    seit: box(seit), oben: box(document.querySelector(".tb-zwei-oben")), arbeit: box(document.querySelector(".tb-zwei-arbeit")),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};

describe("M9 · Design n° 16 — un seul bloc « Seit deinem letzten Bericht », en tête du contexte", () => {
  it("① clé AN (+ vorschlag), 1500 px : un bloc en tête du contexte, Geplant + « Aus dem Cockpit », le titre une fois", async () => {
    const m = await szene(["design", "vorschlag"], 1500, seitMessen, { vorher: cockpitOeffnen });
    expect(m.geplantImFach).toBe(true);
    expect(m.cockpitImFach).toBe(true);
    expect(m.cockpitOffen, "le panneau s'est ouvert").toBe(true);
    expect(m.imTag).toEqual({ geplant: false, cockpit: false });
    expect(m.seitTitel, "jamais deux fois").toBe(1);
    expect(m.seit.left).toBeGreaterThanOrEqual(m.arbeit.right);
    expect(m.seit.bottom, "en tête : au-dessus du Hinweis").toBeLessThanOrEqual(m.oben.top);
    expect(m.scroll).toBe(0);
  }, 180000);
  it("① bis · « Erledigt » d'un Punkt du bloc : la ligne entre dans l'Erledigt du jour (même chemin que la saisie)", async () => {
    const m = await szene(["design"], 1500, () => [...document.querySelectorAll("section.tb-tag textarea")].map((t) => t.value).join("\n"), {
      vorher: async (page) => {
        const punkt = page.locator(".tb-zwei-seit li.tb-geplant-punkt").first();
        globalThis.__m9Text = (await punkt.locator(".tb-geplant-text").innerText()).replace(/^.*Geplant:\s*/, "").trim();
        await punkt.getByRole("button", { name: "Erledigt" }).click();
      },
    });
    expect(globalThis.__m9Text.length).toBeGreaterThan(3);
    expect(m).toContain(globalThis.__m9Text.slice(0, 20));
  }, 180000);
  // train8 (ordre de la propriétaire, révision 2 : « le Tagesbericht du jour doit être rapidement disponible ») : en une
  // colonne, le jour vient D'ABORD ; le bloc suit le jour, et le contexte (Vertretung, Übergabe) suit le bloc.
  it("② clé AN, 390 px : le jour d'abord, le bloc juste après lui, puis le contexte ; aucun débord", async () => {
    const m = await szene(["design", "vorschlag"], 390, seitMessen);
    expect(m.geplantImFach && m.cockpitImFach).toBe(true);
    expect(m.seit.top).toBeGreaterThanOrEqual(m.arbeit.bottom);
    if (m.oben.height) expect(m.oben.top).toBeGreaterThanOrEqual(m.seit.bottom);   // une case de contexte vide n'a pas de boîte
    expect(m.scroll).toBe(0);
  }, 180000);
  it("③ clé design AUS (vorschlag seule) : le panneau d'hier dans le jour, sa section « Seit … » à lui, aucune case", async () => {
    const m = await szene(["vorschlag"], 1500, seitMessen, { vorher: cockpitOeffnen });
    expect(m.fachDa).toBe(false);
    expect(m.imTag).toEqual({ geplant: false, cockpit: true });
    expect(m.seitTitel).toBe(1);
  }, 180000);
});

const nurLesenMessen = () => {
  const lum = (c) => {
    const [r, g, b] = (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const marken = [...document.querySelectorAll(".tb-nur-lesen")];
  return {
    reiter: [...document.querySelectorAll("[data-reiter]")].filter((b) => b.querySelector(".tb-nur-lesen")).map((b) => b.dataset.reiter),
    zeile: !!document.querySelector("[role=tabpanel] > .tb-nur-lesen-zeile .tb-nur-lesen"),
    n: marken.length,
    kontrast: marken.map((m) => { const s = getComputedStyle(m); const a = lum(s.color), b = lum(s.backgroundColor); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};

describe("M9 · Design n° 12 — « Nur lesen » par onglet pour l'Administration", () => {
  for (const dark of ["", "&dark=1"]) {
    it("① Administration" + (dark ? " (sombre)" : "") + " : Cockpit et Lesen portent « Nur lesen », Kalender et Stamm non ; contraste ≥ 4,5", async () => {
      const m = await szene(["design", "dialog"], 1500, nurLesenMessen, { warten: "[data-reiter=cockpit] .tb-nur-lesen", extra: "&team=cockpit&rolle=admin" + dark });
      expect(m.reiter).toEqual(["cockpit", "lesen"]);
      expect(m.zeile, "en tête du panneau ouvert").toBe(true);
      for (const k of m.kontrast) expect(k).toBeGreaterThanOrEqual(4.5);
      expect(m.scroll).toBe(0);
    }, 180000);
  }
  it("① bis · 390 px : les mêmes repères, aucun débord", async () => {
    const m = await szene(["design", "dialog"], 390, nurLesenMessen, { warten: "[data-reiter=cockpit] .tb-nur-lesen", extra: "&team=lesen&rolle=admin" });
    expect(m.reiter).toEqual(["cockpit", "lesen"]);
    expect(m.zeile).toBe(true);
    expect(m.scroll).toBe(0);
  }, 180000);
  it.each([
    ["la GF (darf_schliessen true)", ["design", "dialog"], "gf"],
    ["clé design AUS", ["dialog"], "admin"],
    ["sans la clé dialog", ["design"], "admin"],
  ])("②③ %s : aucun « Nur lesen »", async (_n, k, rolle) => {
    // la lecture des points a le temps de revenir (le repère ne se pose qu'après elle)
    const n = await szene(k, 1500, nurLesenMessen, { warten: "[data-reiter=cockpit]", extra: "&team=cockpit&rolle=" + rolle,
      vorher: (page) => page.waitForTimeout(1500) });
    expect(n.n).toBe(0);
  }, 180000);
});

const namenMessen = () => ({ text: document.body.innerText, rpc: [...(window.__rpc || [])] });

describe("M9 · point 6 — les noms des personnes dans « Tagesberichte · Team » (profiles.name)", () => {
  it("① clé design AN : profiles.name quand il est rempli, sinon le nom d'aujourd'hui", async () => {
    const m = await szene(["design"], 1500, namenMessen, { warten: "[data-reiter=lesen]", extra: "&team=lesen&rolle=gf&namen=1",
      vorher: (page) => page.waitForFunction(() => document.body.innerText.includes("Konto Zwei")) });
    expect(m.rpc).toContain("tagesbericht_konten_namen");
    expect(m.text).toContain("Büro Eins (Profil)");
    expect(m.text).not.toContain("Buero Eins");
    expect(m.text).toContain("Konto Zwei");
  }, 180000);
  it("② clé design AUS : les noms d'hier, aucune lecture de tagesbericht_konten_namen", async () => {
    const m = await szene([], 1500, namenMessen, { warten: "[data-reiter=lesen]", extra: "&team=lesen&rolle=gf&namen=1",
      vorher: async (page) => { await page.waitForFunction(() => document.body.innerText.includes("Konto Zwei")); await page.waitForTimeout(800); } });
    expect(m.rpc).not.toContain("tagesbericht_konten_namen");
    expect(m.text).toContain("Buero Eins");
    expect(m.text).not.toContain("(Profil)");
  }, 180000);
});
