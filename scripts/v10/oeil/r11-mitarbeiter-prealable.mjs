// ============================================================
//  V10 · R11 — L'ÉTAT DES MITARBEITER-TEST P-* (Wortlaut 174/175).
//
//  Le prealable materiel (r11-material-prealable.mjs) a mesure 0
//  Baustelle P-*. Une Baustelle P-* n'existe qu'avec un Einsatz — donc
//  un Mitarbeiter-test P-* affecte a une case. Cette sonde NE FAIT QUE
//  LIRE (la porte de l'app, window.storage.get, en tant que master) et
//  dit CE QUI EXISTE DEJA parmi les Mitarbeiter P-* et leurs documents,
//  pour que le tick ne recree jamais ce qui tient deja.
//
//  Usage : node scripts/v10/oeil/r11-mitarbeiter-prealable.mjs
// ============================================================
//  RELECTURE DE L'INSTRUMENT — 03.09.2026, tick d'adaptation « oeil-72 ».
//  Cette sonde ouvre son PROPRE Chrome (elle se connecte avec le compte de
//  role master, ce que `fahrer.ecran()` ne sait pas faire : il derive la
//  session du couloir). Ce privilege lui avait fait manquer quatre regles
//  de la maison, toutes corrigees ici :
//
//  ① ELLE OUVRAIT UN SECOND CHROME HORS DE L'ECLUSE. Six mesureurs, 7,2 Go :
//     la regle du 29.08 est UN seul navigateur a la fois, et le jeton
//     « CHROME » la tient. Cette sonde lancait le sien a cote, sans jeton —
//     deux Chrome vivants sur une machine qui n'en porte qu'un. Elle passe
//     desormais par `mitSchleuse` (prend, fait, REND dans un finally :
//     c'est la correction du 03.09 apres la nuit des 45 reparateurs).
//  ② PROFIL CHROME SANS CHEMIN. Aucun `userDataDir` : Chrome fabriquait un
//     profil temporaire hors de `~/JosanV10/couloirs`, invisible au balayage
//     qui tient ces couloirs jetables (ils gonflaient a 100 Mo par mesure).
//     Le couloir est maintenant nomme, et ABSOLU — un chemin relatif est ce
//     qui avait fabrique `R08/` et `UserswilfrJosanV10profil/` a la racine
//     du depot (K-0997).
//  ③ LE CATCH INTERIEUR ETAIT MUET. Une erreur pendant la lecture du
//     stockage s'ecrivait dans `lecture.fehler` et le rapport gardait
//     `fehler:null` : un lecteur pressé y lisait « 0 Mitarbeiter P-* »
//     comme un FAIT sur l'application. L'erreur remonte maintenant au
//     rapport, et le code de sortie la dit.
//  ④ CECITE AU TEMOIN Q06/Q41. Le compte de role n'a pas toujours de profil ;
//     dans ce cas l'app ouvre « konto » avec KEIN_PROFIL_TEXT et n'ouvre
//     JAMAIS le menu master. L'attente cherchait « Mein Konto » + « Showroom »
//     pendant 60 s, ne trouvait rien, ne le disait pas, et lisait quand meme
//     le stockage d'une session sans profil. Le temoin est desormais nomme :
//     `rapport.menue` dit ce qui a ete vu, et un profil absent est une
//     ERREUR nommee, pas un silence.
//
//  Les selecteurs de la porte d'entree restent STRUCTURELS
//  (input[type=email], input[type=password], form button[type=submit]) :
//  l'ecran de connexion passe toutes ses chaines par `tt` (six langues), et
//  un texte allemand en dur y serait aveugle cinq fois sur six.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { mitSchleuse } from "../moteur/schleuse.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
// ② Le couloir de CETTE sonde : sous ~/JosanV10/couloirs, ABSOLU, et distinct
// du couloir du fahrer (elle y pose une AUTRE session — celle du compte de
// role master — et ne doit pas ecraser celle du mesureur).
const COULOIR = join(homedir(), "JosanV10", "couloirs", "profil-r11-mitarbeiter-prealable");
const MOI = `r11-mitarbeiter-prealable-${process.pid}`;
// ④ La phrase exacte de l'app quand le compte n'a aucun profil
// (src/lib/roles.js, `KEIN_PROFIL_TEXT`). Copiee, pas importee : la sonde la
// cherche DANS LE NAVIGATEUR, et importer un module de `src/` ici tirerait
// tout le graphe de l'app dans un script Node.
const KEIN_PROFIL_TEXT = "Kein Profil hinterlegt — bitte bei der Disposition melden.";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

const rapport = { am: new Date().toISOString(), fehler: null };

try {
  const pw = geheimnis();
  const master = ROLLEN.find((r) => r.drole === "master");
  if (!master) throw new Error("compte de role 'master' introuvable");

  // ① Un seul Chrome a la fois sur la machine : le jeton est pris ici et
  // RENDU par `mitSchleuse` dans son propre finally, meme si la lecture leve.
  const ecluse = await mitSchleuse("CHROME", MOI, async () => {
    const nav = await puppeteer.launch({
      executablePath: chromePfad(), headless: "new",
      userDataDir: COULOIR,
      // Un couloir est JETABLE (29.08) : il ne telecharge rien, ne garde rien.
      args: ["--no-first-run", "--no-sandbox", "--disable-gpu",
        "--disable-component-update", "--disk-cache-size=1", "--media-cache-size=1",
        "--disable-features=OptimizationHints,MediaRouter"],
      defaultViewport: { width: 1440, height: 1000 },
    });
    try {
      const ctx = await nav.createBrowserContext();
      const page = await ctx.newPage();
      await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
      await new Promise((s) => setTimeout(s, 2500));
      await page.focus("input[type=email]");
      await page.keyboard.sendCharacter(master.mail);
      await page.focus("input[type=password]");
      await page.keyboard.sendCharacter(pw);
      // Le bouton manquant est un FAIT nomme, pas un « Cannot read properties
      // of null » lache dans le catch general.
      const abgeschickt = await page.evaluate(() => {
        const b = document.querySelector("form button[type=submit]");
        if (!b) return false;
        b.click();
        return true;
      });
      if (!abgeschickt) throw new Error("bouton d'envoi de la connexion introuvable (form button[type=submit])");

      let dedans = false;
      for (let i = 0; i < 25 && !dedans; i++) {
        await new Promise((s) => setTimeout(s, 900));
        dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
      }
      if (!dedans) throw new Error("la connexion master n'aboutit pas");

      // ④ LE TEMOIN EST NOMME. Trois issues possibles, et la sonde dit
      // laquelle : le menu master, la page « konto » sans profil (Q06/Q41),
      // ou rien du tout dans le temps imparti.
      let menue = { menue_da: false, kein_profil: false, gesehen: null };
      for (let i = 0; i < 60; i++) {
        menue = await page.evaluate((keinProfil) => {
          const t = document.body.innerText || "";
          return {
            // Structurel d'abord : la barre laterale ne passe pas par `tt`.
            menue_da: !!document.querySelector(".side-nav")
              || (t.includes("Mein Konto") && t.includes("Showroom")),
            kein_profil: t.includes(keinProfil) || /Kein Profil hinterlegt/.test(t),
            gesehen: t.slice(0, 200),
          };
        }, KEIN_PROFIL_TEXT);
        if (menue.menue_da || menue.kein_profil) break;
        await new Promise((s) => setTimeout(s, 1000));
      }
      rapport.menue = menue;
      if (menue.kein_profil) {
        throw new Error("le compte de role master ouvre « konto » avec KEIN_PROFIL_TEXT "
          + "(Q06/Q41) : aucun profil n'est pose sur ce compte. Rien ne peut etre lu ici — "
          + "rejouer rollen-konten.mjs avant de conclure quoi que ce soit sur les Mitarbeiter P-*.");
      }
      if (!menue.menue_da) {
        throw new Error("ni menu master ni page « konto » apres 60 s — l'ecran n'a jamais fini "
          + `de se rendre (debut du corps : ${JSON.stringify(menue.gesehen)})`);
      }

      return page.evaluate(async () => {
        const out = {};
        try {
          const rep = await window.storage.get("app:stammdaten", true);
          const o = rep && rep.value ? JSON.parse(rep.value) : {};
          const ma = Array.isArray(o.mitarbeiter) ? o.mitarbeiter : [];
          const pMa = ma.filter((m) => /^P-/i.test(m.name || m.id || ""));
          out.mitarbeiterGesamt = ma.length;
          out.mitarbeiterP = pMa.map((m) => ({
            id: m.id, name: m.name, aktiv: m.aktiv,
            dokumenteAnzahl: Array.isArray(m.dokumente) ? m.dokumente.length : 0,
            dokumente: (Array.isArray(m.dokumente) ? m.dokumente : []).map((d) => ({
              typ: d.typ, gueltigBis: d.gueltigBis, status: d.status,
            })),
          }));
        } catch (e) { out.fehler = String(e).slice(0, 200); }
        return out;
      });
    } finally {
      // Le sol du navigateur, rendu quoi qu'il arrive.
      try { await nav.close(); } catch { /* deja fermee */ }
    }
  }, { pollMs: 10000, maxWartenMs: 20 * 60000 });

  if (!ecluse.genommen) {
    // Une rubrique NON jouee est un fait ouvert, jamais un vert (Wortlaut 186).
    throw new Error("PAS PU MESURER A L'ECRAN : l'ecluse du navigateur est tenue depuis "
      + `${ecluse.alterMin ?? "?"} min par ${ecluse.wer ?? "un autre mesureur"}. `
      + "A deposer en art:'konstat' — la rubrique n'a pas ete jouee.");
  }

  rapport.lecture = ecluse.wert;
  // ③ Une erreur de lecture ne reste plus enfermee dans `lecture`.
  if (ecluse.wert && ecluse.wert.fehler) {
    rapport.fehler = "lecture du stockage : " + ecluse.wert.fehler;
  }
} catch (e) {
  rapport.fehler = String((e && e.message) || e);
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R11-MITARBEITER-PREALABLE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
// Le tick lit un code de sortie : sans lui, un prealable en echec passait
// pour un prealable qui n'a rien trouve.
process.exitCode = rapport.fehler ? 1 : 0;
