// =============================================================================
//  M3.audit-admin · W12-var — LES 4 var() NON DÉFINIES SONT-ELLES RÉPARÉES ?
//  On ne lit pas le code : on lit la valeur CALCULÉE de la propriété, dans les DEUX thèmes.
//
//  Pour chaque cible, TROIS états mesurés sur la même page :
//   · CORRIGÉ  — la feuille telle qu'elle est dans l'arbre (le remplacement posé) ;
//   · RETRAIT  — on réinjecte la déclaration d'ORIGINE (avec le nom inconnu) dans une feuille
//                posée après : c'est le ROUGE, et il doit faire retomber la propriété à l'initial ;
//   · JETON    — la valeur du jeton de remplacement lue sur la racine, preuve qu'il est DÉFINI ici.
//  Si CORRIGÉ et RETRAIT donnent la même chose, le banc ne discrimine rien : il le dit et échoue.
//
//  GARDE DE VÉRITÉ : chaque cible vérifie d'abord que SA RÈGLE EXISTE dans les feuilles chargées.
//  Sans cela, une feuille non chargée donnerait « pas de différence » — et on lirait « c'est pareil »
//  là où il faut lire « la mesure n'a rien vu ».
//
//  AUCUN TEXTE DE L'APP N'EST ÉCRIT : géométrie, couleurs calculées et noms de classes seulement.
// =============================================================================
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
if (!process.env.VITEST) { console.error("INTERDIT hors vitest (A …1mqz)"); process.exit(2); }
import { createServer } from "vite"; import { chromium } from "playwright"; import fs from "node:fs";

const ARGS = globalThis.__M3_ARGS || [];
const arg = (n, d) => { const i = ARGS.indexOf(n); return i >= 0 ? ARGS[i + 1] : d; };
const SORTIE = arg("--out", "var-defini.json");

// Chaque cible : la règle d'origine (ROUGE à réinjecter), la propriété qui doit changer, le jeton.
const CIBLES = [
  { clef: "slate→st-neutral · .fuss-fremd", sonde: ".fuss-fremd", marque: ".fuss-fremd",
    html: '<div class="fuss-fremd">·</div>', cible: ".fuss-fremd", props: ["background-color"],
    jeton: "--st-neutral", initial: { "background-color": "rgba(0, 0, 0, 0)" },
    retrait: ".fuss-fremd{background:color-mix(in srgb,var(--slate) 16%,transparent)}" },

  { clef: "t-basis→t-text · .ze-abr-vor b", sonde: ".ze-abr-vor", marque: ".ze-abr-vor b",
    html: '<div class="ze-abr-vor"><b>1</b></div>', cible: ".ze-abr-vor b", props: ["font-size"],
    jeton: "--t-text", retrait: ".ze-abr-vor b{font-size:var(--t-basis)}" },

  // La MÊME cible, mais dans ses VRAIS ancêtres (fixture du dépôt, u-styles-1111/ze-zeile.html :
  // table.tbl.ze-tbl > tr.ze-zeile > td.ze-abr). font-size est une propriété HÉRITÉE : la valeur de
  // RETRAIT dépend donc des ancêtres, et celle d'un bac nu (16 px, défaut du navigateur) ne dit rien
  // de l'écran réel. Sans ce doublon, j'annoncerais un écart qui n'appartient qu'à ma sonde.
  { clef: "t-basis→t-text · .ze-abr-vor b DANS SES ANCÊTRES", sonde: ".ze-abr-vor", marque: ".ze-abr-vor b",
    html: '<div class="tbl-wrap ze-tbl-wrap"><table class="tbl ze-tbl"><tbody><tr class="ze-zeile"><td class="ze-abr"><div class="ze-abr-box"><div class="ze-abr-paar"><span class="ze-abr-vor"><span class="ze-abr-l">L</span><b>1</b></span></div></div></td></tr></tbody></table></div>',
    cible: ".ze-abr-vor b", props: ["font-size"], jeton: "--t-text",
    retrait: ".ze-abr-vor b{font-size:var(--t-basis)}" },

  { clef: "line-soft→linie-weich · .vb-zeile (bordure)", sonde: ".vb-zeile", marque: ".vb-zeile",
    html: '<ul class="vb-liste"><li class="vb-zeile">a</li><li class="vb-zeile" data-m3-mesure="1">b</li></ul>',
    cible: '[data-m3-mesure="1"]', props: ["border-top-style", "border-top-width", "border-top-color"],
    jeton: "--linie-weich", initial: { "border-top-style": "none", "border-top-width": "0px" },
    retrait: ".vb-zeile{border-top:1px solid var(--line-soft)}" },

  { clef: "line-soft→linie-weich · .vb-kopf:hover", sonde: ".vb-kopf", marque: ".vb-kopf:hover",
    html: '<button type="button" class="vb-kopf">a</button>', cible: ".vb-kopf", survol: true,
    props: ["background-color"], jeton: "--linie-weich", initial: { "background-color": "rgba(0, 0, 0, 0)" },
    retrait: ".vb-kopf:hover{background:var(--line-soft)}" },

  { clef: "line-soft→linie-weich · .vb-geh:hover", sonde: ".vb-geh", marque: ".vb-geh:hover",
    html: '<button type="button" class="vb-geh">a</button>', cible: ".vb-geh", survol: true,
    props: ["background-color"], jeton: "--linie-weich",
    retrait: ".vb-geh:hover{background:var(--line-soft)}" },

  // NON POSÉ : src/styles/maPremium.js est au compte de A (lot :has). On mesure le défaut TEL QU'IL EST
  // et ce que le correctif d'une ligne donnerait, injecté à chaud. C'est le banc rouge que le chef porte à A.
  { clef: "st-err→st-gefahr · .cak-ic.ton-kraftstoff (NON POSÉ, maPremium)", sonde: ".cak-ic.ton-kraftstoff",
    marque: ".cak-ic.ton-kraftstoff", maPremium: true,
    html: '<span class="cak-ic ton-kraftstoff">·</span>', cible: ".cak-ic.ton-kraftstoff",
    props: ["background-color"], jeton: "--st-gefahr", initial: { "background-color": "rgba(0, 0, 0, 0)" },
    correctif: '.macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan]) .cak-ic.ton-kraftstoff{background:color-mix(in srgb,var(--st-gefahr) 14%,transparent)}' },
];

const POSER = (cibles) => {
  // un bac visible, dans l'arbre de l'app : les jetons sont sur :root, mais on ne le SUPPOSE pas,
  // on place la sonde là où l'app vit.
  const racine = document.querySelector(".app-bg") || document.querySelector(".maapp") || document.body;
  let bac = document.getElementById("m3-bac");
  if (bac) bac.remove();
  bac = document.createElement("div");
  bac.id = "m3-bac";
  bac.setAttribute("style", "position:fixed;left:0;top:0;width:360px;z-index:2147483000;display:block");
  racine.appendChild(bac);
  const out = [];
  for (const c of cibles) {
    const hote = document.createElement("div");
    // le compte de maPremium : .macontent avec un onglet qui n'est ni « heute » ni « plan »
    if (c.maPremium) { hote.className = "macontent"; hote.setAttribute("data-ma-tab", "chat"); }
    hote.setAttribute("data-m3-cible", c.clef);
    hote.innerHTML = c.html;
    bac.appendChild(hote);
    // GARDE DE VÉRITÉ : la règle d'origine existe-t-elle vraiment dans les feuilles chargées ?
    let vue = false;
    for (const f of document.styleSheets) { let r; try { r = f.cssRules; } catch { continue; }
      const balaie = (rs) => { for (const x of rs) { if (x.selectorText && x.selectorText.split(",").some((s) => s.trim().endsWith(c.marque))) return true; if (x.cssRules && balaie(x.cssRules)) return true; } return false; };
      if (balaie(r)) { vue = true; break; } }
    out.push({ clef: c.clef, regleTrouvee: vue });
  }
  return out;
};

const LIRE = (cibles) => {
  const r = {};
  const rac = getComputedStyle(document.documentElement);
  for (const c of cibles) {
    const hote = document.querySelector(`[data-m3-cible="${CSS.escape(c.clef)}"]`);
    const el = hote && hote.querySelector(c.cible);
    if (!el) { r[c.clef] = { err: "sonde absente" }; continue; }
    const s = getComputedStyle(el);
    const v = {}; for (const p of c.props) v[p] = s.getPropertyValue(p);
    r[c.clef] = { valeurs: v, jeton: rac.getPropertyValue(c.jeton).trim(), jetonSurSonde: getComputedStyle(el).getPropertyValue(c.jeton).trim() };
  }
  return r;
};

// page.evaluate ne passe QU UN argument : on l envoie en paire.
const INJECTE = ([css, id]) => { const s = document.createElement("style"); s.id = id; s.textContent = css; document.head.appendChild(s); };
const RETIRE_INJECTION = (id) => { const s = document.getElementById(id); if (s) s.remove(); };

const srv = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await srv.listen(); pruefe(srv);
const basis = "http://127.0.0.1:" + srv.httpServer.address().port;
const b = await chromium.launch(); const fremd = []; const out = [];

for (const theme of ["hell", "dunkel"]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
  await abriter(ctx, fremd);
  const p = await ctx.newPage(); p.setDefaultTimeout(30000);
  const cas = { theme };
  try {
    await p.goto(basis + "/?dev=ma&mid=" + maMid() + "&welt=ma"); await weltPruefen(p);
    await p.waitForSelector('[data-anker^="ma-tab-"]', { timeout: 120000 }); await p.waitForTimeout(1500);
    cas.themeLu = await p.evaluate(() => document.documentElement.getAttribute("data-theme") || "(aucun)");
    cas.gardes = await p.evaluate(POSER, CIBLES);
    // Les jetons PAR CONTEXTE. La sonde vit dans l'arbre de l'app ; les règles visées, elles, vivent
    // sur des écrans qui ne sont pas tous sous .maapp — et .maapp REDÉFINIT --t-text sous 620 px.
    // Lire le jeton à un seul endroit dirait « il a une valeur », pas « il a LA valeur ».
    cas.jetonsParContexte = await p.evaluate(() => {
      const ou = { racine: document.documentElement, body: document.body,
        "app-bg": document.querySelector(".app-bg"), maapp: document.querySelector(".maapp"), macontent: document.querySelector(".macontent") };
      const noms = ["--st-neutral", "--tx-muted", "--t-text", "--linie-weich", "--st-gefahr", "--fs-md", "--fs-sm", "--fs-lg"];
      const r = {};
      for (const [k, el] of Object.entries(ou)) { if (!el) { r[k] = null; continue; }
        const s = getComputedStyle(el); r[k] = {}; for (const n of noms) r[k][n] = s.getPropertyValue(n).trim(); }
      return r;
    });

    // un survol ne tient que pour UNE cible à la fois : on mesure les survols un par un,
    // et on éloigne la souris entre deux (sinon la cible suivante hérite du survol précédent).
    const lireAvecSurvols = async () => {
      const base = await p.evaluate(LIRE, CIBLES);
      for (const c of CIBLES) if (c.survol) {
        const el = await p.$(`[data-m3-cible="${c.clef.replace(/"/g, '\\"')}"] ${c.cible}`);
        const bx = el && await el.boundingBox();
        if (bx) { await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForTimeout(120); }
        const un = await p.evaluate(LIRE, [c]);
        base[c.clef] = un[c.clef];
        await p.mouse.move(2, 880); await p.waitForTimeout(80);
      }
      return base;
    };
    cas.corrige = await lireAvecSurvols();
    // le correctif NON POSÉ de maPremium, injecté à chaud
    for (const c of CIBLES) if (c.correctif) await p.evaluate(INJECTE, [c.correctif, "m3-correctif"]);
    cas.avecCorrectifPropose = await lireAvecSurvols();
    await p.evaluate(RETIRE_INJECTION, "m3-correctif");
    // ROUGE : on réinjecte les déclarations d'origine
    const rouge = CIBLES.filter((c) => c.retrait).map((c) => c.retrait).join("\n");
    await p.evaluate(INJECTE, [rouge, "m3-retrait"]);
    cas.retrait = await lireAvecSurvols();
    await p.evaluate(RETIRE_INJECTION, "m3-retrait");
  } catch (e) { cas.erreur = String(e && e.message || e).slice(0, 300); }
  out.push(cas);
  await ctx.close();
}
await b.close(); await srv.close();
fs.writeFileSync(SORTIE, JSON.stringify(out, null, 1));
globalThis.__M3_ERGEBNIS = { fremd };
