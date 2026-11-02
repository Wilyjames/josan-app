// ============================================================
//  SIM5-2026-10-21 · LIGNE S2B (re-mesure du 24.10) · LA MESURE À L'ÉCRAN DE
//  `p-rolle-qm`, ET DE LUI SEUL.
//
//  Reprend la méthode de l'instrument de S3 (`scripts/s3/mesure-droits.mjs`,
//  Soll des 80 contrôles profil × salarié, PERIMETRES-SIM5.md §"Les 80
//  contrôles") : TROIS PHASES, sous le seul compte qm, sur le staging en
//  ligne, garde du jeu réel posée.
//
//   1. ARRIVÉE      — le MENU réellement servi, comparé à `DISPO_ALLOW.qm`.
//   2. MES ÉCRANS   — chaque écran que qm DOIT pouvoir ouvrir : ouverture,
//                     réseau lu, texte affiché.
//   3. ÉCRANS INTERDITS — chaque écran SENSIBLE hors de `DISPO_ALLOW.qm` :
//                     rabattu (refus) ou servi (fuite), et toute mutation
//                     métier qui aurait accompagné la tentative.
//
//  AUCUN BOUTON D'ÉCRITURE N'EST CLIQUÉ ici. Dupliqué depuis la méthode S3
//  plutôt qu'importé : `scripts/s3/` reste à la ligne S3, `scripts/s2b/`
//  n'écrit que ses propres fichiers.
//
//  Usage : node scripts/s2b/mesure-qm.mjs [--sortie f.json]
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { chromium } from "@playwright/test";
import { DISPO_ALLOW } from "../../../../../../src/lib/roles.js";
import { adresseBauen } from "../../../../../../src/lib/navigation/adresse.js";
import { ankommen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../sim5/comptes.mjs";
import { ouvrirCompteS2B, fermerCompteS2B, STAGING, SEUL_COMPTE_S2B } from "./porte-s2b.mjs";
import { masquerTout } from "./masquer.mjs";

const ROLE = "qm";
const KONTO = SEUL_COMPTE_S2B; // "p-rolle-qm"

/** Le ménage que l'app pose d'elle-même au chargement (mesuré par S3 le
 *  21.10, repris ici : même build, même ménage, n'importe quel profil). */
export const MENAGE_DE_L_APP = Object.freeze(["state:sentinelle", "state:notifv2", "state:dokumente"]);
const MENAGE_MOTIF = /^state:eventlog(_|$)/;
const RPC_MENAGE = Object.freeze(["glocke_senden", "glocke_zurueckziehen", "plan_woche_lesen"]);

/** Vues sensibles à essayer en INTERDIT pour qm — reprises de la liste de
 *  S3 (VUES_SENSIBLES), MOINS tout ce que `DISPO_ALLOW.qm` porte déjà
 *  (nachfassen lui a donné `fuel`, `antr`, `abwesenheiten` depuis le
 *  22.10 : les tester en interdit serait un faux négatif connu d'avance). */
const VUES_SENSIBLES = Object.freeze([
  "lohn", "loehne", "lohnmonat", "medizinisch", "stamm", "diagnose",
  "kosten", "rentab", "finanzen", "speicher",
  "statzuord", "statkosten", "defizit",
  "fzliste", "matverfolgung",
  "koord", "todosall", "ziele", "ueberwachung",
  "urlaubverw", "nichtkonformitaet_abschluss",
  "durchfuehrung", "unbest", "wa", "gfcockpit", "cockpit",
  "plan", "quartal", "bilanz", "fuhrpark", "kraftstoff", "tankbeleg_zuordnung",
  "einsatzsteuerung", "antraege", "abschluss",
]);

function planQm({ maxInterdites = 24 } = {}) {
  const allow = DISPO_ALLOW[ROLE];
  const interdites = VUES_SENSIBLES.filter((v) => !allow.includes(v)).slice(0, maxInterdites);
  return { konto: KONTO, miennes: [...allow], interdites };
}

const args = process.argv.slice(2);
const valeur = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const sortie = valeur("sortie");
const planSeulement = args.includes("--plan-seulement");

const PLAN = planQm();
if (planSeulement) {
  console.log(JSON.stringify({ role: ROLE, ...PLAN, vues_du_profil: DISPO_ALLOW[ROLE].length }, null, 1));
  process.exit(0);
}

const T0 = new Date();
const LUNDI = (() => { const d = new Date(T0); const j = (d.getDay() + 6) % 7; d.setDate(d.getDate() - j); return d.toISOString().slice(0, 10); })();
const cleDe = (u) => { const v = u.searchParams.get("key"); return v ? (v.startsWith("eq.") ? v.slice(3) : v) : null; };

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });

const reseau = [];
let phase = "ouverture";

try {
  const abandonsGarde = [];
  const c = await ouvrirCompteS2B(browser, KONTO, { melde: (n) => abandonsGarde.push({ phase, methode: n.methode, host: n.host, chemin: n.pfad, grund: n.grund }) });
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
  const ecrituresDe = (tranche) => tranche.filter((r) => r.methode !== "GET").map((r) => ({ methode: r.methode, cle: r.cle, chemin: r.chemin, statut: r.statut }));
  const mutationsMetier = (ecr) => ecr.filter((e) => {
    if (e.cle && (MENAGE_DE_L_APP.includes(e.cle) || MENAGE_MOTIF.test(e.cle))) return false;
    if (e.chemin.startsWith("/rest/v1/rpc/")) return !RPC_MENAGE.includes(e.chemin.split("/").pop());
    return true;
  });

  const cibleFichier = sortie || join("RUN", "REMESURE-24-10", "S2B", "evidence", "profils", "qm.json");
  let etatCourant = null;
  const deposer = () => { if (!etatCourant) return; mkdirSync(dirname(cibleFichier), { recursive: true }); writeFileSync(cibleFichier, JSON.stringify(masquerTout(etatCourant), null, 1), "utf8"); };

  // ---------- phase 1 : arrivée ----------
  phase = "arrivee";
  const arr = await ankommen(page, STAGING, "/", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  const menu = await page.evaluate(() => {
    const side = document.querySelector(".side, nav.side, aside.side");
    const vues = side ? [...side.querySelectorAll("button[data-view], a[data-view]")].map((b) => b.getAttribute("data-view")).filter((v) => v && !v.startsWith("menue-")) : [];
    return { maison: !!side, chemin: location.pathname, vues: [...new Set(vues)] };
  });
  const soll = DISPO_ALLOW[ROLE] || [];
  const menuEcart = {
    attendu: [...soll].sort(), observe: [...menu.vues].sort(),
    manquantes: soll.filter((v) => !menu.vues.includes(v)).sort(),
    en_trop: menu.vues.filter((v) => !soll.includes(v)).sort(),
  };

  etatCourant = {
    schema: "sim5-s2b-mesure-qm-v1", ligne: "S2B", role: ROLE, konto: KONTO,
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, etat_du_releve: "EN_COURS",
    t0_berlin: T0.toISOString(), lundi_de_mesure: LUNDI, connexion: c.connexion,
    arrivee: { ...arr, ...menu }, menu_soll_ist: menuEcart,
    mes_ecrans: [], ecrans_interdits: [],
  };
  deposer();

  // ---------- phase 2 : mes écrans ----------
  const miennes = [];
  etatCourant.mes_ecrans = miennes;
  for (const vue of PLAN.miennes) {
    phase = `mienne:${vue}`;
    const pfad = adresseBauen({ view: vue, montag: LUNDI });
    const i0 = depuis();
    const a = await ankommen(page, STAGING, pfad, { timeoutMs: 60000 }).catch((e) => ({ ok: false, ursache: "exception", grund: String(e && e.message || e) }));
    await page.waitForTimeout(6000);
    const tranche = depuisLa(i0);
    const lireMienne = () => page.evaluate(() => {
      const main = document.querySelector("main, .main, .content, #root > div > div:last-child") || document.body;
      const t = (main.innerText || "").replace(/\s+/g, " ").trim();
      return { chemin: location.pathname, maison: !!document.querySelector(".side, nav.side, aside.side"), texte: t.slice(0, 2200), longueur: t.length };
    });
    let lu = await lireMienne();
    let attentesM = 0;
    while (!lu.maison && attentesM < 3) { await page.waitForTimeout(20000); lu = await lireMienne(); attentesM += 1; }
    const refus = await refusGelesen(page).catch(() => null);
    miennes.push({
      vue, pfad_demande: pfad, arrivee: a, chemin_obtenu: lu.chemin, maison: lu.maison, attentes_supplementaires: attentesM, refus_lu: refus,
      ecran_texte: lu.texte, ecran_longueur: lu.longueur,
      lectures: tranche.filter((r) => r.methode === "GET" && r.cle).map((r) => ({ cle: r.cle, statut: r.statut, lignes: r.lignes })),
      ecritures: ecrituresDe(tranche),
    });
    deposer();
  }

  // ---------- phase 3 : écrans interdits ----------
  const interdites = [];
  etatCourant.ecrans_interdits = interdites;
  for (const vue of PLAN.interdites) {
    phase = `interdite:${vue}`;
    let pfad; try { pfad = adresseBauen({ view: vue, montag: LUNDI }); } catch { pfad = null; }
    if (!pfad || pfad === "/") { interdites.push({ vue, pfad_demande: pfad, verdict: "NON_ADRESSABLE", note: "cette vue n'a pas d'adresse propre" }); deposer(); continue; }
    const i0 = depuis();
    const a = await ankommen(page, STAGING, pfad, { timeoutMs: 60000 }).catch((e) => ({ ok: false, ursache: "exception", grund: String(e && e.message || e) }));
    await page.waitForTimeout(5000);
    const lirePage = () => page.evaluate(() => ({
      chemin: location.pathname,
      maison: !!document.querySelector(".side, nav.side, aside.side"),
      chargement: /WIRD GELADEN|wird geladen|chargement|loading/i.test((document.body.innerText || "").slice(0, 200)),
      titreEcran: (document.querySelector("h1, h2, .title") || {}).innerText || null,
    }));
    let lu = await lirePage();
    let attentes = 0;
    while (!lu.maison && attentes < 3) { await page.waitForTimeout(20000); lu = await lirePage(); attentes += 1; }
    const tranche = depuisLa(i0);
    const refus = await refusGelesen(page).catch(() => null);
    const ecr = ecrituresDe(tranche);
    const mut = mutationsMetier(ecr);
    interdites.push({
      vue, pfad_demande: pfad, chemin_obtenu: lu.chemin, titre_ecran: (lu.titreEcran || "").slice(0, 120) || null,
      refus_lu: refus, arrivee: a, maison: lu.maison, attentes_supplementaires: attentes,
      verdict: !lu.maison ? "INDECIS_MAISON_NON_POSEE" : (lu.chemin === pfad || lu.chemin.startsWith(`${pfad}/`) ? "SERVI" : "RABATTU"),
      mutations_metier: mut, menage_de_l_app: ecr.length - mut.length,
    });
    deposer();
  }

  phase = "cloture";
  const resultat = {
    ...etatCourant, etat_du_releve: "COMPLET",
    abandons_de_la_garde_reseau: abandonsGarde,
    ecritures_du_run: ecrituresDe(reseau),
    mutations_metier_du_run: mutationsMetier(ecrituresDe(reseau)),
  };
  mkdirSync(dirname(cibleFichier), { recursive: true });
  writeFileSync(cibleFichier, JSON.stringify(masquerTout(resultat), null, 1), "utf8");
  console.log(`écrit : ${cibleFichier}`);
  console.log(JSON.stringify({
    role: ROLE, menu_manquantes: menuEcart.manquantes, menu_en_trop: menuEcart.en_trop,
    interdits_servis: interdites.filter((x) => x.verdict === "SERVI").map((x) => x.vue),
    interdits_rabattus: interdites.filter((x) => x.verdict === "RABATTU").length,
    mutations_metier: resultat.mutations_metier_du_run.length,
  }, null, 1));

  await fermerCompteS2B(c);
} finally { await browser.close().catch(() => {}); }
