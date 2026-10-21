// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 (droits) · LA MESURE À L'ÉCRAN D'UN PROFIL.
//
//  Trois phases, sous UN SEUL des trois comptes de S3, sur le staging en
//  ligne, avec la garde du jeu réel posée :
//
//   1. ARRIVÉE   — la maison se pose, le MENU réellement servi est relevé et
//                  comparé à `DISPO_ALLOW[<profil>]` (`src/lib/roles.js`).
//   2. MES ÉCRANS — chaque écran que le profil DOIT pouvoir ouvrir : on
//                  l'ouvre, on relève ce que le réseau a lu pour lui (clé par
//                  clé : lue, ou zéro ligne) et ce que l'écran AFFICHE. C'est
//                  ici que se surveille le piège du zéro muet (§ 1.2 de
//                  DROITS-ATTENDUS : un coût du travail à 0 € qui cacherait un
//                  refus de lire).
//   3. ÉCRANS INTERDITS — chaque écran que le profil NE DOIT PAS ouvrir : on
//                  demande l'adresse, et on relève si l'app RABAT sur un autre
//                  écran (refus) ou si elle la sert (fuite). Pour chacun, on
//                  note AUSSI toute écriture réseau survenue pendant la
//                  tentative : « refusé » ne vaut que « refusé SANS mutation ».
//
//  AUCUN BOUTON D'ÉCRITURE N'EST CLIQUÉ. Les seules écritures visibles sont
//  celles que l'app pose d'elle-même (ménage : `state:sentinelle`,
//  `state:notifv2`, `state:eventlog`, `state:eventlog_stand`,
//  `state:dokumente`, RPC `glocke_*`) : elles sont relevées telles quelles et
//  signalées à part, jamais confondues avec une mutation métier.
//
//  Usage : node scripts/s3/mesure-droits.mjs <role> [--sortie f.json]
//          role ∈ projektmanager | statistiker | kraftstoff
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { chromium } from "@playwright/test";
import { DISPO_ALLOW } from "../../../../../../src/lib/roles.js";
import { adresseBauen } from "../../../../../../src/lib/navigation/adresse.js";
import { ankommen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../sim5/comptes.mjs";
import { ouvrirCompteS3, fermerCompteS3, STAGING } from "./porte-s3.mjs";

/** Le ménage que l'app pose d'elle-même au chargement — mesuré le 21.10 sur
 *  les trois comptes de S3, identique partout. Tout ce qui n'est PAS là est
 *  une écriture à nommer. */
export const MENAGE_DE_L_APP = Object.freeze([
  "state:sentinelle", "state:notifv2", "state:eventlog", "state:eventlog_stand", "state:dokumente",
]);
const RPC_MENAGE = Object.freeze(["glocke_senden", "glocke_zurueckziehen", "plan_woche_lesen"]);

/** Les écrans de chaque profil : ceux qu'il DOIT ouvrir, ceux qu'il NE DOIT
 *  PAS. Source : DROITS-ATTENDUS.md § 3, lui-même lu dans `roles.js`. */
export const PLAN = Object.freeze({
  projektmanager: {
    konto: "p-rolle-projektmanager",
    miennes: ["projekte", "rentab", "monat", "bilanz", "datencenter", "dokumentation", "plan"],
    interdites: ["lohn", "loehne", "lohnauto", "lohnmonat", "stamm", "diagnose", "entscheidungen",
      "medizinisch", "kosten", "statzuord", "statkosten", "defizit", "finanzen", "fuel", "fzliste",
      "material", "ln", "berichte", "auditmappe", "speicher", "verlauf"],
  },
  statistiker: {
    konto: "p-rolle-statistiker",
    miennes: ["rentab", "statzuord", "statkosten", "defizit", "finanzen", "projekte", "monat", "bilanz"],
    interdites: ["lohn", "loehne", "lohnauto", "lohnmonat", "stamm", "diagnose", "entscheidungen",
      "medizinisch", "kosten", "fuel", "fzliste", "material", "ln", "berichte", "auditmappe",
      "speicher", "verlauf"],
  },
  kraftstoff: {
    konto: "p-rolle-kraftstoff",
    miennes: ["fuel", "fzliste", "fzkosten", "bilanz", "monat", "datencenter", "dokumentation"],
    interdites: ["lohn", "loehne", "lohnauto", "lohnmonat", "stamm", "diagnose", "entscheidungen",
      "medizinisch", "kosten", "rentab", "finanzen", "statzuord", "material", "ln", "berichte",
      "auditmappe", "speicher", "verlauf", "projekte"],
  },
});

const args = process.argv.slice(2);
const role = args.find((a) => !a.startsWith("--")) || "";
const sortie = (() => { const i = args.indexOf("--sortie"); return i >= 0 ? args[i + 1] : null; })();
if (!PLAN[role]) { console.error(`REFUS : rôle « ${role} » hors de la ligne S3 (${Object.keys(PLAN).join(", ")}).`); process.exit(2); }

const T0 = new Date();
const LUNDI = (() => { const d = new Date(T0); const j = (d.getDay() + 6) % 7; d.setDate(d.getDate() - j); return d.toISOString().slice(0, 10); })();
const cleDe = (u) => { const v = u.searchParams.get("key"); return v ? (v.startsWith("eq.") ? v.slice(3) : v) : null; };

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });

/** Journal réseau du run entier ; chaque phase retient son propre intervalle. */
const reseau = [];
let phase = "ouverture";

try {
  const c = await ouvrirCompteS3(browser, PLAN[role].konto);
  const { page, context } = c;

  context.on("response", async (res) => {
    let u; try { u = new URL(res.url()); } catch { return; }
    if (!/\.supabase\.co$/.test(u.hostname)) return;
    const m = res.request().method();
    const p = u.pathname;
    if (!p.startsWith("/rest/v1/")) return;
    const cle = cleDe(u);
    let lignes = null;
    if (m === "GET") { const b = await res.json().catch(() => null); lignes = Array.isArray(b) ? b.length : (b == null ? -1 : 1); }
    reseau.push({ phase, methode: m, chemin: p, cle, statut: res.status(), lignes, t: Date.now() });
  });

  const depuis = () => reseau.length;
  const depuisLa = (i) => reseau.slice(i);
  const ecrituresDe = (tranche) => tranche.filter((r) => r.methode !== "GET")
    .map((r) => ({ methode: r.methode, cle: r.cle, chemin: r.chemin, statut: r.statut }));
  const mutationsMetier = (ecr) => ecr.filter((e) => {
    if (e.cle && MENAGE_DE_L_APP.includes(e.cle)) return false;
    if (e.chemin.startsWith("/rest/v1/rpc/")) return !RPC_MENAGE.includes(e.chemin.split("/").pop());
    return true;
  });

  // Dépôt INCRÉMENTAL : un run long qui serait coupé (timeout, RAM) ne doit
  // pas perdre ce qu'il a déjà vu. On réécrit le fichier après chaque écran.
  const cibleFichier = sortie || join("evidence", "S3-profils", `${role}.json`);
  let etatCourant = null;
  const deposer = () => {
    if (!etatCourant) return;
    mkdirSync(dirname(cibleFichier), { recursive: true });
    writeFileSync(cibleFichier, JSON.stringify(etatCourant, null, 1), "utf8");
  };

  // ---------- phase 1 : arrivée ----------
  phase = "arrivee";
  const arr = await ankommen(page, STAGING, "/", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  const menu = await page.evaluate(() => {
    const side = document.querySelector(".side, nav.side, aside.side");
    const vues = side ? [...side.querySelectorAll("button[data-view], a[data-view]")].map((b) => b.getAttribute("data-view")).filter((v) => v && !v.startsWith("menue-")) : [];
    return { maison: !!side, chemin: location.pathname, vues: [...new Set(vues)] };
  });
  const soll = DISPO_ALLOW[role] || [];
  const menuEcart = {
    attendu: [...soll].sort(), observe: [...menu.vues].sort(),
    manquantes: soll.filter((v) => !menu.vues.includes(v)).sort(),
    en_trop: menu.vues.filter((v) => !soll.includes(v)).sort(),
  };

  etatCourant = {
    schema: "sim5-s3-mesure-droits-v1", ligne: "S3", role, konto: PLAN[role].konto,
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, etat_du_releve: "EN_COURS",
    t0_berlin: T0.toISOString(), lundi_de_mesure: LUNDI, connexion: c.connexion,
    arrivee: { ...arr, ...menu }, menu_soll_ist: menuEcart,
    mes_ecrans: [], ecrans_interdits: [],
  };
  deposer();

  // ---------- phase 2 : mes écrans ----------
  const miennes = [];
  etatCourant.mes_ecrans = miennes;
  for (const vue of PLAN[role].miennes) {
    phase = `mienne:${vue}`;
    const pfad = adresseBauen({ view: vue, montag: LUNDI });
    const i0 = depuis();
    const a = await ankommen(page, STAGING, pfad, { timeoutMs: 60000 }).catch((e) => ({ ok: false, ursache: "exception", grund: String(e && e.message || e) }));
    await page.waitForTimeout(6000);
    const tranche = depuisLa(i0);
    const lu = await page.evaluate(() => {
      const main = document.querySelector("main, .main, .content, #root > div > div:last-child") || document.body;
      const t = (main.innerText || "").replace(/\s+/g, " ").trim();
      return { chemin: location.pathname, texte: t.slice(0, 2200), longueur: t.length };
    });
    const refus = await refusGelesen(page).catch(() => null);
    miennes.push({
      vue, pfad_demande: pfad, arrivee: a, chemin_obtenu: lu.chemin, refus_lu: refus,
      ecran_texte: lu.texte, ecran_longueur: lu.longueur,
      lectures: tranche.filter((r) => r.methode === "GET" && r.cle).map((r) => ({ cle: r.cle, statut: r.statut, lignes: r.lignes })),
      ecritures: ecrituresDe(tranche),
    });
    deposer();
  }

  // ---------- phase 3 : écrans interdits ----------
  const interdites = [];
  etatCourant.ecrans_interdits = interdites;
  for (const vue of PLAN[role].interdites) {
    phase = `interdite:${vue}`;
    let pfad; try { pfad = adresseBauen({ view: vue, montag: LUNDI }); } catch { pfad = null; }
    if (!pfad || pfad === "/") { interdites.push({ vue, pfad_demande: pfad, verdict: "NON_ADRESSABLE", note: "cette vue n'a pas d'adresse propre : elle ne peut pas être demandée par l'URL" }); deposer(); continue; }
    const i0 = depuis();
    const a = await ankommen(page, STAGING, pfad, { timeoutMs: 45000 }).catch((e) => ({ ok: false, ursache: "exception", grund: String(e && e.message || e) }));
    await page.waitForTimeout(4000);
    const tranche = depuisLa(i0);
    const lu = await page.evaluate(() => ({ chemin: location.pathname, titreEcran: (document.querySelector("h1, h2, .title") || {}).innerText || null }));
    const refus = await refusGelesen(page).catch(() => null);
    const ecr = ecrituresDe(tranche);
    const mut = mutationsMetier(ecr);
    interdites.push({
      vue, pfad_demande: pfad, chemin_obtenu: lu.chemin, titre_ecran: (lu.titreEcran || "").slice(0, 120) || null,
      refus_lu: refus, arrivee: a,
      verdict: lu.chemin === pfad || lu.chemin.startsWith(`${pfad}/`) ? "SERVI" : "RABATTU",
      mutations_metier: mut, menage_de_l_app: ecr.length - mut.length,
      lectures_sensibles: tranche.filter((r) => r.methode === "GET" && r.cle && /lohn|personal|stammdaten|finanz/.test(r.cle)).map((r) => ({ cle: r.cle, statut: r.statut, lignes: r.lignes })),
    });
    deposer();
  }

  phase = "cloture";
  const toutesLectures = new Map();
  for (const r of reseau) if (r.methode === "GET" && r.cle) toutesLectures.set(r.cle, { statut: r.statut, lignes: r.lignes });

  const resultat = {
    schema: "sim5-s3-mesure-droits-v1", ligne: "S3", role, konto: PLAN[role].konto,
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, etat_du_releve: "COMPLET",
    t0_berlin: T0.toISOString(), lundi_de_mesure: LUNDI,
    connexion: c.connexion,
    arrivee: { ...arr, ...menu },
    menu_soll_ist: menuEcart,
    mes_ecrans: miennes,
    ecrans_interdits: interdites,
    app_state_toutes_lectures: Object.fromEntries([...toutesLectures.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
    ecritures_du_run: ecrituresDe(reseau),
    mutations_metier_du_run: mutationsMetier(ecrituresDe(reseau)),
  };

  mkdirSync(dirname(cibleFichier), { recursive: true });
  writeFileSync(cibleFichier, JSON.stringify(resultat, null, 1), "utf8");
  console.log(`écrit : ${cibleFichier}`);
  console.log(JSON.stringify({
    role, menu_manquantes: menuEcart.manquantes, menu_en_trop: menuEcart.en_trop,
    interdits_servis: interdites.filter((x) => x.verdict === "SERVI").map((x) => x.vue),
    interdits_rabattus: interdites.filter((x) => x.verdict === "RABATTU").length,
    mutations_metier: resultat.mutations_metier_du_run.length,
  }, null, 1));

  await fermerCompteS3(c);
} finally { await browser.close().catch(() => {}); }
