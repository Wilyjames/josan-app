// ============================================================
//  07.11.2026 · TEAM-CHAT ÉTAPE 3-css — CONTRÔLE RESPONSIVE de l'onglet Team (Dispo),
//  Team v37 / v39 (B.design, INFO bo2h / oq6z). App réelle, serveur de dev LOCAL
//  (`npx vite`, ?demo=dispo, rôle Teamleiter) — jamais prod ni staging.
//  14 tailles, portrait et paysage, de 320×568 à 1920×1080. Mesure :
//   quer         défilement horizontal de la page
//   hors-ecran   un élément visible de l'onglet Team sort de l'écran à droite / à gauche
//   coupe        un texte réellement tronqué (ellipsis / overflow) dans l'onglet Team (v37)
//   liste        vue « une colonne » (≤ 720 px, ou ≤ 520 px de haut et ≤ 1000 px) : la liste des chats est visible
//   kopf         écran bas (≤ 520 px) : l'en-tête du fil fait au plus 40 px
//   hinweis      écran bas : le bandeau des notifications est masqué
//   leiste       la barre du bas (.mobbar) est dans l'écran et ne couvre pas la saisie du fil
//   saisie       fil ouvert : le champ de saisie et le bouton d'envoi sont premiers sous le doigt
//  Usage : node scripts/css-mobil/team-v39-responsive.mjs [url] [sortie.json] [images]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync, mkdirSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://localhost:5202", AUS = process.argv[3] || "team-v39-responsive.json", BILDER = process.argv[4] || null;
const GROESSEN = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const EINSPALTIG = (w, h) => w <= 720 || (h <= 520 && w <= 1000);
if (BILDER) mkdirSync(BILDER, { recursive: true });
function messen({ einspaltig, faden }) {
  // Un texte dans une rangée qui défile (overflow-x auto/scroll) ou dans un texte réservé aux lecteurs d écran (≤ 2 px)
  // n est pas coupé : on l atteint en glissant, ou il n est pas fait pour être vu.
  const inRangee = (t, bis) => { for (let a = t.parentElement; a && a !== bis; a = a.parentElement) { const ox = getComputedStyle(a).overflowX; const ar = a.getBoundingClientRect(); if (ox === "auto" || ox === "scroll" || ar.width <= 2) return true; } return false; };
  const R = []; const W = innerWidth, H = innerHeight;
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden"; };
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "") + (e.getAttribute("data-anker") ? `[${e.getAttribute("data-anker")}]` : "");
  if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth + ">" + W });
  // KOMM-11 (A 23:23Z) : recalé sur le cadre réel de l'onglet Team — KommTeam (#komm-maquette.teamapp) a remplacé .dt-tab-rahmen
  // (DispoTeamPanel modus="tab"). Mêmes mesures, mêmes seuils ; correspondance : .dt-seite → #left, .dt-g-kopf → .chead,
  // .dt-push-hinweis → [data-anker="team.push"], .dt-eingabe .dt-ta → #text, .dt-senden → #go.
  const tab = document.querySelector("#komm-maquette.teamapp"); if (!tab) return { R: [{ art: "kein-team" }] };
  for (const e of tab.querySelectorAll("*")) {
    if (!vis(e)) continue; const r = e.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) continue;   // texte réservé aux lecteurs d'écran (1 px, clip)
    // un élément hors écran DANS une rangée qui défile (overflow-x auto/scroll) est atteignable en glissant : pas un débordement
    let rangee = null; for (let a = e.parentElement; a && a !== tab; a = a.parentElement) { const ox = getComputedStyle(a).overflowX; if (ox === "auto" || ox === "scroll") { rangee = a; break; } }
    const imRahmen = rangee && (() => { const ar = rangee.getBoundingClientRect(); return ar.right <= W + 1 && ar.left >= -1; })();
    if (!imRahmen && (r.right > W + 1 || r.left < -1)) { R.push({ art: "hors-ecran", wo: name(e), was: `${Math.round(r.left)}..${Math.round(r.right)}/${W}` }); if (R.length > 30) break; }
    const cs = getComputedStyle(e);
    // KOMM-11 (A 23:27Z, « l'image prime ») : liste FERMÉE des éléments que la palette Team de le propriétaire (maquettes/palette-team,
    // dk-chats / ph-chats / dk-cockpit) dessine coupés sur une ligne : l'aperçu d'une ligne (.pv), le nom d'une ligne (.nm), les membres
    // sous le titre du fil (.chead .who small). Tout autre élément coupé reste rouge.
    if (e.matches("#komm-maquette .row .pv, #komm-maquette .row .nm, #komm-maquette .chead .who small")) continue;
    if (cs.textOverflow === "ellipsis" || cs.overflowX === "hidden" || cs.overflowX === "clip") {
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let t = w.nextNode(); t; t = w.nextNode()) { if (!t.textContent.trim() || inRangee(t, e)) continue; const rg = document.createRange(); rg.selectNodeContents(t); const tr = rg.getBoundingClientRect(); if (tr.width && (tr.right > r.right + 1 || tr.left < r.left - 1)) { R.push({ art: "coupe", wo: name(e), was: t.textContent.trim().slice(0, 40) }); break; } }
    }
  }
  const seite = tab.querySelector("#left");
  if (einspaltig && !faden && !vis(seite)) R.push({ art: "liste", was: "liste des chats cachée" });
  if (H <= 520) {
    // KOMM-11 (A 23:27Z) : l'en-tête du fil de KommTeam en écran bas = une cible tactile (44, décidée) + sa bordure (1) : ≤ 45.
    // Le plafond de 40 de l'ancien Dispo-Team (.dt-g-kopf) obligerait ici à des boutons < 44 ; il reste valable pour l'ancien onglet.
    const k = tab.querySelector(".chead"); if (faden && vis(k) && k.getBoundingClientRect().height > 45 + 0.01) R.push({ art: "kopf", was: Math.round(k.getBoundingClientRect().height) + " px" });
    const h = document.querySelector('#komm-maquette [data-anker="team.push"]'); if (vis(h)) R.push({ art: "hinweis", was: "bandeau visible" });
  }
  const mb = document.querySelector(".mobbar");
  if (vis(mb)) { const r = mb.getBoundingClientRect(); if (r.bottom > H + 1 || r.top < 0) R.push({ art: "leiste", was: `${Math.round(r.top)}..${Math.round(r.bottom)}/${H}` }); }
  // 09.11 · KOMM-11 / APRÈS-A (ordre d'A, audit de parité) : champ vide, l'enregistreur de Sprachnachricht prend la place de #go —
  // c'est lui le bouton du bout de la ligne de saisie ; même exigence (visible, libre).
  if (faden) for (const sel of ["#text", "#go, [data-anker=\"team.audio\"] button"]) {
    const e = tab.querySelector(sel); if (!vis(e)) { R.push({ art: "saisie", wo: sel, was: "absent" }); continue; }
    e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect();
    const o = document.elementFromPoint(Math.min(W - 1, r.left + r.width / 2), Math.min(H - 1, r.top + r.height / 2));
    if (!o || !(o === e || e.contains(o) || o.contains(e))) R.push({ art: "saisie", wo: sel, was: o ? name(o) : "hors écran" });
  }
  return { R };
}
const b = await chromium.launch(); const erg = []; let rot = 0;
for (const [w, h] of GROESSEN) {
  const mobil = w < 900;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil }); const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(1200);
  await p.getByText("Teamleiter", { exact: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(2200);
  await p.evaluate(() => { const b = document.querySelector('.mobbar [data-view="showroom"]') || document.querySelector('[data-view="showroom"]'); if (b) b.click(); });
  await p.waitForTimeout(2000);
  if (!(await p.locator("#komm-maquette.teamapp").count())) await p.evaluate(() => { const go = window.__josanGo; if (go) go("showroom"); });
  await p.evaluate(() => { const t = document.querySelector('[data-anker="zentrale.kommunikation.team.showroom"]'); if (t && !document.querySelector("#komm-maquette.teamapp")) t.click(); });
  await p.waitForSelector("#komm-maquette.teamapp", { state: "attached", timeout: 30000 }).catch(() => {}); await p.waitForTimeout(800);
  // Mutants : MUTANT=coupe (un élément hors de la liste fermée coupé en « … » → ROUGE) ; MUTANT=kopf46 (en-tête du fil à 46 → ROUGE).
  if (process.env.MUTANT === "coupe") await p.addStyleTag({ content: "#komm-maquette .rail .rb .lb, #komm-maquette #left>.lh h1{display:block!important;max-width:24px!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important}" });
  if (process.env.MUTANT === "kopf46") await p.addStyleTag({ content: "#komm-maquette .chead{min-height:46px!important;height:46px!important;box-sizing:border-box!important}" });
  const e = EINSPALTIG(w, h);
  const m1 = await p.evaluate(messen, { einspaltig: e, faden: false });
  if (BILDER) await p.screenshot({ path: `${BILDER}/team-${w}x${h}-liste.png` });
  // un fil ouvert (« Ganzes Team »)
  const k = p.locator('#komm-maquette [data-anker="team.zeile.team"]').first();
  let m2 = { R: [] };
  if (await k.count()) { await k.click().catch(() => {}); await p.waitForTimeout(1200); m2 = await p.evaluate(messen, { einspaltig: e, faden: true }); if (BILDER) await p.screenshot({ path: `${BILDER}/team-${w}x${h}-faden.png` }); }
  else m2.R.push({ art: "kein-chat" });
  const R = [...m1.R.map((r) => ({ ...r, sicht: "liste" })), ...m2.R.map((r) => ({ ...r, sicht: "faden" }))];
  erg.push({ w, h, einspaltig: e, R }); rot += R.length; await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ basis: BASIS, groessen: GROESSEN, rot, erg }, null, 1));
console.log(`Team v39 : ${erg.length} tailles, ${rot} rouge(s)`);
for (const e of erg) if (e.R.length) console.log(`${e.w}x${e.h}${e.einspaltig ? " (1 col)" : ""} : ${e.R.map((r) => r.sicht + ":" + r.art + (r.wo ? " " + r.wo : "") + (r.was ? " (" + r.was + ")" : "")).join(" ; ")}`.slice(0, 900));
process.exit(rot ? 1 : 0);
