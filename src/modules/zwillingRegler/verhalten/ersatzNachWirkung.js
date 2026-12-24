// ============================================================
//  Z1 · HF3 annexe 5 (13.12.2026) — WOCHENPLAN : « Ersatz nach Wirkung gereiht » — L'API pour la couche F5b (App.jsx).
//  Le moteur est au serveur (migration 20261213640300_q6_ersatz_motor) : trois remplaçants classés par la semaine la moins
//  chargée, chacun avec son effet calculé ; personne de déjà planifié ce jour-là (une Schicht confirmée n'est jamais
//  défaite) ; absences comptées, jamais motivées ; lecture seule. Portes : bureau (42501), clé du Leitstand ET clé
//  zwilling:q6_konzept_1213 (55000), case hors borne (22023).
//
//  À brancher par F5b :
//    · ersatzNachWirkung({ tag, block, tagnr, pi })   → la case du Wochenplan (indices de la semaine compacte)
//    · ersatzFuerAusfall(faktId)                      → un fait « ausfall » de la file
//    · ersatzZeilen(r)                                → les lignes prêtes à l'écran (texte allemand, aucun motif)
//  Rend toujours un objet : { optionen: [...], grund, schicht, weitere, ausgeschlossen } ou { fehler: true, code, text }.
// ============================================================
import { tor } from "../leitstand/laden.js";

export const ERSATZ_REFUS = Object.freeze({
  "42501": "Nur das Büro sieht Ersatzvorschläge.",
  "55000": "Ersatzvorschläge sind gerade ausgeschaltet.",
  "22023": "Diese Schicht ist nicht gültig — bitte im Plan prüfen.",
});
export const ERSATZ_GRUND = Object.freeze({
  niemand_frei: "Niemand ist frei, ohne eine andere Schicht zu verschieben.",
  woche_unbekannt: "Diese Woche ist auf dem Server nicht gespeichert — bitte zuerst speichern.",
  zelle_unbekannt: "Die Schicht ist im Plan nicht mehr zu finden.",
  wieder_besetzt: "Die Schicht ist wieder besetzt.",   // seulement avec fix:ersatz_schicht_ref_1222 (serveur)
  kein_ausfall: "Dieser Fall ist kein Ausfall einer Schicht.",
});
const AUS = [["eingeplant", "schon eingeplant"], ["abwesend", "abwesend"], ["abgelehnt", "haben abgelehnt"], ["wartend", "warten auf Bestätigung"], ["funktion", "andere Funktion"]];

const ganz = (x) => Number.isInteger(x) && x >= 0;
const fertig = (r) => (r && r.fehler ? { ...r, text: ERSATZ_REFUS[String(r.code || "")] || "Ersatzvorschläge nicht lesbar — bitte erneut versuchen." }
  : { optionen: Array.isArray(r && r.optionen) ? r.optionen : [], grund: (r && r.grund) || null, schicht: (r && r.schicht) || null,
      weitere: (r && r.weitere) || 0, ausgeschlossen: (r && r.ausgeschlossen) || {}, ...(r && r.fakt ? { fakt: r.fakt } : {}) });

export async function ersatzNachWirkung({ tag, block, tagnr, pi } = {}, { rpc } = {}) {
  if (!tag || !ganz(block) || !ganz(tagnr) || tagnr > 6 || !ganz(pi)) return { fehler: true, code: "22023", text: ERSATZ_REFUS["22023"] };
  const frage = async () => fertig(await tor("zwilling_ersatz_optionen", { p_tag: String(tag), p_block: block, p_tagnr: tagnr, p_pi: pi }, rpc));
  return rpc ? frage() : einmal(`${tag}|${block}|${tagnr}|${pi}`, frage);   // `rpc` : bancs, sans partage
}

/** 24.12.2026 — LA MÊME SCHICHT, UNE SEULE DEMANDE : sur « Anträge », dix demandes de congé qui touchent la même Schicht posaient dix fois
 *  la question. Une demande en route est toujours partagée. Sa réponse ne se garde que tant qu'une liste est à l'écran (`ersatzMerken`), une
 *  minute au plus ; page quittée : tout est oublié, le plan a pu changer. Un échec ne se garde jamais. */
export const EINMAL_MS = 60000;
const EINMAL = new Map(); let OFFEN = 0;
export function einmal(k, frage, jetzt = Date.now) {
  const da = EINMAL.get(k); if (da && (da.bis == null || jetzt() < da.bis)) return da.p;
  const x = { bis: null, p: null }; EINMAL.set(k, x); const weg = () => { if (EINMAL.get(k) === x) EINMAL.delete(k); };
  x.p = Promise.resolve().then(frage).then((r) => { if (!OFFEN || (r && r.fehler)) weg(); else x.bis = jetzt() + EINMAL_MS; return r; }, (e) => { weg(); throw e; });
  return x.p;
}
/** Une liste s'ouvre ; rend le geste qui la ferme. */
export function ersatzMerken() { OFFEN += 1; let zu = false; return () => { if (zu) return; zu = true; OFFEN -= 1; if (!OFFEN) EINMAL.clear(); }; }

export async function ersatzFuerAusfall(faktId, { rpc } = {}) {
  if (!faktId) return { fehler: true, code: "22023", text: ERSATZ_REFUS["22023"] };
  return fertig(await tor("zwilling_ersatz_fuer_fakt", { p_fakt: String(faktId) }, rpc));
}

/** Ce que l'écran affiche : { zeilen: [{ rang, name, text }], hinweis, fuss } — jamais un motif d'absence. */
export function ersatzZeilen(r) {
  if (!r) return null;
  if (r.fehler) return { zeilen: [], hinweis: r.text, fuss: "" };
  const a = r.ausgeschlossen || {};
  return {
    zeilen: r.optionen.map((o) => ({ rang: o.rang, name: o.name, text: o.text })),
    hinweis: r.optionen.length ? null : ERSATZ_GRUND[r.grund] || ERSATZ_GRUND.niemand_frei,
    fuss: [r.weitere ? `${r.weitere} weitere frei` : "", ...AUS.filter(([k]) => a[k] > 0).map(([k, t]) => `${a[k]} ${t}`)].filter(Boolean).join(" · "),
  };
}
