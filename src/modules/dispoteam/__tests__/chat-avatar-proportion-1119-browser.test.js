// ============================================================
//  19.11.2026 · HOTFIX (propriétaire, capture du chat de groupe à ~835 px) — les photos de profil des bulles sont
//  déformées. Clé `ui:chat_avatar_proportion_1119` (AUS). Fiche : docs/schalter/ui-chat-avatar-proportion-1119.md.
//  Banc NAVIGATEUR (Chromium + vite, monde local ?dev=dispo&welt=komm, Geschäftsführung ; rien hors de 127.0.0.1).
//  Photos INVENTÉES, non carrées (300×500 et 500×300, dessinées au canvas), posées dans le magasin de démo sous
//  `foto:d:<email>` (la clé que lit teamFotos.js). La clé est allumée par la VRAIE carte (backendFlag._readFromFuerBank).
//  Mesures, fil « Ganzes Team » (photos) et « Alle Mitarbeiter » (initiales, bande « ungelesen ») :
//   ① AUS (rien ne change) : pas d'attribut ; le rond de l'expéditeur est le bouton d'aujourd'hui (28×44 à la souris,
//      44×44 au toucher) — témoin du défaut, et preuve que la clé éteinte ne touche à rien ;
//   ② AN, 390 / 835 / 1280 : chaque rond de Team est un CERCLE (largeur = hauteur), la photo garde ses proportions
//      (rapport rendu = naturalWidth/naturalHeight, background-size: cover), le rond ne passe pas sous sa bulle,
//      la cible du toucher garde 44 (elementFromPoint à ±20 px du centre) ;
//   ③ 835, « Alle Mitarbeiter » : la bande « ungelesen » dépasse la liste (476 pour 461) ; AUS, une molette horizontale
//      la fait glisser de côté ; AN, la liste ne défile qu'en hauteur (overflow-x hidden, scrollLeft reste 0).
//  Rouge sans la clé (② ③ : 28×44, 44×44 sous la bulle, la liste glisse de côté), vert avec.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SCHLUESSEL = "ui:chat_avatar_proportion_1119";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

/** Photos inventées non carrées, dans le magasin de démo (MEM) : une sur deux en portrait, l'autre en paysage. */
async function fotosSetzen() {
  const bild = (w, h, farbe) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    g.fillStyle = farbe; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; const r = Math.min(w, h) * 0.3; g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.fill(); return c.toDataURL("image/png"); };
  const hoch = bild(300, 500, "#2a7f62"), quer = bild(500, 300, "#8a3b9c");
  const st = window.__bancSpeicher;
  const ids = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11", "m12", "m21", "m22", "m23", "m24", "m25"];
  for (let i = 0; i < ids.length; i++) await st.sSet("foto:d:" + ids[i] + "@komm.demo", i % 2 ? quer : hoch);
}

async function team(w, h, an, fil) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Geschäftsführung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 120000 });
  // `import()` en TEXTE : vitest réécrit les import() du fichier de banc, même dans une fonction passée au navigateur.
  await page.evaluate("import('/src/lib/storage.js').then((m) => { window.__bancSpeicher = m; })");
  await page.evaluate(fotosSetzen);
  if (an) await page.evaluate(`import('/src/data/backendFlag.js').then((m) => m._readFromFuerBank({ ${JSON.stringify(SCHLUESSEL)}: "an" }))`);
  await page.evaluate(() => document.querySelector('[data-view="showroom"]').click());
  await page.waitForSelector("#komm-maquette #rail", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate((x) => document.querySelector(`#komm-maquette [data-anker="team.zeile.${x}"]`).click(), fil);
  await page.waitForSelector("#komm-maquette #msgs .m", { state: "attached", timeout: 60000 });
  await page.waitForTimeout(1200);
  return page;
}

/** Les ronds de Team visibles : boîte, et la photo rendue (taille naturelle passée par background-size). */
const ronde = (page) => page.evaluate(async () => {
  const nat = (url) => new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.onerror = () => ok(null); i.src = url; });
  const aus = [];
  for (const e of document.querySelectorAll("#komm-maquette .av")) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const cs = getComputedStyle(e); const m = /url\("?([^")]+)"?\)/.exec(e.style.backgroundImage || "");
    let bild = null;
    if (m && m[1].startsWith("data:image")) {
      const n = await nat(m[1]); const bs = cs.backgroundSize.split(",")[0].trim();
      if (n && bs === "cover") { const k = Math.max(r.width / n[0], r.height / n[1]); bild = { nat: n[0] / n[1], ren: (n[0] * k) / (n[1] * k), bs }; }
      else if (n) bild = { nat: n[0] / n[1], ren: null, bs };
    }
    aus.push({ cls: e.className, tag: e.tagName, w: r.width, h: r.height, bild });
  }
  return aus;
});
/** Les ronds des expéditeurs (bulles) : boîte, recouvrement par la bulle, cible au toucher. */
const sender = (page) => page.evaluate(() => {
  const liste = document.querySelector("#komm-maquette #msgs").getBoundingClientRect();
  return [...document.querySelectorAll("#komm-maquette #msgs .m .gav .av")].map((e) => {
    const r = e.getBoundingClientRect(); const b = e.closest(".m").querySelector(".bub").getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const sichtbar = r.width > 0 && cy - 22 > liste.top && cy + 22 < liste.bottom;
    const trifft = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); };
    return { w: r.width, h: r.height, unter: r.right - b.left, sichtbar, ziel: sichtbar ? [trifft(cx, cy - 20), trifft(cx, cy + 20), trifft(cx - 20, cy)].every(Boolean) : null, button: e.tagName === "BUTTON" };
  }).filter((x) => x.w > 0);
});

describe("ui:chat_avatar_proportion_1119 · AUS : rien ne change", () => {
  it("① 835 et 390, clé éteinte : pas d'attribut, le bouton d'aujourd'hui (28×44 / 44×44)", async () => {
    for (const [w, h, erwartet] of [[835, 1000, [28, 44]], [390, 844, [44, 44]]]) {
      const page = await team(w, h, false, "team");
      expect(await page.evaluate(() => document.querySelector("#komm-maquette").hasAttribute("data-av-proportion")), `${w} : aucun attribut sous AUS`).toBe(false);
      const s = (await sender(page)).filter((x) => x.button);
      expect(s.length, `${w} : des ronds d'expéditeur (boutons) dans « Ganzes Team »`).toBeGreaterThan(0);
      for (const x of s) expect([Math.round(x.w), Math.round(x.h)], `${w} : le rond d'aujourd'hui, inchangé`).toEqual(erwartet);
      await page.context().close();
    }
  }, 300000);
});

describe("ui:chat_avatar_proportion_1119 · AN : des cercles, des photos sans déformation", () => {
  for (const [w, h] of [[390, 844], [835, 1000], [1280, 800]]) {
    it(`② ${w} : chaque rond est un cercle, la photo garde ses proportions, la bulle ne le couvre pas, cible 44`, async () => {
      const page = await team(w, h, true, "team");
      expect(await page.evaluate(() => document.querySelector("#komm-maquette").hasAttribute("data-av-proportion")), "la clé « an » pose l'attribut").toBe(true);
      const alle = await ronde(page);
      const fotos = alle.filter((a) => a.bild);
      expect(fotos.length, "des photos inventées sont montrées (bulles et/ou liste)").toBeGreaterThan(0);
      expect(fotos.some((a) => a.tag === "BUTTON"), "au moins une photo d'expéditeur dans une bulle").toBe(true);
      for (const a of alle) expect(Math.abs(a.w - a.h), `${a.tag}.${a.cls} ${a.w}×${a.h} : largeur = hauteur`).toBeLessThanOrEqual(0.5);
      for (const a of fotos) {
        expect(a.bild.bs, `${a.cls} : la photo couvre (cover)`).toBe("cover");
        expect(Math.abs(a.bild.ren - a.bild.nat), `${a.cls} : rapport rendu = rapport naturel`).toBeLessThan(0.01);
      }
      const s = await sender(page);
      for (const x of s) {
        expect([Math.round(x.w), Math.round(x.h)], "le rond de l'expéditeur : 28 × 28").toEqual([28, 28]);
        expect(x.unter, "le rond s'arrête avant sa bulle").toBeLessThanOrEqual(0);
      }
      const ziele = s.filter((x) => x.button && x.sichtbar);
      expect(ziele.length, "au moins un rond-bouton visible").toBeGreaterThan(0);
      for (const x of ziele) expect(x.ziel, "la cible garde 44 (±20 px du centre)").toBe(true);
      await page.context().close();
    }, 300000);
  }
  it("③ 835, « Alle Mitarbeiter » : la liste ne défile plus de côté (AUS : témoin du dépassement)", async () => {
    for (const an of [false, true]) {
      const page = await team(835, 1000, an, "alle");
      const vor = await page.evaluate(() => { const l = document.querySelector("#komm-maquette #msgs"); const r = l.getBoundingClientRect();
        return { sw: l.scrollWidth, cw: l.clientWidth, ox: getComputedStyle(l).overflowX, bar: !!l.querySelector(".unreadbar"), x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      expect(vor.bar, "la bande « ungelesen » est là (décor de la démo)").toBe(true);
      expect(vor.sw, "la bande dépasse la liste (team.js, margin -8 %) — dans les deux cas").toBeGreaterThan(vor.cw);
      // le geste de l'utilisateur : une molette horizontale sur la liste
      await page.mouse.move(vor.x, vor.y); await page.mouse.wheel(120, 0); await page.waitForTimeout(300);
      const links = await page.evaluate(() => document.querySelector("#komm-maquette #msgs").scrollLeft);
      if (an) { expect(vor.ox, "AN : la liste ne défile qu'en hauteur").toBe("hidden"); expect(links, "AN : la molette ne décale rien").toBe(0); }
      else { expect(vor.ox, "AUS : le réglage d'aujourd'hui").toBe("auto"); expect(links, "AUS : la liste glisse de côté (défaut d'aujourd'hui)").toBeGreaterThan(0); }
      await page.context().close();
    }
  }, 300000);
});
