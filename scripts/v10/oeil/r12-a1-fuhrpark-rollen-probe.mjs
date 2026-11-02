// ============================================================
//  V10 · R12 · A1 — LA MATRICE DES RÔLES DU FUHRPARK, À L'ÉCRAN.
//
//  Dossier R12, rubrique A1 : "Qui assigne, qui reprend, qui lit (le
//  Kraftstoff-Manager en lecture seule, 23), qui fait le protocole
//  self-service ; ecran ET reseau." Cette sonde prend la moitié
//  structurelle (qui ÉCRIT, qui LIT SEULEMENT), sur le modèle déjà
//  éprouvé par lohn-a1-schreibrecht-cloture-rollen.schirm.mjs (K-0099,
//  K-0107) : lire l'état RENDU du DOM (fieldset[disabled], le bandeau
//  "Nur-Lese-Zugriff"), jamais muter une donnée réelle. Le réseau
//  (une écriture refusée par l'écran mais acceptée par la base) reste
//  hors de cette sonde, comme pour le précédent de Lohn — à mesurer
//  par un futur tick, jamais par un PATCH brut.
//
//  MÉCANISME LU (FuhrparkBereich.jsx l.1518-1549 au 03.09.2026 — les lignes
//  portaient l.1440-1469, le fichier a grandi ; le FAIT ne bouge pas) :
//  nurLesen = !darfFuhrparkSchreiben(drole). Si nurLesen, TOUT le contenu du
//  Fuhrpark est enveloppé dans <fieldset disabled> et un bandeau
//  "Nur-Lese-Zugriff: Du siehst den kompletten Fuhrpark, kannst aber
//  nichts ändern." apparaît. Sinon, rien de tout cela n'est rendu.
//
//  TROIS RÔLES (rollen-konten.mjs, étendu ce tick) :
//    · fuhrpark      — FUHRPARK_SCHREIBT le nomme → ÉCRIT (pas de
//                      fieldset disabled, pas de bandeau)
//    · kraftstoff    — Wortlaut 23 → LECTURE SEULE (fieldset disabled
//                      + bandeau, sur TOUTES les vues fz*)
//    · einsatzleiter — Wortlaut 11 → ACCÈS mais PAS dans
//                      FUHRPARK_SCHREIBT → LECTURE SEULE aussi (menu
//                      présent, contenu grisé)
//
//  --- 03.09.2026, tick d'ADAPTATION (nuit des 32 mesureurs, registre
//  K-1452..K-1524 ; dossier des regles clos par K-1542). Ce que ce tick
//  a corrige DANS L'INSTRUMENT, sans toucher a ce qu'il mesure :
//    · K-0997 — le profil Chrome jetable etait pris dans `tmpdir()`.
//      La maison n'a qu'un seul endroit pour un profil de navigateur :
//      un chemin ABSOLU sous ~/JosanV10/couloirs (profil-couloir.mjs
//      l.34, baumbewegung.mjs l.75). Un profil ailleurs echappe au
//      balayage des couloirs et s'entasse. Il est desormais pose LA,
//      et RETIRE dans le `finally` — un couloir par role, jamais un
//      couloir orphelin.
//    · Un `catch` qui avalait la CAUSE : les cinq essais de lancement
//      de Chrome jetaient a la fin « Chrome ne se lance pas apres 5
//      essais », sans la raison. La derniere erreur est rendue.
//    · `querySelector("form button[type=submit]").click()` mourait en
//      « Cannot read properties of null » quand l'ecran de connexion
//      n'etait pas encore rendu — un message qui ne dit rien. L'ecran
//      de connexion passe toutes ses chaines par `tt` (six langues) :
//      la sonde ne s'accroche donc qu'a des selecteurs de TYPE, jamais
//      a un libelle, et elle nomme ce qui manque.
//    · 03.09, MATIN — `[data-view]` ET `[data-v]` N'EXISTENT NULLE PART
//      DANS src (mesure du jour : `grep -rn "data-view|data-v=" src/`
//      rend ZERO ligne). L'ouverture d'une vue les essayait d'abord :
//      un attribut mort n'est pas un selecteur de repli, c'est une
//      promesse. Le menu est bati sur des LIBELLES (App.jsx l.1362 pour
//      le groupe FUHRPARK) — c'est eux, et eux seuls, qu'on cherche.
//    · Q20 (03.09) : les droits se relisent A CHAQUE CHANGEMENT D'ECRAN.
//      Cette sonde ouvre TROIS vues d'affilee sous la meme session : si
//      la relecture se perdait en chemin, le bandeau et le fieldset
//      disparaitraient a la deuxieme vue. Le `every()` du verdict le dit
//      deja — il exige les trois, pas la premiere.
//
//  Usage : node scripts/v10/oeil/r12-a1-fuhrpark-rollen-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// K-0997 : un profil Chrome se donne TOUJOURS en chemin ABSOLU sous
// ~/JosanV10/couloirs. Un chemin relatif (ou un tmpdir de passage) a
// deja fabrique R08/ et UserswilfrJosanV10profil/ a la racine du depot.
const couloir = (marke) => join(homedir(), "JosanV10", "couloirs", "r12-a1-" + marke + "-" + process.pid);

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

async function naviLancen(marke) {
  let derniere = null;
  for (let essai = 1; essai <= 5; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 180000,
        userDataDir: couloir(marke) + "-" + essai,
        args: ["--no-first-run", "--no-sandbox"],
        defaultViewport: { width: 1440, height: 1000 },
      });
    } catch (e) {
      derniere = e;
      console.log("  lancement Chrome, essai " + essai + "/5 : " + String(e).slice(0, 110));
      await new Promise((s) => setTimeout(s, 6000));
    }
  }
  // La CAUSE se transmet : « Chrome ne se lance pas » sans le pourquoi
  // a deja coute une nuit de relance a l'aveugle.
  throw new Error("Chrome ne se lance pas apres 5 essais — derniere cause : "
    + String((derniere && derniere.message) || derniere).slice(0, 200));
}

// Le couloir se rend comme le sol se rend : ce que la sonde a pose, elle
// le retire, meme quand elle meurt. Un retrait qui echoue (Chrome tient
// encore le dossier) n'est pas avale : il est NOMME dans le rapport.
const couloirsRestants = [];
function couloirRaeumen(marke) {
  for (let essai = 1; essai <= 5; essai++) {
    const p = couloir(marke) + "-" + essai;
    try {
      rmSync(p, { recursive: true, force: true });
    } catch (e) {
      couloirsRestants.push({ pfad: p, fehler: String((e && e.message) || e).slice(0, 160) });
    }
  }
}

const pw = geheimnis();
const CIBLES = [
  { drole: "fuhrpark", attendu: "ECRIT" },
  { drole: "kraftstoff", attendu: "LECTURE-SEULE" },
  { drole: "einsatzleiter", attendu: "LECTURE-SEULE" },
];
// Une vue de chaque famille du Wortlaut A15 (170:permis, 5/6:protocole,
// flotte/TÜV, coûts) — pas les onze, la structure de garde est UNIQUE
// (un seul nurLesen enveloppe tout FuhrparkBereich), donc un échantillon
// suffit à la prouver sans rejouer onze fois le même mécanisme.
const VUES = [
  { label: "Fahrzeugliste", bouton: "Fahrzeug hinzufügen" },
  { label: "Führerscheine", bouton: null },
  { label: "TÜV & Wartung", bouton: null },
];
const rapport = { am: new Date().toISOString(), rollen: {} };
let rouges = 0;

for (const cible of CIBLES) {
  const r = ROLLEN.find((x) => x.drole === cible.drole);
  if (!r) { rapport.rollen[cible.drole] = { fehler: "role absent de ROLLEN — rejouer rollen-konten.mjs" }; rouges += 1; continue; }
  const nav = await naviLancen(cible.drole);
  let verdict = "?", detail = {};
  try {
    const page = await nav.newPage();
    await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await new Promise((s) => setTimeout(s, 2500));
    await page.focus("input[type=email]");
    await page.keyboard.sendCharacter(r.mail);
    await page.focus("input[type=password]");
    await page.keyboard.sendCharacter(pw);
    const soumis = await page.evaluate(() => {
      const b = document.querySelector("form button[type=submit]");
      if (!b) return false;
      b.click(); return true;
    });
    if (!soumis) throw new Error("ecran de connexion : aucun bouton de soumission rendu");
    let dedans = false;
    for (let i = 0; i < 20 && !dedans; i++) {
      await new Promise((s) => setTimeout(s, 900));
      dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
    }
    if (!dedans) throw new Error("connexion n'aboutit pas");
    let ancre = false;
    for (let i = 0; i < 60 && !ancre; i++) {
      ancre = await page.evaluate(() => {
        const t = document.body.innerText;
        return t.includes("Mein Konto") && t.includes("Showroom");
      });
      if (!ancre) await new Promise((s) => setTimeout(s, 1000));
    }
    if (!ancre) throw new Error("menu jamais rendu (ancre Mein Konto/Showroom absente)");

    detail.vues = {};
    let toutesVuesLues = true;
    for (const vue of VUES) {
      // 03.09 : les libelles, et rien d'autre — `[data-view]`/`[data-v]`
      // n'existent pas dans src (voir l'en-tete).
      const clicOuvert = await page.evaluate((label) => {
        const c = [...document.querySelectorAll("button,a,li")]
          .find((e) => (e.innerText || "").trim() === label);
        if (!c) return false; c.click(); return true;
      }, vue.label);
      if (!clicOuvert) { detail.vues[vue.label] = { fehler: "menu introuvable" }; toutesVuesLues = false; continue; }
      await new Promise((s) => setTimeout(s, 2500));
      const etat = await page.evaluate((boutonTexte) => {
        const main = document.querySelector("main") || document.body;
        const bandeau = /Nur-Lese-Zugriff/.test(main.innerText || "");
        const fieldsetDisabled = !!main.querySelector("fieldset[disabled]");
        const boutonPresent = boutonTexte
          ? [...main.querySelectorAll("button")].some((b) => (b.innerText || "").includes(boutonTexte))
          : null;
        return { bandeau, fieldsetDisabled, boutonPresent };
      }, vue.bouton);
      detail.vues[vue.label] = etat;
    }

    const nurLesenPartout = Object.values(detail.vues).every((v) => v.bandeau && v.fieldsetDisabled);
    const ecritPartout = Object.values(detail.vues).every((v) => !v.bandeau && !v.fieldsetDisabled);

    if (cible.attendu === "ECRIT") {
      // `?.` : si la vue Fahrzeugliste n'a pas pu s'ouvrir, l'entree ne
      // porte qu'un `fehler` — la lire sans garde tuait la sonde AVANT
      // qu'elle ait pu ecrire son rapport, et le role suivant n'etait
      // jamais mesure.
      const ok = toutesVuesLues && ecritPartout && detail.vues["Fahrzeugliste"]?.boutonPresent === true;
      verdict = ok ? "vert " : "ROUGE";
      detail.motif = ok
        ? "aucune vue ne porte fieldset[disabled] ni le bandeau Nur-Lese-Zugriff ; 'Fahrzeug hinzufügen' present"
        : "ecart structurel — voir detail.vues";
    } else {
      const ok = toutesVuesLues && nurLesenPartout;
      verdict = ok ? "vert " : "ROUGE";
      detail.motif = ok
        ? "les trois vues portent fieldset[disabled] + le bandeau Nur-Lese-Zugriff"
        : "ecart structurel — voir detail.vues";
    }
  } catch (e) {
    verdict = "ROUGE"; detail = { fehler: String(e).slice(0, 200) };
  } finally {
    await nav.close().catch((e) => { detail.schliessen_fehler = String((e && e.message) || e).slice(0, 160); });
    couloirRaeumen(cible.drole);
  }
  if (verdict.trim() === "ROUGE") rouges += 1;
  rapport.rollen[cible.drole] = { attendu: cible.attendu, verdict: verdict.trim(), ...detail };
  console.log(`  ${verdict} ${cible.drole.padEnd(14)} ${detail.motif || detail.fehler || ""}`);
}

if (couloirsRestants.length) rapport.couloirs_non_rendus = couloirsRestants;
const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-A1-FUHRPARK-ROLLEN-PROBE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
console.log(rouges === 0
  ? "VERT · fuhrpark ecrit structurellement, kraftstoff et einsatzleiter sont en lecture pure sur le Fuhrpark (fieldset disabled + bandeau)."
  : `ROUGE · ${rouges}/${CIBLES.length} role(s) en ecart.`);
process.exit(rouges === 0 ? 0 : 1);
