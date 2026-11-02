// ============================================================
//  SIM5 · KW45 · TEMPS ⑥ — L'ÉTAPE 14 (geprüft) ET LES AFFECTATIONS DE FONCTIONS.
//
//  Ce que la source prescrit (chap. 3, p.8-9) et qui n'a pas encore été joué :
//    · étape 14 : la Verwaltung juge la pièce « geprüft » ;
//    · les fonctions du salarié, que la fixture prescrit nommément
//      (03-FIXTURE-5-MA.json → employees[].functions). RIEN n'est inventé ici :
//      la liste vient de la fixture, pas de moi.
//
//  DEUX RÈGLES DE MESURE, chèrement payées plus tôt dans ce lot :
//   1. ON ATTEND LE FAIT, jamais une durée devinée. Le fait de l'étape 14 est
//      DOUBLE et lisible dans le DOM : le bouton « ✓ geprüft » DISPARAÎT
//      (il n'est rendu que si `pr !== "geprueft"`) et la puce passe en
//      classe `gruen`. Le fait des fonctions : la ligne 🧩 cesse de dire
//      « keine » et porte les codes. Tant que le fait n'est pas là, on attend.
//   2. LE MORCEAU SERVI (index-*.js) EST RELEVÉ AU DÉBUT ET À LA FIN de
//      chaque geste. Le train 24 est en cours de pose : une passe à cheval
//      sur deux bundles n'est pas interprétable et doit être REJOUÉE.
//      `bundle_stable` dit si la passe est bonne ; `passe_mixte` si elle ne
//      l'est pas.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { wiederholtPruefen, waehlen } from "./aides.mjs";
import { dossierPreuve, capturerSelecteur } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const NOM = "Alice Muster";
const FONCTIONS = ["150 SA", "100 SI", "250 BE"];   // fixture M01, à la lettre
const ID = "temps6-etape14-fonctions";
const PLAFOND_MS = 480000;      // 8 min : large, parce qu'on attend un FAIT
const TAKT_MS = 1000;

const S_KASTEN = '[data-anker="verwaltung.unterlagenkasten"]';
const S_PRUEF  = '[data-anker="verwaltung-dokument-pruefen"]';
const S_GEPR   = '[data-anker="verwaltung.dokument-geprueft"]';
const S_FN     = '[data-anker="verwaltung-funktionen"]';

const lireBuild = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.getAttribute("src"));
  const i = s.find((x) => /index-.*\.js/.test(x || ""));
  return i ? i.split("/").pop() : null;
});

const attendreSel = (page, sel, t = 45000) =>
  wiederholtPruefen(async () => ({ ok: (await page.locator(sel).count()) > 0 }), { timeoutMs: t, taktMs: 1200 });

async function ouvrirDossier(page) {
  await navigieren(page, "/dokumente");
  await attendreSel(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
  await waehlen(page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
  await page.waitForTimeout(2500);
  await attendreSel(page, S_KASTEN);
}

/** L'état lisible du dossier : ce qu'on VOIT, jamais ce qu'on attend. */
async function etatLu(page) {
  const o = {};
  const k = page.locator(S_KASTEN);
  o.docs_actifs = await k.locator('[data-anker="verwaltung.dokument"]').count().catch(() => -1);
  const r = page.locator(S_PRUEF).first();
  o.pruef_present = (await r.count()) > 0;
  if (o.pruef_present) {
    o.doc_id = await r.getAttribute("data-id").catch(() => null);
    o.pruef_texte = (await r.innerText().catch(() => "")).replace(/\s+/g, " ").trim().slice(0, 200);
    o.pruef_classe = await r.locator("span.kf-chip").first().getAttribute("class").catch(() => null);
    o.bouton_geprueft_present = (await r.locator(S_GEPR).count()) > 0;
  }
  const f = page.locator(S_FN).first();
  o.fn_texte = (await f.locator("span").first().innerText().catch(() => "")).replace(/\s+/g, " ").trim();
  return o;
}

const estGeprueft = (e) => e.pruef_present && e.bouton_geprueft_present === false
  && /gruen/.test(e.pruef_classe || "");
const aLesFonctions = (e) => FONCTIONS.every((c) => (e.fn_texte || "").includes(c));

/** Attend un FAIT dans le DOM, en relisant l'écran. Rend le temps réel. */
async function attendreLeFait(page, nom, predicat) {
  const t0 = Date.now();
  let dernier = null, atteint = false;
  while (Date.now() - t0 < PLAFOND_MS) {
    dernier = await etatLu(page).catch((e) => ({ erreur: e.message }));
    if (predicat(dernier)) { atteint = true; break; }
    await page.waitForTimeout(TAKT_MS);
  }
  return { fait: nom, atteint, secondes: +((Date.now() - t0) / 1000).toFixed(1), etat: dernier };
}

const b = await chromium.launch({ headless: true, executablePath: resoudreCheminChromium() || undefined });
let c = null;
const out = { quand: new Date().toISOString(), staging: STAGING, mitarbeiter: NOM,
  fonctions_prescrites: FONCTIONS, source_fonctions: "paket/03-FIXTURE-5-MA.json → employees[M01].functions",
  ecritures: [] };
try {
  c = await ouvrirCompte(b, "p-rolle-verwaltung", { pfad: "/dokumente" });

  // Journal des écritures : méthode + chemin + la CLEF (query), jamais un
  // corps, jamais un en-tête, jamais un jeton.
  c.context.on("request", (q) => {
    try {
      const m = q.method();
      if (m !== "PATCH" && m !== "POST") return;
      const u = new URL(q.url());
      if (!/supabase\.co$/.test(u.hostname)) return;
      out.ecritures.push({ t: new Date().toISOString(), m, chemin: u.pathname,
        clef: (u.searchParams.get("key") || "").replace(/^eq\./, "") || null });
    } catch { /* une URL illisible ne casse pas la mesure */ }
  });

  await ouvrirDossier(c.page);
  out.build_debut = await lireBuild(c.page);
  out.avant = await etatLu(c.page);

  // ---- GESTE A · ÉTAPE 14 : « geprüft » -------------------------------
  if (!out.avant.pruef_present) {
    out.etape14 = { joue: false, pourquoi: "aucune ligne de contrôle à l'écran" };
  } else if (estGeprueft(out.avant)) {
    out.etape14 = { joue: false, pourquoi: "la pièce est DÉJÀ geprüft — rien à jouer" };
  } else {
    await c.page.locator(S_PRUEF).first().locator(S_GEPR).click();
    out.etape14 = await attendreLeFait(c.page, "étape 14 · geprüft", estGeprueft);
    out.etape14.build_apres_geste = await lireBuild(c.page);
    try { out.etape14.capture = await capturerSelecteur(c.page, S_PRUEF, { id: ID, nom: "A-etape14-apres" }); } catch (e) { out.etape14.capture_err = e.message; }
    // Persistance : rechargement complet, on relit.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await ouvrirDossier(c.page);
    const apres = await etatLu(c.page);
    out.etape14.persiste = estGeprueft(apres);
    out.etape14.apres_rechargement = apres;
  }

  // ---- GESTE B · LES FONCTIONS ----------------------------------------
  const etat1 = await etatLu(c.page);
  if (aLesFonctions(etat1)) {
    out.fonctions = { joue: false, pourquoi: "les fonctions prescrites sont DÉJÀ posées" };
  } else {
    const bloc = c.page.locator(S_FN).first();
    await bloc.locator("button.linkbtn", { hasText: "bearbeiten" }).first().click();
    await c.page.waitForTimeout(500);
    await bloc.locator("input.inp").first().fill(FONCTIONS.join(", "));
    await bloc.locator("button.btn-prim", { hasText: "Speichern" }).first().click();
    out.fonctions = await attendreLeFait(c.page, "affectation des fonctions", aLesFonctions);
    out.fonctions.build_apres_geste = await lireBuild(c.page);
    try { out.fonctions.capture = await capturerSelecteur(c.page, S_FN, { id: ID, nom: "B-fonctions-apres" }); } catch (e) { out.fonctions.capture_err = e.message; }
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await ouvrirDossier(c.page);
    const apres = await etatLu(c.page);
    out.fonctions.persiste = aLesFonctions(apres);
    out.fonctions.apres_rechargement = apres;
  }

  out.apres = await etatLu(c.page);
  out.build_fin = await lireBuild(c.page);
} catch (e) {
  out.erreur = e.message;
} finally { if (c) await fermerCompte(c).catch(() => {}); }
await b.close().catch(() => {});

out.bundle_stable = !!out.build_debut && out.build_debut === out.build_fin;
out.passe_mixte = !out.bundle_stable;
out.verdict_passe = out.bundle_stable
  ? "passe VALIDE — un seul morceau servi du début à la fin"
  : `PASSE MIXTE — à REJOUER (début=${out.build_debut} fin=${out.build_fin})`;
// résumé des écritures : par clef, le COMPTE seulement (jamais un corps)
const parClef = {};
for (const e of out.ecritures) parClef[e.clef || "(sans clef)"] = (parClef[e.clef || "(sans clef)"] || 0) + 1;
out.ecritures_par_clef = parClef;
out.ecritures_total = out.ecritures.length;
delete out.ecritures;

const dir = dossierPreuve(ID);
writeFileSync(join(dir, "mesure.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  build_debut: out.build_debut, build_fin: out.build_fin, verdict_passe: out.verdict_passe,
  avant: out.avant, etape14: out.etape14, fonctions: out.fonctions, apres: out.apres,
  ecritures_par_clef: out.ecritures_par_clef, erreur: out.erreur,
}, null, 2));
