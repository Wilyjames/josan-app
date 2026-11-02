// ============================================================
//  V10 · R12 — RUBRIQUE A6 (LA REPETITION), volet "double Zuordnung" :
//  DEUX SESSIONS SEPAREES (deux onglets, deux contextes navigateur,
//  donc deux files `sSeriell` DISTINCTES en memoire JS) tentent
//  d'assigner LE MEME vehicule libre a DEUX Mitarbeiter DIFFERENTS,
//  presque en meme temps.
//
//  ── L'ETAT D'ALORS (28.08) ──────────────────────────────────────────
//  CE QUE LE CODE PROMETTAIT (storage.js) : une ecriture concurrente sur
//  la meme cle declenche une collision CAS cote serveur, rattrapee par
//  `mitWiederholung` (nouvelle lecture fraiche, nouvel essai). C'est une
//  garantie D'INTEGRITE (aucune donnee n'est perdue en silence sur LE
//  RESTE du blob), PAS une garantie METIER : `zuordnen()` n'avait AUCUN
//  garde qui demande « ce vehicule vient-il d'etre pris par quelqu'un
//  d'autre ? » au moment du reessai — il ecrivait simplement neuId
//  par-dessus l'etat frais. LE TRANSVERSAL IV DU DOSSIER R12 dit :
//  « deux Zuordnungen simultanees sur le meme vehicule (UNE gagne avec
//  motif pour l'autre) » ; le second morceau — le motif — manquait, et
//  les DEUX toasts disaient « Zuordnung gespeichert ».
//
//  ── CE QUI A CHANGE, ET CE QUE LA SONDE MESURE MAINTENANT ───────────
//  02-03.09.2026, nuit des agents (245 defauts rapportes, 73 graves
//  confirmes, K-1452..K-1524 ; regles closes par K-1542) : le defaut a
//  ete REPARE sous le nom n°405 (K-0263, « mesure en production, deux
//  sessions a 2 ms d'ecart »). Lu dans src cette nuit :
//   · repository.js l.159-177 — `zuordnen({ …, erwartetMaId })` relit
//     l'etat FRAIS et, si le vehicule a change de mains entre-temps,
//     REFUSE en nommant : « Fahrzeug wurde inzwischen <nom> zugeordnet
//     — bitte neu laden und erneut waehlen » (ou « … freigegeben … »).
//   · FuhrparkBereich.jsx l.436 — l'ecran passe `erwartetMaId:
//     f.mitarbeiterId || null`, « ce qu'il a VU au moment du geste » ;
//     l.438 le refus retombe en toast d'erreur.
//   · logic.js l.234-255 — la porte des PERIODES, elle, refuse
//     desormais le chevauchement (« Fahrzeug ist in diesem Zeitraum
//     bereits vergeben (<nom>) — Grund angeben »). Ce n'est PAS le
//     chemin mesure ici (celui-ci est le « Aktueller Fahrer (sofort) »),
//     mais un toast de cette forme doit etre reconnu, jamais confondu
//     avec le motif de n°405.
//  ATTENDU DESORMAIS : UNE seule Zuordnung tient, et LE PERDANT RECOIT
//  UN MOTIF. Deux « gespeichert » pour un seul gagnant = n°405 revenu.
//
//  Prealable (etat de production connu par le registre R12, 28.08) :
//  P-R12-PROTOKOLL est LIBRE (rendu libre a la fin de A2, K-0160).
//  Deux candidats a permis VALABLE sont necessaires — trouves par
//  lecture des options du <select>, jamais codes en dur au-dela de
//  P-R01-VOLLZEIT (connu valable, restaure a 2029-12-31 par TEST 71).
//
//  Contrat (tick MESURE) : aucune ligne de code applicatif touchee. Sol
//  rendu : le vehicule revient LIBRE en fin de script, quel que soit le
//  verdict — 03.09, la liberation est passee dans le `finally` (elle
//  etait dans le corps du `try` : la moindre erreur apres le geste
//  laissait P-R12-PROTOKOLL assigne en production).
//
//  Usage : node scripts/v10/oeil/r12-a6-double-zuordnung-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
// Les preuves vont avec le rapport, plus a la racine du depot (03.09).
const SORTIE = join(repo, "docs", "AUTOPILOT", "V10");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// K-0997 — UN PROFIL CHROME SE DONNE EN CHEMIN ABSOLU, SOUS ~/JosanV10/
// couloirs. Le chemin etait deja absolu (homedir()), mais hors du seul
// dossier que le balayage de profil-couloir.mjs connait et purge : un
// couloir jetable oublie sous `tmp-profils/` grossissait sans que rien
// ne le ramasse. Il vit desormais la ou les autres couloirs vivent.
const PROFIL = join(homedir(), "JosanV10", "couloirs", "profil-r12-a6-" + process.pid);

const FZ = "P-R12-PROTOKOLL";
const MA1_ATTENDU = "P-R01-VOLLZEIT"; // connu valable (restaure par TEST 71)

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const rapport = { am: new Date().toISOString(), FZ, profil: PROFIL, fehler: null };
const ecrituresA = [], ecrituresB = [];
// 03.09 — le `catch {}` qui suivait `JSON.parse(r.postData())` avalait
// tout : un corps illisible ne se distinguait pas d'une absence
// d'ecriture, et `ecrituresA/B` pouvait valoir 0 sur un geste qui avait
// pourtant ecrit. On compte ce qu'on n'a pas su lire.
const corpsIllisibles = { A: 0, B: 0 };

function armerEcoute(page, sac, cle) {
  page.on("request", (r) => {
    const m = r.method();
    const url = r.url();
    if ((m === "PATCH" || m === "POST") && /rest\/v1\/app_state/.test(url)
        && /key=eq\.state(%3A|:)fuhrpark|"key":"state:fuhrpark"/.test(decodeURIComponent(url) + (r.postData() || ""))) {
      try {
        const body = JSON.parse(r.postData() || "{}");
        const brut = Array.isArray(body) ? body[0] : body;
        if (brut && typeof brut.value === "string") sac.push({ am: Date.now(), methode: m, valeur: JSON.parse(brut.value) });
      } catch { corpsIllisibles[cle]++; }
    }
  });
}

// 03.09 — LE TEMOIN QUI PASSE NE SE LIT PAS UNE FOIS, QUATRE SECONDES
// PLUS TARD. Tout le fait a mesurer ici est un TOAST, et un toast
// disparait. La sonde lisait `.toast` une seule fois, apres 4 s
// d'attente : le motif du perdant — precisement ce que n°405 ajoute —
// pouvait s'etre efface, et le rapport aurait dit « silence » a tort.
// On installe donc un collecteur AVANT le geste : il garde tout ce qui
// a paru, dans l'ordre. (gemeinsam.mjs n'offre pas ce helper et n'est
// pas ma propriete ce tick : la meme dizaine de lignes vit aussi dans
// r12-a5 — a remonter dans gemeinsam.mjs des qu'un tick le possede.)
async function armerToastSammler(page) {
  await page.evaluate(() => {
    if (window.__toastSammler) return;
    window.__toastSammler = [];
    const nimm = (n) => {
      if (!n || n.nodeType !== 1) return;
      const els = n.classList && n.classList.contains("toast") ? [n] : [...n.querySelectorAll(".toast")];
      for (const el of els) {
        const t = (el.textContent || "").trim();
        if (t && window.__toastSammler[window.__toastSammler.length - 1] !== t) window.__toastSammler.push(t);
      }
    };
    document.querySelectorAll(".toast").forEach(nimm);
    new MutationObserver((muts) => { for (const mu of muts) mu.addedNodes.forEach(nimm); })
      .observe(document.body, { childList: true, subtree: true });
  });
}
const toastsGesammelt = (page) => page.evaluate(() => (window.__toastSammler || []).slice());

async function connecter(page) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await warten(900);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);
}

async function allerSurZuordnung(page) {
  const ok = await page.evaluate(() => {
    const els = [...document.querySelectorAll("button, a, [role=button], li")]
      .filter((e) => (e.innerText || "").includes("Auto ↔ Mitarbeiter"));
    if (!els[0]) return false;
    els[0].click();
    return true;
  });
  if (!ok) throw new Error("menu 'Auto ↔ Mitarbeiter' introuvable");
  await warten(1200);
}

async function lireCarte(page, kz) {
  return page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!carte) return { trouve: false };
    const sel = carte.querySelector("select.inp");
    const options = sel ? [...sel.options].map((o) => ({ value: o.value, label: o.text })) : [];
    return { trouve: true, selectValeur: sel ? sel.value : null, options };
  }, kz);
}

async function choisirOption(page, kz, valeur) {
  // 03.09 — `const avantEcritures = null;` puis `return avantEcritures;`
  // : du code mort qui promettait un compteur que l'appelant lisait deja
  // sur son propre sac. Retire ; la fonction rend ce qu'elle a fait.
  return page.evaluate((kz, valeur) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = carte && carte.querySelector("select.inp");
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, valeur);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, kz, valeur);
}

// Les trois formes de toast que ce chemin peut rendre, nommees une fois.
const EST_SUCCES = (t) => /Zuordnung gespeichert/.test(t);
const EST_MOTIF_405 = (t) => /inzwischen/.test(t) && /(zugeordnet|freigegeben)/.test(t);
const EST_MOTIF_PERIODE = (t) => /bereits vergeben/.test(t); // porte des PERIODES (logic.js l.247)

let nav = null, pageA = null;
let aAssigne = false;
try {
  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    userDataDir: PROFIL,
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
  });

  const ctxA = await nav.createBrowserContext();
  pageA = await ctxA.newPage();
  pageA.setDefaultNavigationTimeout(60000);
  armerEcoute(pageA, ecrituresA, "A");
  const ctxB = await nav.createBrowserContext();
  const pageB = await ctxB.newPage();
  pageB.setDefaultNavigationTimeout(60000);
  armerEcoute(pageB, ecrituresB, "B");

  await connecter(pageA);
  await connecter(pageB);
  await allerSurZuordnung(pageA);
  await allerSurZuordnung(pageB);
  await armerToastSammler(pageA);
  await armerToastSammler(pageB);

  const carteA0 = await lireCarte(pageA, FZ);
  const carteB0 = await lireCarte(pageB, FZ);
  rapport.preRequis = { carteA0: { trouve: carteA0.trouve, libre: carteA0.selectValeur === "" }, carteB0: { trouve: carteB0.trouve, libre: carteB0.selectValeur === "" } };
  if (!carteA0.trouve || !carteB0.trouve) throw new Error(FZ + " introuvable dans une des deux pages");
  if (carteA0.selectValeur !== "" || carteB0.selectValeur !== "")
    throw new Error(FZ + " n'est pas libre sur les deux pages (A=" + carteA0.selectValeur + ", B=" + carteB0.selectValeur + ") — condition préalable rompue, sol non conforme au dossier");

  const valides = carteA0.options.filter((o) => o.value && !/^[⏳⛔]/.test(o.label));
  const optMA1 = valides.find((o) => o.label === MA1_ATTENDU || o.label.includes(MA1_ATTENDU));
  const optMA2 = valides.find((o) => o !== optMA1);
  rapport.candidats = { valides: valides.length, MA1: optMA1 ? optMA1.label : null, MA2: optMA2 ? optMA2.label : null };
  if (!optMA1 || !optMA2) throw new Error("moins de deux Mitarbeiter à permis valable trouvés — " + JSON.stringify(rapport.candidats));

  await pageA.screenshot({ path: join(SORTIE, "r12-a6-A0-avant.jpeg"), type: "jpeg", quality: 80 });

  // ---------- LE GESTE CONCURRENT : deux ecritures presque simultanees ----------
  const t0 = Date.now();
  aAssigne = true; // pose AVANT le geste : le sol se rend meme si le geste echoue a mi-chemin
  await Promise.all([
    choisirOption(pageA, FZ, optMA1.value),
    choisirOption(pageB, FZ, optMA2.value),
  ]);
  // laisser le temps aux reessais eventuels (mitWiederholung : backoff 25-50ms x tentatives)
  await warten(4000);
  rapport.dureeGesteMs = Date.now() - t0;

  rapport.toastsA = await toastsGesammelt(pageA);
  rapport.toastsB = await toastsGesammelt(pageB);
  await pageA.screenshot({ path: join(SORTIE, "r12-a6-B-apres-geste-A.jpeg"), type: "jpeg", quality: 80 });
  await pageB.screenshot({ path: join(SORTIE, "r12-a6-B-apres-geste-B.jpeg"), type: "jpeg", quality: 80 });

  // ---------- LECTURE FRAICHE, TROISIEME TEMOIN : rechargement complet ----------
  await pageA.reload({ waitUntil: "domcontentloaded" });
  await warten(3000);
  await wartenAufMenue(pageA, 60);
  await allerSurZuordnung(pageA);
  await armerToastSammler(pageA); // le rechargement a emporte le collecteur
  const carteApres = await lireCarte(pageA, FZ);
  rapport.assigneApresRechargement = carteApres.selectValeur;
  const gagnant = carteApres.selectValeur === optMA1.value ? "MA1 (" + optMA1.label + ")"
    : carteApres.selectValeur === optMA2.value ? "MA2 (" + optMA2.label + ")"
    : "NI L'UN NI L'AUTRE (valeur=" + carteApres.selectValeur + ")";
  rapport.gagnant = gagnant;
  await pageA.screenshot({ path: join(SORTIE, "r12-a6-C-apres-rechargement.jpeg"), type: "jpeg", quality: 80 });

  // ---------- HISTORIQUE : combien de Zuordnungen ce vehicule porte-t-il pour CE geste ? ----------
  const histOuvert = await pageA.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const btn = carte && [...carte.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Historie"));
    if (btn) btn.click();
    return !!btn;
  }, FZ);
  await warten(600);
  rapport.historieOuverte = histOuvert;
  rapport.historieTexte = histOuvert ? await pageA.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((c) => (c.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    return carte ? carte.innerText : null;
  }, FZ) : null;
  await pageA.screenshot({ path: join(SORTIE, "r12-a6-D-historie.jpeg"), type: "jpeg", quality: 80 });

  // ---------- ECRITURES RESEAU CAPTUREES SUR LES DEUX SESSIONS ----------
  rapport.ecrituresA = ecrituresA.length;
  rapport.ecrituresB = ecrituresB.length;
  rapport.corpsIllisibles = { ...corpsIllisibles };
  rapport.tempsEcrituresA = ecrituresA.map((e) => e.am - t0);
  rapport.tempsEcrituresB = ecrituresB.map((e) => e.am - t0);

  // ---------- VERDICT (adapte a n°405, 03.09) ----------
  const toastAOk = (rapport.toastsA || []).some(EST_SUCCES);
  const toastBOk = (rapport.toastsB || []).some(EST_SUCCES);
  const motifA = (rapport.toastsA || []).find(EST_MOTIF_405) || null;
  const motifB = (rapport.toastsB || []).find(EST_MOTIF_405) || null;
  const periodeA = (rapport.toastsA || []).some(EST_MOTIF_PERIODE);
  const periodeB = (rapport.toastsB || []).some(EST_MOTIF_PERIODE);
  const unSeulGagnant = gagnant.startsWith("MA1") || gagnant.startsWith("MA2");
  rapport.toastAOk = toastAOk; rapport.toastBOk = toastBOk;
  rapport.motifAuPerdant = { A: motifA, B: motifB };
  // Un toast « bereits vergeben » viendrait de la porte des PERIODES
  // (logic.js l.247), pas du chemin mesure ici : on le nomme pour ne
  // jamais le compter comme le motif de n°405.
  rapport.motifPeriodeVu = { A: periodeA, B: periodeB };
  // Le "perdant" est celui dont le choix n'est PAS retenu par l'etat
  // final. Deux "gespeichert" pour un seul gagnant : il croit avoir
  // gagne — c'est EXACTEMENT n°405, et il est cense etre repare.
  rapport.silenceSurLePerdant = unSeulGagnant && toastAOk && toastBOk && !motifA && !motifB;
  rapport.perdantNomme = unSeulGagnant && !!(gagnant.startsWith("MA1") ? motifB : motifA);

  rapport.verdict = !unSeulGagnant
    ? "INDECIS — l'etat final ne porte NI MA1 NI MA2 (" + gagnant + ") : le geste n'a pas abouti, rien ne se conclut sur n°405."
    : rapport.silenceSurLePerdant
      ? "ROUGE — n°405 EST REVENU : une seule Zuordnung tient (" + gagnant
        + ") et les DEUX sessions ont lu « Zuordnung gespeichert » ; le perdant n'a recu AUCUN motif."
      : rapport.perdantNomme
        ? "VERT — n°405 tient en production : " + gagnant + " gagne, et le perdant a recu son motif « "
          + (gagnant.startsWith("MA1") ? motifB : motifA) + " »."
        : "A JUGER — un seul gagnant (" + gagnant + "), pas de double succes, mais aucun motif « inzwischen … » lu cote perdant"
          + " (toastA=" + toastAOk + ", toastB=" + toastBOk + ") : lire toastsA/toastsB avant de conclure.";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  // ---------- SOL RENDU : le vehicule revient LIBRE, quoi qu'il arrive ----------
  // 03.09 — ce bloc etait dans le corps du `try` : toute erreur apres le
  // geste concurrent (rechargement, historique, capture) laissait
  // P-R12-PROTOKOLL assigne en production, et cassait le prealable de
  // TOUS les ticks R12 suivants. Un sol se rend TOUJOURS.
  if (pageA && aAssigne) {
    try {
      await choisirOption(pageA, FZ, "");
      await warten(2000);
      const carteSol = await lireCarte(pageA, FZ);
      rapport.solRendu = carteSol.selectValeur === "";
      await pageA.screenshot({ path: join(SORTIE, "r12-a6-E-sol-rendu.jpeg"), type: "jpeg", quality: 80 });
    } catch (e2) {
      rapport.solRendu = false;
      rapport.solErreur = String(e2 && e2.message || e2);
    }
    if (rapport.solRendu === false) {
      rapport.verdict = "ROUGE SUR LE SOL — " + FZ + " n'a pas ete rendu libre apres le tick ("
        + (rapport.solErreur || "valeur non vide apres liberation") + "), campagne polluee · verdict de mesure : "
        + (rapport.verdict || "(aucun)");
    }
  } else {
    rapport.solRendu = null; // rien n'a ete assigne : rien a rendre
  }
  if (nav) { try { await nav.close(); } catch (e3) { rapport.fermetureErreur = String(e3 && e3.message || e3); } }
}

const cible = join(SORTIE, "R12-A6-DOUBLE-ZUORDNUNG-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
