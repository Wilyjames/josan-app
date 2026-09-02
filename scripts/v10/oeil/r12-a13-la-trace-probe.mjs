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
//  ADAPTATION DU 03.09.2026 (tick oeil-78) : « en fin de script » ne
//  suffisait pas — le retrait (geste 2) etait sur le chemin heureux, donc
//  une casse au geste 1 ou a la lecture de la Historie laissait
//  P-R12-PROTOKOLL assigne pour les sondes suivantes. Le sol se rend
//  maintenant dans un finally, et l'echec de la restauration se DIT
//  (rapport.solSale). L'option de conducteur reste filtree sur les
//  prefixes ⏳/⛔ : verifie ce soir dans src (fahrerOptionLabel,
//  fuhrpark/logic.js l.696-700), les deux prefixes existent toujours.
//
//  Usage : node scripts/v10/oeil/r12-a13-la-trace-probe.mjs
//  (03.09.2026 — l'en-tete disait encore scripts/v10/tmp/ : la sonde a
//  demenage dans oeil/ ; un usage faux fait rejouer un chemin mort.)
// ============================================================
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";
import { ecran, klick, stabil, text, bild, fehler, schliessen } from "../fahrer.mjs";

// 03.09.2026 (tick ADAPTATION oeil-78) : `repo` valait process.cwd(), donc
// le rapport et les captures atterrissaient la ou l'on avait lance node —
// jamais dans le depot quand la sonde est jouee depuis ailleurs (c'est la
// meme famille de bevue que les chemins relatifs de profil Chrome, K-0997).
// La racine se deduit maintenant du fichier lui-meme.
const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const FZ = "P-R12-PROTOKOLL"; // libre depuis A2 (K-0160), reconfirme par A6 (sol rendu)

const rapport = { am: new Date().toISOString(), FZ };

// 03.09.2026 (tick ADAPTATION oeil-78) : `page` etait enferme dans le try,
// donc le finally ne pouvait PAS rendre le sol. Cette sonde ECRIT (elle
// assigne un vehicule) : si quoi que ce soit casse entre le geste 1 et le
// geste 2, P-R12-PROTOKOLL restait assigne et la sonde suivante s'arretait
// sur « sol sale ». Une sonde qui ecrit rend TOUJOURS le sol, dans un
// finally, jamais au fil heureux du script.
let page = null;
let assigne = false;

const libererCarte = async () => page.evaluate((kz) => {
  const cartes = [...document.querySelectorAll(".kf-item")];
  const c = cartes.find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
  if (!c) return { ok: false, motif: "carte introuvable" };
  const sel = c.querySelector("select.inp");
  if (!sel) return { ok: false, motif: "select 'Aktueller Fahrer (sofort)' introuvable" };
  if (sel.value === "") return { ok: true, dejaLibre: true };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, "");
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, dejaLibre: false };
}, FZ);

try {
  page = await ecran();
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
  // le drapeau se leve AVANT l'ecriture : si le dispatch part et que la
  // lecture suivante casse, le finally doit quand meme rendre le sol.
  assigne = true;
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
  // 03.09.2026 (tick ADAPTATION oeil-78) — LE SOL SE REND ICI, TOUJOURS.
  // L'echec de la restauration est lui-meme dit dans le rapport : une
  // sonde ne referme jamais un sol sale en silence.
  if (assigne && page) {
    try {
      const rendu = await libererCarte();
      await stabil(page);
      const reste = await page.evaluate((kz) => {
        const c = [...document.querySelectorAll(".kf-item")].find((x) => (x.querySelector(".kf-item-t")?.innerText || "").includes(kz));
        const sel = c && c.querySelector("select.inp");
        return sel ? sel.value : null;
      }, FZ);
      rapport.solRenduDansFinally = { ...rendu, valeurFinale: reste, libre: reste === "" };
      if (reste !== "") rapport.solSale = FZ + " est reste assigne (valeur=" + reste + ") — A NETTOYER A LA MAIN avant de rejouer.";
    } catch (e2) {
      rapport.solRenduDansFinally = { ok: false, motif: String((e2 && e2.message) || e2) };
      rapport.solSale = FZ + " : la restauration elle-meme a echoue — A NETTOYER A LA MAIN.";
    }
  }
  await schliessen();
}

console.log(JSON.stringify(rapport, null, 1));
writeFileSync(join(repo, "docs", "AUTOPILOT", "V10", "R12-A13-LA-TRACE-PROBE.json"), JSON.stringify(rapport, null, 1), "utf8");
