// ============================================================
//  V10 · R07 — A9 : L'ECRAN. Matrice de l'Oeil sur le registre
//  (WER IST NICHT PLANBAR, LAEUFT DEMNAECHST AB, ÜBERSICHT MA x TYPEN),
//  et la grille des 69 qui DEFILE DANS SON CADRE au telephone.
//
//  CONTOURNEMENT ASSUME (K-0130) : le couloir profil-R07 (session
//  persistee, JOSAN_V10_PROFIL) est SANS SESSION depuis le 27.08 14:26 --
//  seul le propriétaire peut le reparer (fenetre-anmeldung.mjs sur le profil
//  MAITRE, jamais par ce moteur). Ce script ne touche NI le couloir NI
//  le maitre : il fait sa PROPRE connexion directe (email+mdp du compte
//  de role "master", coffre DPAPI) dans un contexte EPHEMERE, exactement
//  le geste deja prouve par r07-ecran.mjs (08:15 ce jour, VERT). AUCUNE
//  ECRITURE : lecture d'ecran et captures seulement.
//
//  ETAT AU 03.09.2026 (nuit des 32 mesureurs + 45 reparateurs, registre
//  K-1452..K-1524, regles closes par K-1542). Ce que l'INSTRUMENT avait
//  de faux et qui est corrige ici :
//   · la connexion cliquait un querySelector NON garde et mourait sur
//     « Cannot read properties of null » — un message qui ne nomme rien ;
//   · elle prenait « plus de champ mot de passe » pour « connecte », alors
//     que Q06/Q41 fait atterrir un profil inconnu sur « konto » avec
//     KEIN_PROFIL_TEXT, et que « Konto noch nicht freigeschaltet » n'a pas
//     de champ non plus : le temoin se LIT desormais, et il se dit ;
//   · l'attente du menu tournait 60 s puis CONTINUAIT sans rien dire ;
//   · la matrice etait prise pour « le premier .table-scroll de la page »
//     alors que l'ecran en porte plusieurs (Ubersicht, registre des types,
//     Unterlagenkasten) : elle s'ancre maintenant a SA section ;
//   · un echec sortait avec le code 0 — le moteur lisait un vert.
//  Rappel de langue : tout ce que cet ecran affiche passe par tt() (six
//  langues, src/i18n.js). Les libelles cherches ici sont l'ALLEMAND ;
//  si le compte de role a change de langue, la sonde ne ment pas — elle
//  echoue en citant les libelles reellement lus au menu.
//
//  Usage : node scripts/v10/oeil/r07-a9-ecran-matrice-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function stabil(page, { maxS = 30, minMs = 800 } = {}) {
  await new Promise((r) => setTimeout(r, minMs));
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await page.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await new Promise((r) => setTimeout(r, 1000));
  }
  return { laenge: avant, ruhig: calme >= 2 };
}

// ============================================================
//  03.09.2026 — UNE CONNEXION SE CONSTATE, ELLE NE SE SUPPOSE PAS.
//
//  Trois impasses de l'app ne portent PAS de champ mot de passe : le
//  profil inconnu (Q06/Q41 : l'app ouvre « konto » et ecrit
//  KEIN_PROFIL_TEXT, jamais le menu master), le compte sans role
//  (« Konto noch nicht freigeschaltet ») et la panne reseau
//  (« Keine Verbindung zum Server »). L'ancien temoin — « le champ a
//  disparu, donc je suis dedans » — les lisait toutes les trois comme
//  une reussite, puis mesurait un ecran qui n'etait pas la.
//  Le texte de KEIN_PROFIL est celui de src/lib/roles.js (lecture seule).
// ============================================================
const KEIN_PROFIL_TEXT = "Kein Profil hinterlegt — bitte bei der Disposition melden.";
const SACKGASSEN = [KEIN_PROFIL_TEXT, "Konto noch nicht freigeschaltet", "Keine Verbindung zum Server"];

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  // Le champ s'ATTEND (il ne se dort pas) : un sleep de 2500 ms en dur
  // faisait mourir la sonde sur « No element found for selector » les
  // soirs ou la machine partagee peinait (K-0094/K-0095).
  await page.waitForSelector("input[type=email]", { timeout: 45000 });
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  const abgeschickt = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!abgeschickt) throw new Error("le bouton 'Anmelden' (form button[type=submit]) est absent de l'ecran de connexion");
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas : le champ mot de passe reste a l'ecran apres 22 s");
  let menuBereit = false, sackgasse = null;
  for (let i = 0; i < 40 && !menuBereit && !sackgasse; i++) {
    const lu = await page.evaluate((liste) => {
      const t = document.body.innerText;
      return { menu: t.includes("Mein Konto"), sack: liste.find((s) => t.includes(s)) || null };
    }, SACKGASSEN);
    menuBereit = lu.menu; sackgasse = lu.sack;
    if (!menuBereit && !sackgasse) await new Promise((s) => setTimeout(s, 1000));
  }
  if (sackgasse) throw new Error("le compte n'ouvre pas l'app — l'ecran dit : " + sackgasse);
  if (!menuBereit) throw new Error("apres 40 s le menu ('Mein Konto') n'est pas rendu — l'app n'est pas ouverte, rien n'est mesurable");
  return { menuBereit: true };
}

/** Les libelles reellement lisibles au menu — pour qu'un « onglet
 *  introuvable » nomme ce qui EST la (tt() rend six langues) au lieu de
 *  se taire. */
async function menuLabels(page) {
  return page.evaluate(() => [...document.querySelectorAll("aside button, aside a, nav button, nav a")]
    .map((e) => (e.innerText || "").trim()).filter((s) => s && s.length < 40).slice(0, 60));
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, desktop: null, telephone: null, console: [] };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => rapport.console.push("PAGEERROR " + String(e).slice(0, 300)));

  rapport.anmeldung = await anmelden(page, master.mail, pw);

  const okNav = await page.evaluate(() => {
    const clic = (lbl) => {
      const els = [...document.querySelectorAll("button,a,li,div,span")];
      const cible = els.find((e) => (e.innerText || "").trim() === lbl);
      if (!cible) return false;
      cible.click();
      return true;
    };
    return clic("Dokumente & Befähigungen");
  });
  if (!okNav) {
    throw new Error("onglet 'Dokumente & Scheine' introuvable au menu — libelles lus : "
      + JSON.stringify(await menuLabels(page)));
  }
  await stabil(page);

  // --- DESKTOP : les trois sections attendues, comptees a l'ecran.
  //     03.09.2026 : la matrice s'ancre a SA section (le titre qui porte
  //     « ÜBERSICHT »), plus au « premier .table-scroll de la page ».
  //     src/modules/verwaltung/components/VerwaltungBereich.jsx en rend
  //     PLUSIEURS sur cet ecran (Ubersicht, registre des Dokumenttypen,
  //     Unterlagenkasten) : compter le premier venu, c'etait compter la
  //     bonne grille par chance d'ordre du DOM. Le repli sur le premier
  //     reste, mais il se DIT (matrixAnker). ---
  const desktop = await page.evaluate(() => {
    const t = document.body.innerText;
    const secTitres = [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim());
    const sections = [...document.querySelectorAll("section.sec")];
    const secUeber = sections.find((s) => {
      const ti = s.querySelector(".sec-t");
      return ti && ti.textContent.includes("ÜBERSICHT");
    });
    const wrap = (secUeber && secUeber.querySelector(".table-scroll")) || document.querySelector(".table-scroll");
    const matrixAnker = secUeber ? "section ÜBERSICHT" : "repli : premier .table-scroll";
    const tbl = wrap ? wrap.querySelector("table.tbl") : null;
    // Les lignes de la matrice sont les Mitarbeiter ; la ligne unique
    // « Keine Mitarbeiter. » (colSpan) n'en est pas une.
    const trs = tbl ? [...tbl.querySelectorAll("tbody tr")] : [];
    const lignes = trs.filter((tr) => !tr.querySelector("td[colspan]")).length;
    const colonnes = tbl ? tbl.querySelectorAll("thead th").length - 1 : 0;
    return {
      matrixAnker,
      aWerIstNichtPlanbar: t.includes("WER IST NICHT PLANBAR"),
      aLaeuftDemnaechstAb: t.includes("LÄUFT DEMNÄCHST AB") || t.includes("LAEUFT DEMNAECHST AB"),
      aUebersicht: secTitres.some((s) => s.includes("ÜBERSICHT")),
      secTitres,
      lignesMatrice: lignes,
      colonnesTypen: colonnes,
      wrapClientWidth: wrap ? wrap.clientWidth : null,
      wrapScrollWidth: wrap ? wrap.scrollWidth : null,
      pageScrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    };
  });
  const desktopCapture = join(repo, "r07-a9-desktop-matrice.jpeg");
  await page.screenshot({ path: desktopCapture, type: "jpeg", quality: 70 });
  rapport.desktop = { ...desktop, capture: "r07-a9-desktop-matrice.jpeg" };

  // --- TELEPHONE : redimensionnement EN PLACE (un reload complet a expire
  //     a 30s sous la pression memoire de la machine partagee — pas rejoue).
  //     Re-navigation EXPLICITE par le burger apres le resize : ne JAMAIS
  //     supposer que la vue precedente survit au redimensionnement (la
  //     premiere tentative de ce tick a montre l'ecran atterrir sur
  //     "Datencenter" au lieu de "Dokumente & Befähigungen" apres un simple
  //     resize sans re-navigation). ---
  await page.setViewport({ width: 390, height: 844 });
  await stabil(page, { maxS: 15 });
  const brgOk = await page.evaluate(() => {
    const b = document.querySelector("button.burger");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!brgOk) {
    await page.screenshot({ path: join(repo, "r07-a9-diagnostic-echec-mobile.jpeg"), type: "jpeg", quality: 70 });
    const texte = await page.evaluate(() => document.body.innerText.slice(0, 800));
    throw new Error("bouton burger introuvable au rechargement mobile — texte rendu: " + texte);
  }
  await new Promise((s) => setTimeout(s, 500));
  const navMobOk = await page.evaluate(() => {
    const els = [...document.querySelectorAll("button,a,li,div,span")];
    const cible = els.find((e) => (e.innerText || "").trim() === "Dokumente & Befähigungen");
    if (!cible) return false;
    cible.click();
    return true;
  });
  if (!navMobOk) throw new Error("onglet 'Dokumente & Scheine' introuvable au menu mobile");
  await stabil(page, { maxS: 20 });
  const surLaBonnePage = await page.evaluate(() => document.body.innerText.includes("WER IST NICHT PLANBAR"));
  if (!surLaBonnePage) {
    await page.screenshot({ path: join(repo, "r07-a9-diagnostic-echec-mobile.jpeg"), type: "jpeg", quality: 70 });
    const titre = await page.evaluate(() => (document.querySelector("h1,h2,.topbar-title,.sec-t") || {}).textContent || "?");
    throw new Error("apres navigation mobile, l'ecran n'affiche PAS 'Dokumente & Scheine' (WER IST NICHT PLANBAR absent, titre lu: " + titre + ") — voir r07-a9-diagnostic-echec-mobile.jpeg");
  }
  const avantScroll = join(repo, "r07-a9-telephone-avant-scroll.jpeg");
  await page.screenshot({ path: avantScroll, type: "jpeg", quality: 70 });

  // 03.09.2026 : au telephone AUSSI, la grille mesuree est celle de la
  // section ÜBERSICHT — pas « la premiere de la page ». Meme ancre que
  // le desktop, sinon les deux mesures ne parlent pas du meme tableau.
  const mesureAvant = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")].find((x) => {
      const ti = x.querySelector(".sec-t");
      return ti && ti.textContent.includes("ÜBERSICHT");
    });
    const wrap = (sec && sec.querySelector(".table-scroll")) || document.querySelector(".table-scroll");
    return {
      matrixAnker: sec ? "section ÜBERSICHT" : "repli : premier .table-scroll",
      wrapClientWidth: wrap ? wrap.clientWidth : null,
      wrapScrollWidth: wrap ? wrap.scrollWidth : null,
      wrapScrollLeftAvant: wrap ? wrap.scrollLeft : null,
      pageScrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    };
  });

  const scrolled = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")].find((x) => {
      const ti = x.querySelector(".sec-t");
      return ti && ti.textContent.includes("ÜBERSICHT");
    });
    const wrap = (sec && sec.querySelector(".table-scroll")) || document.querySelector(".table-scroll");
    if (!wrap) return false;
    wrap.scrollLeft = Math.max(200, Math.floor(wrap.scrollWidth / 2));
    return true;
  });
  await new Promise((s) => setTimeout(s, 400));
  const apresScroll = join(repo, "r07-a9-telephone-apres-scroll.jpeg");
  await page.screenshot({ path: apresScroll, type: "jpeg", quality: 70 });
  const mesureApres = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")].find((x) => {
      const ti = x.querySelector(".sec-t");
      return ti && ti.textContent.includes("ÜBERSICHT");
    });
    const wrap = (sec && sec.querySelector(".table-scroll")) || document.querySelector(".table-scroll");
    return { wrapScrollLeftApres: wrap ? wrap.scrollLeft : null };
  });

  rapport.telephone = {
    ...mesureAvant, scrollTente: scrolled, ...mesureApres,
    grilleDeborde: mesureAvant.wrapScrollWidth != null && mesureAvant.wrapClientWidth != null
      && mesureAvant.wrapScrollWidth > mesureAvant.wrapClientWidth,
    pageResteDansSonCadre: mesureAvant.pageScrollWidth <= mesureAvant.viewportWidth + 2,
    scrollAEffectivementBouge: mesureApres.wrapScrollLeftApres > 0,
    captureAvant: "r07-a9-telephone-avant-scroll.jpeg",
    captureApres: "r07-a9-telephone-apres-scroll.jpeg",
  };
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A9-ECRAN-MATRICE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
console.log("ecrit : " + cible);
// 03.09.2026 — un echec sortait avec le code 0 : le rapport portait
// « fehler », et l'appelant lisait un vert. Le code de sortie dit
// maintenant la meme chose que le rapport.
if (rapport.fehler) process.exitCode = 1;
