// ============================================================
//  JUMEAU LIVE 1218 · E2 — LECTEUR PUR : une sonnette → son domaine (étude V2·3 §D.2 couche 1, §E2).
//  Une sonnette ne porte aucune donnée : seulement « la clé K a changé » (① app_state_rt), « une table du Zwilling a été
//  écrite » (⑥ Broadcast « zwilling »), « la file des faits relue a changé » (état « Ein Zustand ») ou « les droits ont
//  changé » (② rechte_rt). Ce lecteur dit seulement À QUEL DOMAINE elle appartient, pour regrouper et pour le bandeau.
//  · la table clé → domaine est TIRÉE du registre des sources (src/data/quellenRegister.js, module feuille) : chaque
//    « kv:<clé> » que le registre cite pour un domaine ; « <tag> », « <id> » et « * » valent un préfixe ;
//  · paie : toute clé de paie (`lohn`, `paie`, `vorschuss`) et le domaine « lohn » du registre → null (jamais réveillé) ;
//  · une clé inconnue → « Sonstiges » ; jamais de valeur lue, jamais de nom de personne.
//  Pur : aucun réseau, aucun état, aucune horloge (garde ④).
// ============================================================
import { QUELLEN_REGISTER } from "../../../data/quellenRegister.js";

export const LOHN_RE = /lohn|paie|vorschuss/i;
// Les libellés allemands des domaines du registre (ceux de l'app) ; un domaine nouveau du registre garde son nom.
const NAMEN = Object.freeze({
  planung: "Plan", verwaltung: "Verwaltung", notifications: "Glocke", chat: "Chat", kraftstoff: "Kraftstoff", ln: "LN",
  anschlaege: "Anschläge", antraege: "Anträge", buero: "Büro", fahrgemeinschaft: "Fahrgemeinschaft", finanzen: "Finanzen",
  kaskade: "Ketten", material: "Material", "material:miete_zeilen": "Material", notation: "Notation", personal: "Personal",
  sicherung: "Sicherung", unterkunft: "Unterkunft", verlauf: "Verlauf",
});
// Une seule précision au-delà du registre : la clé du parc est rangée sous « kraftstoff » dans le registre (même module),
// la ville la montre au garage.
const GENAU_EXTRA = Object.freeze({ "state:fuhrpark": "Fuhrpark" });
export const SONSTIGES = "Sonstiges";

function kvMuster(wert, acc) {
  if (typeof wert === "string") { for (const m of wert.matchAll(/kv:([A-Za-z0-9_:.\-<>*]+)/g)) if (m[1].includes(":")) acc.add(m[1]); }
  else if (wert && typeof wert === "object") for (const x of Object.values(wert)) kvMuster(x, acc);
  return acc;
}

/** La table, tirée du registre : [{ muster, praefix, domaene }] (domaene null = paie, jamais réveillée). */
export function klingelTabelle(register = QUELLEN_REGISTER) {
  const out = [];
  for (const [d, o] of Object.entries(register || {})) {
    const domaene = /^lohn/i.test(d) ? null : (NAMEN[d] || d);
    for (const m of kvMuster(o, new Set())) {
      const k = m.search(/[<*]/);
      out.push(Object.freeze({ muster: k < 0 ? m : m.slice(0, k), praefix: k >= 0, domaene: k < 0 && GENAU_EXTRA[m] ? GENAU_EXTRA[m] : domaene }));
    }
  }
  return Object.freeze(out);
}
const TABELLE = klingelTabelle();

/** Le domaine d'une clé app_state ; null = paie (jamais réveillée) ; inconnue → « Sonstiges ». */
export function schluesselDomaene(key, tabelle = TABELLE) {
  if (typeof key !== "string" || !key) return SONSTIGES;
  if (LOHN_RE.test(key)) return null;
  const genau = tabelle.find((t) => !t.praefix && t.muster === key);
  if (genau) return genau.domaene;
  let best = null;
  for (const t of tabelle) if (t.praefix && key.startsWith(t.muster) && (!best || t.muster.length > best.muster.length)) best = t;
  return best ? best.domaene : SONSTIGES;
}

/** Une sonnette → son domaine. `s` : { art: "app_state", key } | { art: "zwilling" } | { art: "zustand" } | { art: "rechte" }. */
export function klingelDomaene(s, tabelle = TABELLE) {
  const art = s && s.art;
  if (art === "zwilling" || art === "zustand") return "Zwilling";
  if (art === "rechte") return "Rechte";
  if (art === "app_state") return schluesselDomaene(s.key, tabelle);
  return SONSTIGES;
}

/** Le contrat des lecteurs : `quellen.klingeln` (les sonnettes d'une fenêtre de regroupement) → les domaines réveillés,
 *  triés, sans doublon, la paie retirée, et le compte des sonnettes reçues (paie comprise, jamais montrée). Pur. */
export function lesenKlingel(quellen, { profil = null, heute = null } = {}) {
  void profil; void heute;   // le domaine ne dépend ni du profil ni du jour (les droits restent au serveur)
  const liste = quellen && Array.isArray(quellen.klingeln) ? quellen.klingeln : [];
  const domaenen = new Set();
  for (const s of liste) { const d = klingelDomaene(s); if (d != null) domaenen.add(d); }
  return { domaenen: [...domaenen].sort(), anzahl: liste.length };
}
