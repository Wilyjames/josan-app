// ============================================================
//  V10 · R12 · A13 — LA TRACE : "qui a assigne, qui a repris".
//
//  Lecture de code prealable (logic.js zuordnungenAktualisiert,
//  repository.js zuordnen, herkunft.js) : herkunftFelder(akteur, jetzt)
//  = { zugeordnetVon, zugeordnetAm } n'est ecrit QUE sur la NOUVELLE
//  entree poussee quand un Mitarbeiter est NOMME (mitarbeiterId truthy).
//  Quand on RETIRE (freigeben, mitarbeiterId vide), zuordnungenAktualisiert
//  se contente de poser bis=jetzt sur l'entree deja ouverte, SANS
//  ajouter aucun champ d'auteur du retrait — la carte affiche donc pour
//  toujours "qui a ASSIGNE", jamais "qui a REPRIS".
//
//  Ce script MESURE si c'est bien ce que l'ecran rend : assigner un
//  vehicule test, lire la Historie (l'auteur doit apparaitre), retirer
//  (freigeben), relire la Historie (l'entree close doit-elle nommer qui
//  l'a close ?). Sol rendu : le vehicule revient LIBRE en fin de script.
//
//  Usage : node scripts/v10/tmp/r12-a13-la-trace-probe.mjs
// ============================================================
import { join } from "node:path";
import { ecran, klick, stabil, text, bild, fehler, schliessen } from "../fahrer.mjs";

const repo = join(process.cwd());
const FZ = "P-R12-PROTOKOLL"; // libre depuis A2 (K-0160), reconfirme par A6 (sol rendu)

const rapport = { am: new Date().toISOString(), FZ };

try {
  const page = await ecran();
  await klick("Auto ↔ Mitarbeiter");

  const carte = async () => page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    if (!c) return { trouve: false };
    const sel = c.querySelector("select.inp");
    return {
      trouve: true,
      valeur: sel ? sel.value : null,
      options: sel ? [...sel.options].map((o) => ({ value: o.value, label: o.text })) : [],
      texte: c.innerText,
    };
  }, FZ);

  const avant = await carte();
  rapport.preRequisLibre = avant.trouve && avant.valeur === "";
  if (!avant.trouve) throw new Error(FZ + " introuvable sur la carte Auto <-> Mitarbeiter");
  if (avant.valeur !== "") throw new Error(FZ + " n'est pas libre (valeur=" + avant.valeur + ") -- sol non conforme, tick arrete sans toucher");

  const valide = avant.options.find((o) => o.value && !/^[⏳⛔]/.test(o.label));
  if (!valide) throw new Error("aucun Mitarbeiter a permis valable trouve dans les options");
  rapport.candidat = valide.label;

  // ---------- GESTE 1 : ASSIGNER ----------
  await page.evaluate((kz, valeur) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = c.querySelector("select.inp");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, valeur);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, FZ, valide.value);
  await stabil(page);

  const toastsApresAssign = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent));
  rapport.toastAssigner = toastsApresAssign;

  // Ouvrir la Historie
  await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const btn = c && [...c.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Historie"));
    if (btn) btn.click();
  }, FZ);
  await stabil(page);
  await bild(join(repo, "r12-a13-A-historie-apres-assignation.jpeg"), page);
  const apresAssign = await carte();
  rapport.historieApresAssignation = apresAssign.texte;

  // ---------- GESTE 2 : RETIRER (freigeben) ----------
  await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const sel = c.querySelector("select.inp");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "");
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, FZ);
  await stabil(page);
  const toastsApresRetrait = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent));
  rapport.toastRetrait = toastsApresRetrait;

  await bild(join(repo, "r12-a13-B-apres-retrait.jpeg"), page);

  // Rouvrir la Historie apres retrait (la fermeture par le re-render a pu la refermer)
  await page.evaluate((kz) => {
    const cartes = [...document.querySelectorAll(".kf-item")];
    const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
    const btn = c && [...c.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Historie"));
    if (btn && !c.querySelector(".fp-hist")) btn.click();
  }, FZ);
  await stabil(page);
  await bild(join(repo, "r12-a13-C-historie-apres-retrait.jpeg"), page);
  const apresRetrait = await carte();
  rapport.historieApresRetrait = apresRetrait.texte;

  // ---------- VERDICT ----------
  rapport.assigneurTraceApresAssignation = apresAssign.texte.includes(rapport.candidat) ; // presence du nom au moins
  // Le texte de la carte, entierement RENDU par React : y trouve-t-on UN
  // signe (mot, libelle) associe au RETRAIT (qui l'a fait, quand) au dela
  // de la simple periode "von ... bis ..." deja presente pour l'assignation ?
  rapport.texteBrutHistorieApresRetrait = apresRetrait.texte;

  rapport.fehlerConsole = fehler.slice();
  rapport.solRendu = apresRetrait.valeur === "" || (await carte()).valeur === "";
  rapport.verdict = rapport.solRendu ? "MESURE (voir historieApresRetrait) -- sol rendu, " + FZ + " libre." : "ROUGE SUR LE SOL";
} catch (e) {
  rapport.fehlerCatch = String((e && e.message) || e);
  rapport.verdict = "ERREUR : " + rapport.fehlerCatch;
} finally {
  await schliessen();
}

console.log(JSON.stringify(rapport, null, 1));
import { writeFileSync } from "node:fs";
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R12-A13-LA-TRACE-PROBE.json"), JSON.stringify(rapport, null, 1), "utf8");
