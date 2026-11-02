// ============================================================
//  V10 · R08 — n°393 : LE VERT, REJOUE A L'ECRAN DE PRODUCTION.
//
//  Rejoue EXACTEMENT le scenario qui avait mis le defaut a nu :
//  r08-test16-arbzg-uebertag-probe.mjs (K-0083, 28.08). Le Kasten Samstag
//  de P-R08-BAUSTELLE est etendu a 07:00-19:00 (12 h nettes, au-dela des
//  dix heures de l'ArbZG), P-R01-VOLLZEIT y est pose, et l'on lit DEUX
//  surfaces, pas une :
//
//    (1) LA LIGNE, au moment meme de la saisie — le chip "⚠ ArbZG"
//        (App.jsx, ligne planifiee). Muet le 28.08.
//    (2) LA CARTE DU MOSAIQUE, sans ouvrir le detail — la pastille
//        ".wm-warn". Muette le 28.08 aussi (K-0089), meme cause.
//
//  Les deux lisaient `arbzg[nom|jour]` avec le nom tel qu'ecrit, quand le
//  plan avait pose la clef en minuscules. Le correctif du n°393 les fait
//  passer par `arbzgHinweise`. Ce banc-ci n'est PAS un verdict : le
//  verdict est l'ecran, c'est pourquoi on le joue en production.
//
//  DISCIPLINE DE SOL (K-0079, K-0083, K-0089) : la ligne posee est
//  TOUJOURS une ligne NEUVE (jamais celle d'un autre tick vivant), les
//  heures d'origine sont RELUES avant d'etre changees et restaurees
//  telles quelles, et le mosaique est recompare octet pour octet.
//
//  ADAPTATION DU 03.09.2026 (nuit des 32+45 agents, 245 defauts releves,
//  73 graves K-1452..K-1524, dossier des regles clos par K-1542).
//  Quatre defauts DE L'INSTRUMENT corriges ici, aucun de l'app :
//   1. LE SOL N'ETAIT PAS RENDU EN CAS D'ERREUR. Le semis ecrit en
//      PRODUCTION (07:00-19:00 sur le Kasten Samstag) etait restaure a
//      la fin du `try` : toute panne entre l'ecriture et le nettoyage
//      (chip introuvable, mosaique muet, navigateur ferme) laissait les
//      douze heures GRAVEES dans le plan reel. La restauration est
//      passee dans un `finally`, commandee par le temoin
//      `heuresGeschrieben` — elle s'execute meme sur exception.
//   2. Helpers dupliques (`warten`, `klickTexte`, boucle d'attente du
//      menu) alors que scripts/v10/gemeinsam.mjs les porte deja
//      (`warten`, `wartenAuf`, `wartenAufMenue`, `klickText`) : la
//      boucle locale de 30 s attendait une DUREE la ou n°387 exige
//      d'attendre un FAIT.
//   3. Attentes fixes (1200 ms / 1500 ms) apres un clic de menu et
//      apres le filtre : remplacees par `wartenAuf` sur un fait rendu.
//   4. Le rapport perdait la pile de l'erreur (`e.message` seul).
//
//  FAIT NOUVEAU A CONNAITRE (Q25) : « + Mitarbeiter » ne pre-choisit
//  PLUS 100 % de SI — la ligne neuve nait vide et la carte du mosaique
//  la montre « (offen) » (App.jsx l.2127). Cette sonde ne lit ni le SI
//  ni le nom sur la carte : elle compte des CHAMPS
//  (`input[list="k2-manames"]`, deux par ligne) et lit la pastille
//  `.wm-warn` — Q25 ne la touche donc pas, mais la comparaison
//  `sol_identique` porte desormais un texte de carte qui peut contenir
//  « (offen) » tant que la ligne vit : c'est pourquoi la ligne est
//  supprimee AVANT la relecture du sol, et non apres.
//
//  Usage : node scripts/v10/oeil/r08-n393-arbzg-chip-vert-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad, warten, wartenAuf, wartenAufMenue, klickText } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-VOLLZEIT";
const HEURES_TEST = "07:00-19:00";
// Les heures d'origine du Kasten, etablies et restaurees par K-0079, K-0083 et
// K-0089. Elles servent de FILET : si un essai precedent est mort avant son
// nettoyage, le champ porte encore HEURES_TEST, et restaurer « ce qu'on a lu »
// graverait le semis dans le plan au lieu de l'effacer.
const HEURES_ORIGINE = "07:00-15:00";
// Une ligne de personne = DEUX champs sur la meme datalist (gemeldet, puis
// abgerechnet). Compter les champs pour compter les lignes, c'est compter
// double : la mesure du 29.08 a bute exactement la-dessus (0 -> 2).
const FELDER_PRO_ZEILE = 2;

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

// 03.09.2026 — `warten` et `klickTexte` etaient un troisieme exemplaire de
// ce que gemeinsam.mjs porte deja (`warten`, `klickText`, meme option
// `genau`, meme tri du plus petit element cliquable). Ils sont importes.
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });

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

/** Le mosaique, filtre sur la Baustelle : ce que la carte dit, et si elle
 *  porte la pastille d'avertissement. C'est la surface (2). */
async function mosaiqueLesen(page) {
  await klickText(page, "PLANUNG");
  await warten(500);
  await klickText(page, "Wochenplan");
  // 03.09.2026 — n°387 : on attend le FAIT (l'ecran Wochenplan porte « KW »
  // et son champ de recherche), jamais 1200 ms au hasard.
  const rendu = await wartenAuf(page, () =>
    /KW /.test(document.body.innerText)
    && [...document.querySelectorAll("input")].some((i) => (i.placeholder || "").includes("Suchen — Baustelle")), 45);
  if (!rendu) throw new Error("l'ecran Wochenplan (KW + champ « Suchen — Baustelle ») ne s'est pas rendu");
  const pose = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!pose) throw new Error("champ « Suchen — Baustelle » introuvable");
  // Le filtre a mordu quand le compteur `.wm-found` (App.jsx l.2103) est rendu.
  await wartenAuf(page, () => !!document.querySelector(".wm-found"), 20);
  return page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    // 03.09.2026 — la SEMAINE affichee se dit au rapport : cette sonde ne
    // choisit pas sa KW, elle lit celle que l'app ouvre. Sans ce releve,
    // une absence de carte ne se distinguait pas d'une mauvaise semaine.
    const kw = (document.body.innerText.match(/KW\s*\d+[^\n]*/) || [null])[0];
    if (!cible) return { gefunden: false, kw_angezeigt: kw };
    const warn = cible.querySelector(".wm-warn");
    return {
      gefunden: true,
      kw_angezeigt: kw,
      karten_gesamt: cartes.length,
      karte_texte: cible.innerText.slice(0, 200),
      warn_present: !!warn,
      warn_titel: warn ? warn.getAttribute("title") : null,
    };
  }, NOM_TEST);
}

async function detailOeffnen(page) {
  const ok = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ok) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1200);
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { am: new Date().toISOString(), erreurs_console: [] };

// 03.09.2026 — LE SOL SE REND DANS UN `finally`, JAMAIS DANS LE `try`.
// Ces trois-la vivent hors du `try` pour que le nettoyage y ait acces :
// `page` (la surface), `heuresAvant` (ce qui etait ecrit AVANT — jamais
// une valeur devinee) et `heuresGeschrieben` (le temoin : vrai des que le
// semis de douze heures est pose en production).
let page = null;
let heuresAvant = null;
let heuresGeschrieben = false;
let solGerendert = false;

/** RENDRE LE SOL : la ligne posee est retiree, puis les heures d'origine
 *  sont RE-ECRITES. Appelee sur le chemin normal ET par le `finally` si le
 *  chemin normal n'y est jamais arrive. Idempotente par `solGerendert`. */
async function solZurueckgeben() {
  if (!page || solGerendert) return;
  solGerendert = true;
  await detailOeffnen(page);
  constats.ligne_supprimee = await page.evaluate(() => {
    const inps = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
    const row = inps[inps.length - 2]?.closest("tr");
    const bouton = row ? row.querySelector(".edp-del") : null;
    if (!bouton) return false;
    bouton.click(); return true;
  });
  await warten(900);
  // Le FILET de K-0079/K-0083/K-0089 : si un essai mort a laisse HEURES_TEST
  // dans le champ, restaurer « ce qu'on a lu » graverait le semis.
  const heuresZiel = (!heuresAvant || heuresAvant === HEURES_TEST) ? HEURES_ORIGINE : heuresAvant;
  constats.heures_rendues = heuresZiel;
  constats.heures_restaurees_ecriture_ok = await setzeFeld(page, "#k2-detail input.k2-in.t", heuresZiel);
  await warten(1000);
  constats.heures_relues_apres = await page.evaluate(() => document.querySelector("#k2-detail input.k2-in.t")?.value || null);
  constats.felder_apres = await page.evaluate(() => document.querySelectorAll('#k2-detail input[list="k2-manames"]').length);
  constats.lignes_apres = constats.felder_apres / FELDER_PRO_ZEILE;
}

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  // 03.09.2026 — `wartenAufMenue` (gemeinsam.mjs, n°387) remplace la boucle
  // locale : meme fait attendu (« Mein Konto » ET « Showroom », le DERNIER
  // groupe du menu), mais un seul exemplaire dans le depot.
  if (!await wartenAufMenue(page, 45)) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  // ---- SOL AVANT : la carte du mosaique, sans violation ----
  constats.mosaique_avant = await mosaiqueLesen(page);
  if (!constats.mosaique_avant.gefunden) throw new Error(`aucune carte ${NOM_TEST} au mosaique`);
  await bild(page, "r08-n393-a-mosaique-avant.jpeg");

  await detailOeffnen(page);
  await bild(page, "r08-n393-b-detail-avant.jpeg");

  // Les heures d'ORIGINE se relisent : on ne restaure jamais une valeur devinee.
  heuresAvant = await page.evaluate(() => document.querySelector("#k2-detail input.k2-in.t")?.value || null);
  constats.heures_avant = heuresAvant;
  const felderAvant = await page.evaluate(() => document.querySelectorAll('#k2-detail input[list="k2-manames"]').length);
  constats.felder_avant = felderAvant;
  constats.lignes_avant = felderAvant / FELDER_PRO_ZEILE;

  // ---- SEMIS : douze heures, puis le candidat sur une ligne NEUVE ----
  if (!await setzeFeld(page, "#k2-detail input.k2-in.t", HEURES_TEST))
    throw new Error("champ des heures (k2-in.t) introuvable dans #k2-detail");
  // Le temoin se leve DES l'ecriture : a partir d'ici, quoi qu'il arrive,
  // le `finally` doit rendre le sol.
  heuresGeschrieben = true;
  await warten(1000);
  constats.heures_apres_extension = await page.evaluate(() => document.querySelector("#k2-detail input.k2-in.t")?.value || null);

  // TOUJOURS une ligne neuve : reutiliser une ligne existante serait ecrire
  // dans le poste d'un autre tick vivant (lecon de K-0235).
  // App.jsx l.4029 rend `+ {tt("Mitarbeiter")}` — l'innerText est bien
  // « + Mitarbeiter ». Q25 (02.09) : ce bouton ne pre-choisit plus 100 % de
  // SI ; la ligne nait vide et se lit « (offen) » sur la carte. Le compte de
  // CHAMPS ci-dessous ne depend pas de ce contenu.
  constats.ligne_ajoutee = await klickText(page, "+ Mitarbeiter");
  await warten(900);
  const felderPendant = await page.evaluate(() => document.querySelectorAll('#k2-detail input[list="k2-manames"]').length);
  if (felderPendant !== felderAvant + FELDER_PRO_ZEILE)
    throw new Error(`la ligne neuve n'est pas apparue (${felderAvant} -> ${felderPendant} champs)`);

  const nomOk = await page.evaluate((val) => {
    const inps = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
    const inp = inps[inps.length - 2];               // « gemeldet » de MA ligne
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return true;
  }, CANDIDAT);
  if (!nomOk) throw new Error("champ Gemeldet als (k2-manames) introuvable");
  await warten(1500);
  await bild(page, "r08-n393-c-candidat-pose.jpeg");

  // ---- SURFACE (1) : LE CHIP DE LA LIGNE, AU MOMENT DE LA SAISIE ----
  const releve = await page.evaluate(() => {
    const inps = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
    const row = inps[inps.length - 2]?.closest("tr");
    if (!row) return null;
    return {
      nom_lu: inps[inps.length - 2].value,
      chips: [...row.querySelectorAll(".wchip")].map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") })),
      html_row_snippet: row.innerHTML.slice(0, 1400),
    };
  });
  constats.releve_ligne = releve;
  constats.porte_a_accepte_le_nom = releve?.nom_lu === CANDIDAT;
  constats.badge_arbzg_present = !!(releve && releve.chips.some(
    (c) => /arbeitszeitgesetz/i.test(c.titre || "") || />\s*10h/i.test(c.texte || "")));

  // ---- SURFACE (2) : LA PASTILLE DU MOSAIQUE, PENDANT LA VIOLATION ----
  constats.mosaique_pendant = await mosaiqueLesen(page);
  await bild(page, "r08-n393-d-mosaique-pendant-violation.jpeg");

  // ---- NETTOYAGE : ma ligne, puis les heures d'origine ----
  await solZurueckgeben();
  await bild(page, "r08-n393-e-apres-nettoyage.jpeg");

  // ---- RE-VERIFICATION : le sol rendu tel qu'il etait ----
  constats.mosaique_apres = await mosaiqueLesen(page);
  constats.sol_identique = constats.mosaique_apres.karte_texte === constats.mosaique_avant.karte_texte;
  constats.warn_eteint_apres = constats.mosaique_apres.warn_present === false;
  await bild(page, "r08-n393-f-mosaique-reverifie.jpeg");

  constats.verdikt = {
    ligne_parle: constats.badge_arbzg_present,
    mosaique_parle: constats.mosaique_pendant.warn_present === true,
    sol_rendu: constats.sol_identique && constats.felder_apres === felderAvant,
  };

} catch (e) {
  // La PILE, pas seulement le message : un « false » nu ne dit pas ou.
  constats.erreur = String((e && e.stack) || e);
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE SOL SE REND MEME QUAND LA SONDE MEURT. Sans ceci, une
  // panne apres l'ecriture laissait 07:00-19:00 dans le plan de production.
  if (heuresGeschrieben && !solGerendert) {
    try {
      await solZurueckgeben();
      constats.sol_rendu_par_finally = true;
    } catch (e2) {
      // Jamais avale en silence : un sol non rendu est le fait le plus grave
      // que cette sonde puisse produire, il doit CRIER au rapport.
      constats.SOL_NON_RENDU = String((e2 && e2.stack) || e2);
      constats.SOL_NON_RENDU_AVERTISSEMENT =
        `le Kasten Samstag de ${NOM_TEST} porte peut-etre encore ${HEURES_TEST} — a remettre a ${HEURES_ORIGINE} a la main`;
      process.exitCode = 1;
    }
  }
  await nav.close();
  console.log(JSON.stringify(constats, null, 2));
}
