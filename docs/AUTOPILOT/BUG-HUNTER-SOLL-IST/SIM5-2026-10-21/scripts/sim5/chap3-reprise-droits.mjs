// ============================================================
//  SIM5-2026-10-21 · S1-BUREAU · PRIORITE ABSOLUE (COORDINATION.md, 22.10 13h50)
//
//  S028 (le verrou de toute la campagne) remonte a BLANC-S1-chap3-005 : les
//  quatre creations de pieces de qualification sous Verwaltung (S013, S017,
//  S019, S020) ne persistent jamais (aucun toast, aucune requete d'ecriture
//  vue). La decision du 22.10 10h45 (CONSIGNES-SIM5.md SS0 bis, point 2 de la
//  liste 10h45) ordonne de verifier si une SURCHARGE DE DONNEES DE TEST sur
//  le staging retire a la Verwaltung l'ecriture dans son propre domaine
//  (standard de la maison : master, chefin, verwaltung — src/lib/roles.js
//  l.1746), et si oui de la remettre AU STANDARD sous chefin (jamais le
//  droit du produit, qui l'accorde deja), puis de rejouer S013/S017/S019/S020
//  UN PAR UN avec rechargement complet entre chaque.
//
//  Partie 1 (p-rolle-chefin, /stamm, ancre "stammdaten.schreibrechte") :
//    lit la ligne du domaine "verwaltung" (checkbox data-anker
//    "schreibrecht.verwaltung.verwaltung" — langue-independant, pas besoin du
//    libelle traduit), note l'etat AVANT (pour pouvoir le rendre), et coche
//    si decoche. Aucun droit du PRODUIT ne bouge : la liste standard
//    (roles.js) accorde deja ce droit, on ne fait que lever une surcharge de
//    DONNEE DE TEST posee sur le staging.
//
//  Partie 2 (p-rolle-verwaltung) : rejoue S013 (Dokument hinzufuegen, M01),
//    S017 (+ Schulung, Cem Muster), S019 (Medizinisch hochladen, Alice
//    Muster), S020 (+ PSA-Artikel) — reprend EXACTEMENT les fonctions de
//    chap3-s013-s022.mjs (reproduire, pas reinventer), avec un rechargement
//    complet (rechargerEtRelire, page->"/") entre chaque, et un releve reseau
//    COMPLET (methode, chemin, statut, corps — jamais un en-tete ni un jeton)
//    plus le toast exact sur [data-testid="toast"].
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve, rechargerEtRelire } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { s013, s017, s019, s020 } from "./chap3-s013-s022.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** Journal COMPLET des ecritures (methode, chemin, statut, corps) vers
 *  l'hote Supabase du staging — jamais un en-tete, jamais un jeton. Le
 *  corps est celui que L'APP ENVOIE (donnees metier), pas une valeur secrete. */
function journalComplet(context, lignes, { hoteStagingSupabase } = {}) {
  const METHODES = new Set(["POST", "PATCH", "PUT", "DELETE"]);
  const ecouteur = async (response) => {
    try {
      const req = response.request();
      const m = req.method();
      if (!METHODES.has(m)) return;
      const u = new URL(response.url());
      if (hoteStagingSupabase && u.host !== hoteStagingSupabase) return;
      let corps = null;
      try { corps = req.postData(); } catch { /* illisible */ }
      if (corps && corps.length > 4000) corps = corps.slice(0, 4000) + "…(tronqué)";
      lignes.push({ horodatage: new Date().toISOString(), methode: m, chemin: u.pathname, statut: response.status(), corps });
    } catch { /* reponse illisible : rien ecrit plutot qu'une ligne fausse */ }
  };
  context.on("response", ecouteur);
  return () => context.off("response", ecouteur);
}

async function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

/** Lit l'etat de la ligne "verwaltung" (domaine ecriture propre) sur l'ecran
 *  SCHREIBRECHTE — tous les roles coches de cette ligne + la presence du
 *  bouton "Standard" (= une surcharge existe sur ce domaine). */
async function lireLigneDroits(page) {
  const row = page.locator('tr', { has: page.locator('[data-anker="schreibrecht.verwaltung.verwaltung"]') }).first();
  const present = await row.count().then((n) => n > 0);
  if (!present) return { ligne_trouvee: false };
  const roles_coches = {};
  const cases = row.locator('input[type="checkbox"][data-anker^="schreibrecht.verwaltung."]');
  const n = await cases.count();
  for (let i = 0; i < n; i++) {
    const c = cases.nth(i);
    const anker = await c.getAttribute("data-anker");
    const role = String(anker || "").replace("schreibrecht.verwaltung.", "");
    roles_coches[role] = await c.isChecked();
  }
  const surcharge_bouton_standard_visible = await row.getByRole("button", { name: /Standard/i }).count().then((n2) => n2 > 0);
  return { ligne_trouvee: true, roles_coches, surcharge_bouton_standard_visible };
}

async function partie1Droits(browser) {
  const r = { etape: "partie1-droits-verwaltung-sous-chefin" };
  const hotes = supabaseHosts();
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/stamm" });
  const ecritures = [];
  const off = journalComplet(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    r.build_servi = await lireBuild(c.page);
    await navigieren(c.page, "/stamm");
    const sec = c.page.locator('[data-anker="stammdaten.schreibrechte"]');
    // BUG DE CETTE MEME PASSE (corrigé en relisant le premier essai) : un
    // simple sec.count() juste après navigieren() a rendu 0 — la section vit
    // loin dans /stamm (dix-sept domaines de SCHREIB_BEREICHE listés plus
    // haut) et sd.stammdaten vient d'une requête React Query qui n'a pas
    // forcément fini de rendre au moment même où `navigieren` conclut que
    // « la maison est posée ». On ATTEND l'ancre elle-même avant de conclure
    // à une absence réelle (darfRegelnAendern qui refuserait chefin serait un
    // fait grave — pas une conclusion à tirer d'une course de rendu).
    r.section_schreibrechte_visible = await sec.first().waitFor({ state: "attached", timeout: 20000 }).then(() => true).catch(() => false);
    if (!r.section_schreibrechte_visible) { r.cause = "section SCHREIBRECHTE introuvable sous chefin (/stamm) même après attente de 20 s — darfRegelnAendern refuserait-il chefin ? a verifier par ailleurs"; return r; }
    await sec.scrollIntoViewIfNeeded().catch(() => {});

    r.avant = await lireLigneDroits(c.page);
    r.verwaltung_ecrit_avant = !!(r.avant.ligne_trouvee && r.avant.roles_coches && r.avant.roles_coches.verwaltung);

    if (!r.avant.ligne_trouvee) {
      r.cause = "ligne du domaine 'verwaltung' (checkbox schreibrecht.verwaltung.verwaltung) introuvable à l'écran";
      return r;
    }

    const dirP = dossierPreuve("chap3-reprise-droits");
    await sec.screenshot({ path: join(dirP, "schreibrechte-avant.png") }).catch(() => {});

    if (r.verwaltung_ecrit_avant) {
      r.geste = "AUCUN — la Verwaltung écrit déjà dans son propre domaine (pas de surcharge qui le retire). Rien à réaligner.";
      r.apres = r.avant;
      return r;
    }

    // --- La surcharge retire à la Verwaltung l'écriture dans son propre
    //     domaine : on remet la règle STANDARD de la maison (coche la case),
    //     motif écrit dans le journal de la maison lui-même (Verlauf, via
    //     rechteSpur, déclenché par ce même clic) — PAS un droit du produit
    //     qu'on invente : roles.js l.1746 l'accorde déjà.
    r.geste = "surcharge détectée (Verwaltung décochée dans son propre domaine) — remise au STANDARD de la maison, motif : « reste d'une campagne antérieure, SIM5 joue en temps réel le 22.10 — décision de la coordination »";
    const caseVerwaltung = c.page.locator('[data-anker="schreibrecht.verwaltung.verwaltung"]');
    await caseVerwaltung.check();
    await c.page.waitForTimeout(1500);
    r.toast_apres_clic = await toastDe(c.page);

    // Relecture SANS rechargement (l'état est en mémoire React) ...
    r.immediat = await lireLigneDroits(c.page);
    // ... PUIS avec rechargement complet, pour prouver la PERSISTANCE réelle.
    await rechargerEtRelire(c.page, STAGING, "/stamm");
    const sec2 = c.page.locator('[data-anker="stammdaten.schreibrechte"]');
    await sec2.scrollIntoViewIfNeeded().catch(() => {});
    r.apres_reload = await lireLigneDroits(c.page);
    r.verwaltung_ecrit_apres_reload = !!(r.apres_reload.ligne_trouvee && r.apres_reload.roles_coches && r.apres_reload.roles_coches.verwaltung);
    await sec2.screenshot({ path: join(dirP, "schreibrechte-apres.png") }).catch(() => {});
  } catch (e) { r.erreur = e.message; }
  finally {
    r.ecritures = ecritures;
    off();
    await fermerCompte(c);
  }
  return r;
}

async function partie2Rejeu(browser) {
  const r = { etape: "partie2-rejeu-s013-s017-s019-s020-sous-verwaltung" };
  const hotes = supabaseHosts();
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/stamm" });
  try {
    r.build_servi = await lireBuild(c.page);
    const instances = [
      { id: "S013", fn: s013, nomDir: "S013-reprise" },
      { id: "S017", fn: s017, nomDir: "S017-reprise" },
      { id: "S019", fn: s019, nomDir: "S019-reprise" },
      { id: "S020", fn: s020, nomDir: "S020-reprise" },
    ];
    r.resultats = {};
    for (const inst of instances) {
      // Rechargement COMPLET AVANT chaque instance (consigne explicite de la
      // mission : "UN PAR UN avec rechargement complet entre chaque"), page
      // fraîche repartant de "/" avant de rejouer le geste.
      const av = await rechargerEtRelire(c.page, STAGING, "/");
      const ecritures = [];
      const off = journalComplet(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
      const sortie = {};
      const dirInst = dossierPreuve(inst.nomDir);
      try {
        await inst.fn(c.page, sortie, dirInst);
      } catch (e) { sortie.erreur_fatale = e.message; }
      off();
      r.resultats[inst.id] = {
        rechargement_avant: { ok: av.ok, grund: av.grund || null },
        sortie: sortie[inst.id] !== undefined ? sortie[inst.id] : sortie,
        ecritures_reseau: ecritures,
        refus_lu_apres: await refusGelesen(c.page).catch(() => null),
      };
    }
  } catch (e) { r.erreur_fatale = e.message; }
  finally { await fermerCompte(c); }
  return r;
}

function persisteS013(sortie) {
  // S013 porte deux pièces (M01, M02) — persistance = les DEUX après reload.
  if (!sortie || typeof sortie !== "object") return false;
  const cles = Object.keys(sortie);
  if (!cles.length) return false;
  return cles.every((k) => sortie[k] && sortie[k].persiste_apres_reload === true);
}
function persisteParToast(sortie, cleToast) {
  return !!(sortie && typeof sortie[cleToast] === "string" && sortie[cleToast].length > 0);
}

async function main() {
  // --droits-seule : relance UNIQUEMENT la vérification/réalignement des
  // droits (p-rolle-chefin), sans rejouer S013/S017/S019/S020 — posé après
  // un premier essai où la lecture de la section SCHREIBRECHTE avait manqué
  // par course de rendu (corrigé ci-dessus) : pas besoin de rouvrir aussi le
  // compte p-rolle-verwaltung pour revérifier seulement la partie 1.
  const droitsSeule = process.argv.includes("--droits-seule");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), mission: "S1-bureau, priorité absolue COORDINATION.md 22.10 13h50 — BLANC-S1-chap3-005 / verrou S028", mode: droitsSeule ? "droits-seule" : "complet" };
  const dirJ = dossierPreuve("chap3-journal");
  if (droitsSeule) {
    try { resultat.partie1_droits = await partie1Droits(browser); }
    catch (e) { resultat.erreur_fatale = e.message; }
    finally { await browser.close().catch(() => {}); }
    const pfad = join(dirJ, `chap3-reprise-droits-seule-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
    console.log("ECRIT:", pfad);
    return;
  }
  try {
    resultat.partie1_droits = await partie1Droits(browser);
    resultat.partie2_rejeu = await partie2Rejeu(browser);

    // --- Verdict final : la persistance réussit-elle désormais ? ---
    const res = resultat.partie2_rejeu.resultats || {};
    const v = {};
    if (res.S013) v.S013 = persisteS013(res.S013.sortie);
    if (res.S017) v.S017 = persisteParToast(res.S017.sortie, "toast");
    if (res.S019) v.S019 = persisteParToast(res.S019.sortie, "toast") && res.S019.sortie && res.S019.sortie.bouton_visible !== false;
    if (res.S020) v.S020 = persisteParToast(res.S020.sortie, "toast_artikel");
    resultat.verdict_persistance = v;
    resultat.verdict_global = Object.values(v).length > 0 && Object.values(v).every(Boolean)
      ? "PERSISTANCE RETABLIE — découverte majeure, à écrire en GROS dans COORDINATION.md et dans etat/S1.json"
      : "PERSISTANCE TOUJOURS EN ÉCHEC — la cause n'est PAS (ou pas seulement) la surcharge de droits ; relevé réseau précis ci-joint pour O4";
  } catch (e) { resultat.erreur_fatale = e.message; }
  finally { await browser.close().catch(() => {}); }

  const pfad = join(dirJ, `chap3-reprise-droits-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log("VERDICT:", resultat.verdict_global);
}
main().catch((e) => { console.error("chap3-reprise-droits : ECHEC FATAL", e); process.exit(2); });
