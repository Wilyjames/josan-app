// ============================================================
//  V10 · R08 — TEST 16 : ARBZG ">10h" PROUVE A L'ECRAN, AU MOMENT DE LA SAISIE
//  (etalon n172 "le compte dit CE QUI fait le rouge").
//
//  Continue le dossier R08 (commit e17e6257, K-0080) : le volet ArbZG etait
//  reste NON eprouve parce qu'aucun des six P-R01-* candidats libres ne
//  portait deja un conflit d'heures dans la semaine affichee. Ce tick SEME
//  le conflit directement sur le Kasten Samstag deja etabli de
//  P-R08-BAUSTELLE : etend ses heures a 07:00-19:00 (12h, > seuil ArbZG),
//  y pose P-R01-VOLLZEIT (un des six, documents Pflicht deja valides —
//  R07-PREALABLE.json), lit le badge ArbZG affiche SUR LA LIGNE au moment
//  meme de la saisie (pas apres un Speichern separe), puis NETTOIE le
//  semis (ligne supprimee, heures restaurees a 07:00-15:00) et reverifie
//  le mosaique identique a l'avant — meme discipline que K-0079.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-VOLLZEIT";
const HEURES_AVANT = "07:00-15:00";
const HEURES_TEST = "07:00-19:00";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

async function klickTexte(p, txt, { tag = "button, a, [role=button], [role=tab], li, div[onclick], summary, label", genau = false } = {}) {
  return p.evaluate((txt, tag, genau) => {
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      return t && (genau ? t === txt : t.includes(txt));
    }).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt, tag, genau);
}

async function setzeFeld(p, selecteur, valeur) {
  return p.evaluate((sel, val) => {
    const inp = document.querySelector(sel);
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, selecteur, valeur);
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
  }
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickTexte(page, "PLANUNG");
  await warten(600);
  await klickTexte(page, "Wochenplan", { genau: false });
  await warten(1200);

  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable");
  await warten(1200);

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);
  await bild(page, "r08-t16b-a-detail-avant.jpeg");

  // ---- SOL AVANT : heures et absence de ligne, pour la re-verification finale ----
  const solAvant = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return { carte_texte: carte ? carte.innerText.slice(0, 200) : null,
      lignes_manames: document.querySelectorAll('#k2-detail input[list="k2-manames"]').length };
  });
  constats.sol_avant = solAvant;

  // ---- ETENDRE LES HEURES DU KASTEN A 12h (>10h ArbZG) ----
  const heuresOk = await setzeFeld(page, '#k2-detail input.k2-in.t', HEURES_TEST);
  if (!heuresOk) throw new Error("champ des heures (k2-in.t) introuvable dans #k2-detail");
  await warten(1000);
  await bild(page, "r08-t16b-b-heures-etendues.jpeg");

  const heuresLues = await page.evaluate(() => document.querySelector('#k2-detail input.k2-in.t')?.value || null);
  constats.heures_apres_extension = heuresLues;

  // ---- POSER LE CANDIDAT SUR CE JOUR (porte : nom valide, documents deja geprueft) ----
  const dejaLigne = await page.evaluate(() => !!document.querySelector('#k2-detail input[list="k2-manames"]'));
  if (!dejaLigne) {
    const ajoute = await klickTexte(page, "+ Mitarbeiter", { genau: false });
    constats.ligne_ajoutee = ajoute;
    await warten(800);
  }

  const nomOk = await setzeFeld(page, '#k2-detail input[list="k2-manames"]', CANDIDAT);
  if (!nomOk) throw new Error("champ Gemeldet als (k2-manames) introuvable");
  await warten(1200);
  await bild(page, "r08-t16b-c-candidat-pose.jpeg");

  const valeurRestee = await page.evaluate(() => document.querySelector('#k2-detail input[list="k2-manames"]')?.value || null);
  constats.porte_a_accepte_le_nom = valeurRestee === CANDIDAT;

  // ---- LIRE LE BADGE ARBZG SUR LA LIGNE, AU MOMENT DE LA SAISIE ----
  const releve = await page.evaluate(() => {
    const row = document.querySelector('#k2-detail input[list="k2-manames"]')?.closest("tr");
    if (!row) return null;
    const chips = [...row.querySelectorAll(".wchip")].map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") }));
    return { html_row_snippet: row.innerHTML.slice(0, 1200), chips };
  });
  constats.releve_ligne = releve;
  constats.badge_arbzg_present = !!(releve && releve.chips.some((c) => /arbzg/i.test(c.titre || "") || />10h|<11h/i.test(c.texte || "")));

  // ---- NETTOYAGE : supprimer la ligne, restaurer les heures ----
  const supprime = await page.evaluate(() => {
    const row = document.querySelector('#k2-detail input[list="k2-manames"]')?.closest("tr");
    const bouton = row ? row.querySelector(".edp-del") : null;
    if (!bouton) return false;
    bouton.click(); return true;
  });
  constats.ligne_supprimee = supprime;
  await warten(800);

  const heuresRestaureesOk = await setzeFeld(page, '#k2-detail input.k2-in.t', HEURES_AVANT);
  constats.heures_restaurees_ecriture_ok = heuresRestaureesOk;
  await warten(1000);
  await bild(page, "r08-t16b-d-apres-nettoyage.jpeg");

  // ---- RE-VERIFICATION : retour au mosaique, sol identique a l'avant ----
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur); inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, "Suchen — Baustelle", NOM_TEST);
  await warten(1200);

  const solApres = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return { carte_texte: carte ? carte.innerText.slice(0, 200) : null };
  });
  constats.sol_apres = solApres;
  constats.sol_identique = solApres.carte_texte === solAvant.carte_texte;
  await bild(page, "r08-t16b-e-mosaique-revevifie.jpeg");

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}
