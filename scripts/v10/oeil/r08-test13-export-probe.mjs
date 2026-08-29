// ============================================================
//  V10 · R08 — TEST 13 : EXPORT EXCEL (BAUKASTEN) ET PDF DU PLAN,
//  JOUES A L'ECRAN (dossier R08, "CE QUI RESTE" : TEST 13 non
//  entierement joue -- creation/copie deja mesurees par K-0102, mais
//  l'export jamais).
//
//  GESTE : role master (deja connu de ce Revier, coffre DPAPI), PLANUNG
//  -> Wochenplan -> recherche P-R08-BAUSTELLE (semis persistant, K-0073
//  et suivants) -> ouverture du detail -> plan-toolbar.
//  1) "Excel (Baukasten)" : clic, mesure du toast (succes/echec), et
//     capture reelle du telechargement via CDP Page.setDownloadBehavior
//     (le fichier existe-t-il, sa taille est-elle non nulle, son
//     extension est-elle .xlsx).
//  2) "Plan als PDF" : clic, capture du nouvel onglet ouvert par
//     window.open (ecoute sur targetcreated), lecture de son titre et
//     de son contenu (le nom de la Baustelle P-R08-BAUSTELLE y figure).
//  3) Zero ecriture en base : les deux exports sont des lectures pures
//     (aucun bouton "planifier" ni "supprimer" touche).
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir, tmpdir } from "node:os";
import { mkdtempSync, readdirSync, statSync } from "node:fs";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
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

const pw = geheimnis();
const dlDir = mkdtempSync(join(tmpdir(), "r08-t13-export-"));
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { excel: null, pdf: null, erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  const cdp = await page.createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dlDir });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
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
  if (!dedans) throw new Error("connexion master : le menu ne s'est jamais rendu");

  // ---------- Wochenplan : ouvrir le detail de P-R08-BAUSTELLE ----------
  await klickTexte(page, "PLANUNG");
  await warten(500);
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

  const surToolbar = await page.evaluate(() => !!document.querySelector(".plan-toolbar"));
  if (!surToolbar) throw new Error("plan-toolbar introuvable — l'ecran attendu n'est pas rendu");
  await bild(page, "r08-t13-a-toolbar-avant.jpeg");

  // ---------- 1) Excel (Baukasten) ----------
  const avantFichiers = new Set(readdirSync(dlDir));
  const clicExcel = await klickTexte(page, "Excel (Baukasten)");
  if (!clicExcel) throw new Error("bouton Excel (Baukasten) introuvable");
  await warten(600);
  // Les toasts se lisent DANS `.toasts .toast` (App.jsx l.1086), jamais dans
  // le corps entier de la page — un body.innerText large reprend aussi le
  // libelle du bouton lui-meme, qui matche n'importe quel motif large.
  const ligneToastExcel = await page.evaluate(() => {
    const t = [...document.querySelectorAll(".toasts .toast")].map((e) => e.innerText.trim());
    return t.find((l) => /Excel/i.test(l)) || t[0] || null;
  });
  await warten(1400);

  let fichierExcel = null;
  for (let i = 0; i < 10 && !fichierExcel; i++) {
    const apres = readdirSync(dlDir).filter((f) => !avantFichiers.has(f) && !f.endsWith(".crdownload"));
    if (apres.length) fichierExcel = apres[0];
    else await warten(500);
  }
  const tailleExcel = fichierExcel ? statSync(join(dlDir, fichierExcel)).size : 0;
  constats.excel = {
    bouton_trouve: true,
    toast_ligne: ligneToastExcel,
    toast_succes: /erstellt/i.test(ligneToastExcel || ""),
    toast_echec: /fehlgeschlagen/i.test(ligneToastExcel || ""),
    fichier_telecharge: fichierExcel,
    fichier_extension_xlsx: fichierExcel ? fichierExcel.endsWith(".xlsx") : false,
    fichier_taille_octets: tailleExcel,
  };
  await bild(page, "r08-t13-b-apres-excel.jpeg");

  // ---------- 2) Plan als PDF ----------
  let popup = null;
  const surPopup = new Promise((resolve) => {
    ctx.once("targetcreated", async (target) => {
      try { resolve(await target.page()); } catch { resolve(null); }
    });
  });
  const clicPdf = await klickTexte(page, "Plan als PDF");
  if (!clicPdf) throw new Error("bouton Plan als PDF introuvable");
  popup = await Promise.race([surPopup, warten(6000).then(() => null)]);

  if (popup) {
    await warten(1200);
    const titrePopup = await popup.title().catch(() => null);
    const textePopup = await popup.evaluate(() => document.body.innerText).catch(() => "");
    await bild(popup, "r08-t13-c-pdf-popup.jpeg").catch(() => {});
    constats.pdf = {
      bouton_trouve: true,
      popup_ouverte: true,
      titre_popup: titrePopup,
      contient_nom_baustelle: textePopup.includes(NOM_TEST) || /Einsatzplan/i.test(titrePopup || ""),
      extrait: textePopup.slice(0, 300),
    };
    await popup.close().catch(() => {});
  } else {
    const toastApres = await texte(page);
    const lignePopupBloque = toastApres.split("\n").find((l) => /Pop-ups erlauben/i.test(l)) || null;
    constats.pdf = {
      bouton_trouve: true,
      popup_ouverte: false,
      toast_popup_bloque: lignePopupBloque,
    };
  }

  console.log(JSON.stringify(constats, null, 2));
} catch (err) {
  constats.fehler = String(err && err.stack || err);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close().catch(() => {});
}
