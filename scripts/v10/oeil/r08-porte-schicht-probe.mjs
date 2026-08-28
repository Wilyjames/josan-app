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
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";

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

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const bild = (p, datei) => p.screenshot({ path: datei, type: "jpeg", quality: 80 });

async function texte(p) { return p.evaluate(() => document.body.innerText); }

async function klickTexte(p, txt, { tag = "button, a, [role=button], [role=tab], li, div[onclick], summary, label", genau = false } = {}) {
  return p.evaluate((txt, tag, genau) => {
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = (e.innerText || e.textContent || "").trim();
      return t && (genau ? t === txt : t.includes(txt));
    }).sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    if (!els[0]) return false;
    els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
  }, txt, tag, genau);
}

const pw = geheimnis();
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
});

const constats = { entree171: null, entree28: null, anomalie_jour: null, erreurs_console: [] };

try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") constats.erreurs_console.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(MAIL);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());

  let dedans = false;
  for (let i = 0; i < 30 && !dedans; i++) {
    await warten(1000);
    dedans = await page.evaluate(() => document.body.innerText.includes("Mein Konto") && document.body.innerText.includes("Showroom"));
  }
  if (!dedans) throw new Error("connexion einsatzleiter : le menu ne s'est jamais rendu");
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
  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", NOM_TEST);
  if (!okSearch) throw new Error("champ de recherche introuvable");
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

  // Aucune ligne Mitarbeiter n'existe encore sous ce jour : il faut la
  // creer (« + Mitarbeiter ») avant qu'un champ de nom ne se rende.
  const dejaLigne = await page.evaluate(() => !!document.querySelector('input[list="k2-manames"]'));
  if (!dejaLigne) {
    const ajoute = await klickTexte(page, "+ Mitarbeiter", { genau: false });
    constats.ligne_mitarbeiter_ajoutee = ajoute;
    await warten(800);
    await bild(page, "r08-e3b-apres-ajout-ligne.jpeg");
  }

  const champNom = await page.evaluate(() => {
    const inp = document.querySelector('#k2-detail input[list="k2-manames"]')
      || document.querySelector('input[list="k2-manames"]');
    if (!inp) return false;
    inp.scrollIntoView({ block: "center" });
    return true;
  });
  if (!champNom) throw new Error("aucun champ de nom (k2-manames) trouve dans le detail");

  const avantEcriture = await page.evaluate(() => window.__r08_avant = document.body.innerText.length);
  await page.evaluate(() => {
    const inp = document.querySelector('#k2-detail input[list="k2-manames"]') || document.querySelector('input[list="k2-manames"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, "");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  });
  for (const car of NOM_INCONNU) {
    await page.evaluate((car) => {
      const inp = document.querySelector('#k2-detail input[list="k2-manames"]') || document.querySelector('input[list="k2-manames"]');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, inp.value + car);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
    }, car);
  }
  await warten(800);
  const apresEcriture = await texte(page);
  await bild(page, "r08-e4-nom-inconnu-tape.jpeg");

  const valeurRestee = await page.evaluate(() => {
    const inp = document.querySelector('#k2-detail input[list="k2-manames"]') || document.querySelector('input[list="k2-manames"]');
    return inp ? inp.value : null;
  });
  const toastVisible = /nicht (bekannt|registriert)|kein(e)? (Mitarbeiter|Salarie)|unbekannt|Konto|nicht gefunden/i.test(apresEcriture)
    || await page.evaluate(() => !!document.querySelector(".toast, .toast-err, [class*=toast]"));

  constats.entree171 = {
    nom_tape: NOM_INCONNU,
    valeur_restee_dans_le_champ: valeurRestee,
    refus_visible: valeurRestee !== NOM_INCONNU || toastVisible,
    extrait_ecran: apresEcriture.split("\n").filter(Boolean).slice(0, 40).join(" | ").slice(0, 500),
  };

  // On efface ce qu'on a tape avant de continuer (jamais laisser un nom
  // de test poser une ligne fantome).
  await page.evaluate(() => {
    const inp = document.querySelector('#k2-detail input[list="k2-manames"]') || document.querySelector('input[list="k2-manames"]');
    if (inp) { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, ""); inp.dispatchEvent(new Event("input", { bubbles: true })); }
  });
  await warten(500);

  // Retour au mosaique.
  await klickTexte(page, "PLANUNG");
  await warten(500);
  await klickTexte(page, "Wochenplan");
  await warten(1200);
  await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur); inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, "Suchen — Baustelle", NOM_TEST);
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

  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String(e && e.message || e);
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await nav.close();
}
