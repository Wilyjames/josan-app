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
//  Usage : node scripts/v10/oeil/n370-lohnsatz-schreiben.mjs [--marke <nom>]
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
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
const COULOIR = join(tmpdir(), "v10-n370-" + MARKE + "-" + process.pid);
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
  const ouvert = await page.evaluate(() => {
    const c = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
      .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "lohnauto"
        || /^\s*Lohn\s*\(automatisch\)\s*$/i.test(e.innerText || ""));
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
  return page.evaluate((noms) => {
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
};

/** Le verdict au centime : chaque ligne trouvée doit être identique. */
function centimeVergleich(gelesen) {
  const out = { gleich: true, zeilen: {} };
  if (!gelesen || !gelesen.gefunden) return { gleich: false, grund: "ecran Lohn (automatisch) introuvable" };
  for (const [n, soll] of Object.entries(ETALON_AUGUST)) {
    const ist = gelesen.zeilen[n];
    const ok = !!ist && ist.h === soll.h && ist.eur === soll.eur;
    out.zeilen[n] = { soll, ist, gleich: ok };
    if (!ok) out.gleich = false;
  }
  return out;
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
    const c = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
      .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "loehne"
        || /^\s*Stundenl(ö|oe)hne\s*$/i.test(e.innerText || ""));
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

  // --- RENDRE LE SOL
  await satzSetzen(ziel.name, alt);
  await new Promise((s) => setTimeout(s, 7000));
  const gerendert = await lesen(ziel.name);
  rapport.schritte.push({ was: "SOL-RENDU", stand: gerendert });
  rapport.sol_rendu = String(gerendert["state:lohnsaetze"].satz ?? "") === String(alt ?? "");
  console.log("RENDU  satz(lohnsaetze)=" + gerendert["state:lohnsaetze"].satz
    + " · sol rendu : " + rapport.sol_rendu);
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
  rapport.konsole = konsole;
  await nav.close().catch(() => {});
}

const ausgabe = join(repo, "docs", "AUTOPILOT", "V10", "N370-SCHREIBEN-" + MARKE + ".json");
writeFileSync(ausgabe, JSON.stringify(rapport, null, 1));
console.log("ecrit : " + ausgabe);
