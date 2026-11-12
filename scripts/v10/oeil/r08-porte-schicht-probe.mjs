// ============================================================
//  V10 · R08 — LA PORTE DU PLAN (entree 171) ET LA CONFIRMATION
//  DE SUPPRESSION (entree 28), JOUEES A L'ECRAN.
//
//  Continue le dossier R08 (campagne zero, tick precedent 2835cf5b) :
//  la Baustelle P-R08-BAUSTELLE existe deja, cree par un compte de role
//  isole (einsatzleiter). Ce tick se connecte avec le MEME role,
//  retrouve la Baustelle par la recherche (jamais par la navigation
//  de semaine — son jour d'affichage est encore un RESERVE, l.230+),
//  et joue deux clauses du Wortlaut sans rien detruire :
//    (171) un nom qui ne designe aucun salarie enregistre est REFUSE
//          par la porte, avec son motif.
//    (28)  la croix de la miniature demande confirmation ; ce tick
//          ANNULE toujours (Abbrechen) — la Baustelle doit survivre
//          au prochain tick.
//
//  Le mot de passe des comptes de role vient du coffre DPAPI
//  (rollen-konten.mjs), en memoire seulement.
//
//  ------------------------------------------------------------
//  MISE A JOUR 03.09.2026 (tick d'adaptation « oeil-54 ») — l'instrument
//  avait vieilli sous l'app. Quatre faits mesures cette nuit :
//
//  · Q25, tranchee par le propriétaire le 02.09 (App.jsx l.3184-3199) :
//    « + Mitarbeiter » ne pre-choisit PLUS de fonction (« 100 SI » etait
//    FUNKTIONEN[0] ; le scan du plan reel, K-0079, a montre QUATORZE
//    lignes « (offen) » qui la portaient par pur heritage de l'ordre de
//    la liste). Consequence pour CETTE sonde : la ligne neuve nait
//    entierement vide, et le corps du Kasten ne rend une ligne QUE si
//    elle porte deja un nom, un « abgerechnet » ou une fonction
//    (App.jsx l.3948, `if(!has)return null`). L'input `list="k2-manames"`
//    peut donc ne JAMAIS paraitre apres le clic. La sonde LEVAIT
//    la-dessus et rendait un rouge qui ne disait rien de l'application —
//    la cecite d'instrument de K-1414, vue depuis un autre ecran. Le fait
//    est desormais MESURE (constats.champ_de_nom), jamais lance.
//  · le champ de recherche du Wochenplan passe par tt() (six langues) :
//    son placeholder allemand n'est pas un selecteur. On vise d'abord la
//    structure (`.fsearch-bar input`, App.jsx l.4188-4190) ; le
//    placeholder ne sert plus que de filet, et la sonde DIT par quel
//    chemin elle a trouve le champ.
//  · l'ecriture est TOUJOURS rendue : le nom inconnu tape dans le champ
//    n'etait efface que sur le chemin heureux — une levee au milieu le
//    laissait pose dans le plan reel. Le nettoyage est passe en `finally`.
//  · les helpers (attente, clic par texte, attente du menu) ne sont plus
//    reecrits ici : ils vivent dans gemeinsam.mjs et y sont eprouves.
//  ------------------------------------------------------------
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad, warten, klickText, wartenAufMenue } from "../gemeinsam.mjs";

const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const MAIL = "p-rolle-einsatzleiter@josan-test.invalid";
const NOM_TEST = "P-R08-BAUSTELLE";
const NOM_INCONNU = "R08-Unbekannt-Zzz";

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
    $c = Import-Clixml '${COFFRE}'
    $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
    try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }`], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide — rejouer rollen-konten.mjs");
  return pw;
}

const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });

async function texte(p) { return p.evaluate(() => document.body.innerText); }

// 03.09.2026 — `warten` et `klickTexte` etaient recopies ici mot pour mot
// depuis gemeinsam.mjs (meme tri « le plus petit element cliquable »,
// meme vocabulaire de balises). Un helper duplique vieillit tout seul :
// on prend celui de la maison, `klickText(page, txt, {genau})`.
const klickTexte = (p, txt, o = {}) => klickText(p, txt, o);

// 03.09.2026 — LE CHAMP DE RECHERCHE NE SE VISE PLUS PAR SON PLACEHOLDER.
// Il est ecrit `placeholder={tt("Suchen — Baustelle · …")}` (App.jsx
// l.4190) : en francais il devient « Recherche — Chantier · … », et la
// sonde ne trouvait plus rien — une cecite d'instrument qui aurait ete
// lue comme « champ de recherche introuvable » de l'application. On vise
// la STRUCTURE (`.fsearch-bar input`), le placeholder allemand reste un
// filet, et la sonde DIT par quel chemin elle a trouve le champ.
async function chercherBaustelle(p, valeur) {
  return p.evaluate((placeholderBit, val) => {
    const parStructure = document.querySelector(".fsearch-bar input:not([type=date])");
    const parTexte = [...document.querySelectorAll("input")]
      .find((i) => (i.placeholder || "").includes(placeholderBit));
    const inp = parStructure || parTexte;
    if (!inp) return { ok: false, chemin: null };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, chemin: parStructure ? "structure .fsearch-bar" : "placeholder allemand" };
  }, "Suchen — Baustelle", valeur);
}

// Le champ de nom du Kasten ouvert — jamais celui d'un autre Kasten.
const SEL_NOM = '#k2-detail input[list="k2-manames"]';
const ecrireNom = (p, val) => p.evaluate((sel, v) => {
  const inp = document.querySelector(sel);
  if (!inp) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, v);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}, SEL_NOM, val);

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { entree171: null, entree28: null, anomalie_jour: null, erreurs_console: [] };
// 03.09.2026 — `page` vit HORS du try : le `finally` doit pouvoir rendre le
// sol (effacer le nom de test) meme quand la levee vient du milieu du geste.
let page = null;

try {
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  // 03.09.2026 — l'attente du menu etait une boucle a 30 x 1 s recopiee ici.
  // `wartenAufMenue` (gemeinsam.mjs) attend le MEME fait (le dernier groupe
  // du menu, « Mein Konto » puis « Showroom ») et le fait a 500 ms de pas.
  const dedans = await wartenAufMenue(page, 40);
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu en 40 s");
  await bild(page, "r08-e1-connecte.jpeg");

  // Menu : PLANUNG (groupe) -> Wochenplan.
  await klickTexte(page, "PLANUNG");
  await warten(600);
  await klickTexte(page, "Wochenplan", { genau: false });
  await warten(1200);
  const t1 = await texte(page);
  if (!/Wochenplan|KW /.test(t1)) throw new Error("l'ecran Wochenplan ne s'est pas rendu");

  // La recherche retrouve la Baustelle sans dependre de la semaine ou
  // de son jour d'affichage (encore un RESERVE).
  const okSearch = await chercherBaustelle(page, NOM_TEST);
  constats.champ_de_recherche = okSearch;
  if (!okSearch.ok) throw new Error("champ de recherche introuvable (ni .fsearch-bar input, ni un placeholder allemand)");
  await warten(1200);
  await bild(page, "r08-e2-recherche.jpeg");

  // Sur quel(s) jour(s) la carte ressort-elle maintenant (hors le meme
  // instant de concurrence du tick precedent) ?
  const jours = await page.evaluate((nom) => {
    const cols = [...document.querySelectorAll(".wm-col")];
    const trouve = [];
    for (const col of cols) {
      const jourLbl = col.querySelector(".wm-d")?.textContent || "?";
      const cartes = [...col.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
      if (cartes.length) trouve.push(jourLbl);
    }
    return trouve;
  }, NOM_TEST);
  constats.anomalie_jour = { jours_ou_la_carte_apparait: jours };

  if (jours.length === 0) throw new Error(`aucune carte "${NOM_TEST}" trouvee dans le mosaique apres recherche`);

  // Duplicat possible (l'anomalie heritee, l.230+) : plusieurs cartes
  // peuvent porter le meme nom sous des jours differents. On ouvre CELLE
  // qui porte des heures reelles (07:00-15:00) — la seule ou un jour est
  // effectivement actif et ou le champ de nom pourra se rendre.
  const carteInfo = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    return cartes.map((c) => c.innerText.slice(0, 80));
  }, NOM_TEST);
  constats.cartes_trouvees = carteInfo;

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de la Baustelle");
  await warten(1000);
  await bild(page, "r08-e3-detail-ouvert.jpeg");

  // Aucune ligne Mitarbeiter n'existe peut-etre encore sous ce jour : on
  // la cree (« + Mitarbeiter », `button.btn-addp`, App.jsx l.4029) avant
  // qu'un champ de nom ne se rende.
  //
  // 03.09.2026 — DEUX CORRECTIONS ICI.
  // ① Le clic est SCOPE au Kasten ouvert : le meme libelle « + Mitarbeiter »
  //    existe aussi dans les STAMMDATEN (App.jsx l.8941, `tt("+ Mitarbeiter")`),
  //    ou il ajoute un SALARIE REEL. Un clic par texte non scope pouvait donc
  //    ecrire en production sur un tout autre ecran. On ne clique plus que
  //    `#k2-detail button.btn-addp`.
  // ② Q25 (02.09) : la ligne neuve nait sans fonction, et le corps du Kasten
  //    ne rend une ligne que si elle porte deja un nom, un « abgerechnet » ou
  //    une fonction (App.jsx l.3948). Le champ peut donc legitimement ne pas
  //    paraitre. Ce n'est pas un echec de la sonde : c'est un FAIT a poser.
  const dejaLigne = await page.evaluate((sel) => !!document.querySelector(sel), SEL_NOM);
  if (!dejaLigne) {
    const ajoute = await page.evaluate(() => {
      const b = document.querySelector("#k2-detail button.btn-addp");
      if (!b) return false;
      b.scrollIntoView({ block: "center" }); b.click(); return true;
    });
    constats.ligne_mitarbeiter_ajoutee = ajoute;
    await warten(800);
    await bild(page, "r08-e3b-apres-ajout-ligne.jpeg");
  }

  const champNom = await page.evaluate((sel) => {
    const inp = document.querySelector(sel);
    if (!inp) return false;
    inp.scrollIntoView({ block: "center" });
    return true;
  }, SEL_NOM);
  constats.champ_de_nom = {
    present: champNom,
    ligne_preexistante: dejaLigne,
    // La phrase qui empeche le lecteur suivant de prendre une cecite pour un defaut.
    lecture: champNom ? "le champ de nom est rendu" :
      "aucun champ `#k2-detail input[list=k2-manames]` apres « + Mitarbeiter » — attendu depuis Q25 "
      + "(la ligne neuve nait vide et App.jsx l.3948 ne rend pas une ligne sans nom/abgerechnet/fonction) ; "
      + "l'entree 171 n'a donc PAS pu etre jouee, elle reste OUVERTE, elle n'est pas refutee",
  };

  if (champNom) {
    await ecrireNom(page, "");
    for (const car of NOM_INCONNU) {
      await page.evaluate((sel, c) => {
        const inp = document.querySelector(sel);
        if (!inp) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, inp.value + c);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      }, SEL_NOM, car);
    }
    await warten(800);
  }
  const apresEcriture = await texte(page);
  await bild(page, "r08-e4-nom-inconnu-tape.jpeg");

  const valeurRestee = await page.evaluate((sel) => {
    const inp = document.querySelector(sel);
    return inp ? inp.value : null;
  }, SEL_NOM);
  const toastVisible = /nicht (bekannt|registriert)|kein(e)? (Mitarbeiter|Salarie)|unbekannt|Konto|nicht gefunden/i.test(apresEcriture)
    || await page.evaluate(() => !!document.querySelector(".toast, .toast-err, [class*=toast]"));

  // 03.09.2026 — le jugement n'est rendu QUE si le nom a pu etre tape.
  // Avant, un champ absent donnait `valeurRestee = null`, donc
  // `null !== NOM_INCONNU` : « refus_visible: true ». La sonde declarait
  // la porte 171 TENUE alors qu'elle n'avait rien joue du tout — le pire
  // des faux verts, celui qui ferme une rubrique sans l'avoir mesuree.
  constats.entree171 = champNom ? {
    joue: true,
    nom_tape: NOM_INCONNU,
    valeur_restee_dans_le_champ: valeurRestee,
    refus_visible: valeurRestee !== NOM_INCONNU || toastVisible,
    extrait_ecran: apresEcriture.split("\n").filter(Boolean).slice(0, 40).join(" | ").slice(0, 500),
  } : {
    joue: false,
    grund: constats.champ_de_nom.lecture,
  };

  // On efface ce qu'on a tape avant de continuer — voir aussi le `finally`
  // de fin de fichier : depuis le 03.09 le sol est rendu MEME si une levee
  // intervient entre l'ecriture et ici. Une sonde qui laisse un nom de test
  // dans le plan reel a mesure un ecran et abime l'autre.
  if (champNom) { await ecrireNom(page, ""); await warten(500); }

  // Retour au mosaique.
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  constats.champ_de_recherche_2 = await chercherBaustelle(page, NOM_TEST);
  await warten(1000);

  // ---------- ENTREE 28 : la croix demande confirmation, on ANNULE ----------
  const croixCliquee = await page.evaluate((nom) => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(nom));
    if (!carte) return false;
    const croix = carte.querySelector(".wm-del");
    if (!croix) return "sans-croix";
    croix.click(); return true;
  }, NOM_TEST);
  await warten(900);
  await bild(page, "r08-e5-confirmation-suppression.jpeg");
  const texteConfirm = await texte(page);
  const boiteVisible = /wirklich l.schen|Schicht l.schen/i.test(texteConfirm);

  constats.entree28 = {
    croix_trouvee: croixCliquee === true,
    boite_de_confirmation_visible: boiteVisible,
    extrait: texteConfirm.split("\n").filter(Boolean).slice(0, 20).join(" | ").slice(0, 400),
  };

  if (boiteVisible) {
    const annule = await klickTexte(page, "Abbrechen", { genau: false });
    await warten(800);
    constats.entree28.annule_avec_succes = annule;
    await bild(page, "r08-e6-apres-annulation.jpeg");
    const encoreLa = await page.evaluate((nom) => document.body.innerText.includes(nom), NOM_TEST);
    constats.entree28.baustelle_toujours_presente_apres_annulation = encoreLa;
  }
} catch (e) {
  constats.erreur = String(e && e.message || e);
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE SOL EST TOUJOURS RENDU. Le nom de test etait efface
  // sur le seul chemin heureux : une levee entre l'ecriture et le
  // nettoyage (detail qui se referme, toast, deconnexion) laissait
  // « R08-Unbekannt-Zzz » pose dans le plan REEL, et le tick suivant
  // mesurait l'ecran que celui-ci avait sali. On efface ici, quoi qu'il
  // arrive, et on DIT si on a pu.
  try {
    if (page) {
      const reste = await page.evaluate((sel) => {
        const inp = document.querySelector(sel);
        return inp ? inp.value : null;
      }, SEL_NOM);
      if (reste && reste.includes(NOM_INCONNU)) {
        constats.nettoyage_final = { valeur_trouvee: reste, efface: await ecrireNom(page, "") };
        await warten(400);
      } else {
        constats.nettoyage_final = { valeur_trouvee: reste, efface: "rien a effacer" };
      }
    }
  } catch (e2) {
    // Jamais un catch muet : si le sol n'a pas pu etre rendu, le rapport
    // doit le porter — c'est une dette laissee en production.
    constats.nettoyage_final = { efface: false, erreur: String((e2 && e2.message) || e2) };
  }
  await nav.close().catch((e3) => { constats.fermeture_navigateur = String((e3 && e3.message) || e3); });
  console.log(JSON.stringify(constats, null, 2));
}
