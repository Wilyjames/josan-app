// ============================================================
//  V10 · R07 — PREALABLE : LE CATALOGUE DOKUMENTTYPEN ET LES P-* EXISTANTS.
//
//  NE FAIT QUE LIRE (window.storage.get, en tant que master). Dit ce qui
//  existe deja avant que ce tick ne fabrique quoi que ce soit, pour ne
//  jamais recreer ce qui tient deja (meme doctrine que r11-mitarbeiter-
//  prealable.mjs).
//
//  ETAT AU 03.09.2026 (nuit des 32 mesureurs + 45 reparateurs, registre
//  K-1452..K-1524, dossier des regles clos par K-1542). Corrige ici :
//   · UN SEUL try enveloppait TOUTE la lecture : la premiere cle qui
//     trebuchait (state:verwaltung) emportait en silence app:stammdaten
//     et tout le reste, et l'erreur se rangeait dans `lecture.fehler`
//     pendant que `rapport.fehler` restait null — le rapport se lisait
//     vert. Chaque magasin a maintenant SON try, et ce qui casse
//     remonte dans `rapport.warnungen` ;
//   · la connexion cliquait un querySelector non garde, dormait 2500 ms
//     au lieu d'attendre le champ, et n'avait PAS de timeout au goto ;
//   · « plus de champ mot de passe » valait « connecte » — Q06/Q41 fait
//     pourtant atterrir un profil inconnu sur « konto » avec
//     KEIN_PROFIL_TEXT, sans champ ni menu master ;
//   · l'attente du menu tournait 60 s puis continuait sans rien dire ;
//   · un echec sortait avec le code 0.
//  La migration 20260902180000 ouvre le DROIT D'ECRIRE state:verwaltung —
//  ce prealable, lui, ne fait toujours que LIRE.
//
//  Usage : node scripts/v10/oeil/r07-prealable.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad } from "../gemeinsam.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

// 03.09.2026 — les ecrans SANS champ mot de passe qui ne sont PAS l'app
// (texte du profil inconnu : src/lib/roles.js, KEIN_PROFIL_TEXT).
const KEIN_PROFIL_TEXT = "Kein Profil hinterlegt — bitte bei der Disposition melden.";
const SACKGASSEN = [KEIN_PROFIL_TEXT, "Konto noch nicht freigeschaltet", "Keine Verbindung zum Server"];

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), fehler: null, warnungen: [] };
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector("input[type=email]", { timeout: 45000 });
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  const abgeschickt = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!abgeschickt) throw new Error("le bouton 'Anmelden' (form button[type=submit]) est absent de l'ecran de connexion");
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas : le champ mot de passe reste a l'ecran apres 22 s");
  // Le menu MASTER est le temoin : « Mein Konto » ET « Showroom ». Q06/Q41
  // dit qu'un profil non reconnu n'y arrive JAMAIS — il ouvre « konto ».
  // L'attente ne se contente donc plus d'expirer en silence.
  let menuBereit = false, sackgasse = null;
  for (let i = 0; i < 40 && !menuBereit && !sackgasse; i++) {
    const lu = await page.evaluate((liste) => {
      const t = document.body.innerText;
      return {
        menu: t.includes("Mein Konto") && t.includes("Showroom"),
        sack: liste.find((s) => t.includes(s)) || null,
      };
    }, SACKGASSEN);
    menuBereit = lu.menu; sackgasse = lu.sack;
    if (!menuBereit && !sackgasse) await new Promise((s) => setTimeout(s, 1000));
  }
  if (sackgasse) throw new Error("le compte master n'ouvre pas l'app — l'ecran dit : " + sackgasse);
  if (!menuBereit) throw new Error("apres 40 s le menu master ('Mein Konto' + 'Showroom') n'est pas rendu — la lecture serait faite hors de l'app");
  rapport.anmeldung = { menuBereit: true };

  // ============================================================
  //  03.09.2026 — UN CATCH POUR TOUT, C'ETAIT UN RAPPORT VERT SUR UNE
  //  LECTURE VIDE. Chaque magasin a son try : si `state:verwaltung`
  //  trebuche, `app:stammdaten` se lit quand meme, et l'erreur est
  //  NOMMEE (cle + message) au lieu d'etre enterree sous un `fehler`
  //  que personne ne relisait.
  // ============================================================
  const lecture = await page.evaluate(async () => {
    const out = { fehlerJeSpeicher: [] };
    const holen = async (cle) => {
      if (!window.storage || typeof window.storage.get !== "function") {
        out.fehlerJeSpeicher.push({ cle, fehler: "window.storage absent (mode demo/local ?)" });
        return {};
      }
      try {
        const rep = await window.storage.get(cle, true);
        return rep && rep.value ? JSON.parse(rep.value) : {};
      } catch (e) {
        out.fehlerJeSpeicher.push({ cle, fehler: String(e && e.message || e).slice(0, 300) });
        return {};
      }
    };

    const v = await holen("state:verwaltung");
    const s = await holen("app:stammdaten");

    out.dokumentTypenAnzahl = Array.isArray(v.dokumentTypen) ? v.dokumentTypen.length : null;
    out.dokumentTypen = (Array.isArray(v.dokumentTypen) ? v.dokumentTypen : []).map((t) => ({
      id: t.id, name: t.name, pflicht: t.pflicht ?? t.istVoraussetzung ?? null,
      kategorie: t.kategorie ?? null,
      funktionen: t.funktionen || t.jeFunktion || null,
    }));
    const ma = Array.isArray(s.mitarbeiter) ? s.mitarbeiter : [];
    const pMa = ma.filter((m) => /^P-/i.test(m.name || m.id || ""));
    out.mitarbeiterGesamt = ma.length;
    const maDok = Array.isArray(v.maDokumente) ? v.maDokumente : [];
    const schulungen = Array.isArray(v.schulungen) ? v.schulungen : [];
    const typNamen = {};
    for (const t of (Array.isArray(v.dokumentTypen) ? v.dokumentTypen : [])) typNamen[t.id] = t.name;
    out.mitarbeiterP = pMa.map((m) => {
      const docs = maDok.filter((d) => d.mitarbeiterId === m.id && !d.deletedAt);
      return {
        id: m.id, name: m.name, aktiv: m.aktiv,
        dokumenteAnzahl: docs.length,
        dokumente: docs.map((d) => ({
          typ: typNamen[d.typId] || d.typId, ablaufAm: d.ablaufAm,
          pruefungStatus: (d.pruefung && d.pruefung.status) || "ungeprueft",
        })),
        schulungenAnzahl: schulungen.filter((sc) => sc.mitarbeiterId === m.id).length,
      };
    });
    out.dokumentRegel = s.dokumentRegel || null;
    out.maDokumenteGesamt = maDok.length;
    out.schulungenGesamt = schulungen.length;
    out.kostenPositionenGesamt = Array.isArray(v.kostenPositionen) ? v.kostenPositionen.length : null;
    return out;
  });
  rapport.lecture = lecture;
  // Ce qui a casse DANS la page remonte au niveau du rapport : personne
  // ne relit un `lecture.fehler` enterre.
  for (const f of lecture.fehlerJeSpeicher || []) {
    rapport.warnungen.push("lecture de '" + f.cle + "' impossible : " + f.fehler);
  }
} catch (e) {
  rapport.fehler = String(e && e.message || e);
} finally {
  await nav.close();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-PREALABLE.json");
writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
console.log("ecrit : " + cible);
// 03.09.2026 — un echec sortait avec le code 0 : le rapport portait
// « fehler », l'appelant lisait un vert. Une lecture partielle
// (warnungen) ne fait pas rougir : elle se dit, elle ne ment pas.
if (rapport.fehler) process.exitCode = 1;
