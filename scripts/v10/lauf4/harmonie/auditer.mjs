// ============================================================
//  LAUF 4 · M3 · PHASE H : L'HARMONIE DE L'ÉCRAN.
//
//  Sur la copie figée, sous le profil qui possède l'écran, à quatre largeurs.
//  AUCUNE ÉCRITURE : garde réseau nommée sur chaque contexte. Rien n'est
//  corrigé ici — l'audit et la correction sont deux mains.
//
//  Le viewport est posé À LA CRÉATION du contexte, jamais redimensionné :
//  matchMedia ne suit pas un redimensionnement, et une page créée à sa largeur
//  n'a aucun recalcul à rattraper. C'est mieux qu'un rechargement après coup.
//
//  Usage : node harmonie.mjs --profil einsatzleiter --de 0 --a 15
//          [--largeurs 375,768,1366,2560] [--onglets 5]
// ============================================================
import { chromium } from "@playwright/test";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readFileSync, mkdirSync, appendFileSync } from "node:fs";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const E = pathToFileURL(join(W, "scripts/v10/lauf4/ecran")).href;
const seite = await import(E + "/seite.mjs");
const { mesurerDansLaPage } = await import("./mesure.mjs");
const { uhrQuelle, versatzFuer } = await import(E + "/uhr.mjs");

const arg = (n, d = null) => {
  const i = process.argv.indexOf(n);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const PROFIL = arg("--profil", "einsatzleiter");
const DE = Number(arg("--de", "0"));
const A = Number(arg("--a", "15"));
const MAX_ONGLETS = Number(arg("--onglets", "5"));
const LARGEURS = String(arg("--largeurs", "375,768,1366,2560")).split(",").map(Number);
// Les themes a balayer. L app pose data-theme depuis son reglage d affichage,
// garde en LOCAL (josan:anzeige, src/lib/geraete-schluessel.js:27) : le poser
// la n ecrit rien sur le serveur et l app demarre dans le bon theme.
const THEMES = String(arg("--themes", "light,dark")).split(",");
const HAUTEUR = { 375: 812, 768: 1024, 1366: 768, 2560: 1080 };
const BASE = "http://lauf4.staging.localhost:4609";
const ETATS = "C:/Users/wilfr/JosanV10/lauf4-state";
const CAPTURES = "C:/Users/wilfr/JosanV10/lauf4-harmonie";
const SORTIE = `${W}/docs/AUTOPILOT/VT2609/LAUF-4/SCHIRM-HARMONIE.jsonl`;
const BEFUNDE = `${W}/docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE.jsonl`;
const LECTURES_EN_POST = [/\/rpc\/[a-z_]*lesen$/, /\/rpc\/[a-z_]*_holen$/, /\/auth\/v1\//];

const inv = JSON.parse(readFileSync(`${W}/docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.json`, "utf8")).elemente || [];
const MIENS = ["mitarbeiter", "einsatzleiter", "lohn", "fuhrpark", "kraftstoff", "master"];
// --art : « ansicht » (les 68 vues, par défaut) ou « schirm-p5 ». Dix des 52
// écrans P5 ont une adresse et s'auditent comme une vue ; les 42 autres sont
// des panneaux internes, nommés dans P5-A-OUVRIR.json, et l'auditeur les écarte
// de lui-même avec le verdict NON_ADRESSABLE.
const ART = arg("--art", "ansicht");
const vuesDuProfil = inv
  .filter((x) => x.art === ART)
  .filter((v) => MIENS.find((m) => (v.profile || []).includes(m)) === PROFIL)
  .map((v) => v.id)
  // Les panneaux internes sont écartés ICI, pas mesurés puis refusés quatre
  // fois chacun : ils sont déjà inscrits, un par un, dans P5-A-OUVRIR.json et
  // dans les 42 constats BEFUNDE. Les porter aussi dans le journal des mesures
  // y mettrait des centaines de lignes qui n'apprennent rien.
  .filter((id) => {
    if (ART !== "schirm-p5") return true;
    try { seite.schirmAdresse(id, "2026-12-03"); return true; } catch { return false; }
  });
const lot = vuesDuProfil.slice(DE, A);

// CONDAMNÉES par l'ordre du 12.10 : le Tutorial est supprimé en entier et
// remplacé par un tutoriel intégré à chaque écran (lot K16). Mesurer une vue
// qui part ferait dépenser M6 pour rien : elle s'inscrit, elle ne se mesure pas.
//
// Vérifié dans l'inventaire et dans le code : AUCUNE des 68 vues n'est une page
// du Tutorial. Celui-ci est un hôte monté AU-DESSUS des écrans (TutorialHost,
// src/legacy/App.jsx:3203), ses ancres sont `tutorial.*`, et il n'a pas
// d'adresse à lui. Deux vues pourraient lui être confondues, et ce n'est pas
// lui : `schulungen` est la gestion des formations du personnel (menu
// « PERSONAL & KOSTEN », App.jsx:3440), `showroom` le fil d'échange de la
// Disposition (App.jsx:1172). Elles restent donc auditées.
// La liste reste là, et vide, pour qu'une vue condamnée plus tard s'y ajoute
// d'un mot ; le Tutorial lui-même est écarté là où il mord vraiment : son texte
// et ses éléments sont retirés de la mesure (mesure.mjs), et aucun volet à lui
// ne s'ouvre (plus bas).
const VUES_CONDAMNEES = Object.freeze({
  // "<id de vue>": "condamnée (ordre du 12.10)",
});
mkdirSync(CAPTURES, { recursive: true });

console.log(`### PHASE H · profil ${PROFIL} · vues ${DE}..${A} (${lot.length}) · largeurs ${LARGEURS.join(",")}`);
console.log(`### ${lot.join(", ")}`);

// ------------------------------------------------------------
//  LA MESURE, exécutée DANS la page, en un seul aller-retour.
// ------------------------------------------------------------
/** Ouvre tous les <details> : un innerText sous details fermé ne se lit pas. */
const ouvrirDetails = (page) =>
  page.evaluate(() => {
    let n = 0;
    for (const d of document.querySelectorAll("details:not([open])")) { d.open = true; n += 1; }
    return n;
  });

/** Attend que le défilement cesse de bouger : une animation fausse la mesure. */
const attendreStable = async (page) => {
  let avant = -1;
  for (let i = 0; i < 10; i++) {
    const x = await page.evaluate(() => {
      const de = document.documentElement;
      return de.scrollWidth * 1e6 + de.scrollHeight + window.scrollY;
    });
    if (x === avant) return true;
    avant = x;
    await page.waitForTimeout(400);
  }
  return false;
};

const lignes = [];
const defauts = [];
let nav = null;
try {
  nav = await chromium.launch({ channel: "chrome", headless: true });

  for (const theme of THEMES) {
  for (const largeur of LARGEURS) {
    const hauteur = HAUTEUR[largeur] || 900;
    const ctx = await nav.newContext({
      storageState: `${ETATS}/p-rolle-${PROFIL}.json`,
      viewport: { width: largeur, height: hauteur },
      reducedMotion: "reduce",
      locale: "de-DE",
    });
    await ctx.addInitScript(([cle, t]) => { try { const o = JSON.parse(globalThis.localStorage.getItem(cle) || "{}"); o.theme = t; globalThis.localStorage.setItem(cle, JSON.stringify(o)); } catch (e) { /* un navigateur qui refuse le stockage laisse le theme clair */ } }, ["josan:anzeige", theme === "dark" ? "dunkel" : "hell"]);
    await ctx.addInitScript(uhrQuelle(versatzFuer("2026-11-26T05:40")));
    await ctx.addInitScript(seite.TOAST_QUELLE);
    const bloquees = [];
    await ctx.route("**/*", async (route) => {
      const r = route.request();
      const u = r.url();
      if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(u)) return route.continue();
      if (LECTURES_EN_POST.some((re) => re.test(u.replace(/\?.*/, "")))) return route.continue();
      bloquees.push(r.method());
      return route.abort("blockedbyclient");
    });
    const page = await ctx.newPage();
    // Ma garde fabrique ses propres erreurs de console (ERR_BLOCKED_BY_CLIENT
    // sur chaque écriture abandonnée) : les compter serait m'accuser moi-même.
    const DE_MA_GARDE = /ERR_BLOCKED_BY_CLIENT|Failed to load resource.*(supabase|functions\/v1)|blockedbyclient/i;
    const rouges = [];
    const ignorees = [];
    const noter = (t) => (DE_MA_GARDE.test(t) ? ignorees.push(t) : rouges.push(t));
    page.on("pageerror", (e) => noter("pageerror: " + String(e.message).slice(0, 180)));
    page.on("console", (m) => { if (m.type() === "error") noter(m.text().slice(0, 180)); });
    // « Failed to load resource: 500 » ne dit pas QUELLE requête : la console
    // tait l'adresse. Sans elle, le défaut n'est pas corrigeable — on relève
    // donc la réponse elle-même, méthode et chemin, jamais la query (elle
    // porte des filtres, parfois des identifiants).
    const reponsesEnEchec = [];
    const corpsEnEchec = [];
    page.on("response", async (r) => {
      const c = r.status();
      if (c < 400) return;
      const brut = r.url();
      const u = brut.replace(/\?.*/, "");
      reponsesEnEchec.push(`${c} ${r.request().method()} ${u.replace(/^https?:\/\/[^/]+/, (m) => (/\.supabase\.co/.test(m) ? "<supabase>" : m))}`);
      // Un code sans corps ne se corrige pas : le corps nomme souvent la cause
      // (timeout, statement trop gros, RLS). La query porte la CLÉ demandée, et
      // sa longueur dit si la demande a grossi au fil des vues.
      const q = brut.includes("?") ? brut.slice(brut.indexOf("?") + 1) : "";
      let corps = "";
      try { corps = (await r.text()).slice(0, 300); } catch (e) { corps = "(corps illisible)"; }
      corpsEnEchec.push({
        code: c, chemin: u.replace(/^https?:\/\/[^/]+/, ""),
        cle: decodeURIComponent((q.match(/key=([^&]*)/) || [])[1] || "(pas de filtre key)").slice(0, 200),
        query_len: q.length, corps: corps.replace(/\s+/g, " "),
      });
    });

    const pose = await seite.ankommen(page, BASE, "/", { timeoutMs: 90000 });
    if (!pose.ok) { console.log(`  !! ${largeur}px : maison ${pose.ursache} — ${pose.grund}`); await ctx.close(); continue; }
    console.log(`\n== ${largeur}x${hauteur} · ${PROFIL} ==`);

    for (const vue of lot) {
      let adr;
      try { adr = seite.schirmAdresse(vue, "2026-12-03"); }
      catch (e) {
        lignes.push({ vue, profil: PROFIL, largeur, verdict: "NON_ADRESSABLE", motif: e.message });
        console.log(`  ${vue.padEnd(18)} NON_ADRESSABLE : ${e.message}`);
        continue;
      }
      if (VUES_CONDAMNEES[vue]) {
        lignes.push({ vue, profil: PROFIL, largeur, verdict: "CONDAMNEE", motif: VUES_CONDAMNEES[vue] });
        console.log(`  ${vue.padEnd(18)} CONDAMNEE : ${VUES_CONDAMNEES[vue]} — non mesuree`);
        continue;
      }
      const auMenu = await page.evaluate(seite.menueHatInDerSeite, vue);
      if (!auMenu) {
        lignes.push({ vue, profil: PROFIL, largeur, pfad: adr.pfad, verdict: "HORS_MENU" });
        console.log(`  ${vue.padEnd(18)} HORS_MENU`);
        continue;
      }
      rouges.length = 0;
      ignorees.length = 0;
      reponsesEnEchec.length = 0;
      corpsEnEchec.length = 0;
      await seite.navigieren(page, adr.pfad).catch(() => {});
      await attendreStable(page);
      // Le chargement se paie avant la montre : si l'app dit encore « wird
      // geladen », on lui laisse le temps plutôt que de mesurer un sol vide.
      for (let i = 0; i < 8; i++) {
        const l = await page.evaluate(() => /wird geladen|lädt/i.test((document.body.innerText || "").slice(0, 400)));
        if (!l) break;
        await page.waitForTimeout(1000);
      }
      const nDetails = await ouvrirDetails(page);
      await page.waitForTimeout(300);

      // Aucun volet du Tutorial ne s'ouvre : il est condamné (ordre du 12.10),
      // et l'ouvrir dépenserait la mesure sur du code qui part.
      const onglets = await page.evaluate(() =>
        [...document.querySelectorAll('[role=tab], [data-anker$="-reiter"], [data-anker*="reiter-"]')]
          .filter((e) => e.getClientRects().length > 0)
          .filter((e) => !e.closest('[data-anker^="tutorial."], .tutorial, [class*="tutorial"]'))
          .map((e) => e.getAttribute("data-anker") || (e.innerText || "").trim().slice(0, 24))
          .filter(Boolean)
          .filter((a) => !/tutorial/i.test(a))
          .slice(0, 20),
      );

      // La vue telle qu'elle s'ouvre, puis chaque volet OUVERT.
      const etapes = [{ volet: null }, ...onglets.slice(0, MAX_ONGLETS).map((o) => ({ volet: o }))];
      for (const et of etapes) {
        if (et.volet) {
          const loc = page.locator(`[data-anker="${et.volet}"], [role=tab]:has-text("${et.volet}")`).first();
          const ok = await loc.click({ timeout: 4000 }).then(() => true).catch(() => false);
          if (!ok) { lignes.push({ vue, profil: PROFIL, largeur, volet: et.volet, verdict: "VOLET_INOUVRABLE" }); continue; }
          await page.waitForTimeout(900);
          await attendreStable(page);
          await ouvrirDetails(page);
        }
        const m = await page.evaluate(mesurerDansLaPage);
        const trouves = [];
        const constats = [];
        if (m.page_scroll_x) trouves.push({ art: "defilement_horizontal_page", de: m.page_scroll_x });
        for (const h of m.hors) trouves.push({ art: "hors_cadre", ...h });
        for (const t of m.tronques) trouves.push({ art: "texte_tronque", ...t });
        for (const v of m.vides) trouves.push({ art: "libelle_vide", ...v });
        for (const [k, v] of Object.entries(m.mots)) trouves.push({ art: "mot_suspect", motif: k, autour: v });
        for (const r of [...new Set(rouges)]) trouves.push({ art: "console_erreur", texte: r, requetes_en_echec: [...new Set(reponsesEnEchec)].slice(0, 6), corps_en_echec: corpsEnEchec.slice(0, 3) });
        for (const c of m.contrastes) trouves.push({ art: "contraste_faible", ...c });
        for (const d of m.dur) constats.push({ art: "couleur_en_dur_en_ligne", ...d });
        if (m.laedt) trouves.push({ art: "encore_en_chargement", note: "mesure prise sur un ecran qui dit encore se charger" });

        let capture = null;
        if (trouves.length) {
          const nomF = `${PROFIL}-${vue}-${largeur}${et.volet ? "-" + String(et.volet).replace(/[^a-z0-9.-]/gi, "_") : ""}.png`;
          capture = `${CAPTURES}/${nomF}`;
          await page.screenshot({ path: capture, fullPage: false }).catch(() => (capture = null));
        }
        const ligne = {
          vue, profil: PROFIL, largeur, hauteur, theme, theme_pose: m.theme, pfad: adr.pfad, volet: et.volet,
          verdict: trouves.length ? "DEFAUT" : "OK",
          constats,
          mesures: { page_scroll_x: m.page_scroll_x, hors: m.hors.length, tronques: m.tronques.length, vides: m.vides.length, contrastes: m.contrastes.length, indecidables: m.indecidables.length, couleurs_en_dur: m.dur.length, mots: Object.keys(m.mots), rouges: [...new Set(rouges)].length, rouges_de_ma_garde_ignorees: [...new Set(ignorees)].length, texte_len: m.texte_len, ancres: m.ancres, details_ouverts: nDetails },
          defauts: trouves,
          capture,
        };
        lignes.push(ligne);
        for (const t of [...trouves, ...constats]) {
          defauts.push({
            klasse: t.art === "couleur_en_dur_en_ligne" ? "INFO" : "B", lot: "M3-HARMONIE", vue, profil: PROFIL, largeur, theme, volet: et.volet,
            art: t.art, detail: t, pfad: adr.pfad, capture,
            komponente: null, note: "audit seul, M3 ne corrige pas",
          });
        }
        // Un theme demande mais non pose rend la mesure muette : on le dit.
        if (m.theme !== (theme === "dark" ? "dark" : "light")) console.log(`  !! theme demande ${theme}, pose ${m.theme} — mesure du sombre non valable`);
        const et2 = et.volet ? ` [volet ${et.volet}]` : "";
        console.log(`  ${vue.padEnd(18)}${et2} ${trouves.length ? "DEFAUT(" + [...new Set(trouves.map((x) => x.art))].join(",") + ")" : "OK"}${constats.length ? " +" + constats.length + " constat(s)" : ""} txt=${m.texte_len}`);
      }
    }
    console.log(`  (ecritures abandonnees a ${largeur}px : ${bloquees.length})`);
    await ctx.close();
  }
  }
} finally {
  if (nav) await nav.close();
  if (lignes.length) appendFileSync(SORTIE, lignes.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
  if (defauts.length) appendFileSync(BEFUNDE, defauts.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
  const n = lignes.filter((l) => l.verdict === "DEFAUT").length;
  console.log(`\nBILAN ${PROFIL} ${DE}..${A} : ${lignes.length} mesures, ${n} avec defaut, ${defauts.length} defauts, ${lignes.filter((l) => l.verdict === "OK").length} OK`);
  console.log("navigateur ferme");
}
