// ============================================================
//  M3-UI · 08.12.2026 — L'IPHONE 17 PRO MAX (440 × 956, DPR 3), clé `ui:iphone17_1208` (lib/iphone17.js).
//  L'APP RÉELLE servie par vite (monde de démo : ?demo=ma, ?dev=dispo → Geschäftsführung), Chromium en iPhone
//  (isMobile, hasTouch, UA Safari iOS 26), zones sûres simulées par CDP (Emulation.setSafeAreaInsetsOverride) :
//  portrait haut 62 / bas 34 (Dynamic Island, barre d'accueil, app installée), paysage gauche/droite 62, bas 21.
//  La clé est allumée par la VRAIE carte (backendFlag._readFromFuerBank) puis le VRAI poseur (iphone17Einsetzen).
//  Rouge sur la base (c7856fce90, clé AUS) — le « constat » décrit chaque défaut mesuré ; vert sous la clé :
//   ① 440 px : le bouton J (« Josan öffnen ») est sous la barre du bas (le doigt ne l'atteint pas), dans la zone de la
//      barre d'accueil ; la Lage laisse 64 px vides à droite ; ② la barre du haut du bureau sous la Dynamic Island ;
//   ⑤ la carte « Neue Benachrichtigung » hors de l'écran ; ③ paysage : boutons sous l'île / les coins ;
//  App MA : chaque cible ≥ 44 px au doigt (déjà vrai sur la base : boîtes plus petites, zone ::after de 44 px).
//  Partout : aucun défilement horizontal, champs ≥ 16 px (pas de zoom iOS au focus).
//  AUS = la base : sans la clé, ni attribut, ni feuille, et le texte de chaque feuille (md5, feuille par feuille) est celui d’une page
//  où le poseur n'est pas chargé du tout. iPhone 17 Pro (402 × 874) sous la clé : rien de cassé.
//  BANC_BILDER=<dossier> : captures 440 × 956 (DPR 2) avant / après.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const BILDER = process.env.BANC_BILDER || "";
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";
const HOCH = { top: 62, bottom: 34, left: 0, right: 0 };
const QUER = { top: 0, bottom: 21, left: 62, right: 62 };
const MA = "/?demo=ma&mid=enno-sandmark";
const DISPO = "/?dev=dispo";
const ANSCHALTEN = `import("/src/data/backendFlag.js").then((m) => m._readFromFuerBank({ "ui:iphone17_1208": "an" }))
  .then(() => import("/src/lib/iphone17.js")).then((m) => m.iphone17Einsetzen())`;

let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false, watch: null }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({ args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen({ url, an = false, w = 440, h = 956, insets = HOCH, dsf = 3, ohnePoser = false, profil = null }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, isMobile: true, hasTouch: true,
    userAgent: UA, screen: { width: w, height: h } });
  await ctx.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (ohnePoser && u.pathname.endsWith("/src/lib/iphone17Start.js")) return r.fulfill({ status: 200, contentType: "text/javascript", body: "export {};" });
    return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort();
  });
  const page = await ctx.newPage();
  page.fehler = [];
  page.on("pageerror", (e) => page.fehler.push(String(e && e.message)));
  const s = await ctx.newCDPSession(page);
  await s.send("Emulation.setSafeAreaInsetsOverride", { insets });
  await page.goto(basis + url, { waitUntil: "domcontentloaded", timeout: 150000 });
  if (profil) { await page.getByText(profil).first().click({ timeout: 150000 }); }
  await page.waitForSelector(".maapp .mx-tabbar, nav.mobbar, .mainbar", { timeout: 150000 });
  await page.waitForTimeout(1500);
  if (an) { await page.evaluate(ANSCHALTEN); await page.waitForTimeout(300); }
  return { ctx, page };
}

async function bild(page, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.screenshot({ path: path.join(BILDER, name + ".png"), scale: "device" });
}

/** Mesures communes : défilement horizontal, champs < 16 px, cibles < 44 px dans un conteneur. */
const ALLGEMEIN = (cibleSel) => {
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== "hidden" && r.bottom > 0 && r.top < innerHeight; };
  const nm = (e) => (e.getAttribute("aria-label") || e.textContent || e.placeholder || e.className).trim().slice(0, 20);
  return {
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    klein: [...document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea")]
      .filter(vis).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => nm(e) + " " + getComputedStyle(e).fontSize),
    ziele: cibleSel ? [...document.querySelectorAll(cibleSel)].filter(vis).map((e) => {
      const r = e.getBoundingClientRect();
      // hit area : le doigt au bord de la cible de 44 px (centre ± 21 px) touche encore le bouton
      const p = [[0, -21], [0, 21], [-21, 0], [21, 0]].map(([dx, dy]) => { const t = document.elementFromPoint(r.left + r.width / 2 + dx, r.top + r.height / 2 + dy); return !!t && (t === e || e.contains(t)); });
      return { n: nm(e), w: Math.round(r.width), h: Math.round(r.height), ok: (r.width >= 44 || (p[2] && p[3])) && (r.height >= 44 || (p[0] && p[1])) };
    }) : [],
  };
};

const DISPO_MESSEN = () => {
  const R = (e) => e && e.getBoundingClientRect();
  const j = document.querySelector(".jd-knopf"), jr = R(j);
  const hit = jr && document.elementFromPoint(jr.left + jr.width / 2, jr.top + jr.height / 2);
  const kopf = [...document.querySelectorAll(".mainbar button")].filter((b) => R(b).width > 0).map((b) => Math.round(R(b).top));
  const raster = R(document.querySelector(".sx-raster"));
  // B4 : la carte « Neue Benachrichtigung » est FORCÉE (elle n'apparaît qu'à l'arrivée d'une notification) — même
  // élément, même place que celle de NotificationBell (.mainbar .nbell-wrap > .nbell-ruf).
  if (!document.querySelector(".mainbar .nbell-ruf")) {
    const wrap = document.querySelector(".mainbar .nbell-wrap");
    if (wrap) { const k = document.createElement("div"); k.className = "nbell-ruf"; k.setAttribute("data-banc", "1"); k.innerHTML = "<div><b>NEUE BENACHRICHTIGUNG</b><div>Banc</div></div>"; wrap.appendChild(k); }
  }
  const ruf = R(document.querySelector(".mainbar .nbell-ruf"));
  /** Nombre de lignes du libellé : les rectangles du texte, comptés par hauteur distincte. */
  const zeilen = (b) => { const sp = b.querySelector("span") || b; const rg = document.createRange(); rg.selectNodeContents(sp);
    return new Set([...rg.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size; };
  const mob = [...document.querySelectorAll("nav.mobbar>button")].filter((b) => R(b).width > 0).map((b) => ({ t: b.textContent.trim(), r: R(b).right, l: R(b).left, zeilen: zeilen(b) }));
  return { innerHeight, j: jr && { top: jr.top, bottom: jr.bottom, left: jr.left }, jErreicht: !!(hit && j.contains(hit)), kopfOben: Math.min(...kopf),
    rasterRechts: raster ? Math.round(raster.right) : null, ruf: ruf ? { top: Math.round(ruf.top), bottom: Math.round(ruf.bottom) } : null, mob };
};

// ---------------------------------------------------------------- le bureau (Disposition, Lage)
describe("Bureau · Lage à 440 × 956 (Pro Max, portrait, app installée)", () => {
  const R = {};
  beforeAll(async () => {
    for (const an of [false, true]) {
      const { ctx, page } = await oeffnen({ url: DISPO, profil: "Geschäftsführung", an });
      R[an] = { ...(await page.evaluate(DISPO_MESSEN)), ...(await page.evaluate(ALLGEMEIN, null)), fehler: page.fehler };
      await page.evaluate(() => document.querySelectorAll(".toasts").forEach((e) => e.remove()));
      await bild(page, `dispo-lage-440-${an ? "nachher" : "vorher"}`);
      await ctx.close();
    }
  }, 600000);

  it("constat AUS (rouge sur la base) : J sous la barre du bas, kopf sous l'île, 64 px perdus, carte hors écran", () => {
    const a = R[false];
    expect(a.jErreicht).toBe(false);
    expect(a.j.bottom).toBeGreaterThan(a.innerHeight - HOCH.bottom);
    expect(a.kopfOben).toBeLessThan(HOCH.top);
    expect(a.rasterRechts).toBeLessThanOrEqual(370);
    expect(a.ruf, "carte forcée").not.toBe(null);
    expect(a.ruf.top).toBeLessThan(0);
    expect(a.mob.length, "AUS : 3 entrées + Mehr, sans place pour J " + JSON.stringify(a.mob)).toBe(4);
  });

  it("AN : J atteint au doigt, au-dessus de la barre d'accueil, sur aucune entrée de la barre", () => {
    const a = R[true];
    expect(a.jErreicht, JSON.stringify(a)).toBe(true);
    expect(a.j.bottom).toBeLessThanOrEqual(a.innerHeight - HOCH.bottom + 0.5);
    for (const b of a.mob) expect(b.r <= a.j.left + 0.5 || b.l >= a.j.left + 44, JSON.stringify(b)).toBe(true);
  });
  it("AN : la barre du haut sous la Dynamic Island, la Lage pleine largeur, la carte de notification à l'écran", () => {
    const a = R[true];
    expect(a.kopfOben).toBeGreaterThanOrEqual(HOCH.top);
    expect(a.rasterRechts).toBeGreaterThanOrEqual(420);
    expect(a.ruf, "carte forcée").not.toBe(null);
    expect(a.ruf.top).toBeGreaterThanOrEqual(HOCH.top); expect(a.ruf.bottom).toBeLessThanOrEqual(a.innerHeight);
  });
  it("AN : la barre du bas garde deux entrées + Mehr (comme à 430 px), libellés sur une ligne", () => {
    const a = R[true];
    expect(a.mob.map((b) => b.t).length, JSON.stringify(a.mob)).toBe(3);
    for (const b of a.mob) expect(b.zeilen, `${b.t} sur une ligne`).toBe(1);
  });
  it("AUS et AN : aucun défilement horizontal, aucun champ < 16 px, aucune erreur", () => {
    for (const an of [false, true]) { const a = R[an]; expect(a.sw).toBeLessThanOrEqual(a.cw); expect(a.klein).toEqual([]); expect(a.fehler).toEqual([]); }
  });
});

describe("Bureau · Wochenplan et Kraftstoff à 440 × 956 sous la clé", () => {
  it("aucun défilement horizontal, champs ≥ 16 px, barre du haut sous l'île, J atteint", async () => {
    const { ctx, page } = await oeffnen({ url: DISPO, profil: "Geschäftsführung", an: true });
    for (const view of ["plan", "fuel"]) {
      await page.locator("button.burger").first().click();
      await page.locator(`[data-view=${view}]`).first().click();
      await page.waitForTimeout(2500);
      const a = { ...(await page.evaluate(DISPO_MESSEN)), ...(await page.evaluate(ALLGEMEIN, null)) };
      expect(a.sw, view).toBeLessThanOrEqual(a.cw);
      expect(a.klein, view).toEqual([]);
      expect(a.kopfOben, view).toBeGreaterThanOrEqual(HOCH.top);
      expect(a.jErreicht, view).toBe(true);
      await bild(page, `dispo-${view}-440-nachher`);
    }
    expect(page.fehler).toEqual([]);
    await ctx.close();
  }, 400000);
});

// ---------------------------------------------------------------- ⑥ « Wird geladen … » en sombre ; Teamleiter › Lage
const SKEL_KONTRAST = () => {
  const d = document.createElement("div"); d.id = "skel-probe";
  d.innerHTML = '<div class="skel-karte skel-lade" aria-busy="true"><div class="skel skel-z lang"></div><span class="fns">Wird geladen …</span></div>';
  document.querySelector(".content").prepend(d);
  const s = d.querySelector(".fns"); const rgb = (x) => x.match(/[\d.]+/g).map(Number);
  const L = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const a = L(rgb(getComputedStyle(s).color)), c = L(rgb(getComputedStyle(s.parentElement).backgroundColor));
  d.remove();
  return (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05);
};
describe("⑥ Thème sombre : la carte « Wird geladen … » lisible (≥ 4,5:1) ; Teamleiter › Lage pleine largeur", () => {
  it("constat AUS 2,9:1 en sombre ; AN ≥ 4,5:1 ; clair inchangé ; Teamleiter : 64 px vides AUS, pleine largeur AN", async () => {
    const k = {}, tl = {};
    for (const an of [false, true]) {
      const { ctx, page } = await oeffnen({ url: DISPO, profil: "Teamleiter", an, dsf: 1 });
      for (const dunkel of [false, true]) {
        await page.evaluate((d) => document.documentElement.setAttribute("data-theme", d ? "dark" : "light"), dunkel);
        await page.waitForTimeout(200);
        k[`${an}-${dunkel}`] = await page.evaluate(SKEL_KONTRAST);
      }
      tl[an] = await page.evaluate(() => { const r = document.querySelector(".sx-raster"); return r ? Math.round(r.getBoundingClientRect().right) : null; });
      await bild(page, `teamleiter-lage-dunkel-440-${an ? "nachher" : "vorher"}`);
      await ctx.close();
    }
    expect(k["false-true"], "constat AUS sombre").toBeLessThan(4.5);
    expect(k["true-true"], "AN sombre").toBeGreaterThanOrEqual(4.5);
    expect(k["true-false"]).toBeCloseTo(k["false-false"], 5);
    expect(k["true-false"]).toBeGreaterThanOrEqual(4.5);
    expect(tl[false], "constat AUS").toBeLessThanOrEqual(370);
    expect(tl[true], "AN").toBeGreaterThanOrEqual(420);
  }, 400000);
});

// ---------------------------------------------------------------- l'app du Mitarbeiter
const MA_ZIELE = ".maapp .mx-tseg>button, .maapp .mx-acts .mx-btn, .maapp .mx-team-push button, .maapp .mx-wa-comp .mx-ib0, .maapp .rk-plus, .maapp .mx-x";

async function maRunde(an) {
  const { ctx, page } = await oeffnen({ url: MA, an });
  const out = {};
  await page.locator("[data-anker=ma-tab-chat]").click();
  await page.waitForSelector(".maapp .mx-tseg>button", { timeout: 60000 }); await page.waitForTimeout(800);
  out.team = await page.evaluate(ALLGEMEIN, MA_ZIELE);
  await bild(page, `ma-team-440-${an ? "nachher" : "vorher"}`);
  // Bombe de date (PIN 11.12) : le fil « Kaiserslautern Hbf · 07.12 » du monde de démo (jours relatifs à aujourd'hui) est passé
  // dans « Archiviert » dès que sa journée est finie ; le banc ouvre le PREMIER fil de chantier non archivé de la liste
  // (« Heute » en tête) — le même écran de chat, les mêmes cibles mesurées.
  await page.locator('.maapp button.mx-trow[data-v^="bau:"]').first().click();
  await page.waitForSelector(".maapp .mx-wa-comp .mx-ib0", { timeout: 60000 }); await page.waitForTimeout(800);
  out.chat = await page.evaluate(ALLGEMEIN, MA_ZIELE);
  await bild(page, `ma-chat-440-${an ? "nachher" : "vorher"}`);
  await page.locator("[data-anker=ma-tab-tank]").click(); await page.waitForTimeout(1000);
  await page.getByText("Neue Anfrage").first().click(); await page.waitForTimeout(1000);
  out.kraft1 = await page.evaluate(ALLGEMEIN, ".mx-sheet button");
  await page.getByText("Diese Schicht wählen").first().click(); await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Weiter" }).first().click(); await page.waitForTimeout(1000);
  out.kraft2 = await page.evaluate(ALLGEMEIN, ".mx-sheet button");
  await bild(page, `ma-kraftstoff2-440-${an ? "nachher" : "vorher"}`);
  await page.keyboard.press("Escape");
  await page.goto(basis + MA, { waitUntil: "domcontentloaded" }); await page.waitForSelector(".maapp .mx-tabbar", { timeout: 150000 }); await page.waitForTimeout(1200);
  if (an) await page.evaluate(ANSCHALTEN);
  await page.locator("button.mx-avb").first().click(); await page.waitForTimeout(1000);
  out.profil = await page.evaluate(ALLGEMEIN, MA_ZIELE);
  await bild(page, `ma-profil-440-${an ? "nachher" : "vorher"}`);
  out.fehler = page.fehler;
  await ctx.close();
  return out;
}

describe("App MA à 440 × 956 : Team, chat, Kraftstoff ①②, profil", () => {
  const R = {};
  beforeAll(async () => { R[false] = await maRunde(false); R[true] = await maRunde(true); }, 600000);
  const schlecht = (o) => [...o.team.ziele, ...o.chat.ziele, ...o.profil.ziele].filter((z) => !z.ok);
  it("AUS et AN : chaque cible ≥ 44 × 44 au doigt (boîte, ou zone de toucher ::after déjà posée par la maison)", () => {
    for (const an of [false, true]) {
      expect(schlecht(R[an])).toEqual([]);
      expect(R[an].team.ziele.length).toBeGreaterThan(0);
      expect(R[an].chat.ziele.length).toBeGreaterThan(0);
    }
  });
  it("AUS et AN : aucun défilement horizontal, champs ≥ 16 px (Kraftstoff ②, chat), aucune erreur", () => {
    for (const an of [false, true]) {
      for (const k of ["team", "chat", "kraft1", "kraft2", "profil"]) {
        expect(R[an][k].sw, k).toBeLessThanOrEqual(R[an][k].cw);
        expect(R[an][k].klein, k).toEqual([]);
      }
      expect(R[an].kraft1.ziele.filter((z) => !z.ok)).toEqual([]);
      expect(R[an].fehler).toEqual([]);
    }
  });
});

// ---------------------------------------------------------------- paysage
const SEITEN = (inset) => {
  const vw = innerWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== "hidden" && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < vw && !e.closest(".side:not(.open), [aria-hidden=true]"); };
  return [...document.querySelectorAll("button, a[href], input, h1, h2")].filter(vis).filter((e) => { const r = e.getBoundingClientRect(); return r.left < inset - 0.5 || r.right > vw - inset + 0.5; })
    .map((e) => (e.getAttribute("aria-label") || e.textContent).trim().slice(0, 20) + " " + Math.round(e.getBoundingClientRect().left) + "-" + Math.round(e.getBoundingClientRect().right));
};
describe("Paysage 956 × 440 : rien sous l'île ni les coins", () => {
  for (const [name, url, profil] of [["ma", MA, null], ["dispo", DISPO, "Geschäftsführung"]]) {
    it(name, async () => {
      const r = {};
      for (const an of [false, true]) {
        const { ctx, page } = await oeffnen({ url, profil, an, w: 956, h: 440, insets: QUER, dsf: 2 });
        await page.evaluate(() => document.querySelectorAll(".toasts, .nbell-ruf").forEach((e) => e.remove()));
        r[an] = await page.evaluate(SEITEN, QUER.left);
        r["sw" + an] = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        await bild(page, `quer-${name}-${an ? "nachher" : "vorher"}`);
        await ctx.close();
      }
      expect(r[false].length, "constat AUS").toBeGreaterThan(0);
      expect(r[true], "AN").toEqual([]);
      expect(r.swtrue).toBeLessThanOrEqual(0);
    }, 400000);
  }
});

// ---------------------------------------------------------------- AUS = la base ; iPhone 17 Pro sous la clé
/** Le texte de chaque feuille, par feuille (id, data-vite-dev-id ou href) : les feuilles des écrans chargés à la demande
 *  arrivent selon le moment ; on compare donc feuille par feuille celles que les deux pages ont. */
const BLAETTER = () => {
  const m = {};
  [...document.styleSheets].forEach((s, i) => { const n = s.ownerNode; const k = (n && (n.id || (n.getAttribute && n.getAttribute("data-vite-dev-id")) || n.href)) || ("#" + i);
    try { m[k] = [...s.cssRules].map((r) => r.cssText).join("\n"); } catch { m[k] = "?"; } });
  return { m, attr: document.documentElement.hasAttribute("data-ui-iphone17"), stil: !!document.getElementById("ui-iphone17-stil") };
};
describe("AUS = la base, au caractère près", () => {
  it("MA et bureau : sans la clé, chaque feuille (md5) est celle d'une page sans le poseur ; ni attribut ni feuille", async () => {
    for (const [url, profil] of [[MA, null], [DISPO, "Geschäftsführung"]]) {
      const md5 = {};
      for (const ohnePoser of [true, false]) {
        const { ctx, page } = await oeffnen({ url, profil, ohnePoser, dsf: 1 });
        await page.waitForTimeout(500);
        const b = await page.evaluate(BLAETTER);
        expect(b.attr).toBe(false); expect(b.stil).toBe(false);
        md5[ohnePoser] = Object.fromEntries(Object.entries(b.m).map(([k, t]) => [k, createHash("md5").update(t).digest("hex")]));
        expect(Object.values(b.m).join("\n").includes("max-width: 430px")).toBe(true);   // les bornes « téléphone » à leur place
        await ctx.close();
      }
      const gemeinsam = Object.keys(md5[true]).filter((k) => k in md5[false]);
      expect(gemeinsam.length, url).toBeGreaterThanOrEqual(20);
      for (const k of gemeinsam) expect(md5[false][k], `${url} ${k}`).toBe(md5[true][k]);
    }
  }, 400000);
});

describe("iPhone 17 Pro (402 × 874) sous la clé : rien de cassé", () => {
  it("bureau : J atteint, barre du haut sous l'île, 2 entrées + Mehr, aucun défilement ; MA : cibles ≥ 44", async () => {
    let { ctx, page } = await oeffnen({ url: DISPO, profil: "Geschäftsführung", an: true, w: 402, h: 874 });
    const a = { ...(await page.evaluate(DISPO_MESSEN)), ...(await page.evaluate(ALLGEMEIN, null)) };
    expect(a.jErreicht).toBe(true); expect(a.kopfOben).toBeGreaterThanOrEqual(HOCH.top);
    expect(a.mob.length).toBe(3); expect(a.sw).toBeLessThanOrEqual(a.cw);
    await ctx.close();
    ({ ctx, page } = await oeffnen({ url: MA, an: true, w: 402, h: 874 }));
    await page.locator("[data-anker=ma-tab-chat]").click();
    await page.waitForSelector(".maapp .mx-tseg>button", { timeout: 60000 }); await page.waitForTimeout(800);
    const m = await page.evaluate(ALLGEMEIN, MA_ZIELE);
    expect(m.ziele.filter((z) => !z.ok)).toEqual([]); expect(m.sw).toBeLessThanOrEqual(m.cw);
    await ctx.close();
  }, 400000);
});
