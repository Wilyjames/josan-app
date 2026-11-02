// Suite directe : la session laissee par s49-50-51-action-voie3 est deja
// p-rolle-mitarbeiter (Turc) — on continue le geste depuis la ou ca s'est
// arrete, sans reconnexion.
import { corpsTexte, boutonsVisibles } from "./_s49-51-voie3-gemeinsam.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";

const ROLLEN_COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
function rollenPasswortLire() {
  try {
    const lu = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
      if (Test-Path '${ROLLEN_COFFRE}') {
        $c = Import-Clixml '${ROLLEN_COFFRE}'
        $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
        try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
        finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
      }`], { encoding: "utf8", timeout: 15000, windowsHide: true });
    const pw = lu.trim();
    return { da: !!pw, pw: pw || null };
  } catch (e) { return { da: false, pw: null, motif: String((e && e.message) || e).slice(0, 160) }; }
}
async function seConnecterRole(page, o, mail) {
  const secret = rollenPasswortLire();
  if (!secret.da) return { ok: false, grund: "coffre illisible" };
  const aEmail = await page.$("input[type=email]");
  if (!aEmail) return { ok: false, grund: "pas de formulaire de connexion sur cet ecran" };
  await page.evaluate(() => { const i = document.querySelector("input[type=email]"); if (i) i.value = ""; });
  await page.type("input[type=email]", mail, { delay: 15 });
  await page.type("input[type=password]", secret.pw, { delay: 15 });
  const soumis = await page.evaluate(() => {
    const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
    if (!form) return false;
    const btn = form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop();
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!soumis) return { ok: false, grund: "bouton de soumission introuvable" };
  await o.attendre(2500);
  let etat = null;
  for (let i = 0; i < 20; i++) {
    etat = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200) }));
    if (!/^L[äa]dt/.test(etat.corps.trim())) break;
    await o.attendre(2500);
  }
  return { ok: !etat.form, etat };
}

export const probe = {
  nom: "s50-51-suite-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S50/S51 (voie3) — suite du geste Stepper Kraftstoff (session tr, P-R01-VOLLZEIT)",
  joue: async (page, o) => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(2000);
    let corps = await corpsTexte(page);
    o.mesure("suite_ecran_initial", corps.slice(0, 300));

    // Si un formulaire de connexion se montre (session expiree ou fraiche),
    // se reconnecter comme p-rolle-mitarbeiter.
    const aForm = await page.$("input[type=email]");
    if (aForm) {
      const conn = await seConnecterRole(page, o, "p-rolle-mitarbeiter@josan-test.invalid");
      o.ok(conn.ok, `suite : session p-rolle-mitarbeiter (re)nee${conn.ok ? "" : ` — ${JSON.stringify(conn.etat || conn.grund)}`}`);
      if (!conn.ok) return;
      await o.attendre(1500);
    } else {
      o.ok(true, "suite : session p-rolle-mitarbeiter deja vivante (pas de formulaire)");
    }

    corps = await corpsTexte(page);
    o.mesure("suite_corps_apres_connexion", corps.slice(0, 400));
    const boutonsTop = await boutonsVisibles(page);
    o.mesure("suite_boutons_top", boutonsTop);

    // Onglet des demandes — "Talepler" (tr) sinon "Anträge" (de) sinon 1er
    // bouton court parmi les tabs connus.
    let onglet = await klickText(page, "Talepler");
    if (!onglet) onglet = await klickText(page, "Anträge");
    o.mesure("suite_onglet_talepler_clic", onglet);
    await o.attendre(1200);
    corps = await corpsTexte(page);
    o.mesure("suite_talepler_corps", corps.slice(0, 700));
    const boutonsTalepler = await boutonsVisibles(page);
    o.mesure("suite_talepler_boutons", boutonsTalepler);

    // Chercher l'entree Kraftstoff (tr: "Yakıt") — clic large sur tout
    // bouton contenant "yak" (Yakıt) ou "Kraftstoff".
    let entreeFuel = await page.evaluate(() => {
      const cands = [...document.querySelectorAll("button, a, li, div")]
        .filter((e) => (e.offsetParent || e.getClientRects().length))
        .map((e) => (e.innerText || "").trim())
        .filter((t) => t && t.length < 40 && /yak[ıi]t|kraftstoff|fuel|paliwo|combustibil|yakit/i.test(t));
      return [...new Set(cands)];
    });
    o.mesure("suite_entree_fuel_candidats", entreeFuel);
    let clicFuel = false;
    if (entreeFuel.length) clicFuel = await klickText(page, entreeFuel[0]);
    o.mesure("suite_clic_fuel", { candidat: entreeFuel[0] || null, clic: clicFuel });
    await o.attendre(1500);
    corps = await corpsTexte(page);
    o.mesure("suite_apres_clic_fuel_corps", corps.slice(0, 700));
    const boutonsApresFuel = await boutonsVisibles(page);
    o.mesure("suite_apres_clic_fuel_boutons", boutonsApresFuel);
  },
};
