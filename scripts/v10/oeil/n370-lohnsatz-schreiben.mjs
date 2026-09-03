// ============================================================
//  V10 · n°370 — GESTE 3 PROUVÉ À L'ÉCRAN : QUI RÈGLE UN TAUX,
//  ET OÙ LE TAUX ATTERRIT.
//
//  Le geste 2 (lire) se prouve en ne changeant rien : les mêmes chiffres,
//  au centime. Le geste 3 (écrire) ne se prouve QUE par une écriture —
//  et une écriture en production se rend. Cette sonde :
//
//    1. connecte `p-rolle-lohn` (le métier de la paie) en production ;
//    2. lit les DEUX clés par la porte REST (l'état AVANT) ;
//    3. ouvre Stundenlöhne, trouve la ligne d'un Mitarbeiter de SEMIS
//       (`P-R01-…`, jamais un des 69 réels) et règle son taux standard ;
//    4. relit les deux clés : le taux neuf doit être DANS
//       `state:lohnsaetze` et NULLE PART dans `app:stammdaten` (piège ④) ;
//    5. REND LE SOL : repose la valeur d'origine, et le reprouve.
//
//  Elle n'écrit que sur un semis, elle rend ce qu'elle a pris, et elle
//  n'imprime aucun salaire en clair — des empreintes et des booléens.
//
//  ── 28.08, DEUXIÈME MAIN (tick de jugement, reprise du n°370) ──
//
//  ① LA SONDE LISAIT UN NOM QUI N'EN ÉTAIT PAS UN. La cellule `td.b` de
//     Stundenlöhne ne porte pas que le nom : elle porte aussi le bouton
//     « ± Zusätze » et, s'il y a des Zusätze propres, la pastille « ±N »
//     (App.jsx l.5697-5701). `innerText` rendait donc
//     « P-R01-VOLLZEIT± Zusätze±1 ». Ce faux nom, cherché dans la liste
//     des Mitarbeiter, ne trouvait personne : `maId` restait nul, `satz`
//     restait nul aux TROIS lectures, et le verdict tombait FAUX alors
//     que le fait mesuré, lui, était VRAI. Le nom se lit maintenant sur
//     le PREMIER NŒUD de la cellule, celui que React remplit de `m.name`.
//
//  ② LE COMPTE D'OCTETS DIT OÙ, PAS COMBIEN. Il prouve que la clé de paie
//     a bougé et que le blob n'a pas bougé — il ne prouve pas que la paie
//     tombe juste. Le dossier exige un troisième fait : « la paie d'août
//     d'un P-R01-* est au centime identique avant et après ». La sonde
//     ouvre donc Lohn (automatisch), onglet Büro, AVANT le geste et APRÈS
//     le sol rendu, et compare au centime avec l'état relevé le 28.08 à
//     08:16 (N370-VOR-SUIVI-EL.json), quand les taux vivaient encore dans
//     `app:stammdaten`.
//
//  ── 03.09.2026, TROISIEME MAIN (tick d'ADAPTATION oeil-15) ──
//
//  ③ LE SOL SE RENDAIT DANS LE `try`. Entre l'ecriture et la reprise, trois
//     `await` pouvaient jeter (relecture REST, capture d'ecran, reseau qui
//     hoquette) : le `catch` posait alors `rapport.fehler`, le `finally`
//     fermait Chrome — et le taux MAJORE restait en PRODUCTION sur le semis.
//     Une sonde qui ecrit rend TOUJOURS, meme quand elle echoue : la reprise
//     vit maintenant dans une fonction idempotente appelee a sa place ET dans
//     le `finally` (K-1452..K-1524, doctrine des 45 reparateurs du 02.09).
//
//  ④ ELLE COMPARAIT L'ETALON D'AOUT AU MOIS QUE L'ECRAN VOULAIT BIEN OUVRIR.
//     La barre des mois ne porte que les mois qui comptent une Schicht, plus
//     le mois COURANT depuis K-1417 ; l'atterrissage suit donc les donnees et
//     n'a jamais ete « aout ». La sonde lisait fevrier 2027 (une ligne, T12-B
//     a 165,00 €) et criait « paie fausse » — K-1414, la cecite du mois.
//     Elle RECULE desormais jusqu'a « August 2026 » par l'outil partage
//     scripts/v10/schirm/lohn-monat-suchen.mjs, et si ce mois est hors de la
//     barre elle le DIT (mois visites nommes) au lieu d'accuser la paie.
//
//  ⑤ LE COULOIR DE PROFIL PARTAIT DANS `tmpdir()`. La maison veut un chemin
//     ABSOLU sous ~/JosanV10/couloirs (K-0997 : les chemins hors de la reserve
//     ont fabrique R08/ et UserswilfrJosanV10profil/ a la racine du depot).
//
//  ── 03.09.2026, MATIN (tick oeil-rollen) ──
//
//  ⑥ TROIS OUVERTURES DE VUE ESSAYAIENT `[data-view]` / `[data-v]` AVANT LE
//     LIBELLE. Ces attributs n'existent NULLE PART dans src (mesure du jour :
//     `grep -rn "data-view|data-v=" src/` rend zero ligne) ; le menu est bati
//     sur des libelles (App.jsx l.1380 pour le groupe TEAM). Un selecteur mort
//     n'est pas un repli : c'est une promesse que personne ne tient.
//  ⑦ Q15 NE TOUCHE PAS CE ROLE, ET C'EST POUR CELA QU'IL RESTE LE BON PORTEUR
//     DU GESTE. La migration 20260903091000 a coupe la paie en deux etages :
//     `lohnsatz.select` (les taux) reste a administrator / geschaeftsfuehrung /
//     `lohn` — les trois roles d'hier. `p-rolle-lohn` lit donc toujours l'ecran
//     Stundenlohne et l'ecrit toujours (`lohn.write`, inchangee : la migration
//     dit en toutes lettres qu'elle n'ajoute aucune branche d'ecriture). Ce que
//     Q15 ferme, c'est la porte de l'Einsatzleitung — mesuree ailleurs, par
//     n370-serrure-kontrolle.mjs.
//
//  Usage : node scripts/v10/oeil/n370-lohnsatz-schreiben.mjs [--marke <nom>]
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, warten } from "../gemeinsam.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../schirm/lohn-monat-suchen.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const iMarke = process.argv.indexOf("--marke");
const MARKE = iMarke > 0 ? process.argv[iMarke + 1] : "schreiben";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const env = readFileSync(join(repo, ".env"), "utf8");
const SB_URL = (env.match(/VITE_SUPABASE_URL\s*=\s*"?(https:\/\/[a-z0-9]+\.supabase\.co)/) || [])[1];
if (!SB_URL) throw new Error("VITE_SUPABASE_URL illisible dans .env");

async function clefDesBundles() {
  const html = await (await fetch("https://josan-cockpit.de/")).text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  const js = await (await fetch("https://josan-cockpit.de" + m[1])).text();
  const k = js.match(/sb_publishable_[A-Za-z0-9_-]+/);
  return { bundle: m[1], clef: k[0] };
}

const pw = geheimnis();
const { bundle, clef } = await clefDesBundles();
console.log("bundle servi : " + bundle);
const konto = ROLLEN.find((r) => r.drole === "lohn");

// 28.08 — LE COULOIR DE PROFIL EST À NOUS, PAS À PUPPETEER. Laissé à
// lui-même, puppeteer tire un dossier de profil temporaire dont le nom
// se répète d'un lancement à l'autre ; le poste porte plusieurs workers
// ce jour-là (Wortlaut 187) et la deuxième sonde est morte sur « The
// browser is already running for …puppeteer_dev_chrome_profile-77kAGf ».
// Ce n'est pas un verdict sur l'app — c'est deux mesureurs qui se
// marchent dessus. Un couloir nommé par le tick, plus une reprise, et
// le symptôme ne peut plus revenir (même leçon que K-0081).
// Le couloir se donne par `userDataDir` — l'OPTION, pas un `--user-data-dir`
// glissé dans `args` : puppeteer doit savoir quel dossier il surveille,
// sinon son diagnostic parle d'un couloir et sa surveillance d'un autre.
// 03.09 (K-0997) — et le couloir vit sous la RESERVE, en chemin absolu :
// ~/JosanV10/couloirs. Un chemin relatif, ou un dossier hors reserve, a deja
// fabrique R08/ et UserswilfrJosanV10profil/ a la racine du depot.
const COULOIRE_STALL = join(homedir(), "JosanV10", "couloirs");
mkdirSync(COULOIRE_STALL, { recursive: true });
const COULOIR = join(COULOIRE_STALL, "v10-n370-" + MARKE + "-" + process.pid);
// Et l'attente du point d'entrée passe de 30 s à 120 s : sous un poste
// chargé, Chrome met plus de 30 s à annoncer son WebSocket, et la
// TimeoutError part en rejet NON RATTRAPÉ — elle tuait le processus par
// dessus la boucle de reprise, qui ne servait donc à rien.
process.on("unhandledRejection", (e) => {
  console.log("rejet non rattrape, ignore pendant la reprise : " + String(e).slice(0, 110));
});
async function navLancen() {
  for (let essai = 1; essai <= 6; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 600000,
        userDataDir: COULOIR + "-" + essai,
        args: ["--no-first-run", "--no-sandbox"],
        defaultViewport: { width: 1440, height: 1000 },
      });
    } catch (e) {
      console.log("lancement de Chrome, essai " + essai + "/6 : " + String(e).slice(0, 110));
      await new Promise((s) => setTimeout(s, 8000));
    }
  }
  throw new Error("Chrome ne se lance pas apres 6 essais");
}
const nav = await navLancen();
const rapport = { marke: MARKE, am: new Date().toISOString(), bundle, schritte: [] };
const page = await nav.newPage();
const konsole = [];
page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));

/** Les deux clés, par la porte REST, avec le jeton de la session vivante. */
const lesen = (nom) => page.evaluate(async (sbUrl, apikey, name) => {
  let jeton = null;
  for (let i = 0; i < localStorage.length; i++) {
    const c = localStorage.key(i);
    if (!/^sb-.*-auth-token$/.test(c)) continue;
    try { jeton = JSON.parse(localStorage.getItem(c)).access_token; } catch { /* pas une session */ }
  }
  const out = {};
  let maId = null;
  // L'id du Mitarbeiter se lit dans le blob, qui porte toujours la liste.
  const rep0 = await fetch(sbUrl + "/rest/v1/app_state?key=eq.app:stammdaten&select=value",
    { headers: { apikey, Authorization: "Bearer " + jeton } });
  const z0 = await rep0.json();
  if (Array.isArray(z0) && z0.length) {
    const o = JSON.parse(z0[0].value || "{}");
    const m = (o.mitarbeiter || []).find((x) => x.name === name);
    if (m) maId = m.id;
  }
  for (const k of ["app:stammdaten", "state:lohnsaetze"]) {
    const rep = await fetch(sbUrl + "/rest/v1/app_state?key=eq." + encodeURIComponent(k) + "&select=value",
      { headers: { apikey, Authorization: "Bearer " + jeton } });
    const z = await rep.json();
    if (!Array.isArray(z) || !z.length) { out[k] = { zeilen: 0 }; continue; }
    const o = JSON.parse(z[0].value || "{}");
    out[k] = {
      zeilen: 1, zeichen: (z[0].value || "").length,
      hatLoehne: o.loehne != null, loehneAnzahl: o.loehne ? Object.keys(o.loehne).length : null,
      hatZuschlaege: o.zuschlaege != null, hatFunktionsZusaetze: o.funktionsZusaetze != null,
      satz: (maId && o.loehne && o.loehne[maId]) ? String(o.loehne[maId].std ?? "") : null,
    };
  }
  out._maId = maId;
  return out;
}, SB_URL, clef, nom);

// LE NOM SEUL, sans le bouton « ± Zusätze » ni la pastille « ±N » que la
// même cellule porte (App.jsx l.5697-5701) : React pose `m.name` dans le
// PREMIER nœud de `td.b`, les deux ornements viennent après.
const NOM_DE_LA_LIGNE = `(tr) => {
  const td = tr.querySelector("td.b");
  if (!td) return "";
  return ((td.firstChild && td.firstChild.textContent) || td.innerText || "").trim();
}`;

/** Le geste d'écriture : setter natif + événement React, jamais `inp.value=`. */
const satzSetzen = (nom, wert) => page.evaluate((name, w, src) => {
  const nomDe = eval(src);
  const tr = [...document.querySelectorAll("table.tbl.loehne tbody tr")]
    .find((r) => nomDe(r) === name);
  if (!tr) return false;
  const inp = tr.querySelector("input");
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, w);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  inp.dispatchEvent(new Event("change", { bubbles: true }));
  inp.blur();
  return true;
}, nom, wert, NOM_DE_LA_LIGNE);

// ── LA PAIE D'AOÛT, AU CENTIME ────────────────────────────────────────
//  L'ÉTALON, relevé le 28.08 à 08:16 (N370-VOR-SUIVI-EL.json, bundle
//  index-BY3LVR9k) — AVANT que les taux quittent `app:stammdaten`. Ces
//  six-là sont des SEMIS (P-*, T-*), jamais un des 69 réels : c'est pour
//  cela qu'ils peuvent s'écrire ici en clair.
const ETALON_AUGUST = {
  "P-R01-BUERO": { h: "7:30", eur: "150,00 €" },
  "P-R01-GERING36": { h: "7:30", eur: "135,00 €" },
  "P-R01-VOLLZEIT": { h: "15:00", eur: "225,00 €" },
  "P-R01-WERKSTUDENT": { h: "7:30", eur: "0,00 €" },
  "T14-MA-B": { h: "15:00", eur: "0,00 €" },
  "T4-MA-STORNO": { h: "4:00", eur: "88,00 €" },
};

/** Lohn (automatisch) → le tableau du MOIS, ligne par ligne.
 *
 *  28.08, TROISIÈME MAIN — CETTE LECTURE CRIAIT FAUX, AVANT LE GESTE COMME
 *  APRÈS, et le rouge était le sien, pas celui de l'app :
 *
 *  ① ELLE CHERCHAIT UN ONGLET QUE CE RÔLE N'OUVRE PAS. Le rôle `lohn`
 *     atterrit sur la vue MENSUELLE COMPLÈTE (MITARBEITER · EINSÄTZE ·
 *     NETTO H · GRUNDLOHN · ZUSCHLÄGE · BRUTTO € …), pas sur la
 *     ventilation Baustelle/Büro que voit l'`einsatzleiter`. L'onglet
 *     « Büro » restait introuvable, les colonnes `(€)` avec lui, et les
 *     six lignes revenaient vides — un écran non rendu pris pour une paie
 *     à zéro. Le montant se lit donc en colonne GRUNDLOHN, et les heures
 *     en NETTO H (`7:30`, que l'étalon écrit `7,5`).
 *  ② ELLE ATTENDAIT UN DÉLAI FIXE (4,5 s puis 4 s). Faux deux fois, la
 *     leçon du pilote officiel : trop court ici. On attend que l'écran
 *     se TAISE — deux mesures consécutives de même longueur.
 *
 *  La lecture de référence, en lecture pure et par rôle, vit désormais
 *  dans scripts/v10/oeil/n370-lohn-monat-lesen.mjs. */
const lohnMonatLesen = async () => {
  // 03.09 : le LIBELLE seul — `[data-view]`/`[data-v]` sont morts (en-tete ⑥).
  const ouvert = await page.evaluate(() => {
    const c = [...document.querySelectorAll("button,a,li")]
      .find((e) => /^\s*Lohn\s*\(automatisch\)\s*$/i.test(e.innerText || ""));
    if (!c) return false;
    c.click(); return true;
  });
  if (!ouvert) return { gefunden: false };
  // L'attente qui écoute, jamais un délai fixe.
  let vor = -1, gleich = 0;
  for (let i = 0; i < 55; i++) {
    await new Promise((s) => setTimeout(s, 700));
    const n = await page.evaluate(() => (document.body.innerText || "").length);
    if (n === vor && n > 0) { if (++gleich >= 2) break; } else { gleich = 0; vor = n; }
  }
  // 03.09 (K-1414, puis K-1417) — LA SONDE CHOISIT SON MOIS AVANT DE LIRE.
  // L'etalon ci-dessus est DATE : aout 2026, le mois des semis. La barre des
  // mois, elle, ne porte que les mois qui comptent une Schicht plus le mois
  // courant, et l'atterrissage suit les donnees — fevrier 2027 le 02.09. Lire
  // « le mois que l'ecran a bien voulu ouvrir » et le comparer a un etalon
  // d'aout, c'est rendre ROUGE une paie juste. On recule par l'outil partage.
  const auf = await monatSuchenNachLabel(page, { attendre: warten }, /August\s*2026/i);
  if (!auf.trouve) {
    // Une cecite d'instrument se NOMME, elle ne se deguise pas en paie fausse.
    return { gefunden: true, monatGewaehlt: auf, zeilen: {},
      grund: monatFehlschlagSatz("August 2026", auf) };
  }
  const gelesen = await page.evaluate((noms) => {
    const t = document.body.innerText || "";
    const zeilen = {};
    for (const n of noms) {
      // Le nom porte ses pastilles collées (« 🏖 1 URLAUB… ») : la ligne
      // COMMENCE par le nom, elle ne lui est pas égale.
      const l = t.split("\n").find((x) => x.split("\t")[0].trim().startsWith(n));
      const c = l ? l.split("\t") : null;
      // MITARBEITER · EINSÄTZE · NETTO H · GRUNDLOHN · …
      zeilen[n] = c ? { h: (c[2] || "").trim(), eur: (c[3] || "").trim() } : null;
    }
    return {
      gefunden: true,
      spalten: /GRUNDLOHN/.test(t) && /BRUTTO/.test(t),
      gesperrt: /Betr(ä|ae)ge nicht sichtbar/.test(t),
      monat: (t.match(/MONATSABSCHLUSS\s*—\s*([^\n]+)/) || [])[1] || null,
      zeilen,
    };
  }, Object.keys(ETALON_AUGUST));
  return { ...gelesen, monatGewaehlt: auf };
};

/** Le verdict au centime : chaque ligne trouvée doit être identique. */
function centimeVergleich(gelesen) {
  const out = { gleich: true, zeilen: {} };
  if (!gelesen || !gelesen.gefunden) return { gleich: false, grund: "ecran Lohn (automatisch) introuvable" };
  // 03.09 — le mois de l'etalon hors de la barre n'est PAS une paie fausse.
  if (gelesen.grund) return { gleich: false, instrument: true, grund: gelesen.grund };
  for (const [n, soll] of Object.entries(ETALON_AUGUST)) {
    const ist = gelesen.zeilen[n];
    const ok = !!ist && ist.h === soll.h && ist.eur === soll.eur;
    out.zeilen[n] = { soll, ist, gleich: ok };
    if (!ok) out.gleich = false;
  }
  return out;
}

// ── 03.09 : LA DETTE DE SOL, ET SA REPRISE IDEMPOTENTE ────────────────
//  Dès que le geste part, la sonde DOIT à la production la valeur d'origine.
//  `schuld` la porte. La reprise s'appelle à sa place dans le récit ET dans le
//  `finally` : entre les deux vivaient trois `await` (relecture REST, capture,
//  réseau) dont un rejet laissait le taux majoré EN PRODUCTION. Un sol non
//  rendu ne se tait jamais — il se crie dans le rapport.
let schuld = null;
async function solZurueckgeben() {
  if (!schuld) return;
  const { name, alt } = schuld;
  schuld = null;                       // idempotente : on ne rend qu'une fois
  try {
    // Le geste se fait sur Stundenlöhne : si le récit a quitté l'écran (ou
    // s'est arrêté ailleurs), on y revient avant de reposer la valeur.
    const daheim = await page.evaluate(() => {
      if (document.querySelector("table.tbl.loehne tbody tr")) return true;
      const c = [...document.querySelectorAll("button,a,li")]
        .find((e) => /^\s*Stundenl(ö|oe)hne\s*$/i.test(e.innerText || ""));
      if (!c) return false;
      c.click(); return true;
    });
    if (!daheim) throw new Error("l'ecran Stundenlohne est introuvable pour rendre le sol");
    await warten(4000);
    const repose = await satzSetzen(name, alt);
    if (!repose) throw new Error("la ligne '" + name + "' est introuvable pour rendre le sol");
    await warten(7000);
    const gerendert = await lesen(name);
    rapport.schritte.push({ was: "SOL-RENDU", stand: gerendert });
    rapport.sol_rendu = String(gerendert["state:lohnsaetze"].satz ?? "") === String(alt ?? "");
    console.log("RENDU  satz(lohnsaetze)=" + gerendert["state:lohnsaetze"].satz
      + " · sol rendu : " + rapport.sol_rendu);
  } catch (e) {
    rapport.sol_rendu = false;
    rapport.sol_rendu_fehler = String(e).slice(0, 240);
    rapport.sol_geschuldet = { name, alt };
    console.log("ALARME : le sol n'a PAS ete rendu — reposer '" + name + "' a '" + alt
      + "' A LA MAIN. Motif : " + rapport.sol_rendu_fehler);
  }
}

try {
  // 28.08 : un premier passage est mort sur « Navigation timeout of 60000 ms »
  // alors que le poste portait plusieurs workers. Un réseau qui hoquette
  // n'est pas un verdict — on redemande, on ne conclut pas (leçon déjà
  // payée par la sonde de rôles, et par la boucle de reprise du R11).
  let ouvert = false;
  for (let essai = 1; essai <= 4 && !ouvert; essai++) {
    try {
      await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
      ouvert = true;
    } catch (e) {
      console.log("ouverture, essai " + essai + "/4 : " + String(e).slice(0, 90));
      await new Promise((s) => setTimeout(s, 5000));
    }
  }
  if (!ouvert) throw new Error("le site ne s'ouvre pas apres 4 essais");
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(konto.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion de p-rolle-lohn n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    if (await page.evaluate(() => document.body.innerText.includes("Mein Konto"))) break;
    await new Promise((s) => setTimeout(s, 1000));
  }

  // --- LA PAIE D'AOÛT AVANT TOUT GESTE (le rôle `lohn` atterrit ici)
  const geldVorher = await lohnMonatLesen();
  rapport.geld_vorher = geldVorher;
  rapport.geld_vorher_urteil = centimeVergleich(geldVorher);
  console.log("PAIE AVANT le geste  : au centime = " + rapport.geld_vorher_urteil.gleich
    + " (mois lu : " + geldVorher.monat + ")");
  await page.screenshot({ path: join(repo, "v10-n370-" + MARKE + "-D-paie-avant.jpeg"), type: "jpeg", quality: 72 });

  // --- ouvrir Stundenlöhne et trouver la ligne d'un SEMIS
  const ziel = await page.evaluate(async (src) => {
    const nomDe = eval(src);
    const c = [...document.querySelectorAll("button,a,li")]
      .find((e) => /^\s*Stundenl(ö|oe)hne\s*$/i.test(e.innerText || ""));
    if (!c) return { gefunden: false };
    c.click();
    await new Promise((s) => setTimeout(s, 4000));
    const tr = [...document.querySelectorAll("table.tbl.loehne tbody tr")]
      .find((r) => /^P-R01-/i.test(nomDe(r)));
    if (!tr) return { gefunden: true, zeile: false };
    return { gefunden: true, zeile: true, name: nomDe(tr),
      alt: tr.querySelector("input").value };
  }, NOM_DE_LA_LIGNE);
  rapport.ziel = ziel;
  if (!ziel.zeile) throw new Error("aucune ligne P-R01-* dans Stundenlohne (ecran " + JSON.stringify(ziel) + ")");
  console.log("semis choisi : " + ziel.name + " (un taux y est deja pose : " + (ziel.alt !== "") + ")");
  await page.screenshot({ path: join(repo, "v10-n370-" + MARKE + "-A-avant.jpeg"), type: "jpeg", quality: 72 });

  const vorher = await lesen(ziel.name);
  rapport.schritte.push({ was: "AVANT", stand: vorher });
  console.log("AVANT  app:stammdaten loehne=" + vorher["app:stammdaten"].loehneAnzahl
    + " · state:lohnsaetze loehne=" + vorher["state:lohnsaetze"].loehneAnzahl
    + " · satz(app)=" + vorher["app:stammdaten"].satz
    + " satz(lohnsaetze)=" + vorher["state:lohnsaetze"].satz);

  // --- LE GESTE : régler le taux
  const alt = ziel.alt;
  const neu = String(Math.round(((Number(alt || 0) || 0) + 0.5) * 100) / 100);
  // La dette naît AVANT le clic : un geste à moitié parti se rend quand même.
  schuld = { name: ziel.name, alt };
  rapport.gesetzt = await satzSetzen(ziel.name, neu);
  await new Promise((s) => setTimeout(s, 7000));   // l'écriture part, puis le miroir

  const nachher = await lesen(ziel.name);
  rapport.schritte.push({ was: "NACH-SCHREIBEN", stand: nachher });
  console.log("APRES  app:stammdaten loehne=" + nachher["app:stammdaten"].loehneAnzahl
    + " · state:lohnsaetze loehne=" + nachher["state:lohnsaetze"].loehneAnzahl
    + " · satz(app)=" + nachher["app:stammdaten"].satz
    + " satz(lohnsaetze)=" + nachher["state:lohnsaetze"].satz);
  await page.screenshot({ path: join(repo, "v10-n370-" + MARKE + "-B-nach-schreiben.jpeg"), type: "jpeg", quality: 72 });

  rapport.urteil = {
    lohnsaetze_traegt_den_neuen_satz: nachher["state:lohnsaetze"].satz === neu,
    app_stammdaten_ohne_loehne: nachher["app:stammdaten"].hatLoehne === false,
    app_stammdaten_ohne_den_neuen_satz: nachher["app:stammdaten"].satz !== neu,
  };

  // --- RENDRE LE SOL (la même reprise que celle du `finally`)
  await solZurueckgeben();
  await page.screenshot({ path: join(repo, "v10-n370-" + MARKE + "-C-sol-rendu.jpeg"), type: "jpeg", quality: 72 });

  // --- ET LA PAIE, UNE FOIS LE SOL RENDU : c'est CE chiffre-là qui doit
  //     être identique au centime à celui du 28.08 08:16, quand les taux
  //     vivaient encore dans `app:stammdaten`.
  const geldNachher = await lohnMonatLesen();
  rapport.geld_nachher = geldNachher;
  rapport.geld_nachher_urteil = centimeVergleich(geldNachher);
  console.log("PAIE APRES sol rendu : au centime = " + rapport.geld_nachher_urteil.gleich);
  for (const [n, v] of Object.entries(rapport.geld_nachher_urteil.zeilen || {})) {
    console.log("   " + (v.gleich ? "=" : "≠") + " " + n + "  soll " + v.soll.h + " / " + v.soll.eur
      + "   ist " + (v.ist ? v.ist.h + " / " + v.ist.eur : "LIGNE ABSENTE"));
  }
  await page.screenshot({ path: join(repo, "v10-n370-" + MARKE + "-E-paie-apres.jpeg"), type: "jpeg", quality: 72 });
} catch (e) {
  rapport.fehler = String(e).slice(0, 400);
  console.log("ERREUR : " + rapport.fehler);
} finally {
  // 03.09 — LE SOL D'ABORD, LE NAVIGATEUR ENSUITE. Sans cette ligne, toute
  // erreur survenue après le geste laissait un taux majoré en production.
  await solZurueckgeben();
  rapport.konsole = konsole;
  await nav.close().catch((e) => console.log("fermeture de Chrome : " + String(e).slice(0, 90)));
}

const ausgabe = join(repo, "docs", "AUTOPILOT", "V10", "N370-SCHREIBEN-" + MARKE + ".json");
writeFileSync(ausgabe, JSON.stringify(rapport, null, 1));
console.log("ecrit : " + ausgabe);
