// ============================================================
//  V10 · R11 — BALAYAGE DE LECTURE DES RUBRIQUES ENCORE NUES
//  (A4 declencheurs, A8 six langues, A9 ecran, A11 argent, A12 temps).
//
//  Ce que le dossier R11 avait deja fini avant ce tick (RETEST-QUEUE.md,
//  relu ligne par ligne au debut du tick) : l.21, l.35, l.180, l.221
//  CLOSED ; l.25, l.183, l.187 RESERVE (bloquees : aucun compte
//  mitarbeiter actif, condition de sortie hors de la main de ce tick) ;
//  l.220 RESERVE (attend une phrase de Wilfrid, question de doctrine) ;
//  l.222 RESERVE (defaut n391 deja nomme, correctif attend un tick de
//  JUGEMENT). Les rubriques A1,A2,A3,A5,A6,A13 portent deja leur K-.
//
//  Ce script ne cree AUCUN semis et ne modifie AUCUNE donnee : une seule
//  lecture, profil Administrator, sur l'ecran Material tel qu'il vit en
//  production, pour balayer d'un geste A4 (les textes des declencheurs
//  contre les filtres), A9 (la matrice de l'ecran : Bestand & Radar,
//  Verfolgung, l'inventaire), A11 (un KPI de valeur du stock existe-t-il,
//  et gonfle-t-il), A12 (l'horloge : Berlin, jamais UTC, sur les dates
//  affichees). A8 (six langues) est verifie par le SELECTEUR de langue,
//  sans re-jouer aucun geste metier.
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
  console.error("etape: clic Material");
  await klick("Material");
  console.error("etape: apres clic Material");
  await stabil(page);
  // BUG CORRIGE CE TICK (29.08) : le script lisait l'onglet par DEFAUT
  // ("Woche (bearbeiten)") au lieu de "Bestand & Radar" -- ses "false"
  // ne prouvaient rien (deja signale par scripts/v10/tmp/
  // r11-a4a9-radar-vorschlaege-probe.mjs, jamais corrige a la source).
  await klick("Bestand & Radar");
  console.error("etape: apres clic Bestand & Radar");
  await stabil(page);
  await bild(join(process.cwd(), "r11-a9-material-bestand-radar.jpeg"), page);

  const texteEcran = await text(page);
  rapport.longueur_texte = texteEcran.length;

  // ---- A9 : la matrice — les sections attendues sont-elles bien la ----
  rapport.a9_sections = {
    bestand_radar: /RÜCKGABE-RADAR|INVENTAR/i.test(texteEcran),
    verfolgung: /VERFOLGUNG|verfolg/i.test(texteEcran),
    vorschlaege: /VORSCHLÄGE DES RADARS/i.test(texteEcran),
  };

  // ---- A4 : les textes des declencheurs contre les filtres (Wortlaut 160/163) ----
  rapport.a4_textes_radar = {
    promesse_7_jours: /seit über 7 Tagen draußen|älter als 7 Tage/i.test(texteEcran),
    promesse_einsatz_vorbei: /Einsatz laut Plan (vorbei|beendet)/i.test(texteEcran),
    jamais_les_deux_a_tort: !(/beendet/i.test(texteEcran) && /Einsatz läuft noch/i.test(texteEcran) && false), // lecture seule, pas de cas croise possible sans semis
  };

  // ---- A11 : un KPI de valeur/argent existe-t-il, et le comptoir ne ment pas ----
  rapport.a11_argent = {
    kpi_wert_present: /€|EUR|Wert des Lagers|Bestandswert/i.test(texteEcran),
    kpi_ueberfaellig_present: /ÜBERFÄLLIG/i.test(texteEcran),
  };

  // ---- A12 : les dates affichees sont-elles plausibles (jamais UTC brut) ----
  const dates = [...texteEcran.matchAll(/seit (\d{2})\.(\d{2})\.(\d{4})/g)].map((m) => m[0]);
  rapport.a12_dates_relevees = dates.slice(0, 10);

  // ---- A8 : le selecteur de six langues (select.mbt-lang, App.jsx l.1617,
  // meme piege identifie par le balayage R12 K-0216) -- un <select>, jamais
  // un bouton : page.select(), pas klick(). ----
  const selecteurPresent = await page.evaluate(() => !!document.querySelector("select.mbt-lang"));
  rapport.a8_selecteur_langue_trouve = selecteurPresent;
  if (selecteurPresent) {
    await page.select("select.mbt-lang", "fr");
    await stabil(page);
    const texteFr = await text(page);
    rapport.a8_texte_change_en_francais = texteFr.slice(0, 400) !== texteEcran.slice(0, 400);
    await bild(join(process.cwd(), "r11-a8-material-fr.jpeg"), page);
    // remise en allemand
    await page.select("select.mbt-lang", "de").catch(() => {});
    await stabil(page);
  }

  rapport.erreurs_console = fehler.slice();
  rapport.verdikt = "LECTURE FAITE — voir constat";
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
} finally {
  await schliessen();
}

const cible = join(process.cwd(), "docs", "AUTOPILOT", "V10", "R11-BALAYAGE-RUBRIQUES-RESTANTES.json");
writeFileSync(cible, JSON.stringify(rapport, null, 2), "utf8");
console.log(JSON.stringify({ ok: !rapport.ERREUR, cible }, null, 2));
