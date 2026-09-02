// ============================================================
//  V10 · R08 — LE DERNIER CHAINON : UN SEUL KASTEN, DEUX CARTES ?
//
//  La premiere sonde (r08-phantomkarte-probe.mjs) a prouve, hors
//  concurrence, qu'un Kasten cree par « + Baustelle » (App.jsx l.3926 ->
//  `addB`, aucun jour actif) puis NOMME depose son nom dans `titles[0]`
//  (l.2797, le seul repli possible quand aucun jour n'est actif) et
//  apparait aussitot comme une CARTE DE SCHICHT sous MONTAG, alors que
//  son propre detail n'a aucun jour (0 chip actif, 0 panneau de jour).
//
//  RESTE LE CHAINON QUI FAIT LE DOUBLON : que se passe-t-il quand on
//  choisit ENSUITE un vrai jour ? `toggleDay` (l.2833) pose `titles[d]`
//  et `days[d].uhrzeit`, mais ne RELACHE JAMAIS le repli `titles[0]`.
//  Le mosaique (l.1966) comptant `titles[d]` comme un jour actif, le
//  MEME bloc doit alors rendre DEUX cartes : la fantome sur Montag et
//  la vraie sur le jour choisi. Meme `bi`, deux cartes.
//
//  C'est exactement ce que le detail (l.3163), `toggleDay` et
//  `istLetzteSchicht` (lib/woche.js l.276) refusent de voir, tous les
//  trois ignorant `titles[d]`.
//
//  Semis P-R08-DOPPEL, supprime a la fin, sol relu.
//
//  ADAPTATION DU 03.09.2026 (nuit des 32 agents de mesure / 45 de
//  reparation, 245 defauts, 73 graves K-1452..K-1524, regles closes par
//  K-1542). Corrige DANS L'INSTRUMENT, jamais dans l'app :
//   1. LE SEMIS N'ETAIT PAS ARRACHE EN CAS D'ERREUR. L'etape 5 vivait
//      dans le `try` : une panne apres la creation de P-R08-DOPPEL
//      laissait le semis dans le plan de PRODUCTION, et avec lui la
//      carte fantome qu'il sert justement a demontrer. Passee dans un
//      `finally`, sous le temoin `semisGesaet`.
//   2. Le rapport s'ecrivait sous `process.cwd()/docs/…` : le chemin se
//      calcule maintenant depuis `import.meta.url`.
//   3. `warten` et le corps de `klickTexte` etaient un doublon de
//      scripts/v10/gemeinsam.mjs ; seule la COMPOSITION « cliquer puis
//      laisser l'ecran se taire » reste ici. La boucle de connexion de
//      40 s (une DUREE) cede a `wartenAufMenue` (un FAIT, n°387).
//   4. La boucle d'attente de l'etape 5 pouvait rendre `undefined` si
//      elle n'entrait jamais : `etape5_reste` est initialise.
//   5. Le clic d'envoi du formulaire dereferencait `null` dans la page.
//
//  SELECTEURS RELUS DANS src/ CE SOIR — tous encore vrais : `.wm-col` /
//  `.wm-d` (App.jsx l.2106-2107), `.wm-card`, `.wm-del` (l.2120),
//  `.k2-days` + `.daychip` (l.3429-3430), `.k2-day` (l.3436),
//  `.k2-name` (l.3371). `.wm-d` rend `tt(DAYS_S[d])` : la comparaison
//  du jour (« Do ») tient parce que le profil V10 lit l'allemand.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { writeFileSync } from "node:fs";
import { chromePfad, warten, wartenAufMenue, klickText } from "../gemeinsam.mjs";

// scripts/v10/oeil/<ce fichier> → la racine du depot est trois crans plus haut.
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM = process.env.R08_NOM || "P-R08-DOPPEL";
const JOUR = "Do";   // un jour qui n'est ni Montag (le repli) ni Samstag (l'heritee)

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}
const bild = (p, f) => p.screenshot({ path: f, type: "jpeg", quality: 80 });

/** Attendre que l'ecran se TAISE. 03.09.2026 : le `.catch(() => -1)` avalait
 *  l'echec de lecture — une page morte passait alors pour une page stable.
 *  Les echecs sont comptes et rendus. */
async function stabil(p, { maxS = 25, minMs = 700 } = {}) {
  await warten(minMs);
  let avant = -1, calme = 0, fehlversuche = 0;
  for (let i = 0; i < maxS && calme < 2; i++) {
    let n = -1;
    try { n = await p.evaluate(() => document.body.innerText.length); }
    catch { fehlversuche++; }
    calme = (n === avant && n > 0) ? calme + 1 : 0; avant = n;
    if (calme < 2) await warten(700);
  }
  return { ruhig: calme >= 2, laenge: avant, fehlversuche };
}
/** COMPOSITION, pas duplication : `klickText` (gemeinsam.mjs) + l'attente
 *  que l'ecran se taise, qui n'y est pas. */
async function klickTexte(p, txt) {
  const ok = await klickText(p, txt);
  if (ok) await stabil(p);
  return ok;
}
/** Les cartes du mosaique portant ce nom : jour + `bi` REEL, lu sur la
 *  fibre React de la carte (la carte porte `onClick={()=>onOpen(c.bi)}`,
 *  et `c.bi` vit dans les props du composant — aucune supposition). */
async function karten(p, nom) {
  return p.evaluate((nom) => {
    return [...document.querySelectorAll(".wm-col")].flatMap((col) => {
      const jour = ((col.querySelector(".wm-d") || {}).textContent || "?").trim();
      return [...col.querySelectorAll(".wm-card")]
        .filter((c) => (c.innerText || "").includes(nom))
        .map((c) => ({ jour, texte: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 80) }));
    });
  }, nom);
}
/** Ouvre la carte de ce jour et rend l'id du detail (`kasten-<wi>-<bi>`). */
async function biVonKarte(p, nom, jour) {
  const ok = await p.evaluate((nom, jour) => {
    const col = [...document.querySelectorAll(".wm-col")]
      .find((c) => ((c.querySelector(".wm-d") || {}).textContent || "").trim() === jour);
    const carte = col && [...col.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    if (!carte) return false;
    carte.scrollIntoView({ block: "center" }); carte.click(); return true;
  }, nom, jour);
  if (!ok) return null;
  await stabil(p);
  const r = await p.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    if (!k) return null;
    const zone = k.querySelector(".k2-days");
    return {
      id: k.id,
      nom_affiche: (k.querySelector(".k2-name") || {}).value || "",
      chips_actifs: zone ? [...zone.querySelectorAll(".daychip")].filter((c) => c.classList.contains("on")).map((c) => c.textContent.trim()) : [],
      panneaux_de_jour: k.querySelectorAll(".k2-day").length,
    };
  });
  await klickTexte(p, "Zuklappen");
  return r;
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});
const rapport = { am: new Date().toISOString(), nom: NOM, jour_choisi: JOUR, erreurs_console: [] };

// 03.09.2026 — hors du `try` pour que le `finally` puisse arracher le semis.
let page = null;
let semisGesaet = false;
let semisGeerntet = false;

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") rapport.erreurs_console.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => rapport.erreurs_console.push("PAGEERROR " + String(e).slice(0, 200)));

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]"); await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]"); await page.keyboard.sendCharacter(pw);
  const okSubmit = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click(); return true;
  });
  if (!okSubmit) throw new Error("bouton d'envoi du formulaire de connexion introuvable");
  // n°387 — le FAIT (dernier groupe du menu), jamais 40 s de duree.
  if (!await wartenAufMenue(page, 45)) throw new Error("connexion einsatzleiter impossible");

  await klickTexte(page, "PLANUNG"); await warten(500);
  await klickTexte(page, "Wochenplan"); await stabil(page);

  // 1. « + Baustelle » — un Kasten SANS jour.
  const okAdd = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")]
      .find((x) => /Baustelle/.test(x.innerText || "") && !/Schicht/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  if (!okAdd) throw new Error("bouton « + Baustelle » introuvable");
  await stabil(page);
  rapport.etape1_kasten_neuf = await page.evaluate(() => (document.querySelector("[id^='kasten-']") || {}).id || null);

  // 2. On le nomme — le repli `titles[0]` se pose.
  const okNom = await page.evaluate(() => {
    const i = document.querySelector("[id^='kasten-'] .k2-name");
    if (!i) return false;
    i.focus(); return true;
  });
  if (!okNom) throw new Error("champ .k2-name du Kasten neuf introuvable (App.jsx l.3371)");
  // Des la premiere lettre le semis vit dans le plan : le temoin se leve ICI.
  semisGesaet = true;
  await page.keyboard.type(NOM, { delay: 35 });
  await stabil(page);

  // 3. Puis on choisit un VRAI jour, par le chip — le geste normal.
  const okChip = await page.evaluate((jour) => {
    const k = document.querySelector("[id^='kasten-']");
    const chip = k && [...k.querySelectorAll(".k2-days .daychip")].find((c) => c.textContent.trim() === jour);
    if (!chip) return false; chip.scrollIntoView({ block: "center" }); chip.click(); return true;
  }, JOUR);
  if (!okChip) throw new Error(`chip du jour ${JOUR} introuvable`);
  await stabil(page);
  rapport.etape3_detail = await page.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    const zone = k.querySelector(".k2-days");
    return {
      id: k.id,
      chips_actifs: [...zone.querySelectorAll(".daychip")].filter((c) => c.classList.contains("on")).map((c) => c.textContent.trim()),
      panneaux_de_jour: k.querySelectorAll(".k2-day").length,
    };
  });
  await bild(page, "r08-p7-detail-un-seul-jour.jpeg");
  await klickTexte(page, "Zuklappen");
  await stabil(page);

  // 4. LE VERDICT : combien de cartes le mosaique montre-t-il, et pour quel `bi` ?
  rapport.etape4_cartes = await karten(page, NOM);
  await bild(page, "r08-p8-un-kasten-deux-cartes.jpeg");
  rapport.etape4_identite = [];
  for (const c of rapport.etape4_cartes) {
    rapport.etape4_identite.push({ jour: c.jour, detail: await biVonKarte(page, NOM, c.jour) });
  }

  // 5. Sol rendu.
  await solZurueckgeben();
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE SOL SE REND MEME QUAND LA SONDE MEURT.
  if (semisGesaet && !semisGeerntet) {
    try {
      await solZurueckgeben();
      rapport.sol_rendu_par_finally = true;
    } catch (e2) {
      rapport.SOL_NON_RENDU = String((e2 && e2.stack) || e2);
      rapport.SOL_NON_RENDU_AVERTISSEMENT =
        `le semis ${NOM} vit peut-etre encore dans le Wochenplan de production — a supprimer a la main (mot LÖSCHEN)`;
      process.exitCode = 1;
    }
  }
  await nav.close();
}

writeFileSync(join(REPO, "docs", "AUTOPILOT", "V10", "R08-PHANTOMKARTE-2.json"), JSON.stringify(rapport, null, 2), "utf8");
console.log(JSON.stringify(rapport, null, 2));

/** ARRACHER LE SEMIS par la cascade normale (mot LÖSCHEN exige) et relire le
 *  sol. Idempotente par `semisGeerntet` — chemin normal ET `finally`. */
async function solZurueckgeben() {
  if (!page || semisGeerntet) return;
  semisGeerntet = true;
  rapport.etape5_croix_cliquee = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    const x = carte && carte.querySelector(".wm-del");
    if (!x) return false;
    x.scrollIntoView({ block: "center" }); x.click(); return true;
  }, NOM);
  await stabil(page, { minMs: 500 });
  rapport.etape5_boite = await page.evaluate(() => {
    const m = document.querySelector(".modal-bg .modal");
    return m ? (m.innerText || "").replace(/\s+/g, " ").trim().slice(0, 220) : null;
  });
  await page.evaluate(() => {
    const inp = document.querySelector(".modal-bg .modal input[placeholder]");
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, "LÖSCHEN"); inp.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await warten(400);
  await page.evaluate(() => {
    const m = document.querySelector(".modal-bg .modal");
    const b = m && [...m.querySelectorAll("button")].find((x) => /löschen|OK/i.test(x.innerText || "") && !x.disabled);
    if (b) b.click();
  });
  await stabil(page);
  // Si le repli restait ailleurs, une carte survivrait : on relit tout.
  // `etape5_reste` est initialise — la boucle bornee pouvait le laisser absent.
  rapport.etape5_reste = null;
  for (let i = 0; i < 10; i++) {
    rapport.etape5_reste = await karten(page, NOM);
    if (!rapport.etape5_reste.length) break;
    await warten(1000);
  }
  await bild(page, "r08-p9-sol-rendu.jpeg");
  rapport.contre_epreuve_heritee = await karten(page, "P-R08-BAUSTELLE");
}
