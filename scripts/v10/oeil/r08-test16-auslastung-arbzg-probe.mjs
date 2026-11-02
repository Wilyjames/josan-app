// ============================================================
//  V10 · R08 — TEST 16 : AUSLASTUNG, ARBZG, JOUE AU MOMENT DE LA SAISIE
//  (dossier R08, etalons n172 "le compte dit CE QUI fait le rouge",
//  n178 "le panneau compte des problemes, pas des lignes", n179 "la
//  pastille de repos suit le JOUR").
//
//  Continue le dossier R08 (commit bb7be153, K-0076) : reprend
//  P-R08-BAUSTELLE, Kasten "Samstag" (07:00-15:00), et rouvre le
//  Planungs-Assistent DEJA prouve vert par K-0076 (6 candidats libres,
//  69 gesperrt nommes). Ce tick lit, SANS RIEN PLANIFIER, si chaque
//  candidat libre porte deja son propre chip Auslastung (Sigma h/W) et
//  son eventuel badge ArbZG -- la preuve que TEST 16 exige : le signal
//  se voit AU MOMENT DE LA SAISIE (dans l'assistant, avant tout clic
//  "einplanen"), pas seulement dans un ecran de controle separe.
//
//  ---- ADAPTATION DU 03.09.2026 (tick oeil-60), sur l'app de cette nuit.
//  Quatre defauts d'INSTRUMENT mesures en relisant src/ :
//
//  (a) « .team-pill » N'EST PLUS LE NOM DES SEULS CANDIDATS LIBRES.
//      Depuis que le panneau nomme ses exclus (App.jsx l.3905 « ⛔
//      Gesperrt » et l.3913 « 🔒 Nicht verfügbar »), les pastilles des
//      gesperrt vivent DANS le meme `.frei-list` et portent la meme
//      classe. `total_lignes` comptait donc libres + exclus melanges —
//      le contraire exact de l'etalon n178 (« on compte des problemes,
//      pas des lignes »). Les deux familles se separent par un fait du
//      DOM, pas par une couleur : l'exclu porte un `span.wchip.slate`
//      (son motif de refus, `sperrText`), le libre jamais.
//
//  (b) LE BADGE ARBZG SE LISAIT PAR SON TEXTE, QUI PASSE PAR `tt`.
//      App.jsx l.3703 : `<span className="wchip amber"
//      title="Arbeitszeitgesetz">{tt("⚠ ArbZG")}</span>`. Le TEXTE est
//      traduit (six langues), le TITRE est un litteral qui ne bouge
//      pas. On lit les deux, le titre d'abord.
//
//  (c) LES IMAGES S'ECRIVAIENT EN CHEMIN RELATIF (famille K-0997 : un
//      chemin relatif fabrique un dossier la ou le processus se trouve).
//      Elles vont maintenant sous un dossier ABSOLU calcule depuis
//      import.meta.url, jamais depuis le cwd.
//
//  (d) LE NAVIGATEUR SE PRENAIT SANS L'ECLUSE posee le 29.08
//      (scripts/v10/moteur/schleuse.mjs) : deux sondes lancees ensemble
//      ouvraient deux Chrome. Elle est prise ici comme chez les huit
//      autres sondes de l'Oeil, et rendue meme si la sonde meurt mal.
//
//  Usage : node scripts/v10/oeil/r08-test16-auslastung-arbzg-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad, warten, klickText, wartenAuf, wartenAufMenue } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// L'ECLUSE DU NAVIGATEUR (29.08) : un seul Chrome vit a la fois. Nom
// unique par processus, jeton rendu meme si la sonde meurt mal.
const MOI_CHROME = `r08-t16-auslastung-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// 03.09 — chemin ABSOLU pour les images (K-0997 : un chemin relatif a
// deja fabrique R08/ et UserswilfrJosanV10profil/ a la racine du depot).
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const BILDER = join(REPO, "docs", "AUTOPILOT", "V10", "bilder");
mkdirSync(BILDER, { recursive: true });

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 });
async function texte(p) { return p.evaluate(() => document.body.innerText); }

const pw = geheimnis();
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { test16: null, erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  // 03.09 — n°387 : on attend un FAIT (le formulaire est la), jamais une duree.
  if (!await wartenAuf(page, () => !!document.querySelector("input[type=email]") && !!document.querySelector("input[type=password]"), 40)) {
    throw new Error("l'ecran de connexion n'a jamais rendu ses deux champs");
  }
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  // 03.09 — le bouton se lit AVANT d'etre clique : un querySelector nul
  // levait « Cannot read properties of null », une erreur qui ne nommait
  // pas la cause (le formulaire pas encore rendu).
  const soumis = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click(); return true;
  });
  if (!soumis) throw new Error("bouton de connexion (form button[type=submit]) absent");

  // 03.09 — `wartenAufMenue` de gemeinsam.mjs remplace la boucle recopiee :
  // meme fait attendu (« Mein Konto » + « Showroom », dernier groupe du menu).
  if (!await wartenAufMenue(page, 45)) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickText(page, "PLANUNG");
  await klickText(page, "Wochenplan");
  await warten(1200);
  const t1 = await texte(page);
  if (!/Wochenplan|KW /.test(t1)) throw new Error("l'ecran Wochenplan ne s'est pas rendu");

  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable (placeholder « Suchen — Baustelle … », App.jsx l.4190)");
  await warten(1200);

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  // 03.09 — le detail est ouvert quand #k2-detail existe (App.jsx l.4892),
  // pas quand une seconde s'est ecoulee.
  if (!await wartenAuf(page, () => !!document.querySelector("#k2-detail"), 20)) {
    throw new Error("#k2-detail ne s'est pas rendu apres le clic sur la carte");
  }

  const clique = await klickText(page, "Assistent", { tag: "button" });
  if (!clique) throw new Error("clic sur le bouton Assistent a echoue");
  if (!await wartenAuf(page, () => !!document.querySelector(".frei-list"), 20)) {
    throw new Error("panneau .frei-list absent apres clic — l'assistant ne s'est pas ouvert");
  }
  await bild(page, "r08-t16-a-assistent-ouvert.jpeg");

  // Lire, pour chaque candidat LIBRE du panneau, son chip Sigma h/W et son
  // eventuel badge ArbZG — sans cliquer sur "einplanen".
  const releve = await page.evaluate(() => {
    const panneau = document.querySelector(".frei-list");
    if (!panneau) return null;
    const toutes = [...panneau.querySelectorAll(".team-pill")];
    // (a) 03.09 — LE PANNEAU MELE DEUX FAMILLES. L'exclu (« ⛔ Gesperrt »
    // App.jsx l.3905, « 🔒 Nicht verfügbar » l.3913) porte son motif de
    // refus dans un `span.wchip.slate` ; le candidat libre (l.3639) n'en
    // porte jamais — il porte son bouton « ＋ einplanen » (.assist-plus).
    const estGesperrt = (l) => !!l.querySelector("span.wchip.slate");
    const libres = toutes.filter((l) => !estGesperrt(l));
    const gesperrt = toutes.filter(estGesperrt);
    const details = libres.map((l) => {
      const nom = (l.innerText || "").split("\n")[0].trim();
      // Σ h/W : `<em className="fns">{fmtH} h/W</em>` (App.jsx l.3693). La
      // ligne voisine dit h/M — on ne prend que celle qui dit la SEMAINE.
      const sigma = [...l.querySelectorAll("em, .fns")].map((e) => e.innerText.trim())
        .find((t) => /\bh\s*\/\s*W\b/.test(t)) || null;
      // (b) 03.09 — le titre "Arbeitszeitgesetz" est un litteral (l.3703) ;
      // le texte « ⚠ ArbZG » passe par tt() et change de langue.
      const chips = [...l.querySelectorAll(".wchip")].map((e) => ({ texte: e.innerText.trim(), titre: e.getAttribute("title") }));
      const arbzg = chips.find((c) => (c.titre || "") === "Arbeitszeitgesetz" || /ArbZG/i.test(c.texte || "")) || null;
      return {
        nom,
        chip_auslastung_h_par_semaine: sigma,
        badge_arbzg: arbzg ? arbzg.texte : null,
        badge_arbzg_par_titre: !!(arbzg && (arbzg.titre || "") === "Arbeitszeitgesetz"),
        a_bouton_einplanen: !!l.querySelector(".assist-plus"),
        html_snippet: l.innerHTML.slice(0, 400),
      };
    });
    return {
      total_pastilles: toutes.length,
      candidats_libres: libres.length,
      pastilles_gesperrt_ou_nicht_frei: gesperrt.length,
      details,
      texte_complet: panneau.innerText.slice(0, 2000),
    };
  });
  if (!releve) throw new Error("panneau .frei-list disparu entre l'attente et la lecture");

  // n178 — on compte des PROBLEMES, pas des lignes : combien de candidats
  // libres portent effectivement chacun des deux signaux.
  constats.test16 = releve;
  constats.libres_avec_chip_auslastung = releve.details.filter((d) => d.chip_auslastung_h_par_semaine).length;
  constats.libres_avec_badge_arbzg = releve.details.filter((d) => d.badge_arbzg).length;
  constats.libres_sans_chip_auslastung = releve.details.filter((d) => !d.chip_auslastung_h_par_semaine).map((d) => d.nom);

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
  gib("CHROME", MOI_CHROME);
}
