// KOMM-DESIGN-9 08.11.2026 — verdict 76dedf795d : cibles 44 et menu de la bulle, sur l'app réelle (dev LOCAL, ?dev=dispo&welt=komm).
// ① CIBLES : à 390×844, 768×1024 et 1440×900, et au toucher en paysage 844×390 (réserve dt 13:47Z), bloc du haut montré, les puces de filtre, Einstellungen / Profil du rail et les
//    réactions sous une bulle du fil ont une cible RÉELLE ≥ 44 × 44 : les 9 points d'un carré de 44 centré sur l'élément tombent
//    sur lui (9 points du disque de 44, elementFromPoint — un ::after qui déborde compte, un voisin qui le recouvre ne compte pas).
// ② MENU (MJ-B5a) : toucher (hasTouch) à 390×844, 320×568, 667×375, 568×320 et 844×390, sans souris : un appui long (≥ 450 ms) sur une bulle ouvre le menu,
//    « Markieren » y est, il marque (toast), et ⌄ est visible avec une cible 44. MJ-B5b (souris, 1440×900) : le menu de la DERNIÈRE
//    bulle reste entier dans #msgs (retourné vers le haut). Échap ferme le menu.
// ③ COMMANDES (dt svvg) : à 320×568 et 844×390 au toucher et à 1440, les onglets du rail et les boutons de l'en-tête du fil ≥ 44 × 44 ;
//    la saisie vide, à 320 comme ailleurs : le texte indicatif sur UNE ligne (scrollHeight ≤ clientHeight).
// ④ h5cg (KOMM-11) : cibles des rubriques au toucher, rond ⌃ entier.
// Usage : node scripts/maquette/team-k9-ziele.mjs [--nur ziele|kopf|menu|h5cg|chev] ; MUTANT=ziele | hoch | breit | h5cg | rond | chevsicht | menuraus (CSS) | ohnewarten → le banc doit être rouge ;
// les mutants du code (sans appui long, sans Échap) se jouent en modifiant la source : le banc sert le dossier de travail.
// Code 0 = vert.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5233, BASE = process.env.SONDE_BASIS || `http://127.0.0.1:${PORT}`;   // sondes-garde : le serveur vient du lanceur
const args = process.argv.slice(2);
const NUR = args.includes("--nur") ? args[args.indexOf("--nur") + 1] : null;
const MUTANT = process.env.MUTANT || "";
const MUT_CSS = {
  menuraus: '#komm-maquette [data-anker="team.blase.menu"] button:last-child{position:fixed!important;top:130vh!important;left:0!important}',
  breit: "#komm-maquette.teamapp .reacts button{min-width:var(--tap)!important}",
  ziele: "#komm-maquette.teamapp .chip::after,#komm-maquette.teamapp .rail .rb.sm::after,#komm-maquette.teamapp .reacts button::after{content:none!important}#komm-maquette.teamapp .reacts button,#komm-maquette.teamapp .rail .rb.sm{min-width:0!important;min-height:0!important}",
  h5cg: "#komm-maquette.teamapp :is(.km-vorschau-btn,.pf-akte,.rolesel,.ib)::after{content:none!important}#komm-maquette.teamapp :is(.tgl,.rq-all,.btn,#text,#lq,.pinbar,input.inp){min-height:0!important;height:32px!important}",
  rond: "#komm-maquette.teamapp .chead .ib[aria-expanded=true]{background:#ddd!important}",
  chevsicht: "#komm-maquette.teamapp #msgs .chev{animation:none!important}",
  hoch: "#komm-maquette.teamapp .km-menu.km-menu-hoch{top:auto!important;bottom:auto!important}#komm-maquette.teamapp .km-menu{max-height:none!important}",
};
const vite = process.env.SONDE_BASIS ? { kill() {} } : spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });   // sondes-garde : pas de vite enfant sous le lanceur
for (let i = 0; i < 160; i++) { try { if ((await fetch(BASE + "/")).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch();
const rot = [];
const klick = async (pa, a) => { const t = await pa.$(`[data-anker="${a}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); } return !!t; };

async function team(w, h, touch) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => { try { localStorage.setItem("komm.team.kopf", "auf"); } catch { /* sans stockage */ } });
  const pa = await ctx.newPage();
  await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
  await pa.goto(BASE + "/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded", timeout: 120000 });
  await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
  if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
  await pa.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
  await pa.$eval('[data-view="showroom"]', (e) => e.click());
  await pa.waitForTimeout(600);
  for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) await klick(pa, a);
  await pa.waitForSelector("#komm-maquette.teamapp", { state: "attached", timeout: 30000 });
  if (MUT_CSS[MUTANT]) await pa.addStyleTag({ content: MUT_CSS[MUTANT] });
  if (MUTANT === "ohnewarten") await pa.evaluate(() => { window.__k9OhneWarten = true; });
  await pa.waitForTimeout(1000);
  return { ctx, pa };
}

// L'étendue RÉELLE de la cible : depuis le centre, pixel par pixel, combien de points tombent sur l'élément (ou dedans) vers la gauche,
// la droite, le haut et le bas (elementFromPoint : un ::after qui déborde compte, un voisin ou un séparateur qui le recouvre ne compte
// pas) ; largeur et hauteur ≥ 44. Plus les 4 diagonales à ±15 (une cible ronde de 44 compte : le hit-test suit border-radius).
const PUNKTE = [[-15, -15], [15, -15], [-15, 15], [15, 15]];
// KOMM-11 (décision A 22:09Z) : après le défilement, DEUX IMAGES avant le hit-test — la visibilité du ⌄ (view-timeline) et la place du
// menu (recalé au scroll) ne sont à jour qu'à l'image suivante ; sans cette attente, le ⌄ sortait « 0×0 » au hasard (mutant ohnewarten).
// vonWeg : l'élément part d'abord hors du fil (le ⌄ y est caché), pour que l'attente soit toujours éprouvée. drin : boîte dans la fenêtre.
const CIBLE = async ([sel, PUNKTE, vonWeg = false]) => { const res = []; for (const e of [...document.querySelectorAll(sel)].filter((x) => x.getClientRects().length)) res.push(await (async () => {
  const feld = vonWeg && e.closest(".msgs");
  if (feld) { feld.scrollTop = e.getBoundingClientRect().top - feld.getBoundingClientRect().top > feld.clientHeight / 2 ? 0 : feld.scrollHeight; await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); }
  e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
  if (!window.__k9OhneWarten) await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const auf = (x, y) => { const p = document.elementFromPoint(x, y); return !!p && (p === e || e.contains(p)); };
  const weit = (dx, dy) => { let n = 0; while (n < 40 && auf(cx + dx * (n + 1), cy + dy * (n + 1))) n++; return n; };
  const ausdehnung = auf(cx, cy) ? [weit(-1, 0) + weit(1, 0) + 1, weit(0, -1) + weit(0, 1) + 1] : [0, 0];
  const daneben = [];
  if (ausdehnung[0] < 44 || ausdehnung[1] < 44) { const p = document.elementFromPoint(cx, cy + 23) || document.elementFromPoint(cx, cy); daneben.push(["étendue", ausdehnung.join("×"), p ? (p.getAttribute("data-anker") || p.tagName + "." + String(p.className).slice(0, 24)) : "rien"]); }
  for (const [dx, dy] of PUNKTE) if (!auf(cx + dx, cy + dy)) { const p = document.elementFromPoint(cx + dx, cy + dy); daneben.push([dx, dy, p ? (p.getAttribute("data-anker") || p.tagName + "." + String(p.className).slice(0, 24)) : "rien"]); }
  const drin = r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5;
  return { was: e.getAttribute("data-anker") || e.getAttribute("aria-label") || e.textContent.trim().slice(0, 12), box: [Math.round(r.width), Math.round(r.height)], ausdehnung, daneben, drin };
})()); return res; };

// ② menu : appui long par de VRAIS événements tactiles (CDP), puis tap.
const appuiLong = async (cdp, x, y, ms) => {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  await new Promise((r) => setTimeout(r, ms));
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
};
const menuDa = (pa) => pa.evaluate(() => { const m = document.querySelector('#komm-maquette [data-anker="team.blase.menu"]'); if (!m || !m.getClientRects().length) return null;
  const r = m.getBoundingClientRect(), f = m.closest(".msgs").getBoundingClientRect(); return { t: r.top, u: r.bottom, ft: f.top, fu: f.bottom, mark: !!m.querySelector('[data-anker="team.markieren"]') }; });
// Une bulle d'un AUTRE (le menu y a « Markieren »), visible dans le fil ; la dernière si derniere.
// KOMM-11 : on mesure une image RENDUE — après le défilement, deux images (le ⌄ suit le défilement par view-timeline, mis à jour à l'image suivante).
const blase = (pa, derniere) => pa.evaluate(async (d) => { const l = [...document.querySelectorAll("#komm-maquette .msgs .m:not(.me)")].filter((e) => e.querySelector(".react-btn, .chev") && e.querySelector(".bub .txt"));
  const e = d ? l[l.length - 1] : l[Math.floor(l.length / 2)]; if (!e) return null;
  e.querySelector(".bub .txt").scrollIntoView({ block: d ? "end" : "center", behavior: "instant" });
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const t = e.querySelector(".bub .txt").getBoundingClientRect(); return { x: Math.round(t.left + Math.min(20, t.width / 2)), y: Math.round(t.top + t.height / 2), id: e.getAttribute("data-m") }; }, derniere);

try {
  if (!NUR || NUR === "ziele") for (const [w, h, touch] of [[390, 844, false], [768, 1024, false], [1440, 900, false], [844, 390, true]]) {
    const { ctx, pa } = await team(w, h, touch);
    const g = `${w}x${h}${touch ? " toucher" : ""}`;
    const liste = [...await pa.evaluate(CIBLE, ["#komm-maquette .chips .chip", PUNKTE]), ...await pa.evaluate(CIBLE, ["#komm-maquette .rail .rb.sm", PUNKTE])];
    if (!liste.length) rot.push({ g, was: "chips/rail", art: "fehlt" });
    if (!(await klick(pa, "team.zeile.team"))) rot.push({ g, was: "fil", art: "fehlt" });
    await pa.waitForTimeout(800);
    const rx = await pa.evaluate(CIBLE, ["#komm-maquette .reacts button", PUNKTE]);
    if (!rx.length) rot.push({ g, was: "reacts", art: "fehlt" });
    // k4 ti4p : à la souris, les réactions restent COMPACTES (la largeur suit le contenu, comme l'image) ; au toucher, cible ≥ 44.
    const zuPruefen = touch ? [...liste, ...rx] : liste;
    if (!touch) for (const z of rx) if (z.box[0] >= 40) rot.push({ g, was: "réaction " + z.was, art: "étirée-à-la-souris", box: z.box });
    for (const z of zuPruefen) if (z.daneben.length) rot.push({ g, was: z.was, art: "cible<44", box: z.box, daneben: z.daneben.slice(0, 3) });
    console.log(`① ${g} : ${zuPruefen.length} cibles, ${zuPruefen.filter((z) => z.daneben.length).length} sous 44${touch ? "" : `, réactions ${rx.map((z) => z.box[0]).join("/")} de large (compactes)`}`);
    await ctx.close();
  }
  if (!NUR || NUR === "kopf") for (const [w, h, touch] of [[320, 568, true], [844, 390, true], [1440, 900, false]]) {
    const { ctx, pa } = await team(w, h, touch);
    const g = `${w}x${h}${touch ? " toucher" : ""}`;
    const rail = await pa.evaluate(CIBLE, ["#komm-maquette .rail .rb", PUNKTE]);
    if (!rail.length) rot.push({ g, was: "rail", art: "fehlt" });
    await klick(pa, "team.zeile.team"); await pa.waitForTimeout(900);
    const kopf = await pa.evaluate(CIBLE, ["#komm-maquette .chead .ib", PUNKTE]);
    if (kopf.length < 3) rot.push({ g, was: "en-tête", art: "fehlt", n: kopf.length });
    for (const z of [...rail, ...kopf]) if (z.daneben.length) rot.push({ g, was: z.was, art: "cible<44", box: z.box, ausdehnung: z.ausdehnung, daneben: z.daneben.slice(0, 2) });
    const ta2 = await pa.evaluate(() => { const t = document.querySelector("#komm-maquette #text"); return t ? { sh: t.scrollHeight, ch: t.clientHeight, h: Math.round(t.getBoundingClientRect().height) } : null; });
    if (!ta2) rot.push({ g, was: "saisie", art: "fehlt" });
    else if (ta2.sh > ta2.ch + 1) rot.push({ g, was: "texte indicatif", art: "deux-lignes", sh: ta2.sh, ch: ta2.ch });
    console.log(`③ ${g} : rail ${rail.length} + en-tête ${kopf.length} commandes, ${[...rail, ...kopf].filter((z) => z.daneben.length).length} sous 44 ; saisie vide ${ta2 ? ta2.sh + "/" + ta2.ch : "?"}`);
    await ctx.close();
  }
  // ④ KOMM-11 · R3 / h5cg (C css2 chni, dt f78j) : au toucher, 320×568 et 844×390, chaque cible des rubriques ≥ 44 (les 9 points) —
  // Neuer Chat, menu de la liste, recherche ; « Alle gelesen », Vorschau ; interrupteurs et Archivierte ; Erinnern ; Aktionen ; Profil
  // (Foto hochladen, OK, statuts, sélecteur, Info-Text) ; saisie et barre épinglée du fil. Et le rond de ⌃ (en-tête ouvert) est un disque
  // ENTIER (dessiné dans la cible, pas raboté par la barre épinglée). Mutants h5cg, rond.
  if (!NUR || NUR === "h5cg") for (const [w, h] of [[320, 568], [844, 390]]) {
    const { ctx, pa } = await team(w, h, true);
    const g = `${w}x${h} toucher`;
    const RUBRIKEN = [
      ["chats", '#komm-maquette [aria-label="Neuer Chat"], #komm-maquette [data-anker="team.links.menue"], #komm-maquette #lq'],
      ["bell", '#komm-maquette [data-anker="team.bell.alle"], #komm-maquette [data-anker="team.push.vorschau"]'],
      ["set", "#komm-maquette .tgl"],
      ["outbox", '#komm-maquette [data-anker^="team.anf.erinnern"]'],
      ["post", '#komm-maquette [data-anker^="team.post.aktionen"]'],
      ["me", '#komm-maquette .btn, #komm-maquette [data-anker^="team.me.info"], #komm-maquette [data-anker="team.me.profil"], #komm-maquette input.inp'],
    ];
    let n = 0;
    for (const [r, sel] of RUBRIKEN) {
      await klick(pa, "team.rail." + r); await pa.waitForTimeout(500);
      const z = await pa.evaluate(CIBLE, [sel, PUNKTE]);
      if (!z.length) rot.push({ g, was: "h5cg " + r, art: "fehlt" });
      n += z.length;
      for (const x of z) if (x.daneben.length) rot.push({ g, was: "h5cg " + r + " " + x.was, art: "cible<44", box: x.box, daneben: x.daneben.slice(0, 2) });
    }
    await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile.team"); await pa.waitForTimeout(800);
    const f = await pa.evaluate(CIBLE, ['#komm-maquette #text, #komm-maquette [data-anker="team.pin"]', PUNKTE]);
    if (f.length < 2) rot.push({ g, was: "h5cg faden", art: "fehlt", n: f.length });
    for (const x of f) if (x.daneben.length) rot.push({ g, was: "h5cg faden " + x.was, art: "cible<44", box: x.box, daneben: x.daneben.slice(0, 2) });
    if (await pa.$eval('#komm-maquette [data-anker="team.kopf.umschalten.faden"]', (e) => e.getAttribute("aria-expanded") !== "true").catch(() => false)) { await klick(pa, "team.kopf.umschalten.faden"); await pa.waitForTimeout(400); }
    const rd = await pa.evaluate(() => { const e = document.querySelector('#komm-maquette [data-anker="team.kopf.umschalten.faden"]'); if (!e) return null;
      const cs = getComputedStyle(e), b = e.getBoundingClientRect(), p = document.querySelector('#komm-maquette [data-anker="team.pin"]'), pb = p && p.getClientRects().length ? p.getBoundingClientRect() : null;
      const flaeche = cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent";
      const px = (cs.backgroundImage.match(/[\d.]+px/g) || []).map(parseFloat);
      const radius = flaeche ? Math.min(b.width, b.height) / 2 : (cs.backgroundImage.includes("radial-gradient") && px.length ? Math.max(...px) : 0);
      const unten = b.top + b.height / 2 + radius;
      return { offen: e.getAttribute("aria-expanded"), flaeche, radius, frei: pb ? pb.top - unten : 99 }; });
    if (!rd || rd.offen !== "true") rot.push({ g, was: "rond ⌃", art: "fehlt" });
    else if (rd.flaeche || !rd.radius || rd.radius > 20 || rd.frei < 1) rot.push({ g, was: "rond ⌃", art: "rabote", sur: JSON.stringify(rd) });
    console.log(`④ ${g} : ${n + f.length} cibles des rubriques et du fil ; rond ⌃ ${rd ? (rd.radius || "?") + " px de rayon, " + Math.round(rd.frei) + " px libre" : "?"}`);
    await ctx.close();
  }
  // ⑤ KOMM-11 · recette APRÈS-A (A 19:00Z) : au toucher (390×844, 414×896), fil ouvert tel quel, chaque ⌄ AFFICHÉ a ses 8 sondes à ±21
  // sur lui — un ⌄ que le défilement de #msgs rogne (sous la saisie, sous l'en-tête) n'est pas affiché. Ganzes Team, Alle, Dispo. Mutant chevsicht.
  if (!NUR || NUR === "chev") for (const [w, h] of [[390, 844], [414, 896]]) {
    const { ctx, pa } = await team(w, h, true);
    const g = `${w}x${h} toucher`;
    let n = 0;
    for (const z of ["team", "alle", "g:komm-dispo"]) {
      await klick(pa, "team.rail.chats"); await klick(pa, "team.zeile." + z); await pa.waitForTimeout(800);
      const c = await pa.evaluate(() => { const aus = []; let n = 0;
        for (const e of document.querySelectorAll('#komm-maquette #msgs [aria-label="Nachrichtenmenü"]')) {
          if (!e.getClientRects().length || getComputedStyle(e).visibility === "hidden") continue;
          const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; n++;
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          for (const [dx, dy] of [[-21, -21], [0, -21], [21, -21], [-21, 0], [21, 0], [-21, 21], [0, 21], [21, 21]]) {
            const p = document.elementFromPoint(cx + dx, cy + dy);
            if (!p || !(p === e || e.contains(p))) { aus.push([Math.round(r.top), dx, dy, p ? (p.getAttribute("data-anker") || p.getAttribute("aria-label") || p.tagName) : "rien"]); break; } } }
        return { n, aus }; });
      n += c.n;
      for (const a of c.aus) rot.push({ g, was: "⌄ " + z, art: "zone-couverte", sur: JSON.stringify(a) });
    }
    if (!n) rot.push({ g, was: "⌄", art: "fehlt" });
    console.log(`⑤ ${g} : ${n} ⌄ affichés dans les fils, ${rot.filter((r) => r.g === g && r.was.startsWith("⌄")).length} couverts`);
    await ctx.close();
  }
  if (!NUR || NUR === "menu") {
    for (const [w, h] of [[390, 844], [320, 568], [667, 375], [568, 320], [844, 390]]) {
      const { ctx, pa } = await team(w, h, true);
      const g = `${w}x${h} toucher`;
      await klick(pa, "team.zeile.team"); await pa.waitForTimeout(900);
      const cdp = await ctx.newCDPSession(pa);
      const b = await blase(pa, false);
      if (!b) { rot.push({ g, was: "bulle", art: "fehlt" }); await ctx.close(); continue; }
      const chev = await pa.evaluate((id) => { const c = document.querySelector(`#komm-maquette .m[data-m="${id}"] .chev`); return c ? getComputedStyle(c).display : "aucun"; }, b.id);
      if (chev === "none" || chev === "aucun") rot.push({ g, was: "⌄", art: "invisible", sur: chev });
      else { const c = await pa.evaluate(CIBLE, [`#komm-maquette .m[data-m="${b.id}"] .chev`, PUNKTE, true]); if (!c[0] || c[0].daneben.length) rot.push({ g, was: "⌄", art: "cible<44", daneben: c[0] && c[0].daneben.slice(0, 3) }); }
      // Réactions : des cibles quand le menu est FERMÉ (décision A 22:09Z : un menu ouvert recouvre ce qui est dessous, c'est son rôle).
      { const rx = await pa.evaluate(CIBLE, ["#komm-maquette .msgs .reacts button", PUNKTE]); for (const z of rx) if (z.daneben.length) rot.push({ g, was: "réaction " + z.was, art: "cible<44", box: z.box, daneben: z.daneben.slice(0, 2) }); }
      const b2 = await blase(pa, false); if (b2) Object.assign(b, b2);   // la bulle a pu défiler : on la retrouve
      await appuiLong(cdp, b.x, b.y, 120); await pa.waitForTimeout(300);
      if (await menuDa(pa)) rot.push({ g, was: "appui-court", art: "ouvre-le-menu" });
      await appuiLong(cdp, b.x, b.y, 650); await pa.waitForTimeout(500);
      const m = await menuDa(pa);
      if (m) { const mc = await pa.evaluate(CIBLE, ['#komm-maquette [data-anker="team.blase.menu"] button', PUNKTE]); for (const z of mc) { if (z.daneben.length) rot.push({ g, was: "menu " + z.was, art: "cible<44", box: z.box, daneben: z.daneben.slice(0, 2) }); if (!z.drin) rot.push({ g, was: "menu " + z.was, art: "hors-écran", box: z.box }); } }
      if (!m) rot.push({ g, was: "appui-long", art: "pas-de-menu" });
      else if (m.t < m.ft - 1 || m.u > m.fu + 1) rot.push({ g, was: "menu", art: "hors-du-fil", box: [m.t, m.u, m.ft, m.fu].map(Math.round) });
      else if (!m.mark) rot.push({ g, was: "menu", art: "sans-Markieren" });
      else {
        // KOMM-11 : le défilement déclenche le recalage du menu (BlasenMenue : scroll + ResizeObserver, une image plus tard) ; on mesure
        // après deux images, sinon le toucher vise l'ancienne place (cause de l'instabilité : le menu bougeait sous le doigt). `vorher` est journalisé.
        const mk = await pa.$eval('#komm-maquette [data-anker="team.markieren"]', async (e) => { const v = e.getBoundingClientRect(); e.scrollIntoView({ block: "nearest", behavior: "instant" });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const r = e.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: e.textContent.trim(), vorher: Math.round(v.top) }; });
        if (process.env.K9_SPUR) console.log("markieren", g, mk.vorher, "→", Math.round(mk.y));
        await pa.touchscreen.tap(mk.x, mk.y); await pa.waitForTimeout(900);
        const ok = await pa.evaluate((t) => document.body.innerText.includes(t === "Markieren" ? "Markiert" : "Markierung entfernt"), mk.t);
        if (!ok) rot.push({ g, was: "Markieren", art: "pas-de-toast" });
        if (await menuDa(pa)) rot.push({ g, was: "Markieren", art: "menu-reste-ouvert" });
      }
      console.log(`② ${g} : ⌄ ${chev}, appui long → ${m ? "menu" + (m.mark ? " + Markieren" : "") : "rien"}`);
      await ctx.close();
    }
    {
      const { ctx, pa } = await team(1440, 900, false);
      const g = "1440x900 souris";
      await klick(pa, "team.zeile.team"); await pa.waitForTimeout(900);
      const b = await blase(pa, true);
      if (!b) rot.push({ g, was: "bulle", art: "fehlt" });
      else {
        await pa.$eval(`#komm-maquette .m[data-m="${b.id}"] .chev`, (e) => e.click()); await pa.waitForTimeout(400);
        const m = await menuDa(pa);
        if (!m) rot.push({ g, was: "⌄", art: "pas-de-menu" });
        else if (m.t < m.ft - 1 || m.u > m.fu + 1) rot.push({ g, was: "menu-derniere-bulle", art: "rogne", box: [m.t, m.u, m.ft, m.fu].map(Math.round) });
        await pa.keyboard.press("Escape"); await pa.waitForTimeout(300);
        if (await menuDa(pa)) rot.push({ g, was: "Échap", art: "menu-reste-ouvert" });
        const kopf = await pa.evaluate(() => { const r = document.querySelector("#komm-maquette #rail"); return !!(r && r.getClientRects().length); });
        if (!kopf) rot.push({ g, was: "Échap", art: "masque-le-bloc-du-haut" });
        console.log(`② ${g} : dernière bulle → menu ${m ? `${Math.round(m.t)}–${Math.round(m.u)} dans ${Math.round(m.ft)}–${Math.round(m.fu)}` : "absent"}`);
      }
      await ctx.close();
    }
  }
} finally { await browser.close(); vite.kill(); }
for (const r of rot) console.log("ROUGE", JSON.stringify(r));
console.log(rot.length ? `ROUGE : ${rot.length}` : "VERT");
process.exit(rot.length ? 1 : 0);
