// L5 P-V2-WENN-R3 · 21.12.2026 — les captures avant / après du lot (banc de la carte : carte-390.mjs --vues=vues-wenn-r3-1221.mjs
// --sortie=docs/plan-1217/compte3/captures-planspiel-v2-wenn-r3-1221). « avant » = la scène de la carte (clé AUS, absente) ;
// « après » = la même + planspiel:v2_wenn_r3_1221 AN, les 27 clés R3 allumées le 20.12 (ordre n°116) que lisent les écrans montés,
// les clés de lecture que la carte note AN en prod, et concept:v2_echte_daten_1217 (données réelles : dans la scène, rien n'est
// lu → « nicht gelesen » / « nicht gemessen »). concept:v2_fristen_fragil_1219 (liste « restent OFF ») n'est PAS simulée AN.
// DONNÉES INVENTÉES, aucune requête externe.
const ort = (id) => async (p) => {
  await p.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {});   // la couche des intérieurs arrive après la lecture des Stammdaten
  const ok = await p.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
  if (!ok) throw new Error(`lieu ${id} introuvable`);
  await p.waitForTimeout(2500);
};
// la personne connectée, comme l'hôte de l'app la pose à la connexion (lib/akteurKarte.js) : profil Geschäftsführung (chefin),
// celui de la carte ; sans elle, les portes de profil des écrans (Organisation, v2SichtbarFuerIch) restent fermées
const ich = async (p, drole = "chefin") => { await p.evaluate(async (d) => { const m = await import("/src/lib/akteurKarte.js"); m.akteurLeserSetzen(() => ({ name: "Person A", drole: d })); }, drole); };
// La Zwilling-Steuerung montée lit zwilling_regler_lesen (une requête vers le serveur, coupée dans la scène) : pour la CAPTURE
// seulement, cette lecture reçoit une réponse INVENTÉE et vide (aucun objectif, aucun verlauf), marquée ici ; rien d'autre n'est servi.
const reglerLesen = async (p) => { await p.route(/\/rpc\/zwilling_regler_lesen/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ziele: [], verlauf: [], fristen: [], matrix: [], darf_regeln: true, tag: "2026-12-21", _erfunden: true }) })); };
const zu = (sel, wahl = null, vor = null) => async (p) => {
  await ich(p); await reglerLesen(p);
  await ort("org.sim")(p);
  await p.waitForSelector("[data-planspiel-wenn-r3]", { timeout: 60000 });
  if (wahl) { await p.click(`[data-wahl="${wahl}"]`); await p.waitForTimeout(1500); }
  if (vor) { await p.click(vor); await p.waitForTimeout(1200); }
  await p.waitForSelector(sel, { timeout: 30000 });
  await p.evaluate((x) => document.querySelector(x).scrollIntoView({ block: "start" }), sel);
  await p.waitForTimeout(900);
};
const frage = (k) => async (p) => { await p.click(`[data-frage="${k}"]`); await p.waitForTimeout(1500); };
const R3 = ["concept:v2_ecran_krise_1217", "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_stadt_1217", "concept:v2_ecran_szenarien_1218", "concept:v2_ecran_modi_1218", "concept:v2_ecran_steuerung_1218",
  "concept:v2_ecran_choix_1219", "concept:v2_inverse_reel_1219", "concept:v2_inverse_1219", "concept:v2_entlastung_belegt_1219", "concept:v2_abwaegung_rang_1219",
  "concept:v2_krise_echt_1219", "concept:v2_krise_finition_1218", "concept:v2_krise_voll_1218", "concept:v2_zwilling_echt_1218", "concept:v2_zwilling_suite_1218",
  "concept:v2_kataloge_vergleich_1220", "concept:v2_vergleich_folgewoche_1220", "concept:v2_zwilling_reel_1219",
  // AN en prod hors des 27 (ordres n°93, n°116, n°118) : lues par les écrans montés
  "concept:v2_echte_daten_1217", "concept:v2_szenarien_echt_1219", "concept:v2_fristen_echt_1219", "concept:v2_profile15_ecran_1220"];
const AN = `an=planspiel:v2_wenn_r3_1221,zwilling:leitstand_voll_1213,concept:v2_ecran_selbst_1217,${R3.join(",")}`;
const AVANT = "p=chefin&alle=1", APRES = `p=chefin&alle=1&${AN}`;
const TXT = ".pli, .pl-innen, .pl-seite:not([hidden])";
const T = (id) => `[data-teil="${id}"]`;
// Montage du composant (szene/wenn-r3.html) : le CONTENU de chaque onglet monté par l'intérieur, lecture du Regler inventée et vide
// (la scène n'a pas de serveur ; dans le Planspiel ci-dessus, la Zwilling-Steuerung montée le dit : « Der Regler konnte nicht gelesen werden »).
const montage = (tab, sel) => async (p) => {
  const basis = new URL(p.url()).origin;
  await p.goto(`${basis}/scripts/planspiel-carte-1221/szene/wenn-r3.html?tab=${tab}&${AN}`, { timeout: 180000 });
  await p.waitForSelector('[data-anker="zwilling.regler"]', { timeout: 120000 });
  await p.waitForSelector(sel, { timeout: 60000 });
  await p.evaluate((x) => document.querySelector(x).scrollIntoView({ block: "start" }), sel);
  await p.waitForTimeout(1200);
};
export const VUES = [
  { id: "avant-probe", query: AVANT, titel: "AVANT · Planspiel › Karte › « Probe » (clé AUS : la fiche d'hier ; §1.2 §1.4 §2.4 §2.5 §8.1–§8.5 §10.3 §10.7 absents)", tun: ort("org.sim"), text: TXT },
  { id: "avant-wenn", query: AVANT, titel: "AVANT · Planspiel › Wenn? (les leviers, gris ; aucun écran R3)", tun: frage("wenn"), text: ".pl-seite:not([hidden]), .pl-panel, body" },
  { id: "apres-probe-regler", query: APRES, titel: "APRÈS · Planspiel › Probe › la Zwilling-Steuerung montée (scène sans serveur : « Der Regler konnte nicht gelesen werden »)", tun: zu('[data-regler-tab="szenarien"]'), text: T("szenarien") },
  { id: "apres-probe-oben", query: APRES, titel: "APRÈS · Planspiel › Karte › « Probe » › intérieur (haut : les trois entrées)", tun: zu("[data-planspiel-wenn-r3]"), text: TXT },
  { id: "apres-1-2-2-4-8-3-szenarien", query: APRES, titel: "APRÈS (montage du composant, lecture du Regler inventée et vide) · §1.2 §2.4 §8.3 · Szenarien (Zwilling-Steuerung montée, onglet Szenarien)", tun: montage("szenarien", '[data-anker="v2.szenarien"]'), text: '[data-anker="zwilling.regler"]' },
  { id: "apres-1-4-8-5-krise", query: APRES, titel: "APRÈS (montage du composant, lecture du Regler inventée et vide) · §1.4 §8.5 · Krise (même onglet, sous les Szenarien)", tun: montage("szenarien", '[data-anker^="v2.krise"]'), text: '[data-anker="zwilling.regler"]' },
  { id: "apres-8-4-fristen", query: APRES, titel: "APRÈS · §8.4 · Fristen und Fragilität : clé concept:v2_fristen_fragil_1219 « aus » (BLOQUÉ, liste « restent OFF »)", tun: zu(`${T("szenarien")} .pwr-schalter`), text: `${T("szenarien")} .pwr-schalter` },
  { id: "apres-1-2-2-4-vergleich", query: APRES, titel: "APRÈS (montage du composant, lecture du Regler inventée et vide) · §1.2 §2.4 · Vergleich (onglet Vergleich)", tun: montage("vergleich", '[data-anker="v2.vergleich"]'), text: '[data-anker="zwilling.regler"]' },
  { id: "apres-8-1-8-5-strategie", query: APRES, titel: "APRÈS (montage du composant, lecture du Regler inventée et vide) · §8.1 §8.5 §1.4 · Strategie 30 / 90 Tage (onglet Vergleich)", tun: montage("vergleich", '[data-anker="v2.strategie"], [data-anker="v2.inverse.echt"]'), text: '[data-anker="zwilling.regler"]' },
  { id: "apres-8-2-choix", query: APRES, titel: "APRÈS (montage du composant, lecture du Regler inventée et vide) · §8.2 · Gewissheit und Abwägung (onglet Vergleich)", tun: montage("vergleich", '[data-anker="v2.choix"]'), text: '[data-anker="zwilling.regler"]' },
  { id: "apres-2-5-kataloge", query: APRES, titel: "APRÈS (montage du composant, lecture du Regler inventée et vide) · §2.5 · Katalog und Selbstständigkeit (onglet Selbstständigkeit)", tun: montage("autonomie", '[data-anker="v2.selbst.katalog-vergleich"], [data-anker="v2.selbst"]'), text: '[data-anker="zwilling.regler"]' },
  { id: "apres-10-3-10-7-blockiert", query: APRES, titel: "APRÈS · §10.3 §10.7 · Digitaler Zwilling : BLOQUÉ (seul hôte inscrit : Tagesberichte Team › Cockpit), la cause est dite", tun: zu(T("modi")), text: T("modi") },
  { id: "apres-andere-profil", query: `p=teamleiter&alle=1&${AN}`, titel: "APRÈS · profil hors Leitung : la fiche d'hier", tun: ort("org.sim"), text: TXT },
];
