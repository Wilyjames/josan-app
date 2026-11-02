// ============================================================
//  V10 · R11 — RETEST-QUEUE l.35 (TEST 24, P3), suite du probe de
//  lecture pure (r11-test24-material-bilanz-probe.mjs) : les 11
//  semaines reelles ne portent AUCUN materiel en ce moment (constat
//  "controle_non_annule": null) -- il n'existe donc nulle part une
//  preuve VIVANTE du cas "materiel sur un jour NON annule". Ce tick
//  seme UNE ligne de materiel sur un jour actif (non storniert) du
//  temoin P-R11-BAU (KW35, deja utilise par TEST60/61), lit la
//  Wochenbilanz, PUIS retire la ligne et relit -- sol rendu identique.
//
//  --- 03.09.2026, tick d'ADAPTATION (nuit des 32 mesureurs +
//  45 reparateurs, registre K-1452..K-1524, dossier des regles clos
//  par K-1542). TROIS defauts d'INSTRUMENT corriges ici :
//
//  (1) SEMAINE GELEE. `WI = 3` etait un index en dur dans `.wp select`.
//      Or ce <select> est bati par rapport a AUJOURD'HUI (App.jsx
//      l.1247 : `data.weeks.map((w,i)=><option value={i}>`) : son
//      index glisse d'un cran chaque lundi, et la sonde finissait par
//      semer du materiel dans une semaine qui n'est PAS celle du
//      temoin. La semaine se choisit desormais par son LIBELLE rendu
//      (« KW 35 »), lu a l'ecran — meme doctrine que l'outil partage
//      scripts/v10/schirm/lohn-monat-suchen.mjs pour les mois, et
//      meme loi que le banc v10.keine-sonde-friert-ein-datum-ein.
//      La sonde rend l'index REELLEMENT trouve (constats.semaine).
//
//  (2) SOL NON RENDU. Le retrait de la ligne semee (etape 6) vivait
//      DANS le `try`. Toute erreur entre le semis (etape 4) et lui —
//      un ecran lent, une Bilanz qui ne rend pas, une console qui
//      casse — laissait la ligne P-TEST24-CONTROLE EN PRODUCTION,
//      sans que personne le sache. Le nettoyage est maintenant une
//      fonction appelee depuis le `finally` : elle part du moment ou
//      la ligne a ete posee (`semee`), et son propre echec est
//      NOMME dans le rapport (constats.nettoyage) et rougit la sortie.
//
//  (3) VERDICT MUET. `sol_identique: false` sortait avec le code 0 :
//      un sol non rendu passait pour un succes. Il rougit desormais.
// ============================================================
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// n°K-1452 (03.09) : `text` etait importe et jamais appele — un import
// mort qu'eslint signale et qui fait croire a une lecture qui n'existe pas.
import { ecran, klick, stabil, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
// La semaine du temoin se NOMME ; elle ne se compte pas. (Voir (1) plus haut.)
const KW_LABEL = "KW 35"; // 24.08-30.08.26, deja utilisee par TEST60/61
const NOM_TEST = "P-R11-BAU";
const MAT_NOM = "P-TEST24-CONTROLE";
// Les images se donnent en chemin ABSOLU : `bild()` passe le chemin tel quel
// a puppeteer, qui le resout contre le cwd du processus — un cwd qui n'est
// pas le meme selon que le moteur lance la sonde depuis la racine ou depuis
// scripts/ (meme famille de defaut que K-0997 sur les profils Chrome).
const img = (nom) => join(repo, nom);

// Choisir la semaine PAR SON LIBELLE, et dire laquelle on a eue.
const semaineWaehlen = (page, label) => page.evaluate((lab) => {
  const sel = document.querySelector(".wp select");
  if (!sel) return { ok: false, grund: "selecteur de semaine (.wp select) absent" };
  const opts = [...sel.options];
  const opt = opts.find((o) => (o.textContent || "").includes(lab));
  if (!opt) {
    return {
      ok: false,
      grund: "semaine " + lab + " absente du selecteur",
      angeboten: opts.map((o) => (o.textContent || "").trim()),
    };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, index: Number(opt.value), label: (opt.textContent || "").trim() };
}, label);

const chercherBaustelle = (page, val) => page.evaluate((v) => {
  const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes("Suchen — Baustelle"));
  if (!inp) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, v);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}, val);

const section06 = (page) => page.evaluate(() => {
  const h = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /MATERIAL IM EINSATZ/i.test(e.textContent || ""));
  const bloc = h ? h.closest("section") || h.parentElement?.parentElement || h.parentElement : null;
  return bloc ? bloc.innerText.slice(0, 400) : null;
});

// Aller sur une vue de PLANUNG et s'y poser sur la semaine du temoin.
// Le meme geste etait recopie cinq fois ; il est ecrit une seule.
async function vueUndWoche(page, vue) {
  await klick("PLANUNG"); await klick(vue); await stabil(page);
  const s = await semaineWaehlen(page, KW_LABEL);
  if (!s.ok) throw new Error(vue + " : " + s.grund);
  await stabil(page, { maxS: 15, minMs: 400 });
  return s;
}

// Rouvrir la carte du temoin dans le Wochenplan (deux appels identiques
// mot pour mot avant ce tick).
async function temoinOeffnen(page) {
  if (!(await chercherBaustelle(page, NOM_TEST))) throw new Error("champ de recherche introuvable");
  await stabil(page, { maxS: 10, minMs: 400 });
  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("carte " + NOM_TEST + " introuvable en " + KW_LABEL);
  await stabil(page, { maxS: 10, minMs: 600 });
}

const constats = {};
let page = null;
let jour = null;
let semee = false; // la ligne de materiel est-elle POSEE a cet instant ?

// LE SOL SE REND TOUJOURS. Appele depuis le `finally`, jamais depuis le
// chemin heureux : si la sonde meurt entre le semis et la relecture, c'est
// ce chemin-la qui retire la ligne.
async function nettoyer() {
  if (!semee || !page) return { fait: false, grund: "rien n'a ete seme" };
  await vueUndWoche(page, "Wochenplan");
  await temoinOeffnen(page);
  const supprime = await page.evaluate((i, nomVoulu) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    if (!bloc) return "bloc_absent";
    const inp = bloc.querySelector('input[list="k2-matnames"]');
    if (!inp || inp.value !== nomVoulu) return "ligne_introuvable_ou_nom_different:" + (inp && inp.value);
    const row = inp.closest("tr");
    const bouton = row ? row.querySelector(".edp-del") : null;
    if (!bouton) return "bouton_absent";
    bouton.click(); return "ok";
  }, jour.index, MAT_NOM);
  await stabil(page, { maxS: 8, minMs: 500 });
  await bild(img("r11-test24-D-apres-nettoyage.jpeg"), page);
  if (supprime === "ok") semee = false;
  return { fait: true, resultat: supprime };
}

try {
  page = await ecran();

  // ---- 1) ETAT AVANT, cote Bilanz ----
  constats.semaine = await vueUndWoche(page, "Wochenbilanz");
  constats.bilanz_avant = await section06(page);

  // ---- 2) OUVRIR LE TEMOIN dans Wochenplan, jour actif ----
  await vueUndWoche(page, "Wochenplan");
  await temoinOeffnen(page);

  // ---- 3) LE PREMIER JOUR ACTIF, STATUT NON EXCLU ----
  jour = await page.evaluate(() => {
    const blocs = [...document.querySelectorAll("#k2-detail .k2-day")];
    for (let i = 0; i < blocs.length; i++) {
      const sel = blocs[i].querySelector("select.st-sel");
      const statut = sel ? sel.value : "";
      const exclu = statut === "Storniert" || /^Ausfallschicht/i.test(statut || "");
      const nom = blocs[i].querySelector(".k2-dn")?.textContent?.trim() || "";
      if (!exclu) return { index: i, nom, statut };
    }
    return null;
  });
  constats.jour_choisi = jour;
  if (!jour) throw new Error(NOM_TEST + " : aucun jour actif non-exclu trouve en " + KW_LABEL);

  await bild(img("r11-test24-A-jour-avant.jpeg"), page);

  // ---- 4) POSER LA LIGNE MATERIEL ----
  const ajoute = await page.evaluate((i) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const btn = [...bloc.querySelectorAll("button")].find((b) => (b.textContent || "").includes("Material"));
    if (!btn) return false;
    btn.click(); return true;
  }, jour.index);
  constats.ligne_ajoutee = ajoute;
  if (!ajoute) throw new Error("bouton + Material introuvable dans le jour choisi");
  // Des cet instant, le sol est touche : le `finally` DOIT le rendre.
  semee = true;
  await stabil(page, { maxS: 8, minMs: 500 });

  const nomPose = await page.evaluate((i, val) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const inp = bloc.querySelector('input[list="k2-matnames"]');
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return inp.value === val;
  }, jour.index, MAT_NOM);
  constats.nom_materiel_pose = nomPose;

  const mengePosee = await page.evaluate((i, val) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const inp = bloc.querySelector("input.mat-mg");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, val);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    return inp.value === val;
  }, jour.index, "1");
  constats.menge_posee = mengePosee;
  await stabil(page, { maxS: 8, minMs: 500 });
  await bild(img("r11-test24-B-materiel-pose.jpeg"), page);

  // ---- 5) LIRE LA BILANZ PENDANT LE SEMIS ----
  await vueUndWoche(page, "Wochenbilanz");
  constats.bilanz_pendant_semis = await section06(page);
  await bild(img("r11-test24-C-bilanz-pendant-semis.jpeg"), page);

  // ---- 6) NETTOYER : retirer la ligne materiel ----
  //  (le geste vit dans nettoyer(), appele ici ET par le `finally`)
  constats.nettoyage = await nettoyer();
  constats.ligne_supprimee = constats.nettoyage.resultat;

  // ---- 7) RE-VERIFIER LA BILANZ, SOL RENDU ----
  await vueUndWoche(page, "Wochenbilanz");
  constats.bilanz_apres = await section06(page);
  constats.sol_identique = constats.bilanz_avant === constats.bilanz_apres;
  // Un sol non rendu n'est pas un succes : il rougit. (Voir (3) plus haut.)
  if (constats.sol_identique !== true) process.exitCode = 1;
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  process.exitCode = 1;
} finally {
  // LE SOL, MEME QUAND LA SONDE EST MORTE. Un echec de nettoyage ne
  // s'avale pas : il se nomme et il rougit.
  if (semee) {
    try {
      constats.nettoyage_de_secours = await nettoyer();
    } catch (e2) {
      constats.nettoyage_de_secours = { fait: false, fehler: String((e2 && e2.message) || e2) };
      process.exitCode = 1;
    }
    if (semee) {
      constats.LIGNE_RESTEE_EN_PRODUCTION = MAT_NOM;
      process.exitCode = 1;
    }
  }
  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
  await schliessen();
}
