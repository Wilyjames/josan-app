// L6 P-V2-GEDAECHTNIS-ORT — les vues capturées. AVANT = la scène de la carte (clé du lot absente) ; APRÈS = clé du lot AN.
// Clés des écrans montés simulées AN (Ergebnis : AN en prod, ordre n°130 ; Zwilling-Steuerung, son hôte ; Nutzen : état en prod non lu) ; données réelles V2 AN.
const K = "planspiel:v2_gedaechtnis_ort_1221";
const ECRANS = "concept:v2_ecran_steuerung_1218,concept:v2_zwilling_suite_1218,concept:v2_ergebnis_1218,concept:v2_ecran_nutzen_1219,concept:v2_messen_1219,concept:v2_echte_daten_1217";
const VOR = `p=chefin&alle=1&an=${ECRANS}`, NACH = `${VOR},${K}`;
const ort = (id) => async (p) => {
  await p.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 90000 });   // le moteur des intérieurs est posé après la première lecture
  const ok = await p.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
  if (!ok) throw new Error(`lieu ${id} introuvable`);
  await p.waitForTimeout(3000);
};
const zu = (sel) => async (p) => { await p.waitForSelector(sel, { timeout: 30000 }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel); await p.waitForTimeout(800); };
const ergebnisAuf = async (p) => { await p.waitForSelector('[data-pg-v2] [data-geste="v2-steuerung-ergebnis"]', { timeout: 30000 }); await p.click('[data-pg-v2] [data-geste="v2-steuerung-ergebnis"]'); await p.waitForTimeout(2500); };   // le bouton de la Zwilling-Steuerung
const kette = (...f) => async (p) => { for (const x of f) await x(p); };
const PRUEF = () => ({ v2: !!document.querySelector("[data-pg-v2]"), steuerung: !!document.querySelector('[data-pg-v2] [data-anker="v2.steuerung"]'), ergebnis: !!document.querySelector('[data-pg-v2] [data-anker="v2.ergebnis"]'), beweis: !!document.querySelector('[data-pg-v2] [data-block="beweis"]'),
  lektion: /Lektion/.test((document.querySelector('[data-pg-v2] [data-anker="v2.ergebnis"]') || {}).innerText || ""), nutzen: !!document.querySelector("[data-pg-v2] [data-v2-nutzen]"), aus: [...document.querySelectorAll("[data-pg-v2] [data-aus]")].map((e) => e.getAttribute("data-aus")) });
const T = ".pli";
export const VUES = [
  { id: "vorher-gedaechtnis", query: VOR, titel: "AVANT (clé AUS) : Karte › « Gedächtnis » — l'intérieur d'hier", tun: ort("org.gedaechtnis"), text: T, pruef: PRUEF },
  { id: "nachher-1.3-ergebnis", query: NACH, titel: "APRÈS : Karte › « Gedächtnis » › Ergebnis (bilan du soir, §1.3)", tun: kette(ort("org.gedaechtnis"), ergebnisAuf, zu('[data-pg-v2] [data-anker="v2.ergebnis"]')), text: T, pruef: PRUEF },
  { id: "nachher-15.1-beweise", query: NACH, titel: "APRÈS : « Gedächtnis » › Beweisstufen (§15.1)", tun: kette(ort("org.gedaechtnis"), ergebnisAuf, zu('[data-pg-v2] [data-block="beweis"]')), text: T, pruef: PRUEF },
  { id: "nachher-15.2-lektion", query: NACH, titel: "APRÈS : « Gedächtnis » › Lektion (§15.2)", tun: kette(ort("org.gedaechtnis"), ergebnisAuf, zu('[data-pg-v2] .v2e-eg-gitter > :last-child')), text: T, pruef: PRUEF },
  { id: "nachher-18.6-nutzen", query: NACH, titel: "APRÈS : « Gedächtnis » › Nutzen für Josan (§18.6)", tun: kette(ort("org.gedaechtnis"), zu("[data-pg-v2] [data-v2-nutzen]")), text: T, pruef: PRUEF },
  { id: "nachher-oben", query: NACH, titel: "APRÈS : « Gedächtnis » à l'ouverture — le dessin d'hier, et le bouton « V2: Ergebnis · Nutzen ↓ » dans la barre", tun: ort("org.gedaechtnis"), text: T, pruef: PRUEF },
  { id: "nachher-sprung", query: NACH, titel: "APRÈS : le bouton « V2: Ergebnis · Nutzen ↓ » mène au bloc V2", tun: async (p) => { await ort("org.gedaechtnis")(p); await p.click('[data-geste="planspiel-gedaechtnis-v2"]'); await p.waitForTimeout(1200); }, text: T, pruef: PRUEF },
  { id: "nachher-einsatzleiter", query: NACH.replace("p=chefin", "p=einsatzleiter"), titel: "APRÈS, profil Einsatzleitung : l'intérieur d'hier (hors Leitung)", tun: ort("org.gedaechtnis"), text: T, pruef: PRUEF },
];
