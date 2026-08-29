// ============================================================
//  V10 · R12 · A3 — LE CYCLE DE VIE : « en panne » cote flotte.
//
//  Lecture de code prealable (logic.js) : FAHRZEUG_STATUS porte quatre
//  etats (verfuegbar/unterwegs/werkstatt/stillgelegt, l.19), le select
//  du formulaire Fahrzeugliste (FuhrparkBereich.jsx l.206-210) les
//  ecrit tous. fahrzeugNutzungssperre (logic.js l.53-58) — la SEULE
//  fonction qui bloque une Zuordnung au niveau du vehicule — ne lit
//  QUE le TUEV (tuevInfo), jamais f.status. ZuordnungKarte (l.399-401,
//  486) n'affiche la bande ⛔ que si `sperre` est non-nul : un vehicule
//  "werkstatt" n'a donc AUCUNE bande, AUCUN chip, AUCUN avertissement
//  a l'endroit meme ou on l'assigne (la carte affiche bien "Werkstatt"
//  sur la Fahrzeugliste — ecran different — mais pas ici).
//
//  Ce script MESURE si c'est bien ce que l'ecran rend : creer un
//  vehicule test, le marquer "Werkstatt" (Fahrzeugliste), verifier le
//  chip "Werkstatt" affiche, puis aller a Auto <-> Mitarbeiter et
//  tenter d'assigner un Mitarbeiter a permis VALABLE (Wortlaut 170,
//  qui lui, PAR CONTRE, doit refuser un permis absent/perime) — et
//  constater si la Zuordnung reussit sans aucun avertissement.
//  Sol rendu : le vehicule reste, LIBRE (freigeben) en fin de script,
//  fixture persistante P-R12-WERKSTATT comme les autres P-R12-*.
//
//  Usage : node scripts/v10/tmp/r12-a3-werkstatt-zuordnung-probe.mjs
//  (copie temporaire — le fichier vit committe sous scripts/v10/oeil/)
// ============================================================
import { join } from "node:path";
import { writeFileSync } from "node:fs";
import { ecran, klick, stabil, bild, fehler, schliessen } from "../fahrer.mjs";

const repo = join(process.cwd());
const KZ = "P-R12-WERKSTATT";
const rapport = { am: new Date().toISOString(), KZ };

try {
  const page = await ecran();
  await klick("Fahrzeugliste");

  // ---------- Vehicule deja present ? (rejouabilite) ----------
  const trouverCarte = async () => page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    return c ? { trouve: true, texte: c.innerText } : { trouve: false };
  }, KZ);

  let avant = await trouverCarte();
  rapport.dejaPresentAuDebut = avant.trouve;

  if (!avant.trouve) {
    // ---------- GESTE 1 : CREER LE VEHICULE, STATUT WERKSTATT ----------
    await klick("＋ Fahrzeug hinzufügen") || await klick("Fahrzeug hinzufügen");
    await stabil(page);
    await page.evaluate((kz) => {
      const form = [...document.querySelectorAll(".kf-item.blau")].find((f) => /Fahrzeug/.test(f.innerText));
      const kzInput = form.querySelector("input.inp");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(kzInput, kz);
      kzInput.dispatchEvent(new Event("input", { bubbles: true }));
    }, KZ);
    // TUEV loin dans le futur (2 ans) — pour ne PAS confondre avec le
    // verrou TUEV deja connu (n331) : ce script isole le seul volet
    // "statut" du vehicule.
    const dans2ans = new Date(); dans2ans.setFullYear(dans2ans.getFullYear() + 2);
    const tuevIso = dans2ans.toISOString().slice(0, 10);
    await page.evaluate((iso) => {
      const inputs = [...document.querySelectorAll(".kf-item.blau input.inp[type=date]")];
      const tuevInput = inputs[0];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(tuevInput, iso);
      tuevInput.dispatchEvent(new Event("input", { bubbles: true }));
    }, tuevIso);
    rapport.tuevPose = tuevIso;
    // Statut -> werkstatt
    await page.evaluate(() => {
      const sel = [...document.querySelectorAll(".kf-item.blau select.inp")]
        .find((s) => [...s.options].some((o) => o.value === "werkstatt"));
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "werkstatt");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
    // klick("Speichern") generique attrape le MAUVAIS bouton (le
    // "Speichern" du panneau Verbrauch-Einstellungen, plus haut dans le
    // DOM, texte de meme longueur) -- on cible le bouton DANS le
    // formulaire du vehicule.
    await page.evaluate(() => {
      const form = [...document.querySelectorAll(".kf-item.blau")].find((f) => /Fahrzeug/.test(f.innerText));
      const btn = [...form.querySelectorAll("button.btn-prim")].find((b) => /Speichern/.test(b.innerText));
      btn.click();
    });
    await stabil(page);
    rapport.toastCreation = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent));
    avant = await trouverCarte();
  }

  if (!avant.trouve) throw new Error(KZ + " introuvable apres creation -- tick arrete");
  rapport.chipWerkstattSurFahrzeugliste = /Werkstatt/.test(avant.texte);
  await bild(join(repo, "r12-a3-A-fahrzeugliste-werkstatt.jpeg"), page);

  // ---------- GESTE 2 : AUTO <-> MITARBEITER, LIRE LA CARTE ----------
  await klick("Auto ↔ Mitarbeiter");
  const carteZuordnung = async () => page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!c) return { trouve: false };
    const sel = c.querySelector("select.inp");
    return {
      trouve: true,
      valeur: sel ? sel.value : null,
      options: sel ? [...sel.options].map((o) => ({ value: o.value, label: o.text })) : [],
      sperreAffichee: /⛔/.test(c.innerText),
      texte: c.innerText,
    };
  }, KZ);

  const zAvant = await carteZuordnung();
  if (!zAvant.trouve) throw new Error(KZ + " introuvable sur Auto <-> Mitarbeiter");
  rapport.avantZuordnung = { valeur: zAvant.valeur, sperreAffichee: zAvant.sperreAffichee };
  if (zAvant.valeur) throw new Error(KZ + " deja assigne (valeur=" + zAvant.valeur + ") -- sol non conforme, tick arrete sans toucher");
  await bild(join(repo, "r12-a3-B-avant-zuordnung.jpeg"), page);

  const valide = zAvant.options.find((o) => o.value && !/^[⏳⛔]/.test(o.label));
  if (!valide) throw new Error("aucun Mitarbeiter a permis valable trouve dans les options");
  rapport.candidat = valide.label;

  // ---------- GESTE 3 : ASSIGNER (le vehicule est "en panne / Werkstatt") ----------
  await page.evaluate((kz, valeur) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = c.querySelector("select.inp");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, valeur);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, KZ, valide.value);
  await stabil(page);
  rapport.toastApresZuordnung = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent));
  await bild(join(repo, "r12-a3-C-apres-zuordnung.jpeg"), page);

  const zApres = await carteZuordnung();
  rapport.apresZuordnung = { valeur: zApres.valeur, sperreAffichee: zApres.sperreAffichee, texte: zApres.texte };

  rapport.zuordnungReussie = zApres.valeur === valide.value;
  rapport.aucunAvertissementAuMomentDAssigner = !zAvant.sperreAffichee && !zApres.sperreAffichee
    && !(rapport.toastApresZuordnung || []).some((t) => /⛔|werkstatt|Werkstatt/.test(t));

  // ---------- NETTOYAGE : LIBERER LE VEHICULE (sol rendu) ----------
  await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = c.querySelector("select.inp");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "");
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, KZ);
  await stabil(page);
  const zSol = await carteZuordnung();
  rapport.solRendu = zSol.valeur === "";

  rapport.verdict = rapport.zuordnungReussie && rapport.aucunAvertissementAuMomentDAssigner
    ? "DEFAUT CONFIRME : Zuordnung sur vehicule Werkstatt acceptee SANS aucun avertissement."
    : "PAS DE DEFAUT (voir details) — soit la Zuordnung a ete refusee, soit un avertissement a ete affiche.";
} catch (e) {
  rapport.fehlerCatch = String((e && e.message) || e);
  rapport.verdict = "ERREUR : " + rapport.fehlerCatch;
} finally {
  rapport.fehlerConsole = fehler.slice();
  await schliessen();
}

console.log(JSON.stringify(rapport, null, 1));
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R12-A3-WERKSTATT-ZUORDNUNG-PROBE.json"), JSON.stringify(rapport, null, 1), "utf8");
