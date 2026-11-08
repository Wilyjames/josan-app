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
//  toute autre cle reste `for select to authenticated using (true)`. C'est le
//  cote RESEAU, deja ecrit noir sur blanc, mais jamais VERIFIE empiriquement
//  en production (loi anti-simplification : un commentaire SQL n'est pas une
//  mesure).
//
//  ── 03.09.2026 · CE QUE CET EN-TETE DISAIT ET QUI EST FAUX DEPUIS LE 02.09 ──
//
//  Il ecrivait « state:verwaltung, qui porte maDokumente ET medizinischZugriffe,
//  Art. 9 DSGVO ». Ce n'est plus vrai : le n°403 (migration 20260902140000,
//  APPLIQUEE en production le 02.09 a 16:19) a SCINDE la Personalakte. Les
//  pieces et le journal des acces medicaux vivent desormais dans
//  `state:personalakte`, gardee par `personal.select` ; `state:verwaltung` ne
//  garde que le reste (types de documents, formations, postes de cout,
//  compteurs de conges) et son journal Art. 9 est VIDE — le banc
//  src/modules/verwaltung/__tests__/n403-die-personalakte-hat-ihre-eigene-tuer.test.js
//  l'epingle mot pour mot (« K-0166 : Art. 9 hors de la cle ouverte »).
//  Une sonde qui continue de designer `state:verwaltung` comme la porte du
//  medical mesure la porte d'hier : la vraie porte fermee est mesuree ICI
//  depuis ce matin, et `state:verwaltung` reste mesuree comme ce qu'elle est —
//  une cle ouverte en LECTURE a tout compte connecte.
//
//  ET L'ECRITURE A CHANGE DE COTE : la part restante du n°403 (migration
//  20260902180000) a donne a `state:verwaltung` son propre predicat
//  `app_state_schreibbar` → `verwaltung.write`, que kraftstoff n'a PAS. La
//  sonde le demande a la base par RPC (lecture pure : la fonction est
//  `stable`, elle ne mute rien), au lieu de tenter une ecriture reelle sur une
//  cle reelle — on ne prouve pas une serrure en poussant la porte d'un
//  territoire vivant.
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
//  ADAPTATION 03.09.2026 (nuit du 02 au 03 ; registre K-1452..K-1524,
//  dossier des regles K-1525 clos par K-1542). Quatre defauts de
//  l'INSTRUMENT, aucun dans l'app :
//   (1) LE SOL N'ETAIT PAS RENDU EN CAS DE CASSE. Le nettoyage de la cle
//     jetable vivait a la fin du grand try : une erreur a l'ecran ou a la
//     relecture laissait la cle en base. Il est passe dans un finally.
//   (2) DEUX LECTURES SANS FILET (bundle servi, clef publiable) plantaient
//     en « properties of null » ; chaque manque se nomme desormais.
//   (3) CHROME FUYAIT : si la connexion echouait, le navigateur lance
//     n'etait jamais ferme. Fermeture garantie + couloir efface.
//   (4) PROFIL CHROME (K-0997) : chemin ABSOLU sous ~/JosanV10/couloirs,
//     jamais tmpdir.
//  Les rejets non rattrapes ne sont plus seulement dits a la console :
//  ils partent au rapport.
//
//  A SAVOIR POUR LIRE LE VOLET ECRAN : les libelles du menu passent par
//  tt() et l'app parle six langues (i18n.js l.2098-2114). Cette sonde
//  compare l'ALLEMAND (« Dokumente & Scheine », « Medizin. Unterlagen ») :
//  elle est juste tant que le compte de role reste en allemand ; un compte
//  bascule en francais la rendrait rouge sans qu'aucun droit n'ait bouge.
//
//  Usage : node scripts/v10/oeil/r07-a1-medizin-rechte-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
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

// 03.09 : trois lectures sans filet (`m[1]`, `match(...)[0]`) plantaient en
// « cannot read properties of null » — un bundle renomme ou une page d'erreur
// rendait la cause illisible. Chaque manque se NOMME desormais.
async function clefDesBundles() {
  const rHtml = await fetch("https://josan-cockpit.de/");
  if (!rHtml.ok) throw new Error("josan-cockpit.de ne rend pas la page : HTTP " + rHtml.status);
  const html = await rHtml.text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  if (!m) throw new Error("aucun bundle /assets/index-*.js dans la page servie (page d'erreur ou build renomme ?)");
  const rJs = await fetch("https://josan-cockpit.de" + m[1]);
  if (!rJs.ok) throw new Error("bundle " + m[1] + " illisible : HTTP " + rJs.status);
  const js = await rJs.text();
  const clef = js.match(/sb_publishable_[A-Za-z0-9_-]+/);
  if (!clef) throw new Error("clef publiable sb_publishable_* absente du bundle " + m[1]);
  return { bundle: m[1], clef: clef[0] };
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

// 03.09 : un rejet non rattrape etait ecrit a la console et disparaissait
// avec elle. Il part maintenant AUSSI au rapport — un instrument ne ravale
// pas ce qu'il a vu (il ne fait toujours pas tomber la sonde : la mesure
// continue, mais elle porte la trace).
rapport.rejets_non_rattrapes = [];
process.on("unhandledRejection", (e) => {
  const t = String(e).slice(0, 200);
  rapport.rejets_non_rattrapes.push(t);
  console.log("rejet non rattrape (consigne) : " + t);
});

async function stabil(page, { maxS = 40, minMs = 700 } = {}) {
  let vor = -1, gleich = 0;
  for (let i = 0; i < (maxS * 1000) / minMs; i++) {
    await new Promise((s) => setTimeout(s, minMs));
    const n = await page.evaluate(() => (document.body.innerText || "").length);
    if (n === vor && n > 0) { if (++gleich >= 2) return n; } else { gleich = 0; vor = n; }
  }
  return vor;
}

// K-0997 : profil Chrome en chemin ABSOLU sous ~/JosanV10/couloirs.
const couloirDe = (tag) => join(homedir(), "JosanV10", "couloirs", "sonde-r07-a1-medizin-" + tag + "-" + process.pid);

async function connexionEcran(mail, pw, tag) {
  const couloir = couloirDe(tag);
  mkdirSync(couloir, { recursive: true });
  const nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 600000,
    userDataDir: couloir,
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
  });
  // 03.09 : quand la connexion echouait, ce Chrome n'etait JAMAIS ferme —
  // le processus survivait a la sonde et tenait son profil (la machine a
  // 7,2 Go, cf. l'ecluse du 29.08). Tout ce qui suit le lancement vit donc
  // sous un try qui ferme avant de relancer l'erreur.
  try {
    return await connexionEcranDedans(nav, mail, pw);
  } catch (e) {
    await nav.close().catch(() => {});
    fermerCouloir(tag);
    throw e;
  }
}

function fermerCouloir(tag) {
  try { rmSync(couloirDe(tag), { recursive: true, force: true }); }
  catch (e) { console.log("couloir " + tag + " reste en place : " + String(e).slice(0, 90)); }
}

async function connexionEcranDedans(nav, mail, pw) {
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

// 03.09 (SOL NON RENDU) : le nettoyage de la cle de sonde vivait A LA FIN
// du grand try. Si la relecture (etape 3) ou l'ecran jetait, la cle jetable
// « state:r07-a1-medizin-rechte-probe » RESTAIT en base — une sonde qui
// laisse son gravier. Le nettoyage est passe dans un finally ; ce qu'il
// faut pour l'executer (clef publiable, jetons, drapeau d'ecriture) vit
// donc au-dessus du try.
let clefPubliable = null;
const jetons = {};
let sondeEcrite = false;

try {
  const pw = geheimnis();
  const { bundle, clef } = await clefDesBundles();
  clefPubliable = clef;
  console.log("bundle servi : " + bundle + "  ·  clef publiable : " + clef.slice(0, 24) + "…");
  const konto = (drole) => ROLLEN.find((r) => r.drole === drole);

  // ---------- VOLET ECRAN (deux navigateurs distincts, deux profils
  // disque separes -- jamais deux roles dans la MEME session localStorage) ----------
  const kf = await connexionEcran(konto("kraftstoff").mail, pw, "kraftstoff");
  try {
    const kfDok = await menuPorte(kf.page, "Dokumente & Befähigungen");
    const kfMed = await menuPorte(kf.page, "Medizin. Unterlagen");
    dit("ecran", "kraftstoff_voit_dokumente", kfDok, kfDok === false);
    dit("ecran", "kraftstoff_voit_medizinisch", kfMed, kfMed === false);
    dit("ecran", "kraftstoff_console_erreurs", kf.konsole.length, kf.konsole.length === 0);
    await kf.page.screenshot({ path: join(repo, "r07-a1-ecran-kraftstoff.jpeg"), type: "jpeg", quality: 80 });
  } finally {
    await kf.nav.close().catch((e) => console.log("fermeture kraftstoff : " + String(e).slice(0, 90)));
    fermerCouloir("kraftstoff");
  }

  const vw = await connexionEcran(konto("verwaltung").mail, pw, "verwaltung");
  try {
    const vwDok = await menuPorte(vw.page, "Dokumente & Befähigungen");
    const vwMed = await menuPorte(vw.page, "Medizin. Unterlagen");
    dit("ecran", "verwaltung_voit_dokumente", vwDok, vwDok === true);
    dit("ecran", "verwaltung_voit_medizinisch", vwMed, vwMed === true);
    dit("ecran", "verwaltung_console_erreurs", vw.konsole.length, vw.konsole.length === 0);
    await vw.page.screenshot({ path: join(repo, "r07-a1-ecran-verwaltung.jpeg"), type: "jpeg", quality: 80 });
  } finally {
    await vw.nav.close().catch((e) => console.log("fermeture verwaltung : " + String(e).slice(0, 90)));
    fermerCouloir("verwaltung");
  }

  // ---------- VOLET RESEAU ----------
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

  // 1bis) 03.09 — LA VRAIE PORTE DU MEDICAL, DEPUIS LE n°403 : state:personalakte.
  //    Elle, on la JUGE : kraftstoff ne doit en lire AUCUNE ligne (personal.select
  //    n'est pas a lui), et verwaltung doit en lire. select=key seulement.
  const chemPA = "/rest/v1/app_state?key=eq.state%3Apersonalakte&select=key";
  const rPaKf = await rest(jetons.kraftstoff, clef, "GET", chemPA, undefined);
  const zPaKf = await rPaKf.json();
  const kfLitPersonalakte = Array.isArray(zPaKf) && zPaKf.length > 0;
  dit("reseau", "kraftstoff_lit_state_personalakte", { status: rPaKf.status, lignes: Array.isArray(zPaKf) ? zPaKf.length : null },
    kfLitPersonalakte === false);
  const rPaVw = await rest(jetons.verwaltung, clef, "GET", chemPA, undefined);
  const zPaVw = await rPaVw.json();
  dit("reseau", "verwaltung_lit_state_personalakte", { status: rPaVw.status, lignes: Array.isArray(zPaVw) ? zPaVw.length : null },
    Array.isArray(zPaVw) && zPaVw.length > 0);

  // 1ter) 03.09 — L'ECRITURE DE state:verwaltung, DEMANDEE A LA BASE, jamais
  //    tentee : `app_state_schreibbar` est la fonction que les deux policies
  //    d'ecriture appellent depuis la migration 20260902180000. Elle est
  //    `stable` — l'interroger ne pose rien en production.
  const schreibbar = async (drole) => {
    const r = await rest(jetons[drole], clef, "POST", "/rest/v1/rpc/app_state_schreibbar",
      { p_key: "state:verwaltung" });
    const t = (await r.text()).trim();
    return { status: r.status, wert: t, ja: r.ok ? t === "true" : null };
  };
  const schrKf = await schreibbar("kraftstoff");
  const schrVw = await schreibbar("verwaltung");
  dit("reseau", "kraftstoff_darf_state_verwaltung_schreiben", schrKf, schrKf.ja === false);
  dit("reseau", "verwaltung_darf_state_verwaltung_schreiben", schrVw, schrVw.ja === true);

  // 2) Ecriture sur une cle DE SONDE (jamais state:verwaltung reel), par le
  //    role kraftstoff qui n'a pourtant AUCUN menu Personal & Kosten a l'ecran.
  const rInsert = await rest(jetons.kraftstoff, clef, "POST", "/rest/v1/app_state",
    { key: TEST_KEY, value: JSON.stringify({ marqueur: MARQUEUR, ecrit_par: "kraftstoff" }) },
    "return=representation");
  const corpsInsert = await rInsert.text();
  const kfEcritSonde = rInsert.status === 201 && /marqueur/.test(corpsInsert);
  sondeEcrite = kfEcritSonde || rInsert.status === 409 || rInsert.status === 200;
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

  // 03.09 — LE CONSTAT DIT L'ETAT D'AUJOURD'HUI, EN TROIS TEMPS : ce qui reste
  // ouvert (la lecture de state:verwaltung), ce qui s'est ferme le 02.09
  // (l'ecriture, n°403-suite ; le medical, parti dans state:personalakte).
  rapport.constat_reseau = kfLitVerwaltung
    ? "ECART ECRAN/RESEAU TOUJOURS LA, MAIS RETRECI : le role kraftstoff (aucun menu Personal & Kosten a l'ecran) LIT encore par REST direct toute cle app_state non classee PAIE ni Personalakte, state:verwaltung comprise, et il ECRIT encore une cle non classee. Ce qui s'est ferme le 02.09 : les pieces et le journal Art. 9 vivent dans state:personalakte (personal.select) -- mesure ci-dessus ; et l'ECRITURE de state:verwaltung passe par verwaltung.write (app_state_schreibbar), qu'il n'a pas."
    : "NON CONFIRME : la cle reelle state:verwaltung n'a pas ete lue par kraftstoff -- a re-verifier (la policy a peut-etre change depuis 20260813120000).";
} catch (e) {
  ok = false;
  rapport.erreur = String(e).slice(0, 400);
  console.log("ERREUR : " + rapport.erreur);
} finally {
  // ---------- nettoyage : service_role, seule porte qui efface ----------
  // Toujours joue, meme si la mesure a casse en chemin : une sonde rend son sol.
  if (sondeEcrite) {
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
    // Le sol se CONSTATE, il ne se suppose pas : on relit apres avoir efface.
    try {
      if (!jetons.verwaltung || !clefPubliable) throw new Error("pas de session verwaltung : sol non constatable");
      const rApres = await rest(jetons.verwaltung, clefPubliable, "GET",
        "/rest/v1/app_state?key=eq." + encodeURIComponent(TEST_KEY) + "&select=key", undefined);
      const zApres = await rApres.json();
      dit("reseau", "sol_rendu_aucune_ligne_residuelle", { lignes: Array.isArray(zApres) ? zApres.length : null },
        Array.isArray(zApres) && zApres.length === 0);
    } catch (e) {
      dit("reseau", "sol_rendu_aucune_ligne_residuelle", { erreur: String(e).slice(0, 200) }, false);
    }
  }
}

rapport.verdikt = ok ? "VERT" : "ROUGE";
const ausgabe = join(repo, "docs", "AUTOPILOT", "V10", "R07-A1-MEDIZIN-RECHTE-PROBE.json");
writeFileSync(ausgabe, JSON.stringify(rapport, null, 1));
console.log(`\n${rapport.verdikt} · ecrit : docs/AUTOPILOT/V10/R07-A1-MEDIZIN-RECHTE-PROBE.json`);
console.log("constat_reseau : " + rapport.constat_reseau);
process.exit(ok ? 0 : 1);
