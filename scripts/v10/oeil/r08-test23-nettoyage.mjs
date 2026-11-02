// ============================================================
//  Nettoyage cible : supprime la Schulung P-R08-TEST23-SCHULUNG-SPERRE
//  laissee par r08-test23-team-vortag-probe.mjs (la confirmation
//  « OK, löschen » n'avait pas abouti dans le tick du 28.08), et reverifie
//  le plan (Sonntag desactive si vide, Samstag intact avec P-R01-VOLLZEIT
//  — le semis fixe du dossier R08).
//
//  03.09.2026 — TICK D'ADAPTATION « oeil-66 » (nuit des 32 agents de mesure
//  / 45 agents de reparation ; 245 defauts, 73 graves, K-1452..K-1524,
//  regles closes par K-1542). CE QUE CE FICHIER EST DEVENU : la sonde
//  r08-test23-team-vortag-probe.mjs nettoie desormais dans un `finally`
//  (`nettoyen()`), donc elle ne devrait PLUS rien laisser derriere elle.
//  Cet outil reste le FILET — on le lance quand le rapport de la sonde
//  porte `nettoyage.ennuis` ou `sol_rendu.schulung_supprimee: false`, et
//  quand un tick est mort si mal qu'il n'a meme pas pu ecrire son rapport.
//  L'en-tete n'est pas effacee : elle dit d'ou vient l'outil ET ce qu'il
//  fait maintenant.
//
//  CORRECTIONS DE L'INSTRUMENT le 03.09 :
//   · `klickTexte`/`warten` recopiaient `klickText`/`warten` de
//     ../gemeinsam.mjs — on importe (un helper recopie vieillit seul).
//   · la boucle de suppression tournait ses 4 tours meme quand la corbeille
//     etait introuvable : elle s'arrete maintenant au premier tour sterile
//     et NOMME pourquoi.
//   · les erreurs de console n'etaient pas relevees : une suppression qui
//     echoue cote reseau se lisait « reste: true » sans sa cause.
//   · les captures partaient dans le CWD de l'appelant → chemin ABSOLU
//     (meme famille que K-0997 : un chemin relatif fabrique des dossiers
//     parasites la ou l'on se tient).
//   · l'attente du menu (30 tours de 1 s) doublait `wartenAufMenue` de
//     gemeinsam.mjs, qui attend un FAIT (n°387) → on l'importe.
//
//  VERIFIE CONTRE src/ LE 03.09 (lecture seule) : la suppression d'une
//  Schulung appelle `frage()` SANS `wort:` (VerwaltungBereich.jsx l.538),
//  donc « OK, löschen » (libelle par defaut de Bestaetigen.jsx l.151)
//  suffit — aucun mot a taper. `.wm-card`, le placeholder
//  « Suchen — Baustelle · … » (App.jsx l.4190) et `.tbl tbody tr` tiennent.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad, klickText, warten, wartenAufMenue } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const THEMA = "P-R08-TEST23-SCHULUNG-SPERRE";
const NOM_TEST = "P-R08-BAUSTELLE";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

// 03.09 — captures en chemin ABSOLU (voir en-tete).
const BILDER = join(homedir(), "JosanV10", "bilder");
mkdirSync(BILDER, { recursive: true });
const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 });

// 03.09 — delegation a gemeinsam.mjs au lieu d'une recopie.
const klickTexte = (p, txt, opts = {}) => klickText(p, txt, opts);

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
  // 03.09 — une suppression qui echoue cote reseau se lisait « reste: true »
  // sans jamais dire pourquoi. La console est un fait du rapport.
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => constats.erreurs_console.push("PAGEERROR " + String(e).slice(0, 300)));

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // 03.09 — le bouton pouvait ne pas exister (l'ecran de connexion passe ses
  // chaines par tt, six langues) : un `.click()` sur null levait un
  // « Cannot read properties of null » qui ne disait rien du defaut reel.
  const soumis = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click(); return true;
  });
  if (!soumis) throw new Error("ecran de connexion : aucun form button[type=submit] rendu");

  // 03.09 — `wartenAufMenue` (gemeinsam.mjs, n°387 : on attend un FAIT,
  // jamais une duree) remplace la boucle recopiee de 30 tours d'une seconde.
  if (!(await wartenAufMenue(page, 45))) throw new Error("connexion master : le menu ne s'est jamais rendu");

  await klickTexte(page, "PERSONAL & KOSTEN");
  await warten(500);
  await klickTexte(page, "Schulungen", { genau: false });
  await warten(1200);
  await bild(page, "r08-nettoyage-a-avant.jpeg");

  let reste = await page.evaluate((thema) => [...document.querySelectorAll(".tbl tbody tr")].some((r) => (r.innerText || "").includes(thema)), THEMA);
  constats.presente_au_depart = reste;

  let tentatives = 0;
  while (reste && tentatives < 4) {
    tentatives++;
    const clicOk = await page.evaluate((thema) => {
      const rows = [...document.querySelectorAll(".tbl tbody tr")];
      const row = rows.find((r) => (r.innerText || "").includes(thema));
      const btn = row ? [...row.querySelectorAll("button.linkbtn")].find((b) => b.textContent.includes("🗑")) : null;
      if (!btn) return false;
      btn.click(); return true;
    }, THEMA);
    await warten(700);
    await bild(page, `r08-nettoyage-b-tentative${tentatives}-apres-clic-corbeille.jpeg`);
    // 03.09 — la boucle tournait ses 4 tours meme quand la corbeille etait
    // introuvable : quatre tours steriles qui rendaient « reste: true » sans
    // dire que le bouton n'existait pas. On s'arrete, et on le NOMME.
    if (!clicOk) {
      constats[`tentative_${tentatives}`] = { clicOk: false, confirmOk: null, reste_apres: reste };
      constats.arret = "corbeille (button.linkbtn 🗑) introuvable sur la ligne — la Schulung est peut-etre affichee hors de .tbl tbody tr";
      break;
    }
    const confirmOk = await klickTexte(page, "OK, löschen");
    await warten(1200);
    await bild(page, `r08-nettoyage-c-tentative${tentatives}-apres-confirmation.jpeg`);
    reste = await page.evaluate((thema) => [...document.querySelectorAll(".tbl tbody tr")].some((r) => (r.innerText || "").includes(thema)), THEMA);
    constats[`tentative_${tentatives}`] = { clicOk, confirmOk, reste_apres: reste };
  }
  constats.schulung_supprimee_final = !reste;
  await bild(page, "r08-nettoyage-d-final.jpeg");

  // Re-verif du plan : Sonntag doit etre revenu vide/inactif, Samstag intact.
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  await page.evaluate((placeholderBit, val) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, "Suchen — Baustelle", NOM_TEST);
  await warten(1200);
  const cartes = await page.evaluate((nom) => [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom)).map((c) => c.innerText.slice(0, 200)), NOM_TEST);
  constats.mosaik_final = cartes;
  await bild(page, "r08-nettoyage-e-mosaik-final.jpeg");

} catch (e) {
  constats.erreur = String(e && e.message || e);
  process.exitCode = 1;
} finally {
  // 03.09 — un seul endroit qui imprime, apres la fermeture : deux
  // `console.log` (un par branche) faisaient lire deux JSON au moteur quand
  // l'erreur tombait apres le premier.
  if (constats.schulung_supprimee_final !== true) process.exitCode = 1;
  await nav.close();
  console.log(JSON.stringify(constats, null, 2));
}
