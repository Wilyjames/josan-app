// ============================================================
//  V2 · PROPAGATION · zyklus.js (compte 2, fenêtre C2-SIGNALE-CYCLE, lot F3 « R4 reste », 18.12.2026)
//  Concept 12.3 r. 3 (lu · pris en charge · exécuté · résultat vérifié : quatre états distincts) et 14.7 (une action n'est
//  pas un résultat). Déjà là (V2-RACCORD R4) : les quatre marques gardées par dossier et par profil (anschluss/marken.js,
//  table v2_signal_marken), posées À LA MAIN. Ce qui manquait : la trace d'exécution du dossier (ausfuehrung/wirkung.js
//  `aktionUndErgebnis`) n'alimentait pas le signal → un geste exécuté et relu restait « übernommen » jusqu'au clic.
//  Ce fichier AJOUTE le pont, pur :
//   · niveau « attestiert » ou « antwort » (le module a confirmé l'exécution) → marque « ausgefuehrt » ;
//   · niveau « ergebnis_geprueft » (relecture métier, jamais le clic) → « ausgefuehrt » + « ergebnisGeprueft » ;
//   · « angefragt » / « keine_ausfuehrung » → rien (une demande n'est pas une exécution) ;
//   · « gelesen » et « übernommen » ne sont JAMAIS déduits : ce sont des gestes humains ;
//   · vers l'avant seulement : une marque déjà posée n'est jamais retirée (même règle que le déclencheur de la table).
//  La marque déduite va au profil qui doit agir (`handeln` = premier profil du dossier, benachrichtigung.js) ; les profils
//  qui observent gardent leur propre état. Rien n'est écrit : l'appelant (anschluss, compte 1) écrit s'il le veut.
//  Clé concept:v2_signal_zyklus_1219 AUS → personne n'importe ce fichier, sortie identique.
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — un dossier `geld` (rechnung) ne reçoit aucune marque déduite.
//  AUDIT FINAL (I99, AUDIT-12 n° 4, 12-31) · clé fix:v2_zyklus_traeger_1219 (AUS = sortie d'hier à l'octet) : AN → la marque
//  déduite va au profil que le SIGNAL désigne comme porteur (`handeln: "du"` de signaleBilden, passé en `signale`), plus à
//  `reagieren[0]` (= chefin pour « Schicht ohne Besetzung ») ; et un dossier Projekte (anfrage, auftrag_geaendert, lv_knapp,
//  rechnung, baustellenende — même liste que propagation/voreinstellung.js MANUELL) ne reçoit aucune marque déduite.
//  PUR : importe ../kern/vertrag.js (pur ; règle de couche 16.1 §1b : propagation → kern seulement, 19.12.2026).
// ============================================================
import { aktionUndErgebnis, NIVEAUX } from "../kern/vertrag.js";

export const ZYKLUS_SCHALTER = "concept:v2_signal_zyklus_1219";

/** La clé, lue dans la carte read_from déjà lue (aucune lecture de plus). Seul « an » allume. */
export function zyklusAn(karte) {
  try { return !!karte && typeof karte === "object" && karte[ZYKLUS_SCHALTER] === "an"; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const RANG = (n) => NIVEAUX.indexOf(n);

export const ZYKLUS_TRAEGER_SCHALTER = "fix:v2_zyklus_traeger_1219";
/** AN seulement sur « an », dans la carte déjà lue. */
export function zyklusTraegerAn(karte) {
  try { return !!karte && typeof karte === "object" && karte[ZYKLUS_TRAEGER_SCHALTER] === "an"; } catch { return false; }
}
/** Projekte : manuell, auf Wunsch des Chefs (recopié de propagation/voreinstellung.js MANUELL ; banc de concordance). */
export const ZYKLUS_MANUELL = Object.freeze(["anfrage", "auftrag_geaendert", "lv_knapp", "rechnung", "baustellenende"]);
const istManuell = (d) => d.geld === true || (Array.isArray(d.ursachen) ? d.ursachen : []).some((u) => u && ZYKLUS_MANUELL.includes(u.typ));
/** Le porteur d'après les signaux : le profil dont le signal dit `handeln: "du"` pour ce dossier. */
function traegerAusSignalen(signale) {
  const m = new Map();
  for (const s of Array.isArray(signale) ? signale : []) {
    if (s && s.handeln === "du" && s.an && txt(s.an.profil) && txt(s.dossierId) && !m.has(s.dossierId)) m.set(s.dossierId, s.an.profil);
  }
  return m;
}

/**
 * @param marken   { "dossierId|profil": { gelesen, uebernommen, ausgefuehrt, ergebnisGeprueft } } — les marques lues
 * @param dossiers sortie de `dossiersBilden` (id, reagieren, geld)
 * @param spuren   [{ dossierId, op, relesen }] — opérations du dossier et leur relecture métier
 * @param opts     { karte, signale } — clé fix:v2_zyklus_traeger_1219 lue dans `karte` ; `signale` = sortie de signaleBilden
 * @returns { marken (nouvel objet, l'entrée n'est pas modifiée), abgeleitet: [{ schluessel, art, niveau }] }
 */
export function markenAusSpuren(marken = {}, dossiers = [], spuren = [], opts = {}) {
  const traegerAn = zyklusTraegerAn(opts && opts.karte);
  const traeger = traegerAn ? traegerAusSignalen(opts.signale) : null;
  const out = {};
  for (const [k, m] of Object.entries(marken && typeof marken === "object" ? marken : {})) out[k] = { ...m };
  const jeDossier = new Map((Array.isArray(dossiers) ? dossiers : []).filter((d) => d && txt(d.id)).map((d) => [d.id, d]));
  const besterNiveau = new Map();
  for (const s of Array.isArray(spuren) ? spuren : []) {
    if (!s || !jeDossier.has(txt(s.dossierId))) continue;
    const n = aktionUndErgebnis(s.op, s.relesen || {}).niveau;
    const alt = besterNiveau.get(s.dossierId);
    if (alt == null || RANG(n) > RANG(alt)) besterNiveau.set(s.dossierId, n);
  }
  const abgeleitet = [];
  for (const [id, niveau] of [...besterNiveau].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const d = jeDossier.get(id);
    const handeln = (traegerAn && traeger.get(id)) || (Array.isArray(d.reagieren) ? d.reagieren[0] : null);
    if (!handeln || d.geld || (traegerAn && istManuell(d))) continue;
    const k = `${id}|${handeln}`;
    const m = out[k] || {};
    const neu = { ...m };
    if (RANG(niveau) >= RANG("attestiert") && !m.ausgefuehrt) { neu.ausgefuehrt = true; abgeleitet.push({ schluessel: k, art: "ausgefuehrt", niveau }); }
    if (niveau === "ergebnis_geprueft" && !m.ergebnisGeprueft) { neu.ergebnisGeprueft = true; abgeleitet.push({ schluessel: k, art: "ergebnisGeprueft", niveau }); }
    if (abgeleitet.some((a) => a.schluessel === k)) out[k] = neu;
  }
  return { marken: out, abgeleitet };
}
