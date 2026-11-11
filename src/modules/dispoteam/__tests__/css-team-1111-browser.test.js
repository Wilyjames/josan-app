// ============================================================
//  11.11.2026 · M3.css-team — WAGON W1-team du balayage CSS (m3-css-balayage/DEFAUTS.md, defauts.json wagon W1-team).
//  Banc NAVIGATEUR (Chromium + vite local, monde ?dev=dispo&welt=komm ; aucune requête hors 127.0.0.1).
//  Écran « Team / Kommunikation » (view showroom), profils dispo et admin, thèmes clair et sombre.
//
//  Il mesure, sur l'écran peint, les défauts G2/G3 du wagon qui sont CORRIGEABLES ici :
//    ① span.body > span.l > span.tm            contraste 2,76:1 en clair      (G2 2.3)
//    ② span[data-anker="team.zeile.dringend"]  contraste 2,25:1 en sombre     (G2 2.6)
//    ③ span[data-anker="team.zeile.geburtstag"] contraste 2,32:1 en clair     (G2 2.20)
//    ④ button[data-anker="team.sender.profil"] « débordement » de +4 px → FAUX POSITIF (G2 2.25)
//    ⑤ button[data-anker="team.sender.profil"] contraste 2,26:1 en sombre     (G2 2.26)
//    ⑥ button[data-anker="team.pin"] > span    coupé de +259 px sans ellipse  (G2 2.37)
//    ⑦ span.l > span.ics > span.badge          contraste 3,03:1               (G3 3.8)
//    ⑧ div[data-anker="team.online"] … > span  contraste 3,59:1 en clair      (G3 3.9)
//    ⑨ div.m.me > div.bub > span.meta          contraste 3,48:1 en sombre     (G3 3.15)
//    ⑩ span.body > span.l > span.pv            contraste 4,23:1 en clair      (G3 3.16)
//    ⑪ #rail .rb > span.c                      contraste 3,03:1 en clair      (G3 3.10-3.14)
//
//  ④ est un FAUX POSITIF, et le banc le fige : les +4 px ne sont pas du texte mais la ZONE DE DOIGT du lien
//  (kommRahmen.css:1609, `.km-sender-link::after{inset:-10px -4px}`), qui dépasse de 4 px à droite et compte donc
//  dans scrollWidth. Avec `content:none` sur ce ::after, scrollWidth retombe à clientWidth (145 → 141) ; aucun
//  caractère n'est coupé et la bulle ne défile pas (scrollWidth = clientWidth). Rien à corriger : on ne rétrécit
//  pas une cible du doigt pour faire taire une sonde. Le banc vérifie ici ce qui compte : le texte tient.
//
//  ⑪ est LA BARRE DE RUBRIQUES (#rail). Elle était exclue de ce wagon tant que le hotfix A
//  a/hotfix-team-rubriken-1111 n'était pas en prod ; il y est, et M3.chef-css l'a rouverte à la correction
//  le 11.11. Depuis ce hotfix la barre est REPLIÉE à chaque ouverture de Team : le banc la déplie par le
//  geste nommé de la maison, le chevron près de « Chats » (data-anker team.kopf.umschalten.liste).
//
//  HORS BANC, et c'est voulu : team.rail.me « DU » (G2 2.10), relevé à 1,02:1 par le balayage, n'est plus
//  reproductible — l'avatar a un fond (--km-av-0) et tient 4,61:1 en clair, 6,59:1 en sombre. Il a été réglé
//  entre la base du balayage (a1d194224d) et la prod. Les chiffres sont dans RAPPORT-m3-css-team-1111.md.
//
//  La règle du contraste est celle de la sonde (scripts/m3-css/messen.js) : WCAG 2.x, fond composé
//  des couches peintes, seuil 4,5 (3 au-delà de 24 px, ou 18,66 px en gras).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const WAHL = { admin: "Administrator", gf: "Geschäftsführung", dispo: "Einsatzleitung", buero: "Verwaltung" };
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

/** Le monde local, un profil, un thème, une largeur — et Team (showroom) ouvert. */
async function team(profil, breite, theme) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 500 ? 780 : 900 }, reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage indisponible */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1000);
  await page.evaluate(() => document.querySelector('.side [data-view="showroom"]').click());
  await page.waitForSelector("#komm-maquette.teamapp #clist .row", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  return page;
}

/** La mesure, dans la page : contraste (WCAG, fond composé) et débordement, par sélecteur. */
const MESURE = `(() => {
  const cs = (e) => getComputedStyle(e);
  // Chromium rend aussi bien « rgb(0, 168, 132) » que « color(srgb .99 .99 .98 / .55) » ou « oklch(...) » :
  // on passe par un canevas, qui rend toujours les octets sRGB réellement peints — aucune syntaxe à deviner.
  const cv = document.createElement("canvas"); cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (v) => {
    const t = String(v).trim();
    if (!t || t === "none" || t === "transparent") return null;
    const sur = (fond) => { cx.globalCompositeOperation = "source-over"; cx.clearRect(0, 0, 1, 1);
      cx.fillStyle = fond; cx.fillRect(0, 0, 1, 1); cx.fillStyle = t; cx.fillRect(0, 0, 1, 1);
      return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const b = sur("#000"), w = sur("#fff");
    const a = Math.round((1 - (w[0] - b[0] + w[1] - b[1] + w[2] - b[2]) / 765) * 1000) / 1000;
    if (a <= 0) return [0, 0, 0, 0];
    return [b[0] / a, b[1] / a, b[2] / a, a];
  };
  const misch = (h, b) => { const a = h[3]; return [h[0] * a + b[0] * (1 - a), h[1] * a + b[1] * (1 - a), h[2] * a + b[2] * (1 - a), 1]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fondDe = (el) => {
    const lagen = [];
    for (let e = el; e; e = e.parentElement) {
      const s = cs(e);
      if (s.backgroundImage && s.backgroundImage !== "none") return null;
      if (s.filter && s.filter !== "none") return null;
      const c = rgba(s.backgroundColor);
      if (c && c[3] > 0) { lagen.push(c); if (c[3] >= 1) break; }
    }
    let fond = [255, 255, 255, 1];
    if (!lagen.length || lagen[lagen.length - 1][3] < 1) { const c = rgba(cs(document.documentElement).backgroundColor); fond = c && c[3] > 0 ? misch(c, fond) : fond; }
    for (let i = lagen.length - 1; i >= 0; i--) fond = misch(lagen[i], fond);
    return fond;
  };
  const opac = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= +cs(e).opacity; return o; };
  const visible = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = cs(el); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const une = (el) => {
    const s = cs(el);
    const fg0 = rgba(s.color), bg = fondDe(el);
    const o = { t: (el.textContent || "").trim().slice(0, 34), fg: s.color, fs: parseFloat(s.fontSize), fw: s.fontWeight,
      sw: el.scrollWidth, cw: el.clientWidth, deborde: el.scrollWidth - el.clientWidth, ell: s.textOverflow };
    if (fg0 && bg) {
      const fg = misch([fg0[0], fg0[1], fg0[2], fg0[3] * opac(el)], bg);
      const L1 = lum(fg), L2 = lum(bg);
      o.ratio = Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100;
      o.bg = "rgb(" + bg.slice(0, 3).map(Math.round).join(",") + ")";
      o.seuil = (o.fs >= 24 || (o.fs >= 18.66 && +s.fontWeight >= 700)) ? 3 : 4.5;
    }
    return o;
  };
  const out = {};
  for (const [k, sel] of Object.entries(SELECTEURS)) out[k] = [...document.querySelectorAll(sel)].filter(visible).map(une);
  // ④ : séparer le TEXTE (les enfants peints) de la zone de doigt ::after, qui dépasse elle aussi dans scrollWidth.
  const st = document.createElement("style");
  st.textContent = '#komm-maquette.teamapp .km-sender-link::after{content:none!important}';
  for (const o of out.sender || []) o.texteDeborde = o.deborde;
  for (const el of document.querySelectorAll(SELECTEURS.sender)) {
    const o = (out.sender || []).find((x) => x.t === (el.textContent || "").trim().slice(0, 34));
    if (!o) continue;
    const droiteEnfants = [...el.children].reduce((m2, e) => Math.max(m2, e.getBoundingClientRect().right), el.getBoundingClientRect().left);
    o.texteDeborde = Math.round(droiteEnfants - el.getBoundingClientRect().right);
    o.avant = el.scrollWidth - el.clientWidth;
  }
  document.head.appendChild(st);
  for (const el of document.querySelectorAll(SELECTEURS.sender)) {
    const o = (out.sender || []).find((x) => x.t === (el.textContent || "").trim().slice(0, 34));
    if (o) o.apresDeborde = o.deborde - (el.scrollWidth - el.clientWidth);
  }
  st.remove();
  // ⑥ la barre d'épingle : le texte coupé par la colonne du fil, pas seulement par sa propre boîte
  const pin = document.querySelector('button[data-anker="team.pin"] > span');
  if (pin) {
    const chat = pin.closest("main#chat") || pin.closest("#chat");
    out.pinCoupe = [{ t: (pin.textContent || "").trim().slice(0, 34), sw: pin.scrollWidth, cw: pin.clientWidth,
      deborde: pin.scrollWidth - pin.clientWidth, ell: cs(pin).textOverflow,
      droite: Math.round(pin.getBoundingClientRect().right), chatDroite: chat ? Math.round(chat.getBoundingClientRect().right) : null }];
  }
  return out;
})()`;

const SELECTEURS = {
  tm: 'span.body > span.l > span.tm',
  urg: '#clist span[data-anker="team.zeile.dringend"].badge.urg',
  geb: 'span[data-anker="team.zeile.geburtstag"].km-geb-pv',
  sender: 'button[data-anker="team.sender.profil"].km-sender-link',
  pin: 'button[data-anker="team.pin"].pinbar > span',
  ics: 'span.l > span.ics > span.badge',
  online: 'div[data-anker="team.online"].km-online > span.km-online-t > span',
  meta: 'div.m.me > div.bub > span.meta',
  pv: 'span.body > span.l > span.pv',
  railc: '#rail .rb > span.c:not([data-r])',
  railrot: '#rail .rb > span.c[data-r]',
};
const mesurer = (page) => page.evaluate("const SELECTEURS=" + JSON.stringify(SELECTEURS) + ";" + MESURE);

/** Le pire d'un lot (ratio le plus bas / débordement le plus grand), avec son texte — pour que le rouge se lise. */
const pireRatio = (lot) => lot.filter((x) => typeof x.ratio === "number").sort((a, b) => a.ratio - b.ratio)[0] || null;
const pireDeb = (lot) => lot.slice().sort((a, b) => b.deborde - a.deborde)[0] || null;
const dit = (x) => x ? `« ${x.t} » ${x.ratio}:1 (seuil ${x.seuil}) ${x.fg} sur ${x.bg}` : "rien de mesuré";
const ditD = (x) => x ? `« ${x.t} » +${x.deborde}px (${x.sw} dans ${x.cw}, text-overflow:${x.ell})` : "rien de mesuré";

describe("W1-team · contraste et débordements de l'écran Team (clair)", () => {
  for (const [profil, breite] of [["dispo", 768], ["admin", 1280]]) {
    it(`${profil} ${breite}px clair : heure, anniversaire, aperçu, pastilles et « online » tiennent 4,5:1`, async () => {
      const page = await team(profil, breite, "hell");
      const m = await mesurer(page);
      const tm = pireRatio(m.tm);
      expect(tm, "① une heure de ligne mesurée").toBeTruthy();
      expect(tm.ratio, `① heure de la liste : ${dit(tm)}`).toBeGreaterThanOrEqual(tm.seuil);
      const geb = pireRatio(m.geb);
      if (geb) expect(geb.ratio, `③ ligne d'anniversaire : ${dit(geb)}`).toBeGreaterThanOrEqual(geb.seuil);
      const ics = pireRatio(m.ics);
      if (ics) expect(ics.ratio, `⑦ pastille de la ligne : ${dit(ics)}`).toBeGreaterThanOrEqual(ics.seuil);
      const on = pireRatio(m.online);
      if (on) expect(on.ratio, `⑧ « Gerade niemand online » : ${dit(on)}`).toBeGreaterThanOrEqual(on.seuil);
      const pv = pireRatio(m.pv);
      if (pv) expect(pv.ratio, `⑩ aperçu de la ligne : ${dit(pv)}`).toBeGreaterThanOrEqual(pv.seuil);
      await page.context().close();
    }, 240000);
  }
});

describe("W1-team · contraste de l'écran Team (sombre)", () => {
  for (const [profil, breite] of [["dispo", 768], ["admin", 1280]]) {
    it(`${profil} ${breite}px sombre : pastille « Dringend », nom d'expéditeur et heure de bulle tiennent 4,5:1`, async () => {
      const page = await team(profil, breite, "dunkel");
      const m = await mesurer(page);
      const urg = pireRatio(m.urg);
      if (urg) expect(urg.ratio, `② pastille « Dringend » : ${dit(urg)}`).toBeGreaterThanOrEqual(urg.seuil);
      const se = pireRatio(m.sender);
      expect(se, "⑤ un nom d'expéditeur mesuré").toBeTruthy();
      expect(se.ratio, `⑤ nom d'expéditeur : ${dit(se)}`).toBeGreaterThanOrEqual(se.seuil);
      const me = pireRatio(m.meta);
      if (me) expect(me.ratio, `⑨ heure de ma bulle : ${dit(me)}`).toBeGreaterThanOrEqual(me.seuil);
      const ics = pireRatio(m.ics);
      if (ics) expect(ics.ratio, `⑦ pastille de la ligne : ${dit(ics)}`).toBeGreaterThanOrEqual(ics.seuil);
      await page.context().close();
    }, 240000);
  }
});

describe("W1-team · rien ne déborde de sa boîte dans Team", () => {
  for (const [breite, theme] of [[768, "hell"], [820, "dunkel"], [1280, "hell"]]) {
    it(`dispo ${breite}px ${theme} : le nom d'expéditeur tient dans son bouton, la barre d'épingle s'arrête en « … »`, async () => {
      const page = await team("dispo", breite, theme);
      const m = await mesurer(page);
      const se = pireDeb(m.sender);
      expect(se, "④ un nom d'expéditeur mesuré").toBeTruthy();
      // ④ faux positif : le texte du nom tient dans le bouton (c'est la zone de doigt ::after qui dépasse de 4 px).
      expect(se.texteDeborde, `④ nom d'expéditeur, le TEXTE : ${ditD(se)} — débordement du texte ${se.texteDeborde}px`).toBeLessThanOrEqual(0);
      expect(se.apresDeborde, `④ les 4 px sont bien la zone de doigt ::after, pas du texte : ${ditD(se)}`).toBe(se.deborde);
      const pin = (m.pinCoupe || [])[0];
      if (pin) {
        // ⑥ la preuve du défaut : un texte plus large que sa boîte, coupé NET (text-overflow:clip) par la colonne du fil.
        if (pin.deborde > 0) expect(pin.ell, `⑥ barre d'épingle coupée sans ellipse : ${ditD(pin)}`).toBe("ellipsis");
        if (pin.chatDroite !== null) expect(pin.droite, `⑥ barre d'épingle hors de la colonne du fil (${pin.droite} > ${pin.chatDroite})`).toBeLessThanOrEqual(pin.chatDroite);
      }
      await page.context().close();
    }, 240000);
  }
});

describe("W1-team · les compteurs de la barre de rubriques, barre dépliée", () => {
  for (const [breite, theme, seuilAttendu] of [[1280, "hell", 4.5], [1280, "dunkel", 4.5]]) {
    it(`dispo ${breite}px ${theme} : les compteurs du rail tiennent 4,5:1, « Ausgang » garde son rouge`, async () => {
      const page = await team("dispo", breite, theme);
      // Depuis le hotfix A des rubriques, la barre s'ouvre REPLIÉE au bureau : on la déplie par le geste nommé
      // de la maison — le chevron près de « Chats » —, jamais en forçant un style.
      await page.click('[data-anker="team.kopf.umschalten.liste"]');
      await page.waitForSelector("#komm-maquette.teamapp #rail .rb", { state: "visible", timeout: 60000 });
      await page.waitForTimeout(600);
      const m = await mesurer(page);
      const rc = pireRatio(m.railc);
      expect(rc, "⑪ un compteur du rail mesuré, barre dépliée").toBeTruthy();
      expect(m.railc.length, "⑪ les compteurs du rail sont bien là").toBeGreaterThanOrEqual(3);
      expect(rc.ratio, `⑪ compteur du rail : ${dit(rc)}`).toBeGreaterThanOrEqual(seuilAttendu);
      // « Ausgang » (data-r) n'est pas touché : son rouge reste celui de la maison, et il tenait déjà le seuil.
      const rr = pireRatio(m.railrot);
      if (rr) expect(rr.ratio, `⑪ compteur rouge d'« Ausgang », inchangé : ${dit(rr)}`).toBeGreaterThanOrEqual(rr.seuil);
      await page.context().close();
    }, 240000);
  }
});
