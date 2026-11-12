// ============================================================
//  VT2609 · LES PROFILS DE LA CAMPAGNE — un profil Chrome par compte de
//  test, connecté une fois sur le staging, réutilisé sans mot de passe par
//  chaque geste (`schirm.mjs --profil <chemin>`).
//
//  Comptes : les quatorze rôles p-rolle-* et les quinze Mitarbeiter
//  p-vt2609-m01…m15 (rollen-konten.mjs). Le mot de passe partagé est lu
//  au coffre DPAPI (%USERPROFILE%\JosanV10\rollen-konten.credential.xml)
//  dans la mémoire du processus et tapé dans le champ : il ne sort jamais
//  sur une sortie, un fichier ou un rapport.
//
//    node scripts/v10/oeil/vt2609-profile.mjs [--nur m03,lohn] [--url <staging>]
//  Sortie : une ligne par compte, OK ou ECHEC avec le motif lisible.
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { pathToFileURL } from "node:url";
import { existsSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { chromePfad, chromeSandkastenArgs } from "../gemeinsam.mjs";
// 11.09.2026 — l'écluse PAR PROFIL : ce script ouvre Chrome sur le dossier de
// profil d'un compte, et une recette de campagne peut vouloir le même au même
// moment. Deux navigateurs sur un seul dossier de profil l'abîment. Même
// convention que le lanceur et que rz-direkt : « CHROME-<profil> ».
import { mitSchleuse } from "../moteur/schleuse.mjs";
import { ALLE_ROLLEN, VT2609_KONTEN } from "./rollen-konten.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const BASE = arg("--url", "https://josan-app-staging.josan-cockpit.workers.dev");
const NUR = (arg("--nur", "") || "").split(",").map((x) => x.trim()).filter(Boolean);
const WURZEL = join(homedir(), "JosanV10");
const COFFRE = join(WURZEL, "rollen-konten.credential.xml");

export const profilPfadVt2609 = (kurz) => join(WURZEL, `profil-vt2609-${kurz}`);
export const KONTEN = [
  ...ALLE_ROLLEN.map((r) => ({ kurz: r.drole, mail: r.mail, art: "rolle" })),
  ...VT2609_KONTEN.map((m) => ({ kurz: m.mitarbeiterId, mail: m.mail, art: "mitarbeiter" })),
];

/** Le mot de passe partage des comptes de campagne, lu au coffre DPAPI dans
 *  la MEMOIRE du processus. Exporte depuis le 14.09.2026 pour que le lanceur
 *  puisse se connecter DANS la fenetre ou il mesure, au lieu de dependre d un
 *  second navigateur : deux navigateurs sur un meme profil font tourner le
 *  refresh token de Supabase, et celui qui arrive en second trouve le
 *  formulaire de connexion (K-1715). Une seule copie de cette lecture existe,
 *  ici ; le secret ne sort jamais vers une sortie, un fichier ou un rapport. */
export function geheimnisLesen() {
  // ----------------------------------------------------------
  //  24.09.2026 — LE COFFRE D UN POSTE SANS DPAPI.
  //
  //  Le coffre DPAPI est un objet WINDOWS : il se lit par PowerShell, il
  //  est chiffre pour l utilisateur de la machine, et il n existe pas
  //  ailleurs. Depuis que la campagne se joue aussi depuis une machine de
  //  travail Linux, cette fonction levait « coffre absent » et toute
  //  connexion de campagne mourait la, avant le premier geste.
  //
  //  LE SECOND COFFRE EST LA VARIABLE D ENVIRONNEMENT
  //  JOSAN_V10_KAMPAGNE_PASSWORT, posee dans les reglages de
  //  l environnement (jamais dans le depot, jamais sur une ligne de
  //  commande, jamais dans une conversation). Elle est essayee D ABORD
  //  parce qu un poste qui la porte l a posee EXPRES ; sur le poste de
  //  le propriétaire elle est absente et rien ne change : le coffre DPAPI reste
  //  le chemin normal.
  //
  //  LES GARDES NE BOUGENT PAS : le secret ne quitte pas cette fonction
  //  vers une sortie, un fichier, un registre ou un rapport, et l appelant
  //  le remet a null des qu il l a tape (`anmeldenVt2609ImFenster`). On ne
  //  dit jamais sa valeur, ni sa longueur : seulement qu il est vide ou
  //  non, et par quel coffre il est venu.
  // ----------------------------------------------------------
  const ausUmgebung = String(process.env.JOSAN_V10_KAMPAGNE_PASSWORT || "");
  if (ausUmgebung.trim()) return ausUmgebung.trim();
  if (!existsSync(COFFRE)) {
    throw new Error(process.platform === "win32"
      ? `coffre absent (${COFFRE}) : rollen-konten.mjs --staging le pose`
      : `aucun coffre sur ce poste : ni JOSAN_V10_KAMPAGNE_PASSWORT dans l environnement, ni ${COFFRE} (DPAPI, Windows seulement)`);
  }
  if (process.platform !== "win32") {
    throw new Error(`le coffre DPAPI (${COFFRE}) ne se lit que sous Windows : poser JOSAN_V10_KAMPAGNE_PASSWORT dans l environnement de ce poste`);
  }
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8", windowsHide: true });
  if (!pw.trim()) throw new Error("coffre vide");
  return pw.trim();
}

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
async function etat(page) {
  return page.evaluate(() => {
    const t = (document.body && document.body.innerText) || "";
    return {
      formular: !!document.querySelector("form input[type=password]"),
      abgelaufen: t.indexOf("Sitzung ist abgelaufen") >= 0,
      keineRolle: t.indexOf("keiner Rolle zugeordnet") >= 0,
      profilwahl: t.indexOf("Profil wählen") >= 0,
      fehler: (document.querySelector(".jg-err, [role=alert]") || {}).innerText || "",
      text: t.replace(/\s+/g, " ").slice(0, 160),
    };
  });
}

async function anmelden(konto, pw) {
  const pfad = profilPfadVt2609(konto.kurz);
  mkdirSync(pfad, { recursive: true });
  const t0 = Date.now();
  const art = `CHROME-${String(pfad).replace(/[^A-Za-z0-9_-]+/g, "_").slice(-60)}`;
  const jeton = await mitSchleuse(art, `vt2609-profile-${process.pid}`, () => anmeldenImProfil(konto, pw, pfad, t0), { pollMs: 5000, maxWartenMs: 10 * 60000 });
  if (!jeton.genommen) return { ok: false, grund: `l'écluse du profil est tenue par ${jeton.wer || "un autre"} — rien tenté`, s: (Date.now() - t0) / 1000 };
  return jeton.wert;
}

async function anmeldenImProfil(konto, pw, pfad, t0) {
  const nav = await puppeteer.launch({ executablePath: chromePfad(), headless: true, userDataDir: pfad, args: [...chromeSandkastenArgs(), "--no-first-run", "--window-size=1400,900"] });
  try {
    const page = await nav.newPage();
    page.setDefaultNavigationTimeout(60000);
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    let e = null;
    for (let i = 0; i < 40; i++) { await warten(500); e = await etat(page); if (e.formular || (!e.formular && e.text.length > 40 && i > 6)) break; }
    if (!e.formular) {
      // déjà connecté (profil réutilisé) : on relit seulement.
      return { ok: !e.abgelaufen && !e.keineRolle, grund: `session déjà ouverte (${e.text.slice(0, 60)})`, s: (Date.now() - t0) / 1000 };
    }
    await page.click("form input[type=email]", { clickCount: 3 });
    await page.type("form input[type=email]", konto.mail, { delay: 5 });
    await page.click("form input[type=password]", { clickCount: 3 });
    await page.type("form input[type=password]", pw, { delay: 5 });
    await page.click("form button[type=submit]");
    let apres = null;
    for (let i = 0; i < 90; i++) { await warten(500); apres = await etat(page); if (!apres.formular || apres.fehler) break; }
    if (apres.formular) return { ok: false, grund: `formulaire toujours là après 45 s${apres.fehler ? " : " + apres.fehler.slice(0, 100) : ""}`, s: (Date.now() - t0) / 1000 };
    if (apres.keineRolle) return { ok: false, grund: "compte sans rôle (profiles)", s: (Date.now() - t0) / 1000 };
    await warten(2500);
    const fin = await etat(page);
    writeFileSync(join(pfad, "JOSAN-VT2609.json"), JSON.stringify({ konto: konto.mail, kurz: konto.kurz, art: konto.art, url: BASE, angemeldet_am: new Date().toISOString() }, null, 1));
    return { ok: !fin.abgelaufen, grund: fin.profilwahl ? "connecté, porte « Profil wählen »" : `connecté (${fin.text.slice(0, 50)})`, s: (Date.now() - t0) / 1000 };
  } finally { await nav.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pw = geheimnisLesen();
  const liste = KONTEN.filter((k) => !NUR.length || NUR.includes(k.kurz));
  let ok = 0;
  for (const k of liste) {
    let r;
    try { r = await anmelden(k, pw); } catch (e) { r = { ok: false, grund: String((e && e.message) || e).slice(0, 120), s: 0 }; }
    if (r.ok) ok++;
    console.log(`${r.ok ? "OK    " : "ECHEC "} ${k.kurz.padEnd(16)} ${k.mail.padEnd(40)} ${r.s.toFixed(1).padStart(5)} s  ${r.grund}`);
    await warten(15000);
  }
  console.log(`${ok}/${liste.length} profils connectés sous ${WURZEL}`);
  process.exit(ok === liste.length ? 0 : 1);
}
