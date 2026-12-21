// =============================================================================
//  W9-CONTRASTE (12.11.2026) — les familles « contraste » les plus répandues
//  des cinq audits CSS. Instrument : vitest seulement (scripts/m3-css/
//  instrument.test.js, sous scripts/m3-css/lanceur-sur.sh), arbre gardé @6dfaaf9adb.
//
//  Il ne reprend AUCUN chiffre d'un autre banc. Le relevé de l'audit est porté
//  à côté du ratio mesuré, pour que l'écart se voie : sur la famille 3, l'audit
//  annonce 2,76:1 là où le couple de couleurs qu'il cite en donne 5,56.
//
//  4 largeurs × 2 thèmes par famille. Le relevé part dans un FICHIER (--out) :
//  vitest avale la console d'un test vert.
//  GARDE DE VÉRITÉ : écran non monté, ou cible jamais rencontrée → rouge.
// =============================================================================
import { pruefe, abriter, weltPruefen } from "../../../scripts/m3-css/abri.mjs";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";

if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
const arg = (k, d) => { const i = ARGV.indexOf("--" + k); return i > 0 ? ARGV[i + 1] : d; };
const OUT = arg("out", "");
const BREITEN = (arg("breiten", "360,412,768,1280")).split(",").map(Number);
const THEMES = (arg("themes", "hell,dunkel")).split(",");
const NUR = arg("familles", "");   // p. ex. "2,4,5"

// profil : l'étiquette du sélecteur de profil (src/lib/roles.js, DROLE_LABEL)
const FAMILLES = [
  { n: 1, profil: "Verwaltung",    vue: "postfach",     sel: 'td[data-l="LN"] span, td[data-l="RE"] span', seuil: 4.5, audit: "2,34:1", nom: "marque LN/RE" },
  { n: 2, profil: "Administrator", vue: "ueberwachung", sel: ".kf-item-h > .kf-item-d",                    seuil: 4.5, audit: "2,64:1", nom: "date d'un élément kf" },
  { n: 3, profil: "Administrator", vue: "wa",           sel: ".wax-tagz > .wax-tagst.st-offen",            seuil: 4.5, audit: "2,76:1 / 3,7:1", nom: "pastille « offen »" },
  { n: 4, profil: "Administrator", vue: "ln", onglet: "Präsenz",    sel: ".pk-z.pk-real > .fns.pk-leer",   seuil: 4.5, audit: "2,64:1 / 3,86:1", nom: "tiret « vide » de présence" },
  { n: 5, profil: "Administrator", vue: "ln", onglet: "Rechnungen", sel: ".kpi-row > .kv",                 seuil: 3,   audit: "2,5:1",  nom: "chiffre de tuile" },
  { n: 6, profil: "Administrator", vue: "konto", modale: "Passwort", sel: ".modal-h > .antrag-ic",         seuil: 4.5, audit: "2,36:1", nom: "pastille d'icône de modale" },
  { n: 7, profil: "Administrator", vue: "ln", onglet: "Postfach",   sel: ".lnp-zahlen > .lnp-zahl, .lnp-zahl > b", seuil: 4.5, audit: "1,1:1", nom: "chiffres du postfach LN" },
  // Famille 8 : PAS dans la liste de chef-css. `.lnwb` (styles.js:11634) portait la
  // MÊME déclaration que `.lnp` — fond clair figé, sans variante sombre. Plutôt que
  // de repeindre un écran sur une ressemblance, on le mesure.
  { n: 8, profil: "Administrator", vue: "ln", onglet: "LNW", sel: ".lnwb b, .lnwb span, .lnwb td", seuil: 4.5, optionnel: true, audit: "non audité", nom: "préparation LNW (trouvée par ressemblance)" },
  // Deux cibles ajoutées par chef-css (09:05Z), venues du lot postfach-sombre où
  // je les avais relevées « hors lot » : elles ne venaient pas d'un style en
  // ligne de ce composant-là mais de la feuille.
  { n: 9, profil: "Administrator", vue: "ln", onglet: "Postfach", sel: '[data-anker="ln-postfach.aufgabe"]', seuil: 4.5, audit: "2,76:1", nom: "ligne de tâche du postfach LN" },
  { n: 10, profil: "Verwaltung", vue: "postfach", sel: ".ca-btn.ca-wa", seuil: 3, art: "fond", audit: "2,50:1", nom: "pastille WhatsApp (teinte de marque)" },
  // 12.11 10:40Z (reprise M2.smart-f3) : les 5 familles de contraste du tri 403/405 de
  // M2.reste-non-fait (origin/m2/banc-403-405-1112 @3d5493c036, profil Geschäftsführung,
  // base 33b). A.4 (.pk-leer) = famille 4 ; A.2 (« ✓ » « — » du Postfach) est mesurée ici
  // en famille 15, parce que la famille 1 (lot postfach-sombre) la couvre peut-être déjà.
  { n: 11, profil: "Geschäftsführung", vue: "entscheidungen", sel: ".ef-info", seuil: 4.5, audit: "3,05:1 (rnf A.5)", nom: "« ⓘ » du champ de décision" },
  { n: 12, profil: "Geschäftsführung", vue: "ln", sel: ".mod-bereich-unter, .ln-bereich-unter", seuil: 4.5, audit: "1,31:1 (rnf A.1, sombre, 1280)", nom: "sous-titre de bandeau de module" },
  { n: 13, profil: "Geschäftsführung", vue: "ln", sel: ".ln-bereich-zahl", seuil: 4.5, audit: "1,53:1 (rnf A.3)", nom: "pastille de nombre d'un bandeau LN" },
  { n: 14, profil: "Geschäftsführung", vue: "ln", sel: ".ln-card-tag", seuil: 4.5, audit: "2,99:1 (rnf A.3)", nom: "étiquette de carte LN" },
  { n: 15, profil: "Geschäftsführung", vue: "postfach", sel: "td span", seuil: 4.5, audit: "1,79 à 2,72:1 (rnf A.2)", nom: "« ✓ » « — » du Postfach (Geschäftsführung)" },
];

// La question de chef-css sur App.jsx:920 : `kvFarbe()` construit un
// `light-dark(clair, sombre)`. Est-ce que ça BASCULE vraiment en thème sombre ?
// On le mesure au lieu d'en débattre : un nœud sonde, deux couleurs connues.
const SONDE_LIGHT_DARK = () => {
  const e = document.createElement("span");
  e.style.color = "light-dark(rgb(1, 2, 3), rgb(250, 251, 252))";
  e.textContent = ".";
  document.body.appendChild(e);
  const vu = getComputedStyle(e).color;
  const schema = getComputedStyle(document.documentElement).colorScheme;
  e.remove();
  return {
    supporte: typeof CSS !== "undefined" && CSS.supports && CSS.supports("color", "light-dark(#000,#fff)"),
    colorScheme: schema,
    theme: document.documentElement.getAttribute("data-theme"),
    resolu: vu,
    bascule: vu.replace(/\s/g, "") === "rgb(250,251,252)",
  };
};

function messen([sel, seuil, art]) {
  const out = { noeuds: 0, pire: null, cas: [] };
  // 12.11 (reprise M2.smart-f3, famille 12) : un texte CACHÉ visuellement — motif « sr-only »,
  // clip-path:inset(50%), clip:rect(0 0 0 0), ou une boîte de 1 px au plus — n'est pas peint :
  // le compter faisait un faux positif (sous-titre de bandeau masqué, refonte/szene.js:116, ln.js:296).
  const cache = (e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect();
    return /inset\(50%\)/.test(s.clipPath) || /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(s.clip) || (r.width <= 1 && r.height <= 1); };
  const peint = (e) => { if (!e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity !== 0 && !cache(e); };
  const rgb = (v) => { const m = String(v).match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]] : null; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  // 12.11 (famille 12) : un fond en DÉGRADÉ (background-image, p. ex. --navy) a une couleur de fond
  // transparente ; on remontait alors au papier, et le ratio était faux. On rend ses COULEURS D'ARRÊT :
  // le ratio retenu est le PIRE d'entre elles (on ne flatte pas un dégradé).
  const arrets = (img) => (String(img).match(/rgba?\([^)]*\)/g) || []).map(rgb).filter((c) => c && c[3] > 0.95);
  const fonds = (e) => { for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); const c = rgb(s.backgroundColor); if (c && c[3] > 0.95) return [c];
    if (/gradient/.test(s.backgroundImage)) { const a = arrets(s.backgroundImage); if (a.length) return a; } } return [[255, 255, 255, 1]]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const dit = (c) => `rgb(${c.slice(0, 3).map(Math.round).join(",")})`;
  // Un émoji est un glyphe EN COULEUR : `color` ne le peint pas. Mesurer son
  // « contraste de texte » n'a pas de sens — on le dit au lieu de le compter.
  const emoji = (t) => /\p{Extended_Pictographic}/u.test(t) && !/[A-Za-z0-9?]/.test(t);

  for (const e of document.querySelectorAll(sel)) {
    if (!peint(e)) continue;
    const t = (e.textContent || "").replace(/\s+/g, " ").trim();
    // Pour une pastille, ce qui doit se détacher est son APLAT, pas son libellé
    // (ici un émoji, que `color` ne peint pas) : on mesure le fond contre ce qui
    // l'entoure, au seuil des éléments non textuels.
    if (art !== "fond" && !t) continue;
    out.noeuds++;
    const av = art === "fond" ? rgb(getComputedStyle(e).backgroundColor) : rgb(getComputedStyle(e).color);
    const fs = fonds(art === "fond" ? (e.parentElement || e) : e);
    if (!av || av[3] < 0.05) { out.cas.push({ t: t.slice(0, 20), encre: "transparent", fond: dit(fs[0]), ratio: null, emoji: false }); continue; }
    const ar = fs.reduce((pire, c) => (ratio(av, c) < ratio(av, pire) ? c : pire), fs[0]);
    const r = ratio(av, ar);
    const cas = { t: t.slice(0, 20), encre: dit(av), fond: dit(ar), ratio: +r.toFixed(2), emoji: art === "fond" ? false : emoji(t) };
    out.cas.push(cas);
    if (!cas.emoji && r < seuil && (!out.pire || r < out.pire.ratio)) out.pire = cas;
  }
  return out;
}

async function allerA(page, f, basis) {
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await weltPruefen(page);
  await page.getByText(f.profil, { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1000);
  const ok = await page.evaluate((v) => { const b = document.querySelector(`.side [data-view="${v}"]`); if (!b) return false; b.click(); return true; }, f.vue);
  if (!ok) return `vue ${f.vue} absente du menu`;
  await page.waitForTimeout(1400);
  // Chercher « le bouton qui contient ce mot » dans TOUT le document attrape le
  // MENU LATÉRAL, dont les entrées portent de longs libellés : c'est ce qui avait
  // fait croire que les familles 4 et 6 n'existaient pas. On ne cherche que dans
  // le contenu, et on préfère le libellé le plus court — un onglet est court.
  const dansContenu = (mot) => {
    const zone = document.querySelector(".shell .content") || document.querySelector("main") || document.body;
    const cands = [...zone.querySelectorAll("button,[role=tab],a")]
      .filter((x) => !x.closest(".side") && (x.textContent || "").includes(mot))
      .sort((a, b) => (a.textContent || "").length - (b.textContent || "").length);
    if (!cands.length) return null;
    cands[0].click();
    return (cands[0].textContent || "").trim().slice(0, 40);
  };
  if (f.onglet) {
    const vu = await page.evaluate(dansContenu, f.onglet);
    if (!vu) return `onglet ${f.onglet} introuvable dans le contenu`;
    await page.waitForTimeout(1300);
  }
  if (f.modale) {
    const vu = await page.evaluate(dansContenu, f.modale);
    if (!vu) return `de quoi ouvrir « ${f.modale} » introuvable dans le contenu`;
    await page.waitForTimeout(1300);
  }
  return null;
}

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const resultat = { familles: [], fautes: 0 };
const choisies = NUR ? NUR.split(",").map(Number) : FAMILLES.map((f) => f.n);

for (const f of FAMILLES.filter((x) => choisies.includes(x.n))) {
  const bilan = { n: f.n, nom: f.nom, sel: f.sel, seuil: f.seuil, audit: f.audit, cases: [], fautes: 0, vus: 0, emojis: 0 };
  for (const theme of THEMES) {
    const ctx = await browser.newContext({ hasTouch: true, viewport: { width: BREITEN[0], height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: t, fsProzent: 100 })); } catch { /* stockage refusé */ } }, theme);
    await abriter(ctx, fremd);
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    let souci = null;
    try { souci = await allerA(page, f, basis); } catch (e) { souci = "navigation : " + String(e.message || e).slice(0, 90); }
    for (const breite of BREITEN) {
      if (souci) { bilan.cases.push({ breite, theme, souci }); continue; }
      await page.setViewportSize({ width: breite, height: 900 });
      await page.waitForTimeout(350);
      let m;
      try { m = await page.evaluate(messen, [f.sel, f.seuil, f.art]); } catch (e) { bilan.cases.push({ breite, theme, souci: String(e.message || e).slice(0, 90) }); continue; }
      bilan.vus += m.noeuds;
      bilan.emojis += m.cas.filter((c) => c.emoji).length;
      if (m.pire) { bilan.fautes++; }
      bilan.cases.push({ breite, theme, noeuds: m.noeuds, pire: m.pire, exemples: m.cas.slice(0, 3) });
      if (f.n === 5 && breite === BREITEN[0]) { resultat.lightDark = resultat.lightDark || {}; resultat.lightDark[theme] = await page.evaluate(SONDE_LIGHT_DARK); }
    }
    await ctx.close();
  }
  // GARDE DE VÉRITÉ : une famille qu'on n'a jamais vue ne prouve rien.
  // Une cible qu'on n'atteint pas est un rouge — SAUF si elle est déclarée
  // optionnelle : on la NOMME alors, au lieu d'un rouge qu'on ne peut pas lever.
  if (!bilan.vus) { bilan.cibleAbsente = true; if (!f.optionnel) bilan.fautes++; else bilan.nonRencontree = true; }
  resultat.familles.push(bilan);
  resultat.fautes += bilan.fautes;
}
await browser.close(); await server.close();
resultat.resume = resultat.familles.map((b) => `f${b.n} ${b.nom} : ${b.fautes} fautes, ${b.vus} nœuds vus${b.cibleAbsente ? " — CIBLE ABSENTE" : ""}${b.emojis ? ` (${b.emojis} émojis écartés)` : ""}${b.cases.find((c) => c.pire) ? ` · pire ${b.cases.find((c) => c.pire).pire.ratio}:1 (audit : ${b.audit})` : ""}`);
if (OUT) fs.writeFileSync(OUT, JSON.stringify(resultat, null, 1) + "\n");
console.log("banc contraste :\n  " + resultat.resume.join("\n  "));
console.log("sonde light-dark : " + JSON.stringify(resultat.lightDark || {}));
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
if (resultat.fautes) throw new Error(`BANC ROUGE : ${resultat.fautes} fautes — ${resultat.resume.join(" | ")}`);
console.log("BANC VERT");
