// ============================================================
//  06.09.2026 — voie3 · CORRECTIF D'URGENCE. La bascule ui.lang="fr"
//  faite pour repariert[4] de S98 (session isolee p-rolle-unterkunft)
//  a change un etat GLOBAL ("app:ui" / Anzeige-Einstellungen — une
//  seule ligne cote serveur, jamais partitionnee par utilisateur) :
//  la porte "Profil wählen" se rend desormais en francais pour TOUT LE
//  MONDE, y compris les autres voies. On remet "de" ici, par la MEME
//  session isolee (jamais Administrator), et on VERIFIE a l'ecran que
//  la porte redevient allemande.
// ============================================================
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";

function rollePw() {
  const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
  const out = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    if (Test-Path '${COFFRE}') {
      $c = Import-Clixml '${COFFRE}'
      $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
      try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
      finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
    }`], { encoding: "utf8" }).trim();
  return out || null;
}

export const probe = {
  nom: "zz-revert-langue-globale-voie3",
  braucht: "oeffentlich",
  origine: "correctif d'urgence — revert ui.lang fr->de apres effet de bord global (S98 repariert[4])",
  joue: async (page, o) => {
    const pw = rollePw();
    o.ok(!!pw, "mot de passe partage p-rolle-* lisible");
    if (!pw) return;

    await page.goto(o.base, { waitUntil: "domcontentloaded" });
    try {
      await page.waitForFunction(() => document.querySelectorAll("input[type=email]").length === 1
        && document.querySelectorAll("input[type=password]").length === 1, { timeout: 60000, polling: 200 });
    } catch (e) {
      o.ok(false, `formulaire de connexion jamais rendu : ${String(e).slice(0, 150)}`);
      return;
    }
    // Onglet Disposition (index 1) pour p-rolle-unterkunft.
    await page.evaluate(() => { const t = [...document.querySelectorAll(".jg-tab")][1]; if (t) t.click(); });
    await new Promise((r) => setTimeout(r, 500));
    await page.evaluate((mail, pw) => {
      const setter = (el, v) => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(el, v);
        el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); };
      setter(document.querySelector("input[type=email]"), mail);
      setter(document.querySelector("input[type=password]"), pw);
    }, "p-rolle-unterkunft@josan-test.invalid", pw);
    const clicSubmit = await page.evaluate(() => { const b = document.querySelector("form button[type=submit]"); if (b) { b.click(); return true; } return false; });
    o.ok(clicSubmit, "bouton de soumission trouve et clique");

    let vivante = false, ecranAvant = "";
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      const etat = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), nav: !!document.querySelector(".side-nav"), corps: (document.body.innerText || "").slice(0, 200) }));
      ecranAvant = etat.corps;
      if (etat.nav) { vivante = true; break; }
      if (!etat.form) continue;
    }
    o.ok(vivante, `session isolee p-rolle-unterkunft vivante (dernier ecran vu : « ${ecranAvant} »)`);
    o.mesure("langue_avant_correctif", await page.evaluate(() => document.querySelector("select.lang-sel:not(.ma-lang)")?.value || null));
    if (!vivante) return;

    const remis = await page.evaluate(() => {
      const sel = document.querySelector("select.lang-sel:not(.ma-lang)");
      if (!sel) return { ok: false };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    });
    o.ok(remis.ok, "selecteur d'en-tete trouve, remis sur 'de'");
    await new Promise((r) => setTimeout(r, 1800));

    // Verification INDEPENDANTE : nouvelle page anonyme, porte "Profil wählen" en allemand.
    const verifPage = await page.browser().newPage();
    await verifPage.goto(o.base, { waitUntil: "networkidle2" });
    await new Promise((r) => setTimeout(r, 2000));
    const texteVerif = await verifPage.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200));
    o.mesure("texte_porte_apres_correctif", texteVerif);
    o.ok(/Profil w[äa]hlen|Administrator/i.test(texteVerif) && !/Sélectionnez un profil/i.test(texteVerif),
      `la porte redevient allemande sur une page NEUVE (texte lu : « ${texteVerif} »)`);
    await verifPage.close();
  },
};
