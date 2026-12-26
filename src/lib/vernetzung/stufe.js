// ============================================================
//  VERNETZUNG V1 (17.12.2026, B5) — LE LECTEUR UNIQUE DU NIVEAU D'AUTONOMIE.
//  Aujourd'hui le niveau vit à quatre endroits qui ne se parlent pas : la Katalogzeile (zwilling_autonomie, 1–5), le domaine
//  de l'autopilote (autopilot_stufen_lesen, 1–5), la Netz-Steuerung (netz_motor_stufen, 0–3) et katalog.js (constantes).
//  stufeFuer() les lit dans UN ordre et rend UNE réponse, avec sa source et son plafond. Jumeau serveur :
//  public.vernetzung_stufe (migration 20261217120000_vernetzung_stufe.sql), mêmes règles, mêmes cas (banc commun).
//  Clé concept:vernetzung_1217 AUS : aucun fichier de l'app n'importe ce module (V2 branche les lecteurs). Fichier PUR :
//  ni I/O, ni horloge, ni React. Spécification : docs/ablaeufe-1217/VERNETZUNG.md ①.
// ============================================================
export const VERNETZUNG_SCHALTER = "concept:vernetzung_1217";

/** Correspondance Netz 0–3 → niveau 0–5 (décision B4) : 0 Aus → 0 · 1 Vorschlagen → 2 · 2 mit Einspruch → 4 · 3 Automatisch → 4 sans Einspruch. */
export const NETZ_ZU_STUFE = Object.freeze({ 0: 0, 1: 2, 2: 4, 3: 4 });
export const QUELLEN = Object.freeze(["schritt", "katalogzeile", "ablauf", "kette", "domaene", "standard"]);
export const QUELLE_TEXT = Object.freeze({
  schritt: "aus der Steuerung des Schritts", katalogzeile: "aus der Katalogzeile", ablauf: "aus dem Ablauf", kette: "geerbt aus der Kette",
  domaene: "aus der Selbstständigkeit des Bereichs", standard: "Standard",
});
export const STUFE_MAX = 5;
const KETTE_TIEFE = 10;

const ganz = (n, lo, hi) => (Number.isInteger(n) && n >= lo && n <= hi ? n : null);
/** Niveau d'une valeur Netz 0–3, ou null. */
export function netzZuStufe(netz) { const n = ganz(netz, 0, 3); return n == null ? null : NETZ_ZU_STUFE[n]; }
/** Plafond d'une ligne Netz selon son Schutz (stufenGrenze de netzSteuerung.js, ramené à 0–5) : paie 0, autre Schutz 2, sinon 4.
 *  V3 (17.12) : `regler` = les valeurs de zwilling_schutz_regler ({ "V3.netz.paie": n, "V3.netz.schutz": n }) quand la clé
 *  vernetzung:schutz_regler_1217 est AN ; absent ou illisible → la constante d'aujourd'hui. */
export function netzDeckel(schutz, regler = null) {
  const r = (id, std) => (regler && ganz(regler[id], 0, 5) != null ? regler[id] : std);
  return schutz === "paie" ? r("V3.netz.paie", 0) : schutz ? r("V3.netz.schutz", NETZ_ZU_STUFE[1]) : NETZ_ZU_STUFE[3];
}

function netzZeile(quellen, art, element) {
  if (!element || !quellen || !quellen.netz) return null;
  const z = quellen.netz[`${art}:${element}`];
  if (z == null) return null;
  const roh = typeof z === "object" ? z.stufe : z;
  const stufe = netzZuStufe(roh);
  return stufe == null ? null : { stufe, ohneEinspruch: roh === 3, deckel: netzDeckel(typeof z === "object" ? z.schutz || null : null, quellen.schutzRegler || null) };
}

/**
 * Le niveau d'un pas, d'un Ablauf ou d'une ligne du catalogue.
 * @param {{ ablauf?: string|null, schritt?: string|null, katalogId?: string|null, domaene?: string|null, ausgeloestVon?: string|null }} ziel
 * @param {{ netz?: Object<string, number|{stufe:number, schutz?:string|null}>, katalog?: Object<string, {stufe?:number|null, deckel?:number|null}>,
 *           ablauf?: Object<string, number>, domaenen?: Object<string, number>, ablaufDomaene?: Object<string, string>, standard?: number,
 *           schutzRegler?: Object<string, number>, kette?: boolean, nurEigen?: string[] }} quellen   (schutzRegler : V3 ; kette false : V4 AUS, pas d'héritage ;
 *           nurVorschlag : (ablauf, domaene) → vrai si un niveau seulement hérité s'arrête à 3 (planification et paie, nurVorschlag1225.js) ; gewollt : domaines (plan, res) réglés exprès ;
 *           nurEigen : domaines où, sans réglage propre, le niveau est 1 — ce que le serveur compte quand on lui demande un ordre, lauf.js#anfrageQuellen)
 * @returns {{ stufe:number, quelle:string, deckel:number, deckelQuelle:string, wirksam:number, ohneEinspruch:boolean, grund:string }}
 */
export function stufeFuer(ziel = {}, quellen = {}, _tiefe = 0) {
  const { ablauf = null, schritt = null, katalogId = null, ausgeloestVon = null } = ziel || {};
  const q = quellen || {};
  const domaene = (ziel && ziel.domaene) || (ablauf && q.ablaufDomaene && q.ablaufDomaene[ablauf]) || null;
  let stufe = null, quelle = null, ohneEinspruch = false, deckel = null, deckelQuelle = null;
  // 1 · le pas (Netz-Steuerung de l'élément)
  const zs = netzZeile(q, "schritt", schritt);
  if (zs) { stufe = zs.stufe; ohneEinspruch = zs.ohneEinspruch; quelle = "schritt"; deckel = zs.deckel; deckelQuelle = "schritt"; }
  // 2 · la Katalogzeile
  const kz = katalogId && q.katalog ? q.katalog[katalogId] : null;
  if (stufe == null && kz && ganz(kz.stufe, 1, 5) != null) { stufe = kz.stufe; quelle = "katalogzeile"; }
  // 3 · l'Ablauf (sa ligne propre — V4 —, sinon sa Netz-Steuerung)
  if (stufe == null && ablauf) {
    const eigen = q.ablauf ? ganz(q.ablauf[ablauf], 0, 5) : null;
    const za = eigen == null ? netzZeile(q, "ablauf", ablauf) : null;
    if (eigen != null) { stufe = eigen; quelle = "ablauf"; }
    else if (za) { stufe = za.stufe; ohneEinspruch = za.ohneEinspruch; quelle = "ablauf"; if (deckel == null) { deckel = za.deckel; deckelQuelle = "ablauf"; } }
  }
  if (stufe == null && domaene && Array.isArray(q.nurEigen) && q.nurEigen.includes(domaene)) { stufe = 1; quelle = "standard"; }
  // 4 · la chaîne : le niveau du déclencheur, s'il ne vient pas lui-même du domaine ou du défaut
  //     V4 (17.12) : `quellen.kette === false` (clé vernetzung:kette_1217 AUS, posé par leser.js) → aucun héritage
  if (stufe == null && ausgeloestVon && q.kette !== false && _tiefe < KETTE_TIEFE && ausgeloestVon !== ablauf) {
    const erb = stufeFuer({ ablauf: ausgeloestVon }, q, _tiefe + 1);
    if (erb.quelle !== "domaene" && erb.quelle !== "standard") { stufe = erb.stufe; ohneEinspruch = erb.ohneEinspruch; quelle = "kette"; }
  }
  // 5 · le domaine (la paie n'en a pas)
  if (stufe == null && domaene && domaene !== "lohn" && q.domaenen && ganz(q.domaenen[domaene], 1, 5) != null) { stufe = q.domaenen[domaene]; quelle = "domaene"; }
  // 6 · le défaut
  if (stufe == null) { stufe = ganz(q.standard, 0, 5) ?? 1; quelle = "standard"; }
  // plafond : la ligne Netz utilisée, sinon la Katalogzeile, sinon paie 0, sinon aucun
  if (deckel == null && kz && ganz(kz.deckel, 0, 5) != null) { deckel = kz.deckel; deckelQuelle = "katalogzeile"; }
  if (deckel == null && domaene === "lohn" && q.lohnWirkung !== true) { deckel = 0; deckelQuelle = "lohn"; }   // LOT 54 : paie reliée (clé vernetzung:wirkung_lohn_1217) → le plafond est celui de ses pas (gesten.js)
  if (deckel == null) { deckel = STUFE_MAX; deckelQuelle = "keiner"; }
  if (typeof q.nurVorschlag === "function" && _tiefe === 0 && !katalogId && Math.min(stufe, deckel) > 3 && (quelle === "standard" || (quelle === "domaene" && !(q.gewollt || []).includes(domaene))) && q.nurVorschlag(ablauf, domaene)) { deckel = 3; deckelQuelle = "nur_vorschlag"; ohneEinspruch = false; }   // 25.12. (20261224020700) : planification et paie, 3 est le standard ; un niveau posé exprès vaut
  const wirksam = Math.min(stufe, deckel);
  return { stufe, quelle, deckel, deckelQuelle, wirksam, ohneEinspruch: ohneEinspruch && wirksam >= 4, grund: grundText(stufe, quelle, deckel, deckelQuelle, wirksam) };
}

/** La phrase affichée (allemand) : « Stufe 3 aus der Katalogzeile, gedeckelt auf 1 (Katalogzeile) ». */
export function grundText(stufe, quelle, deckel, deckelQuelle, wirksam) {
  const basis = `Stufe ${stufe} ${QUELLE_TEXT[quelle] || ""}`.trim();
  if (wirksam >= stufe) return basis;
  const wo = { schritt: "Schutz des Schritts", ablauf: "Schutz des Ablaufs", katalogzeile: "Grenze der Katalogzeile", lohn: "Lohn", nur_vorschlag: "Standard für Planung und Lohn" }[deckelQuelle] || deckelQuelle;
  return `${basis}, gedeckelt auf ${deckel} (${wo})`;
}
