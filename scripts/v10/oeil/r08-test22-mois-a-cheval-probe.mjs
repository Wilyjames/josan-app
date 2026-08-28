// ============================================================
//  V10 · R08 — TEST 22 (PLANIFICATION LONGUE DUREE), VOLET RESTANT :
//  UNE SEMAINE A CHEVAL SUR DEUX MOIS DE LA MEME ANNEE.
//
//  K-0102 a deja prouve le cas Nouvel An (deux ANNEES) et l'extension
//  sans fin de la Wochen-Uebersicht (entree 62). Ce qui reste, nomme
//  dans le dossier : "semaines a cheval sur deux mois" (un cas PLUS
//  COURANT que le Nouvel An, jamais isole a part) et "tenue quand le
//  plan devient gros" (le rendu de l'Uebersicht une fois etendue).
//
//  RIEN DE REEL N'EST TOUCHE : la semaine ciblee est une semaine FUTURE
//  VIDE (comme K-0102), creee par le clic prevu par l'ecran (Wortlaut
//  62 : "un clic cree la semaine et l'ouvre"). Aucun Mitarbeiter, aucune
//  Baustelle reelle, aucun bouton Matrix fuellen.
//
//  OUTILLAGE REPARE (main suivant K-0190) : la premiere version passait
//  par fahrer.mjs/ecran(), qui suppose une session DEJA VIVANTE dans le
//  profil MAITRE (JosanV10/profil) — morte au moment de ce tick (ecran
//  de connexion rendu au lieu du menu). Reecrit sur le meme patron que
//  r08-test14-classement-probe.mjs : connexion directe par le compte de
//  role master (coffre DPAPI rollen-konten.credential.xml), contexte
//  Chrome temporaire et isole, jamais le profil partage.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";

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

async function stabil(p, { maxS = 30, minMs = 800 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    const n = await p.evaluate(() => document.body.innerText.length).catch(() => -1);
    calme = (n === avant && n > 0) ? calme + 1 : 0;
    avant = n;
    if (calme < 2) await warten(1000);
  }
  return calme >= 2;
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
  if (!dedans) throw new Error("connexion master : le menu ne s'est jamais rendu");

  await klickTexte(page, "PLANUNG");
  await warten(500);
  const t0av = Date.now();
  const clicUebersicht = await klickTexte(page, "Wochen-Übersicht", { genau: false });
  constats.clic_uebersicht = clicUebersicht;
  await stabil(page);
  constats.premier_rendu_ms = Date.now() - t0av;
  await bild(page, "r08-t22-a-ubersicht-avant.jpeg");
  const t0 = await texte(page);
  constats.texte_apercu = t0.slice(0, 300);
  if (!/Wochen-Übersicht|Übersicht ·/.test(t0) && !/KW\d/.test(t0)) {
    throw new Error("l'ecran Wochen-Übersicht ne s'est pas rendu");
  }

  const lireZukunft = () => page.evaluate(() => {
    const ths = [...document.querySelectorAll("th.kwcol")];
    return ths.filter((th) => (th.innerText || "").includes("＋ KW")).map((th) => ({
      texte: th.innerText.replace(/\n/g, " ").trim(),
    }));
  });

  let zuk = await lireZukunft();
  constats.zukunft_initiale = { nombre: zuk.length, textes: zuk.map((z) => z.texte) };

  // Cherche une case "JJ.MM-JJ.MM.AA" a cheval sur DEUX MOIS DE LA MEME
  // ANNEE : les deux MM different, mais AUCUN saut 12->01 (deja teste
  // par K-0102, exclu ici expres pour isoler ce cas-ci).
  const parseSmall = (z) => {
    const m = z.texte.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
    if (!m) return null;
    const [, jd, md, jf, mf, aa] = m;
    return { jd, md, jf, mf, aa };
  };
  const moisACheval = (z) => {
    const p = parseSmall(z);
    if (!p) return false;
    return p.md !== p.mf && !(p.md === "12" && p.mf === "01");
  };

  let essais = 0;
  while (!zuk.some(moisACheval) && essais < 8) {
    const clique = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("th.kwcol")].find((th) => (th.innerText || "").includes("+12"));
      if (!btn) return false;
      btn.click(); return true;
    });
    if (!clique) break;
    await stabil(page);
    zuk = await lireZukunft();
    essais++;
  }
  constats.extension_weitere_wochen = { clics: essais, nombre_apres: zuk.length, a_trouve_un_a_cheval: zuk.some(moisACheval) };
  await bild(page, "r08-t22-b-ubersicht-etendue.jpeg");

  const cible = zuk.find(moisACheval);
  if (!cible) throw new Error("aucune semaine future a cheval sur deux mois (hors Nouvel An) trouvee dans la plage etendue");
  constats.semaine_ciblee = cible.texte;
  const petitAvant = parseSmall(cible);
  constats.mois_attendus = { debut: petitAvant.md, fin: petitAvant.mf, annee: petitAvant.aa };

  const clicCree = await page.evaluate((texteCible) => {
    const th = [...document.querySelectorAll("th.kwcol")].find((t) => (t.innerText || "").replace(/\n/g, " ").trim() === texteCible);
    if (!th) return false;
    th.click(); return true;
  }, cible.texte);
  if (!clicCree) throw new Error("clic sur la case '+ KW' ciblee a echoue");
  await stabil(page);
  await bild(page, "r08-t22-c-semaine-creee-ouverte.jpeg");

  // ---- L'EN-TETE DIT LE VRAI (n164, meme etalon que K-0102, cas mois) ----
  const entete = await page.evaluate(() => {
    const sel = document.querySelector(".wp select");
    const opt = sel ? sel.selectedOptions[0] : null;
    return opt ? opt.textContent.trim() : null;
  });
  constats.entete_semaine_creee = entete;
  constats.entete_format_ok = !!(entete && /^KW\s*\d{1,2}\s*·\s*\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2}$/.test(entete));
  if (entete) {
    const m = entete.match(/(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})/);
    if (m) {
      const [, jd, md, jf, mf, aa] = m;
      constats.entete_mois_coherent_avec_uebersicht =
        md === petitAvant.md && mf === petitAvant.mf && aa === petitAvant.aa;
    }
  }

  // ---- Semaine reellement VIDE, cree par le clic (A5) ----
  const blocs = await page.evaluate(() => document.querySelectorAll(".wm-card").length);
  constats.blocs_dans_semaine_creee = blocs;

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}
