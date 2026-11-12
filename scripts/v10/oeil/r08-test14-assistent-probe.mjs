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
//
//  ADAPTATION 03.09.2026 (tick oeil-57) — quatre faits neufs :
//   · L'ECLUSE DU NAVIGATEUR (29.08) manquait ici : cette sonde lancait son
//     Chrome sans prendre le jeton, donc a cote d'un autre mesureur, sur une
//     machine de 7,2 Go. Elle le prend maintenant comme ses soeurs.
//   · LA SEMAINE SE CHOISIT AVANT DE LIRE. App.jsx l.555 atterrit sur la
//     semaine du JOUR (`weekIndexForDate(..., today0())`) et la mosaique ne
//     rend QUE la semaine choisie : chercher « P-R08-BAUSTELLE » dans la
//     semaine d'atterrissage, c'est compter sur le hasard du calendrier —
//     la meme cecite que K-1414 a payee sur la barre des mois du Lohn. La
//     sonde parcourt la barre des semaines et NOMME celles qu'elle a vues.
//   · Le menu ne s'attend plus a la main : `menueBereit` (n°387) traverse
//     aussi l'ecran « Profil wählen », que la boucle locale ne voyait pas.
//   · `chaque_ligne_attenuee_porte_un_motif` ne pouvait PAS etre faux (voir
//     son commentaire) : un verdict qui ne peut pas rougir ne prouve rien.
//  Helpers locaux `warten`/`klickTexte` retires : gemeinsam.mjs les porte
//  deja (`warten`, `klickText`), au mot pres.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad, warten, klickText, menueBereit } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire) : un seul Chrome vit a
// la fois. Nom unique par processus, jeton rendu meme si la sonde meurt mal.
const MOI_CHROME = `r08-t14-assistent-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// K-0997 : un chemin d'ecriture se donne TOUJOURS en ABSOLU. Des images
// nommees « r08-t14-a-….jpeg » tombaient dans le cwd du moteur — le meme
// geste qui avait fabrique R08/ et UserswilfrJosanV10profil/ a la racine.
const BILDER = join(homedir(), "JosanV10", "bilder", "r08-t14-assistent");
mkdirSync(BILDER, { recursive: true });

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

const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

// ============================================================
//  LA SEMAINE SE CHOISIT AVANT DE LIRE (03.09.2026, oeil-57).
//
//  Meme loi que `schirm/lohn-monat-suchen.mjs` pour la barre des mois du
//  Lohn, transposee a la barre des semaines du Wochenplan — ce module-la ne
//  peut pas servir ici : il lit `.mp`/`tr.lm-row`, l'ecran de la paie. Tant
//  qu'un module partage n'existe pas pour le Wochenplan, le geste vit dans
//  les sondes qui en ont besoin (il est identique dans les deux sondes
//  test14 de ce tick — a factoriser par qui possedera un `plan-woche-suchen`).
//
//  Il rend les semaines VISITEES : un echec doit dire OU il a cherche, pas
//  accuser l'application d'avoir perdu une Baustelle.
// ============================================================
async function wocheMitBaustelleSuchen(page, nom, { max = 20 } = {}) {
  const lage = () => page.evaluate((n) => {
    const boutons = [...document.querySelectorAll(".wm-wochen button, .plan-kw button")];
    const cartes = [...document.querySelectorAll(".wm-card")];
    const kw = (document.body.innerText.match(/KW\s*\d+[^\n]*/) || [])[0] || null;
    return { kw, trouve: cartes.some((c) => (c.innerText || "").includes(n)), cartes: cartes.length, boutons: boutons.length };
  }, nom);
  const zurueck = () => page.evaluate(() => {
    // Le « ‹ » de la barre des semaines (App.jsx l.1246) : le PREMIER bouton
    // dont le texte est exactement une chevron gauche, et qui n'est pas grise.
    const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "‹");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  let e = await lage();
  const visites = [e.kw];
  for (let i = 0; i < max && !e.trouve; i++) {
    if (!(await zurueck())) break;
    await warten(700);
    e = await lage();
    visites.push(e.kw);
  }
  return { trouve: e.trouve, semaine: e.kw, cartes: e.cartes, visites };
}

const pw = geheimnis();
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}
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

  // n°387 — on attend un FAIT, et `menueBereit` sait aussi traverser l'ecran
  // « Profil wählen » : la boucle a la main d'avant s'y serait epuisee en
  // trente secondes sans jamais nommer la vraie cause.
  if (!(await menueBereit(page, 45))) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickText(page, "PLANUNG");
  await klickText(page, "Wochenplan", { genau: false });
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

  // 03.09.2026 — la recherche ne franchit PAS la semaine : elle filtre la
  // mosaique de la semaine affichee. On recule donc jusqu'a la semaine qui
  // porte la Baustelle, et on ecrit au rapport celles qu'on a regardees.
  const semaine = await wocheMitBaustelleSuchen(page, NOM_TEST);
  constats.semaine = semaine;
  if (!semaine.trouve) {
    throw new Error(`P-R08-BAUSTELLE absente des semaines regardees (${semaine.visites.join(" -> ")})`
      + " — la sonde ne conclut RIEN sur l'assistant : elle n'a pas trouve son sol.");
  }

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

  const clique = await klickText(page, "Assistent", { tag: "button" });
  if (!clique) throw new Error("clic sur le bouton Assistent a echoue");
  await warten(1000);
  await bild(page, "r08-t14-b-assistent-ouvert.jpeg");

  const releve = await page.evaluate(() => {
    const panneau = document.querySelector(".frei-list");
    if (!panneau) return null;
    const pills = [...panneau.querySelectorAll(".team-pill")];
    // 03.09.2026 — UN SEUL predicat, et les deux listes en sont le
    // complement exact. Les deux filtres d'avant n'etaient pas symetriques
    // (l'un lisait la CSS calculee seule, l'autre les deux) : une pastille
    // pouvait tomber dans les deux sacs, ou dans aucun, et les comptes ne
    // s'additionnaient plus a `total_pills`. App.jsx pose l'opacite EN LIGNE
    // (`style={{opacity:.55}}`, l.3905 et l.3913) sur les bloques et les
    // « Nicht verfügbar » ; les libres (l.3639) n'en portent aucune.
    const gedimmt = (p) => p.style.opacity === "0.55" || getComputedStyle(p).opacity === "0.55";
    const libres = pills.filter((p) => !gedimmt(p));
    const attenues = pills.filter(gedimmt);
    const ligneGesperrt = [...panneau.querySelectorAll(".fns")].map((e) => e.innerText).find((t) => t.includes("Gesperrt"));
    return {
      total_pills: pills.length,
      candidats_libres: libres.map((p) => (p.innerText || "").split("\n")[0].trim()),
      // Le NOM et le MOTIF se relevent separement : le motif d'une pastille
      // bloquee vit dans son `span.wchip` (`sperrText`), le nom dans le `<b>`.
      // Les fondre en une chaine, c'est ce qui rendait le verdict indeboutable.
      lignes_attenuees: attenues.map((p) => ({
        texte: (p.innerText || "").replace(/\n/g, " | ").trim(),
        nom: (p.querySelector("b") || {}).innerText || null,
        motif: (p.querySelector(".wchip") || {}).innerText || null,
      })),
      ligne_gesperrt: ligneGesperrt || null,
      texte_complet_panneau: panneau.innerText.slice(0, 2500),
    };
  });
  if (!releve) throw new Error("panneau .frei-list absent apres clic — l'assistant ne s'est pas ouvert");

  // 03.09.2026 — LE VERDICT QUI NE POUVAIT PAS ROUGIR. Il s'ecrivait
  //   `l.split("|").length >= 2 || l.trim().length > 0`
  // — le second terme est vrai de TOUTE ligne non vide, et une ligne vide
  // n'aurait de toute facon pas ete relevee : la condition valait `true`
  // quoi que rende l'ecran. Un instrument qui ne peut pas dire NON ne dit
  // rien quand il dit OUI, et c'est precisement l'etalon n325 (« l'assistant
  // nomme ses ecartes ET leurs motifs ») qu'il pretendait tenir.
  // Ce qu'on mesure vraiment : chaque pastille attenuee porte un nom ET un
  // motif, et le motif n'est pas le nom recopie.
  const lignesSansMotif = releve.lignes_attenuees.filter(
    (l) => !l.nom || !l.motif || l.motif.trim() === (l.nom || "").trim());
  const aucunMotifVide = lignesSansMotif.length === 0;
  const zeroMuet = /Assistent:\s*0(?!\s*·)/.test(boutonAvant.texte) && !(boutonAvant.title || "").includes("gesperrt");

  constats.test14 = {
    ...releve,
    zero_muet_detecte: zeroMuet,
    chaque_ligne_attenuee_porte_un_motif: aucunMotifVide,
    lignes_attenuees_sans_motif: lignesSansMotif,
  };

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  // Lecture seule : rien a restaurer dans l'app. Ce qui doit TOUJOURS partir,
  // c'est le navigateur et le jeton de l'ecluse — sinon le mesureur suivant
  // attend vingt minutes un Chrome qui n'existe plus.
  await nav.close();
  try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ }
}
