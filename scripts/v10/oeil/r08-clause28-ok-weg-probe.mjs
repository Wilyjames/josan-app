// ============================================================
//  V10 · R08 — L'ENTREE 28 PAR SON CHEMIN « OK », JOUEE A L'ECRAN.
//
//  CE QUE CETTE SONDE PAIE. K-0448 (29.08) a prouve a l'ecran le chemin
//  ANNULER de l'entree 28 (« au clic sur la croix de la miniature d'une
//  Schicht, un message doit apparaitre ; si OK, la Schicht est
//  supprimee ») et a laisse le chemin OK sans preuve propre. Elle avait
//  essaye, et son essai s'est retourne contre elle : elle a joue sur le
//  fixture PARTAGE P-R08-BAUSTELLE, cite par une vingtaine de sondes
//  committees, et l'a detruit — il a fallu le recreer a la main. Son
//  `reste_ouvert` dicte donc trois conditions, et elles sont tenues ici :
//    (1) un Kasten JETABLE, d'un nom que rien d'autre ne cite ;
//    (2) une seule session de navigateur continue, pour ne pas confondre
//        un rechargement de page avec un defaut de l'application ;
//    (3) le sol rendu dans un `finally`, quoi qu'il arrive.
//
//  LE PIEGE DE L'ENTREE 28, ET POURQUOI IL FAUT DEUX JOURS. Supprimer
//  la DERNIERE Schicht d'un Kasten ne suit pas l'entree 28 mais la
//  cascade des entrees 40/77 : `delSchicht` route vers `delB`
//  (App.jsx l.2949) quand `istLetzteSchicht` est vrai. Une sonde qui
//  poserait un seul jour ne mesurerait donc JAMAIS l'entree 28 — elle
//  mesurerait sa voisine en croyant la tenir. Ce Kasten porte deux
//  jours actifs : le jour B se supprime par l'entree 28, le jour A
//  survit, et c'est cette survie qui est le verdict.
//
//  L'OBSERVATION ETRANGE DE K-0448, REJOUEE ICI. Elle avait vu, sur un
//  Kasten a deux jours actifs, DEUX cartes portant chacune la marque
//  « derniere Schicht du Kasten » — ce que le code interdit
//  (`istLetzteSchicht`, lib/woche.js l.311, est faux des qu'un autre
//  jour porte des donnees). Elle n'avait pas pu trancher entre un
//  artefact de sa methode, une ecriture concurrente et un vrai defaut,
//  et s'est interdit de deposer un n<NNN> sans preuve. Cette sonde LIT
//  la marque (`.wm-del.kaskade`, App.jsx l.2210) sur chaque carte, avant
//  et apres, et la rend en clair : le fait sera tranche par la lecture,
//  pas par l'impression.
//
//  Le mot de passe du compte de role vient du coffre DPAPI
//  (rollen-konten.mjs), en memoire seulement.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad, warten, wartenAufMenue, klickText } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// 03.09.2026 — L ECLUSE DU NAVIGATEUR (banc v10.ecluse-navigateur ①) : un seul
// Chrome a la fois dans la maison ; le jeton part aussi si la sonde meurt mal.
const MOI_CHROME = "r08-probe-" + process.pid;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";

// UN NOM QUE RIEN NE CITE (verifie par grep sur scripts/, docs/ et src/
// avant d'ecrire ce fichier) — la condition (1) de K-0448. Il ne doit
// JAMAIS devenir un fixture partage : cette sonde l'arrache en sortant.
const NOM = process.env.R08_NOM || "P-K28-OK-WEG";
// Ni Montag (le jour du repli de nom), ni Samstag (celui de la Baustelle
// heritee), ni Donnerstag (celui de P-R08-DOPPEL) : deux jours a nous.
const JOUR_A = "Di";
const JOUR_B = "Mi";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}
const bild = (p, f) => p.screenshot({ path: join(REPO, "docs", "AUTOPILOT", "V10", f), type: "jpeg", quality: 80 });

/** Attendre que l'ecran se TAISE (jamais un delai fixe). Les echecs de
 *  lecture sont COMPTES : une page morte ne doit pas passer pour calme. */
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
const klickTexte = async (p, txt) => { const ok = await klickText(p, txt); if (ok) await stabil(p); return ok; };

/** LES CARTES DU MOSAIQUE QUI PORTENT CE NOM, avec la marque que la
 *  croix affiche. `kaskade` (App.jsx l.2210) dit que le geste partira
 *  vers `delB` et non vers l'entree 28 : c'est exactement ce que
 *  K-0448 a vu deux fois et n'a pas pu expliquer. */
async function karten(p, nom) {
  return p.evaluate((nom) => [...document.querySelectorAll(".wm-col")].flatMap((col) => {
    const jour = ((col.querySelector(".wm-d") || {}).textContent || "?").trim();
    return [...col.querySelectorAll(".wm-card")]
      .filter((c) => (c.innerText || "").includes(nom))
      .map((c) => {
        const x = c.querySelector(".wm-del");
        return {
          jour,
          texte: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90),
          croix_presente: !!x,
          marque_kaskade: !!(x && x.classList.contains("kaskade")),
          croix_titre: (x && x.getAttribute("title")) || null,
        };
      });
  }), nom);
}

/** LA BOITE OUVERTE, LUE DANS LE DOM — jamais au texte visible seul :
 *  les deux boites de ce geste (entree 28 et cascade 40/77) se
 *  ressemblent a l'oeil et se distinguent par leur titre et par le
 *  libelle de leur bouton. */
async function boite(p) {
  return p.evaluate(() => {
    const m = document.querySelector(".modal-bg .modal");
    if (!m) return null;
    return {
      texte: (m.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300),
      boutons: [...m.querySelectorAll("button")].map((b) => ({
        label: (b.innerText || "").replace(/\s+/g, " ").trim(), desactive: !!b.disabled,
      })),
      champ_de_mot: !!m.querySelector("input[placeholder]"),
    };
  });
}

const clicCroix = (p, nom, jour) => p.evaluate((nom, jour) => {
  const col = [...document.querySelectorAll(".wm-col")]
    .find((c) => ((c.querySelector(".wm-d") || {}).textContent || "").trim() === jour);
  const carte = col && [...col.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
  const x = carte && carte.querySelector(".wm-del");
  if (!x) return false;
  x.scrollIntoView({ block: "center" }); x.click(); return true;
}, nom, jour);

const pw = geheimnis();
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l ecluse est tenue depuis "
    + (j.alterMin ?? "?") + " min par " + (j.wer ?? "un autre mesureur"));
}
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});
const rapport = { am: new Date().toISOString(), nom: NOM, jour_a: JOUR_A, jour_b: JOUR_B, erreurs_console: [] };
let page = null, semisGesaet = false, semisGeerntet = false;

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
    if (!b) return false; b.click(); return true;
  });
  if (!okSubmit) throw new Error("bouton d'envoi du formulaire de connexion introuvable");
  if (!await wartenAufMenue(page, 45)) throw new Error("connexion einsatzleiter impossible");

  await klickTexte(page, "PLANUNG"); await warten(500);
  await klickTexte(page, "Wochenplan"); await stabil(page);

  // ── 1. LE SEMIS : un Kasten neuf, nomme, a DEUX jours actifs ──────────
  const okAdd = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")]
      .find((x) => /Baustelle/.test(x.innerText || "") && !/Schicht/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  if (!okAdd) throw new Error("bouton « + Baustelle » introuvable");
  await stabil(page);

  const okNom = await page.evaluate(() => {
    const i = document.querySelector("[id^='kasten-'] .k2-name");
    if (!i) return false; i.focus(); return true;
  });
  if (!okNom) throw new Error("champ .k2-name du Kasten neuf introuvable");
  semisGesaet = true;                      // des la premiere lettre, le semis vit
  await page.keyboard.type(NOM, { delay: 35 });
  await stabil(page);

  for (const jour of [JOUR_A, JOUR_B]) {
    const ok = await page.evaluate((j) => {
      const k = document.querySelector("[id^='kasten-']");
      const chip = k && [...k.querySelectorAll(".k2-days .daychip")].find((c) => c.textContent.trim() === j);
      if (!chip) return false; chip.scrollIntoView({ block: "center" }); chip.click(); return true;
    }, jour);
    if (!ok) throw new Error(`chip du jour ${jour} introuvable`);
    await stabil(page);
  }
  rapport.etape1_detail = await page.evaluate(() => {
    const k = document.querySelector("[id^='kasten-']");
    const zone = k && k.querySelector(".k2-days");
    return k ? {
      id: k.id,
      chips_actifs: zone ? [...zone.querySelectorAll(".daychip")].filter((c) => c.classList.contains("on")).map((c) => c.textContent.trim()) : [],
      panneaux_de_jour: k.querySelectorAll(".k2-day").length,
    } : null;
  });
  await bild(page, "v10-r08-c28ok-1-detail-deux-jours.jpeg");
  await klickTexte(page, "Zuklappen");
  await stabil(page);

  // ── 2. ETAT A : deux cartes, et AUCUNE ne doit se dire « derniere » ───
  rapport.etatA_cartes = await karten(page, NOM);
  await bild(page, "v10-r08-c28ok-2-etatA-deux-cartes.jpeg");

  // ── 3. LA CROIX DU JOUR B — la boite de l'entree 28 doit s'ouvrir ─────
  rapport.etape3_croix_cliquee = await clicCroix(page, NOM, JOUR_B);
  if (!rapport.etape3_croix_cliquee) throw new Error(`croix de la carte ${JOUR_B} introuvable`);
  await stabil(page, { minMs: 500 });
  rapport.etape3_boite = await boite(page);
  await bild(page, "v10-r08-c28ok-3-boite-ouverte.jpeg");

  // ── 4. LE CHEMIN « OK » — celui que K-0448 n'a jamais pu conclure ─────
  rapport.etape4_ok_clique = await page.evaluate(() => {
    const m = document.querySelector(".modal-bg .modal");
    const b = m && [...m.querySelectorAll("button")].find((x) => /Schicht löschen/i.test(x.innerText || "") && !x.disabled);
    if (!b) return null;
    b.click(); return (b.innerText || "").replace(/\s+/g, " ").trim();
  });
  await stabil(page);

  // ── 5. ETAT B : le jour B est parti, le jour A a survecu ──────────────
  rapport.etatB_cartes = await karten(page, NOM);
  rapport.etatB_boite_restante = await boite(page);
  await bild(page, "v10-r08-c28ok-4-etatB-apres-ok.jpeg");

  rapport.verdict = {
    A_deux_cartes: rapport.etatA_cartes.length === 2,
    A_aucune_marque_kaskade: rapport.etatA_cartes.every((c) => !c.marque_kaskade),
    boite_est_celle_de_lentree_28: !!(rapport.etape3_boite
      && /Schicht/i.test(rapport.etape3_boite.texte)
      && !/vollständig/i.test(rapport.etape3_boite.texte)
      && !rapport.etape3_boite.champ_de_mot),
    ok_clique: !!rapport.etape4_ok_clique,
    B_une_seule_carte: rapport.etatB_cartes.length === 1,
    B_jour_survivant: (rapport.etatB_cartes[0] || {}).jour || null,
    B_survivant_est_le_jour_A: (rapport.etatB_cartes[0] || {}).jour === JOUR_A,
    B_survivant_porte_la_marque_kaskade: !!(rapport.etatB_cartes[0] || {}).marque_kaskade,
  };

  await solZurueckgeben();
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
  process.exitCode = 1;
} finally {
  if (semisGesaet && !semisGeerntet) {
    try { await solZurueckgeben(); rapport.sol_rendu_par_finally = true; }
    catch (e2) {
      rapport.SOL_NON_RENDU = String((e2 && e2.stack) || e2);
      rapport.SOL_NON_RENDU_AVERTISSEMENT =
        `le semis ${NOM} vit peut-etre encore dans le Wochenplan de production — a supprimer a la main (mot LÖSCHEN)`;
      process.exitCode = 1;
    }
  }
  await nav.close();
}

writeFileSync(join(REPO, "docs", "AUTOPILOT", "V10", "R08-CLAUSE28-OK-WEG.json"), JSON.stringify(rapport, null, 2), "utf8");
console.log(JSON.stringify(rapport, null, 2));

/** ARRACHER LE SEMIS. Il ne reste qu'un jour : la croix part donc vers la
 *  cascade (entrees 40/77), qui exige le mot LÖSCHEN. Idempotente par
 *  `semisGeerntet` — chemin normal ET `finally`. Le sol relu apres coup :
 *  une carte survivante serait un semis abandonne en production. */
async function solZurueckgeben() {
  if (!page || semisGeerntet) return;
  semisGeerntet = true;
  const restantes = await karten(page, NOM);
  for (const c of restantes) {
    if (!await clicCroix(page, NOM, c.jour)) continue;
    await stabil(page, { minMs: 500 });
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
  }
  rapport.etatAprime_reste = await karten(page, NOM);
  rapport.sol_rendu = (rapport.etatAprime_reste || []).length === 0;
  await bild(page, "v10-r08-c28ok-5-sol-rendu.jpeg");
}
