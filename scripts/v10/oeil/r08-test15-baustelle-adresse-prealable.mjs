// ============================================================
//  V10 · R08 — TEST 15 : PRÉALABLE MANQUANT, POSÉ UNE FOIS.
//
//  Le premier passage de r08-test15-adressen-matrix-probe.mjs (28.08)
//  a mesuré que les SOUS-TESTS ② (n174, adresse absurde) et ③ (cas
//  positif) rendaient tous deux « Für diese Baustelle ist keine
//  Adresse hinterlegt » — la MÊME réponse que le sous-test ①, qui la
//  déclenche EXPRÈS. Cause : P-R08-BAUSTELLE existe bien dans le plan
//  (K-0073, Kasten Samstag 07:00-15:00) mais son adresse n'a JAMAIS été
//  saisie dans le carnet `sd.baustellenAdr` (Kraftstoff → 📊 Auswertung
//  (Wochen-Tabelle) → 📍 Adressen) — un champ SÉPARÉ de « la Baustelle
//  existe dans le plan ». Le dossier hérité (K-0073) confirmait le
//  premier fait, jamais le second ; l'hypothèse du tick mort qui a
//  écrit le probe ("adresse réelle, posée au tick K-0073") était fausse.
//
//  CE SCRIPT POSE CETTE ADRESSE UNE FOIS, COMME LE SOL P-* DES
//  MITARBEITER (Wortlaut 174/175, préalable qui RESTE pour toute la
//  campagne) : une saisie normale, par le rôle kraftstoff/master, dans
//  l'écran prévu à cet effet — aucune écriture directe en base, aucun
//  contournement de l'UI. Adresse choisie DIFFÉRENTE de celle des
//  sous-tests Unterkunft (Mannheim) pour que le calcul de distance du
//  cas positif soit un VRAI calcul, pas un aller-retour sur la même
//  adresse.
//
//  CE QUI EST ÉCRIT N'EST PAS DÉFAIT — et c'est voulu : un préalable
//  qui se retire à la fin n'est pas un préalable. C'est la seule
//  écriture de l'Œil qui ne se rend pas ; toutes les autres (semis de
//  r08-test16-arbzg-uebertag-probe.mjs, par ex.) se défont dans un
//  `finally`.
//
//  ---- ADAPTATION DU 03.09.2026 (tick oeil-60), relecture de src/ :
//
//  (a) LES REPÈRES DE CODE ÉTAIENT PÉRIMÉS. « App.jsx l.6290 » désigne
//      aujourd'hui le SpeicherView. Les vrais repères de l'écran visé :
//      l.6461 le bouton « 📊 Auswertung (Wochen-Tabelle) », l.6530 le
//      bouton « 📍 Adressen », l.6588-6592 la `table.tbl` dont la
//      colonne 0 porte le nom et la colonne 1 l'`input.inp.cell`
//      (`defaultValue`, commit par `onBlur` → `setAdr`).
//
//  (b) « ROW_INTROUVABLE » ÉTAIT COMPTÉ COMME « ADRESSE DÉJÀ PRÉSENTE ».
//      La garde `if (!avant)` ne distinguait pas la case VIDE (null) de
//      la ligne ABSENTE (chaîne, donc vraie) : une Baustelle disparue du
//      tableau — il ne liste que les Baustellen ACTIVES des semaines,
//      `aktiveBaustellenNamen(data.weeks)` — se serait rapportée « déjà
//      présente, rien posé », un vert qui ne prouve rien.
//
//  (c) Chemins d'images relatifs (famille K-0997 : un chemin relatif a
//      déjà fabriqué R08/ et UserswilfrJosanV10profil/ à la racine) et
//      navigateur pris sans l'écluse du 29.08 : corrigés.
//
//  (d) Les trois helpers recopiés (`warten`, `klickTexte`, la boucle
//      « le menu est-il rendu ») viennent désormais de gemeinsam.mjs —
//      `wartenAufMenue` attend le MÊME fait (n°387 : on attend un fait,
//      jamais une durée).
//
//  Usage : node scripts/v10/oeil/r08-test15-baustelle-adresse-prealable.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { chromePfad, warten, klickText, wartenAuf, wartenAufMenue } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// L'ECLUSE DU NAVIGATEUR (29.08) : un seul Chrome vit a la fois.
const MOI_CHROME = `r08-t15-adresse-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// 03.09 — chemin ABSOLU pour les images (K-0997).
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const BILDER = join(REPO, "docs", "AUTOPILOT", "V10", "bilder");
mkdirSync(BILDER, { recursive: true });

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-master@josan-test.invalid";
const BAUSTELLE = "P-R08-BAUSTELLE";
const ADRESSE_BAUSTELLE = "Hauptstraße 1, 69117 Heidelberg, Deutschland";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide");
  return pw;
}

const bild = (p, datei) => p.screenshot({ path: join(BILDER, datei), type: "jpeg", quality: 80 });

/** La ligne de la Baustelle dans la `table.tbl` de l'onglet Adressen.
 *  Rend `null` si la case est vide, la chaine "ROW_INTROUVABLE" si la
 *  Baustelle n'est pas listee du tout — deux faits qui ne se confondent
 *  plus (defaut (b) du 03.09). */
async function adresseAmSchirm(page, baustelle) {
  return page.evaluate((nom) => {
    const row = [...document.querySelectorAll("table.tbl tr")]
      .find((tr) => (tr.querySelector("td")?.textContent || "").trim() === nom);
    if (!row) return "ROW_INTROUVABLE";
    return row.querySelectorAll("td")[1]?.querySelector("input")?.value ?? null;
  }, baustelle);
}

/** L'onglet Kraftstoff → 📊 Auswertung (Wochen-Tabelle) → 📍 Adressen.
 *  Rend le detail de chaque clic : un chemin de navigation qui a echoue
 *  au milieu ne doit pas se lire comme « la Baustelle n'a pas de ligne ». */
async function zumAdressenTab(page) {
  const chemin = {};
  chemin.kraftstoff = await klickText(page, "Kraftstoff");
  chemin.auswertung = await klickText(page, "Auswertung (Wochen-Tabelle)");
  chemin.adressen = await klickText(page, "Adressen");
  // Le tableau est rendu quand son entete existe (App.jsx l.6588).
  chemin.tabelle_gerendert = await wartenAuf(page, () => !!document.querySelector("table.tbl"), 15);
  return chemin;
}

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

const constats = {};

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") (constats.erreurs_console ||= []).push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  // n°387 — on attend un FAIT (les deux champs sont la), jamais une duree.
  // L'ecran de connexion passe ses libelles par `tt` (six langues) : on ne
  // l'accroche donc que par sa STRUCTURE, jamais par son texte.
  if (!await wartenAuf(page, () => !!document.querySelector("input[type=email]") && !!document.querySelector("input[type=password]"), 40)) {
    throw new Error("l'ecran de connexion n'a jamais rendu ses deux champs");
  }
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  const soumis = await page.evaluate(() => {
    const b = document.querySelector("form button[type=submit]");
    if (!b) return false;
    b.click(); return true;
  });
  if (!soumis) throw new Error("bouton de connexion (form button[type=submit]) absent");

  if (!await wartenAufMenue(page, 45)) throw new Error("connexion master : le menu ne s'est jamais rendu");

  constats.chemin_aller = await zumAdressenTab(page);
  if (!constats.chemin_aller.tabelle_gerendert) {
    throw new Error("l'onglet 📍 Adressen n'a pas rendu sa table.tbl (App.jsx l.6588)");
  }
  await bild(page, "r08-t15-h-adressen-avant.jpeg");

  const avant = await adresseAmSchirm(page, BAUSTELLE);
  constats.adresse_avant = avant;

  if (avant === "ROW_INTROUVABLE") {
    // (b) 03.09 — le tableau ne liste que les Baustellen ACTIVES des
    // semaines (`aktiveBaustellenNamen`, App.jsx l.1805). Pas de ligne =
    // le prealable ne PEUT pas etre pose ; on le dit, on ne fait pas semblant.
    constats.pose_tentee = false;
    throw new Error(`${BAUSTELLE} n'a aucune ligne dans le carnet d'adresses — `
      + "elle n'est plus une Baustelle active d'aucune semaine. Le prealable ne peut pas etre pose.");
  }

  if (!avant) {
    const pose = await page.evaluate((baustelle, adresse) => {
      const row = [...document.querySelectorAll("table.tbl tr")]
        .find((tr) => (tr.querySelector("td")?.textContent || "").trim() === baustelle);
      const inp = row?.querySelectorAll("td")[1]?.querySelector("input");
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, adresse);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      // Le champ est NON CONTROLE (`defaultValue`, App.jsx l.6591) : seul
      // son `onBlur` commet dans `sd.baustellenAdr`. React 17+ délègue
      // onBlur via « focusout » (qui bubble), pas « blur » (qui ne bubble
      // jamais) — sans focus() réel au préalable, un « blur » seul ne
      // remonte jamais jusqu'au listener délégué à la racine.
      inp.focus();
      inp.dispatchEvent(new Event("focusout", { bubbles: true }));
      inp.blur();
      return true;
    }, BAUSTELLE, ADRESSE_BAUSTELLE);
    constats.pose_tentee = pose;
    if (!pose) throw new Error("la ligne existe mais sa case adresse n'a pas d'input — l'ecran a change de forme");
    await warten(600);
  } else {
    constats.pose_tentee = "deja_presente_rien_pose";
  }

  await bild(page, "r08-t15-i-adressen-apres.jpeg");
  constats.adresse_apres = await adresseAmSchirm(page, BAUSTELLE);

  // Recharge et relit : preuve que ce n'est pas seulement local au champ,
  // mais bien commis à sd.baustellenAdr (state), donc persistant.
  await page.reload({ waitUntil: "domcontentloaded" });
  // Le sol d'apres rechargement est le MENU (dernier groupe rendu), pas
  // un mot pris au hasard dans la page : « Kraftstoff » apparait aussi
  // dans des ecrans qui ne sont pas le menu.
  constats.rechargement_menu_rendu = await wartenAufMenue(page, 45);
  if (!constats.rechargement_menu_rendu) throw new Error("apres rechargement, le menu ne s'est jamais rendu");

  constats.chemin_retour = await zumAdressenTab(page);
  constats.adresse_apres_rechargement = await adresseAmSchirm(page, BAUSTELLE);
  constats.prealable_pose_et_persistant =
    constats.adresse_apres_rechargement === ADRESSE_BAUSTELLE;
  await bild(page, "r08-t15-j-adressen-apres-reload.jpeg");

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
  gib("CHROME", MOI_CHROME);
}
