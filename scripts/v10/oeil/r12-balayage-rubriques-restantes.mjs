// ============================================================
//  V10 · R12 — BALAYAGE DE LECTURE DES RUBRIQUES ENCORE NUES
//  (A8 six langues, A9 ecran/matrice, A14 le poids).
//
//  Ce que le dossier R12 avait deja ferme avant ce tick (register,
//  relu au debut du tick) : A1 (K-0115), A2 (K-0160), A5 (K-0186),
//  A6 (K-0170), A10/l236 (K-0198), A11 (K-0203/K-0204), TEST70-74
//  (K-0082/K-0096/K-0098/K-0124/K-0129/K-0132/K-0160), l235
//  (VERIFIE-CLOS), l236 (VERIFIE-CLOS). l237/l238 = RESERVE avec
//  motif ecrit (question de doctrine / injouable) : rien a rejouer.
//
//  Ce script ne cree AUCUN semis et ne modifie AUCUNE donnee : une
//  seule lecture, profil Administrator, sur les ecrans Fuhrpark tels
//  qu'ils vivent en production, pour balayer d'un geste A9 (la
//  matrice : Flotte, TÜV, Protokolle, ADAC — les sections attendues
//  sont-elles bien la) et A14 (le poids : toute la flotte, des annees
//  de protocoles — la fiche reste-t-elle vive, le temps de rendu).
//  A8 (six langues) est verifie par le SELECTEUR de langue, sans
//  rejouer aucun geste metier.
//
//  RESTE DELIBEREMENT HORS DE CE TICK (decoupage, Wortlaut 188) : A3
//  (cycle de vie — deja largement couvert par TEST72/l236, reste a
//  reconfirmer nommement), A4 (declencheurs — echelons deja mesures
//  au TEST70, K-0082, reste la promesse "3 Wochen" du balayage
//  familie-iii a trancher — question de doctrine, pas une mesure),
//  A7 (LA PANNE — upload de protocole interrompu, scan QR sans
//  reseau : exige une simulation reseau, hors du budget de ce tick,
//  depose en konstat autonome pour le prochain).
// ============================================================
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { writeFileSync } from "node:fs";
import { ecran, klick, text, bild, stabil, schliessen, fehler } from "../fahrer.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
function geheimnis() {
  return execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
}

const rapport = { am: new Date().toISOString() };
const t0 = Date.now();

try {
  console.error("etape: ecran()");
  const page = await ecran({ profil: "Administrator" });
  console.error("etape: ecran() rendu");
  const surConnexion = await page.evaluate(() => {
    const f = [...document.querySelectorAll("form")];
    return f.some((x) => x.querySelector("input[type=email]") && x.querySelector("input[type=password]"));
  });
  rapport.a_du_se_connecter = surConnexion;
  console.error("etape: sur_connexion=" + surConnexion);
  if (surConnexion) {
    const pw = geheimnis();
    await page.evaluate((pw) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const email = document.querySelector("input[type=email]");
      const pass = document.querySelector("input[type=password]");
      setter.call(email, "p-rolle-master@josan-test.invalid");
      email.dispatchEvent(new Event("input", { bubbles: true }));
      setter.call(pass, pw);
      pass.dispatchEvent(new Event("input", { bubbles: true }));
    }, pw);
    console.error("etape: identifiants poses");
    await klick("Anmelden", { p: page });
    console.error("etape: apres clic Anmelden");
    await stabil(page);
    console.error("etape: stabil apres connexion");
    await klick("Administrator", { p: page }).catch(() => {});
    await stabil(page);
    console.error("etape: profil choisi");
  }

  const tAvantFuhrpark = Date.now();
  console.error("etape: clic Fahrzeugliste");
  await klick("Fahrzeugliste");
  console.error("etape: apres clic Fahrzeugliste");
  await stabil(page);
  rapport.a14_ms_ouverture_fuhrpark = Date.now() - tAvantFuhrpark;
  rapport.a9_titre_apres_clic = await page.evaluate(() => document.querySelector("h1,.sec-t,header")?.innerText || null);
  await bild(join(process.cwd(), "r12-a9-fuhrpark-flotte.jpeg"), page);

  const texteFlotte = await text(page);
  rapport.longueur_texte_flotte = texteFlotte.length;

  // ---- A9 : la matrice — les sections attendues sont-elles bien la ----
  rapport.a9_sections_flotte = {
    flotte_liste: /FUHRPARK.*FAHRZEUGE|Fahrzeugliste/i.test(texteFlotte),
    tuev: /TÜV/i.test(texteFlotte),
    wartung: /WARTUNG/i.test(texteFlotte),
  };

  // ---- A14 : le poids — combien de vehicules la fiche rend-elle vivante ----
  const compteFahrzeuge = texteFlotte.match(/FAHRZEUGE\s*\((\d+)\)/i);
  rapport.a14_fahrzeuge_rendus = compteFahrzeuge ? Number(compteFahrzeuge[1]) : null;

  // ---- A9 (suite) : onglet Auto <-> Mitarbeiter (Führerschein-Datenbank) ----
  const tAvantAutoMa = Date.now();
  await klick("Auto ↔ Mitarbeiter").catch(() => klick("Auto"));
  await stabil(page);
  rapport.a14_ms_ouverture_auto_ma = Date.now() - tAvantAutoMa;
  await bild(join(process.cwd(), "r12-a9-fuhrpark-auto-mitarbeiter.jpeg"), page);
  const texteAutoMa = await text(page);
  rapport.a9_sections_auto_ma = {
    fuehrerschein_datenbank: /FÜHRERSCHEIN-DATENBANK/i.test(texteAutoMa),
    fahrbereit: /FAHRBEREIT/i.test(texteAutoMa),
  };
  const compteFs = texteAutoMa.match(/FÜHRERSCHEIN-DATENBANK\s*\((\d+)\/(\d+)\)/i);
  rapport.a14_fuehrerscheine_rendus = compteFs ? { fahrbereit: Number(compteFs[1]), total: Number(compteFs[2]) } : null;

  // ---- A9 (suite) : onglet Protokolle ----
  const tAvantProt = Date.now();
  const okProt = await klick("Protokolle").catch(() => false);
  if (okProt) {
    await stabil(page);
    rapport.a14_ms_ouverture_protokolle = Date.now() - tAvantProt;
    await bild(join(process.cwd(), "r12-a9-fuhrpark-protokolle.jpeg"), page);
    const texteProt = await text(page);
    rapport.a9_sections_protokolle = {
      titre_present: /PROTOKOLL/i.test(texteProt),
    };
    const compteProt = texteProt.match(/PROTOKOLL[E]?\s*\((\d+)\)/i);
    rapport.a14_protokolle_rendus = compteProt ? Number(compteProt[1]) : null;
  } else {
    rapport.a9_onglet_protokolle_trouve = false;
  }

  // ---- A8 : le selecteur de six langues (select.mbt-lang, App.jsx l.1617)
  // existe et change le texte (Fuhrpark) — un <select>, jamais un bouton :
  // page.select(), pas klick(). ----
  const selecteurPresent = await page.evaluate(() => !!document.querySelector("select.mbt-lang"));
  rapport.a8_selecteur_langue_trouve = selecteurPresent;
  if (selecteurPresent) {
    const avantTexte = await text(page);
    await page.select("select.mbt-lang", "fr");
    await stabil(page);
    const texteFr = await text(page);
    rapport.a8_texte_change_en_francais = texteFr.slice(0, 400) !== avantTexte.slice(0, 400);
    rapport.a8_fuehrerschein_traduit_fr = /PERMIS DE CONDUIRE|PERMIS-BASE|FÜHRERSCHEIN/i.test(texteFr) === false || /PERMIS/i.test(texteFr);
    await bild(join(process.cwd(), "r12-a8-fuhrpark-fr.jpeg"), page);
    // remise en allemand
    await page.select("select.mbt-lang", "de").catch(() => {});
    await stabil(page);
  }

  rapport.a14_ms_total_balayage = Date.now() - t0;
  rapport.erreurs_console = fehler.slice();
  rapport.verdikt = "LECTURE FAITE — voir constat";
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
} finally {
  await schliessen();
}

const cible = join(process.cwd(), "docs", "AUTOPILOT", "V10", "R12-BALAYAGE-RUBRIQUES-RESTANTES.json");
writeFileSync(cible, JSON.stringify(rapport, null, 2), "utf8");
console.log(JSON.stringify({ ok: !rapport.ERREUR, cible }, null, 2));
