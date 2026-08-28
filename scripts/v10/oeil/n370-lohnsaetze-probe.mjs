// ============================================================
//  V10 · n°370 — OÙ VIVENT LES TAUX HORAIRES, MESURÉ À L'ÉCRAN.
//
//  Wortlaut 177 : avant la migration on ÉCRIT l'état AVANT — l'écran, la
//  console, le terminal du navigateur. Cette sonde le fait, en production,
//  pour les rôles qui comptent, et par les DEUX portes :
//
//   · LA PORTE DE L'APP  `window.storage.get(cle)` — celle que le code
//     utilise vraiment (leçon du n°369 : jamais une porte de laboratoire).
//   · LA PORTE REST BRUTE `GET /rest/v1/app_state?key=eq.<cle>` avec le
//     jeton de la session vivante et la clef publiable du bundle SERVI —
//     celle qu'un inconnu connecté trouve. C'est elle qui dit ce que la
//     RLS laisse passer ; l'écran n'y peut rien.
//
//  Elle NE FAIT QUE LIRE. Aucune écriture en production, jamais.
//
//  Usage : node scripts/v10/oeil/n370-lohnsaetze-probe.mjs [--marke <nom>]
//  Sortie : docs/AUTOPILOT/V10/N370-<marke>.json + le compte rendu en clair.
//  Jamais un secret, jamais un taux en clair — des NOMBRES et une EMPREINTE,
//  qui suffisent à dire « identique au centime » d'un passage à l'autre.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import { createHash } from "node:crypto";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const iMarke = process.argv.indexOf("--marke");
const MARKE = iMarke > 0 ? process.argv[iMarke + 1] : "mesure";
const CLES = ["app:stammdaten", "state:lohnsaetze"];
const FELDER = ["loehne", "zuschlaege", "funktionsZusaetze", "dispoPin", "chefTel"];
// Le témoin négatif d'abord, puis celui qui SUIT la paie sans la régler,
// puis le métier, puis le maître. `einsatzleiter` est entré ici le 28.08
// (geste 2/3 du n°370) : il porte `lohnauto` — le SUIVI de la paie — sans
// porter `loehne`. C'est exactement le rôle sur lequel une serrure trop
// large troquerait la faille contre une panne, et on ne le saura qu'en
// le MESURANT des deux côtés, avant comme après.
const NUR_STD = ["verwaltung", "einsatzleiter", "lohn", "master"];
// `--nur lohn,master` : re-mesurer un rôle sans repayer les quatre.
const iNur = process.argv.indexOf("--nur");
const NUR = iNur > 0 ? process.argv[iNur + 1].split(",").map((x) => x.trim()) : NUR_STD;

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const env = readFileSync(join(repo, ".env"), "utf8");
const SB_URL = (env.match(/VITE_SUPABASE_URL\s*=\s*"?(https:\/\/[a-z0-9]+\.supabase\.co)/) || [])[1];
if (!SB_URL) throw new Error("VITE_SUPABASE_URL illisible dans .env");

// La clef publiable telle que le SITE la sert — jamais celle du .env : on
// mesure ce qu'un inconnu obtient, pas ce que le poste de dev possède.
async function clefDesBundles() {
  const html = await (await fetch("https://josan-cockpit.de/")).text();
  const m = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  if (!m) throw new Error("bundle d'entree introuvable dans l'index servi");
  const js = await (await fetch("https://josan-cockpit.de" + m[1])).text();
  const k = js.match(/sb_publishable_[A-Za-z0-9_-]+/);
  if (!k) throw new Error("clef publiable absente du bundle servi");
  return { bundle: m[1], clef: k[0] };
}

const empreinte = (v) => v == null ? null
  : createHash("sha256").update(String(v)).digest("hex").slice(0, 12);

const { DISPO_ALLOW } = await import("../../../src/lib/roles.js");
const pw = geheimnis();
const { bundle, clef } = await clefDesBundles();
console.log("bundle servi : " + bundle);

// 28.08 — UN NAVIGATEUR PAR RÔLE, ET NON UN NAVIGATEUR POUR TOUS.
// Mesuré ce matin : le processus est mort après le premier rôle
// (`TargetCloseError` sur `createBrowserContext`) et la sonde est repartie
// sans rien écrire — la mesure du n°370 aurait été perdue pour un
// navigateur fatigué. Un navigateur par rôle coûte quelques secondes et
// donne en plus l'isolation la plus franche qui soit (leçon n°376) : la
// mort de l'un ne prend pas les autres avec lui, et ce qui est déjà
// mesuré est ÉCRIT.
//
// 28.08, DEUXIÈME MAIN — ET UN COULOIR NOMMÉ POUR CHACUN. Un navigateur
// par rôle ne suffit pas si les quatre (et les sondes des autres ticks)
// se disputent le MÊME dossier de profil : laissé à lui-même, puppeteer
// tire un nom temporaire qui se répète, et la sonde meurt sur « The
// browser is already running for …puppeteer_dev_chrome_profile-… ».
// Mesuré ce jour-là, poste chargé de plusieurs workers (Wortlaut 187).
// Le couloir porte donc le tick, le rôle et l'essai ; et un lancement
// qui échoue se REPREND, parce qu'un poste occupé n'est pas un verdict.
// Le couloir se donne par `userDataDir` — l'OPTION, pas un `--user-data-dir`
// glissé dans `args`. Et l'attente du point d'entrée passe de 30 s à 120 s :
// sous un poste chargé, Chrome met plus de 30 s à annoncer son WebSocket, et
// la TimeoutError part en rejet NON RATTRAPÉ, par dessus la boucle de
// reprise — qui ne servait alors à rien.
process.on("unhandledRejection", (e) => {
  console.log("  rejet non rattrape, ignore pendant la reprise : " + String(e).slice(0, 110));
});
let couloirNr = 0;
const naviLancen = async () => {
  for (let essai = 1; essai <= 6; essai++) {
    try {
      return await puppeteer.launch({
        executablePath: chromePfad(), headless: "new", timeout: 120000, protocolTimeout: 600000,
        userDataDir: join(tmpdir(), "v10-n370-" + MARKE + "-" + process.pid + "-" + (++couloirNr)),
        args: ["--no-first-run", "--no-sandbox"],
        defaultViewport: { width: 1440, height: 1000 },
      });
    } catch (e) {
      console.log("  lancement de Chrome, essai " + essai + "/6 : " + String(e).slice(0, 110));
      await new Promise((s) => setTimeout(s, 8000));
    }
  }
  throw new Error("Chrome ne se lance pas apres 6 essais");
};

const rapport = { marke: MARKE, am: new Date().toISOString(), bundle, rollen: {} };

try {
  for (const r of ROLLEN.filter((x) => NUR.includes(x.drole))) {
    const nav = await naviLancen();
    const page = await nav.newPage();
    const konsole = [];
    page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 220)); });
    page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 220)));
    const bericht = { konsole: [], porte_app: {}, porte_rest: {}, ecran: null };
    try {
      // 28.08 : deux rôles sur quatre ont perdu leur mesure sur un seul
      // `Navigation timeout` — un réseau qui hoquette n'est pas un verdict
      // sur la paie. Trois essais, et l'échec n'est retenu qu'au dernier.
      let geladen = false, letzterFehler = null;
      for (let essai = 1; essai <= 3 && !geladen; essai++) {
        try {
          await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
          geladen = true;
        } catch (e) { letzterFehler = e; console.log("    (" + r.drole + " essai " + essai + " : " + String(e).slice(0, 60) + ")"); }
      }
      if (!geladen) throw letzterFehler;
      await new Promise((s) => setTimeout(s, 2500));
      await page.focus("input[type=email]");
      await page.keyboard.sendCharacter(r.mail);
      await page.focus("input[type=password]");
      await page.keyboard.sendCharacter(pw);
      await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      let dedans = false;
      for (let i = 0; i < 25 && !dedans; i++) {
        await new Promise((s) => setTimeout(s, 900));
        dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
      }
      if (!dedans) { bericht.fehler = "la connexion n'aboutit pas"; }
      else {
        // L'ancre du menu : on attend un FAIT, jamais un écran qui se tait (n°387).
        for (let i = 0; i < 60; i++) {
          const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto")
            && document.body.innerText.includes("Showroom"));
          if (a) break;
          await new Promise((s) => setTimeout(s, 1000));
        }
        // ---- PORTE DE L'APP : la fonction que le code appelle vraiment.
        bericht.porte_app = await page.evaluate(async (cles, felder) => {
          const out = {};
          for (const k of cles) {
            try {
              const rep = await window.storage.get(k, true);
              if (!rep || rep.value == null) { out[k] = { da: false }; continue; }
              const o = JSON.parse(rep.value);
              const f = {};
              for (const nom of felder) {
                if (o[nom] == null) { f[nom] = null; continue; }
                f[nom] = typeof o[nom] === "object" ? Object.keys(o[nom]).length : "vorhanden";
              }
              out[k] = { da: true, zeichen: rep.value.length, felder: f,
                mitarbeiter: Array.isArray(o.mitarbeiter) ? o.mitarbeiter.length : null,
                alleSchluessel: Object.keys(o).length };
            } catch (e) { out[k] = { fehler: String(e).slice(0, 160) }; }
          }
          return out;
        }, CLES, FELDER);
        // ---- PORTE REST BRUTE : ce que la RLS laisse passer, sans l'app.
        bericht.porte_rest = await page.evaluate(async (cles, felder, sbUrl, apikey) => {
          const out = {};
          let jeton = null;
          for (let i = 0; i < localStorage.length; i++) {
            const c = localStorage.key(i);
            if (!/^sb-.*-auth-token$/.test(c)) continue;
            try { jeton = JSON.parse(localStorage.getItem(c)).access_token; } catch { /* pas une session */ }
          }
          out._jeton = !!jeton;
          for (const k of cles) {
            try {
              const rep = await fetch(sbUrl + "/rest/v1/app_state?key=eq." + encodeURIComponent(k) + "&select=key,value",
                { headers: { apikey, Authorization: "Bearer " + jeton } });
              const zeilen = await rep.json();
              if (!Array.isArray(zeilen) || zeilen.length === 0) { out[k] = { status: rep.status, zeilen: 0 }; continue; }
              const roh = zeilen[0].value || "";
              const o = JSON.parse(roh);
              const f = {};
              for (const nom of felder) {
                if (o[nom] == null) { f[nom] = null; continue; }
                f[nom] = typeof o[nom] === "object" ? Object.keys(o[nom]).length : "vorhanden";
              }
              out[k] = { status: rep.status, zeilen: zeilen.length, zeichen: roh.length, felder: f };
            } catch (e) { out[k] = { fehler: String(e).slice(0, 160) }; }
          }
          return out;
        }, CLES, FELDER, SB_URL, clef);
        // ---- L'ÉCRAN : pour qui porte « loehne », les taux tels qu'ils s'affichent.
        if ((DISPO_ALLOW[r.drole] || []).includes("loehne")) {
          bericht.ecran = await page.evaluate(async () => {
            const cible = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
              .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "loehne"
                || /^\s*Stundenl(ö|oe)hne\s*$/i.test(e.innerText || ""));
            if (!cible) return { gefunden: false };
            cible.click();
            await new Promise((s) => setTimeout(s, 3500));
            const t = document.body.innerText;
            const werte = [...document.querySelectorAll("input")]
              .map((i) => i.value).filter((v) => v !== "" && /^[0-9]+([.,][0-9]+)?$/.test(v));
            return { gefunden: true, titel: /Stundenl(ö|oe)hne/i.test(t),
              gefuellteFelder: werte.length, roh: werte.join("|") };
          });
          if (bericht.ecran && bericht.ecran.roh != null) {
            bericht.ecran.empreinte = empreinte(bericht.ecran.roh);
            delete bericht.ecran.roh;   // aucun salaire en clair dans le dépôt
          }
        }
        // ---- L'ÉCRAN DU SUIVI : pour qui porte « lohnauto » SANS « loehne ».
        //
        //  28.08, geste 2/3 du n°370. Le Wortlaut (Bloc 15, mission 48) donne
        //  le SUIVI de la paie à l'Einsatzleitung ; l'onglet Büro y affiche
        //  deux colonnes en EUROS, calculées par `berechneLohnMonat` à partir
        //  de `sd.loehne`. Ce rôle n'a pas `lohn.select` : le jour où les taux
        //  passent derrière la serrure, il ne les lit plus. On ne le DÉDUIT
        //  pas — on le MESURE, avant et après, sinon la faille se troque
        //  contre une panne sans que personne ne la voie.
        if ((DISPO_ALLOW[r.drole] || []).includes("lohnauto")
            && !(DISPO_ALLOW[r.drole] || []).includes("loehne")) {
          bericht.suivi = await page.evaluate(async () => {
            const cible = [...document.querySelectorAll("[data-view],[data-v],button,a,li")]
              .find((e) => (e.getAttribute("data-view") || e.getAttribute("data-v")) === "lohnauto"
                || /^\s*Lohn\s*\(automatisch\)\s*$/i.test(e.innerText || ""));
            if (!cible) return { gefunden: false };
            cible.click();
            await new Promise((s) => setTimeout(s, 4500));
            const t = document.body.innerText;
            // Les montants tels qu'ils s'affichent, dans l'ordre du tableau.
            const euros = (t.match(/-?[0-9][0-9.]*,[0-9]{2}\s*€/g) || []).map((x) => x.trim());
            const nullen = euros.filter((x) => /^0,00\s*€$/.test(x)).length;
            return { gefunden: true, buero: /B(ü|ue)ro/.test(t),
              spalten: /Baustelle \(€\)/.test(t) && /B(ü|ue)ro \(€\)/.test(t),
              zeilenText: t.length, betraege: euros.length, nullBetraege: nullen,
              roh: euros.join("|") };
          });
          if (bericht.suivi && bericht.suivi.roh != null) {
            bericht.suivi.empreinte = empreinte(bericht.suivi.roh);
            delete bericht.suivi.roh;   // aucun euro en clair dans le dépôt
          }
          bericht.suivi_text = await page.evaluate(() => document.body.innerText.slice(0, 1400));
        }
        // La capture : un chiffre dans un JSON n'est pas un écran (contrat,
        // geste 3). Le fichier vit à la racine du dépôt comme les autres.
        try {
          bericht.bild = "v10-n370-" + MARKE.toLowerCase() + "-" + r.drole + ".jpeg";
          await page.screenshot({ path: join(repo, bericht.bild), type: "jpeg", quality: 72 });
        } catch (e) { bericht.bild = null; }
      }
    } catch (e) { bericht.fehler = String(e).slice(0, 200); }
    bericht.konsole = konsole;
    rapport.rollen[r.drole] = bericht;
    const sr = bericht.porte_rest["app:stammdaten"] || {};
    const lr = bericht.porte_rest["state:lohnsaetze"] || {};
    console.log("  " + r.drole.padEnd(12)
      + " REST app:stammdaten " + (sr.zeilen ?? "?") + " ligne(s) " + (sr.zeichen ?? "-") + " signes"
      + " · loehne=" + JSON.stringify((sr.felder || {}).loehne)
      + " zuschlaege=" + JSON.stringify((sr.felder || {}).zuschlaege)
      + " | REST state:lohnsaetze " + (lr.zeilen ?? "?") + " ligne(s)"
      + " loehne=" + JSON.stringify((lr.felder || {}).loehne)
      + " | console " + konsole.length + " erreur(s)");
    if (bericht.ecran) {
      console.log("               ecran Stundenloehne : " + (bericht.ecran.gefunden
        ? bericht.ecran.gefuellteFelder + " champs remplis, empreinte " + bericht.ecran.empreinte
        : "vue non trouvee"));
    }
    if (bericht.suivi) {
      console.log("               ecran Lohn (suivi)  : " + (bericht.suivi.gefunden
        ? "colonnes euro " + bericht.suivi.spalten + " · " + bericht.suivi.betraege + " montant(s), dont "
          + bericht.suivi.nullBetraege + " a 0,00 EUR, empreinte " + bericht.suivi.empreinte
        : "vue non trouvee"));
    }
    await nav.close().catch(() => {});
  }
} catch (e) {
  // Un rôle qui casse ne doit pas emporter la mesure des autres : ce qui a
  // déjà été lu est ÉCRIT, et la panne est nommée DANS le rapport.
  rapport.abbruch = String(e).slice(0, 300);
  console.log("INTERROMPU : " + rapport.abbruch);
}

const ziel = join(repo, "docs", "AUTOPILOT", "V10", "N370-" + MARKE + ".json");
writeFileSync(ziel, JSON.stringify(rapport, null, 1));
console.log("ecrit : " + ziel);
