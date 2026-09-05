// ============================================================
//  05.09.2026 — VOIE 2 (mesureur S19/S20/S21) · SE CONNECTER COMME UN
//  DEUXIEME ROLE, DANS UN CONTEXTE ISOLE DU MEME CHROME.
//
//  POURQUOI. S19 exige de VOIR une session vivante (Irina/Lohnbuchhaltung)
//  encaisser en direct le retrait d'un droit décidé dans UNE AUTRE session
//  (Wilfrid/Administrator) — deux sessions simultanées, pas une bascule de
//  profil séquentielle. `browser.createBrowserContext()` ouvre un DEUXIEME
//  contexte (cookies/local storage isolés) dans le MEME processus Chrome
//  (donc dans le même budget « un seul Chrome ouvert » de la voie) : la
//  page du contexte principal reste le maître (Administrator), une page du
//  contexte isolé se connecte comme un compte p-rolle-<role> DIFFERENT.
//
//  LE SECRET. Les 11 comptes p-rolle-*@josan-test.invalid partagent UN
//  mot de passe, posé par scripts/v10/oeil/rollen-konten.mjs dans
//  ~/JosanV10/rollen-konten.credential.xml (DPAPI, machine+utilisateur).
//  Il est lu ICI, gardé UNIQUEMENT en mémoire du process Node, tapé au
//  clavier de la page (jamais collé, jamais loggé, jamais rendu au
//  rapport) — même discipline que le coffre maître (K-1715 §2).
// ============================================================
import { homedir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function rollenMotDePasse() {
  const lu = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    if (Test-Path '${COFFRE}') {
      $c = Import-Clixml '${COFFRE}'
      $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
      try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
      finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
    }`], { encoding: "utf8" }).trim();
  if (!lu) throw new Error("coffre rollen-konten absent ou vide — node scripts/v10/oeil/rollen-konten.mjs n'a pas ete joue");
  return lu;
}

/** Connecte `page` (déjà sur o.base, ou pas encore) comme le compte de
 *  rôle `mail` (p-rolle-xxx@josan-test.invalid). Rend {ok, grund}. */
export async function connecterCommeRole(page, o, mail) {
  const pw = rollenMotDePasse();
  try {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1200);
    // Onglet « Disposition » — les comptes de rôle sont role=disposition.
    const ongletOk = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /^Disposition$/i.test((x.innerText || "").trim()));
      if (!b) return false;
      b.click(); return true;
    });
    await o.attendre(400);
    const champsOk = await page.evaluate((m) => {
      const em = document.querySelector('input[type="email"]');
      const pwEl = document.querySelector('input[type="password"]');
      if (!em || !pwEl) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(em, m); em.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    }, mail);
    if (!champsOk) return { ok: false, grund: "champ e-mail introuvable sur l'ecran d'accueil" };
    await page.type('input[type="password"]', pw, { delay: 12 });
    await page.evaluate(() => {
      const f = document.querySelector("form");
      if (f) f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    });
    await o.attendre(2500);
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector('input[type="password"]'),
      nav: !!document.querySelector(".side-nav"),
      wahl: /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""),
      err: (document.body.innerText || "").match(/[^\n]*ungültig[^\n]*|[^\n]*falsch[^\n]*/i)?.[0] || null,
    }));
    if (etat.form) return { ok: false, grund: `formulaire encore present apres soumission (err lue: ${etat.err || "aucune"})` };
    if (etat.wahl) {
      await page.evaluate(() => {
        const b = [...document.querySelectorAll(".pw-tile, button")].find((x) => x.getBoundingClientRect().width > 0);
        if (b) b.click();
      });
      await o.attendre(1500);
    }
    return { ok: true, ongletDisposition: ongletOk };
  } catch (e) {
    return { ok: false, grund: `exception: ${String(e).slice(0, 200)}` };
  } finally {
    // eslint-disable-next-line no-unused-vars
  }
}
