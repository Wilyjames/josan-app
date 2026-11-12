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
//
//  03.09.2026 (tick d'adaptation oeil-84) — CE QUI A CHANGE DEPUIS.
//  L'en-tete ci-dessus dit l'etat du dossier AU JOUR DU DECOUPAGE ; il
//  reste, mais il ne dit plus la nuit du 02-03.09 :
//   · A7 a EU son instrument : scripts/v10/oeil/r12-a7-upload-hors-ligne-
//     probe.mjs (panne reseau simulee par setOfflineMode). « Hors du
//     budget de ce tick » est de l'histoire, plus un reste a faire.
//   · Q27 (decision de le propriétaire, 02.09 ; src/modules/fuhrpark/logic.js,
//     `fahrzeugAuswahlLabel`) : les <option> des <select> Kfz-Kosten /
//     Versicherung / Ereignisse portent « — ⚠ TÜV abgelaufen » quand le
//     TUEV est depasse — un signal, jamais un refus. Ce balayage le
//     COMPTE (lecture seule) au lieu de passer a cote.
//   · Trois defauts d'INSTRUMENT corriges ici le 03.09 : rapport et images
//     partaient dans `process.cwd()` (un lancement depuis un autre dossier
//     les semait hors du depot — desormais chemin absolu tire de
//     import.meta.url) ; le retour de la langue en allemand vivait dans le
//     `try` (une erreur au milieu laissait le profil PARTAGE en francais —
//     il vit maintenant dans le `finally`) ; trois `.catch` muets avalaient
//     leur motif (ils le NOMMENT desormais dans le rapport).
// ============================================================
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { writeFileSync } from "node:fs";
import { ecran, klick, text, bild, stabil, schliessen, fehler } from "../fahrer.mjs";

// 03.09.2026 — le depot se deduit du FICHIER, jamais du dossier courant.
const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
function geheimnis() {
  return execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
}

const rapport = { am: new Date().toISOString(), gesten_stumm: [] };
const t0 = Date.now();
// 03.09.2026 — un `.catch` qui ne dit rien est une cecite : tout geste
// facultatif qui echoue laisse ici son motif, et le rapport le porte.
const stumm = (was) => (e) => { rapport.gesten_stumm.push(was + ": " + String((e && e.message) || e)); return false; };
// La langue est un etat PARTAGE du profil : ce qu'on change, on le rend.
let langueChangee = false;
let page = null;

try {
  console.error("etape: ecran()");
  page = await ecran({ profil: "Administrator" });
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
    await klick("Administrator", { p: page }).catch(stumm("klick(Administrator)"));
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
  await bild(join(repo, "r12-a9-fuhrpark-flotte.jpeg"), page);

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
  await klick("Auto ↔ Mitarbeiter").catch((e) => { stumm("klick(Auto ↔ Mitarbeiter)")(e); return klick("Auto"); });
  await stabil(page);
  rapport.a14_ms_ouverture_auto_ma = Date.now() - tAvantAutoMa;
  await bild(join(repo, "r12-a9-fuhrpark-auto-mitarbeiter.jpeg"), page);
  const texteAutoMa = await text(page);
  rapport.a9_sections_auto_ma = {
    fuehrerschein_datenbank: /FÜHRERSCHEIN-DATENBANK/i.test(texteAutoMa),
    fahrbereit: /FAHRBEREIT/i.test(texteAutoMa),
  };
  const compteFs = texteAutoMa.match(/FÜHRERSCHEIN-DATENBANK\s*\((\d+)\/(\d+)\)/i);
  rapport.a14_fuehrerscheine_rendus = compteFs ? { fahrbereit: Number(compteFs[1]), total: Number(compteFs[2]) } : null;

  // ---- A9 (suite) : onglet Protokolle ----
  const tAvantProt = Date.now();
  const okProt = await klick("Protokolle").catch(stumm("klick(Protokolle)"));
  if (okProt) {
    await stabil(page);
    rapport.a14_ms_ouverture_protokolle = Date.now() - tAvantProt;
    await bild(join(repo, "r12-a9-fuhrpark-protokolle.jpeg"), page);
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
  // ---- Q27 (decision de le propriétaire, 02.09) : le TUEV depasse se DIT aussi
  // la ou personne ne conduit — `fahrzeugAuswahlLabel` colle « — ⚠ TÜV
  // abgelaufen » derriere le nom du vehicule dans les <select> Kfz-Kosten,
  // Versicherung et Ereignisse. Lecture seule : on COMPTE les <option> qui
  // portent la marque, on n'en choisit aucune. Zero n'est pas un defaut en
  // soi (aucun vehicule n'a peut-etre le TUEV depasse) — d'ou les deux
  // nombres, pour qu'un humain puisse en juger. ----
  rapport.q27_tuev_marke_in_selects = await page.evaluate(() => {
    const opts = [...document.querySelectorAll("select option")];
    return { options_total: opts.length,
      options_mit_tuev_marke: opts.filter((o) => /⚠\s*TÜV abgelaufen/.test(o.textContent || "")).length };
  });

  const selecteurPresent = await page.evaluate(() => !!document.querySelector("select.mbt-lang"));
  rapport.a8_selecteur_langue_trouve = selecteurPresent;
  if (selecteurPresent) {
    const avantTexte = await text(page);
    await page.select("select.mbt-lang", "fr");
    langueChangee = true;   // des cet instant, le `finally` DOIT rendre l'allemand
    await stabil(page);
    const texteFr = await text(page);
    rapport.a8_texte_change_en_francais = texteFr.slice(0, 400) !== avantTexte.slice(0, 400);
    // 03.09.2026 — l'ancienne mesure se contredisait (une double negation qui
    // rendait `true` des que l'allemand RESTAIT, c'est-a-dire au moment meme
    // ou la traduction manque). Elle dit maintenant une chose simple : le
    // francais est arrive ET l'allemand est parti.
    rapport.a8_fuehrerschein_traduit_fr = /PERMIS/i.test(texteFr) && !/FÜHRERSCHEIN-DATENBANK/i.test(texteFr);
    await bild(join(repo, "r12-a8-fuhrpark-fr.jpeg"), page);
    // La remise en allemand ne vit plus ici : elle est au `finally`.
  }

  rapport.a14_ms_total_balayage = Date.now() - t0;
  rapport.erreurs_console = fehler.slice();
  rapport.verdikt = "LECTURE FAITE — voir constat";
} catch (e) {
  rapport.ERREUR = String((e && e.stack) || e);
} finally {
  // 03.09.2026 — LE SOL SE REND TOUJOURS. La langue vit dans le profil
  // PARTAGE (Administrator) : laisser l'ecran en francais parce qu'une
  // erreur est tombee au milieu, c'est piper toute mesure qui vient apres.
  if (langueChangee && page) {
    try {
      await page.select("select.mbt-lang", "de");
      await stabil(page);
      rapport.a8_sprache_zurueckgestellt = true;
    } catch (e2) {
      rapport.a8_sprache_zurueckgestellt = false;
      rapport.gesten_stumm.push("retour langue de: " + String((e2 && e2.message) || e2));
    }
  }
  await schliessen();
}

const cible = join(repo, "docs", "AUTOPILOT", "V10", "R12-BALAYAGE-RUBRIQUES-RESTANTES.json");
writeFileSync(cible, JSON.stringify(rapport, null, 2), "utf8");
console.log(JSON.stringify({ ok: !rapport.ERREUR, cible }, null, 2));
