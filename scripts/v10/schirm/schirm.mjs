// ============================================================
//  V10 · SCHIRM — le troisième étage du banc (KONZEPT-V10.md, ch. 4.1) :
//  les preuves d'écran REJOUABLES. Là où UNIT prouve la fonction et
//  KETTE la chaîne, SCHIRM rejoue le geste à l'écran et relit les
//  chiffres — en minutes, en local, à zéro token.
//
//  LE CONTRAT D'UNE SONDE (fichier scripts/v10/schirm/proben/*.schirm.mjs) :
//    export const probe = {
//      nom: "anmeldung-sprachen",         // court, unique, kebab
//      braucht: "oeffentlich",            // ou "sitzung" (écran authentifié)
//      origine: "n<NNN> | TEST <n> | loi", // d'où vient le SOLL
//      joue: async (page, o) => { ... }   // le geste et les lectures
//    };
//  Les outils `o` : o.ok(condition, "phrase du verdict") consigne une
//  assertion ; o.mesure("nom", valeur) consigne un fait chiffré ;
//  o.base est l'URL servie. Une sonde ne SÈME rien et ne détruit rien :
//  les sondes qui exigent un semis appartiennent à la campagne, pas au
//  cadre (le sol rendu reste une affaire de worker, pas de script muet).
//
//  DOCTRINE DU VERDICT : un lauf sur le build local (--serveur) est un
//  TICKET ; seul un lauf --produktion, lu sur josan-cockpit.de, vaut
//  preuve de production — et il est en LECTURE : les sondes publiques
//  n'écrivent rien, les sondes "sitzung" ne tournent qu'avec --profil
//  (le profil propre de la V10, jamais celui de la campagne).
//
//  Usage :
//    node scripts/v10/schirm/schirm.mjs --serveur              (build local)
//    node scripts/v10/schirm/schirm.mjs --produktion           (lecture prod)
//    node scripts/v10/schirm/schirm.mjs --serveur --filtre anmeldung
//  Sortie : docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json + code de sortie.
// ============================================================
import { readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import { chromePfad, serveurLocal, sitzungBefund, speicherSchluessel, konsoleSortieren } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const args = process.argv.slice(2);
const drapeau = (n) => args.includes(n);
const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };

const PROD = drapeau("--produktion");
const BASE = PROD ? "https://josan-cockpit.de" : lireArg("--url", "http://localhost:4173");
const FILTRE = lireArg("--filtre", "");
const PROFIL = lireArg("--profil", null);

const dossierProben = join(ici, "proben");
const fichiers = readdirSync(dossierProben).filter((f) => f.endsWith(".schirm.mjs")).sort();

let serveur = null;
const rapport = { joue_le: new Date().toISOString(), base: BASE, mode: PROD ? "PRODUKTION" : "LOKAL", sondes: [], verdict: "VERT" };

try {
  if (drapeau("--serveur") && !PROD) serveur = await serveurLocal(repo, BASE);

  const navigateur = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    userDataDir: PROFIL || undefined,
    args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars"],
  });

  // ============================================================
  //  n°364 · UN PROFIL N'EST PAS UNE SESSION. La garde ci-dessous ne
  //  lisait que la PRÉSENCE de --profil : un dossier de profil créé puis
  //  jamais connecté laissait les sondes « sitzung » se jouer sans
  //  authentification, et rougir à faux devant l'écran d'accueil. On lit
  //  donc la session UNE fois, ici, et son absence devient un SAUT AVEC
  //  MOTIF — un refus exige son motif.
  // ============================================================
  let sitzungLebt = false;
  if (PROFIL) {
    // n°368 : le rapport nommait l'état sans jamais nommer son sujet.
    // Il porte desormais le PROFIL lu, l'échéance du jeton et le motif :
    // « VIVANTE » et « ABSENTE » écrits le même jour sur deux lignes ne
    // laissent plus le lecteur deviner s'il s'agit du même profil.
    let befund = { lebt: false, motif: "profil illisible (la page n'a pas repondu)" };
    const sonde = await navigateur.newPage();
    try {
      await sonde.goto(BASE, { waitUntil: "domcontentloaded" });
      await new Promise((r) => setTimeout(r, 1200));
      befund = sitzungBefund(await speicherSchluessel(sonde));
    } catch (e) {
      befund = { lebt: false, motif: `profil illisible : ${String(e).slice(0, 120)}` };
    }
    await sonde.close();
    sitzungLebt = !!befund.lebt;
    rapport.sitzung = sitzungLebt ? "VIVANTE" : "ABSENTE";
    rapport.profil = PROFIL;
    rapport.sitzung_befund = befund;
    console.log(`  profil : ${PROFIL}`);
    console.log(`  profil : session ${sitzungLebt ? "VIVANTE" : "ABSENTE"}`
      + (befund.echeance ? ` (jeton jusqu'au ${befund.echeance})` : "")
      + ` — ${befund.motif}`);
  }

  for (const f of fichiers) {
    if (FILTRE && !f.includes(FILTRE)) continue;
    const { probe } = await import(pathToFileURL(join(dossierProben, f)).href);
    const ligne = { nom: probe.nom, origine: probe.origine || "", verdict: "VERT", assertions: [], mesures: {}, console_erreurs: [] };

    if (probe.braucht === "sitzung" && (!PROFIL || !sitzungLebt)) {
      ligne.verdict = "UEBERSPRUNGEN";
      ligne.motif = PROFIL
        ? "sonde d'ecran authentifie, le profil fourni ne porte AUCUNE session (n°364) : le geste d'anmeldung reste a faire"
        : "sonde d'ecran authentifie, aucun --profil fourni (jamais celui de la campagne)";
      rapport.sondes.push(ligne);
      console.log(`  saut  ${probe.nom}  (${ligne.motif})`);
      continue;
    }

    // n°376 (27.08 soir, Q20 branche b) : « oeffentlich » veut dire ce
    // qu'un VISITEUR ANONYME voit — jamais un onglet de plus dans le
    // navigateur du profil. Tant que --profil restait absent des courses
    // de production, les deux se confondaient (aucune session nulle
    // part). Le brancher pour P7 (n°180) a fait mentir lohn-ohne-sitzung
    // en direct : sa page HERITAIT la session du profil (meme navigateur,
    // memes cookies), et « sans session, le lien profond rend le
    // formulaire » devenait faux — mesure en production, PORTE ROUGE.
    // Chaque sonde « oeffentlich » recoit donc son propre contexte
    // isole, sans aucun cookie du profil, quelle que soit la sonde et
    // quel que soit --profil ; « sitzung » seule partage le navigateur
    // du profil, qui est tout son sens.
    const contexteIsole = probe.braucht === "oeffentlich" ? await navigateur.createBrowserContext() : null;
    const page = contexteIsole ? await contexteIsole.newPage() : await navigateur.newPage();
    page.on("console", (m) => { if (m.type() === "error") ligne.console_erreurs.push(m.text().slice(0, 200)); });
    page.on("pageerror", (e) => ligne.console_erreurs.push(String(e).slice(0, 200)));
    await page.setViewport({ width: 1280, height: 900 });

    const o = {
      base: BASE,
      ok: (cond, phrase) => { ligne.assertions.push({ ok: !!cond, phrase }); if (!cond) ligne.verdict = "ROUGE"; },
      mesure: (nom, valeur) => { ligne.mesures[nom] = valeur; },
      attendre: (ms) => new Promise((r) => setTimeout(r, ms)),
    };
    try {
      await probe.joue(page, o);
    } catch (e) {
      ligne.verdict = "ROUGE";
      ligne.assertions.push({ ok: false, phrase: `exception: ${String(e).slice(0, 200)}` });
    }
    await page.close();
    if (contexteIsole) await contexteIsole.close();
    // n°365 : une sonde qui PROUVE un refus provoque elle-meme des lignes
    // rouges (« 401 »). Elle peut les declarer — avec leur motif et leur
    // plafond — et elles restent alors AU RAPPORT, absorbees, jamais jetees.
    // Tout ce qui n'est pas declare rougit exactement comme avant.
    const tri = konsoleSortieren(ligne.console_erreurs, probe.konsoleErwartet);
    ligne.console_erreurs = tri.erreurs;
    if (tri.absorbiert.length) ligne.console_absorbiert = tri.absorbiert;
    if (ligne.console_erreurs.length) { ligne.verdict = "ROUGE"; }
    if (ligne.verdict === "ROUGE") rapport.verdict = "ROUGE";
    const ratees = ligne.assertions.filter((a) => !a.ok).length;
    console.log(`  ${ligne.verdict === "ROUGE" ? "ROUGE" : "vert "} ${probe.nom}  ${ligne.assertions.length - ratees}/${ligne.assertions.length} assertions`
      + (ligne.console_erreurs.length ? ` · ${ligne.console_erreurs.length} erreurs console` : "")
      + (tri.absorbiert.length ? ` · ${tri.absorbiert.length} refus attendus absorbes` : ""));
    for (const a of ligne.assertions) if (!a.ok) console.log(`        NON: ${a.phrase}`);
    rapport.sondes.push(ligne);
  }
  await navigateur.close();
} finally {
  if (serveur) serveur.kill();
}

const sortie = join(repo, "docs", "AUTOPILOT", "V10");
mkdirSync(sortie, { recursive: true });
writeFileSync(join(sortie, "SCHIRM-LETZTER-LAUF.json"), JSON.stringify(rapport, null, 2));
console.log(`\nSCHIRM: ${rapport.verdict} (${rapport.mode}). Rapport: docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json`);
process.exitCode = rapport.verdict === "VERT" ? 0 : 1;
