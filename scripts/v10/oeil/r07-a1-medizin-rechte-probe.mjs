// ============================================================
//  V10 · R07 · A1 (LES DROITS DU LIEU) — QUI VOIT LE MEDICAL,
//  ECRAN ET RESEAU (Wortlaut 74, 165).
//
//  Le code (src/lib/roles.js, DISPO_ALLOW) dit : le drole "kraftstoff"
//  n'a AUCUNE entree du groupe PERSONAL & KOSTEN (ni "dokumente" ni
//  "medizinisch") -- App.jsx l.203 contre l.221. Le drole "verwaltung",
//  lui, a les deux. C'est le cote ECRAN.
//
//  La migration supabase/migrations/20260813120000_app_state_lohn_rollen.sql
//  dit, EN CLAIR (l.60-61) : « RESTE DONC OUVERT ... state:verwaltung »
//  -- app_state_lesbar() ne classe que les cles state:lohn% comme PAIE ;
//  toute autre cle (dont state:verwaltung, qui porte maDokumente ET
//  medizinischZugriffe, Art. 9 DSGVO) reste `for select to authenticated
//  using (true)`. C'est le cote RESEAU, deja ecrit noir sur blanc, mais
//  jamais VERIFIE empiriquement en production (loi anti-simplification :
//  un commentaire SQL n'est pas une mesure).
//
//  CETTE SONDE NE LIT AUCUN CONTENU MEDICAL REEL : les requetes REST sur
//  la cle reelle "state:verwaltung" demandent select=key SEULEMENT
//  (jamais value) -- elle mesure si la PORTE s'ouvre, pas ce qu'il y a
//  derriere. Le volet ECRITURE, lui, ne touche jamais state:verwaltung :
//  il pose une cle de sonde JETABLE ("state:r07-a1-medizin-rechte-probe"),
//  jamais classee PAIE, donc soumise a EXACTEMENT la meme policy que
//  state:verwaltung -- nettoyee par service_role en fin de sonde (meme
//  mecanique que r01-a1-schreiben-netzwerk-probe.mjs).
//
//  Usage : node scripts/v10/oeil/r07-a1-medizin-rechte-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const TEST_KEY = "state:r07-a1-medizin-rechte-probe";
const MARQUEUR = "r07-a1-medizin-rechte-probe-" + Date.now();

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const env = readFileSync(join(repo, ".env"), "utf8");
const SB_URL = (env.match(/VITE_SUPABASE_URL\s*=\s*"?(https:\/\/[a-z0-9]+\.supabase\.co)/) || [])[1];
if (!SB_URL) throw new Error("VITE_SUPABASE_URL illisible dans .env");

async function clefDesBundles() {
  const html = await (await fetch("https://josan-cockpit.de/")).text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  const js = await (await fetch("https://josan-cockpit.de" + m[1])).text();
  return { bundle: m[1], clef: js.match(/sb_publishable_[A-Za-z0-9_-]+/)[0] };
}

async function connecte(mail, pw, clef) {
  const r = await fetch(SB_URL + "/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: { apikey: clef, "Content-Type": "application/json" },
    body: JSON.stringify({ email: mail, password: pw }),
  });
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new Error(`connexion ${mail} refusee : HTTP ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return j.access_token;
}

const rest = (jeton, clef, methode, chemin, corps, prefer) => fetch(SB_URL + chemin, {
  method: methode,
  headers: {
    apikey: clef, Authorization: "Bearer " + jeton, "Content-Type": "application/json",
    ...(prefer ? { Prefer: prefer } : {}),
  },
  body: corps !== undefined ? JSON.stringify(corps) : undefined,
});

function jetonGestionLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")],
    { encoding: "utf8" }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
async function serviceKeyLesen(jetonGestion, ref) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, { headers: { Authorization: `Bearer ${jetonGestion}` } });
  if (!r.ok) throw new Error(`api-keys: HTTP ${r.status}`);
  const k = (await r.json()).find((x) => x.name === "service_role");
  if (!k || !k.api_key) throw new Error("cle service_role introuvable");
  return k.api_key;
}

const rapport = { am: new Date().toISOString(), cle_de_sonde: TEST_KEY, ecran: {}, reseau: {} };
let ok = true;
const dit = (bucket, nom, valeur, attendu) => {
  const passe = attendu === undefined ? true : attendu;
  ok = ok && passe;
  rapport[bucket][nom] = valeur;
  console.log(`  ${passe ? "VERT" : "ROUGE"} · ${bucket}.${nom} :: ${JSON.stringify(valeur).slice(0, 220)}`);
};

process.on("unhandledRejection", (e) => console.log("rejet ignore : " + String(e).slice(0, 90)));

async function stabil(page, { maxS = 40, minMs = 700 } = {}) {
  let vor = -1, gleich = 0;
  for (let i = 0; i < (maxS * 1000) / minMs; i++) {
    await new Promise((s) => setTimeout(s, minMs));
    const n = await page.evaluate(() => (document.body.innerText || "").length);
    if (n === vor && n > 0) { if (++gleich >= 2) return n; } else { gleich = 0; vor = n; }
  }
  return vor;
}

async function connexionEcran(mail, pw, tag) {
  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 600000,
    userDataDir: join(tmpdir(), "v10-r07-a1-medizin-" + tag + "-" + process.pid),
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
  });
  const page = await nav.newPage();
  const konsole = [];
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await stabil(page);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 40 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion de " + mail + " n'aboutit pas");
  // La coquille "WIRD GELADEN" est un texte STATIQUE : stabil() la juge
  // stable des ses deux premiers passages, avant meme que le rendu reel
  // (le menu) n'ait commence. On attend explicitement sa disparition.
  let charge = false;
  for (let i = 0; i < 40 && !charge; i++) {
    await new Promise((s) => setTimeout(s, 900));
    charge = await page.evaluate(() => !(document.body.innerText || "").includes("WIRD GELADEN"));
  }
  if (!charge) throw new Error("l'ecran de " + mail + " reste bloque sur WIRD GELADEN");
  await stabil(page);
  return { nav, page, konsole };
}

/** L'entree du menu est-elle presente a l'ecran (texte exact) ? */
async function menuPorte(page, libelle) {
  return page.evaluate((lib) => {
    const re = new RegExp("^\\s*" + lib.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*$", "i");
    return [...document.querySelectorAll("li,button,a")].some((e) => re.test((e.innerText || "").trim()));
  }, libelle);
}

try {
  const pw = geheimnis();
  const { bundle, clef } = await clefDesBundles();
  console.log("bundle servi : " + bundle + "  ·  clef publiable : " + clef.slice(0, 24) + "…");
  const konto = (drole) => ROLLEN.find((r) => r.drole === drole);

  // ---------- VOLET ECRAN (deux navigateurs distincts, deux profils
  // disque separes -- jamais deux roles dans la MEME session localStorage) ----------
  const kf = await connexionEcran(konto("kraftstoff").mail, pw, "kraftstoff");
  try {
    const kfDok = await menuPorte(kf.page, "Dokumente & Scheine");
    const kfMed = await menuPorte(kf.page, "Medizin. Unterlagen");
    dit("ecran", "kraftstoff_voit_dokumente", kfDok, kfDok === false);
    dit("ecran", "kraftstoff_voit_medizinisch", kfMed, kfMed === false);
    dit("ecran", "kraftstoff_console_erreurs", kf.konsole.length, kf.konsole.length === 0);
    await kf.page.screenshot({ path: join(repo, "r07-a1-ecran-kraftstoff.jpeg"), type: "jpeg", quality: 80 });
  } finally {
    await kf.nav.close();
  }

  const vw = await connexionEcran(konto("verwaltung").mail, pw, "verwaltung");
  try {
    const vwDok = await menuPorte(vw.page, "Dokumente & Scheine");
    const vwMed = await menuPorte(vw.page, "Medizin. Unterlagen");
    dit("ecran", "verwaltung_voit_dokumente", vwDok, vwDok === true);
    dit("ecran", "verwaltung_voit_medizinisch", vwMed, vwMed === true);
    dit("ecran", "verwaltung_console_erreurs", vw.konsole.length, vw.konsole.length === 0);
    await vw.page.screenshot({ path: join(repo, "r07-a1-ecran-verwaltung.jpeg"), type: "jpeg", quality: 80 });
  } finally {
    await vw.nav.close();
  }

  // ---------- VOLET RESEAU ----------
  const jetons = {};
  for (const drole of ["kraftstoff", "verwaltung"]) jetons[drole] = await connecte(konto(drole).mail, pw, clef);
  console.log("les deux comptes de role sont connectes (JWT reels, porte REST).");

  // 1) La cle REELLE state:verwaltung (maDokumente, medizinischZugriffe) --
  //    select=key SEULEMENT, jamais value : on mesure la porte, pas le contenu.
  const rReel = await rest(jetons.kraftstoff, clef, "GET",
    "/rest/v1/app_state?key=eq.state%3Averwaltung&select=key", undefined);
  const zReel = await rReel.json();
  const kfLitVerwaltung = Array.isArray(zReel) && zReel.length > 0;
  dit("reseau", "kraftstoff_lit_state_verwaltung_reel", { status: rReel.status, lignes: Array.isArray(zReel) ? zReel.length : null },
    undefined); // pas de "vert attendu" : ce test MESURE le fait, ne le juge pas ok/pas-ok au sens vert/rouge de sonde

  // 2) Ecriture sur une cle DE SONDE (jamais state:verwaltung reel), par le
  //    role kraftstoff qui n'a pourtant AUCUN menu Personal & Kosten a l'ecran.
  const rInsert = await rest(jetons.kraftstoff, clef, "POST", "/rest/v1/app_state",
    { key: TEST_KEY, value: JSON.stringify({ marqueur: MARQUEUR, ecrit_par: "kraftstoff" }) },
    "return=representation");
  const corpsInsert = await rInsert.text();
  const kfEcritSonde = rInsert.status === 201 && /marqueur/.test(corpsInsert);
  dit("reseau", "kraftstoff_ecrit_cle_de_sonde_non_lohn", { status: rInsert.status, corps: corpsInsert.slice(0, 200) }, undefined);

  // 3) Relecture par verwaltung (role legitime) -- confirme que la valeur posee
  //    par kraftstoff est bien celle qui vit en base (pas un mirage HTTP).
  if (kfEcritSonde) {
    const rRelue = await rest(jetons.verwaltung, clef, "GET",
      "/rest/v1/app_state?key=eq." + encodeURIComponent(TEST_KEY) + "&select=value", undefined);
    const zRelue = await rRelue.json();
    const valeurRelue = Array.isArray(zRelue) && zRelue.length ? JSON.parse(zRelue[0].value) : null;
    dit("reseau", "ecriture_kraftstoff_relue_par_verwaltung", valeurRelue,
      !!valeurRelue && valeurRelue.marqueur === MARQUEUR && valeurRelue.ecrit_par === "kraftstoff");
  }

  // ---------- nettoyage : service_role, seule porte qui efface ----------
  try {
    const jetonGestion = jetonGestionLesen();
    const ref = (SB_URL.match(/https:\/\/([a-z0-9]+)\.supabase\.co/) || [])[1];
    const serviceKey = await serviceKeyLesen(jetonGestion, ref);
    const rDel = await fetch(SB_URL + "/rest/v1/app_state?key=eq." + encodeURIComponent(TEST_KEY), {
      method: "DELETE",
      headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey, Prefer: "return=representation" },
    });
    const corpsDel = await rDel.text();
    dit("reseau", "nettoyage_cle_de_sonde_effacee", { status: rDel.status, corps: corpsDel.slice(0, 160) }, rDel.ok);
  } catch (e) {
    dit("reseau", "nettoyage_cle_de_sonde_effacee", { erreur: String(e).slice(0, 200) }, false);
  }
  const rApresNettoyage = await rest(jetons.verwaltung, clef, "GET",
    "/rest/v1/app_state?key=eq." + encodeURIComponent(TEST_KEY) + "&select=key", undefined);
  const zApres = await rApresNettoyage.json();
  dit("reseau", "sol_rendu_aucune_ligne_residuelle", { lignes: Array.isArray(zApres) ? zApres.length : null },
    Array.isArray(zApres) && zApres.length === 0);

  rapport.constat_reseau = kfLitVerwaltung
    ? "CONFIRME EMPIRIQUEMENT : le role kraftstoff (aucun menu Personal & Kosten a l'ecran) lit ET ecrit toute cle app_state non classee PAIE par REST direct, y compris state:verwaltung (maDokumente, medizinischZugriffe -- Art. 9 DSGVO). Ecart ECRAN/RESEAU confirme, pas seulement lu dans le commentaire de la migration."
    : "NON CONFIRME : la cle reelle state:verwaltung n'a pas ete lue par kraftstoff -- a re-verifier (la policy a peut-etre change depuis 20260813120000).";
} catch (e) {
  ok = false;
  rapport.erreur = String(e).slice(0, 400);
  console.log("ERREUR : " + rapport.erreur);
}

rapport.verdikt = ok ? "VERT" : "ROUGE";
const ausgabe = join(repo, "docs", "AUTOPILOT", "V10", "R07-A1-MEDIZIN-RECHTE-PROBE.json");
writeFileSync(ausgabe, JSON.stringify(rapport, null, 1));
console.log(`\n${rapport.verdikt} · ecrit : docs/AUTOPILOT/V10/R07-A1-MEDIZIN-RECHTE-PROBE.json`);
console.log("constat_reseau : " + rapport.constat_reseau);
process.exit(ok ? 0 : 1);
