// ============================================================
//  LAUF 4 · K9 · L'ÉTAT DE SESSION D'UN COMPTE, ENREGISTRÉ UNE FOIS (Wortlaut 540).
//
//  Le joueur ouvre chaque compte depuis son état de session (`storageState`).
//  Quand un compte n'en a pas encore, ou plus de vivant, cet outil le crée
//  par LA PORTE DE LA MAISON, `anmeldenVt2609ImFenster`
//  (scripts/v10/oeil/vt2609-anmeldung.mjs), qui lit le mot de passe des
//  comptes de campagne par `geheimnisLesen` : la variable
//  JOSAN_V10_KAMPAGNE_PASSWORT (posée par Wilfrid dans les réglages de
//  l'environnement), sinon le coffre DPAPI du PC.
//
//  LES GARDES, en plus de celles de la porte :
//    · la connexion se fait dans un contexte À PART, SANS trace Playwright :
//      une trace enregistre le texte tapé et les en-têtes du réseau ; le
//      contexte de connexion n'en ouvre jamais, et il est refermé avant que
//      le joueur ouvre le sien ;
//    · refus de démarrer si DEBUG ou PWDEBUG demandent les journaux de
//      Playwright (ils écriraient le texte tapé) ;
//    · le secret n'est jamais rendu par un page.evaluate, jamais écrit dans
//      un fichier, un journal ou un rapport : seule la porte le touche ;
//    · l'état est écrit dans le dossier des états, HORS du dépôt (konten.mjs
//      le refuse dedans), et seulement s'il porte une session ;
//    · un compte réservé à l'autre machine (--konten) n'est jamais connecté
//      ici : deux machines sur un compte se volent le refresh token.
//
//  Usage :
//    node scripts/v10/lauf4/ecran/anmelden.mjs --konten p-rolle-lohn,p-vt2609-m03
//         [--basis http://lauf4.staging.localhost:4609] [--state-dir D]
//         [--kanal chrome|chromium] [--chrome-pfad P] [--pruefen] [--neu]
//    --pruefen  dit seulement, pour chaque compte, si son état porte une session (rien n'est ouvert)
//    --neu      reconnecte même un compte dont l'état semble vivant
// ============================================================
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { umgebungVonHost } from "../../../../src/lib/umgebung.js";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../../oeil/vt2609-anmeldung.mjs";
import { stateDir, statePfad, stateBefund, stateSchreiben, kontoPruefen, kontoMail, kontenFilter, originVon, PROFIL_KONTO, MITARBEITER_KONTEN } from "./konten.mjs";
import { STANDARD_HOST, STANDARD_PORT } from "./kopie.mjs";
import { resoudreCheminChromium } from "./chromium-resoudre.mjs";

/** Les journaux de Playwright écriraient le texte tapé : refus nommé. */
export function journalGefahr(env = process.env) {
  if (/pw:/i.test(String(env.DEBUG || ""))) return "DEBUG demande les journaux de Playwright (pw:…) : ils écriraient le texte tapé";
  if (String(env.PWDEBUG || "").trim()) return "PWDEBUG est posé : l'inspecteur de Playwright montrerait le texte tapé";
  return null;
}

/** L'adresse de base n'est jouable que si elle mène au staging (jamais la production). */
export function basisPruefen(basis) {
  let u;
  try { u = new URL(basis); } catch { throw new Error(`adresse de base illisible : ${basis}`); }
  const welt = umgebungVonHost(u.hostname);
  if (welt !== "staging") throw new Error(`adresse ${u.origin} refusée : l'app la brancherait sur « ${welt} » (src/lib/umgebung.js) ; seule une adresse du staging se joue`);
  return u.origin;
}

/** Ce que dit l'état de chaque compte, sans rien ouvrir. */
export function zustandDerKonten(konten, { dir, origin, lesen = (p) => readFileSync(p, "utf8"), existiert = existsSync }) {
  return konten.map((k) => {
    const pfad = statePfad(dir, k);
    if (!existiert(pfad)) return { konto: k, ok: false, grund: "aucun état enregistré" };
    try { const b = stateBefund(JSON.parse(lesen(pfad)), origin); return { konto: k, ok: b.ok, grund: b.grund, echeance: b.befund && b.befund.echeance }; }
    catch (e) { return { konto: k, ok: false, grund: `état illisible : ${e.message}` }; }
  });
}

/**
 * Connecte UN compte dans un contexte sans trace et écrit son état.
 * Rend { konto, lebt, grund } : jamais le secret, jamais le jeton.
 */
export async function kontoAnmelden(browser, { konto, basis, dir, log = console.log }) {
  const k = kontoPruefen(konto);
  const gefahr = journalGefahr();
  if (gefahr) return { konto: k, lebt: false, grund: `connexion refusée : ${gefahr}` };
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 90000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: kontoMail(k), kurz: k }, sekunden: 45 });
    if (!r.lebt) return { konto: k, lebt: false, grund: r.grund };
    const state = await context.storageState();
    const w = stateSchreiben(statePfad(dir, k), state, originVon(basis));
    log(`  ${k} : ${w.geschrieben ? "état écrit" : w.grund}`);
    return { konto: k, lebt: w.geschrieben, grund: w.geschrieben ? r.grund : w.grund };
  } finally {
    await context.close().catch(() => {});
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const flag = (n) => args.includes(n);
  try {
    const basis = basisPruefen(arg("--basis", `http://${STANDARD_HOST}:${STANDARD_PORT}`));
    const dir = stateDir({ stateDir: arg("--state-dir") });
    const spec = arg("--konten");
    const alle = [...Object.values(PROFIL_KONTO), ...MITARBEITER_KONTEN];
    const konten = spec ? kontenFilter(spec).liste : alle;
    const zustand = zustandDerKonten(konten, { dir, origin: basis });
    for (const z of zustand) console.log(`${z.ok ? "vivant " : "absent "} ${z.konto} : ${z.grund}${z.echeance ? ` (échéance ${z.echeance})` : ""}`);
    if (flag("--pruefen")) process.exit(zustand.every((z) => z.ok) ? 0 : 1);
    const zuTun = zustand.filter((z) => flag("--neu") || !z.ok).map((z) => z.konto);
    if (!zuTun.length) { console.log("Tous les états portent une session : rien à connecter."); process.exit(0); }
    const coffre = kampagneCoffreVorhanden();
    if (!coffre.da) { console.error(`ANMELDEN : ${coffre.grund}`); process.exit(2); }
    const gefahr = journalGefahr();
    if (gefahr) { console.error(`ANMELDEN : ${gefahr}`); process.exit(2); }
    const { chromium } = await import("@playwright/test");
    const kanal = arg("--kanal", "chrome");
    const chromePfad = arg("--chrome-pfad") || (kanal === "chromium" ? resoudreCheminChromium() : null);
    const browser = await chromium.launch({ headless: !flag("--sichtbar"), ...(kanal === "chrome" ? { channel: "chrome" } : {}), ...(chromePfad ? { executablePath: chromePfad } : {}) });
    let fehler = 0;
    try {
      for (const k of zuTun) {
        const r = await kontoAnmelden(browser, { konto: k, basis, dir });
        console.log(`${r.lebt ? "connecté" : "ÉCHEC   "} ${r.konto} : ${r.grund}`);
        if (!r.lebt) fehler++;
      }
    } finally { await browser.close().catch(() => {}); }
    process.exit(fehler ? 1 : 0);
  } catch (e) { console.error(`ANMELDEN : ${e.message}`); process.exit(2); }
}
