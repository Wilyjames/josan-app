// ============================================================
//  V10 · R11 — RETEST-QUEUE l.35 (TEST 24, P3), suite du probe de
//  lecture pure (r11-test24-material-bilanz-probe.mjs) : les 11
//  semaines reelles ne portent AUCUN materiel en ce moment (constat
//  "controle_non_annule": null) -- il n'existe donc nulle part une
//  preuve VIVANTE du cas "materiel sur un jour NON annule". Ce tick
//  seme UNE ligne de materiel sur un jour actif (non storniert) du
//  temoin P-R11-BAU (KW35, deja utilise par TEST60/61), lit la
//  Wochenbilanz, PUIS retire la ligne et relit -- sol rendu identique.
// ============================================================
import { ecran, klick, stabil, bild, schliessen, fehler, text } from "../fahrer.mjs";

const WI = 3; // KW 35 · 24.08-30.08.26
const NOM_TEST = "P-R11-BAU";
const MAT_NOM = "P-TEST24-CONTROLE";

const setWeek = (page, idx) => page.evaluate((i) => {
  const sel = document.querySelector(".wp select");
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, String(i));
  sel.dispatchEvent(new Event("change", { bubbles: true }));
}, idx);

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

const constats = {};

try {
  const page = await ecran();

  // ---- 1) ETAT AVANT, cote Bilanz ----
  await klick("PLANUNG"); await klick("Wochenbilanz"); await stabil(page);
  await setWeek(page, WI); await stabil(page, { maxS: 15, minMs: 400 });
  constats.bilanz_avant = await section06(page);

  // ---- 2) OUVRIR LE TEMOIN dans Wochenplan, jour actif ----
  await klick("PLANUNG"); await klick("Wochenplan"); await stabil(page);
  await setWeek(page, WI); await stabil(page, { maxS: 15, minMs: 400 });
  if (!(await chercherBaustelle(page, NOM_TEST))) throw new Error("champ de recherche introuvable");
  await stabil(page, { maxS: 10, minMs: 400 });

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!ouverte) throw new Error("carte " + NOM_TEST + " introuvable en KW" + WI);
  await stabil(page, { maxS: 10, minMs: 600 });

  // ---- 3) LE PREMIER JOUR ACTIF, STATUT NON EXCLU ----
  const jour = await page.evaluate(() => {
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
  if (!jour) throw new Error(NOM_TEST + " : aucun jour actif non-exclu trouve en KW" + WI);

  await bild(`r11-test24-A-jour-avant.jpeg`, page);

  // ---- 4) POSER LA LIGNE MATERIEL ----
  const ajoute = await page.evaluate((i) => {
    const bloc = document.querySelectorAll("#k2-detail .k2-day")[i];
    const btn = [...bloc.querySelectorAll("button")].find((b) => (b.textContent || "").includes("Material"));
    if (!btn) return false;
    btn.click(); return true;
  }, jour.index);
  constats.ligne_ajoutee = ajoute;
  if (!ajoute) throw new Error("bouton + Material introuvable dans le jour choisi");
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
  await bild(`r11-test24-B-materiel-pose.jpeg`, page);

  // ---- 5) LIRE LA BILANZ PENDANT LE SEMIS ----
  await klick("PLANUNG"); await klick("Wochenbilanz"); await stabil(page);
  await setWeek(page, WI); await stabil(page, { maxS: 15, minMs: 400 });
  constats.bilanz_pendant_semis = await section06(page);
  await bild(`r11-test24-C-bilanz-pendant-semis.jpeg`, page);

  // ---- 6) NETTOYER : retirer la ligne materiel ----
  await klick("PLANUNG"); await klick("Wochenplan"); await stabil(page);
  await setWeek(page, WI); await stabil(page, { maxS: 15, minMs: 400 });
  await chercherBaustelle(page, NOM_TEST);
  await stabil(page, { maxS: 10, minMs: 400 });
  const rouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click(); return true;
  }, NOM_TEST);
  if (!rouverte) throw new Error("impossible de rouvrir " + NOM_TEST + " pour le nettoyage");
  await stabil(page, { maxS: 10, minMs: 600 });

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
  constats.ligne_supprimee = supprime;
  await stabil(page, { maxS: 8, minMs: 500 });
  await bild(`r11-test24-D-apres-nettoyage.jpeg`, page);

  // ---- 7) RE-VERIFIER LA BILANZ, SOL RENDU ----
  await klick("PLANUNG"); await klick("Wochenbilanz"); await stabil(page);
  await setWeek(page, WI); await stabil(page, { maxS: 15, minMs: 400 });
  constats.bilanz_apres = await section06(page);
  constats.sol_identique = constats.bilanz_avant === constats.bilanz_apres;

  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
} catch (e) {
  constats.erreur = String((e && e.message) || e);
  constats.erreurs_console = fehler.slice();
  console.log(JSON.stringify(constats, null, 2));
  process.exitCode = 1;
} finally {
  await schliessen();
}
