// ============================================================
//  V10 · R08 — TEST 16 : ARBZG ">10h" PROUVE A L'ECRAN, AU MOMENT DE LA SAISIE
//  (etalon n172 "le compte dit CE QUI fait le rouge").
//
//  Continue le dossier R08 (commit e17e6257, K-0080) : le volet ArbZG etait
//  reste NON eprouve parce qu'aucun des six P-R01-* candidats libres ne
//  portait deja un conflit d'heures dans la semaine affichee. Ce tick SEME
//  le conflit directement sur le Kasten Samstag deja etabli de
//  P-R08-BAUSTELLE : etend ses heures a 07:00-19:00 (12h, > seuil ArbZG),
//  y pose P-R01-VOLLZEIT (un des six, documents Pflicht deja valides —
//  R07-PREALABLE.json), lit le badge ArbZG affiche SUR LA LIGNE au moment
//  meme de la saisie (pas apres un Speichern separe), puis NETTOIE le
//  semis (ligne supprimee, heures restaurees a 07:00-15:00) et reverifie
//  le mosaique identique a l'avant — meme discipline que K-0079.
//
//  ---- ADAPTATION DU 03.09.2026 (tick oeil-60), sur l'app de cette nuit.
//  Cinq defauts d'INSTRUMENT, dont un grave :
//
//  (1) GRAVE — LE SOL N'ETAIT PAS RENDU SI LA SONDE MOURAIT EN CHEMIN.
//      Le nettoyage vivait dans le corps du `try`, APRES quatre `throw`
//      possibles (« champ Gemeldet als introuvable », etc.). Une seule de
//      ces morts laissait, EN PRODUCTION, le Kasten Samstag a 07:00-19:00
//      et une ligne de personnel orpheline — un semis devenu permanent.
//      Le nettoyage est desormais dans un `finally` qui s'execute quoi
//      qu'il arrive, pilote par un journal `semis` de ce qui a ete
//      reellement ecrit, et son resultat est RAPPORTE (`constats.
//      nettoyage`), jamais avale.
//
//  (2) LE BADGE ARBZG SE CHERCHAIT PAR UN TITRE QUI N'A JAMAIS EXISTE.
//      `/arbzg/i.test(titre)` ne peut pas correspondre : App.jsx ecrit
//      `title="Arbeitszeitgesetz"` — litteral, pas traduit. Le seul
//      test qui portait etait celui du texte. On lit maintenant le titre
//      pour ce qu'il est, et les DEUX mots exacts que produit `arbzgMap`
//      (src/lib/planungsAssistent.js) : « >10h » et « <11h Ruhe ».
//
//  (3) L'ECRITURE POUSSAIT UN EVENEMENT « blur » QUE REACT N'ECOUTE PAS.
//      React 17+ delegue `onBlur` par « focusout » (qui bubble) ; « blur »
//      ne bubble jamais. La lecon etait deja tiree dans la sonde soeur
//      r08-test15-baustelle-adresse-prealable.mjs — elle est appliquee ici.
//
//  (4) Q25 (tranchee par le propriétaire le 02.09) — « + Mitarbeiter » NE
//      PRE-CHOISIT PLUS LA FONCTION. Elle valait `FUNKTIONEN[0]`, soit
//      « 100 SI » ; `addP` cree desormais une ligne entierement vide (le
//      <select> nait sur `<option value="">— Funktion —</option>`) et la
//      carte du mosaique affiche « (offen) ».
//      La sonde le CONSTATE (`funktion_vorbelegt`) au lieu de le supposer.
//
//  (5) Chemins d'images relatifs (famille K-0997) et navigateur pris sans
//      l'ecluse du 29.08 : corriges comme chez les sondes soeurs.
//
//  ---- ADAPTATION DU 03.09.2026, MATIN (tick oeil-zeit-geld) ----
//  Apres les 31 decisions posees ce matin, App.jsx relu en entier :
//
//  (6) LES NUMEROS DE LIGNE CITES AVAIENT TOUS BOUGE, et une sonde qui
//      cite un numero faux envoie le lecteur suivant chercher au mauvais
//      endroit. Releve du 03.09 au matin : le chip ArbZG de la LIGNE
//      d'equipe est l.4208 (`az.map((w,wj)=><span className="wchip amber"
//      title="Arbeitszeitgesetz">⚠ {w}</span>)`) — pas l.3954, qui porte
//      aujourd'hui le chip « ⚠ ArbZG » de la LISTE DE CANDIDATS de
//      l'assistant, un AUTRE chip au texte different. Le <select> Funktion
//      est l.4206-4207, « + Mitarbeiter » (btn-addp) l.4283, le champ de
//      recherche l.4444, le bouton `.edp-del` de la ligne l.4281. Les
//      SELECTEURS, eux, sont tous verifies inchanges.
//
//  (7) Q27 (tranchee ce matin) — LE JOUR MESURE PEUT DESORMAIS PORTER UNE
//      AMPEL ROUGE POUR UNE AUTRE RAISON QUE LA NOTRE. `ISTZEIT_PFLICHT_AB`
//      = 2026-09-01 : a partir de cette date, le chip « Abschluss-Ampel »
//      du jour n'accepte plus le seul FORMAT de `uhrzeit`, il exige une
//      Ist-Zeit declaree en table `ist` pour CHAQUE personne de la Schicht.
//      Or ce tick pose justement une personne de plus sur le jour, sans
//      Ist-Zeit : l'Ampel du jour peut donc virer pendant la mesure. Ce
//      n'est PAS l'ArbZG et ce n'est pas un defaut. La sonde releve
//      separement les chips du JOUR (`chips_du_jour`) et ceux de la LIGNE
//      (`chips_arbzg`), et nomme la date de bascule au rapport.
//
//  Usage : node scripts/v10/oeil/r08-test16-arbzg-uebertag-probe.mjs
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
const MOI_CHROME = `r08-t16-arbzg-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

// 03.09 — chemin ABSOLU pour les images (K-0997).
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const BILDER = join(REPO, "docs", "AUTOPILOT", "V10", "bilder");
mkdirSync(BILDER, { recursive: true });

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-VOLLZEIT";
const HEURES_AVANT = "07:00-15:00";
const HEURES_TEST = "07:00-19:00";
// 03.09.2026 (7) — Q27 : recopie de `ISTZEIT_PFLICHT_AB` (App.jsx, au-dessus de
// PlanEdit). Ce fichier ne lit jamais le bundle de l'application : il mesure
// l'ecran. Si le propriétaire deplace la bascule, cette ligne se corrige ici.
const ISTZEIT_PFLICHT_AB = "2026-09-01";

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

// 03.09 (3) — REACT 17+ DELEGUE `onBlur` PAR « focusout », JAMAIS PAR
// « blur » (qui ne bubble pas). Sans focus() reel prealable, un focusout
// synthetique ne remonte pas non plus jusqu'au listener de la racine.
async function setzeFeld(p, selecteur, valeur) {
  return p.evaluate((sel, val) => {
    const inp = document.querySelector(sel);
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.focus();
    inp.dispatchEvent(new Event("focusout", { bubbles: true }));
    inp.blur();
    return true;
  }, selecteur, valeur);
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

const constats = { erreurs_console: [] };
// LE JOURNAL DU SEMIS — ce qui a ete ECRIT en production, donc ce que le
// `finally` doit defaire. Il n'est jamais lu ailleurs que la.
const semis = { heures_etendues: false, ligne_ajoutee: false };
let page = null;

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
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

  if (!await wartenAufMenue(page, 45)) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");

  await klickText(page, "PLANUNG");
  await klickText(page, "Wochenplan");
  await warten(1200);

  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable (placeholder « Suchen — Baustelle … », App.jsx l.4444)");
  await warten(1200);

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  if (!await wartenAuf(page, () => !!document.querySelector("#k2-detail"), 20)) {
    throw new Error("#k2-detail ne s'est pas rendu apres le clic sur la carte");
  }
  await bild(page, "r08-t16b-a-detail-avant.jpeg");

  // ---- SOL AVANT : heures et absence de ligne, pour la re-verification finale ----
  const solAvant = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    return {
      carte_texte: carte ? carte.innerText.slice(0, 200) : null,
      heures: document.querySelector("#k2-detail input.k2-in.t")?.value ?? null,
      lignes_manames: document.querySelectorAll('#k2-detail input[list="k2-manames"]').length,
    };
  }, NOM_TEST);
  constats.sol_avant = solAvant;
  // Les heures RELUES a l'ecran font foi pour la restauration — jamais la
  // constante HEURES_AVANT, qui n'est qu'un defaut de secours.
  const heuresARestaurer = solAvant.heures || HEURES_AVANT;
  constats.heures_a_restaurer = heuresARestaurer;

  // ---- ETENDRE LES HEURES DU KASTEN A 12h (>10h ArbZG) ----
  const heuresOk = await setzeFeld(page, "#k2-detail input.k2-in.t", HEURES_TEST);
  if (!heuresOk) throw new Error("champ des heures (k2-in.t) introuvable dans #k2-detail");
  semis.heures_etendues = true;
  await warten(1000);
  await bild(page, "r08-t16b-b-heures-etendues.jpeg");

  const heuresLues = await page.evaluate(() => document.querySelector("#k2-detail input.k2-in.t")?.value || null);
  constats.heures_apres_extension = heuresLues;

  // ---- POSER LE CANDIDAT SUR CE JOUR (porte : nom valide, documents deja geprueft) ----
  const dejaLigne = await page.evaluate(() => !!document.querySelector('#k2-detail input[list="k2-manames"]'));
  if (!dejaLigne) {
    // App.jsx l.4283 : `<button className="btn-addp">+ {tt("Mitarbeiter")}</button>`.
    const ajoute = await klickText(page, "+ Mitarbeiter");
    constats.ligne_ajoutee = ajoute;
    if (ajoute) semis.ligne_ajoutee = true;
    await warten(800);
    // Q25 (02.09) — la ligne naît VIDE : ni nom, ni fonction. On le mesure
    // au lieu de le supposer ; « 100 SI » ici serait une regression.
    constats.funktion_vorbelegt = await page.evaluate(() => {
      // La ligne qui vient de naitre est la DERNIERE ; sa premiere colonne
      // est le <select> Funktion (App.jsx l.4206), juste avant « Gemeldet als ».
      const champs = [...document.querySelectorAll('#k2-detail input[list="k2-manames"]')];
      const row = champs.length ? champs[champs.length - 1].closest("tr") : null;
      const sel = row ? row.querySelector("select.k2-in.cell") : null;
      return sel ? (sel.value || "") : "SELECT_INTROUVABLE";
    });
  }

  const nomOk = await setzeFeld(page, '#k2-detail input[list="k2-manames"]', CANDIDAT);
  if (!nomOk) throw new Error("champ Gemeldet als (k2-manames) introuvable");
  await warten(1200);
  await bild(page, "r08-t16b-c-candidat-pose.jpeg");

  const valeurRestee = await page.evaluate(() => document.querySelector('#k2-detail input[list="k2-manames"]')?.value || null);
  constats.porte_a_accepte_le_nom = valeurRestee === CANDIDAT;

  // ---- LIRE LE BADGE ARBZG SUR LA LIGNE, AU MOMENT DE LA SAISIE ----
  // App.jsx l.4208 (relu le 03.09 au matin) : `{az.map((w,wj) => <span
  // className="wchip amber" title="Arbeitszeitgesetz">⚠ {w}</span>)}`, ou `w`
  // vaut exactement « >10h » ou « <11h Ruhe » (src/lib/planungsAssistent.js,
  // arbzgMap). ATTENTION : le chip « ⚠ ArbZG » de l.3957 est un AUTRE chip, sur
  // un AUTRE ecran (la liste de candidats de l'assistant) — il ne porte pas le
  // motif, seulement le fait. C'est bien celui de la LIGNE qu'on lit ici.
  //
  // 03.09.2026 (7), Q27 — LES CHIPS DU JOUR SE LISENT A PART. L'Abschluss-Ampel
  // du jour vit dans le `.k2-day` qui CONTIENT la ligne, pas dans la ligne : a
  // partir du 01.09.2026 elle peut virer parce que la personne qu'on vient de
  // poser n'a pas d'Ist-Zeit. Confondues avec les chips de la ligne, ces
  // couleurs feraient accuser l'ArbZG d'un fait qui n'est pas le sien.
  const releve = await page.evaluate(() => {
    const champ = document.querySelector('#k2-detail input[list="k2-manames"]');
    const row = champ?.closest("tr");
    if (!row) return null;
    const jour = champ.closest(".k2-day");
    const lire = (el) => [...el.querySelectorAll(".wchip")]
      .map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") }));
    const chipsLigne = lire(row);
    // Les chips du JOUR = ceux du `.k2-day` moins ceux qui vivent dans le
    // tableau d'equipe (donc dans une ligne) : l'Ampel, la Bereitschaft, etc.
    let chipsJour = null;
    if (jour) {
      const dansTableau = new Set([...jour.querySelectorAll(".k2-team .wchip")]);
      chipsJour = [...jour.querySelectorAll(".wchip")]
        .filter((c) => !dansTableau.has(c))
        .map((c) => ({ texte: c.innerText.trim(), titre: c.getAttribute("title") }));
    }
    return { html_row_snippet: row.innerHTML.slice(0, 1200), chips: chipsLigne, chipsJour };
  });
  constats.releve_ligne = releve;
  constats.chips_du_jour = releve && releve.chipsJour;
  constats.istzeit_pflicht_ab = ISTZEIT_PFLICHT_AB;
  constats.note_q27 = "Q27 (03.09.2026) : a partir du " + ISTZEIT_PFLICHT_AB
    + ", l'Abschluss-Ampel du JOUR exige une Ist-Zeit declaree pour chaque personne "
    + "de la Schicht. Cette sonde POSE une personne sans Ist-Zeit : une Ampel qui "
    + "vire dans `chips_du_jour` est la regle tranchee, pas un defaut — et ce n'est "
    + "jamais le badge ArbZG, qui vit dans `chips_arbzg` (la ligne).";
  const chipsArbzg = (releve?.chips || []).filter(
    (c) => (c.titre || "") === "Arbeitszeitgesetz" || /(^|\s|⚠)\s*(>\s*10\s*h|<\s*11\s*h)/i.test(c.texte || ""),
  );
  constats.chips_arbzg = chipsArbzg;
  constats.badge_arbzg_present = chipsArbzg.length > 0;
  // n172 — le compte dit CE QUI fait le rouge : lequel des deux motifs.
  constats.motif_ueber_10h = chipsArbzg.some((c) => />\s*10\s*h/i.test(c.texte || ""));
  constats.motif_unter_11h_ruhe = chipsArbzg.some((c) => /<\s*11\s*h/i.test(c.texte || ""));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  process.exitCode = 1;
} finally {
  // ============================================================
  //  03.09 (1) — LE SOL SE REND TOUJOURS, MEME QUAND LA SONDE MEURT.
  //  Rien ici ne peut faire echouer le rendu du sol : chaque geste est
  //  garde separement et son resultat est NOMME dans `constats.nettoyage`.
  //  Un nettoyage qui echoue se lit dans le rapport — il ne se tait pas.
  // ============================================================
  const nettoyage = { ligne_supprimee: null, heures_restaurees: null, sol_apres: null, sol_identique: null, erreurs: [] };
  if (page && (semis.ligne_ajoutee || semis.heures_etendues)) {
    try {
      if (semis.ligne_ajoutee) {
        nettoyage.ligne_supprimee = await page.evaluate(() => {
          const row = document.querySelector('#k2-detail input[list="k2-manames"]')?.closest("tr");
          const bouton = row ? row.querySelector(".edp-del") : null;
          if (!bouton) return false;
          bouton.click(); return true;
        });
        await warten(800);
      }
      if (semis.heures_etendues) {
        const cible = constats.heures_a_restaurer || HEURES_AVANT;
        nettoyage.heures_restaurees = await setzeFeld(page, "#k2-detail input.k2-in.t", cible);
        await warten(1000);
        nettoyage.heures_relues = await page.evaluate(() => document.querySelector("#k2-detail input.k2-in.t")?.value ?? null);
      }
      await bild(page, "r08-t16b-d-apres-nettoyage.jpeg");

      // ---- RE-VERIFICATION : retour au mosaique, sol identique a l'avant ----
      await klickText(page, "PLANUNG");
      await klickText(page, "Wochenplan");
      await warten(1200);
      await page.evaluate((placeholderBit, valeur) => {
        const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
        if (!inp) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, valeur); inp.dispatchEvent(new Event("input", { bubbles: true }));
      }, "Suchen — Baustelle", NOM_TEST);
      await warten(1200);
      nettoyage.sol_apres = await page.evaluate((nom) => {
        const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
        return carte ? carte.innerText.slice(0, 200) : null;
      }, NOM_TEST);
      nettoyage.sol_identique = nettoyage.sol_apres === (constats.sol_avant && constats.sol_avant.carte_texte);
      await bild(page, "r08-t16b-e-mosaique-reverifie.jpeg");
    } catch (e2) {
      // JAMAIS de catch muet : un semis qui n'a pas pu etre defait est le
      // fait le plus important du rapport.
      nettoyage.erreurs.push(String(e2 && e2.message || e2));
      process.exitCode = 1;
    }
    if (nettoyage.sol_identique !== true) {
      nettoyage.avertissement = "LE SOL N'EST PAS PROUVE RENDU — verifier a la main "
        + `le Kasten ${NOM_TEST} (heures attendues ${constats.heures_a_restaurer || HEURES_AVANT}, ligne ${CANDIDAT} absente).`;
      process.exitCode = 1;
    }
  } else {
    nettoyage.rien_a_defaire = true;
  }
  constats.nettoyage = nettoyage;
  // Le rapport sort ICI et une seule fois — apres le nettoyage, pour qu'il
  // dise aussi ce que le nettoyage a fait. Un `console.log` place dans le
  // `try` aurait tu le sort du semis dans le cas heureux.
  console.log(JSON.stringify(constats, null, 2));
  await nav.close();
  gib("CHROME", MOI_CHROME);
}
