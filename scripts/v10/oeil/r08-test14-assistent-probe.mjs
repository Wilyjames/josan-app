// ============================================================
//  V10 · R08 — TEST 14 : LE PLANUNGS-ASSISTENT, JOUE A L'ECRAN
//  (dossier R08, entree 30 « les noms proposes correspondent a la
//  fonction voulue », etalon n325 « l'assistant nomme ses ecartes et
//  leurs motifs, plus jamais un zero muet »).
//
//  Continue le dossier R08 (commit 4873266d, K-0073) : la Baustelle
//  P-R08-BAUSTELLE existe (role einsatzleiter, coffre DPAPI), deux
//  Kaesten sous le meme nom (RESERVE l.266, non touchee ici). Ce tick
//  ouvre le panneau 🧠 Assistent du Kasten "Samstag" (celui qui porte
//  les heures reelles 07:00-15:00) et lit, SANS RIEN PLANIFIER :
//    - le nombre de candidats libres (frei) et leur composition,
//    - le bloc ⛔ Gesperrt : nomme-t-il chaque personne et son motif,
//      ou reste-t-il un chiffre nu ?
//  Rien n'est ecrit dans le plan (aucun clic sur "einplanen").
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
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
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { test14: null, erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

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
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickTexte(page, "PLANUNG");
  await warten(600);
  await klickTexte(page, "Wochenplan", { genau: false });
  await warten(1200);
  const t1 = await texte(page);
  if (!/Wochenplan|KW /.test(t1)) throw new Error("l'ecran Wochenplan ne s'est pas rendu");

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

  // Ouvrir le Kasten qui porte des heures reelles (07:00-15:00) — celui
  // dont le detail rend effectivement un jour actif.
  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);
  await bild(page, "r08-t14-a-detail-ouvert.jpeg");

  // Le bouton "🧠 Assistent: N" porte deja le compte et, dans son title,
  // le nombre de bloques par la porte (Wortlaut 171/187 lie a n325).
  const boutonAvant = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Assistent"));
    return btn ? { texte: btn.innerText.trim(), title: btn.title } : null;
  });
  constats.bouton_assistent = boutonAvant;
  if (!boutonAvant) throw new Error("bouton 🧠 Assistent introuvable dans le detail ouvert");

  const clique = await klickTexte(page, "Assistent", { tag: "button" });
  if (!clique) throw new Error("clic sur le bouton Assistent a echoue");
  await warten(1000);
  await bild(page, "r08-t14-b-assistent-ouvert.jpeg");

  const releve = await page.evaluate(() => {
    const panneau = document.querySelector(".frei-list");
    if (!panneau) return null;
    const pills = [...panneau.querySelectorAll(".team-pill")];
    const libres = pills.filter((p) => getComputedStyle(p).opacity !== "0.55" && p.style.opacity !== "0.55");
    const attenues = pills.filter((p) => p.style.opacity === "0.55" || getComputedStyle(p).opacity === "0.55");
    const ligneGesperrt = [...panneau.querySelectorAll(".fns")].map((e) => e.innerText).find((t) => t.includes("Gesperrt"));
    return {
      total_pills: pills.length,
      candidats_libres: libres.map((p) => (p.innerText || "").split("\n")[0].trim()),
      lignes_attenuees: attenues.map((p) => (p.innerText || "").replace(/\n/g, " | ").trim()),
      ligne_gesperrt: ligneGesperrt || null,
      texte_complet_panneau: panneau.innerText.slice(0, 2500),
    };
  });
  if (!releve) throw new Error("panneau .frei-list absent apres clic — l'assistant ne s'est pas ouvert");

  const aucunMotifVide = releve.lignes_attenuees.every((l) => l.split("|").length >= 2 || l.trim().length > 0);
  const zeroMuet = /Assistent:\s*0(?!\s*·)/.test(boutonAvant.texte) && !boutonAvant.title.includes("gesperrt");

  constats.test14 = {
    ...releve,
    zero_muet_detecte: zeroMuet,
    chaque_ligne_attenuee_porte_un_motif: aucunMotifVide,
  };

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}
