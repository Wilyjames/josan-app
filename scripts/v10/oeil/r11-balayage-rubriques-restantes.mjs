// ============================================================
//  V10 · R11 — BALAYAGE DE LECTURE DES RUBRIQUES ENCORE NUES
//  (A4 declencheurs, A8 six langues, A9 ecran, A11 argent, A12 temps).
//
//  ETAT DU DOSSIER R11 quand cet instrument a ete ecrit (29.08,
//  RETEST-QUEUE.md relu ligne par ligne) : l.21, l.35, l.180, l.221
//  CLOSED ; l.25, l.183, l.187 RESERVE (bloquees : aucun compte
//  mitarbeiter actif) ; l.220 RESERVE (attend une phrase de le propriétaire) ;
//  l.222 RESERVE (defaut n391 nomme, correctif au tick de JUGEMENT).
//  Les rubriques A1,A2,A3,A5,A6,A13 portent deja leur K-.
//
//  02-03.09 (nuit) — CE QUI A CHANGE AUTOUR DE CET INSTRUMENT, et qu'il
//  faut savoir pour lire son rapport :
//   · 32 agents de mesure ont rapporte 245 defauts (73 graves confirmes,
//     registre K-1452..K-1524) ; le dossier des regles K-1525 est clos
//     par K-1542 (le propriétaire a retenu toutes les recommandations) ; 45 agents
//     de reparation en ont repare la quasi-totalite
//     (docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md).
//   · UN DEFAUT NE SE PROUVE PLUS ICI. Il se prouve par un
//     src/**/__tests__/agenten-<territoire>-*.test.js en `it.fails(...)`
//     — le test PASSE tant que le defaut vit, et se RETOURNE en `it(...)`
//     a la reparation. Ce balayage ne rend donc PAS un verdict de defaut :
//     il rend une LECTURE de l'ecran vivant, matiere a ecrire ces tests.
//     Qui lit un bilan vitest apres coup ne compte jamais les
//     « expected fail » pour des rouges.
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
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { writeFileSync, mkdirSync } from "node:fs";
import process from "node:process";
import { ecran, klick, text, bild, stabil, schliessen, fehler } from "../fahrer.mjs";

// 03.09 — LES SORTIES S'ANCRENT AU DEPOT, JAMAIS A `process.cwd()`.
// Mesure : lance depuis C:/WINDOWS/system32 (le cas normal d'un tick de
// l'autopilot), l'ancienne version deposait ses deux JPEG dans le dossier
// courant et cherchait `docs/AUTOPILOT/V10/` sous lui — soit un rapport
// perdu, soit un ENOENT en toute fin de course, apres huit minutes de
// mesure. Meme famille que K-0997 (les chemins relatifs qui ont fabrique
// R08/ et UserswilfrJosanV10profil/ a la racine) : un chemin d'ecriture
// se calcule depuis import.meta.url, jamais depuis le dossier d'ou l'on
// a tape la commande.
const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const TMP = join(repo, "scripts", "v10", "tmp");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  // 03.09 — un coffre vide rendait "" : le script tapait un mot de passe
  // vide, la connexion echouait, et le rapport disait « pas connecte »
  // au lieu de « coffre vide ». La cause se nomme ici.
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer scripts/v10/oeil/rollen-konten.mjs");
  return pw;
}

const rapport = { am: new Date().toISOString(), avale: [] };
// 03.09 — LE CATCH QUI AVALAIT. Deux `.catch(() => {})` mangeaient en
// silence le clic de profil et le retour a l'allemand : l'ecran pouvait
// rester en francais pour toute la suite du tick sans que personne le
// sache. Un echec tolere se NOMME dans le rapport.
const tolere = async (quoi, p) => {
  try { return await p; } catch (e) { rapport.avale.push(quoi + " : " + String(e).slice(0, 200)); return null; }
};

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
    rapport.clic_profil = await tolere("clic profil Administrator", klick("Administrator", { p: page }));
    await stabil(page);
    console.error("etape: profil choisi");
  }
  // 03.09 (Q06/Q41) — LE PROFIL INCONNU. Un compte sans profil n'ouvre
  // PAS le menu master : il ouvre « konto » et y dit KEIN_PROFIL_TEXT
  // (src/lib/roles.js l.501, « Kein Profil hinterlegt — bitte bei der
  // Disposition melden. »). Sans ce releve, un balayage tombe sur cet
  // ecran rendrait « aucune section trouvee » et on lirait une regression
  // de Material la ou il n'y a qu'un compte mal rattache.
  rapport.kein_profil = /Kein Profil hinterlegt/i.test(await text(page));

  console.error("etape: clic Material");
  rapport.clic_material = await klick("Material", { p: page });
  console.error("etape: apres clic Material=" + rapport.clic_material);
  // BUG CORRIGE LE 29.08 : le script lisait l'onglet par DEFAUT
  // ("Woche (bearbeiten)") au lieu de "Bestand & Radar" -- ses "false"
  // ne prouvaient rien (deja signale par scripts/v10/tmp/
  // r11-a4a9-radar-vorschlaege-probe.mjs, jamais corrige a la source).
  //
  // 03.09 — ET LE CLIC QUI RATE EST DESORMAIS UN FAIT. `klick()` rend
  // false sans bruit ; l'ancienne version jetait cette reponse. Un onglet
  // jamais atteint produisait alors la MEME serie de `false` qu'un onglet
  // atteint et vide : la cecite exacte que le correctif du 29.08 visait.
  rapport.clic_bestand_radar = await klick("Bestand & Radar", { p: page });
  console.error("etape: apres clic Bestand & Radar=" + rapport.clic_bestand_radar);
  await stabil(page);
  mkdirSync(TMP, { recursive: true });
  await bild(join(TMP, "r11-a9-material-bestand-radar.jpeg"), page);

  const texteEcran = await text(page);
  rapport.longueur_texte = texteEcran.length;
  // Le releve n'a de sens QUE si l'onglet a ete atteint : on le dit une
  // fois, au lieu de laisser chaque booleen le sous-entendre.
  rapport.lecture_valable = !!(rapport.clic_material && rapport.clic_bestand_radar && !rapport.kein_profil);

  // ---- A9 : la matrice — les sections attendues sont-elles bien la ----
  rapport.a9_sections = {
    bestand_radar: /RÜCKGABE-RADAR|INVENTAR/i.test(texteEcran),
    verfolgung: /VERFOLGUNG|verfolg/i.test(texteEcran),
    vorschlaege: /VORSCHLÄGE DES RADARS/i.test(texteEcran),
  };

  // ---- A4 : les textes des declencheurs contre les filtres (Wortlaut 160/163) ----
  //
  // 03.09 — LES MOTIFS SONT CEUX DE L'APP, RELUS DANS src CETTE NUIT.
  // src/modules/material/logic.js l.1520 et src/i18n.auto.js l.108-110 :
  //   · « letzter Stand älter als 7 Tage »
  //   · « Einsatz laut Plan vorbei »
  //   · « letzter Stand älter als 7 Tage · Einsatz laut Plan vorbei »
  // (la cloche de la DISPO, elle, dit « seit über 7 Tagen draußen
  //  (Einsatz läuft noch) » — c'est la sonde l.21 qui la mesure, pas ce
  //  balayage : deux textes voisins, deux surfaces distinctes.)
  //
  // ET LE BOOLEEN QUI NE POUVAIT PAS ETRE FAUX A DISPARU. L'ancien
  // `jamais_les_deux_a_tort` finissait par `&& false` : il rendait TOUJOURS
  // true, quoi que porte l'ecran — un temoin peint en vert. Sa premisse
  // etait fausse de surcroit : le motif DOUBLE est legitime dans l'app.
  // On releve donc ce qu'on voit, sans conclure a la place du test
  // agenten-* qui, lui, saura dire `it.fails`.
  const motifs = {
    alter: /letzter Stand älter als 7 Tage/i,
    einsatz_vorbei: /Einsatz laut Plan vorbei/i,
    beide: /letzter Stand älter als 7 Tage\s*·\s*Einsatz laut Plan vorbei/i,
  };
  rapport.a4_textes_radar = Object.fromEntries(
    Object.entries(motifs).map(([k, re]) => [k, re.test(texteEcran)]));
  rapport.a4_lignes_motif = [...texteEcran.matchAll(/^.*(?:älter als 7 Tage|Einsatz laut Plan vorbei).*$/gm)]
    .map((m) => m[0].trim()).slice(0, 12);

  // ---- A11 : un KPI de valeur/argent existe-t-il, et le comptoir ne ment pas ----
  rapport.a11_argent = {
    kpi_wert_present: /€|EUR|Wert des Lagers|Bestandswert/i.test(texteEcran),
    kpi_ueberfaellig_present: /ÜBERFÄLLIG/i.test(texteEcran),
    // App.jsx l.6971 : le titre du radar porte « — DRAUSSEN: <euro> » des
    // qu'une valeur est dehors. C'est LE chiffre d'argent d'A11, et on le
    // rapporte au lieu de se contenter de « il y a un € quelque part ».
    draussen_euro: (texteEcran.match(/DRAUSSEN:\s*([^\n]+)/) || [null, null])[1],
  };

  // ---- A12 : les dates affichees sont-elles plausibles (jamais UTC brut) ----
  //
  // 03.09 — LE TEMOIN ETAIT AVEUGLE : il ramassait dix dates et n'en
  // jugeait aucune. Un rapport ou tout est « releve » et rien n'est
  // « juge » se lit comme vert. Le present se lit A L'HORLOGE — jamais un
  // mois ecrit en dur, doctrine du banc v10.keine-sonde-friert-ein-datum-
  // ein : une date du radar des retours regarde le passe ; une date dans
  // l'avenir, ou anterieure de plus de deux ans, se nomme.
  const maintenant = new Date();
  const dates = [...texteEcran.matchAll(/seit (\d{2})\.(\d{2})\.(\d{4})/g)];
  rapport.a12 = {
    heure_de_lecture_berlin: maintenant.toLocaleString("de-DE", { timeZone: "Europe/Berlin" }),
    mois_courant: maintenant.toISOString().slice(0, 7),
    dates_relevees: dates.map((m) => m[0]).slice(0, 10),
    dans_le_futur: [],
    trop_vieilles: [],
  };
  for (const m of dates) {
    const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    if (Number.isNaN(d.getTime())) continue;
    if (d.getTime() > maintenant.getTime() + 864e5) rapport.a12.dans_le_futur.push(m[0]);
    else if (maintenant.getTime() - d.getTime() > 2 * 365 * 864e5) rapport.a12.trop_vieilles.push(m[0]);
  }
  rapport.a12.plausible = rapport.a12.dans_le_futur.length === 0 && rapport.a12.trop_vieilles.length === 0;

  // ---- A8 : le selecteur de six langues (select.mbt-lang, App.jsx l.1691 —
  // la ligne a bouge depuis l.1617, l'en-tete le dit au lieu de mentir ;
  // meme piege identifie par le balayage R12 K-0216) -- un <select>,
  // jamais un bouton : page.select(), pas klick(). ----
  const selecteurPresent = await page.evaluate(() => !!document.querySelector("select.mbt-lang"));
  rapport.a8_selecteur_langue_trouve = selecteurPresent;
  if (selecteurPresent) {
    try {
      await page.select("select.mbt-lang", "fr");
      await stabil(page);
      const texteFr = await text(page);
      rapport.a8_texte_change_en_francais = texteFr.slice(0, 400) !== texteEcran.slice(0, 400);
      await bild(join(TMP, "r11-a8-material-fr.jpeg"), page);
    } finally {
      // 03.09 — LE SOL SE REND TOUJOURS, MEME QUAND LA MESURE CASSE.
      // L'app garde la langue choisie dans le profil du couloir ; sortir
      // en francais la laissait en francais pour la sonde SUIVANTE, dont
      // tous les libelles allemands cessaient alors de matcher. La remise
      // etait deja la, mais hors d'un `finally` : une exception entre les
      // deux `select` laissait le couloir teint.
      rapport.a8_retour_allemand = await tolere("retour a l'allemand",
        page.select("select.mbt-lang", "de"));
      await stabil(page);
    }
  }

  rapport.erreurs_console = fehler.slice();
  rapport.verdikt = "LECTURE FAITE — voir constat";
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
} finally {
  await schliessen();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R11-BALAYAGE-RUBRIQUES-RESTANTES.json");
mkdirSync(dirname(cible), { recursive: true });
writeFileSync(cible, JSON.stringify(rapport, null, 2), "utf8");
console.log(JSON.stringify({ ok: !rapport.ERREUR, lecture_valable: !!rapport.lecture_valable, cible }, null, 2));
// 03.09 — le code de sortie disait 0 meme apres une exception : le
// superviseur classait la rubrique « jouee ». Il tranche desormais.
//
// 03.09 (matin, tick oeil-daten-diagnose) — ET IL TRANCHE SANS COUPER LA
// SORTIE. `process.exit()` place juste apres un `console.log` coupe sous
// Windows l'ecriture vers un pipe (elle y est asynchrone) : le moteur
// lisait un JSON tronque et le classait « illisible » au lieu de le lire.
// La lecon est deja payee deux fois dans ce dossier — r11-a10 (defaut 2)
// et r11-n391 (fin d'en-tete) l'ont corrigee le 03.09 ; ce fichier etait
// reste en arriere.
process.exitCode = rapport.ERREUR ? 1 : 0;
