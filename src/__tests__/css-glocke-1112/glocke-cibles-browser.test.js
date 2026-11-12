// ============================================================
//  M3.audit-dispo · 12.11.2026 — wagon W10-glocke (correction n° 2 du balayage CSS).
//  Banc NAVIGATEUR (vite + Chromium, monde local ?dev=dispo&welt=komm, arbre gardé
//  par banc-ohne-prod @6dfaaf9adb, aucune requête hors 127.0.0.1).
//
//  CE QU'IL MESURE, sur les boutons d'action du panneau de notifications
//  ([data-anker^="glocke.aktion-"]), à 360/412/768/1280 × clair/sombre,
//  doigt simulé ≤ 1180 px et souris au-delà :
//   · la cible réelle (boîte du bouton, élargie par une zone ::after posée en absolu) ;
//   · le contraste du texte sur son fond peint réel.
//
//  SEUILS : 44 px au doigt (cible de la maison), 24 px à la souris (WCAG 2.5.8),
//  4,5:1 pour le texte (WCAG 1.4.3), en clair COMME en sombre.
//
//  GARDE DE VÉRITÉ — deux verrous, parce qu'un banc qui ne mesure rien ne trouve
//  rien de trop petit et rend un VERT vide :
//   1. la feuille du correctif pose --w10-glocke sur le panneau ; le banc le relit
//      À CHAQUE LARGEUR avant de mesurer ;
//   2. il exige d'avoir mesuré au moins un bouton d'action à chaque largeur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const BREITEN = [360, 412, 768, 1280];
const SOLL_FEIN = 24, SOLL_GROB = 44, SOLL_KONTRAST = 4.5;

let server, browser, basis;
const fremd = [];
const messungen = [];
// Rouges dus a un GROUPE D'OPACITE d'ancetre, que nulle regle posee sur le descendant ne peut
// quitter : ils sont tenus a part, non pour les excuser, mais parce que leur correction est une
// ligne de styles.js dont le jeton ne m'appartient pas. Ils ont leur propre essai, qui reste ROUGE.
const blassParOpacite = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"),
    logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);

afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function seite(theme, tactile) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", hasTouch: tactile });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 180000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 180000 });
  await page.waitForTimeout(1500);
  return page;
}

async function panneau(page) {
  await page.evaluate(() => {
    const p = document.querySelector('[data-anker="schale-glocke-panel"]');
    if (!p) document.querySelector('[data-anker="schale-glocke-knopf"]')?.click();
  });
  await page.waitForSelector('[data-anker="schale-glocke-panel"]', { state: "attached", timeout: 30000 });
  await page.waitForTimeout(700);
  await calmer(page);
}

// `.nc-akt` porte `transition: background .12s` : une mesure prise pendant le fondu lit une
// couleur intermédiaire et invente un défaut. On attend que PLUS AUCUNE animation ne tourne.
async function calmer(page) {
  await page.evaluate(async () => {
    for (let i = 0; i < 20; i++) {
      const a = document.getAnimations().filter((x) => x.playState === "running");
      if (!a.length) break;
      await Promise.race([Promise.all(a.map((x) => x.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 300))]);
    }
  });
  await page.waitForTimeout(150);
}

// mesure dans la page : cible réelle + contraste du texte sur son fond peint
function messen() {
  const lum = (c) => { const f = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const rgb = (s) => { const m = String(s).match(/-?[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; };
  const alpha = (s) => { const m = String(s).match(/-?[\d.]+/g); return m && m.length > 3 ? +m[3] : 1; };
  // LE FOND SE LIT PAR LA PEINTURE, pas par la parenté du DOM (deux limites prouvées de la sonde
  // d'audit, signalées par le chef) : un voile ou un calque posé par un FRÈRE recouvre l'élément
  // sans être son ancêtre, et le ratio serait calculé sur un fond que personne ne voit. On prend
  // donc la pile réelle sous le centre de l'élément, et on garde le premier fond opaque.
  // L'opacité des ancêtres est appliquée au fond retenu, au lieu d'être oubliée.
  // UN DÉGRADÉ SE JUGE. Le laisser de côté (« on ne sait pas quel point lire ») ouvre une porte :
  // il suffirait de repeindre un fond en dégradé pour que le contraste cesse d'être vérifié. On lit
  // donc TOUS ses arrêts de couleur et on garde le PIRE — si le texte tient sur l'arrêt le plus
  // défavorable, il tient partout sur le bouton.
  const arretsDe = (img) => { const m = String(img).match(/rgba?\([^)]+\)/g); return m && m.length ? m.map((x) => rgb(x)) : null; };
  const opaciteCumulee = (e) => { let o = 1; for (let x = e; x; x = x.parentElement) { const v = parseFloat(getComputedStyle(x).opacity); if (Number.isFinite(v)) o *= v; } return o; };
  // qui estompe ? on nomme l'ancêtre, sinon on corrige à l'aveugle
  const quiEstompe = (e) => { const l = []; for (let x = e; x; x = x.parentElement) { const v = parseFloat(getComputedStyle(x).opacity); if (Number.isFinite(v) && v < 0.99) l.push(x.tagName.toLowerCase() + "." + String(x.className).split(/\s+/).join(".") + "@" + v); } return l.join(" < "); };
  // L'OPACITÉ SE COMPOSE, ELLE NE S'IGNORE NI NE DISQUALIFIE. Un groupe à `opacity:.55` estompe le
  // texte ET son fond vers ce qu'il y a dessous : les deux doivent être composés sur ce fond-là,
  // sinon on jette le fond du bouton (et on tombe sur du blanc par défaut) ou on surestime le
  // contraste. C'est la limite n° 1 signalée sur la sonde, prise au sérieux jusqu'au bout.
  const composer = (c, dessous, o) => c.map((v, i) => v * o + dessous[i] * (1 - o));
  // le fond DERRIÈRE le groupe estompé : premier fond peint dont le groupe est, lui, opaque
  const dessousDe = (el) => {
    const r = el.getBoundingClientRect();
    const pile = document.elementsFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    for (const e of pile) {
      if (e === el || el.contains(e)) continue;
      const cs = getComputedStyle(e);
      if (opaciteCumulee(e) < 0.95) continue;
      if (cs.backgroundImage && cs.backgroundImage !== "none") return arretsDe(cs.backgroundImage) || [[255, 255, 255]];
      if (alpha(cs.backgroundColor) > 0.95) return [rgb(cs.backgroundColor)];
    }
    return null;   // rien de peint sous l'élément : il est hors de la fenêtre, on ne juge pas
  };
  const fond = (el) => {
    const r = el.getBoundingClientRect();
    const pile = document.elementsFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    for (const e of pile) {
      if (e === el) continue;                       // l'élément lui-même : son fond est lu à part
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return { arrets: arretsDe(cs.backgroundImage) || [rgb(cs.backgroundColor) || [255, 255, 255]], verlauf: true, quelle: "peinture-degrade" };
      if (alpha(cs.backgroundColor) * opaciteCumulee(e) > 0.95) return { arrets: [rgb(cs.backgroundColor)], verlauf: false, quelle: "peinture:" + e.tagName.toLowerCase() };
    }
    return { arrets: [[255, 255, 255]], verlauf: false, quelle: "defaut-blanc" };
  };
  const zone = (el, wo) => {
    const p = getComputedStyle(el, wo);
    if (!p || p.content === "none" || p.position !== "absolute") return null;
    const r = el.getBoundingClientRect();
    const z = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
    const l = r.left + z(p.left), t = r.top + z(p.top);
    const re = r.right - z(p.right), b = r.bottom - z(p.bottom);
    return { w: Math.max(r.width, re - l), h: Math.max(r.height, b - t) };
  };
  const panel = document.querySelector('[data-anker="schale-glocke-panel"]');
  const out = [];
  for (const el of document.querySelectorAll('[data-anker^="glocke.aktion-"]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (getComputedStyle(el).display === "none") continue;
    let w = r.width, h = r.height;
    for (const wo of ["::before", "::after"]) { const z = zone(el, wo); if (z) { w = Math.max(w, z.w); h = Math.max(h, z.h); } }
    const cs = getComputedStyle(el);
    const o = opaciteCumulee(el);
    const dessous = o < 0.99 ? dessousDe(el) : [[255, 255, 255]];
    if (o < 0.99 && !dessous) { out.push({ anker: el.getAttribute("data-anker"), w: +w.toFixed(1), h: +h.toFixed(1),
      texte: (el.textContent || "").trim().slice(0, 20), fg: cs.color, bg: cs.backgroundColor, quelle: "hors-fenetre",
      opac: +o.toFixed(3), horsFenetre: true, kontrast: null }); continue; }
    const brut = cs.backgroundImage && cs.backgroundImage !== "none"
      ? { arrets: arretsDe(cs.backgroundImage) || [rgb(cs.backgroundColor) || [255, 255, 255]], verlauf: true, quelle: "propre-degrade" }
      : (alpha(cs.backgroundColor) > 0.95 ? { arrets: [rgb(cs.backgroundColor)], verlauf: false, quelle: "propre" } : fond(el));
    const base = dessous && dessous.length ? dessous[0] : [255, 255, 255];
    const fg = o < 0.99 ? composer(rgb(cs.color), base, o) : rgb(cs.color);
    const arrets = o < 0.99 ? brut.arrets.map((c) => composer(c, base, o)) : brut.arrets;
    const L1 = lum(fg);
    const ratio = Math.min(...arrets.map((c) => { const L2 = lum(c); return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); }));
    const bg = { verlauf: brut.verlauf, quelle: brut.quelle + (o < 0.99 ? " compose@" + o.toFixed(2) : "") };
    out.push({ anker: el.getAttribute("data-anker"), w: +w.toFixed(1), h: +h.toFixed(1),
      texte: (el.textContent || "").trim().slice(0, 20),
      fg: cs.color, bg: cs.backgroundColor, verlauf: bg.verlauf, quelle: bg.quelle,
      opac: +o.toFixed(3), estompe: quiEstompe(el), inactif: el.disabled || el.getAttribute("aria-disabled") === "true" || getComputedStyle(el).pointerEvents === "none", pile: document.elementsFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)).length,
      kontrast: +ratio.toFixed(2) });
  }
  return { teile: out, marqueur: panel ? getComputedStyle(panel).getPropertyValue("--w10-glocke").trim() : "" };
}

describe("W10-glocke — les actions du panneau de notifications sont atteignables et lisibles", () => {
  for (const theme of ["hell", "dunkel"]) {
    for (const tactile of [false, true]) {
      const regime = tactile ? "doigt" : "souris";
      // 44 px est le plancher du DOIGT, et le doigt n'est simulé que JUSQU'À 1180 px : au-delà,
      // c'est une souris, donc 24 px (WCAG 2.5.8). Exiger 44 px à 1280 serait une exigence
      // inventée — ma première version le faisait et rendait 33 faux rouges, tous à 1280.
      const seuil = (breite) => (tactile && breite <= 1180 ? SOLL_GROB : SOLL_FEIN);
      it(`${regime} · ${theme} — cibles ≥ 44 px (doigt ≤ 1180) ou ≥ 24 px, texte ≥ ${SOLL_KONTRAST}:1`, async () => {
        const page = await seite(theme, tactile);
        const zuKlein = [], zuBlass = [];
        for (const breite of BREITEN) {
          await page.setViewportSize({ width: breite, height: breite < 500 ? 780 : 900 });
          await page.waitForTimeout(400);
          await panneau(page);
          const m = await page.evaluate(messen);
          // garde de vérité (1/2) : la feuille du correctif est-elle là ?
          expect(m.marqueur, `${regime}/${theme}/${breite}px · la feuille du correctif n'est pas sur le panneau (--w10-glocke absent)`).toBe("1");
          // garde de vérité (2/2) : a-t-on mesuré quelque chose ?
          expect(m.teile.length, `${regime}/${theme}/${breite}px · aucun bouton d'action mesuré — un VERT ici serait vide`).toBeGreaterThan(0);
          for (const t of m.teile) {
            messungen.push({ regime, theme, breite, ...t });
            const soll = seuil(breite);
            if (t.h < soll || t.w < soll) zuKlein.push(`${regime}/${theme}/${breite}px · ${t.anker} « ${t.texte} » ${t.w}×${t.h} (seuil ${soll})`);
            if (t.kontrast !== null && t.kontrast < SOLL_KONTRAST) {
              const ligne = `${regime}/${theme}/${breite}px · ${t.anker} « ${t.texte} » ${t.kontrast}:1 (${t.fg} sur ${t.bg} · fond pris par ${t.quelle} · opacite ${t.opac} par ${t.estompe} · inactif=${t.inactif} · pile ${t.pile})`;
              // le tri est MECANIQUE : estompe par un ancetre, ou pas. Un defaut d'opacite NOUVEAU
              // tombe dans la liste de l'essai dedie, qui compare l'ensemble et l'affiche en entier :
              // rien ne peut s'y cacher derriere un rouge deja connu.
              (t.opac < 0.99 ? blassParOpacite : zuBlass).push(ligne);
            }
          }
        }
        await page.context().close();
        expect(zuKlein, "cibles sous le plancher de leur régime").toEqual([]);
        expect(zuBlass, `textes sous ${SOLL_KONTRAST}:1`).toEqual([]);
      }, 300000);
    }
  }

  // ────────────────────────────────────────────────────────────────────────────
  //  CIBLE CONSTRUITE. `glocke.aktion-bestaetigen` n'est rendu que sur une notification
  //  KRITISCH non accusée (logic.js:398), et la démonstration n'en contient aucune : vérifié
  //  sur les 4 profils × 4 onglets, seuls nav, snooze et snooze-24 apparaissent. On ne peut donc
  //  pas le photographier. On le CONSTRUIT dans le panneau vivant — un bouton d'action existant
  //  est cloné, on lui donne les classes du bouton manquant, on lit la couleur calculée, on le
  //  retire. Ce n'est pas une mesure d'écran et ce banc ne la présente jamais comme telle : c'est
  //  une mesure de la CASCADE de la feuille, là où elle s'appliquerait. C'est précisément ce que
  //  le wagon corrige.
  for (const theme of ["hell", "dunkel"]) {
    it(`cible construite · ${theme} — les actions « prim » restent lisibles (≥ ${SOLL_KONTRAST}:1)`, async () => {
      const page = await seite(theme, false);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.waitForTimeout(300);
      await panneau(page);
      const r = await page.evaluate(() => {
        const lum = (c) => { const f = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
        const rgb = (s) => { const m = String(s).match(/-?[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; };
        const alpha = (s) => { const m = String(s).match(/-?[\d.]+/g); return m && m.length > 3 ? +m[3] : 1; };
        const opacDe = (e) => { let o = 1; for (let x = e; x; x = x.parentElement) { const v = parseFloat(getComputedStyle(x).opacity); if (Number.isFinite(v)) o *= v; } return o; };
        // Le modele est clone PUIS RAJOUTE CHEZ SON PARENT : si ce parent est une notification
        // `erledigt` estompee a 0,55, la cible construite heriterait d'un estompage etranger a ce
        // qu'elle mesure. On choisit donc un bouton dont l'opacite cumulee vaut 1, et on le dit.
        const tous = [...document.querySelectorAll('[data-anker^="glocke.aktion-"]')];
        const modele = tous.find((e) => opacDe(e) > 0.99) || tous[0];
        if (!modele) return { sansModele: true };
        const opacModele = modele ? +opacDe(modele).toFixed(3) : null;
        const out = [];
        for (const kind of ["bestaetigen", "ablehnen", "nav"]) {
          for (const prim of [true, false]) {
            const b = modele.cloneNode(true);
            b.className = "nc-akt nc-akt-" + kind + (prim ? " prim" : "");
            b.setAttribute("data-m3-construit", "1");
            b.textContent = "Bestätigen";
            modele.parentElement.appendChild(b);
            b.getBoundingClientRect();                       // force le calcul avant de lire
            for (const an of b.getAnimations()) { try { an.finish(); } catch { /* déjà finie */ } }
            const cs = getComputedStyle(b);
            // même règle que la mesure d'écran : le fond se lit PAR LA PEINTURE, jamais par la
            // parenté du DOM, et l'opacité des ancêtres est appliquée.
            const opac = (e) => { let o = 1; for (let x = e; x; x = x.parentElement) { const v = parseFloat(getComputedStyle(x).opacity); if (Number.isFinite(v)) o *= v; } return o; };
            const arretsDe = (img) => { const m = String(img).match(/rgba?\([^)]+\)/g); return m && m.length ? m.map((x) => rgb(x)) : null; };
            let arrets = null, verlauf = cs.backgroundImage && cs.backgroundImage !== "none";
            if (verlauf) arrets = arretsDe(cs.backgroundImage) || [rgb(cs.backgroundColor) || [255, 255, 255]];
            else if (alpha(cs.backgroundColor) * opac(b) > 0.95) arrets = [rgb(cs.backgroundColor)];
            if (!arrets) {
              const rr = b.getBoundingClientRect();
              for (const e of document.elementsFromPoint(Math.round(rr.left + rr.width / 2), Math.round(rr.top + rr.height / 2))) {
                if (e === b) continue;
                const c = getComputedStyle(e);
                if (c.backgroundImage && c.backgroundImage !== "none") { arrets = arretsDe(c.backgroundImage) || [rgb(c.backgroundColor) || [255, 255, 255]]; verlauf = true; break; }
                if (alpha(c.backgroundColor) * opac(e) > 0.95) { arrets = [rgb(c.backgroundColor)]; break; }
              }
            }
            const L1 = lum(rgb(cs.color));
            const ratio = Math.min(...(arrets || [[255, 255, 255]]).map((c) => { const L2 = lum(c); return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); }));
            out.push({ kind: kind + (prim ? ".prim" : ""), fg: cs.color, bg: verlauf ? cs.backgroundImage.slice(0, 60) : cs.backgroundColor, verlauf,
              kontrast: +ratio.toFixed(2), h: +b.getBoundingClientRect().height.toFixed(1) });
            b.remove();
          }
        }
        return { out, opacModele };
      });
      expect(r.sansModele, "aucun bouton d'action à cloner : le panneau n'est pas ouvert").toBeFalsy();
      expect(r.out.length, "cibles construites mesurées").toBe(6);
      // garde : la cible construite ne doit pas trainer l'estompage d'une notification « erledigt ».
      expect(r.opacModele, `cible construite · ${theme} — le modele clone est estompe (opacite ${r.opacModele}) : la mesure ne vaudrait rien`).toBeGreaterThan(0.99);
      for (const c of r.out) messungen.push({ regime: "construit", theme, breite: 1280, anker: "construit:" + c.kind, w: 0, h: c.h, texte: "(construit)", fg: c.fg, bg: c.bg, verlauf: c.verlauf, kontrast: c.kontrast });
      // un dégradé n'est pas jugé : on ne sait pas quel point en lire. Tout le reste l'est.
      const blass = r.out.filter((c) => c.kontrast < SOLL_KONTRAST)
        .map((c) => `construit/${theme} · .nc-akt-${c.kind} ${c.kontrast}:1 (${c.fg} sur ${c.bg})`);
      await page.context().close();
      expect(blass, `cibles construites sous ${SOLL_KONTRAST}:1`).toEqual([]);
    }, 300000);
  }

  // ────────────────────────────────────────────────────────────────────────────
  //  ESSAI TENU A PART, ET VOLONTAIREMENT ROUGE TANT QUE LE JETON N'EST PAS OUVERT.
  //  `styles.js:6737` — `.nc-item.erledigt{opacity:.55}` — estompe une notification deja traitee
  //  EN ENTIER, boutons compris. Les boutons restent ACTIFS (ni `disabled`, ni `aria-disabled`,
  //  ni `pointer-events:none`) : l'exemption de WCAG 1.4.3 vise le controle DESACTIVE, pas le
  //  controle DE-EMPHASE. Aucune feuille scopee ne peut corriger cela : un groupe d'opacite ne se
  //  quitte pas depuis le descendant, pas meme avec `opacity:1`. La correction est un remplacement
  //  d'une ligne dans styles.js, dont le jeton appartient au chef. Ce rouge est donc un defaut
  //  OUVERT ET DIT, pas un oubli — et surtout pas un vert obtenu en detournant le regard.
  it("hors périmètre du wagon — aucun bouton ACTIF estompé sous le seuil (styles.js:6737, en attente du jeton)", () => {
    expect(blassParOpacite, "boutons actifs rendus illisibles par un groupe d'opacité d'ancêtre").toEqual([]);
  });

  it("relevé", () => {
    expect(messungen.length).toBeGreaterThan(0);
    const par = new Map();
    for (const m of messungen) {
      const k = `${m.regime} ${String(m.breite).padStart(4)}px ${m.theme.padEnd(6)} ${m.anker}`;
      const e = par.get(k) || { h: Infinity, w: Infinity, k: Infinity };
      par.set(k, { h: Math.min(e.h, m.h), w: Math.min(e.w, m.w), k: Math.min(e.k, m.kontrast) });
    }
    const table = "TABLE W10-glocke (la plus petite valeur de chaque bouton) :\n" +
      [...par.entries()].map(([k, v]) => `  ${k}  ${v.w}×${v.h}  contraste ${v.k}:1`).join("\n") +
      `\n  mesures : ${messungen.length}`;
    console.log(table);
    // vitest avale la console d'un test VERT : sans ce fichier, la table n'est lisible qu'en échec.
    if (process.env.W10_RELEVE) fs.writeFileSync(process.env.W10_RELEVE, table + "\n");
  });
});
