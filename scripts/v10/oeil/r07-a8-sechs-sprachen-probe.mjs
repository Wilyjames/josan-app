// ============================================================
//  V10 · R07 — A8 : LES SIX LANGUES. Les motifs de blocage (« fehlt »,
//  « abgelaufen », deja retraduits pour n334 — le garder), les titres de
//  section (WER IST NICHT PLANBAR, LAEUFT DEMNAECHST AB, DOKUMENTTYPEN —
//  REGISTER) doivent changer de mot dans les SIX langues du selecteur
//  global (select.mbt-lang — src/legacy/App.jsx l.1691 depuis le passage
//  en legacy/ ; l'en-tete disait encore « App.jsx l.1617 », re-verifie
//  le 03.09) — jamais rester en allemand, jamais fuir une cle brute.
//
//  LECTURE SEULE POUR L'APPLICATION : aucun document, aucun type, aucun
//  Mitarbeiter touche. Le SEUL etat modifie est la preference de langue
//  de la session (app:ui, persistee via spiegelSchreiben — precedent
//  deja mesure et restaure par K-0219 sur ce meme mecanisme) : remise a
//  "de" en fin de sonde, quoi qu'il arrive (bloc finally).
//
//  CONTOURNEMENT ASSUME (K-0130, meme mecanisme que K-0142/K-0151/K-0166/
//  K-0176/K-0199/K-0215) : connexion directe (compte de role "master",
//  coffre DPAPI) dans un contexte EPHEMERE.
//
//  ADAPTATION DU 03.09.2026 (tick oeil-39, nuit du 02 au 03.09). Les cinq
//  SOLL ci-dessous ont ete RE-LUS cette nuit dans src/i18n.auto.js
//  (fr l.3708/3711/3721, en l.8266/8269/8279, tr l.12903/12906/12916,
//  pl l.17477/17480/17490, ro l.22057/22060/22070) : aucun n'a bouge. Les
//  titres a l'ecran portent un compteur (« ... (3) »), d'ou la
//  comparaison par includes() et non par egalite. Quatre defauts
//  d'INSTRUMENT corriges :
//   · un echec ne se voyait PAS au dehors : rapport.fehler etait rempli et
//     le processus sortait quand meme en 0. Il sort maintenant en 1 --
//     l'appelant ne peut plus prendre une sonde rouge pour une verte.
//   · stabil() etait recopie ici alors que fahrer.mjs l'exporte : le double
//     est retire, la version partagee est importee.
//   · les captures atterrissaient a la RACINE du depot (chemin relatif) ;
//     elles rejoignent le rapport dans docs/AUTOPILOT/V10/, en absolu.
//   · un helper mort (secTitre) trainait dans lireEcran, avec un parametre
//     jamais lu -- retire ; et le catch de restauration etait muet.
//  Contexte de la nuit : 245 defauts mesures par 32 agents (73 graves,
//  K-1452..K-1524), repares par 45 agents ; regles K-1525 closes par
//  K-1542. Les tests d'agent prouvent un defaut par it.fails(...) et
//  PASSENT tant qu'il vit ; cette sonde-ci n'est pas un test vitest et ne
//  compte aucun « expected fail ».
//
//  Usage : node scripts/v10/oeil/r07-a8-sechs-sprachen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
// 03.09 : stabil() et bild() viennent du pilote partage (fahrer.mjs) --
// le double local etait une deuxieme verite a maintenir pour rien.
import { stabil, bild } from "../fahrer.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// 03.09 : les captures partaient a la RACINE du depot (chemin relatif au
// repo) ; elles vivent maintenant la ou vit le rapport.
const CAPTURES = join(repo, "docs", "AUTOPILOT", "V10");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}

// SOLL — traductions deja publiees par le catalogue (src/i18n.auto.js),
// re-lues dans le catalogue le 03.09 (aucune n'a bouge) puis verifiees ICI
// a l'ecran : le catalogue dit ce qui DOIT s'afficher, l'ecran dit ce qui
// s'affiche, et c'est l'ecart entre les deux qui est mesure.
const ATTENDU = {
  fr: { titrePlanbar: "QUI NE PEUT PAS ÊTRE PLANIFIÉ", titreAb: "EXPIRE BIENTÔT", titreTypen: "TYPES DE DOCUMENTS — REGISTRES" },
  en: { titrePlanbar: "WHO CAN'T BE PLANNED", titreAb: "EXPIRES SOON", titreTypen: "DOCUMENT TYPES — REGISTERS" },
  tr: { titrePlanbar: "KİMLER PLANLANAMAZ", titreAb: "YAKINDA SÜRESİ BİTECEK", titreTypen: "BELGE TÜRLERİ — KAYITLAR" },
  pl: { titrePlanbar: "KOGO NIE DA SIĘ PLANOWAĆ", titreAb: "WKRÓTCE WYGASA", titreTypen: "RODZAJE DOKUMENTÓW – REJESTRY" },
  ro: { titrePlanbar: "CINE NU POATE FI PLANIFICAT", titreAb: "EXPIRĂ ÎN CURÂND", titreTypen: "TIPURI DE DOCUMENTE — REGISTRE" },
};

function lireEcran(page) {
  return page.evaluate(() => {
    // 03.09 : le helper secTitre() n'etait appele nulle part (et ignorait
    // son propre parametre) -- retire.
    const titres = [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim());
    const gesperrtSec = [...document.querySelectorAll(".sec")].find((s) => /planbar|planifi|planned|planlanamaz|planowa|planificat/i.test(s.querySelector(".sec-t")?.textContent || ""));
    const premierMotif = gesperrtSec ? (gesperrtSec.querySelector(".kf-item-g")?.textContent || "").trim() : null;
    return { titres, premierMotif, langSelect: document.querySelector("select.mbt-lang")?.value || null };
  });
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, langues: {}, console: [], restaure_de: null };
let page = null;
try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => rapport.console.push("PAGEERROR " + String(e).slice(0, 300)));

  await anmelden(page, master.mail, pw);

  const okNav = await page.evaluate(() => {
    const els = [...document.querySelectorAll("button,a,li,div,span")];
    const cible = els.find((e) => (e.innerText || "").trim() === "Dokumente & Befähigungen");
    if (!cible) return false;
    cible.click();
    return true;
  });
  if (!okNav) throw new Error("onglet 'Dokumente & Scheine' introuvable au menu");
  await stabil(page);

  const avant = await lireEcran(page);
  rapport.langues.de_baseline = avant;
  if (!/WER IST NICHT PLANBAR/.test(avant.titres.join(" | ")))
    throw new Error("baseline allemande introuvable (WER IST NICHT PLANBAR absent) — titres lus: " + JSON.stringify(avant.titres));
  await bild(join(CAPTURES, "r07-a8-de-baseline.jpeg"), page);

  for (const lg of ["fr", "en", "tr", "pl", "ro"]) {
    const bascule = await page.evaluate((lg) => {
      const sel = document.querySelector("select.mbt-lang");
      if (!sel) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, lg);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, lg);
    if (!bascule) throw new Error("select.mbt-lang introuvable pour basculer vers " + lg);
    await stabil(page, { maxS: 15 });
    const lu = await lireEcran(page);
    const att = ATTENDU[lg];
    const titrePlanbarVu = lu.titres.some((t) => t.includes(att.titrePlanbar));
    const titreAbVu = lu.titres.some((t) => t.includes(att.titreAb));
    const titreTypenVu = lu.titres.some((t) => t.includes(att.titreTypen));
    const encoreAllemand = lu.titres.some((t) => t.includes("WER IST NICHT PLANBAR") || t.includes("LÄUFT DEMNÄCHST AB") || t.includes("DOKUMENTTYPEN — REGISTER"));
    rapport.langues[lg] = {
      selectVaut: lu.langSelect, titres: lu.titres, premierMotif: lu.premierMotif,
      titrePlanbarTraduit: titrePlanbarVu, titreAbTraduit: titreAbVu, titreTypenTraduit: titreTypenVu,
      resteAllemandAuLieuDeTraduire: encoreAllemand,
      vert: titrePlanbarVu && titreAbVu && titreTypenVu && !encoreAllemand,
    };
    if (lg === "fr") await bild(join(CAPTURES, "r07-a8-fr.jpeg"), page);
  }
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  try {
    if (page) {
      await page.evaluate(() => {
        const sel = document.querySelector("select.mbt-lang");
        if (!sel) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, "de");
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      });
      await stabil(page, { maxS: 10 });
      const revenu = await page.evaluate(() => document.querySelector("select.mbt-lang")?.value || null);
      // 03.09 : « pas de selecteur » n'est pas « restaure » -- on garde
      // la valeur reellement lue, jamais un null muet.
      rapport.restaure_de = revenu === "de";
      rapport.restaure_de_valeur_lue = revenu;
    }
  } catch (e) {
    // 03.09 : ce catch etait muet -- la langue de la session pouvait rester
    // en roumain sans que rien ne le dise. La cause est consignee.
    rapport.restaure_de = false;
    rapport.restaure_de_echec = String((e && e.message) || e);
  }
  await nav.close();
}

// 03.09 : un verdict lisible d'un coup d'oeil, et surtout une SORTIE non
// nulle quand la sonde a echoue -- rapport.fehler etait rempli et le
// processus sortait quand meme en 0, si bien qu'un appelant qui lit le code
// de retour prenait une sonde rouge pour une verte.
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
rapport.toutes_langues_vertes = !rapport.fehler && LANGUES.every((lg) => rapport.langues[lg] && rapport.langues[lg].vert);
rapport.verdict = rapport.fehler ? "ERREUR" : (rapport.toutes_langues_vertes && rapport.restaure_de === true ? "VERT" : "A_EXAMINER");

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A8-SECHS-SPRACHEN.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
console.log("ecrit : " + cible);
if (rapport.fehler) process.exitCode = 1;
