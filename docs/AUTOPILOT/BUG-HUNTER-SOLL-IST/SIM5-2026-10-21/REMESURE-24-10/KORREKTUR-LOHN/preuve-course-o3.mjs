// ============================================================
//  SIM5 · KORREKTUR-LOHN · ④ LA PREUVE DE LA PISTE O3 (24.10.2026)
//  « DEUX SAISIES RAPPROCHÉES, ET LA SECONDE EFFACE LA PREMIÈRE EN SILENCE »
//
//  Ordre de le propriétaire, 24.10 : « prouve la piste O3, les deux saisies
//  rapprochées ». À l'écran, sur LE CHAMP MÊME où S2 a vu le demi-correctif
//  (catalogue FUNKTIONSZUSATZ, colonnes « 100 SI » et « 150 SA »), sous
//  `p-rolle-lohn`, sans SQL et sans toucher au code.
//
//  LE MÉCANISME MIS EN ACCUSATION, en trois lignes de source :
//   · `setZusatz` (src/legacy/App.jsx:14047) construit son écriture sur le
//     `sd` DU DERNIER RENDU : `const Z={...(sd.funktionsZusaetze||{})}` ;
//   · `setStammdaten` (src/legacy/App.jsx:2445-2448) dépose un INSTANTANÉ
//     ENTIER par `stammdatenFolge.plane(geordnet)` ;
//   · `letzteSchreibfolge#plane` (src/lib/letzteSchreibfolge.js:55-57) fait
//     `wartend = wert` : ce qui attendait est REMPLACÉ, pas fusionné.
//  Deux `onChange` qui s'exécutent avant que React n'ait recommité le rendu
//  partagent donc le même `sd`, et le second instantané ne porte pas la
//  première saisie. Il part quand même, et il gagne.
//
//  CE QUE CE SCRIPT A APPRIS DE SA PREMIÈRE PASSE, ET QUI EST CORRIGÉ ICI.
//  Deux fautes de MON instrument, pas de l'app, trouvées en relisant ma
//  propre sortie — je les écris parce qu'elles disent comment lire l'ancien
//  fichier :
//   (1) L'ESSAI A rejouait les valeurs que l'ESSAI B venait de poser : saisir
//       7 dans une case qui porte DÉJÀ 7 ne change rien, donc ne prouve rien.
//       Un essai « sans perte » sur une valeur inchangée est un essai VIDE.
//       Chaque rung part maintenant d'un état lu et pose un COUPLE INÉDIT.
//   (2) L'observatoire des écritures n'a rien attrapé (`ecritures: []`) alors
//       que les saisies ont bien tenu : `postData()` ne suffisait pas. On
//       journalise désormais TOUTE requête porteuse d'un corps (avec le repli
//       `postDataBuffer()`), et on dit dans le fichier si le corps de paie a
//       été vu ou non — un observatoire muet qui se croit vide est exactement
//       le « blanc qui se lit plus tard comme un vert » des consignes §0.
//
//  ET LE FAIT QUI COMMANDE LA LECTURE : le staging a BASCULÉ pendant ma passe.
//  La contre-épreuve, le geste et la re-mesure du matin ont été joués sur
//  `index-Cj1OXjO1.js` (le build de S2) ; cette preuve-ci est jouée sur le
//  build servi MAINTENANT, lu sur la page et écrit dans le résultat. Si ce
//  n'est plus le même, le verdict ne vaut que pour CE code — et c'est dit en
//  tête du fichier, jamais supposé.
//
//  L'ESSAI N'EST PAS UN OUI/NON, C'EST UNE ÉCHELLE. On mesure le SEUIL : même
//  tâche JS (rendu partagé garanti), puis 0 ms, 60 ms, 250 ms, 1000 ms entre
//  les deux saisies. Ce qu'O3 a besoin de savoir n'est pas « ça perd », c'est
//  « ça perd en dessous de tant de millisecondes » — c'est ce qui dit si un
//  humain l'atteint en tabulant d'une cellule à l'autre.
//
//  REMISE EN ÉTAT, OBLIGATOIRE ET VÉRIFIÉE : les essais écrivent exprès des
//  valeurs fausses, choisies distinctes du SOLL et les unes des autres pour
//  que l'attribution soit sans ambiguïté. À la fin, les deux colonnes sont
//  remises au SOLL (1 et 2) par la méthode qui TIENT — un champ par
//  chargement de page, rechargement entre chaque — puis les cinq sujets du
//  jeu sont re-mesurés. Si la remise en état échoue, ce script le DIT en tête
//  de son résultat au lieu de s'en aller.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { lireLoehne, juger, attendreLoehne, SOLL } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";
const COL_A = { fonction: "100 SI", code: "100", soll: 1 };
const COL_B = { fonction: "150 SA", code: "150", soll: 2 };

/** L'échelle des essais. `tache: "meme"` = les deux événements `input`
 *  dispatchés dans LA MÊME tâche JS (rendu partagé garanti) ; sinon deux
 *  tâches séparées par `ecart_ms`. Chaque rung a son couple de valeurs, tous
 *  distincts entre eux et du SOLL (1 / 2) : une valeur relue identifie donc
 *  SANS AMBIGUÏTÉ le rung qui l'a écrite. */
const ECHELLE = [
  { id: "R0-MEME-TACHE", tache: "meme", ecart_ms: 0, a: 4, b: 11, intitule: "les deux `input` dans la MÊME tâche JS — le rendu partagé est garanti, le mécanisme est isolé" },
  { id: "R1-0MS", tache: "deux", ecart_ms: 0, a: 5, b: 12, intitule: "deux tâches JS enchaînées sans attente (setTimeout 0) — un collage, ou une tabulation très rapide" },
  { id: "R2-60MS", tache: "deux", ecart_ms: 60, a: 6, b: 13, intitule: "60 ms entre les deux saisies — une dactylographie rapide" },
  { id: "R3-250MS", tache: "deux", ecart_ms: 250, a: 7, b: 14, intitule: "250 ms — un geste humain ordinaire d'une cellule à l'autre" },
  { id: "R4-1000MS", tache: "deux", ecart_ms: 1000, a: 8, b: 16, intitule: "1000 ms — le témoin haut : React a tout le temps de recommitter" },
];

/** Du corps d'une requête on ne retire QUE `funktionsZusaetze`. Le reste de
 *  l'instantané (mitarbeiter, loehne des 126) n'entre dans aucun fichier de
 *  preuve. Le blob peut arriver imbriqué, ou en JSON ré-encodé dans un champ
 *  texte : on cherche les deux. */
function zusaetzeDuCorps(texte) {
  if (!texte || !texte.includes("funktionsZusaetze")) return null;
  const vus = new Set();
  const chercher = (n, prof) => {
    if (prof > 10 || n == null) return null;
    if (typeof n === "string") {
      if (!n.includes("funktionsZusaetze")) return null;
      try { return chercher(JSON.parse(n), prof + 1); } catch { return null; }
    }
    if (typeof n !== "object" || vus.has(n)) return null;
    vus.add(n);
    if (!Array.isArray(n) && n.funktionsZusaetze && typeof n.funktionsZusaetze === "object") return n.funktionsZusaetze;
    for (const v of Array.isArray(n) ? n : Object.values(n)) { const t = chercher(v, prof + 1); if (t) return t; }
    return null;
  };
  try { return chercher(JSON.parse(texte), 0) || { illisible: "corps porteur du mot, mais `funktionsZusaetze` introuvable à la lecture" }; }
  catch { return { illisible: "corps non-JSON porteur du mot" }; }
}

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
let observe = { ecritures_de_paie: [], corps_vus: 0, corps_sans_donnees: 0 };
let t0Essai = 0;

try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => journalPage.requetes_echouees.push({ methode: r.method(), url: r.url().split("?")[0], echec: (r.failure() || {}).errorText }));
  page.on("request", (r) => {
    if (!["POST", "PATCH", "PUT"].includes(r.method())) return;
    let corps = null;
    try { corps = r.postData(); } catch { corps = null; }
    if (corps == null) { try { const b = r.postDataBuffer(); if (b) corps = b.toString("utf8"); } catch { /* corps non exposé */ } }
    if (corps == null) { observe.corps_sans_donnees++; return; }
    observe.corps_vus++;
    const z = zusaetzeDuCorps(corps);
    if (!z) return;
    observe.ecritures_de_paie.push({
      n: observe.ecritures_de_paie.length + 1, a_ms: t0Essai ? Date.now() - t0Essai : null,
      methode: r.method(), chemin: new URL(r.url()).pathname, taille_corps: corps.length,
      funktionsZusaetze_dans_le_corps: z,
    });
  });

  /** Arriver sur un /loehne frais et viser les deux inputs du catalogue. */
  async function poserEcran() {
    const arr = await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
    const pose = await attendreLoehne(page);
    const verrou = await page.evaluate(() => { const d = document.querySelector('[data-anker="loehne-nur-lesen"]'); return d ? d.textContent.trim() : null; });
    const build = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });
    const reperes = await page.evaluate(({ a, b }) => {
      document.querySelectorAll("[data-course]").forEach((e) => e.removeAttribute("data-course"));
      const t = document.querySelector("table.tbl.loehne");
      if (!t) return { ok: false, grund: "table du catalogue introuvable" };
      const h = [...t.querySelectorAll("thead th")].map((th) => th.getAttribute("title") || th.textContent.trim());
      const inp = [...t.querySelectorAll("tbody tr:first-child input.inp.cell.lohn")];
      const ia = h.indexOf(a), ib = h.indexOf(b);
      if (ia < 0 || ib < 0) return { ok: false, grund: `colonnes « ${a} » / « ${b} » absentes` };
      if (!inp[ia] || !inp[ib]) return { ok: false, grund: "inputs du catalogue introuvables" };
      if (inp[ia].disabled || inp[ib].disabled) return { ok: false, grund: "inputs DÉSACTIVÉS (droit d'écriture absent)" };
      inp[ia].setAttribute("data-course", "A"); inp[ib].setAttribute("data-course", "B");
      return { ok: true, colonne_A: h[ia], colonne_B: h[ib], valeur_A: inp[ia].value, valeur_B: inp[ib].value };
    }, { a: COL_A.fonction, b: COL_B.fonction });
    return { arrivee: arr, ecran_pose: pose.pose, build_servi: build, verrou_lecture_seule: verrou, reperes };
  }

  /** Relire les deux colonnes APRÈS rechargement — le seul juge. */
  async function relire() {
    const arr = await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
    const pose = await attendreLoehne(page);
    const lu = await page.evaluate(({ a, b }) => {
      const t = document.querySelector("table.tbl.loehne");
      const h = [...t.querySelectorAll("thead th")].map((th) => th.getAttribute("title") || th.textContent.trim());
      const inp = [...t.querySelectorAll("tbody tr:first-child input.inp.cell.lohn")];
      return { A: (inp[h.indexOf(a)] || {}).value ?? null, B: (inp[h.indexOf(b)] || {}).value ?? null };
    }, { a: COL_A.fonction, b: COL_B.fonction });
    return { arrivee: arr, ecran_pose: pose.pose, ...lu };
  }

  const essais = [];
  let buildPendant = null;

  for (const rung of ECHELLE) {
    const avant = await poserEcran();
    buildPendant = avant.build_servi;
    if (!avant.reperes.ok || !avant.ecran_pose || avant.verrou_lecture_seule) {
      essais.push({ ...rung, ok: false, grund: avant.verrou_lecture_seule || avant.reperes.grund || "écran /loehne non posé", build_servi: avant.build_servi });
      continue;
    }
    // GARDE DE VALIDITÉ DU RUNG : un essai qui réécrit la valeur déjà en place
    // ne prouve rien (c'est la faute (1) de la première passe). On refuse de
    // le compter plutôt que de le lire comme « aucune perte ».
    const dejaA = String(avant.reperes.valeur_A) === String(rung.a);
    const dejaB = String(avant.reperes.valeur_B) === String(rung.b);
    if (dejaA || dejaB) {
      essais.push({ ...rung, ok: false, valide: false, build_servi: avant.build_servi,
        grund: `essai VIDE refusé : la colonne ${dejaA ? "A" : "B"} porte déjà la valeur à saisir (${dejaA ? avant.reperes.valeur_A : avant.reperes.valeur_B})` });
      continue;
    }

    observe = { ecritures_de_paie: [], corps_vus: 0, corps_sans_donnees: 0 };
    t0Essai = Date.now();
    let dispatch = null;
    if (rung.tache === "meme") {
      // Les deux événements dans LA MÊME tâche JS : React 18 les regroupe en
      // un rendu, donc les deux `onChange` voient le MÊME `sd` de closure. Le
      // setter natif de `value` est la seule façon de faire voir une saisie à
      // un `<input>` contrôlé.
      dispatch = await page.evaluate(({ va, vb }) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        const poser = (sel, v) => { const e = document.querySelector(sel); if (!e) return false;
          set.call(e, String(v)); e.dispatchEvent(new Event("input", { bubbles: true })); return true; };
        const t = performance.now();
        const a = poser('[data-course="A"]', va), b = poser('[data-course="B"]', vb);
        return { mode: "même tâche JS", a, b, ecart_reel_ms: performance.now() - t };
      }, { va: rung.a, vb: rung.b });
    } else {
      // Deux tâches JS distinctes, séparées par l'écart demandé — mesuré dans
      // la page, pas déduit du temps d'un aller-retour CDP (c'est la faute de
      // l'ESSAI B de la première passe : `fill` dos à dos coûtait 1,2 s).
      dispatch = await page.evaluate(({ va, vb, gap }) => new Promise((resolve) => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        const poser = (sel, v) => { const e = document.querySelector(sel); if (!e) return false;
          set.call(e, String(v)); e.dispatchEvent(new Event("input", { bubbles: true })); return true; };
        const t = performance.now();
        const a = poser('[data-course="A"]', va);
        setTimeout(() => {
          const t2 = performance.now();
          const b = poser('[data-course="B"]', vb);
          resolve({ mode: `deux tâches, écart demandé ${gap} ms`, a, b, ecart_reel_ms: t2 - t });
        }, gap);
      }), { va: rung.a, vb: rung.b, gap: rung.ecart_ms });
    }
    await page.evaluate(() => { const e = document.querySelector('[data-course="B"]'); if (e) e.blur(); });
    await page.waitForTimeout(14000);
    const toasts = await page.evaluate(() => [...document.querySelectorAll(".toast, [class*='toast']")].map((t) => t.textContent.trim()).filter(Boolean));
    const ecrits = observe;
    const relu = await relire();
    const aOk = String(relu.A) === String(rung.a), bOk = String(relu.B) === String(rung.b);
    const perdue = !aOk && bOk ? "A" : aOk && !bOk ? "B" : !aOk && !bOk ? "A+B" : null;
    essais.push({
      ...rung, ok: true, valide: true, build_servi: avant.build_servi,
      ecart_reel_ms: dispatch.ecart_reel_ms, dispatch,
      avant: { colonne_A: avant.reperes.colonne_A, valeur_A: avant.reperes.valeur_A, colonne_B: avant.reperes.colonne_B, valeur_B: avant.reperes.valeur_B },
      saisi: { A: String(rung.a), B: String(rung.b) },
      ecritures_observees: ecrits.ecritures_de_paie,
      observatoire: { corps_de_requete_vus: ecrits.corps_vus, corps_non_exposes: ecrits.corps_sans_donnees, ecritures_de_paie_vues: ecrits.ecritures_de_paie.length },
      toasts, relu_apres_rechargement: { A: relu.A, B: relu.B }, saisie_perdue: perdue,
      verdict: perdue
        ? `PERTE — la saisie ${perdue} a disparu sans erreur, sans toast, sans refus`
        : "AUCUNE PERTE — les deux saisies ont tenu",
    });
  }

  // ---------- REMISE EN ÉTAT, puis re-mesure des cinq sujets ----------
  const remise = [];
  for (const champ of [COL_A, COL_B]) {
    let fait = false;
    for (let n = 1; n <= 3 && !fait; n++) {
      const ec = await poserEcran();
      if (!ec.reperes.ok) { remise.push({ colonne: champ.fonction, essai: n, ok: false, grund: ec.reperes.grund }); continue; }
      const sel = champ === COL_A ? '[data-course="A"]' : '[data-course="B"]';
      const deja = String(champ === COL_A ? ec.reperes.valeur_A : ec.reperes.valeur_B) === String(champ.soll);
      if (deja) { remise.push({ colonne: champ.fonction, essai: n, ok: true, deja_au_soll: true, relu_apres_rechargement: String(champ.soll) }); fait = true; continue; }
      await page.fill(sel, String(champ.soll));
      await page.evaluate((s) => { const e = document.querySelector(s); if (e) e.blur(); }, sel);
      await page.waitForTimeout(10000);
      const relu = await relire();
      const val = champ === COL_A ? relu.A : relu.B;
      fait = String(val) === String(champ.soll);
      remise.push({ colonne: champ.fonction, essai: n, remis_a: String(champ.soll), relu_apres_rechargement: val, ok: fait });
    }
  }
  const remiseOk = [COL_A, COL_B].every((c) => remise.some((r) => r.colonne === c.fonction && r.ok));

  await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
  await attendreLoehne(page);
  const bt = page.locator("button.btn-ghost.sm", { hasText: "Zusätze" }).first();
  if (await bt.count()) { await bt.click(); await page.waitForTimeout(1500); }
  const luFinal = await lireLoehne(page, { etiquette: "re-mesure après la preuve de la course et la remise en état" });
  const verdictFinal = juger(luFinal);
  const tousPass = Object.values(verdictFinal.sujets).every((s) => s.verdict === "PASS")
    && Object.values(verdictFinal.catalogue).every((c) => c.verdict === "PASS");

  const valides = essais.filter((e) => e.valide);
  const avecPerte = valides.filter((e) => e.saisie_perdue);
  const seuil = avecPerte.length
    ? `perte observée jusqu'à ${Math.max(...avecPerte.map((e) => Math.round(e.ecart_reel_ms)))} ms d'écart réel ; tenue au-delà`
    : "aucune perte à aucun rung de l'échelle";

  const resultat = {
    schema: "sim5-korrektur-lohn-preuve-course-o3-v2", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ordre: "le propriétaire, 24.10 : « prouve la piste O3, les deux saisies rapprochées »",
    build_servi_pendant_cette_preuve: buildPendant,
    avertissement_bascule: `le staging a basculé pendant ma passe : contre-épreuve / geste / re-mesure du matin sur « index-Cj1OXjO1.js », cette preuve sur « ${buildPendant} ». Le verdict ci-dessous ne vaut que pour ce dernier code.`,
    etat_de_la_donnee_a_la_fin: remiseOk && tousPass
      ? "RENDUE AU SOLL — catalogue 100 SI = 1, 150 SA = 2, les 5 sujets PASS"
      : "⚠ NON RENDUE AU SOLL — voir remise_en_etat et verdict_final, à traiter AVANT toute autre mesure Lohn",
    mecanisme_mis_en_accusation: {
      "src/legacy/App.jsx:14047": "setZusatz construit Z depuis le `sd` du dernier rendu",
      "src/legacy/App.jsx:2445-2448": "setStammdaten dépose un instantané ENTIER via stammdatenFolge.plane",
      "src/lib/letzteSchreibfolge.js:55-57": "plane fait `wartend = wert` — ce qui attendait est REMPLACÉ, pas fusionné",
    },
    echelle: ECHELLE.map((r) => ({ id: r.id, ecart_ms: r.ecart_ms, tache: r.tache })),
    essais, seuil_observe: seuil,
    rungs_valides: valides.length, rungs_refuses_comme_vides: essais.length - valides.length,
    remise_en_etat: remise, remise_ok: remiseOk,
    verdict_final: verdictFinal, verdict_final_global: tousPass ? "PASS" : "FAILED",
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/04-preuve-course-o3.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/04-preuve-course-o3.json`);
  console.log(JSON.stringify({
    build_servi: buildPendant,
    essais: essais.map((e) => ({
      id: e.id, tache: e.tache, ecart_demande_ms: e.ecart_ms, ecart_reel_ms: e.ecart_reel_ms && Math.round(e.ecart_reel_ms),
      valide: e.valide, grund: e.grund || null,
      avant: e.avant && `A=${e.avant.valeur_A} B=${e.avant.valeur_B}`, saisi: e.saisi && `A=${e.saisi.A} B=${e.saisi.B}`,
      relu: e.relu_apres_rechargement && `A=${e.relu_apres_rechargement.A} B=${e.relu_apres_rechargement.B}`,
      perdue: e.saisie_perdue, obs: e.observatoire,
      ecritures: (e.ecritures_observees || []).map((w) => ({ n: w.n, a_ms: w.a_ms, m: w.methode, chemin: w.chemin, "100": w.funktionsZusaetze_dans_le_corps["100"], "150": w.funktionsZusaetze_dans_le_corps["150"] })),
      toasts: e.toasts,
    })),
    seuil_observe: seuil, remise_ok: remiseOk,
    catalogue_final: verdictFinal.catalogue,
    sujets_final: Object.fromEntries(Object.entries(verdictFinal.sujets).map(([n, s]) => [n, s.verdict])),
    etat_final: resultat.etat_de_la_donnee_a_la_fin,
  }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
