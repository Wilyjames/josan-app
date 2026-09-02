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
//  Sortie : docs/AUTOPILOT/V10/<rapport> + code de sortie. Le NOM du
//  rapport appartient a l'APPELANT (JOSAN_V10_SCHIRM_RAPPORT), jamais a
//  SCHIRM : voir la garde plus bas (K-0087).
// ============================================================
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
import { chromePfad, serveurLocal, sitzungAmSchirm, sitzungBefund, speicherSchluessel, konsoleSortieren, RAHMEN_KONSOLE_ERWARTET } from "../gemeinsam.mjs";

// K-0395 : 90 s — au-dessus des 46-50 s mesures sous charge, sous le timeout de 20 min du couloir.
export const NAVIGATION_PLAFOND_MS = 90000;

// Le nom qui tient l'ecluse du navigateur, unique par processus : deux SCHIRM
// du meme nom se rendraient le verrou l'un de l'autre (le vol deja paye par
// la Porte, ou la sortie du second liberait la fenetre du premier).
const MOI_SCHIRM = `schirm-${process.pid}`;
// Le jeton rendu meme quand le lauf meurt mal : un SCHIRM tue au timeout ne
// confisque pas le navigateur des mesureurs pendant les 25 min du plafond.
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_SCHIRM); } catch { /* la maison a disparu */ } });
}

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const args = process.argv.slice(2);
const drapeau = (n) => args.includes(n);
const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };

const PROD = drapeau("--produktion");
const BASE = PROD ? "https://josan-cockpit.de" : lireArg("--url", "http://localhost:4173");
const FILTRE = lireArg("--filtre", "");
const PROFIL = lireArg("--profil", null);

// ============================================================
//  K-0087 (29.08) — UN RAPPORT NOMME « LETZTER-LAUF » N'APPARTIENT A
//  PERSONNE. Trois appelants ecrivaient dans le MEME fichier : la ronde
//  (couloir A, production, toutes les 10 min), la Porte en P5 (ticket
//  local) et la Porte en P7 (production). Le dernier ecrivain effacait
//  la preuve du precedent — et un verdict qu'on ne peut plus relire
//  n'est pas une preuve.
//
//  LE FAIT MESURE VA PLUS LOIN QUE L'EFFACEMENT. Le rapport de la Porte
//  du 29.08 07:09 attestait, pour SES DEUX marches, « mode PRODUKTION,
//  1 sonde jouee » — alors que P5 lance `--serveur` (donc LOKAL) et
//  qu'un lauf complet joue 35 sondes. Les deux lignes etaient la copie
//  d'un rapport ETRANGER, celui d'un tick de 02:05. La Porte ne perdait
//  pas seulement sa mesure : elle ATTESTAIT celle d'un autre sous son
//  propre nom, et aucun lecteur ne pouvait s'en apercevoir.
//
//  L'appelant nomme donc son fichier, comme l'Oeil le fait deja pour un
//  sol etranger (K-0086). Le nom est un nom de FICHIER, pas un chemin :
//  une variable d'environnement ne doit pas pouvoir faire ecrire SCHIRM
//  hors du dossier des rapports, et le refus porte son motif.
// ============================================================
const RAPPORT_DEMANDE = (process.env.JOSAN_V10_SCHIRM_RAPPORT || "").trim();
if (RAPPORT_DEMANDE && !/^[A-Za-z0-9][A-Za-z0-9._-]*[.]json$/.test(RAPPORT_DEMANDE)) {
  console.error(`SCHIRM: JOSAN_V10_SCHIRM_RAPPORT REFUSE (« ${RAPPORT_DEMANDE} ») — un nom de fichier .json simple est`
    + " attendu, jamais un chemin : le rapport s'ecrit dans docs/AUTOPILOT/V10/ et nulle part ailleurs.");
  process.exit(2);
}
const NOM_RAPPORT = RAPPORT_DEMANDE || "SCHIRM-LETZTER-LAUF.json";

const dossierProben = join(ici, "proben");
const fichiers = readdirSync(dossierProben).filter((f) => f.endsWith(".schirm.mjs")).sort();

let serveur = null;
// Le rapport porte SON nom et l'appel qui l'a produit : celui qui le
// retrouve plus tard sait de qui il est, sans avoir a le deduire du
// fichier qui le contient (K-0087).
const rapport = { joue_le: new Date().toISOString(), rapport: NOM_RAPPORT, aufruf: args.join(" "), base: BASE, mode: PROD ? "PRODUKTION" : "LOKAL", sondes: [], verdict: "VERT" };

try {
  if (drapeau("--serveur") && !PROD) serveur = await serveurLocal(repo, BASE);

  // L'ECLUSE DU NAVIGATEUR (29.08, decision de Wilfrid) — LE SCHIRM AUSSI.
  // C'est le lanceur le plus appele de la maison (dix references : la Porte
  // en P7, la ronde, les laufs). Le cabler ailleurs et pas ici laisserait
  // l'ecluse percee par sa plus grande porte : six mesureurs se relaieraient
  // proprement pendant qu'un SCHIRM ouvrirait un onzieme Chrome par-dessus.
  const jetonSchirm = await nimmWennFrei("CHROME", MOI_SCHIRM, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!jetonSchirm.genommen) {
    throw new Error("PAS PU MESURER A L'ECRAN : l'ecluse du navigateur est tenue depuis "
      + `${jetonSchirm.alterMin ?? "?"} min par ${jetonSchirm.wer ?? "un autre mesureur"}, `
      + "et 20 min d'attente n'ont pas suffi. Aucun verdict n'est rendu plutot qu'un verdict faux.");
  }
  const navigateur = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    userDataDir: PROFIL || undefined,
    // Un profil de mesure est JETABLE : il ne doit rien telecharger ni rien
    // garder (29.08 — 66 Mo de composants Chrome par couloir neuf).
    args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars", "--disable-gpu",
      "--disable-component-update", "--disk-cache-size=1", "--media-cache-size=1"],
  });

  // ============================================================
  //  n°364 · UN PROFIL N'EST PAS UNE SESSION. La garde ci-dessous ne
  //  lisait que la PRÉSENCE de --profil : un dossier de profil créé puis
  //  jamais connecté laissait les sondes « sitzung » se jouer sans
  //  authentification, et rougir à faux devant l'écran d'accueil. On lit
  //  donc la session UNE fois, ici, et son absence devient un SAUT AVEC
  //  MOTIF — un refus exige son motif.
  //
  //  n°379 · ET ON LA LIT À L'ÉCRAN, PAS DANS LE STOCKAGE. Le 28.08, ce
  //  rapport portait « profil : session VIVANTE (jeton jusqu'au …) »
  //  pendant que le lauf rougissait sur « le rôle Administrator est
  //  actif » et « la section STUNDENLÖHNE JE MITARBEITER se rend » —
  //  deux assertions qui ne peuvent être vraies hors session. Le jeton
  //  du disque survit à la session ; seule l'app peut dire si elle
  //  travaille. La page de garde est ouverte DANS LE MÊME NAVIGATEUR
  //  que les sondes : ce qu'elle mesure est ce qu'elles rencontreront.
  //  Le constat du JETON reste au rapport — le n°368 exige un sujet et
  //  une date — mais il ne décide plus rien.
  // ============================================================
  let sitzungLebt = false;
  if (PROFIL) {
    let schirm = { lebt: false, zustand: "unlesbar", grund: "profil illisible (la page n'a pas repondu)", sekunden: 0 };
    let befund = { lebt: false, motif: "jeton non relu (la page n'a pas repondu)" };
    const sonde = await navigateur.newPage();
    sonde.setDefaultNavigationTimeout(NAVIGATION_PLAFOND_MS);   // K-0395
    try {
      await sonde.goto(BASE, { waitUntil: "domcontentloaded" });
      // Le JETON se lit d'abord, a la seconde ou l'ancien garde le lisait :
      // sinon l'app, qui jette la cle des que son relevement echoue, ferait
      // disparaitre du rapport la contradiction meme que le n°379 nomme.
      await new Promise((r) => setTimeout(r, 1200));
      befund = sitzungBefund(await speicherSchluessel(sonde));
      schirm = await sitzungAmSchirm(sonde);
    } catch (e) {
      schirm = { lebt: false, zustand: "unlesbar", grund: `profil illisible : ${String(e).slice(0, 120)}`, sekunden: 0 };
    }
    await sonde.close();
    sitzungLebt = !!schirm.lebt;
    rapport.sitzung = sitzungLebt ? "VIVANTE" : "ABSENTE";
    rapport.profil = PROFIL;
    rapport.sitzung_schirm = schirm;
    rapport.sitzung_befund = befund;   // le JETON : nommé, jamais décisif (n°379)
    console.log(`  profil : ${PROFIL}`);
    console.log(`  profil : session ${sitzungLebt ? "VIVANTE" : "ABSENTE"} a l'ECRAN`
      + ` (etat « ${schirm.zustand} » apres ${schirm.sekunden} s) — ${schirm.grund}`);
    console.log(`  profil : le jeton du disque dit « ${befund.lebt ? "vivant" : "absent"} »`
      + (befund.echeance ? ` (jusqu'au ${befund.echeance})` : "")
      + ` — ${befund.motif} [n°379 : il ne decide rien]`);
  }

  // ============================================================
  //  29.08 (en jugeant K-0087) — UN FICHIER DE `proben/` POUVAIT TUER
  //  SCHIRM, ET LE FAISAIT DEPUIS UNE JOURNEE.
  //
  //  `lohn-a1-schreibrecht-cloture-rollen.schirm.mjs` n'etait pas une
  //  sonde : c'etait un lauf autonome, sans `export const probe`, dont
  //  la derniere ligne appelait `process.exit(...)`. Comme il portait le
  //  suffixe des sondes, SCHIRM l'importait — et un `process.exit` au
  //  corps d'un module s'execute A L'IMPORT. Depuis le 28.08 14:50,
  //  chaque lauf non filtre mourait la, apres CINQ sondes sur
  //  trente-cinq, AVEC LE CODE 0 et SANS ECRIRE SON RAPPORT.
  //
  //  La Porte voyait donc « P5 vert », « P7 vert », et allait lire le
  //  rapport partage — celui d'un tiers, vieux de cinq heures. C'est
  //  ainsi que K-0087 a pu rester invisible : le fichier commun tenait
  //  toujours un substitut plausible sous la main. Deux defauts qui se
  //  cachaient l'un l'autre.
  //
  //  LE CADRE SE GARDE DONC LUI-MEME, ET IL LE FAIT AVANT D'IMPORTER :
  //  une fois le module charge, il est trop tard, on ne survit pas a un
  //  `process.exit` d'autrui. Un fichier refuse rend le lauf ROUGE : un
  //  organe de mesure qui n'a pas pu tout jouer ne rend pas un vert.
  // ============================================================
  for (const f of fichiers) {
    if (FILTRE && !f.includes(FILTRE)) continue;
    const source = readFileSync(join(dossierProben, f), "utf8");
    // On lit le CODE, pas les commentaires : ce fichier-ci parle de
    // `process.exit` et d'`export const probe` dans sa propre garde, et
    // une sonde a le droit d'en parler aussi.
    const code = source.replace(/^[ \t]*[/][/].*$/gm, "");
    const tueur = /(^|[^/*A-Za-z0-9_.])process[.]exit[ \t]*[(]/m.test(code);
    if (tueur || !/export[ \t]+const[ \t]+probe[ \t]*=/.test(code)) {
      const motif = tueur
        ? "ce fichier appelle process.exit() au corps du module : l'importer TUERAIT SCHIRM en pleine course. Un lauf autonome vit dans schirm/laeufe/, pas dans schirm/proben/."
        : "ce fichier n'offre aucun `export const probe` : ce n'est pas une sonde. Un lauf autonome vit dans schirm/laeufe/.";
      console.log(`  ROUGE ${f}  REFUSE — ${motif}`);
      rapport.sondes.push({ nom: f, verdict: "ROUGE", refus_cadre: motif, assertions: [], mesures: {}, console_erreurs: [] });
      rapport.verdict = "ROUGE";
      continue;
    }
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
    // K-0395 (schirm|plafond-de-navigation) : le plafond Puppeteer par defaut
    // (30 s) est ATTEIGNABLE sous la charge reelle d'une campagne — mesure
    // 46-50 s sur domcontentloaded, 3 fois sur 3 — et franchi, la sonde meurt
    // sur sa premiere ligne sans jouer une assertion. 31 des 34 sondes s'en
    // remettaient au defaut. Le plafond se pose ICI, une fois, pour toutes ;
    // les attentes de chaque sonde restent les siennes (rendre une sonde
    // patiente peut la rendre aveugle : ce n'est pas le meme geste).
    page.setDefaultNavigationTimeout(NAVIGATION_PLAFOND_MS);
    // n°384 : une ligne de console qui ne dit pas DE QUOI elle parle ne se
    // trie pas. « Failed to load resource: net::ERR_INTERNET_DISCONNECTED »
    // est le MÊME texte pour un morceau de l'app et pour un appel à la table
    // de l'argent — deux faits sans rapport. Chrome porte l'URL dans la
    // LOCALISATION du message, jamais dans son texte : on la recopie ici, une
    // fois pour toutes les sondes, et le tri (comme le rapport) peut enfin
    // nommer ce qui est tombé. Les `muster` déjà écrits ne sont pas ancrés en
    // fin de chaîne : ils continuent de viser ce qu'ils visaient.
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const ort = (m.location() || {}).url || "";
      ligne.console_erreurs.push(m.text().slice(0, 200) + (ort ? ` @ ${ort.slice(0, 200)}` : ""));
    });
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
    // n°395 : et ce qu'aucune sonde ne provoque parce que TOUTE l'app le
    // traverse (le refus du canal temps reel) se declare au CADRE, une
    // fois, au lieu d'attendre que chacune des 29 sondes authentifiees le
    // devine. La sienne PASSE EN PREMIER : une sonde garde son motif et
    // son plafond a elle, le cadre ne les recouvre pas.
    const tri = konsoleSortieren(ligne.console_erreurs, [probe.konsoleErwartet, ...RAHMEN_KONSOLE_ERWARTET]);
    ligne.console_erreurs = tri.erreurs;
    if (tri.absorbiert.length) ligne.console_absorbiert = tri.absorbiert;
    // n°380 : le DEPASSEMENT du plafond rougit — mais sous son propre nom,
    // et par une ASSERTION, jamais par une erreur console anonyme. Une
    // sonde rouge doit toujours pouvoir dire pourquoi : c'est l'assertion
    // que le couloir A recopiera dans son constat (K-0042, `fehl: []`).
    if (tri.ueberzaehlig && tri.ueberzaehlig.length) {
      ligne.console_ueberzaehlig = tri.ueberzaehlig;
      o.ok(false, `le plafond des refus declares est franchi : ${tri.absorbiert.length + tri.ueberzaehlig.length}`
        + ` lignes visees pour un hoechstens de ${tri.ueberzaehlig[0].plafond}`
        + ` — la sonde mesure PLUS de refus qu'elle n'en declare, releve son plafond (lu: ${tri.ueberzaehlig[0].zeile})`);
    }
    // Les lignes que PERSONNE n'a declarees restent ce qu'elles ont
    // toujours ete : un fait sur la production, et un rouge sec.
    if (ligne.console_erreurs.length) { ligne.verdict = "ROUGE"; }
    if (ligne.verdict === "ROUGE") rapport.verdict = "ROUGE";
    const ratees = ligne.assertions.filter((a) => !a.ok).length;
    console.log(`  ${ligne.verdict === "ROUGE" ? "ROUGE" : "vert "} ${probe.nom}  ${ligne.assertions.length - ratees}/${ligne.assertions.length} assertions`
      + (ligne.console_erreurs.length ? ` · ${ligne.console_erreurs.length} erreurs console` : "")
      + (tri.absorbiert.length ? ` · ${tri.absorbiert.length} refus attendus absorbes` : "")
      + (ligne.console_ueberzaehlig ? ` · ${ligne.console_ueberzaehlig.length} refus AU-DELA du plafond` : ""));
    for (const a of ligne.assertions) if (!a.ok) console.log(`        NON: ${a.phrase}`);
    rapport.sondes.push(ligne);
  }
  await navigateur.close();
  gib("CHROME", MOI_SCHIRM);   // le jeton part AVEC le navigateur
} finally {
  if (serveur) serveur.kill();
}

const sortie = join(repo, "docs", "AUTOPILOT", "V10");
mkdirSync(sortie, { recursive: true });
writeFileSync(join(sortie, NOM_RAPPORT), JSON.stringify(rapport, null, 2));
console.log(`\nSCHIRM: ${rapport.verdict} (${rapport.mode}). Rapport: docs/AUTOPILOT/V10/${NOM_RAPPORT}`);
process.exitCode = rapport.verdict === "VERT" ? 0 : 1;
