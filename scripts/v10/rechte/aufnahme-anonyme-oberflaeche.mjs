// ============================================================
//  V10 · LA POURSUITE DU FAIT JUSQU'À L'ÉCRAN — Wortlaut 176.
//
//  « Une frontière ne se nomme plus seulement : elle se TRAVERSE. »
//  Fermer une porte du réseau n'est pas un fait de réseau : c'est un
//  fait qui traverse tous les écrans que cette porte servait. Quand le
//  n°366 a retiré à `anon` ses privilèges de TABLE, puis le n°367 son
//  droit d'EXÉCUTER les fonctions, la question qui reste n'est plus
//  « refuse-t-elle ? » — la sonde le mesure — mais « l'application
//  anonyme VIT-ELLE encore ? ». Un visiteur sans session doit toujours
//  voir son écran de connexion, choisir sa langue, et se faire renvoyer
//  proprement d'un lien profond. Si une seule de ces choses tombait, on
//  aurait fermé la porte sur les 69 en même temps que sur l'inconnu.
//
//  Cet outil traverse donc les écrans ANONYMES de la production, les
//  photographie, et relève pour chacun : les erreurs de console, les
//  réponses 4xx/5xx du réseau, et ce que la page AFFICHE vraiment.
//  Il n'écrit rien et n'entre aucun identifiant.
//
//  Usage : node scripts/v10/rechte/aufnahme-anonyme-oberflaeche.mjs <prefixe>
// ============================================================
import { writeFileSync } from "node:fs";
import puppeteer from "puppeteer-core";
import { chromePfad } from "../gemeinsam.mjs";

const BASE = "https://josan-cockpit.de";
const prefixe = process.argv[2] || "v10-r01-anonyme";
const ECRANS = [
  { nom: "anmeldung", chemin: "/", attendu: "l'ecran de connexion d'un visiteur sans session" },
  { nom: "lohn-lien-profond", chemin: "/lohn", attendu: "le lien profond vers l'argent, sans session" },
];

const navigateur = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars"],
});

let rouge = false;
for (const e of ECRANS) {
  const page = await navigateur.newPage();
  const console_erreurs = [], reponses = [];
  page.on("console", (m) => { if (m.type() === "error") console_erreurs.push(m.text().slice(0, 160)); });
  page.on("pageerror", (x) => console_erreurs.push(String(x).slice(0, 160)));
  page.on("response", (r) => {
    if (r.status() >= 400) reponses.push(`${r.status()} ${r.url().replace(/\?.*$/, "").slice(0, 90)}`);
  });
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(BASE + e.chemin, { waitUntil: "domcontentloaded" });
  await new Promise((r) => setTimeout(r, 2500));

  const vu = await page.evaluate(() => ({
    titre: document.title,
    champs: document.querySelectorAll("input").length,
    boutons: [...document.querySelectorAll("button")].map((b) => b.textContent.trim()).filter(Boolean).slice(0, 6),
    texte: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 160),
  }));

  const fichier = `${prefixe}-${e.nom}.jpeg`;
  writeFileSync(fichier, await page.screenshot({ type: "jpeg", quality: 88 }));
  await page.close();

  const vivant = vu.champs > 0 || vu.boutons.length > 0;
  if (!vivant || console_erreurs.length) rouge = true;
  console.log(`${vivant && !console_erreurs.length ? "vert " : "ROUGE"} ${e.nom}  (${e.attendu})`);
  console.log(`   capture     : ${fichier}`);
  console.log(`   champs/boutons : ${vu.champs} / ${vu.boutons.join(" · ") || "aucun"}`);
  console.log(`   texte lu    : ${vu.texte}`);
  console.log(`   console     : ${console_erreurs.length ? console_erreurs.join(" | ") : "MUETTE"}`);
  console.log(`   4xx/5xx     : ${reponses.length ? reponses.join(" | ") : "aucun"}`);
}

// ============================================================
//  LA FRONTIÈRE DE L'AUTHENTIFICATION, TRAVERSÉE — et ce qu'elle
//  prouve exactement, ni plus ni moins.
//
//  C'est la seule frontière qu'un retrait d'EXECUTE pouvait faire
//  tomber : `supabase_auth_admin` perd 99 fonctions avec PUBLIC, et
//  c'est lui qui exécute le hook de jeton. On soumet donc le
//  formulaire, avec une adresse en .invalid et un mot de passe faux :
//  AUCUN identifiant réel n'entre ici, et rien ne peut naître d'une
//  authentification qui échoue.
//
//  CE QUE LA MESURE PROUVE : la route d'authentification répond encore,
//  et l'écran rend son refus. CE QU'ELLE NE PROUVE PAS, et le motif est
//  écrit pour qu'on ne s'y trompe pas : le hook de jeton ne s'exécute
//  QUE sur une connexion RÉUSSIE. Un 400 ne le traverse pas. Ce qui le
//  couvre est une mesure de la base, pas de l'écran — le corps déployé
//  du hook n'appelle aucune fonction du schéma, et `supabase_auth_admin`
//  garde nominalement les deux seules qu'il pourrait vouloir. La
//  traversée complète attend une session (Q19).
// ============================================================
if (process.argv.includes("--anmeldung")) {
  const page = await navigateur.newPage();
  const erreurs = [], appels = [];
  page.on("console", (m) => { if (m.type() === "error") erreurs.push(m.text().slice(0, 160)); });
  page.on("response", (r) => { if (/\/auth\/v1\/token/.test(r.url())) appels.push(r.status()); });
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input", { timeout: 20000 });
  await new Promise((r) => setTimeout(r, 1500));
  const champs = await page.$$("input");
  if (champs.length < 2) throw new Error("le formulaire n a pas rendu ses deux champs (lu: " + champs.length + ")");
  await champs[0].type("p-sonde@josan.invalid");
  await champs[1].type("mot-de-passe-faux");
  await page.click("button[type=submit]").catch(() => { });
  await new Promise((r) => setTimeout(r, 3500));
  const vu = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200));
  writeFileSync(prefixe + "-anmeldung-refus.jpeg", await page.screenshot({ type: "jpeg", quality: 88 }));
  await page.close();
  console.log((appels.length ? "vert " : "ROUGE") + " anmeldung-refus  (la route d'authentification repond encore)");
  console.log("   POST /auth/v1/token : " + (appels.join(", ") || "AUCUN APPEL"));
  console.log("   ecran      : " + vu);
  console.log("   console    : " + (erreurs.length ? erreurs.join(" | ") : "MUETTE"));
  if (!appels.length) rouge = true;
}

await navigateur.close();
process.exitCode = rouge ? 1 : 0;
